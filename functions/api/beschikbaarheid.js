/**
 * GET /api/beschikbaarheid?dienst=polijsten&formaat=suv            → { minuten, dagen: [{ datum, past, totaal }] }
 * GET /api/beschikbaarheid?dienst=polijsten&formaat=suv&datum=…    → { minuten, datum, opties: [...] }
 * GET /api/beschikbaarheid?status                                  → { ok, diensten: [...aan], mail, turnstile }
 *   (de planner vraagt dit bij het laden: werkt de database, welke diensten staan aan, gaat er mail weg)
 * Optioneel: erbij=diep,voorruit (sleutels uit ERBIJ in src/lib/beurten.js) voor een langer slot.
 * Vereist de D1-binding "DB". Zonder database: 503, en de site toont het gewone aanvraagformulier.
 */
import { PLANNING, DUUR, duurVan, boekbareDagen, mogelijkheden, vandaagInBelgie, plusDagen, isGeldigeDatum } from '../../src/lib/planning.js';
import { bezetteBlokken } from '../../src/lib/boekingen.js';
import { slotTijden } from '../../src/lib/gemeten-tijden.js';
import { uitgeschakeld, dienstUit } from '../../src/lib/onderdelen.js';
import { mailIngesteld } from '../../src/lib/mail.js';
import { turnstileActief } from '../../src/lib/beveiliging.js';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function onRequestGet({ request, env, waitUntil }) {
  if (!env.DB) return json({ fout: 'planner-niet-actief' }, 503);
  const url = new URL(request.url);
  if (url.searchParams.has('status')) {
    await bezetteBlokken(env.DB, '0000-00-00', '0000-00-00'); // controleert of de database antwoordt
    const uit = await uitgeschakeld(env.DB);
    return json({
      ok: true,
      diensten: Object.keys(DUUR).filter((slug) => !dienstUit(uit, slug)),
      mail: mailIngesteld(env),
      turnstile: turnstileActief(env) ? env.TURNSTILE_SITEKEY : '',
    });
  }
  const minuten = duurVan(url.searchParams.get('dienst') || '', url.searchParams.get('formaat') || '', await slotTijden(env, waitUntil), (url.searchParams.get('erbij') || '').split(','));
  if (!minuten || dienstUit(await uitgeschakeld(env.DB), url.searchParams.get('dienst'))) return json({ fout: 'onbekende-dienst' }, 400);

  const dagen = boekbareDagen(vandaagInBelgie());
  const laatste = plusDagen(dagen.at(-1), 10); // ruimte voor opgesplitste beurten
  const bezet = await bezetteBlokken(env.DB, dagen[0], laatste);

  const datum = url.searchParams.get('datum');
  if (datum) {
    if (!isGeldigeDatum(datum) || !dagen.includes(datum)) return json({ fout: 'ongeldige-datum' }, 400);
    return json({ minuten, datum, opties: mogelijkheden(datum, minuten, bezet, PLANNING) });
  }
  return json({
    minuten,
    dagen: dagen.map((d) => {
      const o = mogelijkheden(d, minuten, bezet, PLANNING);
      return { datum: d, past: o.filter((x) => x.past).length, totaal: o.length };
    }),
  });
}
