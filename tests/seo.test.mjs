// Test van de doorsturing naar het hoofddomein en de geheim-vergelijking: npm test
import assert from 'node:assert/strict';
import { doorsturenNaar } from '../src/lib/domein.js';
import { geheimGelijk } from '../src/lib/veilig.js';

const u = (s) => new URL(s);
const hoofd = 'https://www.apexdetailing.be';
// Zonder SITE_URL of met pages.dev als hoofdadres: nooit doorsturen.
assert.equal(doorsturenNaar(u('https://apex-detailing-6xm.pages.dev/prijzen/'), ''), null);
assert.equal(doorsturenNaar(u('https://apex-detailing-6xm.pages.dev/prijzen/'), 'https://apex-detailing-6xm.pages.dev'), null);
// pages.dev en zonder www → hoofddomein, met pad en query.
assert.equal(doorsturenNaar(u('https://apex-detailing-6xm.pages.dev/afspraak/?dienst=polijsten'), hoofd), 'https://www.apexdetailing.be/afspraak/?dienst=polijsten');
assert.equal(doorsturenNaar(u('https://apexdetailing.be/'), hoofd), 'https://www.apexdetailing.be/');
// Het hoofddomein zelf, branch-voorbeelden en API's blijven.
assert.equal(doorsturenNaar(u('https://www.apexdetailing.be/'), hoofd), null);
assert.equal(doorsturenNaar(u('https://claude-x.apex-detailing-6xm.pages.dev/'), hoofd), null);
assert.equal(doorsturenNaar(u('https://apex-detailing-6xm.pages.dev/api/boeken'), hoofd), null);
// Hoofddomein zonder www (zo staat het live): pages.dev en www gaan erheen, het domein zelf blijft.
const kaal = 'https://apexdetailing.be';
assert.equal(doorsturenNaar(u('https://apex-detailing-6xm.pages.dev/tips/?a=1'), kaal), 'https://apexdetailing.be/tips/?a=1');
assert.equal(doorsturenNaar(u('https://www.apexdetailing.be/prijzen/'), kaal), 'https://apexdetailing.be/prijzen/');
assert.equal(doorsturenNaar(u('https://apexdetailing.be/prijzen/'), kaal), null);

assert.equal(await geheimGelijk('geheim', 'geheim'), true);
assert.equal(await geheimGelijk('geheiM', 'geheim'), false);
assert.equal(await geheimGelijk('', 'geheim'), false);
assert.equal(await geheimGelijk('x', ''), false);
console.log('seo-test: alles in orde');
