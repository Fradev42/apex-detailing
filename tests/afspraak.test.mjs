// Test van de formulierlogica: npm test
import assert from 'node:assert/strict';
import { leesFormulier, controleer, isSpam, bouwEmail, bouwBevestiging, datumGeldig, DIENSTEN } from '../src/lib/afspraak-logica.js';
import { diensten } from '../src/data/diensten.ts';

const fd = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.append(k, v); return f; };
const vandaag = new Date(2026, 11, 8);
const basis = { naam: 'Jan Peeters', telefoon: '0470 12 34 56', gemeente: '8800 Roeselare', dienst: 'interieurreiniging' };

// Elke dienst op de site staat in de keuzelijst, en omgekeerd (behalve "advies").
assert.deepEqual(Object.keys(DIENSTEN).filter((k) => k !== 'advies').sort(), diensten.map((d) => d.slug).sort());

let g = leesFormulier(fd({ ...basis, naam: '  Jan Peeters ', boodschap: 'Graag\r\nbellen' }));
assert.equal(g.naam, 'Jan Peeters');
assert.deepEqual(controleer(g, vandaag), []);
assert.equal(isSpam(g), false);
assert.deepEqual(controleer(leesFormulier(fd({ naam: '', telefoon: 'abc', dienst: 'polijsten' })), vandaag), ['naam', 'telefoon', 'gemeente']);
assert.ok(controleer(leesFormulier(fd({ ...basis, dienst: 'raketwas' })), vandaag).includes('dienst'));
assert.ok(controleer(leesFormulier(fd({ ...basis, dienst: '' })), vandaag).includes('dienst'), 'dienst is verplicht');
assert.ok(controleer(leesFormulier(fd({ ...basis, email: 'geen-mail' })), vandaag).includes('email'));
assert.ok(controleer(leesFormulier(fd({ ...basis, water_stroom: 'misschien' })), vandaag).includes('water_stroom'));

// Datum
assert.equal(datumGeldig('2026-12-08', vandaag), true);
assert.equal(datumGeldig('2026-12-20', vandaag), true);
assert.equal(datumGeldig('2026-11-30', vandaag), false, 'verleden');
assert.equal(datumGeldig('2026-02-30', vandaag), false, 'bestaat niet');
assert.equal(datumGeldig('2028-12-08', vandaag), false, 'te ver');
assert.equal(datumGeldig('20/12/2026', vandaag), false);

assert.equal(isSpam(leesFormulier(fd({ ...basis, website: 'http://spam' }))), true);

const m = bouwEmail(leesFormulier(fd({ ...basis, naam: 'Eve\r\nBcc: x@y.z', email: 'a@b.be', dienst: 'keramische-coating' })));
assert.equal(m.onderwerp, 'Afspraakaanvraag Keramische coating: Eve Bcc: x@y.z, 8800 Roeselare');
assert.equal(m.antwoordAan, 'a@b.be');
assert.match(m.tekst, /Voorkeursdatum: -/);
const info = { naam: 'APEX Detailing', telefoon: '' };
assert.equal(bouwBevestiging(leesFormulier(fd(basis)), info), undefined);
const b = bouwBevestiging(leesFormulier(fd({ ...basis, email: 'jan@voorbeeld.be' })), info);
assert.equal(b.aan, 'jan@voorbeeld.be');
assert.doesNotMatch(b.tekst, /Jan Peeters/);

assert.doesNotMatch(b.tekst, /Bel ons/, 'geen telefoonregel zonder nummer');
assert.match(bouwBevestiging(leesFormulier(fd({ ...basis, email: 'jan@voorbeeld.be' })), { naam: 'X', telefoon: '0470 12 34 56' }).tekst, /Bel ons op 0470 12 34 56/);
console.log('Formuliertests geslaagd.');
