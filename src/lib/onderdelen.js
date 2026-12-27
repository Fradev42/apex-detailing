/**
 * Onderdelen van de site die je in /beheer/ kan uitschakelen: de pagina Realisaties en elke dienst.
 * Opgeslagen in D1 (tabel instellingen). functions/_middleware.js verbergt uitgeschakelde onderdelen
 * overal op de site: elementen met data-onderdeel="<id>" verdwijnen en de pagina zelf geeft 404.
 */
import { DIENSTPAGINAS, BEURTEN, isBeurt } from './beurten.js';

export const ONDERDELEN = [
  { id: 'realisaties', label: 'Realisaties', pad: '/realisaties/', soort: 'pagina' },
  ...Object.entries(DIENSTPAGINAS)
    .map(([slug, label]) => ({ id: `dienst:${slug}`, label, pad: `/diensten/${slug}/`, soort: 'dienst', slug })),
];
const GELDIG = new Set(ONDERDELEN.map((o) => o.id));

/**
 * Diensten die we voorlopig niet aanbieden (Simon, 27 december 2026). Ze staan uit tot iemand de schakelaars in
 * /beheer/ bewaart met de dienst aan: vanaf dan telt enkel nog wat in /beheer/ gekozen is.
 */
export const STANDAARD_UIT = ['dienst:keramische-coating', 'dienst:ozonbehandeling-auto', 'dienst:koplampen-polijsten'];

const SCHEMA = 'CREATE TABLE IF NOT EXISTS instellingen (sleutel TEXT PRIMARY KEY, waarde TEXT NOT NULL)';

let cache = { tot: 0, uit: [] };
const BEWAAR_MS = 10_000;

/** Lijst van uitgeschakelde onderdelen (ids). Kort bewaard in het geheugen; bij een fout: de standaard. */
export async function uitgeschakeld(db, { vers = false } = {}) {
  if (!db) return STANDAARD_UIT;
  if (!vers && Date.now() < cache.tot) return cache.uit;
  try {
    await db.prepare(SCHEMA).run();
    const { results } = await db.prepare("SELECT sleutel, waarde FROM instellingen WHERE sleutel IN ('uit', 'uit-beslist')").all();
    const lijst = (sleutel) => JSON.parse(results.find((r) => r.sleutel === sleutel)?.waarde ?? '[]');
    const beslist = lijst('uit-beslist');
    const uit = [...new Set([...lijst('uit'), ...STANDAARD_UIT.filter((id) => !beslist.includes(id))])].filter((id) => GELDIG.has(id));
    cache = { tot: Date.now() + BEWAAR_MS, uit };
    return uit;
  } catch {
    return STANDAARD_UIT;
  }
}

export async function zetUitgeschakeld(db, ids) {
  const uit = [...new Set(ids)].filter((id) => GELDIG.has(id));
  await db.prepare(SCHEMA).run();
  const bewaar = db.prepare('INSERT INTO instellingen (sleutel, waarde) VALUES (?, ?) ON CONFLICT(sleutel) DO UPDATE SET waarde = excluded.waarde');
  await db.batch([bewaar.bind('uit', JSON.stringify(uit)), bewaar.bind('uit-beslist', JSON.stringify(STANDAARD_UIT))]);
  cache = { tot: Date.now() + BEWAAR_MS, uit };
  return uit;
}

/** Is deze beurt uitgeschakeld, samen met de dienstpagina waar ze bij hoort? (voor de boekings-API) */
export const dienstUit = (uit, id) => uit.includes(`dienst:${isBeurt(id) ? BEURTEN[id].dienst : id}`);

/** Pad van een uitgeschakelde pagina? */
export function padUit(uit, pad) {
  return ONDERDELEN.some((o) => uit.includes(o.id) && pad === o.pad);
}
