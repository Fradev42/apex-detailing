/* huisstijl:begin 3bf75b60879938a2 gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen */
/**
 * Controles die elk formulier van APEX gebruikt, in de browser en op de server.
 * Teksten en velden staan in de applicatie zelf; hier enkel wat overal gelijk moet zijn.
 */

export const telefoonGeldig = (t) => /^[0-9+()./\s-]{8,40}$/.test(t) && (t.match(/\d/g) || []).length >= 8;
export const emailGeldig = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

/** Spam: het onzichtbare lokaasveld is ingevuld. */
export const isSpam = (g) => g._lokaas.trim() !== '';

/** Voor onderwerpregels van mails: nooit een regeleinde. */
export const eenRegel = (t) => String(t ?? '').replace(/[\r\n]+/g, ' ');

/**
 * Leest de velden uit FormData als opgeschoonde, ingekorte tekst, plus het lokaasveld in _lokaas.
 * Enkel het veld "boodschap" mag uit meerdere regels bestaan. `max` geeft per veld de grootste lengte.
 */
export function leesVelden(formData, velden, max) {
  const g = {};
  for (const veld of velden) {
    const waarde = formData.get(veld);
    let tekst = typeof waarde === 'string' ? waarde.replace(/\r\n?/g, '\n') : '';
    if (veld !== 'boodschap') tekst = tekst.replace(/\n+/g, ' ');
    g[veld] = tekst.trim().slice(0, max[veld]);
  }
  const lokaas = formData.get('website');
  g._lokaas = typeof lokaas === 'string' ? lokaas : '';
  return g;
}
/* huisstijl:eind */
