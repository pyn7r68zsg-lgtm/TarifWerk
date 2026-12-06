// Zentrale Firmendaten. Alles, was hier steht, stammt von www.tarifwerk.eu.
export const SITE = {
  name: 'TarifWerk',
  phone: '+49 157 82301076',
  phoneHref: 'tel:+4915782301076',
  whatsapp: '4915782301076',
  email: 'kontakt@tarifwerk.eu',
  hours: 'Täglich 8 bis 22 Uhr',
  rating: '4,9',
  reviews: 28,
  googleReviews: 'https://share.google/lihCRxSOSn7GULTHU',
  live: 'https://www.tarifwerk.eu',
};

// Chatwoot Cloud: Website-Token hier eintragen (Chatwoot > Einstellungen > Posteingänge > Website > Konfiguration).
// Leer = kein Chat-Widget, die Seite bleibt komplett ohne Fremd-Skripte.
export const CHATWOOT = {
  baseUrl: 'https://app.chatwoot.com',
  websiteToken: '',
};

const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/');

/** Interner Link mit Base-Pfad (GitHub Pages: /TarifWerk/). */
export function url(path = '/'): string {
  if (/^(https?:|mailto:|tel:|#)/.test(path)) return path;
  const [p, rest = ''] = path.split(/(?=[?#])/);
  let clean = p.replace(/^\//, '');
  if (clean && !/\.[a-z0-9]+$/i.test(clean) && !clean.endsWith('/')) clean += '/';
  return BASE + clean + rest;
}

export function wa(text: string): string {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function mailto(subject: string, body = ''): string {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
}
