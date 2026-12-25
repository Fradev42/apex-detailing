/* huisstijl:begin a7c0faefde7ef937 gegenereerd uit apex-detailing/huisstijl, niet met de hand aanpassen */
export const MAILKLEUR = {
  "achtergrond": "#f6f5f1",
  "kaart": "#ffffff",
  "tekst": "#141a17",
  "zacht": "#46504a",
  "accent": "#1f3a2e",
  "lijn": "#dcdad2"
};

/** Merknaam naast APEX, bovenaan de mail. */
const MERKREGEL = "DETAILING";

/**
 * Opmaak van elke mail van APEX: logo, witte kaart, knoppen. Alles inline, voor mailprogramma's.
 */
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const LETTER = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

/** Alinea in de HTML-mail. */
export const p = (inhoud, extra = '') => `<p style="margin:0 0 14px;${LETTER};font-size:15px;line-height:1.55;color:${MAILKLEUR.tekst};${extra}">${inhoud}</p>`;
export const vetteLijst = (items, extra = '') => `<ul style="margin:0 0 16px;padding-left:20px;${LETTER};font-size:15px;line-height:1.55;font-weight:700;color:${MAILKLEUR.tekst};${extra}">${items}</ul>`;

/** Opvallend kadertje voor wat de klant zeker moet lezen. */
export const nadruk = (tekst) => `<p style="margin:0 0 18px;padding:12px 16px;background:#f3f8f5;border-left:4px solid ${MAILKLEUR.accent};${LETTER};font-size:15px;line-height:1.55;font-weight:600;color:${MAILKLEUR.tekst}">${esc(tekst)}</p>`;

/** Omkadering van elke mail: logo, witte kaart, huisstijl. */
export function mailOpmaak({ titel, inhoud, merkregel = MERKREGEL }) {
  const k = MAILKLEUR;
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(titel)}</title></head>`
    + `<body style="margin:0;padding:0;background:${k.achtergrond}">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${k.achtergrond}"><tr><td align="center" style="padding:24px 12px">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">`
    + `<tr><td style="padding:0 4px 16px;${LETTER};font-size:20px;font-weight:800;letter-spacing:.5px;color:${k.accent}">APEX <span style="font-size:11px;font-weight:600;letter-spacing:3px;color:${k.zacht}">${esc(merkregel)}</span></td></tr>`
    + `<tr><td style="background:${k.kaart};border:1px solid ${k.lijn};border-top:4px solid ${k.accent};border-radius:12px;padding:28px 24px">`
    + `<h1 style="margin:0 0 16px;${LETTER};font-size:22px;line-height:1.3;color:${k.tekst}">${esc(titel)}</h1>`
    + inhoud
    + `</td></tr></table></td></tr></table></body></html>`;
}

/** Knop die ook in Outlook en Gmail als knop verschijnt (tabel met achtergrondkleur). */
export function mailKnop(href, label, { primair = false } = {}) {
  const k = MAILKLEUR;
  const vlak = primair ? k.accent : k.kaart;
  const kleur = primair ? '#ffffff' : k.accent;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 8px 0"><tr>`
    + `<td style="background:${vlak};border:2px solid ${k.accent};border-radius:999px">`
    + `<a href="${esc(href)}" target="_blank" style="display:inline-block;padding:11px 20px;${LETTER};font-size:15px;font-weight:700;line-height:1;color:${kleur};text-decoration:none;border-radius:999px">${esc(label)}</a>`
    + `</td></tr></table>`;
}

/** Zet een eenvoudige tekstmail (alinea's gescheiden door een lege regel) om naar dezelfde huisstijl. */
export const mailVanTekst = (titel, tekst) => mailOpmaak({
  titel,
  inhoud: tekst.trim().split(/\n{2,}/).map((a) => p(esc(a).replace(/\n/g, '<br>'))).join(''),
});
/* huisstijl:eind */
