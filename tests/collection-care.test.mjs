// Test van de kennismakingen van APEX Collection Care in de gedeelde agenda: npm test
import assert from 'node:assert/strict';
import {
  leesCcAanvraag, ccOpties, toegelatenHerkomst, ccMailBevestigd, ccMailAanvraag, ccMailNaarTeam, ccMailGeannuleerd, ccMailVerplaatst, ccAgenda, ccAfzender, leesCcBezoek, ccBoekbareDagen,
} from '../src/lib/collection-care.js';
import { dienstNaam, klantIcs } from '../src/lib/boekingen.js';

const ma = '2027-01-04'; // maandag

// Lege dag: kennismaking aan huis (90 min) vanaf 9:00, laatste start 16:30.
let s = ccOpties(ma, 'cc-thuis', []);
assert.equal(s[0], 540, 'pas vanaf 9 uur');
assert.equal(s.at(-1), 990, '16:30 + 90 min = 18:00');
assert.deepEqual(ccOpties('2027-01-09', 'cc-thuis', []), [], 'zaterdag');

// Een detailingbeurt van 9:00 tot 13:00 houdt (met 30 min buffer) de ochtend bezet tot 13:30.
s = ccOpties(ma, 'cc-thuis', [{ datum: ma, start: 540, eind: 780 }]);
assert.equal(s[0], 810, 'eerste start na beurt + buffer');
assert.ok(!s.includes(600));
// Een beurt van 8:00 tot 18:00: niets meer vrij.
assert.deepEqual(ccOpties(ma, 'cc-thuis', [{ datum: ma, start: 480, eind: 1080 }]), []);

// Pas vanaf twee werkdagen later: zo is er altijd een werkdag om te bevestigen.
const eersteDag = (vandaag) => ccBoekbareDagen(vandaag)[0];
assert.equal(eersteDag('2027-01-04'), '2027-01-06', 'maandag: woensdag');
assert.equal(eersteDag('2027-01-07'), '2027-01-11', 'donderdag: maandag');
assert.equal(eersteDag('2027-01-08'), '2027-01-12', 'vrijdag: dinsdag');
assert.equal(eersteDag('2027-01-10'), '2027-01-12', 'zondag: dinsdag, niet maandagochtend');
assert.equal(eersteDag('2026-12-31'), '2027-01-05', 'feestdag telt niet als werkdag');

// Formulier.
const goed = { soort: 'thuis', naam: 'Marc V.', telefoon: '0470 12 34 56', email: 'marc@voorbeeld.be', gemeente: 'Sint-Martens-Latem', aantal: '2-5', wagens: 'Jaguar E-Type, Porsche 964', interesse: ['verzorging', 'onzin', 'transport'], boodschap: 'Graag\r\nin de voormiddag', herkomst: 'google', bron: 'google | /gids/oldtimerkeuring/' };
let { g, fouten } = leesCcAanvraag(goed);
assert.deepEqual(fouten, []);
assert.equal(g.dienst, 'cc-thuis');
assert.equal(g.wagen, '2 tot 5 wagens · Jaguar E-Type, Porsche 964');
assert.equal(g.boodschap, 'Interesse: Verzorging en rijklaar houden, Transport\n\nGraag\nin de voormiddag');
assert.equal(g.bron, 'collection-care | google | /gids/oldtimerkeuring/');
({ fouten } = leesCcAanvraag({ ...goed, soort: 'x', email: '', telefoon: '12', aantal: '3', naam: ' ' }));
assert.deepEqual(fouten.sort(), ['aantal', 'email', 'naam', 'soort', 'telefoon']);
({ g } = leesCcAanvraag({ ...goed, herkomst: 'collection-care', website: 'spam' }));
assert.equal(g.herkomst, '');
assert.equal(g._lokaas, 'spam');

// CORS.
assert.ok(toegelatenHerkomst('https://www.apexcollectioncare.be'));
assert.ok(toegelatenHerkomst('https://claude-project-thread-o9j275.apex-classic-car-care.pages.dev'));
assert.ok(!toegelatenHerkomst('https://apex-classic-car-care.pages.dev.boos.be'));
assert.ok(!toegelatenHerkomst('https://apexdetailing.be'));
assert.ok(!toegelatenHerkomst(null));
assert.ok(toegelatenHerkomst('http://localhost:8790', { CC_TEST_HERKOMST: 'http://localhost:8790' }));

// Namen, mails en agenda.
assert.equal(dienstNaam('cc-thuis'), 'Collection Care: kennismaking bij u thuis');
assert.equal(ccAfzender(), 'APEX Collection Care <afspraken@send.apexdetailing.be>');
({ g } = leesCcAanvraag(goed));
const blokken = [{ datum: ma, start: 600, eind: 690, soort: 'normaal' }];
const agenda = ccAgenda('11111111-2222-3333-4444-555555555555', g, blokken, 'https://apexdetailing.be');
assert.equal(agenda.ics, 'https://apexdetailing.be/api/mijn-afspraak?id=11111111-2222-3333-4444-555555555555');
assert.ok(agenda.google.includes('APEX+Collection+Care'));
const klant = ccMailBevestigd(g, blokken, agenda);
assert.equal(klant.onderwerp, 'Bevestigd: uw kennismaking met APEX Collection Care op maandag 4 januari om 10:00');
assert.ok(klant.html.includes('COLLECTION CARE') && !klant.html.includes('>DETAILING<'));
assert.ok(!/\bje\b|\bjouw\b/i.test(klant.tekst), 'aanspreekvorm u');
assert.ok(klant.tekst.includes('Sint-Martens-Latem'));
for (const m of [klant, ccMailAanvraag(g, blokken), ccMailVerplaatst(g, blokken, agenda), ccMailGeannuleerd(g, blokken)]) {
  assert.ok(m.tekst.includes('- maandag 4 januari om 10:00\n') && !/11:30/.test(m.tekst + m.html), 'klant ziet enkel het startuur');
}
assert.ok(ccMailNaarTeam(g, blokken).tekst.includes('van 10:00 tot 11:30'), 'het team ziet het volledige blok');
// Bestaande afspraken op afstand van voor 25 december 2026.
const tel = ccMailBevestigd({ ...g, dienst: 'cc-video' }, blokken, agenda);
assert.ok(tel.tekst.includes('Wij bellen u') && !tel.tekst.includes('Waar:'));
assert.ok(ccMailNaarTeam(g, blokken).tekst.includes('Jaguar E-Type'));
assert.ok(ccMailGeannuleerd(g, blokken).tekst.includes('https://www.apexcollectioncare.be/afspraak/'));
assert.ok(ccMailVerplaatst(g, blokken, agenda).onderwerp.includes('verplaatst'));
const ics = klantIcs('11111111-2222-3333-4444-555555555555', 'cc-thuis', 'Latem', blokken);
assert.ok(ics.includes('X-WR-CALNAME:APEX Collection Care') && ics.includes('SUMMARY:APEX Collection Care: kennismaking bij u thuis'));
assert.ok(ics.includes('DTEND:20270104T100000Z'), 'een uur in de agenda van de klant');
assert.ok(klantIcs('x', 'polijsten', 'Gent', blokken).includes('X-WR-CALNAME:APEX Detailing'), 'Detailing ongewijzigd');

const eerst = ccMailAanvraag(g, blokken);
assert.ok(eerst.onderwerp.includes('nog te bevestigen') && eerst.tekst.includes('nog niet definitief'));
assert.ok(!/calendar\.google|mijn-afspraak/.test(eerst.html + eerst.tekst) && !/\bje\b|\bjouw\b/i.test(eerst.tekst));
assert.ok(!/\bje\b|\bjouw\b/i.test(ccMailGeannuleerd(g, blokken, { aanvraag: true }).tekst));

// Een kennismaking is altijd in persoon.
({ g } = leesCcAanvraag({ ...goed, stalling: 'extern', toegang: 'Poort links' }));
assert.equal(g.details, 'Waar staan de wagens: In een externe stalling\nToegang en parkeren: Poort links');
for (const soort of ['video', 'telefoon']) assert.deepEqual(leesCcAanvraag({ ...goed, soort }).fouten, ['soort']);
assert.deepEqual(leesCcAanvraag({ ...goed, telefoon: '' }).fouten, ['telefoon'], 'telefoon altijd verplicht');

// Bezoek dat het team zelf inplant.
const bezoek = { naam: 'Marc V.', gemeente: 'Kerkstraat 1, Latem', datum: ma, van: '600', tot: '720', telefoon: '0470 12 34 56' };
const b = leesCcBezoek(bezoek);
assert.ok(b.geldig);
assert.deepEqual(b.blok, { datum: ma, start: 600, eind: 720, soort: 'normaal' });
assert.equal(dienstNaam(b.g.dienst), 'Collection Care: klantbezoek');
assert.ok(leesCcBezoek({ ...bezoek, datum: '2027-01-09', van: '1080', tot: '1200' }).geldig, 'avond en weekend mogen');
for (const fout of [{ naam: ' ' }, { gemeente: '' }, { datum: '2027-02-30' }, { tot: '600' }, { telefoon: '' }, { van: 'x' }]) {
  assert.ok(!leesCcBezoek({ ...bezoek, ...fout }).geldig, JSON.stringify(fout));
}
assert.deepEqual(leesCcAanvraag({ ...goed, soort: 'bezoek' }).fouten, ['soort'], 'klanten kunnen geen bezoek boeken');
s = ccOpties(ma, 'cc-thuis', [b.blok]);
assert.ok(!s.includes(540) && !s.includes(720) && s.includes(750), 'bezet met een half uur ervoor en erna');

// Herkomst in /beheer/: een afspraak via de site van Collection Care toont kanaal én eerste pagina.
const { splitsBron, bronTekst } = await import('../src/lib/beheer.js');
assert.deepEqual(splitsBron('collection-care | google | /afspraak/'), { kanaal: 'cc:google', pagina: '/afspraak/' });
assert.equal(bronTekst('collection-care | google | /afspraak/'), 'Collection Care: Google, eerste pagina /afspraak/');
assert.equal(bronTekst('collection-care | /prijzen/'), 'Site APEX Collection Care, eerste pagina /prijzen/');
console.log('collection-care: alles ok');
