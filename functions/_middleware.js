/**
 * Verbergt onderdelen die in /beheer/ uitgeschakeld zijn (zie src/lib/onderdelen.js):
 * - de pagina zelf geeft de 404-pagina;
 * - elk element met data-onderdeel="<id>" verdwijnt (menu, kaarten, prijslijst, planner…);
 * - losse links naar de pagina worden gewone tekst;
 * - links naar de planner met die dienst vooraf gekozen gaan naar de gewone planner;
 * - de sitemap laat de pagina weg.
 *
 * Daarnaast: staat SITE_URL (of anders site.url in src/config.ts) op een eigen domein, dan stuurt de site het pages.dev-adres en het adres
 * zonder www met een 301 door naar dat domein (src/lib/domein.js).
 */
import { uitgeschakeld, padUit, ONDERDELEN } from '../src/lib/onderdelen.js';
import { doorsturenNaar } from '../src/lib/domein.js';
import { site } from '../src/config.ts';

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  if (request.method !== 'GET' && request.method !== 'HEAD') return next();

  const doel = doorsturenNaar(url, env.SITE_URL || site.url);
  if (doel) return Response.redirect(doel, 301);

  if (url.pathname.startsWith('/beheer') || url.pathname.startsWith('/api/')) return next();

  const uit = await uitgeschakeld(env.DB);
  if (!uit.length) return next();

  const pad = url.pathname.endsWith('/') ? url.pathname : `${url.pathname}/`;
  if (padUit(uit, pad)) {
    const pagina = await env.ASSETS.fetch(new URL('/404.html', url));
    return new Response(pagina.body, { status: 404, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }

  // Zonder voorwaardelijke koppen: anders antwoordt de server "304, niet gewijzigd" en toont de
  // browser een oude kopie waarin het onderdeel nog staat.
  const kale = new Headers(request.headers);
  kale.delete('If-None-Match');
  kale.delete('If-Modified-Since');
  const antwoord = await next(new Request(request, { headers: kale }));
  const type = antwoord.headers.get('Content-Type') || '';
  const paden = ONDERDELEN.filter((o) => uit.includes(o.id)).map((o) => o.pad);

  if (url.pathname === '/sitemap.xml') {
    const tekst = await antwoord.text();
    const schoon = tekst.split('\n').filter((r) => !paden.some((p) => r.includes(`${p}</loc>`))).join('\n');
    return new Response(schoon, { status: antwoord.status, headers: zonderCache(antwoord.headers) });
  }
  if (!type.includes('text/html')) return antwoord;

  let rewriter = new HTMLRewriter();
  for (const id of uit) rewriter = rewriter.on(`[data-onderdeel="${id}"]`, { element: (e) => e.remove() });
  for (const p of paden) rewriter = rewriter.on(`a[href="${p}"], a[href^="${p}#"]`, { element: (e) => e.removeAndKeepContent() });
  // Knoppen "plan deze beurt" naar een uitgeschakelde dienst: gewoon naar de planner, zonder vooraf gekozen dienst.
  for (const o of ONDERDELEN.filter((o) => o.slug && uit.includes(o.id))) {
    rewriter = rewriter.on(`a[href="/afspraak/?dienst=${o.slug}"]`, { element: (e) => e.setAttribute('href', '/afspraak/') });
  }
  const nieuw = rewriter.transform(antwoord);
  return new Response(nieuw.body, { status: nieuw.status, headers: zonderCache(nieuw.headers) });
}

function zonderCache(koppen) {
  const kop = new Headers(koppen);
  kop.delete('ETag');
  kop.delete('Last-Modified');
  kop.delete('Content-Length');
  kop.set('Cache-Control', 'no-store');
  return kop;
}

