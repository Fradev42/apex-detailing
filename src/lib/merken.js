/**
 * Zustermerk APEX Collection Care (www.apexcollectioncare.be) plant zijn kennismakingen in dezelfde agenda
 * als APEX Detailing: hetzelfde team, dezelfde database, dezelfde /beheer/. Hier staat alles wat de rest
 * van de code over dat merk moet weten. Geen imports, zodat elk bestand dit veilig kan gebruiken.
 *
 * De afspraakpagina staat op de Collection Care-site (repo Fradev42/TJFleet, /afspraak/) en praat met
 * /api/cc/beschikbaarheid en /api/cc/boeken op deze site.
 */
export const COLLECTION_CARE = {
  naam: 'APEX Collection Care',
  /** Tweede regel van het logo in de mails. */
  merkregel: 'COLLECTION CARE',
  site: 'https://www.apexcollectioncare.be',
  email: 'info@apexcollectioncare.be',
  /** Afzender van de klantmails: zelfde geverifieerd Resend-domein als Detailing, andere naam. */
  afzenderNaam: 'APEX Collection Care',
  afzenderAdres: 'afspraken@send.apexdetailing.be',

  /**
   * Soorten afspraken. `minuten` is de tijd die de afspraak in de agenda inneemt (de gewone buffer van
   * 30 minuten voor de verplaatsing komt er nog voor en na). PLAATSHOUDER: door Simon na te kijken.
   */
  diensten: {
    'cc-thuis': { naam: 'Kennismaking bij u thuis', kort: 'kennismaking bij u thuis', minuten: 90 },
    // Niet meer te boeken sinds 25 december 2026: een kennismaking is altijd in persoon. Blijft staan voor bestaande afspraken; die doen we telefonisch.
    'cc-video': { naam: 'Kennismaking via video', kort: 'kennismaking via video', minuten: 30 },
    'cc-telefoon': { naam: 'Telefonische kennismaking', kort: 'telefonische kennismaking', minuten: 30 },
    // Bezoek aan een bestaande klant: enkel door het team in te plannen in /beheer/, nooit online te boeken.
    'cc-bezoek': { naam: 'Klantbezoek', kort: 'klantbezoek', minuten: 120 },
  },

  /** Kennismakingen pas vanaf 9 uur (openingsuren van Collection Care), en altijd binnen de werkuren. */
  open: 9 * 60,

  /**
   * Eerste boekbare dag: zoveel werkdagen na de aanvraag. 2, omdat wij beloven binnen één werkdag te bevestigen:
   * met 1 kan een klant zondagavond maandag om 9 uur kiezen, voor wij konden antwoorden.
   */
  werkdagenVooruit: 2,

  /** Websites die de API mogen gebruiken (CORS). Branch-previews van Cloudflare Pages tellen mee. */
  herkomsten: ['https://www.apexcollectioncare.be', 'https://apexcollectioncare.be'],
  previewHerkomst: /^https:\/\/[a-z0-9-]+\.apex-classic-car-care\.pages\.dev$/,
};

export const isCcDienst = (slug) => Object.hasOwn(COLLECTION_CARE.diensten, String(slug || ''));

/** Bezoek dat het team zelf inplant: geen mails naar de klant. */
export const CC_BEZOEK = 'cc-bezoek';

/** Naam van een Collection Care-afspraak in /beheer/, de teamagenda en de mails naar het team. */
export const ccDienstNaam = (slug) => `Collection Care: ${COLLECTION_CARE.diensten[slug].kort}`;
