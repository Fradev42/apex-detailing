/**
 * ─────────────────────────────────────────────────────────────
 *  ALLE BEDRIJFSGEGEVENS STAAN HIER.
 *  Pas dit bestand aan; de rest van de site leest het automatisch.
 *  Alles met "PLAATSHOUDER" is een voorstel dat nog bevestigd moet worden (zie TODO-LIVEGANG.md).
 * ─────────────────────────────────────────────────────────────
 */

export const site = {
  /** PLAATSHOUDER: merknaam van de detailingtak. */
  naam: 'APEX Detailing',
  baseline: 'Mobiele autopoets en polijstwerk',

  /**
   * Hoofdadres van de site: canonical-links, sitemap, robots.txt, schema.org en deelafbeeldingen gebruiken dit.
   * Wisselen kan zonder code: zet in Cloudflare Pages (Settings > Variables and Secrets, Production)
   * de variabele SITE_URL, bv. https://www.apexdetailing.be, en start een nieuwe deploy.
   * Zonder SITE_URL geldt de waarde hieronder. Zie TODO-LIVEGANG.md, "Domein".
   * PLAATSHOUDER: apexdetailing.be is nog niet geregistreerd.
   */
  url: ((globalThis as any).process?.env?.SITE_URL || 'https://www.apexdetailing.be').trim().replace(/\/+$/, ''),

  /**
   * Nog leeg (Simon, 8 december 2026). LEEG = de knoppen en vermeldingen verdwijnen vanzelf;
   * bezoekers gebruiken dan enkel het afspraakformulier.
   * Voorbeeld: telefoon: { weergave: '+32 470 12 34 56', link: '+32470123456' }, email: 'info@apexdetailing.be', whatsapp: '32470123456'
   */
  telefoon: { weergave: '', link: '' },
  email: '',
  /** WhatsApp-nummer, internationaal zonder + of spaties. */
  whatsapp: '',

  /** Zelfde onderneming als APEX Collection Care. */
  juridischeNaam: 'Frades BV',
  btwNummer: 'BE 1022.876.282',
  rpr: 'RPR Gent, afdeling Gent',
  adres: { straat: 'Eedstraat 42A', postcode: '9052', gemeente: 'Zwijnaarde', land: 'België', landCode: 'BE' },

  /** Instagram, TikTok, Google Bedrijfsprofiel ... zodra ze bestaan (voor schema.org sameAs en de footer). */
  profielen: [] as { naam: string; url: string }[],

  /** Werkgebied. West-Vlaanderen eerst. */
  regio: ['West-Vlaanderen', 'Oost-Vlaanderen'],
  regioTekst: 'West- en Oost-Vlaanderen',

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
 * PLAATSHOUDER: prijzen. Intern richtuurtarief €35 tot €50 (Simon, 8 december 2026); niet meer op de site getoond.
 * Alle bedragen zijn VOORSTELLEN, inclusief 21 % btw, voor een middelgrote personenwagen.
 */
export const prijzen = {
  uurtarief: { van: 35, tot: 50 },
  /** Verplaatsing: gratis binnen dit aantal km van de dichtstbijzijnde ploeg, daarna per km. */
  gratisKm: 25,
  perKmDaarna: 0.5,
  /** Buiten de werkuren (avond, zaterdag, zondag): dit veelvoud van het gewone tarief (Simon: 200 %). */
  buitenWerkuren: 2,
  toeslagen: [
    { wat: 'SUV, monovolume of 7-zitter', bedrag: '+ 15 %' },
    { wat: 'Bestelwagen of camper', bedrag: 'op aanvraag' },
    { wat: 'Hondenhaar of extreme vervuiling', bedrag: 'vanaf € 25' },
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
export const whatsappHref = site.whatsapp ? `https://wa.me/${site.whatsapp}` : '';
export const zetelTekst = `${site.adres.straat}, ${site.adres.postcode} ${site.adres.gemeente}`;
export const euro = (n: number) => `€ ${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`;
