/**
 * Telt klikken op WhatsApp, bellen en mailen, per dag, soort en pagina (tabel "kliks" in D1).
 * Geen persoonsgegevens: enkel het aantal. Zo zie je in /beheer/?herkomst welke pagina's contact opleveren,
 * ook als de klant daarna via WhatsApp boekt in plaats van via de planner.
 * Daarnaast het aantal per dag, soort en kanaal (tabel "klik_kanalen"): zo zie je wat de advertenties opleveren.
 */
export const SOORTEN = { whatsapp: 'WhatsApp', bel: 'Bellen', mail: 'Mailen' };

let klaar = false;
async function zorgVoorTabel(db) {
  if (klaar) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS kliks (
    dag TEXT NOT NULL, soort TEXT NOT NULL, pagina TEXT NOT NULL, aantal INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dag, soort, pagina))`).run();
  await db.prepare(`CREATE TABLE IF NOT EXISTS klik_kanalen (
    dag TEXT NOT NULL, soort TEXT NOT NULL, kanaal TEXT NOT NULL, aantal INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (dag, soort, kanaal))`).run();
  klaar = true;
}

/** Enkel een pad op de eigen site, zonder query, kort. */
export const schoonPad = (p) => {
  const pad = String(p ?? '').split(/[?#]/)[0];
  return /^\/[a-z0-9\-/]{0,100}$/i.test(pad) ? pad : '/';
};

const KANALEN = ['direct', 'google', 'google-ads', 'google-profiel', 'kaart', 'collection-care', 'andere-zoekmachine'];

/** Kanaal uit de bron van het bezoek ("google-ads | /prijzen/"). Een vaste lijst: wat we niet kennen, telt als "andere". */
export const schoonKanaal = (bron) => {
  const kanaal = String(bron ?? '').split('|')[0].trim();
  if (!kanaal) return 'onbekend';
  if (kanaal.startsWith('sociale-media')) return 'sociale-media';
  return KANALEN.includes(kanaal) ? kanaal : 'andere';
};

export async function telKlik(db, dag, soort, pagina, bron) {
  await zorgVoorTabel(db);
  await db.prepare(`INSERT INTO kliks (dag, soort, pagina, aantal) VALUES (?, ?, ?, 1)
    ON CONFLICT (dag, soort, pagina) DO UPDATE SET aantal = aantal + 1`).bind(dag, soort, schoonPad(pagina)).run();
  await db.prepare(`INSERT INTO klik_kanalen (dag, soort, kanaal, aantal) VALUES (?, ?, ?, 1)
    ON CONFLICT (dag, soort, kanaal) DO UPDATE SET aantal = aantal + 1`).bind(dag, soort, schoonKanaal(bron)).run();
  // Bewaartermijn: 13 maanden is genoeg om seizoenen te vergelijken.
  if (Math.random() < 0.02) {
    const grens = new Date(Date.now() - 400 * 864e5).toISOString().slice(0, 10);
    await db.batch(['kliks', 'klik_kanalen'].map((t) => db.prepare(`DELETE FROM ${t} WHERE dag < ?`).bind(grens)));
  }
}

export async function klikOverzicht(db, vanaf) {
  await zorgVoorTabel(db);
  const { results } = await db.prepare('SELECT soort, pagina, SUM(aantal) AS aantal FROM kliks WHERE dag >= ? GROUP BY soort, pagina ORDER BY aantal DESC').bind(vanaf).all();
  return results;
}

export async function klikPerKanaal(db, vanaf) {
  await zorgVoorTabel(db);
  const { results } = await db.prepare('SELECT soort, kanaal, SUM(aantal) AS aantal FROM klik_kanalen WHERE dag >= ? GROUP BY soort, kanaal ORDER BY aantal DESC').bind(vanaf).all();
  return results;
}
