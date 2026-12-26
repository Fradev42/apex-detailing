/**
 * POST /api/boeken (JSON). Bewaart een aanvraag: het moment is meteen vrijgehouden,
 * maar de afspraak is pas definitief als wij ze bevestigen in /beheer/. Stuurt mails (als Resend ingesteld is).
 * Velden: dienst, formaat, datum, start (minuten), keuze ('past' | 'buiten' | 'split'), naam, telefoon,
 * email, gemeente, wagen, water_stroom, boodschap, erbij (sleutels uit ERBIJ, src/lib/beurten.js), extra (antwoorden op de vragen per dienst,
 * zie src/lib/extra-velden.js), website (lokaasveld tegen spam), turnstile (token, als actief).
 * Beveiliging tegen nep-boekingen: zie src/lib/beveiliging.js.
 */
import { PLANNING, duurVan, maakPlan, boekbareDagen, vandaagInBelgie, plusDagen, KEUZES_PLANNING } from '../../src/lib/planning.js';
import { leesFormulier, controleer, isSpam } from '../../src/lib/afspraak-logica.js';
import { zorgVoorSchema, bezetteBlokken, slaBoekingOp, heeftOverlap, verwijderGroep, mailNaarTeam, mailAanvraag, ERBIJ_LABEL } from '../../src/lib/boekingen.js';
import { slotTijden } from '../../src/lib/gemeten-tijden.js';
import { uitgeschakeld, dienstUit } from '../../src/lib/onderdelen.js';
import { leesExtra, vasteVelden } from '../../src/lib/extra-velden.js';
import { ERBIJ, schoonErbij, prijsVan } from '../../src/lib/beurten.js';
import { stuurMail, mailIngesteld } from '../../src/lib/mail.js';
import { bezoekerSleutel, magProberen, noteerGeslaagd, komendePerTelefoon, turnstileOk, LIMIETEN } from '../../src/lib/beveiliging.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env, waitUntil }) {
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
  // Zonder e-mailadres kan de klant onze bevestiging niet krijgen.
  if (!g.email) fouten.push('email');
  if (vasteVelden(g.dienst).wagen.verplicht && !g.wagen) fouten.push('wagen');
  const extra = leesExtra(g.dienst, invoer.extra);
  fouten.push(...extra.fouten);
  const erbij = schoonErbij(g.dienst, Array.isArray(invoer.erbij) ? invoer.erbij : []);
  g.details = [erbij.length && `${ERBIJ_LABEL}: ${erbij.map((e) => ERBIJ[e].naam).join(', ')}`, extra.details].filter(Boolean).join('\n');
  // De prijs die de klant in de planner zag (0 = spreken we vooraf af); een latere prijswijziging geldt niet voor hem.
  const prijs = prijsVan(g.dienst, g.formaat, erbij);
  g.prijs = prijs?.bedrag ?? 0;
  const minuten = duurVan(g.dienst, g.formaat, await slotTijden(env, waitUntil), erbij);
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

  // Mails: een fout hierbij maakt de boeking niet ongedaan. "mail" zegt de klant of er echt een mail vertrok.
  let mail = false;
  if (mailIngesteld(env)) {
    const team = mailNaarTeam(g, blokken, { basis: new URL(request.url).origin, id: groep });
    const klant = mailAanvraag(g, blokken, { naam: 'APEX Detailing' });
    const resultaten = await Promise.allSettled([
      stuurMail(env, { to: [env.MAIL_TO], subject: team.onderwerp, text: team.tekst, html: team.html, reply_to: g.email }),
      stuurMail(env, { to: [g.email], subject: klant.onderwerp, text: klant.tekst, html: klant.html, reply_to: env.MAIL_TO }),
    ]);
    for (const r of resultaten) if (r.status === 'rejected') console.error('Mail niet verstuurd:', r.reason instanceof Error ? r.reason.message : 'onbekend');
    mail = resultaten[1].status === 'fulfilled';
  }

  return json({ ok: true, status: 'aangevraagd', blokken, mail });
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
