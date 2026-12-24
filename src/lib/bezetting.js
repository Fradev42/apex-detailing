/**
 * Hoeveel afspraken mogen er tegelijk? We zijn met twee, dus twee afspraken kunnen naast elkaar lopen,
 * over APEX Detailing en Collection Care samen. Er is voorlopig één bus met materiaal, dus nooit twee
 * detailingbeurten tegelijk. De aantallen staan in PLANNING (planning.js): komt er een tweede bus,
 * zet dan `detailingTegelijk` op 2.
 *
 * Een blokkering en een bezoek met z'n tweeën nemen iedereen in: dan kan er niets naast.
 */
import { PLANNING } from './planning.js';
import { isCcDienst } from './merken.js';

const isDetailing = (dienst) => Boolean(dienst) && !isCcDienst(dienst);
const mensen = (r, p) => (r.soort === 'blokkering' ? p.mensen : r.personen || 1);

/**
 * Momenten waarop er geen plaats meer is voor een nieuwe afspraak, als [{ datum, start, eind }].
 * De planner telt daar, zoals bij een gewone boeking, zelf de buffer voor de verplaatsing bij.
 * `rijen`: bestaande boekingen en blokkeringen. `nieuw`: dienst en aantal personen van de nieuwe afspraak.
 */
export function volleMomenten(rijen, nieuw, p = PLANNING) {
  const nodig = nieuw.personen || 1;
  const vol = [];
  for (const datum of new Set(rijen.map((r) => r.datum))) {
    // Elke afspraak houdt iemand bezet tot en met de verplaatsing erna.
    const dag = rijen.filter((r) => r.datum === datum).map((r) => ({ ...r, tot: r.eind + p.buffer }));
    const grenzen = [...new Set(dag.flatMap((r) => [r.start, r.tot]))].sort((a, b) => a - b);
    for (let i = 0; i < grenzen.length - 1; i++) {
      const [van, tot] = [grenzen[i], grenzen[i + 1]];
      const bezig = dag.filter((r) => r.start < tot && r.tot > van);
      const teWeinigVolk = bezig.reduce((s, r) => s + mensen(r, p), 0) + nodig > p.mensen;
      const geenBus = isDetailing(nieuw.dienst) && bezig.filter((r) => isDetailing(r.dienst)).length >= p.detailingTegelijk;
      if (!teWeinigVolk && !geenBus) continue;
      const vorige = vol.at(-1);
      if (vorige?.datum === datum && vorige.eind + p.buffer === van) vorige.eind = tot - p.buffer;
      else vol.push({ datum, start: van, eind: tot - p.buffer });
    }
  }
  return vol;
}

/** Past dit blok nog naast de volle momenten, met de buffer ervoor en erna? */
export const isVrij = (blok, vol, p = PLANNING) => !vol.some((v) => v.datum === blok.datum
  && blok.start < v.eind + p.buffer && blok.eind + p.buffer > v.start);

/** Andere afspraken die tijdens dit blok lopen. */
export const tegelijkMet = (blok, rijen) => rijen.filter((r) => r.groep !== blok.groep && r.datum === blok.datum
  && r.start < blok.eind && r.eind > blok.start);
