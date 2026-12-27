// Test van de planningslogica: npm test
import assert from 'node:assert/strict';
import { mogelijkheden, maakPlan, duurVan, boekbareDagen, isWerkdag, weekdag, vandaagInBelgie, datumTekst, PLANNING, DUUR } from '../src/lib/planning.js';
import { dienstNaam } from '../src/lib/boekingen.js';
import { diensten } from '../src/data/diensten.ts';
import { BEURTEN, ERBIJ, OUDE_BEURTEN, DIENSTPAGINAS, PRIJSFORMATEN, prijsVan, prijsTekst, schoonErbij, erbijVoor, voordeel, vanafVoor } from '../src/lib/beurten.js';

// Elke dienst heeft een duur.
for (const d of diensten) assert.ok(DUUR[d.slug] > 0, `duur ontbreekt voor ${d.slug}`);
assert.deepEqual(Object.keys(DIENSTPAGINAS).sort(), diensten.map((d) => d.slug).sort());
for (const [id, b] of Object.entries(BEURTEN)) {
  assert.ok(DIENSTPAGINAS[b.dienst], `${id}: onbekende dienstpagina`);
  assert.equal(b.prijs.length, 3);
}
// Prijs en duur horen samen: minstens € 35 per uur (incl. btw), na productkost, voor elk formaat.
const PRODUCTKOST = { 'keramische-coating': 80 };
for (const id of Object.keys(BEURTEN)) {
  for (const f of PRIJSFORMATEN) {
    if (id === 'keramische-coating' && f === 'klein') continue; // € 31: nakijken voor we coating aanzetten
    for (const e of [[], ...erbijVoor(id).map((x) => [x])]) {
      const perUur = (prijsVan(id, f, e).bedrag - (PRODUCTKOST[id] ?? 0)) / (duurVan(id, f, DUUR, e) / 60);
      assert.ok(perUur >= 35, `${id} ${f} ${e}: € ${perUur.toFixed(2)} per uur, minstens € 35 nodig`);
    }
  }
}
// Combinaties uit de prijslijst zijn de buitenprijs plus het interieurtarief "erbij", en altijd voordeliger dan apart.
for (const [id, b] of Object.entries(BEURTEN)) {
  if (!b.som) continue;
  const [buiten, binnen] = b.som;
  const e = binnen === 'interieurkuis' ? 'kuis' : 'diep';
  PRIJSFORMATEN.forEach((f, i) => assert.equal(prijsVan(buiten, f, [e]).bedrag, b.prijs[i], `${id} ${f}`));
  assert.ok(voordeel(id).every((x) => x > 0));
}
assert.deepEqual(prijsVan('polijsten', 'personenwagen', ['diep', 'ruiten']), { bedrag: 469 + 195 + 219, vanaf: false });
assert.equal(prijsTekst(prijsVan('polijsten-3', 'suv')), 'vanaf € 1.149');
assert.equal(prijsVan('polijsten', 'bestelwagen'), null);
assert.equal(prijsVan('koplampen-polijsten', 'bestelwagen').bedrag, 75);
assert.equal(prijsVan('constructor'), null);
assert.deepEqual(schoonErbij('polijsten', ['kuis', 'diep', 'voorruit', 'raket']), ['kuis', 'voorruit'], 'één keuze per soort');
assert.deepEqual(schoonErbij('interieurkuis', ['diep']), [], 'geen interieur bij een interieurbeurt');
assert.deepEqual(erbijVoor('dashcam-inbouwen'), []);
assert.deepEqual(['exterieur-handwas', 'interieurreiniging', 'volledige-detailing', 'polijsten'].map(vanafVoor), [99, 69, 358, 379]);
assert.equal(duurVan('polijsten', '', DUUR, ['diep']), 510 + ERBIJ.diep.duur);

// Geschrapte beurten: niet meer te boeken, wel een naam voor bestaande boekingen en een opvolger voor oude links.
for (const [id, o] of Object.entries(OUDE_BEURTEN)) {
  assert.equal(duurVan(id), 0);
  assert.equal(dienstNaam(id), o.naam);
  assert.ok(BEURTEN[o.nu], id);
}

const ma = '2027-01-04'; // maandag
assert.equal(weekdag(ma), 1);
assert.equal(isWerkdag('2027-01-09'), false, 'zaterdag');
assert.equal(isWerkdag('2027-01-01'), false, 'nieuwjaar');
assert.equal(duurVan('exterieur-handwas'), 120);
assert.equal(duurVan('exterieur-handwas', 'suv'), 150, '120 * 1,15 = 138 → 150');
assert.equal(duurVan('bestaat-niet'), 0);
assert.equal(datumTekst(ma), 'maandag 4 januari');

// Lege dag: een beurt van 1,5 uur past van 8:00 tot 16:30.
let m = mogelijkheden(ma, 90, []);
assert.equal(m[0].start, 480);
assert.ok(m.find((o) => o.start === 990).past, '16:30 + 1,5 u = 18:00');
assert.equal(m.find((o) => o.start === 1020).split, undefined, '17:00: rest van 30 min is te kort om op te splitsen');
assert.deepEqual(m.find((o) => o.start === 1020).buiten, { eind: 1110, minutenNa18: 30 });
const laat = mogelijkheden(ma, 120, []).find((o) => o.start === 1020); // 17:00, 2 uur
assert.equal(laat.past, false);
assert.deepEqual(laat.buiten, { eind: 1140, minutenNa18: 60 });
assert.deepEqual(laat.split[0], { datum: ma, start: 1020, eind: 1080 });
assert.equal(laat.split[1].datum, '2027-01-05');
assert.equal(laat.split[1].start, 480);

// Coating (12 u) past nooit op één dag: enkel opsplitsen (of na 18 u als dat tot 22 u lukt).
m = mogelijkheden(ma, 720, []);
assert.ok(m.every((o) => !o.past));
const ochtend = m.find((o) => o.start === 480);
assert.deepEqual(ochtend.buiten, { eind: 1200, minutenNa18: 120 }, '8:00 + 12 u = 20:00');
assert.equal(m.find((o) => o.start === 720).buiten, undefined, '12:00 + 12 u = 24:00, te laat');
assert.equal(ochtend.split.length, 2);

// Met boekingen: 10:00-12:00 bezet (+ 30 min buffer voor en na).
const bezet = [{ datum: ma, start: 600, eind: 720 }];
m = mogelijkheden(ma, 90, bezet);
assert.ok(m.find((o) => o.start === 480).past, '8:00-9:30, dan 30 min buffer tot 10:00');
assert.ok(!m.some((o) => o.start >= 570 && o.start < 750), 'niets tussen 9:30 en 12:30');
assert.ok(m.find((o) => o.start === 750).past);
// Een avondboeking maakt "na 18 uur" onmogelijk.
const avond = [{ datum: ma, start: 1080, eind: 1200 }];
const o17 = mogelijkheden(ma, 240, avond).find((o) => o.start === 900);
assert.equal(o17.buiten, undefined);
assert.ok(o17.split);

// maakPlan
assert.deepEqual(maakPlan({ datum: ma, start: 480, keuze: 'past', minuten: 90 }, []), [{ datum: ma, start: 480, eind: 570, soort: 'normaal' }]);
assert.equal(maakPlan({ datum: ma, start: 1020, keuze: 'past', minuten: 90 }, []), null, 'past niet: keuze vereist');
assert.equal(maakPlan({ datum: ma, start: 1020, keuze: 'buiten', minuten: 90 }, [])[0].soort, 'buiten');
assert.equal(maakPlan({ datum: ma, start: 1020, keuze: 'split', minuten: 120 }, []).length, 2);
assert.equal(maakPlan({ datum: ma, start: 1020, keuze: 'split', minuten: 90 }, []), null);
assert.equal(maakPlan({ datum: ma, start: 600, keuze: 'past', minuten: 60 }, bezet), null, 'bezet');
assert.equal(maakPlan({ datum: '2027-01-09', start: 600, keuze: 'past', minuten: 60 }, []), null, 'zaterdag');

// Boekbare dagen: vanaf morgen, enkel werkdagen.
const dagen = boekbareDagen('2027-01-08'); // vrijdag
assert.equal(dagen[0], '2027-01-11');
assert.ok(dagen.every((d) => isWerkdag(d)));
assert.match(vandaagInBelgie(new Date('2027-01-04T23:30:00Z')), /^2027-01-05$/, 'na middernacht in België');

console.log('Planningstests geslaagd.');
