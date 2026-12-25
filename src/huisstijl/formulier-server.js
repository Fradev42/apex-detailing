/* huisstijl:begin 961ead63407aff9f gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen */
/**
 * Antwoorden en mails van elke formulierfunctie (Cloudflare Pages Functions).
 */

/** E-mail versturen via Resend (https://resend.com). MAIL_DRYRUN = "1": niets versturen, wel "gelukt" antwoorden. */
export async function stuurMail(env, bericht) {
  if (env.MAIL_DRYRUN === '1') return;
  if (!env.RESEND_API_KEY || !env.MAIL_FROM) throw new Error('e-maildienst niet ingesteld');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, ...bericht }),
  });
  if (!res.ok) throw new Error(`e-maildienst antwoordde ${res.status}`);
}

const wilJson = (request) => (request.headers.get('Accept') || '').includes('application/json');

/**
 * Geeft de functie `antwoord(request, { ok, fouten, status })` van een formulier: JSON voor het script op de pagina,
 * een doorverwijzing of een eenvoudige foutpagina voor bezoekers zonder JavaScript.
 *  - naam: merknaam in de titel; telefoon: { weergave, link }
 *  - bedankt: pagina na verzenden; formulier: adres van het formulier; foutmeldingen: tekst per veld; stijl: PAGINASTIJL
 */
export function maakAntwoord({ naam, telefoon, bedankt, formulier, foutmeldingen, stijl }) {
  const foutPagina = (titel, items, status) => {
    const bel = telefoon.weergave ? `, of bel ons gerust op <a href="tel:${telefoon.link}">${telefoon.weergave}</a>` : '';
    const lijst = items.length ? `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '';
    const html = `<!doctype html><html lang="nl-BE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>${titel} | ${naam}</title>
<style>${stijl}</style></head>
<body><main><h1>${titel}</h1>${lijst}
<p>Ga terug naar het formulier om het aan te passen${bel}.</p>
<p><a class="knop" href="${formulier}" onclick="history.back();return false;">Terug naar het formulier</a></p></main></body></html>`;
    return new Response(html, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  };
  return (request, { ok, fouten = [], status }) => {
    if (wilJson(request)) {
      return new Response(JSON.stringify({ ok, fouten }), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
    }
    if (ok) return Response.redirect(new URL(bedankt, request.url).href, 303);
    if (fouten.length) return foutPagina('Enkele velden kloppen nog niet', fouten.map((v) => foutmeldingen[v] || v), status);
    return foutPagina('Het verzenden is niet gelukt', [], status);
  };
}
/* huisstijl:eind */
