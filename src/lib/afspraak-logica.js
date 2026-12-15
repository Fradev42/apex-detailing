/**
 * Logica van het afspraakformulier, gedeeld door de Cloudflare Pages Function
 * (functions/api/afspraak.js), het formulier in de browser en de tests (tests/afspraak.test.mjs).
 * Geen Cloudflare- of Astro-specifieke code.
 */

/** Diensten in de keuzelijst. Houd de sleutels gelijk aan de slugs in src/data/diensten.ts (de test controleert dat). */
export const DIENSTEN = {
  'exterieur-handwas': 'Exterieur handwas',
  interieurreiniging: 'Interieurreiniging',
  'volledige-detailing': 'Volledige detailing',
  polijsten: 'Polijsten en lakcorrectie',
  'keramische-coating': 'Keramische coating',
  'leasewagen-inleveren': 'Leasewagen inleverklaar',
  'koplampen-polijsten': 'Koplampen polijsten',
  'ozonbehandeling-auto': 'Ozonbehandeling',
  'dashcam-inbouwen': 'Dashcam inbouwen',
  'tweedehands-auto-checken': 'Lakcheck tweedehandswagen',
  advies: 'Ik weet het nog niet, graag advies',
};

export const VELDEN = {
  naam: 'Naam',
  telefoon: 'Telefoonnummer',
  email: 'E-mailadres',
  gemeente: 'Postcode of gemeente',
  dienst: 'Dienst',
  wagen: 'Wagen',
  formaat: 'Soort wagen',
  datum: 'Voorkeursdatum',
  dagdeel: 'Voorkeur dagdeel',
  water_stroom: 'Water en stroom ter plaatse',
  boodschap: 'Boodschap',
  herkomst: 'Hoe kent de klant ons',
  bron: 'Eerste bezoek (bron | pagina)',
};

/** Antwoorden op "Hoe ken je ons?" in de planner. De sleutel komt in de database, het label in mails en /beheer/. */
export const HERKOMST = {
  google: 'Google zoeken',
  'google-maps': 'Google Maps',
  kaartje: 'Visitekaartje',
  'via-iemand': 'Via iemand die ons kent',
  'sociale-media': 'Sociale media',
  'collection-care': 'APEX Collection Care',
  anders: 'Anders',
};

/** Bron van het bezoek, zoals de site die bij de eerste pagina noteert (src/layouts/Base.astro): "kaart | /afspraak/". */
export const schoneBron = (t) => String(t ?? '').replace(/[^a-z0-9 ./:_|?=&-]/gi, '').trim().slice(0, 200);

export const FOUTMELDINGEN = {
  naam: 'Vul je naam in.',
  telefoon: 'Vul een telefoonnummer in waarop we je kunnen bereiken, bijvoorbeeld 0470 12 34 56.',
  email: 'Dit e-mailadres lijkt niet te kloppen. Laat het veld leeg als je liever geen e-mailadres opgeeft.',
  gemeente: 'Vul je postcode of gemeente in, zodat we weten waar we moeten zijn.',
  dienst: 'Kies een dienst, of "Ik weet het nog niet".',
  formaat: 'Kies een van de mogelijkheden in de lijst.',
  datum: 'Kies een datum vanaf vandaag.',
  dagdeel: 'Kies een van de mogelijkheden in de lijst.',
  water_stroom: 'Kies een van de mogelijkheden in de lijst.',
};

const MAX = { naam: 120, telefoon: 40, email: 160, gemeente: 80, dienst: 40, wagen: 120, formaat: 30, datum: 10, dagdeel: 20, water_stroom: 20, boodschap: 3000, herkomst: 30, bron: 200 };

export const KEUZES = {
  dienst: Object.keys(DIENSTEN),
  formaat: ['', 'personenwagen', 'suv', 'bestelwagen'],
  dagdeel: ['', 'voormiddag', 'namiddag', 'buiten-werkuren'],
  water_stroom: ['', 'beide', 'enkel-stroom', 'geen', 'weet-niet'],
};

export function leesFormulier(formData) {
  const g = {};
  for (const veld of Object.keys(VELDEN)) {
    const waarde = formData.get(veld);
    let tekst = typeof waarde === 'string' ? waarde.replace(/\r\n?/g, '\n') : '';
    if (veld !== 'boodschap') tekst = tekst.replace(/\n+/g, ' ');
    g[veld] = tekst.trim().slice(0, MAX[veld]);
  }
  if (!(g.herkomst in HERKOMST)) g.herkomst = '';
  g.bron = schoneBron(g.bron);
  const lokaas = formData.get('website');
  g._lokaas = typeof lokaas === 'string' ? lokaas : '';
  return g;
}

export const telefoonGeldig = (t) => /^[0-9+()./\s-]{8,40}$/.test(t) && (t.match(/\d/g) || []).length >= 8;
export const emailGeldig = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
/** Datum in de vorm JJJJ-MM-DD, niet in het verleden (vandaag mag), hooguit een jaar vooruit. */
export function datumGeldig(d, vandaag = new Date()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const dag = new Date(`${d}T12:00:00Z`);
  if (Number.isNaN(dag.getTime()) || dag.toISOString().slice(0, 10) !== d) return false;
  const nu = new Date(Date.UTC(vandaag.getFullYear(), vandaag.getMonth(), vandaag.getDate(), 12));
  const verschil = (dag - nu) / 86400000;
  return verschil >= -1 && verschil <= 366; // -1: speling voor tijdzones
}

export function controleer(g, vandaag) {
  const fouten = [];
  if (!g.naam) fouten.push('naam');
  if (!telefoonGeldig(g.telefoon)) fouten.push('telefoon');
  if (g.email && !emailGeldig(g.email)) fouten.push('email');
  if (!g.gemeente) fouten.push('gemeente');
  for (const [veld, lijst] of Object.entries(KEUZES)) if (!lijst.includes(g[veld])) fouten.push(veld);
  if (g.datum && !datumGeldig(g.datum, vandaag)) fouten.push('datum');
  return fouten;
}

export const isSpam = (g) => g._lokaas.trim() !== '';

const eenRegel = (t) => t.replace(/[\r\n]+/g, ' ');

export function bouwEmail(g) {
  const weergave = { ...g, dienst: DIENSTEN[g.dienst] || g.dienst, herkomst: HERKOMST[g.herkomst] || '' };
  const regels = Object.entries(VELDEN).map(([veld, label]) => `${label}: ${weergave[veld] || '-'}`).join('\n');
  return {
    onderwerp: eenRegel(`Afspraakaanvraag ${weergave.dienst}: ${g.naam}, ${g.gemeente}`),
    tekst: `Nieuwe afspraakaanvraag via de website.\n\n${regels}\n`,
    antwoordAan: g.email ? eenRegel(g.email) : undefined,
  };
}

/** Bevestiging voor de aanvrager, bewust zonder ingevulde tekst (geen misbruik als spamkanaal). */
export function bouwBevestiging(g, { naam, telefoon = '' }) {
  if (!g.email || !emailGeldig(g.email)) return undefined;
  return {
    aan: eenRegel(g.email),
    onderwerp: `Je aanvraag bij ${naam} is goed ontvangen`,
    tekst: [
      'Goedendag,',
      '',
      `Bedankt voor je aanvraag bij ${naam}. We nemen binnen één werkdag contact met je op om een moment vast te leggen en de prijs te bevestigen.`,
      ...(telefoon ? ['', `Liever meteen iemand spreken? Bel ons op ${telefoon}.`] : []),
      '',
      'Heb je deze aanvraag niet zelf gedaan? Dan mag je deze e-mail negeren.',
      '',
      'Met vriendelijke groeten,',
      naam,
      '',
    ].join('\n'),
  };
}
