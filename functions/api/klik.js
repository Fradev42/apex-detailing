/**
 * POST /api/klik (JSON { soort, pagina, bron }): telt een klik op WhatsApp, bellen of mailen. Zie src/lib/kliks.js.
 * De site stuurt dit met navigator.sendBeacon (src/layouts/Base.astro). Antwoordt altijd 204.
 */
import { SOORTEN, telKlik } from '../../src/lib/kliks.js';
import { vandaagInBelgie } from '../../src/lib/planning.js';

const leeg = () => new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (herkomst && herkomst !== new URL(request.url).origin) return leeg();
  if (!env.DB) return leeg();
  let invoer;
  try { invoer = JSON.parse((await request.text()).slice(0, 500)); } catch { return leeg(); }
  if (!invoer || !(invoer.soort in SOORTEN)) return leeg();
  try { await telKlik(env.DB, vandaagInBelgie(), invoer.soort, invoer.pagina, invoer.bron); } catch (e) { console.error('Klik niet geteld:', e instanceof Error ? e.message : 'onbekend'); }
  return leeg();
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
