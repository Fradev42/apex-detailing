/**
 * POST /api/cc/boeken (JSON): plant een kennismaking van APEX Collection Care in de gedeelde agenda
 * en stuurt mails (naar het team op info@apexcollectioncare.be en naar de klant, in Collection Care-stijl).
 * Enkel vanaf de Collection Care-site (Origin-controle + CORS). Zelfde limieten tegen nep-boekingen als
 * de planner van Detailing (src/lib/beveiliging.js). Turnstile geldt hier niet: dat is aan een domein gebonden.
 *
 * Velden: soort ('thuis' | 'telefoon'), datum, start (minuten), naam, telefoon, email, gemeente, aantal,
 * wagens, interesse (lijst), boodschap, herkomst, bron, website (lokaasveld).
 */
import { boekbareDagen, vandaagInBelgie, plusDagen } from '../../../src/lib/planning.js';
import { zorgVoorSchema, bezetteBlokken, slaBoekingOp, heeftOverlap, verwijderGroep, klantIcs } from '../../../src/lib/boekingen.js';
import { stuurMail, mailIngesteld, base64 } from '../../../src/lib/mail.js';
import { bezoekerSleutel, magProberen, noteerGeslaagd, komendePerTelefoon, LIMIETEN } from '../../../src/lib/beveiliging.js';
import { COLLECTION_CARE as CC } from '../../../src/lib/merken.js';
import {
  leesCcAanvraag, isSpam, ccMinuten, ccOpties, CC_PLANNING, toegelatenHerkomst, corsKoppen,
  ccMailNaarTeam, ccMailNaarKlant, ccAgenda, ccAfzender,
} from '../../../src/lib/collection-care.js';

export async function onRequestPost({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (!toegelatenHerkomst(herkomst, env)) return new Response('Forbidden', { status: 403 });
  const json = (data, status = 200) => new Response(JSON.stringify(data), {
    status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...corsKoppen(herkomst) },
  });
  if (!env.DB) return json({ ok: false, fout: 'planner-niet-actief' }, 503);

  const bezoeker = await bezoekerSleutel(request);
  const mag = await magProberen(env.DB, bezoeker, 'boeken');
  if (!mag.ok) return json({ ok: false, fout: mag.reden }, 429);

  let invoer;
  try { invoer = await request.json(); } catch { return json({ ok: false, fout: 'ongeldig' }, 400); }
  const { g, fouten } = leesCcAanvraag(invoer);
  if (isSpam(g)) return json({ ok: true, blokken: [] });
  if (fouten.length) return json({ ok: false, fouten }, 400);

  const datum = String(invoer.datum || '');
  const start = Number(invoer.start);
  const dagen = boekbareDagen(vandaagInBelgie());
  if (!dagen.includes(datum) || !Number.isInteger(start)) return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);

  await zorgVoorSchema(env.DB);
  if (await komendePerTelefoon(env.DB, g.telefoon, vandaagInBelgie()) >= LIMIETEN.perTelefoon) {
    return json({ ok: false, fout: 'te-veel-op-nummer' }, 429);
  }
  const bezet = await bezetteBlokken(env.DB, datum, plusDagen(datum, 1));
  if (!ccOpties(datum, g.dienst, bezet).includes(start)) return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);
  const blokken = [{ datum, start, eind: start + ccMinuten(g.dienst), soort: 'normaal' }];

  const groep = await slaBoekingOp(env.DB, g, blokken);
  if (await heeftOverlap(env.DB, groep, CC_PLANNING.buffer)) {
    await verwijderGroep(env.DB, groep);
    return json({ ok: false, fout: 'moment-niet-meer-vrij' }, 409);
  }
  await noteerGeslaagd(env.DB, bezoeker, 'boeken');

  const agenda = ccAgenda(groep, g, blokken, new URL(request.url).origin);
  let mail = false;
  if (mailIngesteld(env)) {
    const team = ccMailNaarTeam(g, blokken);
    const klant = ccMailNaarKlant(g, blokken, agenda);
    const resultaten = await Promise.allSettled([
      stuurMail(env, { to: [CC.email], subject: team.onderwerp, text: team.tekst, reply_to: g.email }),
      stuurMail(env, {
        from: ccAfzender(), to: [g.email], subject: klant.onderwerp, text: klant.tekst, html: klant.html, reply_to: CC.email,
        attachments: [{ filename: 'kennismaking.ics', content: base64(klantIcs(groep, g.dienst, g.gemeente, blokken)) }],
      }),
    ]);
    for (const r of resultaten) if (r.status === 'rejected') console.error('Mail niet verstuurd:', r.reason instanceof Error ? r.reason.message : 'onbekend');
    mail = resultaten[1].status === 'fulfilled';
  }
  return json({ ok: true, id: groep, blokken, mail, agenda });
}

export function onRequestOptions({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (!toegelatenHerkomst(herkomst, env)) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: corsKoppen(herkomst) });
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST, OPTIONS' } });
