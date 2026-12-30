/**
 * De gedeelde bron van alle APEX-applicaties: kleuren, maten, bedrijfsgegevens.
 * Pas waarden HIER aan en voer daarna `npm run huisstijl` uit (zie huisstijl/README.md).
 * Geen geheimen of interne tarieven in dit bestand: deze repo en de afgeleide bestanden kunnen openbaar zijn.
 */

/** Kleuren die voor elk merk gelijk zijn. */
const merk = {
  racegroen: '#1f3a2e',
  racegroenDonker: '#15281f',
  bordeaux: '#6b1e24',
};

/** Onderneming achter alle merken (wettelijke vermeldingen, contact). */
export const bedrijf = {
  juridischeNaam: 'Frades BV',
  btwNummer: 'BE 1022.876.282',
  rpr: 'RPR Gent, afdeling Kortrijk',
  adres: { straat: 'Kapelstraat 38', postcode: '8880', gemeente: 'Sint-Eloois-Winkel', land: 'België', landCode: 'BE' },
  telefoon: { weergave: '0495 81 60 07', link: '+32495816007' },
  whatsapp: '32495816007',
};

/** E-mail en site per merk. Een merk met een eigen `telefoon` en `whatsapp` gebruikt die in plaats van die van `bedrijf`. */
export const merken = {
  'collection-care': { naam: 'APEX Collection Care', url: 'https://www.apexcollectioncare.be', email: 'info@apexcollectioncare.be', telefoon: { weergave: '0473 76 09 09', link: '+32473760909' }, whatsapp: '32473760909', aanspreekvorm: 'u' },
  detailing: { naam: 'APEX Detailing', url: 'https://apexdetailing.be', email: 'info@apexdetailing.be', aanspreekvorm: 'je' },
};

/**
 * Statussen in /beheer/ en Market Reader: tekst op een zacht vlak, contrast minstens 7:1. Altijd met een woord erbij, nooit enkel kleur.
 * rand: sterke lijn rond iets dat nog aandacht vraagt.
 */
export const status = {
  succes: { tekst: '#1f3a2e', vlak: '#e1eae3' },
  'let-op': { tekst: '#5a3f0c', vlak: '#f3e7cc', rand: '#a87b00' },
  fout: { tekst: '#6b1e24', vlak: '#f2dfdd' },
  neutraal: { tekst: '#3d3a35', vlak: '#e8e3d8' },
};

/** Klassiek palet: APEX Collection Care en APEX Market Reader. */
export const klassiek = {
  achtergrond: '#f7f4ee',
  vlak: '#efeae0',
  wit: '#fffdf9',
  tekst: '#1e1e1e',
  tekstZacht: '#3d3a35',
  accent: merk.racegroen,
  accentDonker: merk.racegroenDonker,
  accent2: merk.bordeaux,
  lijn: '#d9d3c7',
  lijnSterk: '#8a8170',
  focus: merk.bordeaux,
  opGroen: '#f7f4ee',
  fontTitel: "'Libre Caslon Text', 'Caslon Fallback', 'Georgia', 'Times New Roman', serif",
  fontTekst: "'Source Sans 3 Variable', 'Source Sans 3', 'Source Sans Fallback', 'Segoe UI', system-ui, sans-serif",
  maat: '112.5%', // 18 px op smartphone
  maatGroot: '118.75%', // 19 px op tablet en desktop
  leesbreedte: '68ch',
  paginabreedte: '72rem',
  radius: '4px',
  knopRadius: '4px',
};

/** Modern palet: APEX Detailing (site, /beheer/ en klantmails). */
export const modern = {
  achtergrond: '#f6f5f1',
  vlak: '#ecebe4',
  wit: '#ffffff',
  tekst: '#141a17',
  tekstZacht: '#46504a',
  accent: merk.racegroen,
  accentDonker: merk.racegroenDonker,
  accent2: merk.bordeaux,
  glans: '#b6e3c6', // mint, enkel op donkere vlakken
  lijn: '#dcdad2',
  lijnSterk: '#868b85',
  focus: merk.bordeaux,
  donker: '#0f1512', // hero en donkere blokken
  fontTitel: "'Manrope Variable', 'Segoe UI', system-ui, sans-serif",
  fontTekst: "'Manrope Variable', 'Segoe UI', system-ui, sans-serif",
  maat: '106.25%', // 17 px op smartphone
  maatGroot: '112.5%', // 18 px op tablet en desktop
  leesbreedte: '66ch',
  paginabreedte: '76rem',
  radius: '14px',
  radiusKlein: '10px',
  knopRadius: '999px',
};
