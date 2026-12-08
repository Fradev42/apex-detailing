/**
 * /beheer/: overzicht van de planning, boekingen annuleren en momenten blokkeren (verlof, eigen werk).
 * Beveiligd met een wachtwoord: secret BEHEER_WACHTWOORD in Cloudflare (gebruikersnaam: apex).
 */
import { komendeBoekingen, zorgVoorSchema, dienstNaam } from '../../src/lib/boekingen.js';
import { vandaagInBelgie, datumTekst, uur, isGeldigeDatum } from '../../src/lib/planning.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function toegestaan(request, env) {
  if (!env.BEHEER_WACHTWOORD) return false;
  const kop = request.headers.get('Authorization') || '';
  if (!kop.startsWith('Basic ')) return false;
  try {
    const [, wachtwoord] = atob(kop.slice(6)).split(/:(.*)/s);
    return wachtwoord === env.BEHEER_WACHTWOORD;
  } catch { return false; }
}

const vraagLogin = () => new Response('Aanmelden vereist', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="APEX Detailing beheer", charset="UTF-8"', 'Cache-Control': 'no-store' } });

const naarTijd = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : NaN; };

function pagina(rijen, melding, env) {
  const perDag = new Map();
  for (const r of rijen) (perDag.get(r.datum) || perDag.set(r.datum, []).get(r.datum)).push(r);
  const lijst = [...perDag].map(([datum, items]) => `<h2>${esc(datumTekst(datum))}</h2><ul>${items.map((r) => `
    <li class="${r.soort}"><b>${uur(r.start)}–${uur(r.eind)}</b>
      ${r.soort === 'blokkering' ? `Geblokkeerd ${esc(r.boodschap || '')}` : `${esc(dienstNaam(r.dienst))} · ${esc(r.naam)} · <a href="tel:${esc(r.telefoon)}">${esc(r.telefoon)}</a> · ${esc(r.gemeente)}${r.wagen ? ` · ${esc(r.wagen)}` : ''}${r.formaat ? ` (${esc(r.formaat)})` : ''}${r.soort === 'buiten' ? ' · <strong>na 18 u (200 %)</strong>' : ''}${r.soort === 'deel' ? ' · deel van opgesplitste beurt' : ''}${r.water_stroom ? ` · water/stroom: ${esc(r.water_stroom)}` : ''}${r.email ? ` · <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''}${r.boodschap ? `<br><i>${esc(r.boodschap)}</i>` : ''}`}
      <form method="post"><input type="hidden" name="actie" value="annuleer"><input type="hidden" name="groep" value="${esc(r.groep)}"><button>${r.soort === 'blokkering' ? 'Vrijgeven' : 'Annuleren'}</button></form>
    </li>`).join('')}</ul>`).join('') || '<p>Nog geen boekingen.</p>';
  return `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Planning | APEX Detailing</title><style>
body{font:17px/1.5 system-ui,sans-serif;color:#141a17;background:#f6f5f1;margin:0;padding:1.5rem}main{max-width:60rem;margin:0 auto}
h1{margin:0 0 .5rem}h2{font-size:1.05rem;margin:1.75rem 0 .5rem;color:#1f3a2e}ul{list-style:none;padding:0;margin:0}
li{background:#fff;border-radius:10px;padding:.75rem 1rem;margin-bottom:.5rem;display:flex;gap:1rem;justify-content:space-between;align-items:flex-start}
li.blokkering{background:#ecebe4}li.buiten{border-left:4px solid #6b1e24}form{margin:0}button{font:inherit;padding:.4rem .9rem;border-radius:999px;border:1.5px solid #1f3a2e;background:#fff;cursor:pointer}
.kaart{background:#fff;border-radius:12px;padding:1rem 1.25rem;margin:1rem 0}.kaart form{display:flex;flex-wrap:wrap;gap:.6rem;align-items:end}label{display:flex;flex-direction:column;font-size:.85rem;font-weight:600}
input{font:inherit;padding:.4rem .6rem;border:1.5px solid #868b85;border-radius:8px}.melding{background:#b6e3c6;padding:.6rem 1rem;border-radius:8px}
</style></head><body><main>
<h1>Planning APEX Detailing</h1>
${melding ? `<p class="melding">${esc(melding)}</p>` : ''}
<div class="kaart"><b>Moment blokkeren</b> (verlof, eigen werk, onderhoud bus)
<form method="post"><input type="hidden" name="actie" value="blokkeer">
<label>Datum<input type="date" name="datum" required></label><label>Van<input type="time" name="van" value="08:00" step="1800" required></label>
<label>Tot<input type="time" name="tot" value="18:00" step="1800" required></label><label>Reden<input name="reden" maxlength="80"></label><button>Blokkeren</button></form></div>
${env.AGENDA_SLEUTEL ? '<p>Tip: abonneer op de planning in je agenda-app via <code>/api/agenda?sleutel=…</code> (de sleutel staat in Cloudflare als AGENDA_SLEUTEL).</p>' : ''}
${lijst}
</main></body></html>`;
}

const html = (t, status = 200) => new Response(t, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });

export async function onRequest({ request, env }) {
  if (!toegestaan(request, env)) return vraagLogin();
  if (!env.DB) return html('<p>De database (D1-binding "DB") is nog niet gekoppeld.</p>', 503);
  await zorgVoorSchema(env.DB);
  let melding = '';
  if (request.method === 'POST') {
    const f = await request.formData();
    if (f.get('actie') === 'annuleer' && f.get('groep')) {
      await env.DB.prepare("UPDATE boekingen SET status = 'geannuleerd' WHERE groep = ?").bind(String(f.get('groep'))).run();
      melding = 'Geannuleerd. Laat de klant het zelf weten.';
    } else if (f.get('actie') === 'blokkeer') {
      const datum = String(f.get('datum') || ''), van = naarTijd(String(f.get('van'))), tot = naarTijd(String(f.get('tot')));
      if (isGeldigeDatum(datum) && van < tot) {
        await env.DB.prepare("INSERT INTO boekingen (groep, datum, start, eind, soort, boodschap, aangemaakt) VALUES (?, ?, ?, ?, 'blokkering', ?, ?)")
          .bind(crypto.randomUUID(), datum, van, tot, String(f.get('reden') || '').slice(0, 80), new Date().toISOString()).run();
        melding = `Geblokkeerd: ${datumTekst(datum)} van ${uur(van)} tot ${uur(tot)}.`;
      } else melding = 'Controleer de datum en de uren.';
    }
  }
  return html(pagina(await komendeBoekingen(env.DB, vandaagInBelgie()), melding, env));
}
