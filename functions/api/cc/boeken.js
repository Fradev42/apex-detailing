/**
 * POST /api/cc/boeken (JSON): bewaart een aanvraag voor een kennismaking van APEX Collection Care in de gedeelde
 * agenda (pas definitief na onze bevestiging in /beheer/) en stuurt
 * mails (naar het team op info@apexcollectioncare.be en naar de klant, in Collection Care-stijl).
 * Enkel vanaf de Collection Care-site (Origin-controle + CORS). Zelfde limieten tegen nep-boekingen als
 * de planner van Detailing (src/lib/beveiliging.js). Turnstile geldt hier niet: dat is aan een domein gebonden.
 *
 * Velden: soort ('thuis'), datum, start (minuten), naam, telefoon, email, gemeente, aantal,
 * wagens, stalling, toegang, interesse (lijst), boodschap, herkomst, bron, website (lokaasveld).
 */
import { vandaagInBelgie, plusDagen } from '../../../src/lib/planning.js';
import { zorgVoorSchema, bezetteBlokken, slaBoekingOp, heeftOverlap, verwijderGroep } from '../../../src/lib/boekingen.js';
import { stuurMail, mailIngesteld } from '../../../src/lib/mail.js';
import { bezoekerSleutel, magProberen, noteerGeslaagd, komendePerTelefoon, LIMIETEN } from '../../../src/lib/beveiliging.js';
import { COLLECTION_CARE as CC } from '../../../src/lib/merken.js';
import {
  leesCcAanvraag, isSpam, ccMinuten, ccOpties, ccBoekbareDagen, CC_PLANNING, toegelatenHerkomst, corsKoppen,
  ccMailNaarTeam, ccMailAanvraag, ccAfzender,
} from '../../../src/lib/collection-care.js';

/** Zonder deze mail weet het team niet dat er een aanvraag wacht: lukt ze niet, dan nog één keer na een seconde. */
async function teamMailMetHerkansing(env, bericht) {
  try {
    await stuurMail(env, bericht);
  } catch {
    await new Promise((klaar) => setTimeout(klaar, 1000));
    await stuurMail(env, bericht);
  }
}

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
  const dagen = ccBoekbareDagen(vandaagInBelgie());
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

  let mail = false;
  if (mailIngesteld(env)) {
    const team = ccMailNaarTeam(g, blokken, { basis: new URL(request.url).origin, id: groep });
    const klant = ccMailAanvraag(g, blokken);
    const resultaten = await Promise.allSettled([
      teamMailMetHerkansing(env, { to: [CC.email], subject: team.onderwerp, text: team.tekst, html: team.html, reply_to: g.email }),
      stuurMail(env, {
        from: ccAfzender(), to: [g.email], subject: klant.onderwerp, text: klant.tekst, html: klant.html, reply_to: CC.email,
      }),
    ]);
    for (const r of resultaten) if (r.status === 'rejected') console.error('Mail niet verstuurd:', r.reason instanceof Error ? r.reason.message : 'onbekend');
    mail = resultaten[1].status === 'fulfilled';
  }
  return json({ ok: true, status: 'aangevraagd', blokken, mail });
}

export function onRequestOptions({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (!toegelatenHerkomst(herkomst, env)) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: corsKoppen(herkomst) });
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST, OPTIONS' } });
