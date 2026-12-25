/* huisstijl:begin 195de1b429de2736 gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen */
/**
 * Script in de <head> van elke site: bron van dit bezoek, een keer per tabblad (?bron=, ?utm_source= of de vorige website),
 * plus de eerste pagina. Bv. "google | /werkgebied/gent/". Blijft in deze browser (sessionStorage, geen cookie)
 * en gaat enkel mee als de bezoeker een afspraak of offerte aanvraagt. /beheer/?herkomst leest dezelfde namen.
 */
export const BEZOEKBRON = String.raw`(function () {
  try {
    var k = 'apex-bron';
    if (sessionStorage.getItem(k)) return;
    var q = new URLSearchParams(location.search);
    var b = q.get('bron') || q.get('utm_source') || '';
    var r = '';
    try { r = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
    if (r === location.hostname) r = '';
    if (!b) {
      b = !r ? 'direct'
        : /(^|\.)google\./.test(r) ? 'google'
        : /bing\.|duckduckgo|ecosia|yahoo|qwant/.test(r) ? 'andere-zoekmachine'
        : /facebook|instagram|tiktok|linkedin|^t\.co$|whatsapp/.test(r) ? 'sociale-media:' + r
        : /apexcollectioncare/.test(r) ? 'collection-care'
        : /apexdetailing/.test(r) ? 'apex-detailing'
        : r;
    }
    sessionStorage.setItem(k, (b + ' | ' + location.pathname).slice(0, 200));
  } catch (e) {}
})();`;
/* huisstijl:eind */
