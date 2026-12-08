/**
 * Vergelijkt twee geheimen (wachtwoord, agendasleutel) in constante tijd, zodat een aanvaller
 * niet aan de antwoordtijd kan meten hoeveel tekens al juist zijn. Beide kanten worden eerst
 * gehasht, zodat ook de lengte niets verraadt.
 */
export async function geheimGelijk(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  const ua = new Uint8Array(x);
  const ub = new Uint8Array(y);
  let verschil = 0;
  for (let i = 0; i < ua.length; i++) verschil |= ua[i] ^ ub[i];
  return verschil === 0;
}
