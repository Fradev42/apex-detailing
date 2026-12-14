/**
 * Logica van het offerteformulier voor bedrijven (/bedrijven/), gedeeld door de Cloudflare Pages Function
 * (functions/api/offerte.js), het formulier in de browser en de tests (tests/offerte.test.mjs).
 * Hergebruikt de controles van het afspraakformulier.
 */
import { telefoonGeldig, emailGeldig } from './afspraak-logica.js';

export const VELDEN = {
  bedrijf: 'Bedrijf',
  naam: 'Naam',
  telefoon: 'Telefoonnummer',
  email: 'E-mailadres',
  gemeente: 'Adres van de wagens (gemeente)',
  aantal: 'Aantal wagens',
  soort: 'Soort wagens',
  formule: 'Formule',
  ritme: 'Hoe vaak',
  boodschap: 'Boodschap',
  bron: 'Eerste bezoek (bron | pagina)',
};

export const KEUZES = {
  aantal: { '3-5': '3 tot 5', '6-15': '6 tot 15', '16-40': '16 tot 40', '40+': 'Meer dan 40' },
  soort: { personenwagens: 'Personenwagens', bestelwagens: 'Bestelwagens', gemengd: 'Gemengd' },
  formule: { buitenwas: 'Onderhoudswas buiten', 'binnen-buiten': 'Binnen en buiten', grondig: 'Grondige beurt', advies: 'Weet ik nog niet, graag advies' },
  ritme: { wekelijks: 'Wekelijks', tweewekelijks: 'Om de twee weken', maandelijks: 'Maandelijks', kwartaal: 'Per kwartaal', eenmalig: 'Eenmalig of proefronde' },
};

/** Velden die een keuze uit de lijst moeten zijn; enkel aantal is verplicht. */
const VERPLICHTE_KEUZE = ['aantal'];

export const FOUTMELDINGEN = {
  bedrijf: 'Vul de naam van je bedrijf in.',
  naam: 'Vul je naam in.',
  telefoon: 'Vul een telefoonnummer in waarop we je kunnen bereiken, bijvoorbeeld 0470 12 34 56.',
  email: 'Vul een geldig e-mailadres in, dan sturen we de offerte daarheen.',
  gemeente: 'Vul de gemeente in waar de wagens staan.',
  aantal: 'Kies ongeveer hoeveel wagens het zijn.',
  soort: 'Kies een van de mogelijkheden in de lijst.',
  formule: 'Kies een van de mogelijkheden in de lijst.',
  ritme: 'Kies een van de mogelijkheden in de lijst.',
};

const MAX = { bedrijf: 120, naam: 120, telefoon: 40, email: 160, gemeente: 80, aantal: 10, soort: 20, formule: 20, ritme: 20, boodschap: 3000, bron: 200 };

export function leesOfferte(formData) {
  const g = {};
  for (const veld of Object.keys(VELDEN)) {
    const waarde = formData.get(veld);
    let tekst = typeof waarde === 'string' ? waarde.replace(/\r\n?/g, '\n') : '';
    if (veld !== 'boodschap') tekst = tekst.replace(/\n+/g, ' ');
    g[veld] = tekst.trim().slice(0, MAX[veld]);
  }
  g.bron = g.bron.replace(/[^a-z0-9 ./:_|?=&-]/gi, '').trim();
  const lokaas = formData.get('website');
  g._lokaas = typeof lokaas === 'string' ? lokaas : '';
  return g;
}

export function controleerOfferte(g) {
  const fouten = [];
  if (!g.bedrijf) fouten.push('bedrijf');
  if (!g.naam) fouten.push('naam');
  if (!telefoonGeldig(g.telefoon)) fouten.push('telefoon');
  // Een offerte sturen we per mail: e-mail is hier verplicht.
  if (!emailGeldig(g.email)) fouten.push('email');
  if (!g.gemeente) fouten.push('gemeente');
  for (const [veld, lijst] of Object.entries(KEUZES)) {
    const leegMag = !VERPLICHTE_KEUZE.includes(veld);
    if (!(g[veld] in lijst) && !(leegMag && g[veld] === '')) fouten.push(veld);
  }
  return fouten;
}

export const isSpam = (g) => g._lokaas.trim() !== '';

const eenRegel = (t) => t.replace(/[\r\n]+/g, ' ');

export function bouwOfferteEmail(g) {
  const weergave = { ...g };
  for (const [veld, lijst] of Object.entries(KEUZES)) weergave[veld] = lijst[g[veld]] || '';
  const regels = Object.entries(VELDEN).map(([veld, label]) => `${label}: ${weergave[veld] || '-'}`).join('\n');
  return {
    onderwerp: eenRegel(`Offerteaanvraag bedrijfswagens: ${g.bedrijf}, ${weergave.aantal} wagens, ${g.gemeente}`),
    tekst: `Nieuwe offerteaanvraag voor bedrijfswagens via apexdetailing.be/bedrijven/.\n\n${regels}\n`,
    antwoordAan: eenRegel(g.email),
  };
}

/** Bevestiging voor de aanvrager, bewust zonder ingevulde tekst (geen misbruik als spamkanaal). */
export function bouwOfferteBevestiging(g, { naam, telefoon = '' }) {
  if (!emailGeldig(g.email)) return undefined;
  return {
    aan: eenRegel(g.email),
    onderwerp: `Je offerteaanvraag bij ${naam} is goed ontvangen`,
    tekst: [
      'Goedendag,',
      '',
      `Bedankt voor je aanvraag voor de wagens van je bedrijf. We nemen binnen één werkdag contact met je op om een proefronde en een vast ritme af te spreken. Daarna krijg je de offerte per mail.`,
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
