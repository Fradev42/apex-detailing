import type { APIRoute } from 'astro';
import { site, realisatiesKlaar } from '../config';
import { diensten } from '../data/diensten';
import { steden } from '../data/steden';
import { tips } from '../data/tips';

const paginas = [
  '/', '/diensten/', ...diensten.map((d) => `/diensten/${d.slug}/`), '/prijzen/',
  '/bedrijven/', '/werkgebied/', ...steden.map((s) => `/werkgebied/${s.slug}/`), '/tips/', ...tips.map((t) => `/tips/${t.slug}/`), ...(realisatiesKlaar ? ['/realisaties/'] : []), '/over-ons/', '/afspraak/', '/privacy/',
];

export const GET: APIRoute = () => {
  const urls = paginas.map((p) => `  <url><loc>${new URL(p, site.url).href}</loc></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
