/**
 * POST /api/boeken (JSON). Plant een afspraak meteen in en stuurt mails (als Resend ingesteld is).
 * Velden: dienst, formaat, datum, start (minuten), keuze ('past' | 'buiten' | 'split'), naam, telefoon,
 * email, gemeente, wagen, water_stroom, boodschap, website (lokaasveld tegen spam), turnstile (token, als actief).
 * Beveiliging tegen nep-boekingen: zie src/lib/beveiliging.js.
 */
import { PLANNING, duurVan, maakPlan, boekbareDagen, vandaagInBelgie, plusDagen, KEUZES_PLANNING } from '../../src/lib/planning.js';
import { leesFormulier, controleer, isSpam } from '../../src/lib/afspraak-logica.js';
import { zorgVoorSchema, bezetteBlokken, slaBoekingOp, heeftOverlap, verwijderGroep, mailNaarTeam, mailNaarKlant, klantIcs } from '../../src/lib/boekingen.js';
import { uitgeschakeld, dienstUit } from '../../src/lib/onderdelen.js';
import { site } from '../../src/config.ts';
import { stuurMail, mailIngesteld, base64 } from '../../src/lib/mail.js';
import { bezoekerSleutel, magProberen, noteerGeslaagd, komendePerTelefoon, turnstileOk, LIMIETEN } from '../../src/lib/beveiliging.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  // Enkel de planner op de eigen site: een browser stuurt bij deze POST altijd een Origin mee.
  const herkomst = request.headers.get('Origin');
  if (!herkomst || herkomst !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });
  if (!env.DB) return json({ ok: false, fout: 'planner-niet-actief' }, 503);

  const bezoeker = await bezoekerSleutel(request);
  const mag = await magProberen(env.DB, bezoeker, 'boeken');
  if (!mag.ok) return json({ ok: false, fout: mag.reden }, 429);

  let invoer;
  try { invoer = await request.json(); } catch { return json({ ok: false, fout: 'ongeldig' }, 400); }
  const fd = new FormData();
  for (const [k, v] of Object.entries(invoer)) if (typeof v === 'string') fd.append(k, v);
  const g = leesFormulier(fd);
  if (isSpam(g)) return json({ ok: true, blokken: [] });
  if (!(await turnstileOk(env, invoer.turnstile, request))) return json({ ok: false, fout: 'controle-mislukt' }, 403);

  // Contactgegevens en keuzes controleren (datum en dagdeel komen hier uit de planner).
  const fouten = controleer({ ...g, datum: '', dagdeel: '' }).filter((f) => f !== 'dienst');
  const minuten = duurVan(g.dienst, g.formaat);
  if (!minuten || dienstUit(await uitgeschakeld(env.DB), g.dienst)) fouten.push('dienst');
  if (fouten.length) return json({ ok: false, fouten }, 400);

  const datum = String(invoer.datum || '');
  const start = Number(invoer.start);
  const keuze = KEUZES_PLANNING.includes(invoer.keuze) ? invoer.keuze : 'past';
  const dagen = boekbareDagen(vandaagInBelgie());
  if (!dagen.includes(datum) || !Number.isInteger(start)) return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);

  await zorgVoorSchema(env.DB);
  if (await komendePerTelefoon(env.DB, g.telefoon, vandaagInBelgie()) >= LIMIETEN.perTelefoon) {
    return json({ ok: false, fout: 'te-veel-op-nummer' }, 429);
  }

  const bezet = await bezetteBlokken(env.DB, datum, plusDagen(datum, 14));
  const blokken = maakPlan({ datum, start, keuze, minuten }, bezet, PLANNING);
  if (!blokken) return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);

  const groep = await slaBoekingOp(env.DB, g, blokken);
  if (await heeftOverlap(env.DB, groep, PLANNING.buffer)) {
    await verwijderGroep(env.DB, groep);
    return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);
  }
  await noteerGeslaagd(env.DB, bezoeker, 'boeken');

  // Mails: een fout hierbij maakt de boeking niet ongedaan. "mail" zegt de klant of er echt een bevestiging vertrok.
  let mail = false;
  if (mailIngesteld(env)) {
    const team = mailNaarTeam(g, blokken);
    const ics = klantIcs(groep, g.dienst, g.gemeente, blokken);
    const taken = [stuurMail(env, { to: [env.MAIL_TO], subject: team.onderwerp, text: team.tekst, ...(g.email ? { reply_to: g.email } : {}) })];
    if (g.email) {
      const klant = mailNaarKlant(g, blokken, { naam: 'APEX Detailing', telefoon: site.telefoon.weergave, basis: new URL(request.url).origin, id: groep });
      taken.push(stuurMail(env, {
        to: [g.email], subject: klant.onderwerp, text: klant.tekst, html: klant.html, reply_to: env.MAIL_TO,
        attachments: [{ filename: 'afspraak.ics', content: base64(ics) }],
      }));
    }
    const resultaten = await Promise.allSettled(taken);
    for (const r of resultaten) if (r.status === 'rejected') console.error('Mail niet verstuurd:', r.reason instanceof Error ? r.reason.message : 'onbekend');
    mail = Boolean(g.email) && resultaten[1]?.status === 'fulfilled';
  }

  return json({ ok: true, id: groep, blokken, mail });
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
