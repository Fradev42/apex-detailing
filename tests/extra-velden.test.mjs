// Test van de vragen per dienst in de planner: npm test
import assert from 'node:assert/strict';
import { EXTRA_VELDEN, leesExtra, detailParen, vasteVelden, veldZichtbaar } from '../src/lib/extra-velden.js';
import { diensten } from '../src/data/diensten.ts';

assert.deepEqual(Object.keys(EXTRA_VELDEN).sort(), diensten.map((d) => d.slug).sort(), 'elke dienst heeft eigen vragen');
for (const [dienst, velden] of Object.entries(EXTRA_VELDEN)) {
  assert.equal(new Set(velden.map((v) => v.id)).size, velden.length, `${dienst}: dubbele vraag`);
  for (const v of velden) {
    assert.ok(!v.label.includes(': '), `${dienst}: geen ": " in een label`);
    for (const id of Object.keys(v.als || {})) assert.ok(velden.some((x) => x.id === id), `${dienst}: onbekende voorwaarde ${id}`);
  }
}

assert.deepEqual(leesExtra('exterieur-handwas', undefined), { details: '', fouten: [] });
assert.deepEqual(leesExtra('constructor', { a: 1 }), { details: '', fouten: [] });
assert.deepEqual(leesExtra('ozonbehandeling-auto', {}).fouten, ['x_geur'], 'geur is verplicht');
assert.equal(leesExtra('ozonbehandeling-auto', { geur: ['rook', '<script>', 'dieren'] }).details, 'Welke geur moet weg: Rook, Hond of ander dier');
assert.deepEqual(leesExtra('dashcam-inbouwen', { dashcam: 'misschien' }).fouten, ['x_dashcam']);
assert.equal(leesExtra('dashcam-inbouwen', { dashcam: 'nee', dashcammodel: 'Viofo' }).details, 'Heb je al een dashcam: Nee, stel mij een model voor', 'verborgen vraag telt niet mee');
assert.ok(leesExtra('dashcam-inbouwen', { dashcam: 'ja', dashcammodel: 'Viofo\nA129' }).details.includes('Viofo A129'));
assert.deepEqual(leesExtra('leasewagen-inleveren', { inleverdatum: '2027-13-45' }).fouten, ['x_inleverdatum']);
assert.ok(leesExtra('polijsten', { lakkleur: 'x'.repeat(500) }).details.length < 100);
assert.ok(veldZichtbaar({ als: { verkoper: ['particulier', 'lease'] } }, { verkoper: 'lease' }));
assert.equal(vasteVelden('tweedehands-auto-checken').gemeente.label, 'Adres waar de wagen staat');
assert.equal(vasteVelden('polijsten').wagen.verplicht, false);
assert.deepEqual(detailParen('A: b: c\nD: e'), [['A', 'b: c'], ['D', 'e']]);

console.log('Tests van de vragen per dienst geslaagd.');
