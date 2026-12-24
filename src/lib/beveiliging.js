/**
 * Bescherming van de boekings- en aanvraagformulieren tegen scripts die de agenda volboeken.
 *
 * Drie lagen, alle drie zonder cookies:
 * 1. Limiet per bezoeker (IP-adres, enkel als gehashte sleutel bewaard en na 24 uur gewist):
 *    een paar pogingen per kwartier en een paar geslaagde boekingen per dag.
 * 2. Limiet per telefoonnummer: hoogstens een paar komende afspraken op hetzelfde nummer.
 * 3. Optioneel Cloudflare Turnstile (gratis, geen cookies): actief zodra TURNSTILE_SITEKEY en
 *    TURNSTILE_SECRET ingesteld zijn in Cloudflare Pages. Zonder die twee wordt de controle overgeslagen.
 */

export const LIMIETEN = {
  // Pogingen (geslaagd of niet) per bezoeker binnen het venster.
  pogingen: { aantal: 6, minuten: 15 },
  // Geslaagde boekingen per bezoeker per 24 uur.
  boekingenPerDag: 3,
  // Komende afspraken op hetzelfde telefoonnummer.
  perTelefoon: 2,
};

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS pogingen (sleutel TEXT NOT NULL, soort TEXT NOT NULL, tijd INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS pogingen_sleutel ON pogingen (sleutel, soort, tijd)',
];

let schemaKlaar = false;
async function zorgVoorSchema(db) {
  if (schemaKlaar) return;
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
  schemaKlaar = true;
}

/** Gehashte sleutel van het IP-adres: het adres zelf wordt nooit opgeslagen. */
export async function bezoekerSleutel(request) {
  const ip = request.headers.get('CF-Connecting-IP') || 'onbekend';
  const data = new TextEncoder().encode(`apex-detailing|${ip}`);
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return [...hash.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Registreert een poging en zegt of de bezoeker nog mag.
 * soort: 'boeken' of 'aanvraag'. Geeft { ok: true } of { ok: false, reden: 'te-veel-pogingen' | 'te-veel-boekingen' }.
 */
export async function magProberen(db, sleutel, soort, nu = Date.now()) {
  await zorgVoorSchema(db);
  const dag = nu - 24 * 60 * 60 * 1000;
  const venster = nu - LIMIETEN.pogingen.minuten * 60 * 1000;
  await db.prepare('DELETE FROM pogingen WHERE tijd < ?').bind(dag).run();
  const { results } = await db.prepare(`
    SELECT
      SUM(CASE WHEN soort = ? AND tijd >= ? THEN 1 ELSE 0 END) AS pogingen,
      SUM(CASE WHEN soort = ? THEN 1 ELSE 0 END) AS geslaagd
    FROM pogingen WHERE sleutel = ?`).bind(soort, venster, `${soort}:ok`, sleutel).all();
  const r = results[0] || {};
  if ((r.geslaagd || 0) >= LIMIETEN.boekingenPerDag) return { ok: false, reden: 'te-veel-boekingen' };
  if ((r.pogingen || 0) >= LIMIETEN.pogingen.aantal) return { ok: false, reden: 'te-veel-pogingen' };
  await db.prepare('INSERT INTO pogingen (sleutel, soort, tijd) VALUES (?, ?, ?)').bind(sleutel, soort, nu).run();
  return { ok: true };
}

/** Na een geslaagde boeking of aanvraag: telt mee voor de daglimiet. */
export async function noteerGeslaagd(db, sleutel, soort, nu = Date.now()) {
  await zorgVoorSchema(db);
  await db.prepare('INSERT INTO pogingen (sleutel, soort, tijd) VALUES (?, ?, ?)').bind(sleutel, `${soort}:ok`, nu).run();
}

/** Enkel de cijfers, zodat "0470 12 34 56" en "+32 470 123456" hetzelfde nummer zijn. */
export function telefoonSleutel(t) {
  let cijfers = String(t || '').replace(/\D/g, '');
  if (cijfers.startsWith('0032')) cijfers = cijfers.slice(4);
  else if (cijfers.startsWith('32') && cijfers.length >= 10) cijfers = cijfers.slice(2);
  return cijfers.replace(/^0+/, '');
}

/** Aantal komende afspraken (groepen) op dit telefoonnummer. */
/* Bezoeken die het team zelf inplant, tellen niet mee: zo'n klant moet nog gewoon online kunnen boeken. */
export async function komendePerTelefoon(db, telefoon, vanaf) {
  const sleutel = telefoonSleutel(telefoon);
  if (!sleutel) return 0;
  const { results } = await db
    .prepare("SELECT DISTINCT groep, telefoon FROM boekingen WHERE status IN ('aangevraagd', 'bevestigd') AND soort <> 'blokkering' AND dienst <> 'cc-bezoek' AND datum >= ? AND telefoon IS NOT NULL")
    .bind(vanaf)
    .all();
  return results.filter((r) => telefoonSleutel(r.telefoon) === sleutel).length;
}

export const turnstileActief = (env) => Boolean(env.TURNSTILE_SITEKEY && env.TURNSTILE_SECRET);

/** Controleert het Turnstile-token aan de serverkant. Zonder instellingen: altijd ok. */
export async function turnstileOk(env, token, request) {
  if (!turnstileActief(env)) return true;
  if (!token) return false;
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', String(token));
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.append('remoteip', ip);
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const data = await res.json();
    return data.success === true;
  } catch {
    // Turnstile onbereikbaar: liever een boeking doorlaten dan iedereen blokkeren; de limieten blijven gelden.
    console.error('Turnstile-controle mislukt');
    return true;
  }
}
