/**
 * Tijdsloten afgeleid uit de werkorders in APEX Workshop (beslissing Simon, 24 december 2026).
 * Workshop levert per afgewerkte werkorder: dienst, soort wagen, minuten en datum (geen klantgegevens).
 * Vanaf MINIMUM metingen van een dienst vervangt de gemeten tijd de schatting in DUUR (planning.js).
 *
 * Een klant wacht nooit op Workshop: de metingen staan in D1 (tabel instellingen) en worden op de
 * achtergrond ververst. Is Workshop onbereikbaar of niet gekoppeld, dan gelden de laatste metingen of DUUR.
 * Koppeling: secret WORKSHOP_TIJDEN_SLEUTEL in Cloudflare, gelijk aan SERVICE_TIMINGS_KEY in Workshop.
 */
import { DUUR, FORMAAT_FACTOR, formaatFactor } from './planning.js';
import { DIENSTEN } from './afspraak-logica.js';

const WORKSHOP_URL = 'https://nruaxijsfgwflublxrej.supabase.co/functions/v1/service-timings';

export const MINIMUM = 5;
/** Enkel de recentste metingen tellen: zo volgt het slot als we sneller worden. */
const RECENTSTE = 20;
/** Buiten deze grenzen (t.o.v. de schatting) is een timer vergeten of te vroeg gestopt: niet meetellen. */
const BRUIKBAAR = [0.25, 3];
/** Een gemeten slot wijkt nooit verder dan dit af van de schatting. */
const GRENS = [0.5, 1.5];
const VERVERS_MS = 6 * 3600_000;

const SCHEMA = 'CREATE TABLE IF NOT EXISTS instellingen (sleutel TEXT PRIMARY KEY, waarde TEXT NOT NULL)';
const SLUG = Object.fromEntries(Object.entries(DIENSTEN).map(([slug, naam]) => [naam, slug]));
const FORMAATNAAM = { suv: 'SUV', bestelwagen: 'Bestelwagen' };

/** De tekst die als taak op de werkorder moet staan, zodat Workshop de tijd aan de dienst koppelt. */
export const taakTekst = (dienst, formaat = '') => (DUUR[dienst] ? `${DIENSTEN[dienst]}${FORMAATNAAM[formaat] ? ` (${FORMAATNAAM[formaat]})` : ''}` : '');

/** Antwoord van Workshop → geldige metingen. Alles wat niet klopt, valt weg. */
export function leesMetingen(antwoord) {
  const rijen = Array.isArray(antwoord?.measurements) ? antwoord.measurements : [];
  return rijen.flatMap((r) => {
    const dienst = Object.hasOwn(SLUG, r?.service) ? SLUG[r.service] : '';
    const minuten = Number(r?.minutes);
    if (!DUUR[dienst] || !(minuten > 0) || !Object.hasOwn(FORMAAT_FACTOR, r.size)) return [];
    return [{ dienst, formaat: r.size, minuten, datum: String(r.date || '').slice(0, 10) }];
  });
}

/**
 * Per dienst: aantal bruikbare metingen, genegeerde metingen, het gemeten slot (minuten voor een gewone
 * wagen, of null) en de tijd waarmee de planner rekent. Het slot is ruim: 80 % van de beurten past erin.
 */
export function berekenTijden(metingen) {
  return Object.fromEntries(Object.entries(DUUR).map(([dienst, schatting]) => {
    const alle = metingen.filter((m) => m.dienst === dienst)
      .sort((a, b) => b.datum.localeCompare(a.datum))
      .map((m) => m.minuten / formaatFactor(dienst, m.formaat));
    const bruikbaar = alle.filter((min) => min >= schatting * BRUIKBAAR[0] && min <= schatting * BRUIKBAAR[1]);
    const recent = bruikbaar.slice(0, RECENTSTE).sort((a, b) => a - b);
    const p80 = recent.length ? recent[Math.ceil(recent.length * 0.8) - 1] : null;
    const gebruikt = recent.length >= MINIMUM;
    return [dienst, {
      aantal: bruikbaar.length,
      genegeerd: alle.length - bruikbaar.length,
      gemeten: p80 === null ? null : Math.round(p80),
      gebruikt,
      minuten: gebruikt ? Math.round(Math.min(schatting * GRENS[1], Math.max(schatting * GRENS[0], p80))) : schatting,
    }];
  }));
}

async function bewaard(db) {
  try {
    const rij = await db.prepare("SELECT waarde FROM instellingen WHERE sleutel = 'gemeten-tijden'").first();
    return rij ? JSON.parse(rij.waarde) : null;
  } catch { return null; } // tabel bestaat nog niet
}

async function bewaar(db, waarde) {
  await db.prepare(SCHEMA).run();
  await db.prepare("INSERT INTO instellingen (sleutel, waarde) VALUES ('gemeten-tijden', ?) ON CONFLICT(sleutel) DO UPDATE SET waarde = excluded.waarde").bind(JSON.stringify(waarde)).run();
}

/** Haalt de metingen op en bewaart ze. Mislukt dat, dan blijven de vorige staan tot de volgende poging. */
export async function ververs(env, haal = fetch) {
  const vorige = await bewaard(env.DB);
  const nu = Date.now();
  let nieuw;
  try {
    const r = await haal(WORKSHOP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.WORKSHOP_TIJDEN_SLEUTEL}` },
      body: JSON.stringify({ services: Object.keys(DUUR).map((slug) => DIENSTEN[slug]) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error(`Workshop antwoordt ${r.status}`);
    const antwoord = await r.json();
    if (!Array.isArray(antwoord?.measurements)) throw new Error('Onverwacht antwoord van Workshop');
    nieuw = { metingen: leesMetingen(antwoord), opgehaald: nu, geprobeerd: nu, fout: false };
  } catch (e) {
    console.error('Gemeten tijden ophalen mislukt:', e.message);
    nieuw = { metingen: vorige?.metingen ?? [], opgehaald: vorige?.opgehaald ?? 0, geprobeerd: nu, fout: true };
  }
  await bewaar(env.DB, nieuw);
  return nieuw;
}

/** Tijd per dienst voor de planner, in dezelfde vorm als DUUR. Ververst op de achtergrond als het tijd is. */
export async function slotTijden(env, waitUntil) {
  if (!env.WORKSHOP_TIJDEN_SLEUTEL) return DUUR;
  const stand = await bewaard(env.DB);
  if (Date.now() - (stand?.geprobeerd ?? 0) > VERVERS_MS) waitUntil(ververs(env).catch((e) => console.error('Gemeten tijden bewaren mislukt:', e.message)));
  return Object.fromEntries(Object.entries(berekenTijden(stand?.metingen ?? [])).map(([dienst, t]) => [dienst, t.minuten]));
}
