/**
 * GET /api/agenda?sleutel=… → alle komende boekingen (en aanvragen, met TE BEVESTIGEN ervoor) als agenda (.ics), om te abonneren in
 * Google Agenda, Apple Agenda of Outlook. De sleutel staat als secret AGENDA_SLEUTEL in Cloudflare.
 */
import { komendeBoekingen, maakIcs, dienstNaam } from '../../src/lib/boekingen.js';
import { vandaagInBelgie, plusDagen } from '../../src/lib/planning.js';
import { geheimGelijk } from '../../src/lib/veilig.js';

export async function onRequestGet({ request, env }) {
  const sleutel = new URL(request.url).searchParams.get('sleutel') || '';
  if (!env.DB || !env.AGENDA_SLEUTEL || !(await geheimGelijk(sleutel, env.AGENDA_SLEUTEL))) return new Response('Niet gevonden', { status: 404 });
  const rijen = await komendeBoekingen(env.DB, plusDagen(vandaagInBelgie(), -30));
  const ics = maakIcs(rijen.map((r) => ({
    uid: `${r.id}@apex-detailing`, datum: r.datum, start: r.start, eind: r.eind,
    voorlopig: r.status === 'aangevraagd',
    titel: (r.status === 'aangevraagd' ? 'TE BEVESTIGEN: ' : '') + (r.soort === 'blokkering' ? `Geblokkeerd${r.boodschap ? `: ${r.boodschap}` : ''}` : `${dienstNaam(r.dienst)}: ${r.naam}${r.soort === 'buiten' ? ' (na 18 u)' : ''}`),
    plaats: r.gemeente || '',
    omschrijving: r.soort === 'blokkering' ? '' : [r.telefoon && `Tel: ${r.telefoon}`, r.email && `Mail: ${r.email}`, r.wagen && `Wagen: ${r.wagen} (${r.formaat || '-'})`, r.water_stroom && `Water/stroom: ${r.water_stroom}`, r.details, r.boodschap].filter(Boolean).join('\n'),
  })), 'APEX Detailing planning');
  return new Response(ics, { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store' } });
}
