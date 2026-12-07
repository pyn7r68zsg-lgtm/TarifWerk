// Nach dem Astro-Build: Die große Überschrift im ersten Bildschirm jeder Seite schon im HTML in Wörter zerlegen.
// Die Wörter gleiten dann per CSS herein (src/styles/global.css, „Erster Bildschirm“), ohne auf das
// Animations-Skript zu warten: Die Überschrift ist sofort sichtbar, auch bei langsamem Netz und ohne JavaScript.
// Das Skript (src/scripts/motion.ts) erkennt bereits zerlegte Überschriften an data-split-done und lässt sie in Ruhe.
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const files = [];
const walk = (dir) => { for (const f of fs.readdirSync(dir)) { const p = path.join(dir, f); if (fs.statSync(p).isDirectory()) { if (f !== '_astro' && f !== 'og') walk(p); } else if (f === 'index.html') files.push(p); } };
walk(DIST);

const splitInner = (inner) => {
  let i = 0;
  const grad = [];
  const out = inner.split(/(<[^>]+>)/).map((part) => {
    if (!part) return '';
    if (part.startsWith('</')) { grad.pop(); return part; }
    if (part.startsWith('<')) {
      if (/^<br\b/i.test(part) || part.endsWith('/>')) return part;
      // Verlaufstext: Klasse auf die einzelnen Wörter verschieben, sonst wird er unsichtbar.
      const g = /class="[^"]*\btext-gradient\b/.test(part);
      grad.push(g || grad.at(-1) || false);
      return g ? part.replace(/\btext-gradient\b\s*/, '') : part;
    }
    return part.split(/(\s+)/).map((w) => {
      if (!w || /^\s+$/.test(w)) return w;
      return `<span class="hw" aria-hidden="true"><span class="hw-i${grad.at(-1) ? ' text-gradient' : ''}" style="--i:${i++}">${w}</span></span>`;
    }).join('');
  }).join('');
  const label = inner.replace(/<br\b[^>]*>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  return `<span class="sr-only">${label}</span>${out}`;
};

let n = 0;
for (const file of files) {
  let html = fs.readFileSync(file, 'utf8');
  const m = html.match(/<h1\b([^>]*\bdata-split="hero"[^>]*)>([\s\S]*?)<\/h1>/);
  if (!m || m[1].includes('data-split-done')) continue;
  const start = m.index;
  const h1 = `<h1${m[1]} data-split-done="1">${splitInner(m[2])}</h1>`;
  html = html.slice(0, start) + h1 + html.slice(start + m[0].length);
  // Den umgebenden Abschnitt markieren: Seine Einblendungen laufen ebenfalls per CSS statt per Skript.
  const sec = html.lastIndexOf('<section', start);
  if (sec >= 0) html = html.slice(0, sec) + '<section data-hero' + html.slice(sec + '<section'.length);
  fs.writeFileSync(file, html);
  n++;
}
console.log(`[hero] ${n} Seiten: Überschrift im ersten Bildschirm ohne Skript animiert`);
