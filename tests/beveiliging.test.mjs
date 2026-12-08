// Test van de beveiliging tegen nep-boekingen: npm test
import assert from 'node:assert/strict';
import { telefoonSleutel, turnstileActief, turnstileOk } from '../src/lib/beveiliging.js';

assert.equal(telefoonSleutel('0470 12 34 56'), '470123456');
assert.equal(telefoonSleutel('+32 470 12 34 56'), '470123456');
assert.equal(telefoonSleutel('0032470123456'), '470123456');
assert.equal(telefoonSleutel('051/20.30.40'), '51203040');
assert.equal(telefoonSleutel('+32 51 20 30 40'), '51203040');
assert.equal(telefoonSleutel(''), '');

assert.equal(turnstileActief({}), false);
assert.equal(turnstileActief({ TURNSTILE_SITEKEY: 'a', TURNSTILE_SECRET: 'b' }), true);
assert.equal(await turnstileOk({}, '', new Request('https://x')), true, 'zonder instellingen geen controle');
assert.equal(await turnstileOk({ TURNSTILE_SITEKEY: 'a', TURNSTILE_SECRET: 'b' }, '', new Request('https://x')), false, 'zonder token geweigerd');

console.log('Beveiligingstests geslaagd.');
