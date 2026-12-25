/**
 * E-mail versturen via Resend (https://resend.com). Instellingen in Cloudflare Pages:
 *   RESEND_API_KEY (secret), MAIL_FROM, MAIL_TO. MAIL_DRYRUN = "1" om lokaal niets te versturen.
 */
export { stuurMail } from '../huisstijl/formulier-server.js';

export const mailIngesteld = (env) => env.MAIL_DRYRUN === '1' || Boolean(env.RESEND_API_KEY && env.MAIL_FROM && env.MAIL_TO);

/** Base64 van tekst (voor bijlagen), werkt in Workers en Node. */
export const base64 = (tekst) => btoa(String.fromCharCode(...new TextEncoder().encode(tekst)));
