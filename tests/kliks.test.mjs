// Test van de teller voor klikken op WhatsApp, bellen en mailen: npm test
import assert from 'node:assert/strict';
import { schoonKanaal, schoonPad } from '../src/lib/kliks.js';
import { herkomstPagina } from '../src/lib/beheer.js';

assert.equal(schoonKanaal('google-ads'), 'google-ads');
assert.equal(schoonKanaal('google-ads | /diensten/polijsten/'), 'google-ads');
assert.equal(schoonKanaal('sociale-media:l.instagram.com'), 'sociale-media');
assert.equal(schoonKanaal('<script>'), 'andere');
assert.equal(schoonKanaal('iets-dat-iemand-verzint'), 'andere');
assert.equal(schoonKanaal(undefined), 'onbekend');
assert.equal(schoonPad('/prijzen/?gclid=abc'), '/prijzen/');

const html = herkomstPagina({
  boekingen: [{ groep: 'a', herkomst: 'google', bron: 'google-ads | /diensten/polijsten/' }],
  kliks: [{ soort: 'whatsapp', pagina: '/', aantal: 2 }],
  klikKanalen: [{ soort: 'whatsapp', kanaal: 'google-ads', aantal: 2 }],
  dagen: 90,
});
assert.match(html, /<td>Google Ads \(advertenties\)<\/td><td>1<\/td>/);
assert.match(html, /<td>Google Ads \(advertenties\): WhatsApp<\/td><td>2<\/td>/);

console.log('Kliktests geslaagd.');
