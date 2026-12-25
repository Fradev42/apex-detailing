/**
 * Cloudflare Pages Function: POST /api/afspraak
 *
 * Ontvangt het afspraakformulier, controleert het en stuurt het als e-mail door.
 * De inhoud wordt niet opgeslagen en niet gelogd.
 *
 * Instellingen (Cloudflare Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY   (secret)  API-sleutel van de e-maildienst (Resend, https://resend.com)
 *   MAIL_FROM                  afzender op een geverifieerd domein, bv. "Website APEX Detailing <website@apexdetailing.be>"
 *   MAIL_TO                    ontvanger van de aanvragen (verplicht)
 *   MAIL_BEVESTIGING = "1"     ook een korte bevestiging sturen naar de aanvrager, als die een e-mailadres opgaf
 *   MAIL_DRYRUN = "1"          alleen voor lokaal testen: niets versturen, wel "gelukt" antwoorden
 */
import { uitgeschakeld, dienstUit } from '../../src/lib/onderdelen.js';
import { site } from '../../src/config.ts';
import { bezoekerSleutel, magProberen, noteerGeslaagd } from '../../src/lib/beveiliging.js';
import { leesFormulier, controleer, isSpam, bouwEmail, bouwBevestiging, FOUTMELDINGEN } from '../../src/lib/afspraak-logica.js';
import { maakAntwoord, stuurMail } from '../../src/huisstijl/formulier-server.js';
import { mailVanTekst } from '../../src/huisstijl/mail.js';
import { mailIngesteld } from '../../src/lib/mail.js';
import { PAGINASTIJL } from '../../src/huisstijl/paginastijl.js';

const BEDANKT = '/afspraak/bedankt/';

const antwoord = maakAntwoord({
  naam: site.naam, telefoon: site.telefoon, bedankt: BEDANKT, formulier: '/afspraak/#formulier', foutmeldingen: FOUTMELDINGEN, stijl: PAGINASTIJL,
});

const verstuur = (env, mail) => stuurMail(env, {
  to: [env.MAIL_TO],
  subject: mail.onderwerp,
  text: mail.tekst,
  ...(mail.antwoordAan ? { reply_to: mail.antwoordAan } : {}),
});

/** Bevestiging naar de aanvrager; een fout hierbij laat de aanvraag zelf niet mislukken. */
async function bevestig(env, gegevens) {
  if (env.MAIL_BEVESTIGING !== '1') return;
  const b = bouwBevestiging(gegevens, { naam: 'APEX Detailing', telefoon: site.telefoon.weergave });
  if (!b) return;
  try {
    await stuurMail(env, { to: [b.aan], subject: b.onderwerp, text: b.tekst, html: mailVanTekst(b.titel, b.tekst), reply_to: env.MAIL_TO });
  } catch (fout) {
    console.error('Bevestiging niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
  }
}

export async function onRequestPost({ request, env }) {
  // Enkel aanvragen van de eigen site aanvaarden.
  const herkomst = request.headers.get('Origin');
  if (herkomst && herkomst !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });

  let gegevens;
  try {
    gegevens = leesFormulier(await request.formData());
  } catch {
    return antwoord(request, { ok: false, status: 400 });
  }
  // Spam: doe alsof het gelukt is, maar verstuur niets.
  if (isSpam(gegevens)) return antwoord(request, { ok: true, status: 200 });

  // Limiet per bezoeker (zie src/lib/beveiliging.js), enkel als de database gekoppeld is.
  const bezoeker = env.DB ? await bezoekerSleutel(request) : '';
  if (env.DB && !(await magProberen(env.DB, bezoeker, 'aanvraag')).ok) {
    return antwoord(request, { ok: false, status: 429 });
  }

  const fouten = controleer(gegevens);
  if (!fouten.includes('dienst') && dienstUit(await uitgeschakeld(env.DB), gegevens.dienst)) fouten.push('dienst');
  if (fouten.length) return antwoord(request, { ok: false, fouten, status: 400 });

  try {
    if (!mailIngesteld(env)) throw new Error('e-maildienst niet ingesteld');
    await verstuur(env, bouwEmail(gegevens));
    await bevestig(env, gegevens);
    if (env.DB) await noteerGeslaagd(env.DB, bezoeker, 'aanvraag');
    return antwoord(request, { ok: true, status: 200 });
  } catch (fout) {
    // Nooit de inhoud van het formulier loggen, enkel de technische oorzaak.
    console.error('Afspraakaanvraag niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
    return antwoord(request, { ok: false, status: 502 });
  }
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
