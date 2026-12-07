// Nach dem Astro-Build: Vorschaubilder für geteilte Links (WhatsApp, Facebook, LinkedIn …) erzeugen.
// Für jede Seite ein 1200×630-Bild mit Original-Logo, Seitentitel und Google-Bewertung,
// dazu die passenden og:/twitter:-Tags in der HTML-Datei. Läuft ohne externe Dienste.
import fs from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import sharp from 'sharp';

const DIST = path.resolve('dist');
const BASE = (process.env.BASE || '/TarifWerk/').replace(/\/?$/, '/');
const SITE = (process.env.SITE || 'https://pyn7r68zsg-lgtm.github.io').replace(/\/$/, '');
const OUT = path.join(DIST, 'og');
fs.mkdirSync(OUT, { recursive: true });

// Bewertung wie auf www.tarifwerk.eu (src/lib/site.ts)
const siteTs = fs.readFileSync('src/lib/site.ts', 'utf8');
const rating = siteTs.match(/rating:\s*'([^']+)'/)?.[1] || '4,9';
const reviews = siteTs.match(/reviews:\s*(\d+)/)?.[1] || '28';

const font = (w) => fs.readFileSync(`node_modules/@fontsource/manrope/files/manrope-latin-${w}-normal.woff`);
const fonts = [500, 700, 800].map((weight) => ({ name: 'Manrope', data: font(weight), weight, style: 'normal' }));

// Original-Logo, nur verkleinert (Design unverändert)
const dataUri = async (file, height) => 'data:image/png;base64,' + (await sharp(file).resize({ height }).png().toBuffer()).toString('base64');
const zeichen = await dataUri('src/assets/tarifwerk-zeichen.png', 150);
const schriftzug = await dataUri('src/assets/tarifwerk-schriftzug.png', 84);
const zeichenRatio = 749 / 578, schriftzugRatio = 959 / 169;
const arrow = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>').toString('base64');
// Echte Fotos von www.tarifwerk.eu für Berater- und Leistungsseiten
const leistungen = JSON.parse(fs.readFileSync('src/data/leistungen.json', 'utf8')).items;
const photoFor = async (route) => {
  const [, a, b] = route.split('/');
  let file = null;
  if (a === 'berater' && b) file = `src/assets/img/berater/${b}.webp`;
  const thema = a === 'leistungen' ? b : a === 'ratgeber' ? ({ 'grundversorgung-strom-kuendigen': 'strom-gas', 'handyvertrag-internet-kuendigen-fristen': 'internet-glasfaser-tv', 'photovoltaik-angebot-pruefen': 'solar-photovoltaik' })[b] : null;
  if (thema) { const L = leistungen.find((x) => x.slug === thema); if (L?.image?.src) file = 'src/assets/img/leistungen/' + L.image.src.split('/').pop(); }
  if (!file || !fs.existsSync(file)) return null;
  const round = a === 'berater';
  const buf = await sharp(file).resize(round ? { width: 600, height: 600, fit: 'cover', position: 'attention' } : { width: 960, height: 1260, fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
  return { round, src: 'data:image/jpeg;base64,' + buf.toString('base64') };
};
const star = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#f5c451" d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>').toString('base64');

const files = [];
const walk = (dir) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) { if (f !== 'og' && f !== '_astro') walk(p); } else if (f === 'index.html') files.push(p); } };
walk(DIST);

const eyebrowFor = (route) => {
  if (route === '/') return 'Persönliche Vertragsberatung';
  const first = route.split('/')[1];
  return ({ leistungen: 'Leistungen', berater: 'Berater', beratung: 'Beratung vor Ort', ratgeber: 'Ratgeber', rechner: 'Rechner', karriere: 'Karriere', aktuell: 'Markt aktuell' })[first] || 'TarifWerk';
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unesc = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

const h = (type, style, children) => ({ type, props: { style, children } });
const img = (src, style) => ({ type: 'img', props: { src, style } });

let n = 0;
for (const file of files) {
  const rel = path.relative(DIST, path.dirname(file)).split(path.sep).join('/');
  const route = '/' + (rel ? rel + '/' : '');
  if (route === '/offline/') continue;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('property="og:image"')) continue;
  const full = unesc(html.match(/<title>([^<]*)<\/title>/)?.[1] || 'TarifWerk');
  const parts = full.split(/\s[|–]\s/).map((x) => x.trim()).filter(Boolean);
  const title = (parts[0] === 'TarifWerk' && parts[1]) ? parts[1] : (parts[0] || 'TarifWerk');
  const photo = await photoFor(route);
  const size = (photo ? [44, 54, 64] : [50, 60, 72])[title.length > 70 ? 0 : title.length > 46 ? 1 : 2];
  const bild = !photo ? [] : photo.round
    ? [h('div', { position: 'absolute', right: 80, top: 150, display: 'flex', width: 300, height: 300, borderRadius: 150, padding: 6, backgroundImage: 'linear-gradient(140deg, #8bb8ff, #215ee6 55%, rgba(217,184,119,.8))' }, [img(photo.src, { width: 288, height: 288, borderRadius: 144 })])]
    : [img(photo.src, { position: 'absolute', right: 0, top: 0, width: 480, height: 630 }),
       h('div', { position: 'absolute', right: 0, top: 0, display: 'flex', width: 480, height: 630, backgroundImage: 'linear-gradient(90deg, #060b16 0%, rgba(6,11,22,.55) 35%, rgba(6,11,22,0) 70%)' }, [])];

  const tree = h('div', {
    width: 1200, height: 630, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '64px 72px',
    backgroundColor: '#060b16', fontFamily: 'Manrope', color: '#fff',
    backgroundImage: 'radial-gradient(circle at 88% 8%, rgba(79,141,255,.55), rgba(6,11,22,0) 46%), radial-gradient(circle at 4% 100%, rgba(217,184,119,.20), rgba(6,11,22,0) 40%)',
  }, [
    ...bild,
    h('div', { display: 'flex', alignItems: 'center', gap: 18 }, [
      img(zeichen, { height: 62, width: Math.round(62 * zeichenRatio) }),
      img(schriftzug, { height: 38, width: Math.round(38 * schriftzugRatio) }),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: 22 }, [
      h('div', { display: 'flex', alignItems: 'center', gap: 14, fontSize: 24, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: '#8bb8ff' }, [
        h('div', { display: 'flex', width: 40, height: 3, backgroundColor: '#4f8dff', borderRadius: 2 }, []),
        eyebrowFor(route),
      ]),
      h('div', { display: 'flex', fontSize: size, fontWeight: 800, lineHeight: 1.06, letterSpacing: -2, maxWidth: photo ? (photo.round ? 640 : 620) : 1000 }, title),
    ]),
    h('div', { display: 'flex', alignItems: 'center', justifyContent: 'space-between' }, [
      h('div', { display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 700, color: '#dfe7f3' }, [
        img(star, { width: 30, height: 30 }),
        `${rating} von 5 · ${reviews} Google-Bewertungen`,
      ]),
      h('div', { display: 'flex', alignItems: 'center', height: 64, padding: '0 30px', borderRadius: 999, fontSize: 25, fontWeight: 800, color: '#fff',
        gap: 12, backgroundImage: 'linear-gradient(180deg, #3370ec, #1c50d0)', boxShadow: '0 10px 40px -8px rgba(79,141,255,.7)' }, ['Kostenlos prüfen lassen', img(arrow, { width: 26, height: 26 })]),
    ]),
  ]);

  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  const name = (rel ? rel.replace(/\//g, '-') : 'start') + '.jpg';
  await sharp(png).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, name));

  const pageUrl = SITE + BASE + (rel ? rel + '/' : '');
  const imgUrl = SITE + BASE + 'og/' + name;
  const tags = [
    `<meta property="og:url" content="${esc(pageUrl)}">`,
    `<meta property="og:site_name" content="TarifWerk">`,
    `<meta property="og:image" content="${esc(imgUrl)}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(title)} – TarifWerk">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:image" content="${esc(imgUrl)}">`,
  ].join('');
  html = html.replace('</head>', tags + '</head>');
  fs.writeFileSync(file, html);
  n++;
}
console.log(`[og] ${n} Vorschaubilder erzeugt (${SITE}${BASE}og/)`);
