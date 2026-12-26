/**
 * ─────────────────────────────────────────────────────────────
 *  GEGEVENS VAN DEZE SITE.
 *  Wat voor alle APEX-merken gelijk is (adres, btw, telefoon) staat in huisstijl/bron.mjs; daarna `npm run huisstijl`.
 *  Pas dit bestand aan; de rest van de site leest het automatisch.
 *  Alles met "PLAATSHOUDER" is een voorstel dat nog bevestigd moet worden (zie TODO-LIVEGANG.md).
 * ─────────────────────────────────────────────────────────────
 */

import { bedrijf, merk } from './huisstijl/bedrijf.js';
import { bedragTekst } from './lib/beurten.js';

export const site = {
  /** PLAATSHOUDER: merknaam van de detailingtak. */
  naam: 'APEX Detailing',
  baseline: 'Mobiele autopoets en polijstwerk',

  /**
   * Hoofdadres van de site: canonical-links, sitemap, robots.txt, schema.org en deelafbeeldingen gebruiken dit.
   * Wisselen kan zonder code: zet in Cloudflare Pages (Settings > Variables and Secrets, Production)
   * de variabele SITE_URL, bv. https://www.apexdetailing.be, en start een nieuwe deploy.
   * Zonder SITE_URL geldt de waarde hieronder. Zie TODO-LIVEGANG.md, "Domein".
   * apexdetailing.be is live sinds 9 december 2026, zonder www (www stuurt door naar hier).
   */
  url: ((globalThis as any).process?.env?.SITE_URL || 'https://apexdetailing.be').trim().replace(/\/+$/, ''),

  /**
   * Het enige telefoonnummer op de site, hetzelfde als op het visitekaartje (Simon, 9 december 2026).
   * Telefoon en WhatsApp gebruiken hetzelfde nummer. LEEG = de knoppen en vermeldingen verdwijnen vanzelf.
   * E-mail: info@apexdetailing.be, zichtbaar op de site (Simon, 10 december 2026).
   */
  telefoon: bedrijf.telefoon,
  email: merk.email,
  /** WhatsApp-nummer, internationaal zonder + of spaties. */
  whatsapp: bedrijf.whatsapp,

  /** Zelfde onderneming als APEX Collection Care. */
  juridischeNaam: bedrijf.juridischeNaam,
  btwNummer: bedrijf.btwNummer,
  /** Ondernemingsrechtbank van de maatschappelijke zetel: Ledegem valt onder Gent, afdeling Kortrijk. */
  rpr: bedrijf.rpr,
  /** Maatschappelijke zetel (adreswijziging doorgegeven door Simon, 16 december 2026). */
  adres: bedrijf.adres,

  /**
   * Sociale media en andere officiële profielen: getoond in de footer en als schema.org sameAs (helpt Google site en profielen te koppelen).
   * Handles gekozen 16 december 2026 (apexdetailing en apexdetailing.be waren op Instagram al bezet). TikTok komt erbij zodra dat account bestaat. Het Google Bedrijfsprofiel komt erbij na de verificatie.
   */
  profielen: [
    { naam: 'Instagram', url: 'https://www.instagram.com/apexdetailingbe/' },
    { naam: 'Facebook', url: 'https://www.facebook.com/apexdetailingbe' },
    { naam: 'LinkedIn', url: 'https://www.linkedin.com/company/apex-detailing-be/' },
  ] as { naam: string; url: string }[],

  /** Werkgebied. West-Vlaanderen eerst. Gebruik regioTekst overal waar het werkgebied in een zin staat. */
  regio: ['West-Vlaanderen', 'Oost-Vlaanderen'],
  regioTekst: 'West-Vlaanderen en het Gentse',

  /** Van waar we vertrekken: de gratis verplaatsingszone (prijzen.gratisKm) wordt hiervan gemeten (Simon, 8 december 2026), concreet vanaf Kapelstraat 38 (de zetel sinds 16 december 2026). */
  vertrekpunt: 'Sint-Eloois-Winkel (Ledegem)',

  /** Gewone werkuren (bevestigd door Simon, 8 december 2026). Daarbuiten kan het, aan het tarief voor buiten de werkuren (zie prijzen). */
  openingsuren: { dagen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], van: '08:00', tot: '18:00' },
  werkurenTekst: 'Maandag tot vrijdag, van 8 tot 18 uur',
} as const;

/** Zustermerk: verwijzing voor klanten met een collectie of een bijzondere wagen. */
export const zustermerk = {
  naam: 'APEX Collection Care',
  url: 'https://www.apexcollectioncare.be/',
};

/**
 * Toeslagen en verplaatsing, inclusief 21 % btw. De prijzen per beurt en per wagenformaat staan in src/lib/beurten.js.
 * Intern richtuurtarief €35 tot €50 (Simon, 8 december 2026); niet op de site getoond.
 */
export const prijzen = {
  uurtarief: { van: 35, tot: 50 },
  /** Verplaatsing: gratis binnen dit aantal km over de weg van het vertrekpunt (site.vertrekpunt), daarna per extra km, heen en terug (Simon, 10 december 2026). */
  gratisKm: 25,
  perKmDaarna: 0.5,
  /** Buiten de werkuren (avond, zaterdag, zondag): dit veelvoud van het gewone tarief (Simon: 200 %). */
  buitenWerkuren: 2,
  toeslagen: [
    { wat: 'Bestelwagen of camper', bedrag: 'vooraf afgesproken' },
    { wat: 'Veel dierenhaar, sterke geur of uitzonderlijke vervuiling', bedrag: 'offerte vooraf' },
    { wat: 'Zetels demonteren', bedrag: 'offerte vooraf' },
  ],
};

/**
 * Afspraakformulier op /afspraak/. Post naar functions/api/afspraak.js, die een e-mail stuurt via Resend.
 * agendaUrl: als je later een online agenda gebruikt (bv. Cal.com of Calendly), zet de link hier;
 * dan verschijnt op /afspraak/ een knop "Kies zelf een moment".
 */
export const formulier = {
  actie: '/api/afspraak',
  bedanktPagina: '/afspraak/bedankt/',
  agendaUrl: '',
};

/**
 * Echte reviews (met toestemming). LEEG = het blok wordt niet getoond.
 * Voorbeeld: { citaat: '…', naam: 'Lies D.', plaats: 'Roeselare', dienst: 'Interieurreiniging' }
 */
export const reviews: { citaat: string; naam: string; plaats: string; dienst: string }[] = [];

/**
 * Zet op true zodra /realisaties/ echte voor-en-na-foto's heeft. Tot dan staat de pagina op noindex
 * en ontbreekt ze in de sitemap, zodat Google geen lege pagina indexeert.
 */
export const realisatiesKlaar = false;

export const menu = [
  { href: '/diensten/', label: 'Diensten' },
  { href: '/prijzen/', label: 'Prijzen' },
  { href: '/werkgebied/', label: 'Werkgebied' },
  { href: '/realisaties/', label: 'Realisaties' },
  { href: '/tips/', label: 'Tips' },
  { href: '/over-ons/', label: 'Over ons' },
] as const;

// Afgeleide waarden — hier hoef je niets aan te passen.
export const telHref = site.telefoon.link ? `tel:${site.telefoon.link}` : '';
export const mailHref = site.email ? `mailto:${site.email}` : '';
/** Opent WhatsApp met een begroeting die de klant zelf nog kan aanpassen. */
export const whatsappHref = site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent('Hallo APEX Detailing, ik heb een vraag over ')}` : '';
/** Tekst van de WhatsApp-knop, overal dezelfde. */
export const whatsappKnopTekst = 'Contacteer ons via WhatsApp';
export const zetelTekst = `${site.adres.straat}, ${site.adres.postcode} ${site.adres.gemeente}`;
/** De verplaatsingsregel in één zin, overal dezelfde. */
export const euro = (n: number) => bedragTekst(n);
/** Prijs per extra km, als tekst: "€ 0,50 per km, heen en terug". */
export const kmTekst = `€ ${prijzen.perKmDaarna.toFixed(2).replace('.', ',')} per km, heen en terug`;
const voorbeeldKm = prijzen.gratisKm + 10;
export const verplaatsingTekst = `Binnen ${prijzen.gratisKm} km over de weg van ${site.vertrekpunt} komen we gratis. Daarbuiten rekenen we ${kmTekst}: ligt je adres op ${voorbeeldKm} km, dan betaal je ${euro((voorbeeldKm - prijzen.gratisKm) * 2 * prijzen.perKmDaarna)}.`;
/** De prijsbelofte in één zin, overal dezelfde (planner, prijzen, FAQ). */
export const prijsbelofte = 'Je betaalt de prijs voor jouw wagenformaat, bij normale vervuiling. Zien we ter plaatse iets dat meer werk vraagt (dierenhaar, een sterke geur, zware vlekken), dan zeggen we het je voor we beginnen. Zonder jouw akkoord komt er niets bij.';
/** De regel voor werk buiten de werkuren in één zin. */
export const buitenWerkurenTekst = 'Na 18 uur rekenen we het dubbele uurtarief, enkel voor de uren na 18 uur. In de planner zie je vooraf ongeveer hoeveel dat is.';
/**
 * Hoe een klant ons bereikt, als zinsdeel ("mail naar … of stuur een WhatsApp of bel naar …"). LEEG zolang er geen e-mail of telefoon is:
 * dan verwijzen de teksten naar het vak "Nog iets dat we moeten weten?" in de planner.
 */
export const contactKanaal = [
  site.email && `mail naar ${site.email}`,
  site.whatsapp && site.telefoon.weergave ? `stuur een WhatsApp of bel naar ${site.telefoon.weergave}` : site.telefoon.weergave && `bel ${site.telefoon.weergave}`,
].filter(Boolean).join(' of ');
/** Begin van een zin als "…, dan spreken we een prijs af." Zonder kanaal: het vak in de planner. */
export const vraagHetTekst = contactKanaal
  ? `${contactKanaal[0].toUpperCase()}${contactKanaal.slice(1)}`
  : 'Zet het bij je afspraak in het vak “Nog iets dat we moeten weten?”';
/** Zin voor "laat het ons weten"-momenten op de site. */
export const laatWetenTekst = contactKanaal
  ? `${contactKanaal[0].toUpperCase()}${contactKanaal.slice(1)}.`
  : 'Zet het bij je afspraak in het vak “Nog iets dat we moeten weten?”, dan houden we er rekening mee.';
