/**
 * GET /api/mijn-afspraak?id=… → agenda-bestand (.ics) van één boeking, voor de knop
 * "Zet in je agenda" na het boeken en de link in de bevestigingsmail.
 * Het id is een willekeurige UUID; het bestand bevat enkel dienst, moment en gemeente.
 */
import { blokkenVanGroep, klantIcs } from '../../src/lib/boekingen.js';
import { isBoekingId } from '../../src/lib/agenda-links.js';

export async function onRequestGet({ request, env }) {
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!env.DB || !isBoekingId(id)) return new Response('Niet gevonden', { status: 404 });
  const blokken = await blokkenVanGroep(env.DB, id);
  if (!blokken.length) return new Response('Niet gevonden', { status: 404 });
  return new Response(klantIcs(id, blokken[0].dienst, blokken[0].gemeente, blokken), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="afspraak-apex-detailing.ics"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  });
}
