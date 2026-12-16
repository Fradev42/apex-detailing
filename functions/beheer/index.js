/**
 * /beheer/: planning per week, details per boeking, verplaatsen, annuleren, afgewerkt markeren
 * en momenten blokkeren. Beveiligd met een wachtwoord: secret BEHEER_WACHTWOORD in Cloudflare
 * (gebruikersnaam: apex). Opbouw van de HTML: src/lib/beheer.js, stijl: public/beheer/beheer.css.
 */
import { zorgVoorSchema, blokkenVanGroep, mailVerplaatst, mailGeannuleerd, klantIcs } from '../../src/lib/boekingen.js';
import { stuurMail, mailIngesteld, base64 } from '../../src/lib/mail.js';
import { vandaagInBelgie, isGeldigeDatum, plusDagen, PLANNING } from '../../src/lib/planning.js';
import { isBoekingId } from '../../src/lib/agenda-links.js';
import { weekPagina, boekingPagina, nietGevonden, maandagVan, onderdelenPagina, herkomstPagina } from '../../src/lib/beheer.js';
import { klikOverzicht } from '../../src/lib/kliks.js';
import { ONDERDELEN, uitgeschakeld, zetUitgeschakeld } from '../../src/lib/onderdelen.js';
import { geheimGelijk } from '../../src/lib/veilig.js';
import { isCcDienst, ccMailVerplaatst, ccMailGeannuleerd, ccAgenda, ccAfzender } from '../../src/lib/collection-care.js';
import { COLLECTION_CARE } from '../../src/lib/merken.js';

async function toegestaan(request, env) {
  if (!env.BEHEER_WACHTWOORD) return false;
  const kop = request.headers.get('Authorization') || '';
  if (!kop.startsWith('Basic ')) return false;
  try {
    const [gebruiker, wachtwoord = ''] = atob(kop.slice(6)).split(/:(.*)/s);
    const juist = await geheimGelijk(wachtwoord, env.BEHEER_WACHTWOORD);
    return juist && gebruiker.trim().toLowerCase() === 'apex';
  } catch { return false; }
}

const vraagLogin = () => new Response('Aanmelden vereist', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="APEX Detailing beheer", charset="UTF-8"', 'Cache-Control': 'no-store' } });
const html = (t, status = 200) => new Response(t, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const terug = (url, m) => { const u = new URL(url); u.searchParams.set('m', m); return new Response(null, { status: 303, headers: { Location: u.pathname + u.search } }); };

/** Formulieren enkel vanaf deze site aanvaarden (de browser stuurt het wachtwoord anders ook mee). */
function zelfdeSite(request) {
  const herkomst = request.headers.get('Origin');
  if (herkomst) return herkomst === new URL(request.url).origin;
  return request.headers.get('Sec-Fetch-Site') === 'same-origin';
}

async function overlapt(db, { id, groep, datum, start, eind }) {
  const b = PLANNING.buffer;
  const { results } = await db.prepare(`SELECT id FROM boekingen WHERE status = 'bevestigd' AND datum = ? AND id <> ? AND groep <> ?
    AND start < ? AND eind > ? LIMIT 1`).bind(datum, id, groep, eind + b, start - b).all();
  return results.length > 0;
}

/** Mail naar de klant na verplaatsen of annuleren. Geeft de meldingscode terug. */
async function mailKlant(env, request, groep, soort, blokken, klant) {
  if (!klant?.email || !blokken.length || !mailIngesteld(env)) return '';
  const basis = new URL(request.url).origin;
  const naam = 'APEX Detailing';
  try {
    if (isCcDienst(klant.dienst)) {
      // Kennismaking van Collection Care: mail in hun stijl en aanspreekvorm, antwoorden gaan naar hun adres.
      const m = soort === 'verplaatst' ? ccMailVerplaatst(klant, blokken, ccAgenda(groep, klant, blokken, basis)) : ccMailGeannuleerd(klant, blokken);
      await stuurMail(env, {
        from: ccAfzender(), to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: COLLECTION_CARE.email,
        ...(soort === 'verplaatst' ? { attachments: [{ filename: 'kennismaking.ics', content: base64(klantIcs(groep, klant.dienst, klant.gemeente, blokken)) }] } : {}),
      });
    } else if (soort === 'verplaatst') {
      const m = mailVerplaatst(klant, blokken, { naam, basis, id: groep });
      await stuurMail(env, { to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: env.MAIL_TO,
        attachments: [{ filename: 'afspraak.ics', content: base64(klantIcs(groep, klant.dienst, klant.gemeente, blokken)) }] });
    } else {
      const m = mailGeannuleerd(klant, blokken, { naam, basis });
      await stuurMail(env, { to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: env.MAIL_TO });
    }
    return `${soort}-gemaild`;
  } catch (fout) {
    console.error('Mail naar klant niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
    return 'mail-mislukt';
  }
}

const klantVan = (db, groep) => db.prepare("SELECT dienst, gemeente, email FROM boekingen WHERE groep = ? AND soort <> 'blokkering' LIMIT 1").bind(groep).first();

async function verwerk(request, env) {
  const f = await request.formData();
  const actie = String(f.get('actie') || '');
  const groep = String(f.get('groep') || '');
  const db = env.DB;

  if (actie === 'onderdelen') {
    const aan = new Set(f.getAll('aan').map(String));
    await zetUitgeschakeld(db, ONDERDELEN.filter((o) => !aan.has(o.id)).map((o) => o.id));
    return terug(new URL('/beheer/?onderdelen', request.url), 'opgeslagen');
  }

  if (actie === 'blokkeer') {
    const datum = String(f.get('datum') || ''), van = Number(f.get('van')), tot = Number(f.get('tot'));
    if (!isGeldigeDatum(datum) || !(van >= 0 && tot <= 1440 && van < tot)) return terug(request.url, 'ongeldig');
    await db.prepare("INSERT INTO boekingen (groep, datum, start, eind, soort, boodschap, aangemaakt) VALUES (?, ?, ?, ?, 'blokkering', ?, ?)")
      .bind(crypto.randomUUID(), datum, van, tot, String(f.get('reden') || '').slice(0, 80), new Date().toISOString()).run();
    return terug(new URL(`/beheer/?week=${maandagVan(datum)}`, request.url), 'geblokkeerd');
  }

  if (!isBoekingId(groep)) return terug(request.url, 'ongeldig');
  const naarBoeking = new URL(`/beheer/?boeking=${groep}`, request.url);

  if (actie === 'annuleer') {
    const { results } = await db.prepare('SELECT soort, datum FROM boekingen WHERE groep = ? LIMIT 1').bind(groep).all();
    const blokken = f.get('mail') ? await blokkenVanGroep(db, groep) : [];
    await db.prepare("UPDATE boekingen SET status = 'geannuleerd' WHERE groep = ?").bind(groep).run();
    if (results[0]?.soort === 'blokkering') return terug(new URL(`/beheer/?week=${maandagVan(results[0].datum)}`, request.url), 'vrijgegeven');
    const gemaild = blokken.length ? await mailKlant(env, request, groep, 'geannuleerd', blokken, await klantVan(db, groep)) : '';
    return terug(naarBoeking, gemaild || 'geannuleerd');
  }
  if (actie === 'afgewerkt' || actie === 'heropen') {
    await db.prepare('UPDATE boekingen SET afgewerkt = ? WHERE groep = ?').bind(actie === 'afgewerkt' ? new Date().toISOString() : null, groep).run();
    return terug(naarBoeking, actie === 'afgewerkt' ? 'afgewerkt' : 'heropend');
  }
  if (actie === 'verplaats') {
    const id = Number(f.get('id')), datum = String(f.get('datum') || ''), start = Number(f.get('start'));
    const { results } = await db.prepare("SELECT start, eind FROM boekingen WHERE id = ? AND groep = ? AND status = 'bevestigd'").bind(id, groep).all();
    if (!results.length || !isGeldigeDatum(datum) || !Number.isInteger(start)) return terug(naarBoeking, 'ongeldig');
    const eind = start + (results[0].eind - results[0].start);
    if (start < 0 || eind > 1440) return terug(naarBoeking, 'ongeldig');
    if (!f.get('toch') && await overlapt(db, { id, groep, datum, start, eind })) return terug(naarBoeking, 'conflict');
    const soort = (await db.prepare('SELECT soort FROM boekingen WHERE id = ?').bind(id).first())?.soort;
    const nieuweSoort = soort === 'deel' ? 'deel' : eind > PLANNING.sluit ? 'buiten' : 'normaal';
    await db.prepare('UPDATE boekingen SET datum = ?, start = ?, eind = ?, soort = ? WHERE id = ?').bind(datum, start, eind, nieuweSoort, id).run();
    const gemaild = f.get('mail') ? await mailKlant(env, request, groep, 'verplaatst', await blokkenVanGroep(db, groep), await klantVan(db, groep)) : '';
    return terug(naarBoeking, gemaild || 'verplaatst');
  }
  return terug(request.url, 'ongeldig');
}

export async function onRequest({ request, env }) {
  if (!(await toegestaan(request, env))) return vraagLogin();
  if (!env.DB) return html('<p>De database (D1-binding "DB") is nog niet gekoppeld.</p>', 503);
  await zorgVoorSchema(env.DB);

  if (request.method === 'POST') {
    if (!zelfdeSite(request)) return new Response('Forbidden', { status: 403 });
    return verwerk(request, env);
  }

  const url = new URL(request.url);
  const m = url.searchParams.get('m') || '';
  if (url.searchParams.has('herkomst')) {
    const dagen = 90;
    const vanaf = plusDagen(vandaagInBelgie(), -dagen);
    await zorgVoorSchema(env.DB);
    const { results: boekingen } = await env.DB.prepare(`SELECT groep, MIN(herkomst) AS herkomst, MIN(bron) AS bron FROM boekingen
      WHERE soort <> 'blokkering' AND substr(aangemaakt, 1, 10) >= ? GROUP BY groep`).bind(vanaf).all();
    return html(herkomstPagina({ boekingen, kliks: await klikOverzicht(env.DB, vanaf), dagen }));
  }
  if (url.searchParams.has('onderdelen')) return html(onderdelenPagina({ uit: await uitgeschakeld(env.DB, { vers: true }), m }));
  const groep = url.searchParams.get('boeking');
  if (groep !== null) {
    if (!isBoekingId(groep)) return html(nietGevonden(), 404);
    const { results } = await env.DB.prepare('SELECT * FROM boekingen WHERE groep = ? ORDER BY datum, start').bind(groep).all();
    return results.length ? html(boekingPagina({ rijen: results, m, mailActief: mailIngesteld(env) })) : html(nietGevonden(), 404);
  }

  const vandaag = vandaagInBelgie();
  const gevraagd = url.searchParams.get('week') || '';
  const maandag = maandagVan(isGeldigeDatum(gevraagd) ? gevraagd : vandaag);
  const { results } = await env.DB
    .prepare("SELECT * FROM boekingen WHERE status = 'bevestigd' AND datum >= ? AND datum <= ? ORDER BY datum, start")
    .bind(maandag, plusDagen(maandag, 6)).all();
  return html(weekPagina({ maandag, vandaag, rijen: results, m, agendaActief: Boolean(env.AGENDA_SLEUTEL) }));
}
