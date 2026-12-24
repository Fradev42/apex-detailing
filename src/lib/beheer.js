/**
 * Opbouw van de beheerpagina (/beheer/): weekoverzicht, details per boeking en formulieren.
 * Puur HTML als tekst, zodat functions/beheer/index.js het kan serveren en tests het kunnen controleren.
 * Stijl: public/beheer/beheer.css (zelfde kleuren, Manrope en vormen als de website).
 */
import { uur, datumTekst, weekdag, plusDagen, duurVan, DUUR, PLANNING } from './planning.js';
import { berekenTijden, taakTekst, MINIMUM } from './gemeten-tijden.js';
import { dienstNaam } from './boekingen.js';
import { ONDERDELEN } from './onderdelen.js';
import { HERKOMST } from './afspraak-logica.js';
import { SOORTEN } from './kliks.js';
import { tegelijkMet } from './bezetting.js';
import { COLLECTION_CARE, CC_BEZOEK, CC_VIDEO, isCcDienst } from './merken.js';
import { detailParen } from './extra-velden.js';

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const FORMAAT = { personenwagen: 'Personenwagen of break', suv: 'SUV of grote wagen', bestelwagen: 'Bestelwagen' };
export const WATER = { beide: 'Water en stroom', 'enkel-stroom': 'Enkel stroom', geen: 'Geen water of stroom', 'weet-niet': 'Weet het niet' };

export const MELDINGEN = {
  bevestigd: 'De afspraak is bevestigd. Er vertrok geen mail; laat het de klant zelf weten.',
  'bevestigd-gemaild': 'De afspraak is bevestigd en de klant kreeg een mail met de bevestiging.',
  'niet-meer-open': 'Deze aanvraag was al bevestigd of geannuleerd. Er is niets gewijzigd.',
  'videolink-nodig': 'Nog niet bevestigd. Plak eerst een geldige videolink (https://…): de klant krijgt die in de mail.',
  geweigerd: 'De aanvraag is geweigerd en het moment is weer vrij. Laat het de klant zelf weten.',
  'geweigerd-gemaild': 'De aanvraag is geweigerd, het moment is weer vrij en de klant kreeg een mail.',
  'aanvraag-verplaatst': 'Verplaatst, maar nog niet bevestigd. De klant krijgt het nieuwe moment te zien in de mail zodra je bevestigt.',
  geannuleerd: 'De boeking is geannuleerd. Laat het de klant zelf weten.',
  'geannuleerd-gemaild': 'De boeking is geannuleerd en de klant kreeg een mail.',
  'verplaatst-gemaild': 'Verplaatst. De klant kreeg een mail met het nieuwe moment.',
  'mail-mislukt': 'Opgeslagen, maar de mail naar de klant is niet vertrokken. Laat het de klant zelf weten.',
  afgewerkt: 'Gemarkeerd als afgewerkt.',
  heropend: 'Weer op "gepland" gezet.',
  verplaatst: 'Verplaatst. Laat het de klant zelf weten.',
  geblokkeerd: 'Het moment is geblokkeerd. Klanten kunnen het niet meer kiezen.',
  'bezoek-gepland': 'Het bezoek is ingepland en staat in de agenda van beide websites.',
  'bezoek-conflict': 'Niet ingepland: op dat moment is er niet genoeg volk vrij, een half uur voor de verplaatsing meegerekend. Kies een ander moment, of vink "toch inplannen" aan.',
  'bezoek-ongeldig': 'Niet ingepland. Vul de klant, het adres en een geldig telefoonnummer in, en controleer de datum en de uren.',
  vrijgegeven: 'Het moment is weer vrij.',
  conflict: 'Op dat moment is er niemand (of geen bus) meer vrij. Vink "toch verplaatsen" aan als dat de bedoeling is.',
  ongeldig: 'Controleer de datum en de uren.',
  opgeslagen: 'Opgeslagen. De website is meteen aangepast.',
};

/** Maandag van de week van een datum. */
export const maandagVan = (datum) => plusDagen(datum, 1 - weekdag(datum));

const KORT = ['', 'ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const korteDatum = (d) => `${KORT[weekdag(d)]} ${Number(d.slice(8))}/${Number(d.slice(5, 7))}`;
const duurTekst = (m) => `${Math.floor(m / 60)}u${m % 60 ? String(m % 60).padStart(2, '0') : ''}`;

/** Tijden samenvoegen die elkaar overlappen, zodat geen minuut dubbel telt. */
function zonderDubbel(rijen) {
  const uit = [];
  for (const r of [...rijen].sort((a, b) => a.datum.localeCompare(b.datum) || a.start - b.start)) {
    const vorige = uit.at(-1);
    if (vorige?.datum === r.datum && r.start <= vorige.eind) vorige.eind = Math.max(vorige.eind, r.eind);
    else uit.push({ datum: r.datum, start: r.start, eind: r.eind });
  }
  return uit;
}

/** Verdeelt de blokken van één dag over banen naast elkaar: groep van overlappende blokken → { baan, banen }. */
export function verdeelBanen(items) {
  const uit = new Map();
  let groep = [], einden = [], tot = -1;
  const sluit = () => groep.forEach((r) => { uit.get(r).banen = einden.length; });
  for (const r of [...items].sort((a, b) => a.start - b.start)) {
    if (r.start >= tot) { sluit(); groep = []; einden = []; }
    let baan = einden.findIndex((e) => e <= r.start);
    if (baan < 0) baan = einden.length;
    einden[baan] = r.eind;
    tot = Math.max(tot, r.eind);
    groep.push(r);
    uit.set(r, { baan, banen: 1 });
  }
  sluit();
  return uit;
}

/** Weekcijfers: aantal beurten, geplande uren, uren na 18 u, bezetting van de werkuren. */
export function weekCijfers(rijen, maandag, p = PLANNING) {
  const werk = rijen.filter((r) => r.soort !== 'blokkering');
  const beurten = new Set(werk.map((r) => r.groep)).size;
  const minuten = werk.reduce((s, r) => s + (r.eind - r.start), 0);
  // Collection Care kent geen dubbel uurtarief na 18 uur.
  const na18 = werk.filter((r) => !isCcDienst(r.dienst)).reduce((s, r) => s + Math.max(0, r.eind - Math.max(r.start, p.sluit)), 0);
  const werkdagen = [0, 1, 2, 3, 4].map((i) => plusDagen(maandag, i)).filter((d) => !p.gesloten.includes(d));
  const capaciteit = werkdagen.length * (p.sluit - p.open);
  // Lopen er twee afspraken tegelijk, dan telt dat uur één keer.
  const bezet = zonderDubbel(rijen)
    .filter((r) => werkdagen.includes(r.datum))
    .reduce((s, r) => s + Math.max(0, Math.min(r.eind, p.sluit) - Math.max(r.start, p.open)), 0);
  return { beurten, minuten, na18, bezetting: capaciteit ? Math.min(100, Math.round((bezet / capaciteit) * 100)) : 0 };
}

function kop(titel) {
  return `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(titel)} | APEX Detailing beheer</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/beheer/beheer.css"><script src="/beheer/beheer.js" defer></script></head><body>
<header class="balk"><div class="balk__in">
  <a class="merk" href="/beheer/"><img src="/logo/icoon.svg" alt="" width="36" height="36"><span><b>APEX</b> <small>BEHEER</small></span></a>
  <nav><a href="/beheer/"${['Onderdelen', 'Herkomst', 'Tijden'].includes(titel) ? '' : ' aria-current="page"'}>Planning</a><a href="/beheer/?herkomst"${titel === 'Herkomst' ? ' aria-current="page"' : ''}>Herkomst</a><a href="/beheer/?tijden"${titel === 'Tijden' ? ' aria-current="page"' : ''}>Tijden</a><a href="/beheer/?onderdelen"${titel === 'Onderdelen' ? ' aria-current="page"' : ''}>Onderdelen</a><a href="/" target="_blank" rel="noopener">Website</a></nav>
</div></header><main class="inhoud">`;
}
const voet = '</main></body></html>';
const LEEG = '<span class="zacht">niet ingevuld</span>';

const FOUTEN = ['conflict', 'ongeldig', 'mail-mislukt', 'bezoek-conflict', 'bezoek-ongeldig', 'videolink-nodig'];
const melding = (m) => (MELDINGEN[m] ? `<p class="melding${FOUTEN.includes(m) ? ' melding--fout' : ''}" role="status">${esc(MELDINGEN[m])}</p>` : '');

const SOORTLABEL = { buiten: 'na 18 u', deel: 'deel', blokkering: 'geblokkeerd' };

function blokKaart(r, { compact = false } = {}) {
  const klasse = `blok blok--${r.soort}${isCcDienst(r.dienst) ? ' blok--cc' : ''}${r.afgewerkt ? ' blok--klaar' : ''}${r.status === 'aangevraagd' ? ' blok--open' : ''}`;
  if (r.soort === 'blokkering') {
    return `<a class="${klasse}" href="/beheer/?boeking=${esc(r.groep)}"><b>${uur(r.start)}–${uur(r.eind)}</b><span>Geblokkeerd${r.boodschap ? `: ${esc(r.boodschap)}` : ''}</span></a>`;
  }
  const extra = [r.status === 'aangevraagd' && 'te bevestigen', SOORTLABEL[r.soort], r.afgewerkt && 'afgewerkt'].filter(Boolean);
  return `<a class="${klasse}" href="/beheer/?boeking=${esc(r.groep)}">
    <b>${uur(r.start)}–${uur(r.eind)}${r.afgewerkt ? ' ✓' : ''}</b>
    <span class="blok__dienst">${esc(dienstNaam(r.dienst))}</span>
    <span>${esc(r.naam)}${compact ? '' : ` · ${esc(r.gemeente)}`}</span>
    ${extra.length ? `<span class="blok__label">${esc(extra.join(' · '))}</span>` : ''}
  </a>`;
}

/** Regel die zegt wat er op hetzelfde moment nog loopt, om te beslissen of we allebei weg kunnen. */
const tegelijkTekst = (blok, rijen) => {
  const andere = tegelijkMet(blok, rijen);
  return andere.length ? `<span class="tegelijk">Tegelijk met: ${andere.map((r) => `${uur(r.start)}–${uur(r.eind)} ${r.soort === 'blokkering' ? 'geblokkeerd' : `${esc(dienstNaam(r.dienst))}, ${esc(r.naam)}${r.status === 'aangevraagd' ? ' (te bevestigen)' : ''}`}`).join('; ')}</span>` : '';
};

const bevestigKnop = (groep, klasse = '', extra = '') => `<form method="post" action="/beheer/"${extra ? ' class="formulier"' : ''}>${extra}<input type="hidden" name="actie" value="bevestig"><input type="hidden" name="groep" value="${esc(groep)}"><button class="knop ${klasse}">Bevestigen</button></form>`;

/** Lijst met alle aanvragen die op bevestiging wachten, los van de week die openstaat. */
function aanvragenLijst(open, rond) {
  if (!open.length) return '';
  const groepen = [...new Set(open.map((r) => r.groep))].map((g) => open.filter((r) => r.groep === g));
  return `<section class="kaart aanvragen" aria-labelledby="aanvragen-titel">
    <h2 id="aanvragen-titel">Te bevestigen <span class="pil pil--open">${groepen.length}</span></h2>
    <p class="zacht">Deze klanten wachten op je bevestiging. Het moment is intussen vrijgehouden.</p>
    <ul>${groepen.map((rijen) => { const r = rijen[0]; return `<li class="aanvraag">
      <div><b>${rijen.map((x) => `${esc(datumTekst(x.datum))}, ${uur(x.start)} tot ${uur(x.eind)}`).join('<br>')}</b>
        <span>${esc(dienstNaam(r.dienst))}</span><span class="zacht">${esc(r.naam)} · ${esc(r.gemeente)}</span>${rijen.map((x) => tegelijkTekst(x, rond)).join('')}</div>
      <div class="knoppen">${r.dienst === CC_VIDEO ? '' : bevestigKnop(r.groep, 'knop--klein')}<a class="knop${r.dienst === CC_VIDEO ? '' : ' knop--tweede'} knop--klein" href="/beheer/?boeking=${esc(r.groep)}">Bekijken</a></div>
    </li>`; }).join('')}</ul></section>`;
}

const tijdOpties = (gekozen, van = 360, tot = 1350) => {
  const o = [];
  for (let m = van; m <= tot; m += 30) o.push(`<option value="${m}"${m === gekozen ? ' selected' : ''}>${uur(m)}</option>`);
  return o.join('');
};

/** Formulier om zelf een bezoek bij een klant van Collection Care in te plannen. `b`: eerder ingevulde velden. */
function bezoekFormulier(vandaag, b, conflict) {
  const van = Number(b?.van) || 540;
  const tot = Number(b?.tot) || van + COLLECTION_CARE.diensten[CC_BEZOEK].minuten;
  return `<section class="kaart" id="bezoek">
      <h2>Bezoek Collection Care inplannen</h2>
      <p class="zacht">Voor klanten bij wie jullie langsgaan. Het bezoek staat meteen in de agenda van beide websites, met een half uur ervoor en erna voor de verplaatsing. De klant krijgt geen mail.</p>
      <form method="post" action="/beheer/" class="formulier">
        <input type="hidden" name="actie" value="bezoek">
        <label>Klant<input name="naam" required maxlength="120" autocomplete="off" value="${esc(b?.naam)}"></label>
        <label>Adres<input name="gemeente" required maxlength="160" autocomplete="off" value="${esc(b?.gemeente)}"></label>
        <label>Datum<input type="date" name="datum" required value="${esc(b?.datum || plusDagen(vandaag, 1))}"></label>
        <div class="rij"><label>Van<select name="van">${tijdOpties(van)}</select></label><label>Tot<select name="tot">${tijdOpties(tot)}</select></label></div>
        <label>Wie gaat er?<select name="personen"><option value="2">Wij allebei (moment volzet)</option><option value="1"${String(b?.personen) === '1' ? ' selected' : ''}>Eén van ons (nog 1 plaats vrij)</option></select></label>
        <label>Telefoon<input type="tel" name="telefoon" required maxlength="40" autocomplete="off" value="${esc(b?.telefoon)}"></label>
        <label><span>Wat gaan we doen? <span class="zacht">(optioneel)</span></span><textarea name="boodschap" rows="3" maxlength="2000">${esc(b?.boodschap)}</textarea></label>
        ${conflict ? '<label class="vink"><input type="checkbox" name="toch" value="1"> toch inplannen bij overlap</label>' : ''}
        <button class="knop">Bezoek inplannen</button>
      </form>
    </section>`;
}

/** Weekoverzicht met cijfers, agenda-raster (desktop), daglijst (mobiel) en blokkeren. */
export function weekPagina({ maandag, vandaag, rijen, open = [], rond = [], m = '', agendaActief = false, bezoek }) {
  const p = PLANNING;
  const dagen = [0, 1, 2, 3, 4, 5, 6].map((i) => plusDagen(maandag, i))
    .filter((d, i) => i < 5 || rijen.some((r) => r.datum === d));
  const c = weekCijfers(rijen, maandag);
  const VAN = 420, TOT = 1320, STAP = 30; // raster van 7 tot 22 uur
  const rij = (min) => Math.round((Math.min(Math.max(min, VAN), TOT) - VAN) / STAP) + 2;
  const uurlabels = [];
  for (let min = VAN; min < TOT; min += 60) uurlabels.push(`<span class="raster__uur" style="grid-row:${rij(min)} / span 2">${uur(min)}</span>`);

  const kolommen = dagen.map((d, i) => {
    const vanDag = rijen.filter((r) => r.datum === d);
    const banen = verdeelBanen(vanDag);
    const items = vanDag.map((r) => {
      const { baan, banen: n } = banen.get(r);
      const naast = n > 1 ? `;margin-left:calc(${(baan / n) * 100}% + 2px);margin-right:calc(${((n - baan - 1) / n) * 100}% + 2px)` : '';
      const kaart = blokKaart(r, { compact: r.eind - r.start <= 90 });
      return kaart.replace('<a class="', `<a style="grid-row:${rij(r.start)} / ${rij(r.eind)}${naast}" class="`);
    }).join('');
    const werk = p.werkdagen.includes(weekdag(d)) && !p.gesloten.includes(d);
    return `<div class="raster__dag${d === vandaag ? ' is-vandaag' : ''}${werk ? '' : ' is-vrij'}" style="grid-column:${i + 2}">
      <div class="raster__dagkop">${esc(korteDatum(d))}</div>
      ${werk ? `<div class="raster__werkuren" style="grid-row:${rij(p.open)} / ${rij(p.sluit)}"></div>` : ''}
      ${items}</div>`;
  }).join('');

  const lijst = dagen.map((d) => {
    const items = rijen.filter((r) => r.datum === d);
    return `<section class="dag${d === vandaag ? ' is-vandaag' : ''}"><h3>${esc(datumTekst(d))}${d === vandaag ? ' <span class="pil">vandaag</span>' : ''}</h3>
      ${items.length ? items.map((r) => blokKaart(r)).join('') : '<p class="leeg">Niets gepland.</p>'}</section>`;
  }).join('');

  return `${kop('Planning')}
  ${melding(m)}
  ${aanvragenLijst(open, rond)}
  <div class="weekkop">
    <div><p class="bovenschrift">${esc(datumTekst(dagen[0]))} tot ${esc(datumTekst(dagen[dagen.length - 1]))}</p><h1>Planning</h1></div>
    <nav class="weeknav" aria-label="Andere week">
      <a class="knop" href="#bezoek">Bezoek inplannen</a>
      <a class="knop knop--tweede" href="/beheer/?week=${plusDagen(maandag, -7)}" aria-label="Vorige week">←</a>
      <a class="knop knop--tweede" href="/beheer/">Deze week</a>
      <a class="knop knop--tweede" href="/beheer/?week=${plusDagen(maandag, 7)}" aria-label="Volgende week">→</a>
    </nav>
  </div>
  <div class="cijfers">
    <div class="cijfer"><b>${c.beurten}</b><span>beurten</span></div>
    <div class="cijfer"><b>${duurTekst(c.minuten)}</b><span>gepland werk</span></div>
    <div class="cijfer"><b>${duurTekst(c.na18)}</b><span>na 18 u (200 %)</span></div>
    <div class="cijfer"><b>${c.bezetting}%</b><span>werkuren bezet</span></div>
  </div>
  <div class="raster" style="--dagen:${dagen.length}" aria-hidden="true">
    <div class="raster__kop"></div>${uurlabels.join('')}${kolommen}
  </div>
  <div class="daglijst">${lijst}</div>
  <div class="tweekol">
    ${bezoekFormulier(vandaag, bezoek, m === 'bezoek-conflict')}
    <section class="kaart">
      <h2>Moment blokkeren</h2>
      <p class="zacht">Verlof, eigen werk of onderhoud van de bus. Klanten kunnen dit moment dan niet kiezen.</p>
      <form method="post" class="formulier">
        <input type="hidden" name="actie" value="blokkeer">
        <label>Datum<input type="date" name="datum" required value="${esc(plusDagen(vandaag, 1))}"></label>
        <div class="rij"><label>Van<select name="van">${tijdOpties(p.open)}</select></label><label>Tot<select name="tot">${tijdOpties(p.sluit)}</select></label></div>
        <label><span>Reden <span class="zacht">(optioneel)</span></span><input name="reden" maxlength="80"></label>
        <button class="knop">Blokkeren</button>
      </form>
    </section>
  </div>
    <section class="kaart">
      <h2>In je eigen agenda</h2>
      ${agendaActief
        ? '<p>Abonneer op de planning in Google Agenda, Apple Agenda of Outlook met de link <code>/api/agenda?sleutel=…</code>. De sleutel staat in Cloudflare als <code>AGENDA_SLEUTEL</code>. Nieuwe boekingen verschijnen dan vanzelf.</p>'
        : '<p>Zet <code>AGENDA_SLEUTEL</code> in Cloudflare om de planning in je eigen agenda te zien.</p>'}
      <p class="zacht">Werkuren op de site: maandag tot vrijdag, ${uur(p.open)} tot ${uur(p.sluit)}. Klanten kunnen doorwerken tot ${uur(p.avondTot)} aan 200 %.</p>
    </section>
  ${voet}`;
}

/** Details van één boeking (alle delen), met acties. */
export function boekingPagina({ rijen, rond = [], m = '', mailActief = false }) {
  const r = rijen[0];
  const kanMailen = mailActief && Boolean(r.email) && r.soort !== 'blokkering';
  const mailVink = (tekst) => (kanMailen ? `<label class="vink"><input type="checkbox" name="mail" value="1" checked> ${tekst}</label>` : '');
  const blok = r.soort === 'blokkering';
  const geannuleerd = r.status === 'geannuleerd';
  const klaar = rijen.every((x) => x.afgewerkt);
  const aanvraag = r.status === 'aangevraagd';
  const bezoek = r.dienst === CC_BEZOEK;
  const titel = blok ? 'Geblokkeerd moment' : dienstNaam(r.dienst);
  const status = geannuleerd ? '<span class="pil pil--rood">geannuleerd</span>' : aanvraag ? '<span class="pil pil--open">te bevestigen</span>' : klaar ? '<span class="pil pil--groen">afgewerkt</span>' : blok ? '' : '<span class="pil">bevestigd</span>';
  const totaal = rijen.reduce((s, x) => s + (x.eind - x.start), 0);

  const delen = rijen.map((x, i) => `
    <li class="deel">
      <div><b>${esc(datumTekst(x.datum))}</b><br>${uur(x.start)} tot ${uur(x.eind)}${x.soort === 'buiten' ? ' <span class="pil pil--rood">na 18 u, 200 %</span>' : ''}${rijen.length > 1 ? ` <span class="zacht">(deel ${i + 1} van ${rijen.length})</span>` : ''}${geannuleerd ? '' : tegelijkTekst(x, rond)}</div>
      ${geannuleerd ? '' : `<details class="verplaats"><summary class="knop knop--tweede knop--klein">Verplaatsen</summary>
        <form method="post" class="formulier formulier--rij">
          <input type="hidden" name="actie" value="verplaats"><input type="hidden" name="groep" value="${esc(x.groep)}"><input type="hidden" name="id" value="${x.id}">
          <label>Datum<input type="date" name="datum" required value="${esc(x.datum)}"></label>
          <label>Start<select name="start">${tijdOpties(x.start)}</select></label>
          <label class="vink"><input type="checkbox" name="toch" value="1"> toch verplaatsen bij overlap</label>
          ${aanvraag ? '<p class="zacht">De klant krijgt het nieuwe moment in de mail zodra je bevestigt.</p>' : mailVink('mail de klant het nieuwe moment')}
          <button class="knop knop--klein">Opslaan</button>
          <p class="zacht">De duur (${duurTekst(x.eind - x.start)}) blijft gelijk.</p>
        </form></details>`}
    </li>`).join('');

  const klant = blok ? '' : `
    <section class="kaart">
      <h2>Klant</h2>
      <dl class="gegevens">
        <dt>Naam</dt><dd>${esc(r.naam)}</dd>
        ${r.telefoon ? `<dt>Telefoon</dt><dd><a href="tel:${esc(r.telefoon)}">${esc(r.telefoon)}</a></dd>` : ''}
        ${r.email ? `<dt>E-mail</dt><dd><a href="mailto:${esc(r.email)}">${esc(r.email)}</a></dd>` : ''}
        ${taakTekst(r.dienst, r.formaat) ? `<dt>Taak in Workshop</dt><dd>${esc(taakTekst(r.dienst, r.formaat))}</dd>` : ''}
        <dt>${bezoek ? 'Adres' : 'Gemeente'}</dt><dd>${esc(r.gemeente)}</dd>
        ${bezoek ? '' : `<dt>Wagen</dt><dd>${r.wagen ? esc(r.wagen) : LEEG}${r.formaat ? ` <span class="zacht">(${esc(FORMAAT[r.formaat] || r.formaat)})</span>` : ''}</dd>`}
        ${bezoek ? `<dt>Wie gaat er</dt><dd>${r.personen === 1 ? 'Eén van ons' : 'Wij allebei'}</dd>` : ''}
        ${r.videolink ? `<dt>Videogesprek</dt><dd><a href="${esc(r.videolink)}" target="_blank" rel="noopener">${esc(r.videolink)}</a></dd>` : ''}
        ${r.water_stroom ? `<dt>Water en stroom</dt><dd>${esc(WATER[r.water_stroom] || r.water_stroom)}</dd>` : ''}
        ${detailParen(r.details).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}
        ${r.boodschap ? `<dt>${bezoek ? 'Wat gaan we doen' : 'Opmerking'}</dt><dd class="boodschap">${esc(r.boodschap)}</dd>` : ''}
        ${r.herkomst ? `<dt>Kent ons via</dt><dd>${esc(HERKOMST[r.herkomst] || r.herkomst)}</dd>` : ''}
        ${r.bron ? `<dt>Eerste bezoek</dt><dd>${esc(bronTekst(r.bron))}</dd>` : ''}
        <dt>${bezoek ? 'Ingepland' : 'Aangevraagd'} op</dt><dd>${r.aangemaakt ? esc(new Date(r.aangemaakt).toLocaleString('nl-BE', { timeZone: 'Europe/Brussels', dateStyle: 'long', timeStyle: 'short' })) : LEEG}</dd>
      </dl>
      <div class="knoppen">
        ${r.telefoon ? `<a class="knop" href="tel:${esc(r.telefoon)}">Bellen</a>` : ''}
        ${r.email ? `<a class="knop knop--tweede" href="mailto:${esc(r.email)}?subject=${encodeURIComponent(isCcDienst(r.dienst) ? 'Uw kennismaking met APEX Collection Care' : 'Je afspraak bij APEX Detailing')}">Mailen</a>` : ''}
        <a class="knop knop--tweede" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(r.gemeente || '')}" target="_blank" rel="noopener">Route</a>
      </div>
    </section>`;

  const acties = geannuleerd ? '' : `
    <section class="kaart${aanvraag ? ' aanvragen' : ''}">
      <h2>${aanvraag ? 'Deze afspraak bevestigen?' : 'Acties'}</h2>
      ${aanvraag ? `<p class="zacht">${kanMailen ? 'Bij bevestigen krijgt de klant meteen een mail met de definitieve afspraak.' : 'Er vertrekt geen mail: laat de klant zelf weten dat de afspraak bevestigd is.'} Past het moment niet? Verplaats het eerst en bevestig daarna.</p>` : ''}
      <div class="knoppen">
        ${blok ? '' : aanvraag ? bevestigKnop(r.groep, '', r.dienst === CC_VIDEO ? '<label>Videolink<input type="url" name="videolink" required maxlength="500" pattern="https://.*" placeholder="https://…"></label>' : '') : `<form method="post"><input type="hidden" name="actie" value="${klaar ? 'heropen' : 'afgewerkt'}"><input type="hidden" name="groep" value="${esc(r.groep)}"><button class="knop">${klaar ? 'Toch niet afgewerkt' : 'Markeer als afgewerkt'}</button></form>`}
        <details class="bevestig"><summary class="knop knop--gevaar">${blok ? 'Vrijgeven' : aanvraag ? 'Weigeren' : 'Annuleren'}</summary>
          <form method="post"><input type="hidden" name="actie" value="annuleer"><input type="hidden" name="groep" value="${esc(r.groep)}">
          <p>${blok ? 'Het moment wordt weer vrij voor klanten.' : `${aanvraag ? 'De aanvraag vervalt' : 'Alle delen van deze boeking worden geannuleerd'} en het moment komt vrij.${kanMailen ? '' : ' De klant krijgt geen bericht; laat het zelf weten.'}`}</p>
          ${mailVink(aanvraag ? 'mail de klant dat het niet lukt' : 'mail de klant dat de afspraak geannuleerd is')}
          <button class="knop knop--gevaar">Ja, ${blok ? 'vrijgeven' : aanvraag ? 'weigeren' : 'annuleren'}</button></form></details>
      </div>
    </section>`;

  return `${kop(titel)}
  ${melding(m)}
  <p><a href="/beheer/?week=${maandagVan(r.datum)}">← Terug naar de week</a></p>
  <div class="detailkop"><h1>${esc(titel)}</h1>${status}</div>
  ${blok && r.boodschap ? `<p>${esc(r.boodschap)}</p>` : ''}
  ${aanvraag ? acties : ''}
  <div class="tweekol">
    <section class="kaart">
      <h2>Planning <span class="zacht">(${duurTekst(totaal)} in totaal)</span></h2>
      <ul class="delen">${delen}</ul>
    </section>
    ${klant}
  </div>
  ${aanvraag ? '' : acties}
  ${voet}`;
}

export const nietGevonden = () => `${kop('Niet gevonden')}<h1>Boeking niet gevonden</h1><p><a href="/beheer/">Terug naar de planning</a></p>${voet}`;

/** Gemeten tijden uit Workshop naast de schatting. `stand`: uit ververs(), of null als er geen koppeling is. */
export function tijdenPagina(stand) {
  const tijden = berekenTijden(stand?.metingen ?? []);
  const rijen = Object.entries(tijden).map(([dienst, t]) => `<tr>
    <td>${esc(dienstNaam(dienst))}<br><span class="zacht">${t.aantal < MINIMUM ? `${t.aantal} van ${MINIMUM} metingen` : `${t.aantal} metingen`}${t.genegeerd ? `, ${t.genegeerd} genegeerd (timer vergeten?)` : ''}</span></td>
    <td>${duurTekst(DUUR[dienst])}</td><td>${t.gemeten === null ? '<span class="zacht">geen</span>' : duurTekst(t.gemeten)}</td>
    <td><b>${duurTekst(duurVan(dienst, '', { [dienst]: t.minuten }))}</b>${t.gebruikt ? '<br><span class="zacht">gemeten</span>' : ''}</td></tr>`).join('');
  const opgehaald = stand?.opgehaald ? new Date(stand.opgehaald).toLocaleString('nl-BE', { timeZone: 'Europe/Brussels', dateStyle: 'long', timeStyle: 'short' }) : '';
  return `${kop('Tijden')}
  <p class="bovenschrift">Planner</p><h1>Tijden per dienst</h1>
  <p class="intro zacht">De planner houdt per dienst een tijdslot vrij. Zodra er ${MINIMUM} afgewerkte werkorders met een timer in Workshop staan, rekent hij met de gemeten tijd: ruim genoeg voor 8 op de 10 beurten, afgerond naar boven op een half uur. Klanten zien geen duur.</p>
  ${!stand ? '<p class="melding melding--fout">Workshop is nog niet gekoppeld. De planner gebruikt de schattingen.</p>'
    : stand.fout ? `<p class="melding melding--fout">Workshop antwoordt niet. ${opgehaald ? `De planner gebruikt de metingen van ${esc(opgehaald)}.` : 'De planner gebruikt de schattingen.'}</p>`
      : `<p class="zacht">Opgehaald uit Workshop op ${esc(opgehaald)}.</p>`}
  <section class="kaart"><table class="tabel tabel--tijden"><thead><tr><th>Dienst</th><th>Raming</th><th>Meting</th><th>Slot</th></tr></thead><tbody>${rijen}</tbody></table>
  <p class="zacht">Tijden voor een gewone personenwagen. Een SUV krijgt 15 % meer tijd, een bestelwagen 30 %.</p></section>
  <section class="kaart kaart--los"><h2>Zo telt een werkorder mee</h2>
  <p>Enkel werkorders van het type detailing tellen mee; Collection Care staat hier los van. Zet de dienst als taak op de werkorder, precies zoals ze hierboven staat. Voor een grotere wagen komt er (SUV) of (Bestelwagen) achter; bij elke boeking zie je de juiste tekst onder "Taak in Workshop". Start de timer op die taak en zet de werkorder op klaar als het werk af is.</p></section>
  ${voet}`;
}

/** Schakelaars om de pagina Realisaties en elke dienst aan of uit te zetten. */
export function onderdelenPagina({ uit, m = '' }) {
  const schakelaar = (o) => {
    const aan = !uit.includes(o.id);
    return `<li class="schakel">
      <label class="schakel__label">
        <input type="checkbox" role="switch" name="aan" value="${esc(o.id)}"${aan ? ' checked' : ''}>
        <span class="schakel__baan" aria-hidden="true"></span>
        <span class="schakel__tekst"><b>${esc(o.label)}</b><span class="zacht">${aan ? 'Zichtbaar op de site' : 'Verborgen'}</span></span>
      </label>
      <a class="schakel__link" href="${esc(o.pad)}" target="_blank" rel="noopener">Bekijk</a>
    </li>`;
  };
  const paginas = ONDERDELEN.filter((o) => o.soort === 'pagina');
  const diensten = ONDERDELEN.filter((o) => o.soort === 'dienst');
  const alleDienstenUit = diensten.every((o) => uit.includes(o.id));
  return `${kop('Onderdelen')}
  ${melding(m)}
  <p class="bovenschrift">Website</p><h1>Onderdelen</h1>
  <p class="intro zacht">Zet een pagina of dienst uit om ze meteen overal van de site te halen: menu, startpagina, prijzen, planner en zoekmachines. Zet je ze weer aan, dan staat alles terug zoals het was.</p>
  ${alleDienstenUit ? '<p class="melding melding--fout">Alle diensten staan uit: klanten kunnen niets boeken.</p>' : ''}
  <form method="post" class="schakels" data-auto>
    <input type="hidden" name="actie" value="onderdelen">
    <section class="kaart"><h2>Pagina's</h2><ul>${paginas.map(schakelaar).join('')}</ul></section>
    <section class="kaart"><h2>Diensten</h2>
      <p class="zacht">Een uitgeschakelde dienst kan niet meer geboekt worden. Bestaande boekingen blijven staan.</p>
      <ul>${diensten.map(schakelaar).join('')}</ul></section>
    <button class="knop opslaan">Opslaan</button>
  </form>
  ${voet}`;
}

/** "kaart | /afspraak/" → { kanaal: 'kaart', pagina: '/afspraak/' } */
export function splitsBron(bron) {
  const [kanaal = '', pagina = ''] = String(bron || '').split('|').map((t) => t.trim());
  return { kanaal: kanaal || 'onbekend', pagina: pagina || '' };
}
const KANAAL = {
  direct: 'Direct (adres getypt, bladwijzer, QR zonder bron, WhatsApp-link)',
  google: 'Google',
  'google-profiel': 'Google Bedrijfsprofiel',
  kaart: 'Visitekaartje (QR)',
  'collection-care': 'Site APEX Collection Care',
  'andere-zoekmachine': 'Andere zoekmachine',
  onbekend: 'Onbekend (geboekt voor de meting bestond)',
};
const kanaalNaam = (k) => KANAAL[k] || (k.startsWith('sociale-media:') ? `Sociale media (${k.slice(14)})` : k);
export const bronTekst = (bron) => { const { kanaal, pagina } = splitsBron(bron); return `${kanaalNaam(kanaal)}${pagina ? `, eerste pagina ${pagina}` : ''}`; };

function telOp(lijst, sleutel) {
  const m = new Map();
  for (const x of lijst) { const k = sleutel(x); m.set(k, (m.get(k) || 0) + (x.aantal ?? 1)); }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
const tabel = (kop, rijen, leeg) => rijen.length
  ? `<table class="tabel"><thead><tr><th>${esc(kop)}</th><th>Aantal</th></tr></thead><tbody>${rijen.map(([k, n]) => `<tr><td>${esc(k)}</td><td>${n}</td></tr>`).join('')}</tbody></table>`
  : `<p class="leeg">${esc(leeg)}</p>`;

/** Waar komen de boekingen en de contactklikken vandaan? boekingen: één rij per boeking (groep). */
export function herkomstPagina({ boekingen, kliks, dagen }) {
  const perKanaal = telOp(boekingen, (b) => kanaalNaam(splitsBron(b.bron).kanaal));
  const perAntwoord = telOp(boekingen, (b) => HERKOMST[b.herkomst] || 'Niet ingevuld');
  const perPagina = telOp(boekingen.filter((b) => splitsBron(b.bron).pagina), (b) => splitsBron(b.bron).pagina).slice(0, 15);
  const klikSoort = telOp(kliks, (k) => SOORTEN[k.soort] || k.soort);
  const klikPagina = telOp(kliks, (k) => `${k.pagina} (${SOORTEN[k.soort] || k.soort})`).slice(0, 15);
  return `${kop('Herkomst')}
  <p class="bovenschrift">Laatste ${dagen} dagen</p><h1>Herkomst van klanten</h1>
  <p class="intro zacht">Welke kanalen leveren boekingen en contact op? De site noteert bij het eerste bezoek van waar iemand komt (zonder cookies) en geeft dat mee met de boeking. Klanten kunnen in de planner ook zelf zeggen hoe ze ons kennen: dat is de enige manier om mond-tot-mond te zien.</p>
  <div class="cijfers">
    <div class="cijfer"><b>${boekingen.length}</b><span>online boekingen</span></div>
    <div class="cijfer"><b>${kliks.filter((k) => k.soort === 'whatsapp').reduce((s, k) => s + k.aantal, 0)}</b><span>klikken op WhatsApp</span></div>
    <div class="cijfer"><b>${kliks.filter((k) => k.soort === 'bel').reduce((s, k) => s + k.aantal, 0)}</b><span>klikken op bellen</span></div>
  </div>
  <div class="tweekol">
    <section class="kaart"><h2>Boekingen per kanaal</h2>${tabel('Kanaal', perKanaal, 'Nog geen boekingen.')}</section>
    <section class="kaart"><h2>"Hoe ken je ons?"</h2>${tabel('Antwoord', perAntwoord, 'Nog geen boekingen.')}</section>
  </div>
  <div class="tweekol">
    <section class="kaart"><h2>Eerste pagina van wie boekte</h2>${tabel('Pagina', perPagina, 'Nog geen gegevens.')}</section>
    <section class="kaart"><h2>Klikken op contact</h2>${tabel('Soort', klikSoort, 'Nog geen klikken.')}<h3>Per pagina</h3>${tabel('Pagina', klikPagina, 'Nog geen klikken.')}</section>
  </div>
  <p class="zacht">Tip: geef elk kanaal een eigen link met <code>?bron=</code>, bv. <code>apexdetailing.be/?bron=google-profiel</code> als website in je Google Bedrijfsprofiel, of <code>?bron=instagram</code> in je bio. Het visitekaartje gebruikt <code>?bron=kaart</code>.</p>
  ${voet}`;
}
