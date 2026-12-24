/**
 * Kennismakingen van APEX Collection Care in de gedeelde agenda: formulier, planning en mails.
 * Gebruikt door functions/api/cc/*.js en /beheer/ (verplaatsen en annuleren), getest in tests/collection-care.test.mjs.
 * Aanspreekvorm in alles wat de klant ziet: "u" (zoals op apexcollectioncare.be).
 */
import { PLANNING, mogelijkheden, datumTekst, uur, blokTekst, isGeldigeDatum } from './planning.js';
import { COLLECTION_CARE as CC, CC_BEZOEK, CC_VIDEO, isCcDienst, ccDienstNaam } from './merken.js';
import { emailGeldig, telefoonGeldig, isSpam, schoneBron, HERKOMST } from './afspraak-logica.js';
import { esc, p, MAILKLEUR, mailOpmaak, mailKnop, vetteLijst, planLijst, planTekst, ccKlantItem, agendaPlaats, teamMail, nadruk } from './boekingen.js';
import { googleLink, outlookLink, icsLink } from './agenda-links.js';

export { isCcDienst, isSpam };

/** Planning voor kennismakingen: dezelfde agenda, maar pas vanaf 9 uur en nooit na 18 uur of opgesplitst. */
export const CC_PLANNING = { ...PLANNING, open: CC.open };

export const CC_SOORTEN = { thuis: 'cc-thuis', video: CC_VIDEO, telefoon: 'cc-telefoon' };
export const ccMinuten = (dienst) => CC.diensten[dienst]?.minuten || 0;

/** Starttijden op een dag waarop de kennismaking volledig past. */
export function ccOpties(datum, dienst, bezet) {
  return mogelijkheden(datum, ccMinuten(dienst), bezet, CC_PLANNING).filter((o) => o.past).map((o) => o.start);
}

export const AANTAL = { 1: '1 wagen', '2-5': '2 tot 5 wagens', '6-10': '6 tot 10 wagens', '10+': 'Meer dan 10 wagens' };
export const INTERESSE = {
  verzorging: 'Verzorging en rijklaar houden',
  onderhoud: 'Onderhoud en keuring opvolgen',
  restauratie: 'Restauratie via specialisten',
  papieren: 'Verzekering, inschrijving en LEZ',
  transport: 'Transport',
  dossier: 'Dossier per wagen',
  alles: 'Volledig beheer van de collectie',
};
/** Enkel gevraagd bij een kennismaking aan huis. */
export const STALLING = { thuis: 'Thuis, in een garage of schuur', extern: 'In een externe stalling', verspreid: 'Op verschillende plaatsen', buiten: 'Buiten of onder een carport' };
/** "Hoe kent u ons?": dezelfde sleutels als de planner van Detailing, zodat /beheer/?herkomst ze samen telt. */
export const CC_HERKOMST = ['google', 'google-maps', 'kaartje', 'via-iemand', 'sociale-media', 'anders'];

const MAX = { naam: 120, telefoon: 40, email: 160, gemeente: 160, wagens: 300, toegang: 200, boodschap: 2000 };
const tekst = (v, max, meerdereRegels = false) => {
  let t = typeof v === 'string' ? v.replace(/\r\n?/g, '\n') : '';
  if (!meerdereRegels) t = t.replace(/\n+/g, ' ');
  return t.trim().slice(0, max);
};

/** Link naar het videogesprek die het team bij het bevestigen plakt, of '' als het geen https-link is. */
export function leesVideolink(v) {
  try {
    const u = new URL(String(v || '').trim());
    return u.protocol === 'https:' && u.href.length <= 500 ? u.href : '';
  } catch { return ''; }
}

/** Leest de JSON van de afspraakpagina. Geeft { g, fouten }: g in de vorm van een boeking (kolommen van de tabel). */
export function leesCcAanvraag(invoer = {}) {
  const dienst = CC_SOORTEN[invoer.soort] || '';
  const aantal = Object.hasOwn(AANTAL, String(invoer.aantal)) ? String(invoer.aantal) : '';
  const interesse = (Array.isArray(invoer.interesse) ? invoer.interesse : []).filter((i) => Object.hasOwn(INTERESSE, i));
  const v = {
    naam: tekst(invoer.naam, MAX.naam),
    telefoon: tekst(invoer.telefoon, MAX.telefoon),
    email: tekst(invoer.email, MAX.email),
    gemeente: tekst(invoer.gemeente, MAX.gemeente),
    // Op afstand vragen we minder: de wagens en de plek komen in het gesprek aan bod.
    wagens: dienst === 'cc-thuis' ? tekst(invoer.wagens, MAX.wagens) : '',
    toegang: tekst(invoer.toegang, MAX.toegang),
    boodschap: tekst(invoer.boodschap, MAX.boodschap, true),
  };
  const fouten = [];
  if (!dienst) fouten.push('soort');
  if (!v.naam) fouten.push('naam');
  if (!telefoonGeldig(v.telefoon)) fouten.push('telefoon');
  if (!emailGeldig(v.email)) fouten.push('email');
  if (!v.gemeente) fouten.push('gemeente');
  if (!aantal && (!dienst || dienst === 'cc-thuis')) fouten.push('aantal');

  const boodschap = [
    interesse.length ? `Interesse: ${interesse.map((i) => INTERESSE[i]).join(', ')}` : '',
    v.boodschap,
  ].filter(Boolean).join('\n\n');
  const details = dienst === 'cc-thuis' ? [
    Object.hasOwn(STALLING, String(invoer.stalling)) ? `Waar staan de wagens: ${STALLING[invoer.stalling]}` : '',
    v.toegang ? `Toegang en parkeren: ${v.toegang}` : '',
  ].filter(Boolean).join('\n') : '';
  const g = {
    dienst, formaat: '', naam: v.naam, telefoon: v.telefoon, email: v.email, gemeente: v.gemeente,
    wagen: [AANTAL[aantal], v.wagens].filter(Boolean).join(' · '),
    water_stroom: '', boodschap, details,
    herkomst: CC_HERKOMST.includes(invoer.herkomst) ? invoer.herkomst : '',
    bron: schoneBron(`collection-care | ${schoneBron(invoer.bron)}`),
    _lokaas: typeof invoer.website === 'string' ? invoer.website : '',
  };
  return { g, fouten };
}

/**
 * Leest het formulier "Bezoek bij een klant" uit /beheer/. Geeft { g, blok, geldig }.
 * Het team mag elk moment kiezen, ook 's avonds en in het weekend.
 */
export function leesCcBezoek(invoer = {}) {
  const g = {
    dienst: CC_BEZOEK, formaat: '', email: '', wagen: '', water_stroom: '',
    naam: tekst(invoer.naam, MAX.naam), telefoon: tekst(invoer.telefoon, MAX.telefoon),
    gemeente: tekst(invoer.gemeente, MAX.gemeente), boodschap: tekst(invoer.boodschap, MAX.boodschap, true),
    personen: String(invoer.personen) === '1' ? 1 : 2,
  };
  const blok = { datum: String(invoer.datum || ''), start: Number(invoer.van), eind: Number(invoer.tot), soort: 'normaal' };
  const geldig = Boolean(g.naam && g.gemeente) && telefoonGeldig(g.telefoon) && isGeldigeDatum(blok.datum)
    && Number.isInteger(blok.start) && Number.isInteger(blok.eind) && blok.start >= 0 && blok.eind <= 1440 && blok.start < blok.eind;
  return { g, blok, geldig };
}

/** CORS: enkel de Collection Care-site (en haar previews, en lokaal een extra herkomst via CC_TEST_HERKOMST). */
export function toegelatenHerkomst(herkomst, env = {}) {
  if (!herkomst) return false;
  return CC.herkomsten.includes(herkomst) || CC.previewHerkomst.test(herkomst) || (Boolean(env.CC_TEST_HERKOMST) && herkomst === env.CC_TEST_HERKOMST);
}

export function corsKoppen(herkomst) {
  return {
    'Access-Control-Allow-Origin': herkomst,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

/** Afzender voor klantmails: naam van Collection Care, adres op het geverifieerde domein. */
export const ccAfzender = () => `${CC.afzenderNaam} <${CC.afzenderAdres}>`;

const eenRegel = (t) => String(t ?? '').replace(/[\r\n]+/g, ' ');

/** Mail naar het team (naar info@apexcollectioncare.be). */
export function ccMailNaarTeam(g, blokken, { basis = '', id = '' } = {}) {
  const b = blokken[0];
  const regels = [
    ['Soort', CC.diensten[g.dienst].naam],
    ['Naam', g.naam], ['Telefoon', g.telefoon], ['E-mail', g.email], ['Adres of gemeente', g.gemeente],
    ['Wagens', g.wagen], ['Hoe kent de klant ons', HERKOMST[g.herkomst] || ''], ['Eerste bezoek (bron | pagina)', g.bron],
  ].map(([k, v]) => `${k}: ${v || '-'}`).join('\n');
  return {
    onderwerp: eenRegel(`Te bevestigen, kennismaking Collection Care: ${datumTekst(b.datum)} ${uur(b.start)}, ${g.naam}, ${g.gemeente}`),
    ...teamMail({
      intro: 'Nieuwe kennismaking via apexcollectioncare.be. Het moment is al vrijgehouden, maar de afspraak is pas definitief als je ze bevestigt.',
      blokken, velden: [regels, g.details, `Boodschap: ${g.boodschap || '-'}`].filter(Boolean).join('\n'), basis, id, merkregel: CC.merkregel,
    }),
  };
}

/** Agendalinks voor de bevestigingspagina en de mail. `basis` = https://apexdetailing.be (daar staat het .ics-bestand). */
export function ccAgenda(id, g, blokken, basis) {
  const item = { ...ccKlantItem(g.dienst), plaats: g.dienst === 'cc-telefoon' ? '' : agendaPlaats(g) };
  return {
    ics: `${basis}${icsLink(id)}`,
    google: googleLink(blokken[0], item),
    outlook: outlookLink(blokken[0], item),
  };
}

const k = MAILKLEUR;
const opmaak = (titel, inhoud) => mailOpmaak({ naam: CC.naam, titel, inhoud, merkregel: CC.merkregel });
const knoppen = (a) => mailKnop(a.ics, 'Apple Agenda / Outlook', { primair: true }) + mailKnop(a.google, 'Google Agenda') + mailKnop(a.outlook, 'Outlook.com');
const groet = ['Met vriendelijke groeten,', CC.naam, `${CC.site.replace('https://', '')} · ${CC.email}`];

function watVerwachten(dienst) {
  if (dienst === CC_VIDEO) return 'Open op het afgesproken moment de videolink. We overlopen uw wagens, wat u uit handen wilt geven en hoe wij werken. Lukt de verbinding niet, dan bellen wij u op het nummer dat u opgaf. Daarna krijgt u een voorstel op maat.';
  return dienst === 'cc-telefoon'
    ? 'Wij bellen u op het afgesproken moment op het nummer dat u opgaf. We overlopen uw wagens, wat u uit handen wilt geven en hoe wij werken. Daarna krijgt u een voorstel op maat.'
    : 'Wij komen langs op het adres dat u opgaf. We bekijken samen uw wagens en de plek waar ze staan, en overlopen wat u uit handen wilt geven. Reken op ongeveer een uur. Daarna krijgt u een voorstel op maat.';
}

/** Link naar het videogesprek, voor in de tekst- en de HTML-mail. */
const videoTekst = (g) => (g.dienst === CC_VIDEO && g.videolink ? [`Uw videogesprek: ${g.videolink}`, ''] : []);
const videoHtml = (g) => (g.dienst === CC_VIDEO && g.videolink ? `<div style="margin:0 0 18px">${mailKnop(g.videolink, 'Open het videogesprek', { primair: true })}</div>` : '');

/** Eerste mail naar de klant: de aanvraag is binnen, maar wij moeten ze nog bevestigen. */
export function ccMailAanvraag(g, blokken) {
  const d = CC.diensten[g.dienst];
  const nogNiet = 'Uw afspraak is nog niet definitief. Wij kijken ze na en bevestigen ze binnen één werkdag. U krijgt dan een tweede e-mail. Tot dan houden wij dit moment voor u vrij.';
  const anders = 'Klopt er iets niet of wilt u een ander moment? Antwoord gewoon op deze mail.';
  const nietZelf = 'Hebt u deze aanvraag niet zelf gedaan? Laat het ons weten door op deze mail te antwoorden.';
  const tekst = [
    'Geachte,', '',
    `Bedankt voor uw interesse in ${CC.naam}. U koos dit moment voor uw ${d.kort}:`,
    planTekst(blokken), '',
    nogNiet, '',
    ...(g.dienst === 'cc-thuis' ? [`Waar: ${eenRegel(g.gemeente)}`, ''] : []),
    anders, '', nietZelf, '', ...groet, '',
  ].join('\n');
  const html = opmaak('Wij hebben uw aanvraag ontvangen',
    p('Geachte,')
    + p(`Bedankt voor uw interesse in ${esc(CC.naam)}. U koos dit moment voor uw ${esc(d.kort)}:`, 'margin-bottom:6px')
    + vetteLijst(planLijst(blokken))
    + nadruk(nogNiet)
    + (g.dienst === 'cc-thuis' ? p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`) : '')
    + p(esc(anders))
    + p(esc(nietZelf), `color:${k.zacht};font-size:14px`)
    + p(groet.map(esc).join('<br>'), 'margin:0'));
  return { onderwerp: `Uw aanvraag bij ${CC.naam}, nog te bevestigen: ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`, tekst, html };
}

/** Tweede mail naar de klant, zodra wij de aanvraag bevestigen. `aangepast`: een ander moment dan gevraagd. */
export function ccMailBevestigd(g, blokken, agenda, { aangepast = false } = {}) {
  const anderMoment = 'Let op: dit is een ander moment dan u had aangevraagd.';
  const d = CC.diensten[g.dienst];
  const gratis = 'De kennismaking is kosteloos en vrijblijvend.';
  const verplaatsen = 'Past het moment toch niet? Antwoord gewoon op deze mail, dan zoeken we samen een ander moment.';
  const nietZelf = 'Hebt u deze afspraak niet zelf gemaakt? Laat het ons weten door op deze mail te antwoorden.';
  const tekst = [
    'Geachte,', '',
    `Uw ${d.kort} met ${CC.naam} is bevestigd.`,
    planTekst(blokken), '',
    ...(aangepast ? [anderMoment, ''] : []),
    ...(g.dienst === 'cc-thuis' ? [`Waar: ${eenRegel(g.gemeente)}`, ''] : []),
    ...videoTekst(g),
    watVerwachten(g.dienst), gratis, '',
    'Zet de afspraak in uw agenda:',
    `- Apple Agenda, Outlook of andere agenda: ${agenda.ics}`,
    `- Google Agenda: ${agenda.google}`, '',
    verplaatsen, '', nietZelf, '', ...groet, '',
  ].join('\n');
  const html = opmaak('Uw kennismaking is bevestigd',
    p('Geachte,')
    + p(`Uw ${esc(d.kort)} met ${esc(CC.naam)} is bevestigd.`, 'margin-bottom:6px')
    + vetteLijst(planLijst(blokken))
    + (aangepast ? nadruk(anderMoment) : '')
    + (g.dienst === 'cc-thuis' ? p(`<strong>Waar:</strong> ${esc(eenRegel(g.gemeente))}`) : '')
    + videoHtml(g)
    + `<p style="margin:0 0 10px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:15px;font-weight:700;color:${k.tekst}">Zet de afspraak in uw agenda</p><div style="margin:0 0 18px">${knoppen(agenda)}</div>`
    + `<hr style="border:0;border-top:1px solid ${k.lijn};margin:4px 0 18px">`
    + p(esc(watVerwachten(g.dienst)))
    + p(esc(gratis), `color:${k.zacht}`)
    + p(esc(verplaatsen))
    + p(esc(nietZelf), `color:${k.zacht};font-size:14px`)
    + p(groet.map(esc).join('<br>'), 'margin:0'));
  return { onderwerp: `Bevestigd: uw kennismaking met ${CC.naam} op ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`, tekst, html };
}

/** Mail als het team de kennismaking verplaatst in /beheer/. */
export function ccMailVerplaatst(g, blokken, agenda) {
  const d = CC.diensten[g.dienst];
  const nietGoed = 'Past dit nieuwe moment niet? Antwoord op deze mail, dan zoeken we samen iets anders.';
  const uitleg = 'Stond de afspraak al in uw agenda? Zet ze er opnieuw in met de knoppen hieronder en verwijder het oude moment.';
  const tekst = [
    'Geachte,', '', `Uw ${d.kort} met ${CC.naam} is verplaatst. Het nieuwe moment:`, planTekst(blokken), '', ...videoTekst(g),
    uitleg, `- Apple Agenda, Outlook of andere agenda: ${agenda.ics}`, `- Google Agenda: ${agenda.google}`, '',
    nietGoed, '', ...groet, '',
  ].join('\n');
  const html = opmaak('Uw kennismaking is verplaatst',
    p('Geachte,')
    + p(`Uw ${esc(d.kort)} met ${esc(CC.naam)} is verplaatst. Het nieuwe moment:`, 'margin-bottom:6px')
    + vetteLijst(planLijst(blokken))
    + videoHtml(g)
    + p(esc(uitleg), `color:${k.zacht}`) + `<div style="margin:0 0 18px">${knoppen(agenda)}</div>`
    + p(esc(nietGoed))
    + p(groet.map(esc).join('<br>'), 'margin:0'));
  return { onderwerp: `Uw kennismaking met ${CC.naam} is verplaatst: ${datumTekst(blokken[0].datum)} om ${uur(blokken[0].start)}`, tekst, html };
}

/** Mail als het team de kennismaking annuleert, of een aanvraag weigert (`aanvraag`), in /beheer/. */
export function ccMailGeannuleerd(g, blokken, { aanvraag = false } = {}) {
  const d = CC.diensten[g.dienst];
  const nieuw = `${CC.site}/afspraak/`;
  const intro = aanvraag
    ? `Bedankt voor uw aanvraag voor een ${d.kort}. Op dit moment lukt het ons helaas niet:`
    : `Uw ${d.kort} met ${CC.naam} is geannuleerd:`;
  const tekst = [
    'Geachte,', '', intro, planTekst(blokken), '',
    ...(aanvraag ? [] : ['Stond ze in uw agenda, dan mag u ze daar verwijderen.', '']),
    `Wilt u een nieuw moment kiezen? Dat kan hier: ${nieuw}`, '',
    'Vragen? Antwoord gewoon op deze mail.', '', ...groet, '',
  ].join('\n');
  const html = opmaak(aanvraag ? 'Wij kunnen uw aanvraag niet bevestigen' : 'Uw kennismaking is geannuleerd',
    p('Geachte,')
    + p(esc(intro), 'margin-bottom:6px')
    + vetteLijst(planLijst(blokken), `text-decoration:line-through;color:${k.zacht}`)
    + (aanvraag ? '' : p('Stond ze in uw agenda, dan mag u ze daar verwijderen.', `color:${k.zacht}`))
    + p('Wilt u een nieuw moment kiezen?', 'margin-bottom:10px') + `<div style="margin:0 0 18px">${mailKnop(nieuw, 'Plan een nieuwe kennismaking', { primair: true })}</div>`
    + p('Vragen? Antwoord gewoon op deze mail.')
    + p(groet.map(esc).join('<br>'), 'margin:0'));
  return { onderwerp: `Uw ${aanvraag ? 'aanvraag bij' : 'kennismaking met'} ${CC.naam} op ${datumTekst(blokken[0].datum)} ${aanvraag ? 'kunnen wij niet bevestigen' : 'is geannuleerd'}`, tekst, html };
}

export { ccDienstNaam, blokTekst };
