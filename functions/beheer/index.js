/**
 * /beheer/: planning per week, aanvragen bevestigen of weigeren, details per boeking, verplaatsen,
 * annuleren, afgewerkt markeren, bezoeken bij klanten van Collection Care inplannen en momenten blokkeren. Beveiligd met een wachtwoord: secret BEHEER_WACHTWOORD in Cloudflare
 * (gebruikersnaam: apex). Opbouw van de HTML: src/lib/beheer.js, stijl: public/beheer/beheer.css.
 */
import { BEZET, zorgVoorSchema, bezetteBlokken, komendeBoekingen, agendaPlaats, blokkenVanGroep, bevestigBoeking, slaBoekingOp, openAanvragen, mailBevestigd, mailVerplaatst, mailGeannuleerd, klantIcs } from '../../src/lib/boekingen.js';
import { stuurMail, mailIngesteld, base64 } from '../../src/lib/mail.js';
import { vandaagInBelgie, isGeldigeDatum, plusDagen, PLANNING } from '../../src/lib/planning.js';
import { isBoekingId } from '../../src/lib/agenda-links.js';
import { weekPagina, boekingPagina, nietGevonden, maandagVan, onderdelenPagina, herkomstPagina, tijdenPagina } from '../../src/lib/beheer.js';
import { klikOverzicht } from '../../src/lib/kliks.js';
import { ONDERDELEN, uitgeschakeld, zetUitgeschakeld } from '../../src/lib/onderdelen.js';
import { ververs } from '../../src/lib/gemeten-tijden.js';
import { geheimGelijk } from '../../src/lib/veilig.js';
import { isCcDienst, ccMailBevestigd, ccMailVerplaatst, ccMailGeannuleerd, ccAgenda, ccAfzender, leesCcBezoek, leesVideolink } from '../../src/lib/collection-care.js';
import { volleMomenten, isVrij } from '../../src/lib/bezetting.js';
import { COLLECTION_CARE, CC_VIDEO } from '../../src/lib/merken.js';
import { site } from '../../src/config.ts';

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

/** Is er op het nieuwe moment nog iemand vrij voor deze afspraak (en een bus, bij detailing)? Een blokkering neemt iedereen in. */
async function isNogVrij(db, groep, r, blok) {
  const { results } = await db.prepare(`SELECT datum, start, eind, soort, dienst, personen FROM boekingen WHERE ${BEZET} AND datum = ? AND groep <> ?`).bind(blok.datum, groep).all();
  return isVrij(blok, volleMomenten(results, r.soort === 'blokkering' ? { personen: PLANNING.mensen } : r));
}

/** Mail naar de klant. `soort`: 'bevestigd', 'verplaatst', 'geannuleerd' of 'geweigerd'. Geeft de meldingscode terug. */
async function mailKlant(env, request, groep, soort, blokken, klant) {
  if (!klant?.email || !blokken.length || !mailIngesteld(env)) return '';
  const basis = new URL(request.url).origin;
  const naam = 'APEX Detailing';
  const metAgenda = soort === 'bevestigd' || soort === 'verplaatst';
  try {
    if (isCcDienst(klant.dienst)) {
      // Kennismaking van Collection Care: mail in hun stijl en aanspreekvorm, antwoorden gaan naar hun adres.
      const agenda = ccAgenda(groep, klant, blokken, basis);
      const m = soort === 'bevestigd' ? ccMailBevestigd(klant, blokken, agenda, { aangepast: Boolean(klant.aangepast) })
        : soort === 'verplaatst' ? ccMailVerplaatst(klant, blokken, agenda)
          : ccMailGeannuleerd(klant, blokken, { aanvraag: soort === 'geweigerd' });
      await stuurMail(env, {
        from: ccAfzender(), to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: COLLECTION_CARE.email,
        ...(metAgenda ? { attachments: [{ filename: 'kennismaking.ics', content: base64(klantIcs(groep, klant.dienst, agendaPlaats(klant), blokken)) }] } : {}),
      });
    } else if (metAgenda) {
      const m = soort === 'bevestigd'
        ? mailBevestigd(klant, blokken, { naam, telefoon: site.telefoon.weergave, basis, id: groep, aangepast: Boolean(klant.aangepast) })
        : mailVerplaatst(klant, blokken, { naam, basis, id: groep });
      await stuurMail(env, { to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: env.MAIL_TO,
        attachments: [{ filename: 'afspraak.ics', content: base64(klantIcs(groep, klant.dienst, klant.gemeente, blokken)) }] });
    } else {
      const m = mailGeannuleerd(klant, blokken, { naam, basis, aanvraag: soort === 'geweigerd' });
      await stuurMail(env, { to: [klant.email], subject: m.onderwerp, text: m.tekst, html: m.html, reply_to: env.MAIL_TO });
    }
    return `${soort}-gemaild`;
  } catch (fout) {
    console.error('Mail naar klant niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
    return 'mail-mislukt';
  }
}

const klantVan = (db, groep) => db.prepare("SELECT dienst, gemeente, email, vanaf, aangepast, videolink FROM boekingen WHERE groep = ? AND soort <> 'blokkering' LIMIT 1").bind(groep).first();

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

  if (actie === 'bezoek') {
    const invoer = Object.fromEntries(f);
    const { g, blok, geldig } = leesCcBezoek(invoer);
    // Bij een fout het formulier opnieuw tonen met alles wat al ingevuld was.
    const opnieuw = (m, status) => toonWeek(env, isGeldigeDatum(blok.datum) ? blok.datum : '', { m, bezoek: invoer, status });
    if (!geldig) return opnieuw('bezoek-ongeldig', 400);
    if (!f.get('toch') && !isVrij(blok, await bezetteBlokken(db, blok.datum, blok.datum, g))) return opnieuw('bezoek-conflict', 409);
    await slaBoekingOp(db, g, [blok], { status: 'bevestigd' });
    return terug(new URL(`/beheer/?week=${maandagVan(blok.datum)}`, request.url), 'bezoek-gepland');
  }

  if (!isBoekingId(groep)) return terug(request.url, 'ongeldig');
  const naarBoeking = new URL(`/beheer/?boeking=${groep}`, request.url);

  if (actie === 'bevestig') {
    if ((await klantVan(db, groep))?.dienst === CC_VIDEO) {
      const link = leesVideolink(f.get('videolink'));
      if (!link) return terug(naarBoeking, 'videolink-nodig');
      await db.prepare("UPDATE boekingen SET videolink = ? WHERE groep = ? AND status = 'aangevraagd'").bind(link, groep).run();
    }
    // Eerst de status, dan de mail: dubbel klikken stuurt zo nooit twee bevestigingen.
    if (!(await bevestigBoeking(db, groep))) return terug(naarBoeking, 'niet-meer-open');
    const gemaild = await mailKlant(env, request, groep, 'bevestigd', await blokkenVanGroep(db, groep), await klantVan(db, groep));
    return terug(naarBoeking, gemaild || 'bevestigd');
  }
  if (actie === 'annuleer') {
    const { results } = await db.prepare('SELECT soort, datum, status FROM boekingen WHERE groep = ? LIMIT 1').bind(groep).all();
    const soort = results[0]?.status === 'aangevraagd' ? 'geweigerd' : 'geannuleerd';
    const blokken = f.get('mail') ? await blokkenVanGroep(db, groep, { ookAanvraag: true }) : [];
    await db.prepare("UPDATE boekingen SET status = 'geannuleerd' WHERE groep = ?").bind(groep).run();
    if (results[0]?.soort === 'blokkering') return terug(new URL(`/beheer/?week=${maandagVan(results[0].datum)}`, request.url), 'vrijgegeven');
    const gemaild = blokken.length ? await mailKlant(env, request, groep, soort, blokken, await klantVan(db, groep)) : '';
    return terug(naarBoeking, gemaild || soort);
  }
  if (actie === 'afgewerkt' || actie === 'heropen') {
    await db.prepare('UPDATE boekingen SET afgewerkt = ? WHERE groep = ?').bind(actie === 'afgewerkt' ? new Date().toISOString() : null, groep).run();
    return terug(naarBoeking, actie === 'afgewerkt' ? 'afgewerkt' : 'heropend');
  }
  if (actie === 'verplaats') {
    const id = Number(f.get('id')), datum = String(f.get('datum') || ''), start = Number(f.get('start'));
    const { results } = await db.prepare(`SELECT start, eind, status, dienst, soort, personen FROM boekingen WHERE id = ? AND groep = ? AND ${BEZET}`).bind(id, groep).all();
    if (!results.length || !isGeldigeDatum(datum) || !Number.isInteger(start)) return terug(naarBoeking, 'ongeldig');
    const eind = start + (results[0].eind - results[0].start);
    if (start < 0 || eind > 1440) return terug(naarBoeking, 'ongeldig');
    if (!f.get('toch') && !(await isNogVrij(db, groep, results[0], { datum, start, eind }))) return terug(naarBoeking, 'conflict');
    const soort = (await db.prepare('SELECT soort FROM boekingen WHERE id = ?').bind(id).first())?.soort;
    const nieuweSoort = soort === 'deel' ? 'deel' : eind > PLANNING.sluit && !isCcDienst(results[0].dienst) ? 'buiten' : 'normaal';
    await db.prepare('UPDATE boekingen SET datum = ?, start = ?, eind = ?, soort = ? WHERE id = ?').bind(datum, start, eind, nieuweSoort, id).run();
    if (results[0].status === 'aangevraagd') {
      // Nog geen mail: de klant krijgt het nieuwe moment in de bevestiging, met de melding dat het anders is dan gevraagd.
      await db.prepare("UPDATE boekingen SET aangepast = '1' WHERE groep = ?").bind(groep).run();
      return terug(naarBoeking, 'aanvraag-verplaatst');
    }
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
      WHERE soort <> 'blokkering' AND dienst <> 'cc-bezoek' AND substr(aangemaakt, 1, 10) >= ? GROUP BY groep`).bind(vanaf).all();
    return html(herkomstPagina({ boekingen, kliks: await klikOverzicht(env.DB, vanaf), dagen }));
  }
  if (url.searchParams.has('tijden')) return html(tijdenPagina(env.WORKSHOP_TIJDEN_SLEUTEL ? await ververs(env) : null));
  if (url.searchParams.has('onderdelen')) return html(onderdelenPagina({ uit: await uitgeschakeld(env.DB, { vers: true }), m }));
  const groep = url.searchParams.get('boeking');
  if (groep !== null) {
    if (!isBoekingId(groep)) return html(nietGevonden(), 404);
    const { results } = await env.DB.prepare('SELECT * FROM boekingen WHERE groep = ? ORDER BY datum, start').bind(groep).all();
    if (!results.length) return html(nietGevonden(), 404);
    const { results: rond } = await env.DB.prepare(`SELECT * FROM boekingen WHERE ${BEZET} AND groep <> ? AND datum >= ? AND datum <= ? ORDER BY datum, start`)
      .bind(groep, results[0].datum, results.at(-1).datum).all();
    return html(boekingPagina({ rijen: results, rond, m, mailActief: mailIngesteld(env) }));
  }

  return toonWeek(env, url.searchParams.get('week') || '', { m });
}

/** Weekoverzicht. `bezoek`: ingevulde velden van een bezoek dat nog niet opgeslagen kon worden. */
async function toonWeek(env, gevraagd, { m = '', bezoek, status = 200 } = {}) {
  const vandaag = vandaagInBelgie();
  const maandag = maandagVan(isGeldigeDatum(gevraagd) ? gevraagd : vandaag);
  const { results } = await env.DB
    .prepare(`SELECT * FROM boekingen WHERE ${BEZET} AND datum >= ? AND datum <= ? ORDER BY datum, start`)
    .bind(maandag, plusDagen(maandag, 6)).all();
  const open = await openAanvragen(env.DB);
  const rond = open.length ? await komendeBoekingen(env.DB, open.map((r) => r.datum).sort()[0]) : [];
  return html(weekPagina({ maandag, vandaag, rijen: results, open, rond, m, agendaActief: Boolean(env.AGENDA_SLEUTEL), bezoek }), status);
}
