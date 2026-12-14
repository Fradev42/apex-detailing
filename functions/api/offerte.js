/**
 * Cloudflare Pages Function: POST /api/offerte
 *
 * Offerteaanvraag van een bedrijf (formulier op /bedrijven/). Wordt als e-mail doorgestuurd, niet opgeslagen en niet gelogd.
 * Gebruikt dezelfde instellingen als /api/afspraak: RESEND_API_KEY, MAIL_FROM, MAIL_TO, MAIL_BEVESTIGING, MAIL_DRYRUN.
 */
import { site } from '../../src/config.ts';
import { bezoekerSleutel, magProberen, noteerGeslaagd } from '../../src/lib/beveiliging.js';
import { leesOfferte, controleerOfferte, isSpam, bouwOfferteEmail, bouwOfferteBevestiging, FOUTMELDINGEN } from '../../src/lib/offerte-logica.js';

const BEDANKT = '/bedrijven/bedankt/';

const wilJson = (request) => (request.headers.get('Accept') || '').includes('application/json');

/** Eenvoudige foutpagina voor bezoekers zonder JavaScript. */
function foutPagina(titel, items, status) {
  const tel = site.telefoon.weergave;
  const bel = tel ? `, of bel ons gerust op <a href="tel:${site.telefoon.link}">${tel}</a>` : '';
  const lijst = items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '';
  const html = `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${titel} | APEX Detailing</title>
<style>body{font:1.125rem/1.6 system-ui,sans-serif;color:#1e1e1e;background:#f7f4ee;margin:0;padding:2rem 1.25rem}main{max-width:38rem;margin:0 auto}
h1{font-weight:800;color:#1f3a2e}a{color:#1f3a2e}.knop{display:inline-block;margin-top:1rem;padding:.8rem 1.4rem;border:2px solid #1f3a2e;border-radius:999px;font-weight:700;text-decoration:none}</style></head>
<body><main><h1>${titel}</h1>${lijst}
<p>Ga terug naar het formulier om het aan te passen${bel}.</p>
<p><a class="knop" href="/bedrijven/#offerte" onclick="history.back();return false;">Terug naar het formulier</a></p></main></body></html>`;
  return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
}

function antwoord(request, { ok, fouten = [], status }) {
  if (wilJson(request)) {
    return new Response(JSON.stringify({ ok, fouten }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
  }
  if (ok) return Response.redirect(new URL(BEDANKT, request.url).href, 303);
  if (fouten.length) return foutPagina('Enkele velden kloppen nog niet', fouten.map((v) => FOUTMELDINGEN[v] || v), status);
  return foutPagina('Het verzenden is niet gelukt', [], status);
}

async function stuurMail(env, bericht) {
  if (env.MAIL_DRYRUN === '1') return;
  if (!env.RESEND_API_KEY || !env.MAIL_FROM || !env.MAIL_TO) throw new Error('e-maildienst niet ingesteld');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, ...bericht }),
  });
  if (!res.ok) throw new Error(`e-maildienst antwoordde ${res.status}`);
}

export async function onRequestPost({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (herkomst && herkomst !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });

  let gegevens;
  try {
    gegevens = leesOfferte(await request.formData());
  } catch {
    return antwoord(request, { ok: false, status: 400 });
  }
  if (isSpam(gegevens)) return antwoord(request, { ok: true, status: 200 });

  // Zelfde limiet per bezoeker als het afspraakformulier (soort 'aanvraag').
  const bezoeker = env.DB ? await bezoekerSleutel(request) : '';
  if (env.DB && !(await magProberen(env.DB, bezoeker, 'aanvraag')).ok) return antwoord(request, { ok: false, status: 429 });

  const fouten = controleerOfferte(gegevens);
  if (fouten.length) return antwoord(request, { ok: false, fouten, status: 400 });

  try {
    const mail = bouwOfferteEmail(gegevens);
    await stuurMail(env, { to: [env.MAIL_TO], subject: mail.onderwerp, text: mail.tekst, reply_to: mail.antwoordAan });
    if (env.MAIL_BEVESTIGING === '1') {
      const b = bouwOfferteBevestiging(gegevens, { naam: 'APEX Detailing', telefoon: site.telefoon.weergave });
      if (b) {
        try {
          await stuurMail(env, { to: [b.aan], subject: b.onderwerp, text: b.tekst, reply_to: env.MAIL_TO });
        } catch (fout) {
          console.error('Bevestiging offerte niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
        }
      }
    }
    if (env.DB) await noteerGeslaagd(env.DB, bezoeker, 'aanvraag');
    return antwoord(request, { ok: true, status: 200 });
  } catch (fout) {
    console.error('Offerteaanvraag niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
    return antwoord(request, { ok: false, status: 502 });
  }
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
