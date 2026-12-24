// Test van de tijdsloten uit Workshop-werkorders: npm test
import assert from 'node:assert/strict';
import { berekenTijden, leesMetingen, taakTekst, slotTijden, ververs, MINIMUM } from '../src/lib/gemeten-tijden.js';
import { COLLECTION_CARE } from '../src/lib/merken.js';
import { DUUR, duurVan } from '../src/lib/planning.js';

const meting = (minutes, over = {}) => ({ service: 'Interieurreiniging', size: 'personenwagen', minutes, date: '2027-01-11', ...over });
const tijden = (rijen) => berekenTijden(leesMetingen({ measurements: rijen })).interieurreiniging;

assert.equal(taakTekst('polijsten', 'suv'), 'Polijsten en lakcorrectie (SUV)');
assert.equal(taakTekst('polijsten', 'personenwagen'), 'Polijsten en lakcorrectie');
assert.equal(taakTekst('advies'), '');
// Collection Care staat los van de metingen: geen taaktekst, geen gemeten slot.
for (const cc of Object.keys(COLLECTION_CARE.diensten)) {
  assert.equal(taakTekst(cc), '');
  assert.ok(!Object.hasOwn(berekenTijden([]), cc));
}

// Onbekende of kapotte rijen vallen weg.
assert.deepEqual(leesMetingen(null), []);
assert.deepEqual(leesMetingen({ measurements: [null, meting(-5), meting(60, { service: 'constructor' }), meting(60, { size: 'toString' })] }), []);

// Te weinig metingen: de schatting blijft. Genoeg: 80 % van de beurten past in het slot.
assert.equal(tijden(Array(MINIMUM - 1).fill(meting(120))).minuten, DUUR.interieurreiniging);
const vijf = tijden([120, 130, 140, 150, 200].map((m) => meting(m)));
assert.equal(vijf.minuten, 150);
assert.equal(duurVan('interieurreiniging', '', { interieurreiniging: vijf.minuten }), 150);
assert.equal(duurVan('interieurreiniging', 'suv', { interieurreiniging: vijf.minuten }), 180, '150 * 1,15 = 172,5 → 180');

// Een SUV wordt omgerekend naar een gewone wagen.
assert.equal(tijden(Array(5).fill(meting(161, { size: 'suv' }))).minuten, 140);
// Vergeten timers tellen niet mee, en een slot zakt nooit onder de helft of stijgt boven anderhalve keer de schatting.
const vergeten = tijden([...Array(5).fill(meting(150)), meting(900), meting(3)]);
assert.deepEqual([vergeten.aantal, vergeten.genegeerd, vergeten.minuten], [5, 2, 150]);
assert.equal(tijden(Array(5).fill(meting(60))).minuten, DUUR.interieurreiniging / 2);
assert.equal(tijden(Array(5).fill(meting(600))).minuten, DUUR.interieurreiniging * 1.5);
// Enkel de 20 recentste tellen.
assert.equal(tijden([...Array(20).fill(meting(150, { date: '2027-06-01' })), ...Array(20).fill(meting(300))]).minuten, 150);

// Opslag en terugval, met een nagebootste D1.
const maakDb = () => {
  let waarde = null;
  const vraag = (sql, arg) => ({
    bind: (a) => vraag(sql, a),
    first: async () => (waarde === null ? null : { waarde }),
    run: async () => { if (sql.startsWith('INSERT')) waarde = arg; },
  });
  return { prepare: (sql) => vraag(sql) };
};
const env = { DB: maakDb(), WORKSHOP_TIJDEN_SLEUTEL: 'test' };
const antwoord = { measurements: Array(5).fill(meting(150)) };
assert.equal(await slotTijden({ DB: maakDb() }, () => assert.fail('niet gekoppeld: niets ophalen')), DUUR);
let kop;
await ververs(env, async (_, o) => { kop = o.headers.Authorization; return Response.json(antwoord); });
assert.equal(kop, 'Bearer test');
const nietNodig = () => assert.fail('net ververst: niet opnieuw ophalen');
assert.equal((await slotTijden(env, nietNodig)).interieurreiniging, 150);
const stil = console.error;
console.error = () => {};
for (const kapot of [async () => new Response('', { status: 500 }), async () => Response.json({}), async () => { throw new Error('weg'); }]) {
  assert.equal((await ververs(env, kapot)).fout, true);
  assert.equal((await slotTijden(env, nietNodig)).interieurreiniging, 150, 'de vorige metingen blijven bij een storing');
}
console.error = stil;
console.log('gemeten tijden: ok');
