/**
 * Telt klikken op WhatsApp, bellen en mailen, per dag, soort en pagina (tabel "kliks" in D1).
 * Geen persoonsgegevens: enkel het aantal. Zo zie je in /beheer/?herkomst welke pagina's contact opleveren,
 * ook als de klant daarna via WhatsApp boekt in plaats van via de planner.
 */
export const SOORTEN = { whatsapp: 'WhatsApp', bel: 'Bellen', mail: 'Mailen' };

let klaar = false;
async function zorgVoorTabel(db) {
  if (klaar) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS kliks (
    dag TEXT NOT NULL, soort TEXT NOT NULL, pagina TEXT NOT NULL, aantal INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dag, soort, pagina))`).run();
  klaar = true;
}

/** Enkel een pad op de eigen site, zonder query, kort. */
export const schoonPad = (p) => {
  const pad = String(p ?? '').split(/[?#]/)[0];
  return /^\/[a-z0-9\-/]{0,100}$/i.test(pad) ? pad : '/';
};

export async function telKlik(db, dag, soort, pagina) {
  await zorgVoorTabel(db);
  await db.prepare(`INSERT INTO kliks (dag, soort, pagina, aantal) VALUES (?, ?, ?, 1)
    ON CONFLICT (dag, soort, pagina) DO UPDATE SET aantal = aantal + 1`).bind(dag, soort, schoonPad(pagina)).run();
  // Bewaartermijn: 13 maanden is genoeg om seizoenen te vergelijken.
  if (Math.random() < 0.02) await db.prepare('DELETE FROM kliks WHERE dag < ?').bind(new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10)).run();
}

export async function klikOverzicht(db, vanaf) {
  await zorgVoorTabel(db);
  const { results } = await db.prepare('SELECT soort, pagina, SUM(aantal) AS aantal FROM kliks WHERE dag >= ? GROUP BY soort, pagina ORDER BY aantal DESC').bind(vanaf).all();
  return results;
}
