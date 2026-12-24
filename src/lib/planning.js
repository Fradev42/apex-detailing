/**
 * Planningslogica van de afsprakenplanner. Puur JavaScript, zonder Cloudflare- of Astro-code:
 * gebruikt door de Pages Functions (functions/api/*.js), de planner in de browser en de tests.
 *
 * Tijden zijn lokale Belgische tijd: een datum 'JJJJ-MM-DD' en minuten na middernacht (480 = 8:00).
 */

/** PLAATSHOUDER: instellingen van de planning. */
export const PLANNING = {
  /** Werkdagen: 1 = maandag … 5 = vrijdag (Simon: maandag tot vrijdag, 8 tot 18 uur). */
  werkdagen: [1, 2, 3, 4, 5],
  open: 8 * 60,
  sluit: 18 * 60,
  /** Tot wanneer we na 18 uur mogen doorwerken (aan 200 %). */
  avondTot: 22 * 60,
  /** Starttijden per half uur. */
  stap: 30,
  /** Verplaatsing en opruimen tussen twee klanten. */
  buffer: 30,
  /** We zijn met twee: zoveel mensen kunnen tegelijk op een afspraak zijn (zie bezetting.js). */
  mensen: 2,
  /** Eén bus met materiaal: zoveel detailingbeurten tegelijk. */
  detailingTegelijk: 1,
  /** Kortste blok dat zin heeft (ook bij opsplitsen). */
  minBlok: 60,
  /** Ten vroegste boeken: zoveel dagen vooruit (1 = vanaf morgen). */
  minDagenVooruit: 1,
  /** Zo ver vooruit kan je boeken. */
  maxDagenVooruit: 42,
  /** Opsplitsen over hooguit zoveel extra werkdagen. */
  maxSplitDagen: 4,
  /** Gesloten dagen (feestdagen, verlof), naast blokkeringen in de beheerpagina. */
  gesloten: [
    '2026-12-25', '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-17',
    '2027-07-21', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25',
  ],
};

/**
 * Tijdslot per dienst (in minuten), voor een middelgrote personenwagen. Bewust ruim en enkel intern: klanten zien
 * alleen het startuur (Simon, 24 december 2026). Verlaag een slot zodra we onze echte tijden gemeten hebben, dan
 * passen er meer beurten in een dag. Een slot verlengen? Kijk dan ook de prijs na (src/data/diensten.ts).
 */
export const DUUR = {
  'exterieur-handwas': 120,
  interieurreiniging: 210,
  'volledige-detailing': 390,
  polijsten: 510,
  'keramische-coating': 840,
  'leasewagen-inleveren': 390,
  // Extra's (14 december 2026).
  'koplampen-polijsten': 90,
  'ozonbehandeling-auto': 90,
  'dashcam-inbouwen': 120,
  'tweedehands-auto-checken': 90,
};

/** Langer werk voor grotere wagens. */
export const FORMAAT_FACTOR = { '': 1, personenwagen: 1, suv: 1.15, bestelwagen: 1.3 };

export const KEUZES_PLANNING = ['past', 'buiten', 'split'];

const rondOp = (min, stap) => Math.ceil(min / stap) * stap;

/** Slot in minuten. `tijden`: DUUR, of de gemeten tijden uit Workshop (src/lib/gemeten-tijden.js). */
export function duurVan(dienst, formaat = '', tijden = DUUR) {
  const basis = Object.hasOwn(tijden, dienst) ? tijden[dienst] : 0;
  if (!basis) return 0;
  return rondOp(basis * (FORMAAT_FACTOR[formaat] ?? 1), 30);
}

export const uur = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

/** Weekdag (1 = maandag … 7 = zondag) van een datum 'JJJJ-MM-DD'. */
export function weekdag(datum) {
  const d = new Date(`${datum}T12:00:00Z`).getUTCDay();
  return d === 0 ? 7 : d;
}

export function plusDagen(datum, n) {
  const d = new Date(`${datum}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const isGeldigeDatum = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && new Date(`${d}T12:00:00Z`).toISOString().slice(0, 10) === d;

export const isWerkdag = (datum, p = PLANNING) => p.werkdagen.includes(weekdag(datum)) && !p.gesloten.includes(datum);

/** Vandaag in België, als 'JJJJ-MM-DD'. */
export function vandaagInBelgie(nu = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' }).format(nu);
}

/** De werkdagen die je kan boeken, vanaf vandaag gerekend. */
export function boekbareDagen(vandaag, p = PLANNING) {
  const dagen = [];
  for (let i = p.minDagenVooruit; i <= p.maxDagenVooruit; i++) {
    const d = plusDagen(vandaag, i);
    if (isWerkdag(d, p)) dagen.push(d);
  }
  return dagen;
}

/**
 * Bezette intervallen van één dag, met buffer erachter en ervoor.
 * `boekingen`: [{ datum, start, eind }] (ook blokkeringen).
 */
function bezet(datum, boekingen, p) {
  return boekingen
    .filter((b) => b.datum === datum)
    .map((b) => ({ van: b.start - p.buffer, tot: b.eind + p.buffer }))
    .sort((a, b) => a.van - b.van);
}

/** Tot wanneer is het vrij vanaf `start` (of null als `start` zelf bezet is)? */
function vrijTot(start, intervallen, grens) {
  let einde = grens;
  for (const i of intervallen) {
    if (i.van <= start && i.tot > start) return null;
    if (i.van > start) { einde = Math.min(einde, i.van); break; }
  }
  return einde;
}

/** Eerste vrije blokken op volgende werkdagen voor de resterende minuten (opsplitsen). */
function splitsRest(datum, rest, boekingen, p) {
  const blokken = [];
  let dag = datum;
  for (let n = 0; n < p.maxSplitDagen * 3 && rest > 0 && blokken.length < p.maxSplitDagen; n++) {
    dag = plusDagen(dag, 1);
    if (!isWerkdag(dag, p)) continue;
    const intervallen = bezet(dag, boekingen, p);
    for (let s = p.open; s + p.minBlok <= p.sluit && rest > 0; s += p.stap) {
      const tot = vrijTot(s, intervallen, p.sluit);
      if (tot === null || tot - s < Math.min(p.minBlok, rest)) continue;
      const lengte = Math.min(rest, tot - s);
      blokken.push({ datum: dag, start: s, eind: s + lengte });
      rest -= lengte;
      break; // hooguit één blok per dag
    }
  }
  return rest > 0 ? null : blokken;
}

/**
 * Alle mogelijke starttijden op een dag, met per start de keuzes:
 *  - past:   past volledig binnen de werkuren
 *  - buiten: doorwerken na 18 uur (aan 200 %), met het aantal minuten na 18 uur
 *  - split:  het eerste deel nu, de rest op de eerstvolgende vrije momenten
 */
export function mogelijkheden(datum, minuten, boekingen, p = PLANNING) {
  if (!minuten || !isWerkdag(datum, p)) return [];
  const intervallen = bezet(datum, boekingen, p);
  const uit = [];
  for (let s = p.open; s + p.minBlok <= p.sluit; s += p.stap) {
    const tot = vrijTot(s, intervallen, p.sluit);
    if (tot === null || tot - s < p.minBlok) continue;
    const optie = { start: s, past: s + minuten <= tot };
    if (!optie.past) {
      // Na 18 uur doorwerken kan enkel als het vrij is tot 18 uur en de avond ook vrij is.
      const eind = s + minuten;
      const avondVrijTot = tot === p.sluit ? vrijTot(p.sluit, intervallen, p.avondTot) : null;
      if (avondVrijTot !== null && eind <= avondVrijTot) {
        optie.buiten = { eind, minutenNa18: eind - p.sluit };
      }
      const rest = minuten - (tot - s);
      // Opsplitsen enkel als ook het laatste deel de moeite is (minstens een uur).
      const blokken = rest >= p.minBlok ? splitsRest(datum, rest, boekingen, p) : null;
      if (blokken) optie.split = [{ datum, start: s, eind: tot }, ...blokken];
    }
    if (optie.past || optie.buiten || optie.split) uit.push(optie);
  }
  return uit;
}

/**
 * Het volledige plan voor een gekozen start en keuze, of null als het niet (meer) kan.
 * Geeft blokken terug: [{ datum, start, eind, soort: 'normaal' | 'buiten' | 'deel' }].
 */
export function maakPlan({ datum, start, keuze, minuten }, boekingen, p = PLANNING) {
  const optie = mogelijkheden(datum, minuten, boekingen, p).find((o) => o.start === start);
  if (!optie) return null;
  if (optie.past) return [{ datum, start, eind: start + minuten, soort: 'normaal' }];
  if (keuze === 'buiten' && optie.buiten) return [{ datum, start, eind: optie.buiten.eind, soort: 'buiten' }];
  if (keuze === 'split' && optie.split) return optie.split.map((b) => ({ ...b, soort: 'deel' }));
  return null;
}

const DAGEN = ['', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];

/** "dinsdag 15 december" */
export function datumTekst(datum) {
  const [, m, d] = datum.split('-').map(Number);
  return `${DAGEN[weekdag(datum)]} ${d} ${MAANDEN[m - 1]}`;
}

export const blokTekst = (b) => `${datumTekst(b.datum)} van ${uur(b.start)} tot ${uur(b.eind)}`;
/** Moment voor de klant: enkel het startuur. Hoe lang we reserveren, vermelden we bewust niet (Simon, 24 december 2026). */
export const startTekst = (b) => `${datumTekst(b.datum)} vanaf ${uur(b.start)}`;
