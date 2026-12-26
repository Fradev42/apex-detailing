/**
 * Extra vragen in de planner, per dienst: wie zijn koplampen laat polijsten krijgt andere vragen dan wie
 * zijn leasewagen inlevert. Eén lijst voor de browser (Planner.astro tekent ze) en de server
 * (functions/api/boeken.js controleert ze). Een vraag toevoegen of weghalen doe je enkel hier.
 *
 * Soorten: 'keuze' (keuzelijst), 'vinkjes' (meerdere antwoorden), 'tekst' en 'datum'.
 * De antwoorden komen als leesbare regels ("Label: antwoord") in de kolom `details` van de boeking,
 * en zo in /beheer/, de mail naar het team en de teamagenda.
 */
import { datumGeldig } from './afspraak-logica.js';

const BEKLEDING = {
  id: 'bekleding', soort: 'keuze', label: 'Bekleding van de zetels',
  opties: { stof: 'Stof', leder: 'Leder of kunstleder', alcantara: 'Alcantara of suède', gemengd: 'Gemengd', 'weet-niet': 'Weet ik niet' },
};
const BINNEN = {
  id: 'binnen', soort: 'vinkjes', label: 'Wat mogen we binnen verwachten?',
  opties: { dierenhaar: 'Haar van huisdieren', vlekken: 'Vlekken in zetels of tapijt', kruimels: 'Veel zand of kruimels', geur: 'Een hardnekkige geur', kinderzitjes: 'Kinderzitjes die eruit moeten' },
};
const BUITEN = {
  id: 'buiten', soort: 'vinkjes', label: 'Is er iets bijzonders aan de buitenkant?',
  opties: { teer: 'Teer of vliegroest', hars: 'Hars of vogelpoep', mat: 'Matte lak of wrapfolie', coating: 'Er zit al een coating op', cabrio: 'Stoffen cabriodak' },
};
const OVERDEKT = {
  id: 'overdekt', soort: 'keuze', label: 'Is er een overdekte plek om te werken?',
  opties: { garage: 'Ja, een garage', carport: 'Ja, een carport of afdak', nee: 'Nee', 'weet-niet': 'Weet ik nog niet' },
};
const LAKKLEUR = { id: 'lakkleur', soort: 'tekst', label: 'Kleur van de lak', max: 60, placeholder: 'Bv. zwart metallic' };

const POLIJSTEN = [
  LAKKLEUR,
  OVERDEKT,
  { id: 'lakstaat', soort: 'vinkjes', label: 'Wat wil je weg?', opties: { wasstraat: 'Fijne krasjes van de wasstraat', dof: 'Doffe of verweerde lak', diep: 'Diepere krassen', hologram: 'Hologrammen van eerder polijstwerk' } },
  { id: 'overgespoten', soort: 'keuze', label: 'Is de wagen ooit overgespoten?', opties: { nee: 'Nee', deels: 'Ja, een deel', volledig: 'Ja, volledig', 'weet-niet': 'Weet ik niet' } },
];

/** Vragen per beurt (sleutel uit src/lib/beurten.js), in de volgorde waarin ze verschijnen. */
export const EXTRA_VELDEN = {
  onderhoudswas: [BUITEN],
  'exterieur-handwas': [BUITEN],
  'dieptereiniging-buiten': [BUITEN],
  interieurkuis: [BINNEN],
  'was-en-kuis': [BINNEN, BUITEN],
  'premium-en-kuis': [BINNEN, BUITEN],
  'was-en-interieur': [BEKLEDING, BINNEN, BUITEN],
  interieurreiniging: [BEKLEDING, BINNEN],
  'volledige-detailing': [BEKLEDING, BINNEN, BUITEN],
  polijsten: POLIJSTEN,
  'polijsten-2': POLIJSTEN,
  'polijsten-3': POLIJSTEN,
  'keramische-coating': [
    LAKKLEUR,
    OVERDEKT,
    { id: 'leeftijd', soort: 'keuze', label: 'Hoe oud is de wagen?', opties: { nieuw: 'Nieuw of jonger dan 6 maanden', jong: '6 maanden tot 3 jaar', ouder: 'Ouder dan 3 jaar' } },
    { id: 'coatingopties', soort: 'vinkjes', label: 'Wil je er iets bij laten coaten?', opties: { velgen: 'Velgen', ramen: 'Ramen' } },
  ],
  'leasewagen-inleveren': [
    { id: 'inleverdatum', soort: 'datum', label: 'Wanneer lever je de wagen in?', hint: 'Zo zijn we zeker op tijd klaar.' },
    { id: 'leasemaatschappij', soort: 'tekst', label: 'Leasemaatschappij', max: 80, placeholder: 'Bv. Arval of Ayvens' },
    BEKLEDING,
    BINNEN,
    { id: 'schade', soort: 'vinkjes', label: 'Welke schade zie je zelf?', opties: { krasjes: 'Lichte krasjes', diep: 'Diepe krassen', deuken: 'Deuken of steenslag', velgen: 'Beschadigde velgen' } },
  ],
  'koplampen-polijsten': [
    { id: 'koplampen', soort: 'keuze', label: 'Hoeveel koplampen?', opties: { twee: 'Beide koplampen', een: 'Eén koplamp' } },
    { id: 'koplampstaat', soort: 'vinkjes', label: 'Hoe zien ze eruit?', opties: { geel: 'Geel of dof', krassen: 'Krassen', vocht: 'Vocht of vuil aan de binnenkant' } },
  ],
  'ozonbehandeling-auto': [
    { id: 'geur', soort: 'vinkjes', label: 'Welke geur moet weg?', verplicht: true, fout: 'Duid aan welke geur je ruikt.', opties: { rook: 'Rook', dieren: 'Hond of ander dier', vocht: 'Muf of vochtig', gemorst: 'Gemorste melk, eten of braaksel', onbekend: 'Ik weet niet waar het vandaan komt' } },
    { id: 'gereinigd', soort: 'keuze', label: 'Is het interieur pas gereinigd?', opties: { ja: 'Ja', nee: 'Nee' } },
  ],
  'dashcam-inbouwen': [
    { id: 'dashcam', soort: 'keuze', label: 'Heb je al een dashcam?', verplicht: true, fout: 'Laat weten of je al een dashcam hebt.', opties: { ja: 'Ja, bouw die in', nee: 'Nee, stel mij een model voor' } },
    { id: 'dashcammodel', soort: 'tekst', label: 'Merk en model van de dashcam', max: 80, placeholder: 'Bv. Viofo A129', als: { dashcam: 'ja' } },
    { id: 'hardwirekit', soort: 'keuze', label: 'Heb je er een hardwire-kit bij?', als: { dashcam: 'ja' }, opties: { ja: 'Ja', nee: 'Nee, breng er een mee', 'weet-niet': 'Weet ik niet' } },
    { id: 'achtercamera', soort: 'keuze', label: 'Ook een camera achteraan?', opties: { ja: 'Ja', nee: 'Nee' } },
  ],
  'tweedehands-auto-checken': [
    { id: 'verkoper', soort: 'keuze', label: 'Wie verkoopt de wagen?', opties: { particulier: 'Een particulier', handelaar: 'Een handelaar of garage', lease: 'Ik neem mijn leasewagen over', eigen: 'Het is al mijn wagen' } },
    { id: 'verkoper_akkoord', soort: 'keuze', label: 'Is de verkoper akkoord met de check?', als: { verkoper: ['particulier', 'handelaar', 'lease'] }, opties: { ja: 'Ja', nee: 'Nog niet gevraagd' } },
    { id: 'advertentie', soort: 'tekst', label: 'Link naar de advertentie', max: 300, placeholder: 'https://…' },
    { id: 'aanwezig', soort: 'keuze', label: 'Ben je er zelf bij?', opties: { ja: 'Ja', nee: 'Nee, stuur mij het verslag' } },
  ],
};

const STANDAARD = {
  gemeente: { label: 'Adres of gemeente', placeholder: 'Bv. Kerkstraat 1, 8800 Roeselare' },
  wagen: { label: 'Merk en model', placeholder: 'Bv. Volkswagen Golf', verplicht: false },
  boodschap: { placeholder: 'Bv. ondergrondse garage, code van de poort …' },
};
/** Vaste velden die er bij een dienst anders uitzien. */
const AANGEPAST = {
  'dashcam-inbouwen': { wagen: { placeholder: 'Bv. Volkswagen Golf 8, 2022', verplicht: true } },
  'tweedehands-auto-checken': {
    gemeente: { label: 'Adres waar de wagen staat', placeholder: 'Bv. adres van de verkoper' },
    wagen: { label: 'Merk, model en bouwjaar', placeholder: 'Bv. BMW 320d, 2019', verplicht: true },
    boodschap: { placeholder: 'Bv. naam en nummer van de verkoper, wat je zelf al opmerkte …' },
  },
};

export const veldenVoor = (dienst) => (Object.hasOwn(EXTRA_VELDEN, String(dienst)) ? EXTRA_VELDEN[dienst] : []);

export function vasteVelden(dienst) {
  const a = (Object.hasOwn(AANGEPAST, String(dienst)) && AANGEPAST[dienst]) || {};
  return Object.fromEntries(Object.entries(STANDAARD).map(([naam, v]) => [naam, { ...v, ...a[naam] }]));
}

/** Hoort deze vraag erbij, gezien de andere antwoorden? (`als: { dashcam: 'ja' }`) */
export const veldZichtbaar = (veld, antwoorden) => Object.entries(veld.als || {})
  .every(([id, waarde]) => [waarde].flat().includes(antwoorden[id]));

/** Foutmelding bij een extra vraag. */
export const extraFout = (veld) => veld.fout || (veld.soort === 'datum' ? 'Kies een datum vanaf vandaag.' : 'Kies een van de mogelijkheden.');

/**
 * Controleert de antwoorden op de extra vragen. Alleen gekende vragen en keuzes komen erdoor.
 * Geeft { details, fouten }: details = leesbare regels, fouten = 'x_<id>' (de naam van het veld in het formulier).
 */
export function leesExtra(dienst, invoer) {
  const antwoorden = invoer && typeof invoer === 'object' && !Array.isArray(invoer) ? invoer : {};
  const regels = [];
  const fouten = [];
  for (const veld of veldenVoor(dienst)) {
    if (!veldZichtbaar(veld, antwoorden)) continue;
    const ruw = antwoorden[veld.id];
    let waarde = '';
    if (veld.soort === 'vinkjes') {
      waarde = [ruw].flat().filter((v) => typeof v === 'string' && Object.hasOwn(veld.opties, v)).map((v) => veld.opties[v]).join(', ');
    } else if (typeof ruw === 'string' && ruw.trim()) {
      const t = ruw.replace(/\s+/g, ' ').trim();
      if (veld.soort === 'tekst') waarde = t.slice(0, veld.max);
      else if (veld.soort === 'keuze' && Object.hasOwn(veld.opties, t)) waarde = veld.opties[t];
      else if (veld.soort === 'datum' && datumGeldig(t)) waarde = t.split('-').reverse().join('/');
      else { fouten.push(`x_${veld.id}`); continue; }
    }
    if (waarde) regels.push(`${veld.label.replace(/\?$/, '')}: ${waarde}`);
    else if (veld.verplicht) fouten.push(`x_${veld.id}`);
  }
  return { details: regels.join('\n'), fouten };
}

/** "Label: antwoord"-regels terug naar paren, voor /beheer/. */
export const detailParen = (details) => String(details || '').split('\n').filter(Boolean).map((r) => {
  const i = r.indexOf(': ');
  return i < 0 ? ['', r] : [r.slice(0, i), r.slice(i + 2)];
});
