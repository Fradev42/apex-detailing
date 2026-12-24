/**
 * Opslag van boekingen in Cloudflare D1 (binding "DB") en het opbouwen van mails en agenda-items.
 * Gedeeld door functions/api/boeken.js, functions/api/beschikbaarheid.js, functions/api/agenda.js en functions/beheer/.
 */
import { PLANNING, plusDagen, blokTekst, startTekst, uur, datumTekst } from './planning.js';
import { naarUtc, klantItem, klantBlok, googleLink, outlookLink, icsLink } from './agenda-links.js';

export { naarUtc };
import { DIENSTEN, VELDEN, HERKOMST } from './afspraak-logica.js';
import { diensten } from '../data/diensten.ts';
import { site, prijzen, contactKanaal } from '../config.ts';
import { volleMomenten, isVrij } from './bezetting.js';
import { COLLECTION_CARE, CC_VIDEO, isCcDienst, ccDienstNaam } from './merken.js';

/**
 * Status van een boeking: 'aangevraagd' (de klant koos een moment, wij moeten nog bevestigen), 'bevestigd'
 * (definitief, ook alle blokkeringen) of 'geannuleerd' (ook geweigerde aanvragen).
 * Een aanvraag houdt het moment al bezet, zodat niemand anders het intussen kiest.
 */
export const BEZET = "status IN ('aangevraagd', 'bevestigd')";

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
  for (const sql of ['ALTER TABLE boekingen ADD COLUMN afgewerkt TEXT', 'ALTER TABLE boekingen ADD COLUMN herkomst TEXT', 'ALTER TABLE boekingen ADD COLUMN bron TEXT',
    'ALTER TABLE boekingen ADD COLUMN details TEXT', 'ALTER TABLE boekingen ADD COLUMN aangepast TEXT', 'ALTER TABLE boekingen ADD COLUMN vanaf REAL',
    'ALTER TABLE boekingen ADD COLUMN personen INTEGER', 'ALTER TABLE boekingen ADD COLUMN videolink TEXT']) {
    try { await db.prepare(sql).run(); } catch { /* bestaat al */ }
  }
  schemaKlaar = true;
}

/**
 * Momenten tussen twee datums waarop er geen plaats meer is voor `nieuw` ({ dienst, personen }), rekening houdend
 * met alle boekingen, aanvragen en blokkeringen. Zonder `nieuw`: elk moment waarop er al iets staat.
 */
export async function bezetteBlokken(db, van, tot, nieuw = { personen: PLANNING.mensen }) {
  await zorgVoorSchema(db);
  const { results } = await db
    .prepare(`SELECT datum, start, eind, soort, dienst, personen FROM boekingen WHERE ${BEZET} AND datum >= ? AND datum <= ?`)
    .bind(van, tot)
    .all();
  return volleMomenten(results, nieuw);
}

const vanafPrijs = (dienst) => diensten.find((d) => d.slug === dienst)?.vanaf ?? null;

/** Bewaart een aanvraag van een klant (of, met status 'bevestigd', een afspraak die het team zelf inplant), met de vanaf-prijs van dat moment (een latere prijswijziging geldt niet voor hem). Ze is pas definitief na bevestigBoeking (in /beheer/). */
export async function slaBoekingOp(db, gegevens, blokken, { status = 'aangevraagd' } = {}) {
  await zorgVoorSchema(db);
  const groep = crypto.randomUUID();
  const nu = new Date().toISOString();
  // Bewaartermijn (privacyverklaring): afspraken ouder dan 12 maanden wissen.
  await db.prepare('DELETE FROM boekingen WHERE datum < ?').bind(plusDagen(nu.slice(0, 10), -366)).run();
  const sql = `INSERT INTO boekingen (groep, datum, start, eind, soort, dienst, formaat, naam, telefoon, email, gemeente, wagen, water_stroom, boodschap, aangemaakt, herkomst, bron, details, vanaf, personen, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  await db.batch(blokken.map((b) => db.prepare(sql).bind(
    groep, b.datum, b.start, b.eind, b.soort, gegevens.dienst, gegevens.formaat, gegevens.naam, gegevens.telefoon,
    gegevens.email, gegevens.gemeente, gegevens.wagen, gegevens.water_stroom, gegevens.boodschap, nu, gegevens.herkomst || '', gegevens.bron || '', gegevens.details || '', vanafPrijs(gegevens.dienst), gegevens.personen || 1, status,
  )));
  return groep;
}

/** Controle na het opslaan: was het moment al vol door eerdere boekingen (bv. twee klanten boeken tegelijk)? */
export async function heeftOverlap(db, groep) {
  const { results: eigen } = await db.prepare('SELECT id, datum, start, eind, dienst, personen FROM boekingen WHERE groep = ? ORDER BY datum, id').bind(groep).all();
  if (!eigen.length) return false;
  const { results: eerder } = await db.prepare(`SELECT datum, start, eind, soort, dienst, personen FROM boekingen
    WHERE ${BEZET} AND groep <> ? AND id < ? AND datum >= ? AND datum <= ?`)
    .bind(groep, Math.min(...eigen.map((r) => r.id)), eigen[0].datum, eigen.at(-1).datum).all();
  const vol = volleMomenten(eerder, eigen[0]);
  return eigen.some((blok) => !isVrij(blok, vol));
}

/** Maakt een aanvraag definitief. Geeft false als dat al gebeurd was (of als ze intussen geannuleerd is). */
export async function bevestigBoeking(db, groep) {
  const { meta } = await db.prepare("UPDATE boekingen SET status = 'bevestigd' WHERE groep = ? AND status = 'aangevraagd'").bind(groep).run();
  return meta.changes > 0;
}

/** Alle aanvragen die nog op onze bevestiging wachten, oudste aanvraag eerst. */
export async function openAanvragen(db) {
  await zorgVoorSchema(db);
  const { results } = await db.prepare("SELECT * FROM boekingen WHERE status = 'aangevraagd' ORDER BY aangemaakt, datum, start").all();
  return results;
}

export async function verwijderGroep(db, groep) {
  await db.prepare('DELETE FROM boekingen WHERE groep = ?').bind(groep).run();
}

export async function komendeBoekingen(db, vanaf) {
  await zorgVoorSchema(db);
  const { results } = await db
    .prepare(`SELECT * FROM boekingen WHERE ${BEZET} AND datum >= ? ORDER BY datum, start`)
    .bind(vanaf)
    .all();
  return results;
}

export const dienstNaam = (slug) => (isCcDienst(slug) ? ccDienstNaam(slug) : DIENSTEN[slug] || slug);

const SOORT = { normaal: '', buiten: ' (deels na 18 uur, dubbel uurtarief voor die uren)', deel: ' (deel van een opgesplitste beurt)' };
const euroTekst = (n) => `€ ${Number.isInteger(n) ? n : n.toFixed(2).replace('.', ',')}`;

/** Planning als lijst. `tekst`: blokTekst (van … tot …, voor het team) of startTekst (enkel het startuur, voor klanten). */
export function planTekst(blokken, tekst = blokTekst) {
  return blokken.map((b) => `- ${tekst(b)}${SOORT[b.soort] ?? ''}`).join('\n');
}

const eenRegel = (t) => String(t ?? '').replace(/[\r\n]+/g, ' ');

/** Tekst en HTML van een mail naar het team, met een knop naar de aanvraag in /beheer/. */
export function teamMail({ intro, blokken, velden, basis, id, merkregel }) {
  const link = basis && id ? `${basis}/beheer/?boeking=${id}` : '';
  return {
    tekst: `${intro}\n${link ? `\nBevestigen of weigeren: ${link}\n` : ''}\nPlanning:\n${planTekst(blokken)}\n\n${velden}\n`,
    html: mailOpmaak({
      titel: 'Nieuwe aanvraag: nog te bevestigen',
      merkregel,
      inhoud: p(esc(intro)) + vetteLijst(planLijst(blokken))
        + (link ? `<div style="margin:0 0 18px">${mailKnop(link, 'Bevestigen of weigeren', { primair: true })}</div>` : '')
        + p(esc(velden).replace(/\n/g, '<br>'), 'margin:0'),
    }),
  };
}

/** Mail naar het team. */
export function mailNaarTeam(g, blokken, { basis = '', id = '' } = {}) {
  const velden = Object.entries(VELDEN)
    .filter(([v]) => !['datum', 'dagdeel'].includes(v))
    .map(([v, label]) => `${label}: ${(v === 'dienst' ? dienstNaam(g[v]) : v === 'herkomst' ? HERKOMST[g[v]] : g[v]) || '-'}`)
    .join('\n');
  return {
    onderwerp: eenRegel(`Te bevestigen: ${dienstNaam(g.dienst)}, ${datumTekst(blokken[0].datum)} ${uur(blokken[0].start)}, ${g.gemeente}`),
    ...teamMail({ intro: 'Nieuwe aanvraag via de website. Het moment is al vrijgehouden, maar de afspraak is pas definitief als je ze bevestigt.', blokken, velden: [velden, g.details].filter(Boolean).join('\n'), basis, id }),
  };
}

/**
 * Mails naar de klant: eerst mailAanvraag, na onze bevestiging mailBevestigd.
 * Geen vrije tekst van de bezoeker, behalve het adres dat hij zelf opgaf. De mail heeft reply_to = MAIL_TO,
 * dus "antwoord op deze mail" komt bij het team terecht.
 */
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Huisstijl voor de HTML-mail (zelfde kleuren als de site, alles inline voor mailprogramma's). */
export const MAILKLEUR = { achtergrond: '#f6f5f1', kaart: '#ffffff', tekst: '#141a17', zacht: '#46504a', accent: '#1f3a2e', lijn: '#dcdad2' };
export const LETTER = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Alinea in de HTML-mail. */
export const p = (inhoud, extra = '') => `<p style="margin:0 0 14px;${LETTER};font-size:15px;line-height:1.55;color:${MAILKLEUR.tekst};${extra}">${inhoud}</p>`;
export const planLijst = (blokken, tekst = blokTekst) => blokken.map((b) => `<li style="margin:0 0 4px">${esc(tekst(b))}${esc(SOORT[b.soort] ?? '')}</li>`).join('');
export const vetteLijst = (items, extra = '') => `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;font-weight:700;color:${MAILKLEUR.tekst};${extra}">${items}</ul>`;

/** Opvallend kadertje voor wat de klant zeker moet lezen. */
export const nadruk = (tekst) => `<p style="margin:0 0 18px;padding:12px 16px;background:#f3f8f5;border-left:4px solid ${MAILKLEUR.accent};${LETTER};font-size:15px;line-height:1.55;font-weight:600;color:${MAILKLEUR.tekst}">${esc(tekst)}</p>`;

/** Omkadering van elke mail: logo, witte kaart, huisstijl. */
export function mailOpmaak({ titel, inhoud, merkregel = 'DETAILING' }) {
  const k = MAILKLEUR;
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(titel)}</title></head>`
    + `<body style="margin:0;padding:0;background:${k.achtergrond}">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${k.achtergrond}"><tr><td align="center" style="padding:24px 12px">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">`
    + `<tr><td style="padding:0 4px 16px;${LETTER};font-size:20px;font-weight:800;letter-spacing:.5px;color:${k.accent}">APEX <span style="font-size:11px;font-weight:600;letter-spacing:3px;color:${k.zacht}">${esc(merkregel)}</span></td></tr>`
    + `<tr><td style="background:${k.kaart};border:1px solid ${k.lijn};border-top:4px solid ${k.accent};border-radius:12px;padding:28px 24px">`
    + `<h1 style="margin:0 0 16px;${LETTER};font-size:22px;line-height:1.3;color:${k.tekst}">${esc(titel)}</h1>`
    + inhoud
    + `</td></tr></table></td></tr></table></body></html>`;
}

/** Agendaknoppen: .ics (Apple, Outlook), Google en Outlook.com per deel. */
export function agendaKnoppen(ics, blokken, items) {
  const deel = (i) => (blokken.length > 1 ? ` (deel ${i + 1})` : '');
  return [
    mailKnop(ics, 'Apple Agenda / Outlook', { primair: true }),
    ...blokken.map((b, i) => mailKnop(googleLink(b, items[i]), `Google Agenda${deel(i)}`)),
    ...blokken.map((b, i) => mailKnop(outlookLink(b, items[i]), `Outlook.com${deel(i)}`)),
  ].join('');
}

/** Knop die ook in Outlook en Gmail als knop verschijnt (tabel met achtergrondkleur). */
export function mailKnop(href, label, { primair = false } = {}) {
  const k = MAILKLEUR;
  const vlak = primair ? k.accent : k.kaart;
  const kleur = primair ? '#ffffff' : k.accent;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0"><tr>`
    + `<td style="background:${vlak};border:2px solid ${k.accent};border-radius:999px">`
    + `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:11px 20px;${LETTER};font-size:15px;font-weight:700;line-height:1;color:${kleur};text-decoration:none;border-radius:999px">${esc(label)}</a>`
    + `</td></tr></table>`;
}

/** Prijs en verplaatsing, dezelfde regels in de mail bij de aanvraag en bij de bevestiging. */
function prijsTekst(g, blokken) {
  const vanaf = g.vanaf ?? vanafPrijs(g.dienst);
  return [
    ...(vanaf ? [`Prijs: vanaf ${euroTekst(vanaf)} (incl. btw, middelgrote personenwagen). Zien we ter plaatse iets dat meer werk vraagt, dan zeggen we het je voor we beginnen. Zonder jouw akkoord komt er niets bij.`] : []),
    ...(blokken.some((b) => b.soort === 'buiten') ? ['Voor de uren na 18 uur rekenen we het dubbele uurtarief.'] : []),
    `Verplaatsing: gratis binnen ${prijzen.gratisKm} km over de weg van ${site.vertrekpunt}, daarbuiten ${euroTekst(prijzen.perKmDaarna)} per km, heen en terug. Dat zeggen we je vooraf.`,
  ];
}

/** Eerste mail naar de klant: de aanvraag is binnen, maar wij moeten ze nog bevestigen. Bewust zonder agendaknoppen. */
export function mailAanvraag(g, blokken, { naam }) {
  const dienst = dienstNaam(g.dienst);
  const nogNiet = 'Je afspraak is nog niet definitief. We kijken ze na en bevestigen ze binnen één werkdag. Je krijgt dan een tweede mail. Tot dan houden we dit moment voor je vrij.';
  const prijsRegels = prijsTekst(g, blokken);
  const anders = `Klopt er iets niet of wil je een ander moment? Antwoord op deze mail${contactKanaal ? ` of ${contactKanaal}` : ''}.`;
  const nietZelf = 'Heb je deze aanvraag niet zelf gedaan? Antwoord dan op deze mail.';
  const tekst = [
    'Goedendag,', '',
    `Bedankt voor je aanvraag voor ${dienst.toLowerCase()}. Je koos dit moment:`,
    planTekst(blokken, startTekst), '',
    nogNiet, '',
    `Waar: ${eenRegel(g.gemeente)}`,
    ...prijsRegels, '',
    anders, '', nietZelf, '', 'Tot binnenkort!', naam, '',
  ].join('\n');
  const html = mailOpmaak({
    titel: 'We hebben je aanvraag ontvangen',
    inhoud: p('Goedendag,')
      + p(`Bedankt voor je aanvraag voor ${esc(dienst.toLowerCase())}. Je koos dit moment:`, 'margin-bottom:6px')
      + vetteLijst(planLijst(blokken, startTekst))
      + nadruk(nogNiet)
      + p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`)
      + prijsRegels.map((r) => p(esc(r), `color:${MAILKLEUR.zacht}`)).join('')
      + p(esc(anders))
      + p(esc(nietZelf), `color:${MAILKLEUR.zacht};font-size:14px`)
      + p(`Tot binnenkort!<br>${esc(naam)}`, 'margin:0'),
  });
  return { onderwerp: `Je aanvraag bij ${naam}, nog te bevestigen: ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`, tekst, html };
}

/**
 * Tweede mail naar de klant, zodra wij de aanvraag bevestigen: platte tekst en HTML met agendaknoppen.
 * `aangepast`: wij kozen een ander moment dan de klant had aangevraagd.
 */
export function mailBevestigd(g, blokken, { naam, telefoon = '', basis = '', id = '', aangepast = false }) {
  const dienst = dienstNaam(g.dienst);
  const deel = (i) => (blokken.length > 1 ? ` (deel ${i + 1})` : '');
  const items = blokken.map((b, i) => ({ ...klantItem(dienst, b, i, blokken.length), plaats: g.gemeente }));
  const metAgenda = Boolean(basis && id);
  const ics = metAgenda ? `${basis}${icsLink(id)}` : '';

  const prijsRegels = prijsTekst(g, blokken);
  const nodig = [
    'de sleutel, bij het begin en op het einde even iemand aanwezig',
    'een plek waar we rond de wagen kunnen werken',
  ];
  const verplaatsen = `Past het toch niet? Antwoord op deze mail${contactKanaal ? ` of ${contactKanaal}` : ''}, dan zoeken we samen een ander moment.`;
  const bellen = telefoon && !site.telefoon.weergave ? `Vragen? Bel ons op ${telefoon}.` : '';
  const anderMoment = 'Let op: dit is een ander moment dan je had aangevraagd.';
  const nietZelf = 'Heb je deze afspraak niet zelf gemaakt? Antwoord dan op deze mail.';

  const tekst = [
    'Goedendag,',
    '',
    `Goed nieuws: je afspraak voor ${dienst.toLowerCase()} is bevestigd.`,
    planTekst(blokken, startTekst),
    '',
    ...(aangepast ? [anderMoment, ''] : []),
    ...prijsRegels,
    `Waar: ${eenRegel(g.gemeente)}`,
    '',
    'Wat we nodig hebben:',
    ...nodig.map((n) => `- ${n}`),
    '',
    ...(metAgenda ? [
      'Zet je afspraak in je agenda:',
      `- Apple Agenda, Outlook of andere agenda: ${ics}`,
      ...blokken.map((b, i) => `- Google Agenda${deel(i)}: ${googleLink(klantBlok(b), items[i])}`),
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
  const knoppen = metAgenda ? agendaKnoppen(ics, blokken.map(klantBlok), items) : '';
  const planHtml = planLijst(blokken, startTekst);

  const html = mailOpmaak({
    titel: 'Je afspraak is bevestigd',
    inhoud: p('Goedendag,')
      + p(`Goed nieuws: je afspraak voor ${esc(dienst.toLowerCase())} is bevestigd.`, 'margin-bottom:6px')
      + `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;font-weight:700;color:${k.tekst}">${planHtml}</ul>`
      + (aangepast ? nadruk(anderMoment) : '')
      + (metAgenda ? `<p style="margin:0 0 10px;${LETTER};font-size:15px;font-weight:700;color:${k.tekst}">Zet je afspraak in je agenda</p><div style="margin:0 0 18px">${knoppen}</div>` : '')
      + `<hr style="border:0;border-top:1px solid ${k.lijn};margin:4px 0 18px">`
      + prijsRegels.map((r) => p(esc(r), `color:${k.zacht}`)).join('')
      + p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`)
      + p('<strong>Wat we nodig hebben:</strong>', 'margin-bottom:6px')
      + `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;color:${k.tekst}">${nodig.map((n) => `<li style="margin:0 0 4px">${esc(n)}</li>`).join('')}</ul>`
      + p(esc(verplaatsen))
      + (bellen ? p(esc(bellen)) : '')
      + p(esc(nietZelf), `color:${k.zacht};font-size:14px`)
      + p(`Tot dan!<br>${esc(naam)}`, 'margin:0'),
  });

  return {
    onderwerp: `Bevestigd: je afspraak bij ${naam} op ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`,
    tekst,
    html,
  };
}

const contactZin = (begin) => `${begin}${contactKanaal ? ` of ${contactKanaal}` : ''}`;

/** Mail naar de klant als we de afspraak verplaatsen (in /beheer/). Blokken: de nieuwe planning. */
export function mailVerplaatst(g, blokken, { naam, basis = '', id = '' }) {
  const dienst = dienstNaam(g.dienst);
  const items = blokken.map((b, i) => ({ ...klantItem(dienst, b, i, blokken.length), plaats: g.gemeente }));
  const metAgenda = Boolean(basis && id);
  const ics = metAgenda ? `${basis}${icsLink(id)}` : '';
  const deel = (i) => (blokken.length > 1 ? ` (deel ${i + 1})` : '');
  const nietGoed = contactZin('Past dit nieuwe moment niet? Antwoord op deze mail') + ', dan zoeken we samen iets anders.';
  const agendaUitleg = 'Stond de afspraak al in je agenda? Zet ze er opnieuw in met de knoppen hieronder en verwijder het oude moment. In Apple Agenda en Outlook wordt het bestaande item meestal vanzelf bijgewerkt.';
  const tekst = [
    'Goedendag,',
    '',
    `Je afspraak voor ${dienst.toLowerCase()} is verplaatst. Het nieuwe moment:`,
    planTekst(blokken, startTekst),
    '',
    `Waar: ${eenRegel(g.gemeente)}`,
    '',
    ...(metAgenda ? [
      agendaUitleg,
      `- Apple Agenda, Outlook of andere agenda: ${ics}`,
      ...blokken.map((b, i) => `- Google Agenda${deel(i)}: ${googleLink(klantBlok(b), items[i])}`),
      '',
    ] : []),
    nietGoed,
    '',
    'Tot dan!',
    naam,
    '',
  ].join('\n');
  const k = MAILKLEUR;
  const html = mailOpmaak({
    titel: 'Je afspraak is verplaatst',
    inhoud: p('Goedendag,')
      + p(`Je afspraak voor ${esc(dienst.toLowerCase())} is verplaatst. Het nieuwe moment:`, 'margin-bottom:6px')
      + vetteLijst(planLijst(blokken, startTekst))
      + p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`)
      + (metAgenda ? p(esc(agendaUitleg), `color:${k.zacht}`) + `<div style="margin:0 0 18px">${agendaKnoppen(ics, blokken.map(klantBlok), items)}</div>` : '')
      + p(esc(nietGoed))
      + p(`Tot dan!<br>${esc(naam)}`, 'margin:0'),
  });
  return { onderwerp: `Je afspraak bij ${naam} is verplaatst: ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`, tekst, html };
}

/**
 * Mail naar de klant als we de afspraak annuleren (in /beheer/). Blokken: de geannuleerde planning.
 * `aanvraag`: de afspraak was nog niet bevestigd, we kunnen ze niet aannemen.
 */
export function mailGeannuleerd(g, blokken, { naam, basis = '', aanvraag = false }) {
  const dienst = dienstNaam(g.dienst);
  const nieuw = basis ? `${basis}/afspraak/` : '';
  const intro = aanvraag
    ? `Bedankt voor je aanvraag voor ${dienst.toLowerCase()}. Op dit moment lukt het ons helaas niet:`
    : `Je afspraak voor ${dienst.toLowerCase()} is geannuleerd:`;
  const vraag = contactZin('Vragen? Antwoord op deze mail') + '.';
  const tekst = [
    'Goedendag,',
    '',
    intro,
    planTekst(blokken, startTekst),
    ...(aanvraag ? [] : ['', 'Stond ze in je agenda, dan mag je ze daar verwijderen.']),
    ...(nieuw ? ['', `Wil je een nieuw moment kiezen? Dat kan hier: ${nieuw}`] : []),
    '',
    vraag,
    '',
    'Groeten,',
    naam,
    '',
  ].join('\n');
  const k = MAILKLEUR;
  const html = mailOpmaak({
    titel: aanvraag ? 'We kunnen je aanvraag niet bevestigen' : 'Je afspraak is geannuleerd',
    inhoud: p('Goedendag,')
      + p(esc(intro), 'margin-bottom:6px')
      + vetteLijst(planLijst(blokken, startTekst), 'text-decoration:line-through;color:' + k.zacht)
      + (aanvraag ? '' : p('Stond ze in je agenda, dan mag je ze daar verwijderen.', `color:${k.zacht}`))
      + (nieuw ? p('Wil je een nieuw moment kiezen?', 'margin-bottom:10px') + `<div style="margin:0 0 18px">${mailKnop(nieuw, 'Plan een nieuwe afspraak', { primair: true })}</div>` : '')
      + p(esc(vraag))
      + p(`Groeten,<br>${esc(naam)}`, 'margin:0'),
  });
  return { onderwerp: `Je ${aanvraag ? 'aanvraag' : 'afspraak'} bij ${naam} op ${datumTekst(blokken[0].datum)} ${aanvraag ? 'kunnen we niet bevestigen' : 'is geannuleerd'}`, tekst, html };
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
      ...(it.voorlopig ? ['STATUS:TENTATIVE'] : []),
      'END:VEVENT',
    );
  }
  regels.push('END:VCALENDAR');
  return regels.join('\r\n') + '\r\n';
}

/** Plaats in de agenda van de klant: de gemeente of het adres, en bij een videogesprek de link. */
export const agendaPlaats = (r) => (r.dienst === CC_VIDEO ? r.videolink : r.gemeente) || '';

/** Agenda-items voor de klant (dienst en moment, geen persoonsgegevens). */
export function klantIcs(id, dienst, plaats, blokken) {
  const cc = isCcDienst(dienst);
  return maakIcs(blokken.map((b, i) => ({
    uid: `${id}-${i}@apex-detailing`, datum: b.datum, start: b.start, eind: cc ? b.eind : klantBlok(b).eind,
    ...(cc ? ccKlantItem(dienst) : klantItem(dienstNaam(dienst), b, i, blokken.length)), plaats: plaats || '',
  })), cc ? COLLECTION_CARE.naam : undefined);
}

/** Agenda-item voor een klant van Collection Care (aanspreekvorm "u"). */
export function ccKlantItem(dienst) {
  const d = COLLECTION_CARE.diensten[dienst];
  return {
    titel: `${COLLECTION_CARE.naam}: ${d.kort}`,
    omschrijving: dienst === CC_VIDEO
      ? `${d.naam} met ${COLLECTION_CARE.naam}. Open de videolink op het afgesproken moment.`
      : dienst === 'cc-telefoon'
      ? `${d.naam} met ${COLLECTION_CARE.naam}. Wij bellen u op het afgesproken moment.`
      : `${d.naam} met ${COLLECTION_CARE.naam}. Wij komen langs op het opgegeven adres.`,
  };
}

/** Blokken van één boeking. Voor het agenda-bestand van de klant enkel als ze bevestigd is. */
export async function blokkenVanGroep(db, groep, { ookAanvraag = false } = {}) {
  const { results } = await db
    .prepare(`SELECT datum, start, eind, soort, dienst, gemeente, videolink FROM boekingen WHERE groep = ? AND ${ookAanvraag ? BEZET : "status = 'bevestigd'"} ORDER BY datum, start`)
    .bind(groep)
    .all();
  return results;
}

export { plusDagen };
