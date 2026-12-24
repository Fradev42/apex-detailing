/**
 * Vrije momenten voor een kennismaking van APEX Collection Care, in de gedeelde agenda.
 * Opgevraagd door de afspraakpagina op www.apexcollectioncare.be (CORS, zie src/lib/collection-care.js).
 *
 * GET /api/cc/beschikbaarheid?status                     → { ok: true }  (werkt de agenda?)
 * GET /api/cc/beschikbaarheid?soort=thuis                → { minuten, dagen: [{ datum, vrij }] }
 * GET /api/cc/beschikbaarheid?soort=thuis&datum=…        → { minuten, datum, starts: [540, 570, …] }
 */
import { boekbareDagen, vandaagInBelgie, isGeldigeDatum } from '../../../src/lib/planning.js';
import { bezetteBlokken } from '../../../src/lib/boekingen.js';
import { CC_SOORTEN, ccMinuten, ccOpties, toegelatenHerkomst, corsKoppen } from '../../../src/lib/collection-care.js';

function json(data, status, herkomst) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(herkomst ? corsKoppen(herkomst) : {}) },
  });
}

export async function onRequestGet({ request, env }) {
  const herkomst = request.headers.get('Origin');
  const cors = toegelatenHerkomst(herkomst, env) ? herkomst : '';
  if (!env.DB) return json({ fout: 'planner-niet-actief' }, 503, cors);
  const url = new URL(request.url);
  if (url.searchParams.has('status')) {
    await bezetteBlokken(env.DB, '0000-00-00', '0000-00-00'); // controleert of de database antwoordt
    return json({ ok: true }, 200, cors);
  }
  const dienst = CC_SOORTEN[url.searchParams.get('soort')];
  if (!dienst) return json({ fout: 'onbekende-soort' }, 400, cors);

  const dagen = boekbareDagen(vandaagInBelgie());
  const bezet = await bezetteBlokken(env.DB, dagen[0], dagen.at(-1), { dienst });
  const datum = url.searchParams.get('datum');
  if (datum) {
    if (!isGeldigeDatum(datum) || !dagen.includes(datum)) return json({ fout: 'ongeldige-datum' }, 400, cors);
    return json({ minuten: ccMinuten(dienst), datum, starts: ccOpties(datum, dienst, bezet) }, 200, cors);
  }
  return json({ minuten: ccMinuten(dienst), dagen: dagen.map((d) => ({ datum: d, vrij: ccOpties(d, dienst, bezet).length })) }, 200, cors);
}

export function onRequestOptions({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (!toegelatenHerkomst(herkomst, env)) return new Response(null, { status: 403 });
  return new Response(null, { status: 204, headers: corsKoppen(herkomst) });
}
