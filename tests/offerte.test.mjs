// Test van het offerteformulier voor bedrijven: npm test
import assert from 'node:assert/strict';
import { leesOfferte, controleerOfferte, isSpam, bouwOfferteEmail, bouwOfferteBevestiging, KEUZES } from '../src/lib/offerte-logica.js';
import { vloot } from '../src/data/bedrijven.ts';

const fd = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); return f; };
const basis = { bedrijf: 'Bouw Peeters BV', naam: 'Jan Peeters', telefoon: '0470 12 34 56', email: 'jan@peeters.be', gemeente: 'Izegem', aantal: '6-15' };

// Elke formule op de pagina staat in de keuzelijst (plus "advies").
assert.deepEqual(Object.keys(KEUZES.formule).filter((k) => k !== 'advies').sort(), vloot.formules.map((f) => f.slug).sort());

let g = leesOfferte(fd({ ...basis, bedrijf: '  Bouw Peeters BV ' }));
assert.equal(g.bedrijf, 'Bouw Peeters BV');
assert.deepEqual(controleerOfferte(g), []);
assert.equal(isSpam(g), false);
assert.deepEqual(controleerOfferte(leesOfferte(fd({}))), ['bedrijf', 'naam', 'telefoon', 'email', 'gemeente', 'aantal']);
assert.ok(controleerOfferte(leesOfferte(fd({ ...basis, aantal: '1000' }))).includes('aantal'));
assert.ok(controleerOfferte(leesOfferte(fd({ ...basis, ritme: 'dagelijks' }))).includes('ritme'));
assert.deepEqual(controleerOfferte(leesOfferte(fd({ ...basis, soort: 'bestelwagens', formule: 'grondig', ritme: 'maandelijks' }))), []);
assert.equal(isSpam(leesOfferte(fd({ ...basis, website: 'x' }))), true);

const m = bouwOfferteEmail(leesOfferte(fd({ ...basis, bedrijf: 'Eve\r\nBcc: x@y.z', soort: 'bestelwagens' })));
assert.equal(m.onderwerp, 'Offerteaanvraag bedrijfswagens: Eve Bcc: x@y.z, 6 tot 15 wagens, Izegem');
assert.equal(m.antwoordAan, 'jan@peeters.be');
assert.match(m.tekst, /Soort wagens: Bestelwagens/);
assert.match(m.tekst, /Hoe vaak: -/);

const b = bouwOfferteBevestiging(leesOfferte(fd(basis)), { naam: 'APEX Detailing', telefoon: '0495 81 60 07' });
assert.equal(b.aan, 'jan@peeters.be');
assert.doesNotMatch(b.tekst, /Peeters/, 'geen ingevulde tekst in de bevestiging');
console.log('offerte-test: alles in orde');
