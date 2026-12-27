// Test van de schakelaars in /beheer/: npm test
import assert from 'node:assert/strict';
import { uitgeschakeld, zetUitgeschakeld, dienstUit, STANDAARD_UIT, ONDERDELEN } from '../src/lib/onderdelen.js';

/** Mini-D1: enkel de tabel instellingen. */
function nepDb(begin = {}) {
  const rijen = new Map(Object.entries(begin));
  const opdracht = (sql, args = []) => ({
    bind: (...a) => opdracht(sql, a),
    run: async () => { if (sql.startsWith('INSERT')) rijen.set(args[0], args[1]); },
    all: async () => ({ results: [...rijen].map(([sleutel, waarde]) => ({ sleutel, waarde })) }),
  });
  return { prepare: (sql) => opdracht(sql), batch: (lijst) => Promise.all(lijst.map((o) => o.run())) };
}
const lees = async (db) => (await uitgeschakeld(db, { vers: true })).sort();
const ozon = 'dienst:ozonbehandeling-auto';

for (const id of STANDAARD_UIT) assert.ok(ONDERDELEN.some((o) => o.id === id), id);
assert.deepEqual(await uitgeschakeld(null), STANDAARD_UIT, 'zonder database: de standaard');
assert.deepEqual(await uitgeschakeld({ prepare() { throw new Error('stuk'); } }, { vers: true }), STANDAARD_UIT, 'database stuk: de standaard');
// Een eerdere keuze in /beheer/ blijft gelden, met de standaard erbij.
const db = nepDb({ uit: '["realisaties","dienst:keramische-coating"]' });
assert.deepEqual(await lees(db), ['realisaties', ...STANDAARD_UIT].sort());
assert.ok(dienstUit(await uitgeschakeld(db), 'koplampen-polijsten'));
// Terug aanzetten in /beheer/ wint van de standaard, en uitzetten blijft werken.
await zetUitgeschakeld(db, ['realisaties']);
assert.deepEqual(await lees(db), ['realisaties']);
await zetUitgeschakeld(db, [ozon]);
assert.deepEqual(await lees(db), [ozon]);
console.log('Tests van de onderdelen geslaagd.');
