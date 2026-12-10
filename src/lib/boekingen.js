/**
 * Opslag van boekingen in Cloudflare D1 (binding "DB") en het opbouwen van mails en agenda-items.
 * Gedeeld door functions/api/boeken.js, functions/api/beschikbaarheid.js, functions/api/agenda.js en functions/beheer/.
 */
import { plusDagen, blokTekst, uur, datumTekst } from './planning.js';
import { naarUtc, klantItem, googleLink, outlookLink, icsLink } from './agenda-links.js';

export { naarUtc };
import { DIENSTEN, VELDEN, HERKOMST } from './afspraak-logica.js';
import { diensten } from '../data/diensten.ts';
import { site, prijzen, contactKanaal } from '../config.ts';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS boekingen (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    groep TEXT NOT NULL,
    datum TEXT NOT NULL,
    start INTEGER NOT NULL,
    eind INTEGER NOT NULL,
    soort TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'bevestigd',
    dienst TEXT, formaat TEXT, naam TEXT, telefoon TEXT, email TEXT, gemeente TEXT,
    wagen TEXT, water_stroom TEXT, boodschap TEXT,
    aangemaakt TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS boekingen_datum ON boekingen (datum)',
  'CREATE INDEX IF NOT EXISTS boekingen_groep ON boekingen (groep)',
];

let schemaKlaar = false;
/** Maakt de tabel aan bij het eerste gebruik; zo hoeft niemand iets in te stellen in de database. */
export async function zorgVoorSchema(db) {
  if (schemaKlaar) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  // Latere kolommen: toevoegen als ze nog niet bestaan.
  for (const sql of ['ALTER TABLE boekingen ADD COLUMN afgewerkt TEXT', 'ALTER TABLE boekingen ADD COLUMN herkomst TEXT', 'ALTER TABLE boekingen ADD COLUMN bron TEXT']) {
    try { await db.prepare(sql).run(); } catch { /* bestaat al */ }
  }
  schemaKlaar = true;
}

/** Bezette blokken (boekingen én blokkeringen) tussen twee datums. */
export async function bezetteBlokken(db, van, tot) {
  await zorgVoorSchema(db);
  const { results } = await db
    .prepare("SELECT datum, start, eind FROM boekingen WHERE status = 'bevestigd' AND datum >= ? AND datum <= ?")
    .bind(van, tot)
    .all();
  return results;
}

export async function slaBoekingOp(db, gegevens, blokken) {
  await zorgVoorSchema(db);
  const groep = crypto.randomUUID();
  const nu = new Date().toISOString();
  // Bewaartermijn (privacyverklaring): afspraken ouder dan 12 maanden wissen.
  await db.prepare('DELETE FROM boekingen WHERE datum < ?').bind(plusDagen(nu.slice(0, 10), -366)).run();
  const sql = `INSERT INTO boekingen (groep, datum, start, eind, soort, dienst, formaat, naam, telefoon, email, gemeente, wagen, water_stroom, boodschap, aangemaakt, herkomst, bron)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  await db.batch(blokken.map((b) => db.prepare(sql).bind(
    groep, b.datum, b.start, b.eind, b.soort, gegevens.dienst, gegevens.formaat, gegevens.naam, gegevens.telefoon,
    gegevens.email, gegevens.gemeente, gegevens.wagen, gegevens.water_stroom, gegevens.boodschap, nu, gegevens.herkomst || '', gegevens.bron || '',
  )));
  return groep;
}

/** Controle na het opslaan: overlapt deze groep met een andere (bv. twee mensen boeken tegelijk)? */
export async function heeftOverlap(db, groep, buffer) {
  const { results } = await db.prepare(`
    SELECT 1 FROM boekingen a JOIN boekingen b ON a.datum = b.datum
    WHERE a.groep = ? AND b.groep <> ? AND b.status = 'bevestigd'
      AND b.id < (SELECT MIN(id) FROM boekingen WHERE groep = ?)
      AND a.start < b.eind + ? AND b.start < a.eind + ?
    LIMIT 1`).bind(groep, groep, groep, buffer, buffer).all();
  return results.length > 0;
}

export async function verwijderGroep(db, groep) {
  await db.prepare('DELETE FROM boekingen WHERE groep = ?').bind(groep).run();
}

export async function komendeBoekingen(db, vanaf) {
  await zorgVoorSchema(db);
  const { results } = await db
    .prepare("SELECT * FROM boekingen WHERE status = 'bevestigd' AND datum >= ? ORDER BY datum, start")
    .bind(vanaf)
    .all();
  return results;
}

export const dienstNaam = (slug) => DIENSTEN[slug] || slug;

const SOORT = { normaal: '', buiten: ' (deels na 18 uur, dubbel uurtarief voor die uren)', deel: ' (deel van een opgesplitste beurt)' };
const euroTekst = (n) => `€ ${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`;

export function planTekst(blokken) {
  return blokken.map((b) => `- ${blokTekst(b)}${SOORT[b.soort] ?? ''}`).join('\n');
}

const eenRegel = (t) => String(t ?? '').replace(/[\r\n]+/g, ' ');

/** Mail naar het team. */
export function mailNaarTeam(g, blokken) {
  const velden = Object.entries(VELDEN)
    .filter(([v]) => !['datum', 'dagdeel'].includes(v))
    .map(([v, label]) => `${label}: ${(v === 'dienst' ? dienstNaam(g[v]) : v === 'herkomst' ? HERKOMST[g[v]] : g[v]) || '-'}`)
    .join('\n');
  return {
    onderwerp: eenRegel(`Nieuwe boeking: ${dienstNaam(g.dienst)}, ${datumTekst(blokken[0].datum)} ${uur(blokken[0].start)}, ${g.gemeente}`),
    tekst: `Nieuwe boeking via de website. Ze staat al in de planning.\n\nPlanning:\n${planTekst(blokken)}\n\n${velden}\n`,
  };
}

/**
 * Bevestiging voor de klant: dienst, moment, vanaf-prijs, plaats en wat we nodig hebben.
 * Geen vrije tekst van de bezoeker, behalve het adres dat hij zelf opgaf. De mail heeft reply_to = MAIL_TO,
 * dus "antwoord op deze mail" komt bij het team terecht.
 */
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Huisstijl voor de HTML-mail (zelfde kleuren als de site, alles inline voor mailprogramma's). */
const MAILKLEUR = { achtergrond: '#f6f5f1', kaart: '#ffffff', tekst: '#141a17', zacht: '#46504a', accent: '#1f3a2e', lijn: '#dcdad2' };
const LETTER = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Knop die ook in Outlook en Gmail als knop verschijnt (tabel met achtergrondkleur). */
function mailKnop(href, label, { primair = false } = {}) {
  const k = MAILKLEUR;
  const vlak = primair ? k.accent : k.kaart;
  const kleur = primair ? '#ffffff' : k.accent;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0"><tr>`
    + `<td style="background:${vlak};border:2px solid ${k.accent};border-radius:999px">`
    + `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:11px 20px;${LETTER};font-size:15px;font-weight:700;line-height:1;color:${kleur};text-decoration:none;border-radius:999px">${esc(label)}</a>`
    + `</td></tr></table>`;
}

/** Bevestiging naar de klant: platte tekst en HTML met agendaknoppen. */
export function mailNaarKlant(g, blokken, { naam, telefoon = '', basis = '', id = '' }) {
  const vanaf = diensten.find((d) => d.slug === g.dienst)?.vanaf;
  const dienst = dienstNaam(g.dienst);
  const deel = (i) => (blokken.length > 1 ? ` (deel ${i + 1})` : '');
  const items = blokken.map((b, i) => ({ ...klantItem(dienst, b, i, blokken.length), plaats: g.gemeente }));
  const metAgenda = Boolean(basis && id);
  const ics = metAgenda ? `${basis}${icsLink(id)}` : '';

  const prijsRegels = [
    ...(vanaf ? [`Prijs: vanaf ${euroTekst(vanaf)} (incl. btw, middelgrote personenwagen). Zien we ter plaatse iets dat meer werk vraagt, dan zeggen we het je voor we beginnen. Zonder jouw akkoord komt er niets bij.`] : []),
    ...(blokken.some((b) => b.soort === 'buiten') ? ['Voor de uren na 18 uur rekenen we het dubbele uurtarief.'] : []),
    `Verplaatsing: gratis binnen ${prijzen.gratisKm} km van ${site.vertrekpunt}, daarbuiten ${euroTekst(prijzen.perKmDaarna)} per km. Dat zeggen we je vooraf.`,
  ];
  const nodig = [
    'de sleutel, bij het begin en op het einde even iemand aanwezig',
    'een plek waar we rond de wagen kunnen werken',
    'liefst een buitenkraan en een stopcontact in de buurt',
  ];
  const verplaatsen = `Past het toch niet? Antwoord op deze mail${contactKanaal ? ` of ${contactKanaal}` : ''}, dan zoeken we samen een ander moment.`;
  const bellen = telefoon && !site.telefoon.weergave ? `Vragen? Bel ons op ${telefoon}.` : '';
  const nietZelf = 'Heb je deze afspraak niet zelf gemaakt? Antwoord dan op deze mail.';

  const tekst = [
    'Goedendag,',
    '',
    `Je afspraak voor ${dienst.toLowerCase()} is ingepland:`,
    planTekst(blokken),
    '',
    ...prijsRegels,
    `Waar: ${eenRegel(g.gemeente)}`,
    '',
    'Wat we nodig hebben:',
    ...nodig.map((n) => `- ${n}`),
    '',
    ...(metAgenda ? [
      'Zet je afspraak in je agenda:',
      `- Apple Agenda, Outlook of andere agenda: ${ics}`,
      ...blokken.map((b, i) => `- Google Agenda${deel(i)}: ${googleLink(b, items[i])}`),
      '',
    ] : []),
    verplaatsen,
    ...(bellen ? ['', bellen] : []),
    '',
    nietZelf,
    '',
    'Tot dan!',
    naam,
    '',
  ].join('\n');

  const k = MAILKLEUR;
  const p = (inhoud, extra = '') => `<p style="margin:0 0 14px;${LETTER};font-size:15px;line-height:1.55;color:${k.tekst};${extra}">${inhoud}</p>`;
  const knoppen = metAgenda ? [
    mailKnop(ics, 'Apple Agenda / Outlook', { primair: true }),
    ...blokken.map((b, i) => mailKnop(googleLink(b, items[i]), `Google Agenda${deel(i)}`)),
    ...blokken.map((b, i) => mailKnop(outlookLink(b, items[i]), `Outlook.com${deel(i)}`)),
  ].join('') : '';
  const planHtml = blokken.map((b) => `<li style="margin:0 0 4px">${esc(blokTekst(b))}${esc(SOORT[b.soort] ?? '')}</li>`).join('');

  const html = `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(`Je afspraak bij ${naam}`)}</title></head>`
    + `<body style="margin:0;padding:0;background:${k.achtergrond}">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${k.achtergrond}"><tr><td align="center" style="padding:24px 12px">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">`
    + `<tr><td style="padding:0 4px 16px;${LETTER};font-size:20px;font-weight:800;letter-spacing:.5px;color:${k.accent}">APEX <span style="font-size:11px;font-weight:600;letter-spacing:3px;color:${k.zacht}">DETAILING</span></td></tr>`
    + `<tr><td style="background:${k.kaart};border:1px solid ${k.lijn};border-top:4px solid ${k.accent};border-radius:12px;padding:28px 24px">`
    + `<h1 style="margin:0 0 16px;${LETTER};font-size:22px;line-height:1.3;color:${k.tekst}">Je afspraak staat ingepland</h1>`
    + p('Goedendag,')
    + p(`Je afspraak voor ${esc(dienst.toLowerCase())} is ingepland:`, 'margin-bottom:6px')
    + `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;font-weight:700;color:${k.tekst}">${planHtml}</ul>`
    + (metAgenda ? `<p style="margin:0 0 10px;${LETTER};font-size:15px;font-weight:700;color:${k.tekst}">Zet je afspraak in je agenda</p><div style="margin:0 0 18px">${knoppen}</div>` : '')
    + `<hr style="border:0;border-top:1px solid ${k.lijn};margin:4px 0 18px">`
    + prijsRegels.map((r) => p(esc(r), `color:${k.zacht}`)).join('')
    + p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`)
    + p('<strong>Wat we nodig hebben:</strong>', 'margin-bottom:6px')
    + `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;color:${k.tekst}">${nodig.map((n) => `<li style="margin:0 0 4px">${esc(n)}</li>`).join('')}</ul>`
    + p(esc(verplaatsen))
    + (bellen ? p(esc(bellen)) : '')
    + p(esc(nietZelf), `color:${k.zacht};font-size:14px`)
    + p(`Tot dan!<br>${esc(naam)}`, 'margin:0')
    + `</td></tr></table></td></tr></table></body></html>`;

  return {
    onderwerp: `Je afspraak bij ${naam}: ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`,
    tekst,
    html,
  };
}

const icsTijd = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsTekst = (t) => String(t ?? '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');

/** Agenda-bestand (.ics) met één item per blok. */
export function maakIcs(items, naam = 'APEX Detailing') {
  const nu = icsTijd(new Date());
  const regels = ['BEGIN:VCALENDAR', 'VERSION:2.0', `PRODID:-//${naam}//Planning//NL`, 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${icsTekst(naam)}`];
  for (const it of items) {
    regels.push(
      'BEGIN:VEVENT',
      `UID:${it.uid}`,
      `DTSTAMP:${nu}`,
      `DTSTART:${icsTijd(naarUtc(it.datum, it.start))}`,
      `DTEND:${icsTijd(naarUtc(it.datum, it.eind))}`,
      `SUMMARY:${icsTekst(it.titel)}`,
      ...(it.plaats ? [`LOCATION:${icsTekst(it.plaats)}`] : []),
      ...(it.omschrijving ? [`DESCRIPTION:${icsTekst(it.omschrijving)}`] : []),
      'END:VEVENT',
    );
  }
  regels.push('END:VCALENDAR');
  return regels.join('\r\n') + '\r\n';
}

/** Agenda-items voor de klant (dienst en moment, geen persoonsgegevens). */
export function klantIcs(id, dienst, gemeente, blokken) {
  return maakIcs(blokken.map((b, i) => ({
    uid: `${id}-${i}@apex-detailing`, datum: b.datum, start: b.start, eind: b.eind,
    ...klantItem(dienstNaam(dienst), b, i, blokken.length), plaats: gemeente || '',
  })));
}

/** Bevestigde blokken van één boeking, voor het agenda-bestand van de klant. */
export async function blokkenVanGroep(db, groep) {
  const { results } = await db
    .prepare("SELECT datum, start, eind, soort, dienst, gemeente FROM boekingen WHERE groep = ? AND status = 'bevestigd' ORDER BY datum, start")
    .bind(groep)
    .all();
  return results;
}

export { plusDagen };
