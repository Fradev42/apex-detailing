// Test van de "zet in je agenda"-links: npm test
import assert from 'node:assert/strict';
import { naarUtc, googleLink, outlookLink, klantItem, isBoekingId, icsLink } from '../src/lib/agenda-links.js';
import { klantIcs, mailNaarKlant, mailVerplaatst, mailGeannuleerd } from '../src/lib/boekingen.js';

// Winter- en zomertijd.
assert.equal(naarUtc('2026-12-09', 14 * 60).toISOString(), '2026-12-09T13:00:00.000Z');
assert.equal(naarUtc('2027-07-01', 8 * 60).toISOString(), '2027-07-01T06:00:00.000Z');

const blok = { datum: '2026-12-09', start: 840, eind: 1080, soort: 'deel' };
const item = { ...klantItem('Polijsten', blok, 0, 2), plaats: 'Brugge' };
assert.equal(item.titel, 'APEX Detailing: Polijsten (deel 1 van 2)');
const g = new URL(googleLink(blok, item));
assert.equal(g.hostname, 'calendar.google.com');
assert.equal(g.searchParams.get('dates'), '20261209T130000Z/20261209T170000Z');
assert.equal(g.searchParams.get('location'), 'Brugge');
const o = new URL(outlookLink(blok, item));
assert.equal(o.searchParams.get('startdt'), '2026-12-09T13:00:00Z');
assert.equal(o.searchParams.get('enddt'), '2026-12-09T17:00:00Z');

assert.ok(isBoekingId('123e4567-e89b-42d3-a456-426614174000'));
assert.ok(!isBoekingId('1 OR 1=1'));
assert.equal(icsLink('abc'), '/api/mijn-afspraak?id=abc');

const ics = klantIcs('id1', 'polijsten', 'Brugge', [blok, { datum: '2026-12-10', start: 480, eind: 720, soort: 'deel' }]);
assert.equal((ics.match(/BEGIN:VEVENT/g) || []).length, 2, 'alle delen in één bestand');
assert.match(ics, /DTSTART:20261210T070000Z/);

const mail = mailNaarKlant({ dienst: 'polijsten', gemeente: 'Brugge' }, [blok], { naam: 'APEX Detailing', basis: 'https://x.be', id: 'id1' });
assert.match(mail.tekst, /https:\/\/x\.be\/api\/mijn-afspraak\?id=id1/);
assert.match(mail.tekst, /calendar\.google\.com/);
assert.match(mail.html, /href="https:\/\/x\.be\/api\/mijn-afspraak\?id=id1"/, 'knop voor Apple/Outlook');
assert.match(mail.html, />Google Agenda</);
assert.match(mail.html, /outlook\.live\.com/);
const xss = mailNaarKlant({ dienst: 'polijsten', gemeente: '<script>x</script>' }, [blok], { naam: 'APEX Detailing', basis: 'https://x.be', id: 'id1' });
assert.ok(!xss.html.includes('<script>'), 'invoer wordt ontsnapt in de HTML-mail');

const verplaatst = mailVerplaatst({ dienst: 'polijsten', gemeente: '<b>Brugge</b>' }, [blok], { naam: 'APEX Detailing', basis: 'https://x.be', id: 'id1' });
assert.match(verplaatst.onderwerp, /verplaatst/);
assert.match(verplaatst.html, />Google Agenda</);
assert.match(verplaatst.tekst, /https:\/\/x\.be\/api\/mijn-afspraak\?id=id1/);
assert.ok(!verplaatst.html.includes('<b>Brugge'), 'invoer wordt ontsnapt');
const geannuleerd = mailGeannuleerd({ dienst: 'polijsten', gemeente: 'Brugge' }, [blok], { naam: 'APEX Detailing', basis: 'https://x.be' });
assert.match(geannuleerd.onderwerp, /geannuleerd/);
assert.match(geannuleerd.html, /href="https:\/\/x\.be\/afspraak\/"/);
assert.ok(!/calendar\.google\.com/.test(geannuleerd.html), 'geen agendaknoppen bij annuleren');

console.log('Agendatests geslaagd.');

// Beheer: weekcijfers en opbouw.
import { weekCijfers, weekPagina, boekingPagina, maandagVan } from '../src/lib/beheer.js';
assert.equal(maandagVan('2026-12-10'), '2026-12-07');
assert.equal(maandagVan('2026-12-13'), '2026-12-07', 'zondag hoort bij de week ervoor');
const rijen = [
  { id: 1, groep: 'a', datum: '2026-12-07', start: 480, eind: 750, soort: 'normaal', dienst: 'volledige-detailing', naam: 'An <b>', gemeente: 'Brugge' },
  { id: 2, groep: 'b', datum: '2026-12-08', start: 840, eind: 1320, soort: 'buiten', dienst: 'polijsten', naam: 'Bert', gemeente: 'Gent' },
  { id: 3, groep: 'c', datum: '2026-12-09', start: 480, eind: 1080, soort: 'blokkering', boodschap: 'verlof' },
];
const c = weekCijfers(rijen, '2026-12-07');
assert.equal(c.beurten, 2);
assert.equal(c.minuten, 270 + 480);
assert.equal(c.na18, 240);
assert.equal(c.bezetting, Math.round(((270 + 240 + 600) / 3000) * 100));
const html = weekPagina({ maandag: '2026-12-07', vandaag: '2026-12-08', rijen });
assert.ok(html.includes('An &lt;b&gt;') && !html.includes('An <b>'), 'namen worden ontsnapt');
assert.ok(html.includes('Geblokkeerd: verlof'));
const detail = boekingPagina({ rijen: [{ ...rijen[1], status: 'bevestigd', telefoon: '0470', email: '', water_stroom: 'beide' }] });
assert.ok(!detail.includes('name="mail"'), 'geen mailvinkje zonder e-mailadres');
const metMail = boekingPagina({ rijen: [{ ...rijen[1], status: 'bevestigd', telefoon: '0470', email: 'a@b.be' }], mailActief: true });
assert.equal((metMail.match(/name="mail" value="1" checked/g) || []).length, 2, 'mailvinkje bij verplaatsen en annuleren');
assert.ok(!boekingPagina({ rijen: [{ ...rijen[1], status: 'bevestigd', email: 'a@b.be' }] }).includes('name="mail"'), 'geen vinkje als Resend niet ingesteld is');
assert.ok(detail.includes('Markeer als afgewerkt') && detail.includes('na 18 u, 200 %'));
console.log('Beheertests geslaagd.');
