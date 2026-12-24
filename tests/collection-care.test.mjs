// Test van de kennismakingen van APEX Collection Care in de gedeelde agenda: npm test
import assert from 'node:assert/strict';
import {
  leesCcAanvraag, ccOpties, toegelatenHerkomst, ccMailBevestigd, ccMailAanvraag, ccMailNaarTeam, ccMailGeannuleerd, ccMailVerplaatst, ccAgenda, ccAfzender, leesCcBezoek, leesVideolink,
} from '../src/lib/collection-care.js';
import { volleMomenten, isVrij } from '../src/lib/bezetting.js';
import { mogelijkheden } from '../src/lib/planning.js';
import { dienstNaam, klantIcs } from '../src/lib/boekingen.js';

const ma = '2027-01-04'; // maandag

// Lege dag: kennismaking aan huis (90 min) vanaf 9:00, laatste start 16:30.
let s = ccOpties(ma, 'cc-thuis', []);
assert.equal(s[0], 540, 'pas vanaf 9 uur');
assert.equal(s.at(-1), 990, '16:30 + 90 min = 18:00');
assert.equal(ccOpties(ma, 'cc-telefoon', []).at(-1), 1020, 'telefoon: laatste start 17:00 (kortste blok van een uur)');
assert.deepEqual(ccOpties('2027-01-09', 'cc-thuis', []), [], 'zaterdag');

// Een detailingbeurt van 9:00 tot 13:00 houdt (met 30 min buffer) de ochtend bezet tot 13:30.
s = ccOpties(ma, 'cc-thuis', [{ datum: ma, start: 540, eind: 780 }]);
assert.equal(s[0], 810, 'eerste start na beurt + buffer');
assert.ok(!s.includes(600));
// Een beurt van 8:00 tot 18:00: niets meer vrij.
assert.deepEqual(ccOpties(ma, 'cc-thuis', [{ datum: ma, start: 480, eind: 1080 }]), []);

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
const tel = ccMailBevestigd({ ...g, dienst: 'cc-telefoon' }, blokken, agenda);
assert.ok(tel.tekst.includes('Wij bellen u') && !tel.tekst.includes('Waar:'));
assert.ok(ccMailNaarTeam(g, blokken).tekst.includes('Jaguar E-Type'));
assert.ok(ccMailGeannuleerd(g, blokken).tekst.includes('https://www.apexcollectioncare.be/afspraak/'));
assert.ok(ccMailVerplaatst(g, blokken, agenda).onderwerp.includes('verplaatst'));
const ics = klantIcs('11111111-2222-3333-4444-555555555555', 'cc-thuis', 'Latem', blokken);
assert.ok(ics.includes('X-WR-CALNAME:APEX Collection Care') && ics.includes('SUMMARY:APEX Collection Care: kennismaking bij u thuis'));
assert.ok(klantIcs('x', 'polijsten', 'Gent', blokken).includes('X-WR-CALNAME:APEX Detailing'), 'Detailing ongewijzigd');

const eerst = ccMailAanvraag(g, blokken);
assert.ok(eerst.onderwerp.includes('nog te bevestigen') && eerst.tekst.includes('nog niet definitief'));
assert.ok(!/calendar\.google|mijn-afspraak/.test(eerst.html + eerst.tekst) && !/\bje\b|\bjouw\b/i.test(eerst.tekst));
assert.ok(!/\bje\b|\bjouw\b/i.test(ccMailGeannuleerd(g, blokken, { aanvraag: true }).tekst));

// Vragen per soort: aan huis vragen we waar de wagens staan, telefonisch niet.
({ g } = leesCcAanvraag({ ...goed, stalling: 'extern', toegang: 'Poort links' }));
assert.equal(g.details, 'Waar staan de wagens: In een externe stalling\nToegang en parkeren: Poort links');
({ g, fouten } = leesCcAanvraag({ ...goed, soort: 'telefoon', aantal: '', stalling: 'extern' }));
assert.deepEqual(fouten, []);
assert.equal(g.details + g.wagen, '');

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

// Twee mensen, één bus: wat kan er tegelijk?
const om = (start, eind, extra) => ({ datum: ma, start, eind, soort: 'normaal', ...extra });
const wash = om(600, 720, { dienst: 'exterieur-handwas' });
const thuis = om(600, 690, { dienst: 'cc-thuis' });
const vrij = (rijen, nieuw, start = 600, eind = 720) => isVrij({ datum: ma, start, eind }, volleMomenten(rijen, nieuw));
assert.ok(vrij([wash], { dienst: 'cc-thuis' }), 'kennismaking naast een detailingbeurt');
assert.ok(vrij([thuis], { dienst: 'polijsten' }), 'detailing naast een kennismaking');
assert.ok(vrij([thuis], { dienst: 'cc-video' }), 'twee kennismakingen');
assert.ok(!vrij([wash], { dienst: 'polijsten' }), 'nooit twee detailingbeurten');
assert.ok(!vrij([wash], { dienst: 'polijsten' }, 740, 800), 'half uur tussen twee beurten');
assert.ok(vrij([wash], { dienst: 'polijsten' }, 750, 810));
assert.ok(!vrij([wash, thuis], { dienst: 'cc-video' }), 'nooit drie afspraken');
assert.ok(!vrij([{ ...thuis, soort: 'blokkering', dienst: null }], { dienst: 'cc-video' }), 'een blokkering geldt voor iedereen');
assert.ok(!vrij([{ ...b.blok, ...b.g }], { dienst: 'cc-video' }), 'bezoek met twee blokkeert alles');
assert.ok(vrij([{ ...b.blok, ...b.g, personen: 1 }], { dienst: 'polijsten' }), 'bezoek alleen laat één afspraak toe');
assert.ok(!vrij([wash], b.g), 'met twee op bezoek kan niet tijdens een beurt');
// Dezelfde persoon doet twee afspraken na elkaar: dat telt als één bezette persoon.
assert.ok(vrij([om(540, 600, { dienst: 'cc-video' }), om(630, 690, { dienst: 'cc-video' })], { dienst: 'polijsten' }, 540, 720));
// Zelfde regels via de planner: na wash (tot 12:00) kan de volgende detailing om 12:30.
const detailing = mogelijkheden(ma, 120, volleMomenten([wash], { dienst: 'polijsten' })).filter((o) => o.past).map((o) => o.start);
assert.deepEqual(detailing.slice(0, 2), [750, 780]);

// Video.
({ g, fouten } = leesCcAanvraag({ ...goed, soort: 'video', aantal: '', wagens: '' }));
assert.deepEqual(fouten, []);
assert.equal(g.dienst, 'cc-video');
assert.deepEqual(leesCcAanvraag({ ...goed, soort: 'video', telefoon: '' }).fouten, ['telefoon'], 'telefoon altijd verplicht');
assert.equal(leesVideolink(' https://meet.google.com/abc '), 'https://meet.google.com/abc');
assert.equal(leesVideolink('javascript:alert(1)') + leesVideolink('') + leesVideolink('http://x.be'), '');
const metLink = { ...g, videolink: 'https://meet.google.com/abc' };
for (const m of [ccMailBevestigd(metLink, blokken, ccAgenda('x', metLink, blokken, '')), ccMailVerplaatst(metLink, blokken, agenda)]) {
  assert.ok(m.tekst.includes('https://meet.google.com/abc') && m.html.includes('Open het videogesprek') && !m.tekst.includes('Waar:'));
}

console.log('collection-care: alles ok');
