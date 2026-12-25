/**
 * Cloudflare Pages Function: POST /api/offerte
 *
 * Offerteaanvraag van een bedrijf (formulier op /bedrijven/). Wordt als e-mail doorgestuurd, niet opgeslagen en niet gelogd.
 * Gebruikt dezelfde instellingen als /api/afspraak: RESEND_API_KEY, MAIL_FROM, MAIL_TO, MAIL_BEVESTIGING, MAIL_DRYRUN.
 */
import { site } from '../../src/config.ts';
import { bezoekerSleutel, magProberen, noteerGeslaagd } from '../../src/lib/beveiliging.js';
import { leesOfferte, controleerOfferte, isSpam, bouwOfferteEmail, bouwOfferteBevestiging, FOUTMELDINGEN } from '../../src/lib/offerte-logica.js';
import { maakAntwoord, stuurMail } from '../../src/huisstijl/formulier-server.js';
import { mailVanTekst } from '../../src/huisstijl/mail.js';
import { mailIngesteld } from '../../src/lib/mail.js';
import { PAGINASTIJL } from '../../src/huisstijl/paginastijl.js';

const BEDANKT = '/bedrijven/bedankt/';

const antwoord = maakAntwoord({
  naam: site.naam, telefoon: site.telefoon, bedankt: BEDANKT, formulier: '/bedrijven/#offerte', foutmeldingen: FOUTMELDINGEN, stijl: PAGINASTIJL,
});

export async function onRequestPost({ request, env }) {
  const herkomst = request.headers.get('Origin');
  if (herkomst && herkomst !== new URL(request.url).origin) return new Response('Forbidden', { status: 403 });

  let gegevens;
  try {
    gegevens = leesOfferte(await request.formData());
  } catch {
    return antwoord(request, { ok: false, status: 400 });
  }
  if (isSpam(gegevens)) return antwoord(request, { ok: true, status: 200 });

  // Zelfde limiet per bezoeker als het afspraakformulier (soort 'aanvraag').
  const bezoeker = env.DB ? await bezoekerSleutel(request) : '';
  if (env.DB && !(await magProberen(env.DB, bezoeker, 'aanvraag')).ok) return antwoord(request, { ok: false, status: 429 });

  const fouten = controleerOfferte(gegevens);
  if (fouten.length) return antwoord(request, { ok: false, fouten, status: 400 });

  try {
    if (!mailIngesteld(env)) throw new Error('e-maildienst niet ingesteld');
    const mail = bouwOfferteEmail(gegevens);
    await stuurMail(env, { to: [env.MAIL_TO], subject: mail.onderwerp, text: mail.tekst, reply_to: mail.antwoordAan });
    if (env.MAIL_BEVESTIGING === '1') {
      const b = bouwOfferteBevestiging(gegevens, { naam: 'APEX Detailing', telefoon: site.telefoon.weergave });
      if (b) {
        try {
          await stuurMail(env, { to: [b.aan], subject: b.onderwerp, text: b.tekst, html: mailVanTekst(b.titel, b.tekst), reply_to: env.MAIL_TO });
        } catch (fout) {
          console.error('Bevestiging offerte niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
        }
      }
    }
    if (env.DB) await noteerGeslaagd(env.DB, bezoeker, 'aanvraag');
    return antwoord(request, { ok: true, status: 200 });
  } catch (fout) {
    console.error('Offerteaanvraag niet verstuurd:', fout instanceof Error ? fout.message : 'onbekend');
    return antwoord(request, { ok: false, status: 502 });
  }
}

export const onRequest = () => new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
