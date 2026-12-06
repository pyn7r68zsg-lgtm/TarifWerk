// Gemeinsame Helfer für die Rechner: deutsche Zahlen, Formatierung, Zähl-Animation, Monate.
const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** "1.234,56" | "19,99" | "19.99" | "1.000" -> number; leer/ungültig -> null */
export function parseDe(raw: string | null | undefined): number | null {
  if (raw == null) return null;
  let t = String(raw).trim().replace(/[\s€%]/g, '');
  if (!t) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export const num = (v: number, min = 0, max = 2) =>
  v.toLocaleString('de-DE', { minimumFractionDigits: min, maximumFractionDigits: max });
export const eur = (v: number) => `${num(v, 2, 2)} €`;

/** Zahl in einem Element weich hochzählen (ohne Animation bei reduzierter Bewegung). */
export function tween(el: HTMLElement | null, to: number, fmt: (v: number) => string, ms = 700) {
  if (!el) return;
  const from = parseFloat(el.dataset.v || '0');
  el.dataset.v = String(to);
  const prev = (el as any).__raf as number | undefined;
  if (prev) cancelAnimationFrame(prev);
  if (reduce || !Number.isFinite(from) || from === to) { el.textContent = fmt(to); return; }
  const t0 = performance.now();
  const step = (now: number) => {
    const k = Math.min(1, (now - t0) / ms);
    const e = 1 - Math.pow(2, -10 * k);
    el.textContent = fmt(k >= 1 ? to : from + (to - from) * e);
    if (k < 1) (el as any).__raf = requestAnimationFrame(step);
  };
  (el as any).__raf = requestAnimationFrame(step);
}

const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
/** "2025-03" -> {y, m(0-11)} */
export function parseMonth(v: string): { y: number; m: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(v || '');
  return m ? { y: +m[1], m: +m[2] - 1 } : null;
}
export function addMonths(d: { y: number; m: number }, n: number) {
  const t = d.y * 12 + d.m + n;
  return { y: Math.floor(t / 12), m: ((t % 12) + 12) % 12 };
}
export const monthLabel = (d: { y: number; m: number }) => `${MONATE[d.m]} ${d.y}`;

/** Sichtbar unauffällige, verzögerte Ansage für Screenreader. */
export function announcer(el: HTMLElement | null) {
  let t: number | undefined;
  return (text: string) => {
    if (!el) return;
    clearTimeout(t);
    t = window.setTimeout(() => { el.textContent = text; }, 600);
  };
}

/** .ics-Datei mit ganztägiger Erinnerung (Alarm 7 Tage vorher) herunterladen. */
export function downloadIcs(date: Date, title: string, desc: string) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const fmt = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => '\\' + c).replace(/\n/g, '\\n');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TarifWerk//Vertragscheck//DE', 'BEGIN:VEVENT',
    `UID:${Date.now()}@tarifwerk.eu`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${fmt(date)}`, `DTEND;VALUE=DATE:${fmt(next)}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(desc)}`, 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
  a.download = 'tarifwerk-kuendigungsfrist.ics';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function copyText(btn: HTMLButtonElement, text: string, label: string) {
  try { await navigator.clipboard.writeText(text); btn.textContent = 'Kopiert ✓'; }
  catch { btn.textContent = 'Kopieren nicht möglich'; }
  setTimeout(() => (btn.textContent = label), 2000);
}
