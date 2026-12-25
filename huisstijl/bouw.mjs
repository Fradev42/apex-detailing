/**
 * Zet de gedeelde bron (bron.mjs en deel/) om naar de bestanden van elke applicatie.
 *
 *   npm run huisstijl                              deze repo (APEX Detailing)
 *   npm run huisstijl -- collection-care ../TJFleet
 *   npm run huisstijl -- market-reader ../apexmarketreader
 *   ... --controle                                 niets schrijven, falen als er iets achterloopt
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bedrijf, merken, status, klassiek, modern } from './bron.mjs';
import { vingerafdruk } from './deel/controle.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const deel = (naam) => readFileSync(join(HIER, 'deel', naam), 'utf8').trim();
const UITLEG = 'gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen';

const rootCss = (regels, t) => [
  ':root {', ...regels.map(([n, w]) => `  --${n}: ${w};`), '}',
  '@media (min-width: 48em) {', `  :root { --maat-tekst: ${t.maatGroot}; }`, '}',
].join('\n');

const gedeeld = (t) => [
  ['kleur-achtergrond', t.achtergrond], ['kleur-vlak', t.vlak], ['kleur-wit', t.wit],
  ['kleur-tekst', t.tekst], ['kleur-tekst-zacht', t.tekstZacht],
  ['kleur-accent', t.accent], ['kleur-accent-donker', t.accentDonker], ['kleur-accent-2', t.accent2],
  ['kleur-lijn', t.lijn], ['kleur-lijn-sterk', t.lijnSterk], ['kleur-focus', t.focus],
  ...(t.opGroen ? [['kleur-op-groen', t.opGroen]] : []),
  ...(t.glans ? [['kleur-glans', t.glans], ['kleur-donker', t.donker]] : []),
  ['font-titel', t.fontTitel], ['font-tekst', t.fontTekst],
  ['maat-tekst', t.maat], ['regel', '1.6'], ['leesbreedte', t.leesbreedte], ['paginabreedte', t.paginabreedte],
  ['rand', 'clamp(1.25rem, 4vw, 2.5rem)'], ['sectie', 'clamp(3.5rem, 8vw, 6.5rem)'],
  ['radius', t.radius], ...(t.radiusKlein ? [['radius-klein', t.radiusKlein]] : []),
];

/** Statuskleuren als CSS-variabelen: --<voorvoegsel>status-succes, --<voorvoegsel>status-succes-vlak ... */
const statusCss = (voorvoegsel = '') => Object.entries(status).flatMap(([naam, k]) => [
  [`${voorvoegsel}status-${naam}`, k.tekst], [`${voorvoegsel}status-${naam}-vlak`, k.vlak],
  ...(k.rand ? [[`${voorvoegsel}status-${naam}-rand`, k.rand]] : []),
]);

const beheerCss = (t) => `:root {
  --achtergrond: ${t.achtergrond}; --vlak: ${t.vlak}; --wit: ${t.wit}; --tekst: ${t.tekst}; --zacht: ${t.tekstZacht};
  --accent: ${t.accent}; --accent-donker: ${t.accentDonker}; --bordeaux: ${t.accent2}; --mint: ${t.glans};
  --lijn: ${t.lijn}; --lijn-sterk: ${t.lijnSterk}; --donker: ${t.donker};
  --radius: ${t.radius}; --radius-klein: ${t.radiusKlein};
  --font: ${t.fontTekst};
${statusCss().map(([n, w]) => `  --${n}: ${w};`).join('\n')}
}`;

const mail = (merk, t) => `export const MAILKLEUR = ${JSON.stringify({ achtergrond: t.achtergrond, kaart: t.wit, tekst: t.tekst, zacht: t.tekstZacht, accent: t.accent, lijn: t.lijn }, null, 2)};

/** Merknaam naast APEX, bovenaan de mail. */
const MERKREGEL = ${JSON.stringify(merken[merk].naam.replace('APEX ', '').toUpperCase())};

${deel('mail.js')}`;

const bedrijfJs = (merk) => `/** Onderneming achter alle APEX-merken. */
export const bedrijf = ${JSON.stringify(bedrijf, null, 2)};

/** Dit merk. */
export const merk = ${JSON.stringify(merken[merk], null, 2)};`;

/** Eenvoudige pagina van een formulierfunctie, voor bezoekers zonder JavaScript. */
const paginastijl = (t) => `export const PAGINASTIJL = ${JSON.stringify(
  `body{font:1.125rem/1.6 system-ui,sans-serif;color:${t.tekst};background:${t.achtergrond};margin:0;padding:2rem 1.25rem}main{max-width:38rem;margin:0 auto}`
  + `h1{font-family:${t === klassiek ? 'Georgia,serif' : 'system-ui,sans-serif'};font-weight:${t === klassiek ? 400 : 800};color:${t.accent}}a{color:${t.accent}}`
  + `.knop{display:inline-block;margin-top:1rem;padding:.8rem 1.4rem;border:2px solid ${t.accent};border-radius:${t.knopRadius};font-weight:600;text-decoration:none}`)};`;

/** Code die beide sites delen. */
const SITEDELEN = Object.fromEntries(['formulier-basis.js', 'formulier-server.js', 'bezoekbron.js', 'schema.js']
  .map((naam) => [`src/huisstijl/${naam}`, { heel: deel(naam) }]));

/** Per applicatie: bestand -> inhoud van het huisstijlblok. `heel` = het hele bestand is gegenereerd. */
const DOELEN = {
  detailing: {
    'src/styles/global.css': { blok: rootCss(gedeeld(modern), modern) },
    'public/beheer/beheer.css': { blok: beheerCss(modern) },
    'DESIGN.md': { blok: deel('DESIGN-basis.md') },
    'src/huisstijl/bedrijf.js': { heel: bedrijfJs('detailing') },
    'src/huisstijl/mail.js': { heel: mail('detailing', modern) },
    ...SITEDELEN,
    'src/huisstijl/paginastijl.js': { heel: paginastijl(modern) },
  },
  'collection-care': {
    'src/styles/global.css': { blok: rootCss(gedeeld(klassiek), klassiek) },
    'DESIGN.md': { heel: deel('DESIGN-basis.md') },
    'src/huisstijl/bedrijf.js': { heel: bedrijfJs('collection-care') },
    'src/huisstijl/mail.js': { heel: mail('collection-care', klassiek) },
    ...SITEDELEN,
    'src/huisstijl/paginastijl.js': { heel: paginastijl(klassiek) },
    'scripts/huisstijl-controle.mjs': { kopie: deel('controle.mjs') },
    'tests/huisstijl.test.mjs': { kopie: deel('controle-code.mjs') },
  },
  'market-reader': {
    'src/apex_market_reader/static/apex-thema.css': { blok: rootCss([...gedeeld(klassiek), ...statusCss('kleur-')], klassiek) },
    'DESIGN.md': { heel: deel('DESIGN-basis.md') },
    'tests/js/huisstijl-controle.mjs': { kopie: deel('controle.mjs') },
  },
};

const wikkel = (bestand, inhoud) => {
  const [open, dicht] = bestand.endsWith('.md') ? ['<!--', ' -->'] : ['/*', ' */'];
  return `${open} huisstijl:begin ${vingerafdruk(inhoud)} ${UITLEG}${dicht}\n${inhoud.trim()}\n${open} huisstijl:eind${dicht}`;
};
const IN_BESTAND = /(?:\/\*|<!--) huisstijl:begin[\s\S]*?huisstijl:eind (?:\*\/|-->)/;

export function bouw(doel, map, { controle = false } = {}) {
  if (!DOELEN[doel]) throw new Error(`Onbekende applicatie "${doel}". Kies uit: ${Object.keys(DOELEN).join(', ')}`);
  const gewijzigd = [];
  for (const [bestand, { blok, heel, kopie }] of Object.entries(DOELEN[doel])) {
    const pad = join(map, bestand);
    const oud = existsSync(pad) ? readFileSync(pad, 'utf8') : '';
    let nieuw;
    if (kopie) nieuw = `${kopie}\n`;
    else if (heel) nieuw = `${wikkel(bestand, heel)}\n`;
    else {
      if (!IN_BESTAND.test(oud)) throw new Error(`${bestand} heeft geen huisstijlblok (huisstijl:begin ... huisstijl:eind).`);
      nieuw = oud.replace(IN_BESTAND, () => wikkel(bestand, blok));
    }
    if (nieuw === oud) continue;
    gewijzigd.push(bestand);
    if (!controle) { mkdirSync(dirname(pad), { recursive: true }); writeFileSync(pad, nieuw); }
  }
  return gewijzigd;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const controle = args.includes('--controle');
  const [doel = 'detailing', map = join(HIER, '..')] = args.filter((a) => a !== '--controle');
  const gewijzigd = bouw(doel, resolve(map), { controle });
  console.log(gewijzigd.length ? `${doel}: ${controle ? 'loopt achter' : 'bijgewerkt'}: ${gewijzigd.join(', ')}` : `${doel}: alles actueel`);
  if (controle && gewijzigd.length) process.exit(1);
}
