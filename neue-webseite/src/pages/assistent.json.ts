// Wissensbasis für „Schnelle Antworten“ (src/components/Assistent.astro).
// Enthält ausschließlich Fragen und Antworten, die so auf den Seiten stehen (FAQ-Blöcke aller Seiten).
// Wird beim Build als statische Datei erzeugt und vom Service Worker offline vorgehalten.
import { SEITEN, LEISTUNGEN } from '../lib/data';
import { parse } from '../lib/sections';

type Eintrag = { q: string; a: string; p: string; t: string; ps: string[] };

export function GET() {
  const seen = new Map<string, Eintrag>();
  const eintraege: Eintrag[] = [];
  const key = (q: string) => q.toLowerCase().replace(/^[^:]{2,40}:\s+/, '').replace(/[^a-zäöüß0-9]+/g, ' ').trim();
  const add = (q: string, a: string, p: string, t: string) => {
    q = q.trim(); a = a.trim();
    // Nur echte Fragen (keine aufklappbaren Inhaltsverzeichnisse o. ä.).
    if (!q || !a || !q.endsWith('?')) return;
    const k = key(q) + '|' + key(a).slice(0, 120);
    const vorhanden = seen.get(k);
    // Gleiche Frage auf mehreren Seiten: einmal speichern, aber auf allen Seiten als passende Frage anbieten.
    if (vorhanden) { if (!vorhanden.ps.includes(p)) vorhanden.ps.push(p); return; }
    const thema = p === '/faq' && q.match(/^([^:]{2,40}):\s+/)?.[1];
    const e = { q, a, p, t: thema || t, ps: [p] };
    seen.set(k, e);
    eintraege.push(e);
  };
  const titel = (p: string) => (SEITEN[p]?.title || '').split(/\s[|–]\s/)[0].trim();

  // Zuerst die zentrale FAQ, dann die Themen- und Infoseiten.
  const pfade = ['/faq', ...Object.keys(SEITEN).filter((p) => p !== '/faq')];
  for (const p of pfade) {
    const page = SEITEN[p];
    if (!page) continue;
    for (const s of parse(page.blocks).sections) {
      for (const g of s.groups) if (g.kind === 'faq') for (const it of g.items) add(it.q, it.a, p, titel(p));
    }
  }
  for (const L of LEISTUNGEN as any[]) for (const f of L.faq || []) add(f.q, f.a, `/leistungen/${L.slug}`, L.name);

  // Einstiegsfragen für den Start (aus der zentralen FAQ).
  const start = [/was kostet/i, /haken/i, /daten/i, /vergleichsportal/i]
    .map((re) => eintraege.findIndex((e) => e.p === '/faq' && re.test(e.q)))
    .filter((i) => i >= 0);

  // Seitenverzeichnis (Titel + Beschreibung von www.tarifwerk.eu), um zusätzlich die passende Seite zu empfehlen.
  const ohne = ['/', '/impressum', '/datenschutz', '/agb', '/widerruf', '/erstinformation', '/faq', '/kontakt', '/anfrage'];
  const seiten = Object.entries(SEITEN)
    .filter(([p]) => !ohne.includes(p))
    .map(([p, pg]) => ({ p, t: titel(p), d: pg.description || '' }))
    .filter((x) => x.t);

  return new Response(JSON.stringify({ eintraege, start, seiten }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
