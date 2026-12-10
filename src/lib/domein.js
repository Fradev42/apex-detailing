/**
 * Waar moet deze aanvraag naartoe? Enkel het vaste pages.dev-adres (apex-detailing-6xm.pages.dev, niet de
 * voorbeeldversies per branch) en de variant met of zonder www (de andere dan het hoofddomein) gaan door naar het hoofddomein. API-aanroepen niet,
 * want die volgen een doorsturing niet altijd.
 */
export function doorsturenNaar(url, siteUrl) {
  if (!siteUrl || url.pathname.startsWith('/api/')) return null;
  let hoofd;
  try { hoofd = new URL(siteUrl); } catch { return null; }
  const host = url.hostname;
  if (host === hoofd.hostname || hoofd.hostname.endsWith('.pages.dev')) return null;
  const isPagesDev = host.endsWith('.pages.dev') && host.split('.').length === 3;
  const isZonderWww = `www.${host}` === hoofd.hostname;
  const isMetWww = host === `www.${hoofd.hostname}`;
  if (!isPagesDev && !isZonderWww && !isMetWww) return null;
  return `${hoofd.origin}${url.pathname}${url.search}`;
}
