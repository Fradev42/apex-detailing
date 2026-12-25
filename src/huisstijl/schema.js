/* huisstijl:begin ca91c9eb362085b7 gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen */
/**
 * Gegevens voor Google (schema.org) die elke site van APEX op dezelfde manier opbouwt.
 * `site` is het object uit src/config.ts; `extra` vult aan of overschrijft per merk.
 */
export const bedrijfsSchema = (site, extra = {}) => ({
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${site.url}/#bedrijf`,
  name: site.naam,
  legalName: site.juridischeNaam,
  url: `${site.url}/`,
  ...(site.telefoon.link ? { telephone: site.telefoon.link } : {}),
  ...(site.email ? { email: site.email } : {}),
  vatID: site.btwNummer,
  openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: site.openingsuren.dagen, opens: site.openingsuren.van, closes: site.openingsuren.tot }],
  parentOrganization: { '@type': 'Organization', name: site.juridischeNaam },
  ...(site.profielen.length ? { sameAs: site.profielen.map((p) => p.url) } : {}),
  ...extra,
});

/** Helpt Google om de sitenaam correct te tonen in de zoekresultaten. Enkel op de startpagina. */
export const websiteSchema = (site) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  name: site.naam,
  url: `${site.url}/`,
  inLanguage: 'nl-BE',
  publisher: { '@id': `${site.url}/#bedrijf` },
});
/* huisstijl:eind */
