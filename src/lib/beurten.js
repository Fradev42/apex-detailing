/**
 * Alle beurten met hun prijs en tijdslot: de enige plek waar prijzen en duur staan.
 * Gebruikt door de prijzenpagina, de dienstpagina's, de planner, de API, de mails en de tests.
 *
 * Prijzen: exact uit de prijslijst "Apex-Prijzen-Binnen-Buiten-v5" (Simon, 27 december 2026), incl. 21 % btw,
 * bij normale vervuiling. Niet in die lijst en dus ongewijzigd: de extra's. Leasewagen: gelijk aan volledige detailing (keuze van Simon).
 * `prijs` = [klein, middelgroot, groot].
 *
 * `duur` (minuten, middelgrote wagen) is een ruim tijdslot en blijft intern: klanten zien enkel het startuur
 * (Simon, 24 december 2026). Minstens € 35 per uur na productkost: tests/planning.test.mjs bewaakt dat.
 */

/** Wagenformaten. De sleutels 'personenwagen' en 'suv' bestonden al in de database en in Workshop en blijven daarom zo. */
export const FORMATEN = {
  klein: { label: 'Klein', wagen: 'kleine wagen', voorbeelden: 'Polo, Corsa, Fiat 500' },
  personenwagen: { label: 'Middelgroot', wagen: 'middelgrote wagen', voorbeelden: 'Golf, A3, BMW 1 Reeks' },
  suv: { label: 'Groot', wagen: 'grote wagen', voorbeelden: 'BMW 5, XC90, Touareg' },
  bestelwagen: { label: 'Bestelwagen of camper', wagen: 'bestelwagen of camper', voorbeelden: '' },
};
/** De formaten met een vaste prijs, in de volgorde van `prijs`. */
export const PRIJSFORMATEN = ['klein', 'personenwagen', 'suv'];
export const STANDAARDFORMAAT = 'personenwagen';
/** "Middelgroot (Golf, A3, BMW 1 Reeks)" */
export const formaatTekst = (f) => (Object.hasOwn(FORMATEN, f) ? `${FORMATEN[f].label}${FORMATEN[f].voorbeelden ? ` (${FORMATEN[f].voorbeelden})` : ''}` : f);

/** De dienstpagina's (/diensten/<slug>/), ook de schakelaars in /beheer/. Een beurt hoort bij één pagina. */
export const DIENSTPAGINAS = {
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
};

export const GROEPEN = {
  combinatie: 'Binnen en buiten',
  buiten: 'Alleen buiten',
  binnen: 'Alleen binnen',
  polijsten: 'Polijsten',
  extra: 'Meer diensten',
};

/**
 * `vanaf`: het bedrag is een startprijs. `vast`: zelfde prijs voor elke wagen, ook een bestelwagen.
 * `som`: de twee beurten waaruit een combinatie bestaat (om het voordeel te tonen).
 */
export const BEURTEN = {
  'volledige-detailing': { dienst: 'volledige-detailing', groep: 'combinatie', naam: 'Volledige detailing', prijs: [358, 444, 554], duur: 390, som: ['dieptereiniging-buiten', 'interieurreiniging'], kort: 'Dieptereiniging binnen en buiten, met waterafstotende afwerking.' },
  'was-en-interieur': { dienst: 'volledige-detailing', groep: 'combinatie', naam: 'Handwas + dieptereiniging interieur', prijs: [258, 314, 374], duur: 300, som: ['exterieur-handwas', 'interieurreiniging'], kort: 'Buiten proper, binnen tot in de naden.' },
  'diep-en-kuis': { dienst: 'volledige-detailing', groep: 'combinatie', naam: 'Dieptereiniging buiten + gewone interieurkuis', prijs: [248, 308, 388], duur: 300, som: ['dieptereiniging-buiten', 'interieurkuis'], kort: 'Vastzittend vuil van de lak, en binnen weer proper.' },
  'was-en-kuis': { dienst: 'volledige-detailing', groep: 'combinatie', naam: 'Handwas + gewone interieurkuis', prijs: [148, 178, 208], duur: 210, som: ['exterieur-handwas', 'interieurkuis'], kort: 'De vaste beurt voor binnen en buiten.' },

  'exterieur-handwas': { dienst: 'exterieur-handwas', groep: 'buiten', naam: 'Handwas', prijs: [99, 119, 139], duur: 120, kort: 'Voorwas, handwas, velgen, banden, deurstijlen en ramen, met waterafstotende afwerking.' },
  'dieptereiniging-buiten': { dienst: 'exterieur-handwas', groep: 'buiten', naam: 'Dieptereiniging buiten', prijs: [199, 249, 319], duur: 210, kort: 'De handwas, plus teer en vliegroest van de lak.' },

  interieurkuis: { dienst: 'interieurreiniging', groep: 'binnen', naam: 'Gewone interieurkuis', prijs: [69, 85, 99], duur: 90, kort: 'Stofzuigen, dashboard, middenconsole, deurpanelen en ramen binnen.' },
  interieurreiniging: { dienst: 'interieurreiniging', groep: 'binnen', naam: 'Dieptereiniging interieur', prijs: [179, 219, 269], duur: 210, kort: 'De gewone kuis, plus grondige reiniging van bekleding, tapijten, matten, naden en kieren.' },

  polijsten: { dienst: 'polijsten', groep: 'polijsten', naam: 'Polijsten in 1 stap', bijnaam: 'Glansherstel', prijs: [379, 469, 599], duur: 510, kort: 'Fijne wasstraatkrasjes en een doffe waas worden veel minder zichtbaar, de glans komt terug.' },
  'polijsten-2': { dienst: 'polijsten', groep: 'polijsten', naam: 'Polijsten in 2 stappen', bijnaam: 'Lakcorrectie', prijs: [539, 669, 849], duur: 780, kort: 'Eerst corrigeren, dan verfijnen. Voor lak met veel of duidelijk zichtbare krassen.' },
  'polijsten-3': { dienst: 'polijsten', groep: 'polijsten', naam: 'Polijsten in 3 stappen', bijnaam: 'Intensief', prijs: [749, 909, 1149], vanaf: true, duur: 1080, kort: 'Voor zwaar bekraste of verweerde lak. De prijs leggen we vast na inspectie.' },
  // Uitgeschakeld in /beheer/ zolang we geen coating aanbieden. Prijs: 1 stap + Medium (CQUARTZ Lite 2.0) uit de prijslijst.
  'keramische-coating': { dienst: 'keramische-coating', groep: 'polijsten', naam: 'Keramische coating', bijnaam: 'Met polijstbeurt in 1 stap', prijs: [518, 638, 798], duur: 840, kort: 'Polijsten en een harde, glanzende beschermlaag.' },

  'leasewagen-inleveren': { dienst: 'leasewagen-inleveren', groep: 'extra', naam: 'Leasewagen inleverklaar', prijs: [358, 444, 554], vanaf: true, duur: 390, kort: 'Binnen en buiten proper, lichte krasjes op opvallende plekken weg.' },
  'koplampen-polijsten': { dienst: 'koplampen-polijsten', groep: 'extra', naam: 'Koplampen polijsten', prijs: [75, 75, 75], vanaf: true, vast: true, duur: 90, kort: 'Per paar, met UV-coating.' },
  'ozonbehandeling-auto': { dienst: 'ozonbehandeling-auto', groep: 'extra', naam: 'Ozonbehandeling', prijs: [59, 59, 59], vanaf: true, vast: true, duur: 90, kort: 'Rook-, dieren- of muffe geur weg.' },
  'dashcam-inbouwen': { dienst: 'dashcam-inbouwen', groep: 'extra', naam: 'Dashcam inbouwen', prijs: [139, 139, 139], vanaf: true, vast: true, duur: 120, kort: 'Montage; de dashcam zelf rekenen we apart, of je geeft je eigen toestel mee.' },
  'tweedehands-auto-checken': { dienst: 'tweedehands-auto-checken', groep: 'extra', naam: 'Lakcheck tweedehandswagen', prijs: [89, 89, 89], vanaf: true, vast: true, duur: 90, kort: 'Elk paneel gemeten, met een kort verslag.' },
};

/**
 * Beurten die we niet meer aanbieden (prijslijst v5 heeft één handwas, altijd met HydrO2 Lite). `naam` blijft nodig
 * voor bestaande boekingen, `nu` stuurt een oude link (/afspraak/?dienst=…) naar de beurt van vandaag.
 */
export const OUDE_BEURTEN = {
  onderhoudswas: { naam: 'Onderhoudswas', nu: 'exterieur-handwas' },
  'premium-en-kuis': { naam: 'Premium handwas + gewone interieurkuis', nu: 'was-en-kuis' },
};

/** Wat je bij een beurt kan bestellen. Hooguit één keuze per soort. */
export const ERBIJ = {
  kuis: { soort: 'interieur', kort: 'Gewone kuis', naam: 'Gewone interieurkuis', prijs: [49, 59, 69], duur: 90 },
  diep: { soort: 'interieur', kort: 'Dieptereiniging', naam: 'Dieptereiniging interieur', prijs: [159, 195, 235], duur: 180 },
  voorruit: { soort: 'ruiten', kort: 'Voorruit', naam: 'Voorruit polieren', prijs: [69, 79, 89], duur: 60 },
  achterruit: { soort: 'ruiten', kort: 'Achterruit', naam: 'Achterruit polieren', prijs: [55, 65, 75], duur: 60 },
  ruiten: { soort: 'ruiten', kort: 'Alle ruiten', naam: 'Alle ruiten polieren', prijs: [179, 219, 269], duur: 180 },
};
/** Zijruiten polieren, per stuk: enkel op de prijzenpagina, de klant zet het bij zijn opmerking. */
export const ZIJRUIT = { naam: 'Zijruit polieren, per stuk', prijs: [25, 29, 35] };

const heeft = (o, k) => Object.hasOwn(o, String(k ?? ''));
export const isBeurt = (id) => heeft(BEURTEN, id);
export const beurtenVan = (dienst) => Object.keys(BEURTEN).filter((id) => BEURTEN[id].dienst === dienst);
export const beurtenInGroep = (groep) => Object.keys(BEURTEN).filter((id) => BEURTEN[id].groep === groep);

/** Welke extra's kan je bij deze beurt kiezen? Interieur bij alles wat enkel de buitenkant doet; ruiten bij elke gewone beurt. */
export function erbijVoor(id) {
  if (!isBeurt(id) || BEURTEN[id].vast) return [];
  const buitenkant = ['buiten', 'polijsten'].includes(BEURTEN[id].groep);
  return Object.keys(ERBIJ).filter((e) => ERBIJ[e].soort === 'ruiten' || buitenkant);
}

/** Enkel geldige keuzes, hooguit één per soort. */
export function schoonErbij(id, keuzes) {
  const mag = erbijVoor(id);
  const soorten = new Set();
  return [keuzes].flat().filter((e) => {
    if (!mag.includes(e) || soorten.has(ERBIJ[e].soort)) return false;
    soorten.add(ERBIJ[e].soort);
    return true;
  });
}

/** Totaalprijs: { bedrag, vanaf }, of null als we de prijs vooraf afspreken (bestelwagen, onbekende beurt). */
export function prijsVan(id, formaat = STANDAARDFORMAAT, erbij = []) {
  if (!isBeurt(id)) return null;
  const b = BEURTEN[id];
  const i = b.vast ? 0 : PRIJSFORMATEN.indexOf(formaat || STANDAARDFORMAAT);
  if (i < 0) return null;
  return { bedrag: b.prijs[i] + schoonErbij(id, erbij).reduce((s, e) => s + ERBIJ[e].prijs[i], 0), vanaf: Boolean(b.vanaf) };
}

/** Voordeel van een combinatie tegenover twee aparte beurten, per formaat. */
export const voordeel = (id) => (BEURTEN[id].som ? BEURTEN[id].prijs.map((p, i) => BEURTEN[id].som.reduce((s, x) => s + BEURTEN[x].prijs[i], 0) - p) : null);

/** Laagste prijs op een dienstpagina (kleine wagen), voor kaarten en Google. Volledige detailing toont haar eigen prijs, niet die van de lichtere combinaties. */
export function vanafVoor(dienst) {
  const ids = dienst === 'volledige-detailing' ? [dienst] : beurtenVan(dienst);
  return Math.min(...ids.map((id) => BEURTEN[id].prijs[0]));
}

/** "€ 1.149" en "€ 12,50" (zie huisstijl/WOORDENLIJST.md) */
export const bedragTekst = (n) => {
  const [heel, cent] = (Number.isInteger(n) ? String(n) : n.toFixed(2)).split('.');
  return `€ ${heel.replace(/\B(?=(\d{3})+$)/g, '.')}${cent ? `,${cent}` : ''}`;
};
/** "€ 469", "vanaf € 749" of "prijs vooraf afgesproken" */
export const prijsTekst = (p) => (p ? `${p.vanaf ? 'vanaf ' : ''}${bedragTekst(p.bedrag)}` : 'prijs vooraf afgesproken');
