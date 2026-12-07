// Nach dem Astro-Build: Web-App-Manifest + Service Worker erzeugen.
// Offline: Alle Seiten, Styles, Skripte, Schriften und Bilder werden beim ersten Besuch vorgeladen.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const DIST = path.resolve('dist');
const BASE = (process.env.BASE || '/TarifWerk/').replace(/\/?$/, '/');

const files = [];
const walk = (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else files.push(path.relative(DIST, p).split(path.sep).join('/'));
  }
};
walk(DIST);

const skip = (f) => /(^|\/)(sw\.js|robots\.txt|sitemap.*|manifest\.webmanifest)$/.test(f) || f.startsWith('og/') || /manrope-(cyrillic|greek|vietnamese)/.test(f) || f.endsWith('.map');
const precache = files.filter((f) => !skip(f)).map((f) => {
  if (f === 'index.html') return BASE;
  if (f.endsWith('/index.html')) return BASE + f.slice(0, -'index.html'.length);
  return BASE + f;
}).sort();

const hash = crypto.createHash('sha256');
for (const f of files.filter((f) => !skip(f)).sort()) hash.update(f).update(fs.readFileSync(path.join(DIST, f)));
const VERSION = 'tw-' + hash.digest('hex').slice(0, 12);

const manifest = {
  name: 'TarifWerk – Verträge prüfen lassen',
  short_name: 'TarifWerk',
  description: 'Persönliche Vertragsberatung: Internet, Strom, Gas, Solar, Wärmepumpe und mehr.',
  lang: 'de',
  start_url: BASE,
  scope: BASE,
  display: 'standalone',
  background_color: '#060b16',
  theme_color: '#060b16',
  icons: [
    { src: BASE + 'icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: BASE + 'tarifwerk-icon-512.png', sizes: '512x512', type: 'image/png' },
    { src: BASE + 'tarifwerk-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
  shortcuts: [
    { name: 'Vertrag prüfen lassen', url: BASE + 'anfrage/' },
    { name: 'Lockangebot-Rechner', url: BASE + 'rechner/' },
  ],
};
fs.writeFileSync(path.join(DIST, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));

const sw = `/* TarifWerk Service Worker – automatisch erzeugt (scripts/build-sw.mjs) */
const VERSION = ${JSON.stringify(VERSION)};
const BASE = ${JSON.stringify(BASE)};
const PRECACHE = ${JSON.stringify(precache)};
const OFFLINE = BASE + 'offline/';

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // Datensparmodus oder sehr langsames Netz: Fotos nicht vorab laden (Texte, Rechner, Styles schon).
    // Angesehene Fotos landen trotzdem im Speicher (siehe unten, „Speicher zuerst“).
    const c = self.navigator && self.navigator.connection;
    const lean = !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
    const list = lean ? PRECACHE.filter((u) => !/\\.(webp|avif|png|jpe?g)$/i.test(u)) : PRECACHE;
    // Dateien unter _astro/ tragen ihren Inhalt im Namen und ändern sich nie: aus der Vorversion übernehmen statt neu laden.
    const alt = [];
    for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('tw-')) alt.push(await caches.open(k));
    const ausAlt = async (u) => { for (const a of alt) { const r = await a.match(u); if (r) return r; } return null; };
    // Einzeln laden, damit eine fehlende Datei nicht alles abbricht.
    await Promise.allSettled(list.map(async (u) => {
      if (u.startsWith(BASE + '_astro/')) { const r = await ausAlt(u); if (r) return cache.put(u, r); }
      return cache.add(new Request(u, { cache: 'reload' }));
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('tw-')) await caches.delete(k);
    await self.clients.claim();
  })());
});

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;

  // Seiten: Netz zuerst (immer aktuell), offline aus dem Speicher.
  if (req.mode === 'navigate' || req.headers.get('accept')?.includes('text/html')) {
    e.respondWith((async () => {
      const cache = await caches.open(VERSION);
      try {
        const res = await Promise.race([fetch(req), timeout(4000)]);
        if (res && res.ok) cache.put(url.pathname, res.clone());
        return res;
      } catch {
        let path = url.pathname;
        if (!path.endsWith('/') && !/\\.[a-z0-9]+$/i.test(path)) path += '/';
        return (await cache.match(path, { ignoreSearch: true })) || (await cache.match(OFFLINE)) || Response.error();
      }
    })());
    return;
  }

  // Dateien (gehasht/unveränderlich): Speicher zuerst.
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch {
      return Response.error();
    }
  })());
});
`;
fs.writeFileSync(path.join(DIST, 'sw.js'), sw);

// Suchmaschinen: Vorschau-Version nicht indexieren. Mit INDEX=1 (echte Domain) robots.txt + sitemap.xml.
if (process.env.INDEX === '1') {
  const SITE = (process.env.SITE || 'https://www.tarifwerk.eu').replace(/\/$/, '');
  const seiten = files.filter((f) => f.endsWith('index.html') && !f.startsWith('offline/'))
    .map((f) => SITE + BASE + f.slice(0, -'index.html'.length)).sort();
  const heute = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + seiten.map((u) => `  <url><loc>${u}</loc><lastmod>${heute}</lastmod></url>`).join('\n') + '\n</urlset>\n');
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}${BASE}sitemap.xml\n`);
} else {
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}
console.log(`[sw] ${VERSION}: ${precache.length} Dateien vorgeladen, Manifest + robots.txt geschrieben (Base ${BASE})`);
