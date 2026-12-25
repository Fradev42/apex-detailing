/** Test van de gedeelde code in src/huisstijl/ (bezoekbron, formulierantwoorden, mail, schema). */
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const laad = (naam) => import(pathToFileURL(resolve('src/huisstijl', naam)).href);
const { BEZOEKBRON } = await laad('bezoekbron.js');
const { maakAntwoord, stuurMail } = await laad('formulier-server.js');
const { mailVanTekst } = await laad('mail.js');
const { bedrijfsSchema, websiteSchema } = await laad('schema.js');

/** Voert het script uit zoals een browser en geeft de bewaarde bron terug. */
const bron = (adres, referrer = '', bewaard) => {
  const u = new URL(adres);
  const opslag = new Map(bewaard ? [['apex-bron', bewaard]] : []);
  runInNewContext(BEZOEKBRON, {
    URL, URLSearchParams, document: { referrer },
    location: { search: u.search, hostname: u.hostname, pathname: u.pathname },
    sessionStorage: { getItem: (k) => opslag.get(k) ?? null, setItem: (k, v) => opslag.set(k, v) },
  });
  return opslag.get('apex-bron');
};
assert.equal(bron('https://a.be/afspraak/'), 'direct | /afspraak/');
assert.equal(bron('https://a.be/', 'https://www.google.be/'), 'google | /');
assert.equal(bron('https://a.be/', 'https://www.bing.com/'), 'andere-zoekmachine | /');
assert.equal(bron('https://a.be/', 'https://l.facebook.com/'), 'sociale-media:l.facebook.com | /');
assert.equal(bron('https://a.be/', 'https://apexdetailing.be/'), 'apex-detailing | /');
assert.equal(bron('https://a.be/', 'https://www.apexcollectioncare.be/'), 'collection-care | /');
assert.equal(bron('https://a.be/x/?bron=kaart', 'https://www.google.be/'), 'kaart | /x/');
assert.equal(bron('https://a.be/x/?utm_source=facebook'), 'facebook | /x/');
assert.equal(bron('https://a.be/y/', 'https://a.be/x/', 'google | /'), 'google | /', 'de eerste bron blijft');

const antwoord = maakAntwoord({ naam: 'X', telefoon: { weergave: '0495', link: '+32495' }, bedankt: '/bedankt/', formulier: '/f/', foutmeldingen: { naam: 'Naam ontbreekt.' }, stijl: '' });
const vraag = (accept = 'text/html') => new Request('https://a.be/api/x', { headers: { Accept: accept } });
let r = antwoord(vraag('application/json'), { ok: false, fouten: ['naam'], status: 400 });
assert.equal(r.status, 400);
assert.deepEqual(await r.json(), { ok: false, fouten: ['naam'] });
r = antwoord(vraag(), { ok: true, status: 200 });
assert.equal(r.status, 303);
assert.equal(r.headers.get('Location'), 'https://a.be/bedankt/');
r = antwoord(vraag(), { ok: false, fouten: ['naam'], status: 400 });
assert.match(await r.text(), /Naam ontbreekt\..*tel:\+32495/s);
await assert.rejects(stuurMail({}, {}), /niet ingesteld/);
await stuurMail({ MAIL_DRYRUN: '1' }, {});

const html = mailVanTekst('Titel', 'Goedendag,\n\nEen <b> & twee\nregel\n');
assert.match(html, /Een &lt;b&gt; &amp; twee<br>regel/);

const site = { url: 'https://a.be', naam: 'A', juridischeNaam: 'A BV', telefoon: { link: '' }, email: '', btwNummer: 'BE', openingsuren: { dagen: ['Monday'], van: '08:00', tot: '18:00' }, profielen: [] };
assert.equal(bedrijfsSchema(site, { '@type': 'AutoWash' })['@type'], 'AutoWash');
assert.ok(!('telephone' in bedrijfsSchema(site)) && !('sameAs' in bedrijfsSchema(site)));
assert.equal(websiteSchema(site).publisher['@id'], 'https://a.be/#bedrijf');
console.log('Gedeelde code in orde.');
