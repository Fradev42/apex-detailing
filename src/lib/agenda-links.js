/**
 * "Zet in je agenda"-links voor klanten: Google Agenda, Outlook.com en een .ics-bestand
 * (Apple Agenda, Outlook op pc, andere apps). Gedeeld door de planner (browser) en de mails (server).
 */

/** Lokale Belgische tijd naar UTC (houdt rekening met zomer- en wintertijd). */
export function naarUtc(datum, minuten) {
  const [j, m, d] = datum.split('-').map(Number);
  const gok = Date.UTC(j, m - 1, d, 0, minuten);
  const delen = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
    .formatToParts(new Date(gok))
    .reduce((o, p) => ((o[p.type] = p.value), o), {});
  const alsLokaal = Date.UTC(+delen.year, +delen.month - 1, +delen.day, +delen.hour, +delen.minute);
  return new Date(gok - (alsLokaal - gok));
}

const compact = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const isoZ = (d) => d.toISOString().replace(/\.\d{3}/, '');

/** Blok voor de agenda van de klant: een kort item op het startuur, zodat ons tijdslot er niet in staat. */
export const klantBlok = (b) => ({ ...b, eind: b.start + 30 });

/** Titel en omschrijving van één agenda-item voor de klant. */
export function klantItem(dienstNaam, blok, i, totaal) {
  const deel = totaal > 1 ? ` (deel ${i + 1} van ${totaal})` : '';
  return {
    titel: `APEX Detailing: ${dienstNaam}${deel}`,
    omschrijving: `${dienstNaam} door APEX Detailing aan huis.${blok.soort === 'buiten' ? ' Voor de uren na 18 uur rekenen we het dubbele uurtarief.' : ''} Dit is het startuur: we laten je weten wanneer je wagen klaar is. Zorg dat de wagen bereikbaar is.`,
  };
}

/** Link die Google Agenda opent met het item al ingevuld. */
export function googleLink(blok, { titel, omschrijving = '', plaats = '' }) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: titel,
    dates: `${compact(naarUtc(blok.datum, blok.start))}/${compact(naarUtc(blok.datum, blok.eind))}`,
    details: omschrijving,
    location: plaats,
    ctz: 'Europe/Brussels',
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** Link die Outlook.com (persoonlijk account) opent met het item al ingevuld. */
export function outlookLink(blok, { titel, omschrijving = '', plaats = '' }) {
  const q = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: titel,
    startdt: isoZ(naarUtc(blok.datum, blok.start)),
    enddt: isoZ(naarUtc(blok.datum, blok.eind)),
    body: omschrijving,
    location: plaats,
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`;
}

/** Adres van het .ics-bestand met alle delen van één boeking. */
export const icsLink = (id) => `/api/mijn-afspraak?id=${encodeURIComponent(id)}`;

export const isBoekingId = (id) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(String(id));
