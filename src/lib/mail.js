/**
 * E-mail versturen via Resend (https://resend.com). Instellingen in Cloudflare Pages:
 *   RESEND_API_KEY (secret), MAIL_FROM, MAIL_TO. MAIL_DRYRUN = "1" om lokaal niets te versturen.
 */
export const mailIngesteld = (env) => env.MAIL_DRYRUN === '1' || Boolean(env.RESEND_API_KEY && env.MAIL_FROM && env.MAIL_TO);

export async function stuurMail(env, bericht) {
  if (env.MAIL_DRYRUN === '1') return;
  if (!mailIngesteld(env)) throw new Error('e-maildienst niet ingesteld');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, ...bericht }),
  });
  if (!res.ok) throw new Error(`e-maildienst antwoordde ${res.status}`);
}

/** Base64 van tekst (voor bijlagen), werkt in Workers en Node. */
export const base64 = (tekst) => btoa(String.fromCharCode(...new TextEncoder().encode(tekst)));
