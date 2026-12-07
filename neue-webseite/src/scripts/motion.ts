// Bewegung: Lenis Smooth-Scroll + GSAP ScrollTrigger. Respektiert prefers-reduced-motion.
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
(window as any).__motion = true; // Signal für den Fallback in Base.astro

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = window.matchMedia('(pointer: fine)').matches;

// ---------- Smooth Scroll ----------
if (!reduce) {
  const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -88 } });
  (window as any).__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// ---------- Text in Zeilen/Wörter splitten (ohne Plugin, barrierearm) ----------
function splitWords(el: HTMLElement) {
  if (el.dataset.splitDone) return [] as HTMLElement[];
  el.dataset.splitDone = '1';
  const clone = el.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('br').forEach((b) => b.replaceWith(' '));
  const label = clone.textContent?.replace(/\s+/g, ' ').trim() || '';
  const words: HTMLElement[] = [];
  const walk = (node: Node, extra = '') => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        (child.textContent || '').split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
          const outer = document.createElement('span');
          outer.className = 'split-line inline-block align-top';
          outer.setAttribute('aria-hidden', 'true');
          const inner = document.createElement('span');
          inner.className = 'inline-block' + extra;
          inner.textContent = part;
          outer.append(inner);
          frag.append(outer);
          words.push(inner);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !(child as HTMLElement).matches('br')) {
        const c = child as HTMLElement;
        // Verlaufstext: Klasse auf die einzelnen Wörter verschieben, sonst wird er unsichtbar.
        const grad = c.classList.contains('text-gradient');
        if (grad) c.classList.remove('text-gradient');
        walk(child, grad ? ' text-gradient' : extra);
      }
    });
  };
  walk(el);
  // Screenreader lesen den Satz genau einmal am Stück (Wort-Spans sind aria-hidden).
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.textContent = label;
  el.prepend(sr);
  return words;
}

// Startet Arbeit erst, wenn ein Element in die Nähe des Bildschirms kommt. IntersectionObserver misst nichts
// im Hauptthread, deshalb bleibt die Seite beim Laden schnell (auch auf schwachen Handys).
function onVisible(els: Element[], cb: (batch: HTMLElement[]) => void, rootMargin: string) {
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    const batch = entries.filter((e) => e.isIntersecting).map((e) => { io.unobserve(e.target); return e.target as HTMLElement; });
    if (batch.length) cb(batch);
  }, { rootMargin });
  els.forEach((el) => io.observe(el));
}

const wordsOf = new WeakMap<HTMLElement, HTMLElement[]>();
const prepareSplit = (el: HTMLElement) => {
  if (wordsOf.has(el)) return wordsOf.get(el)!;
  const words = splitWords(el);
  if (words.length && !reduce) gsap.set(words, { yPercent: 110, rotate: 4 });
  wordsOf.set(el, words);
  return words;
};
const playSplit = (el: HTMLElement, hero = false) => {
  const words = prepareSplit(el);
  if (!words.length || reduce) return;
  gsap.to(words, { yPercent: 0, rotate: 0, duration: hero ? 1.1 : 1, ease: 'expo.out', stagger: hero ? 0.05 : 0.025, delay: hero ? 0.05 : 0 });
};

function initHeroSplit() {
  document.querySelectorAll<HTMLElement>('[data-split="hero"]').forEach((el) => playSplit(el, true));
}
function initSplit() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-split]:not([data-split="hero"])')];
  // Vorbereiten, solange die Überschrift noch unterhalb des Bildschirms ist, abspielen beim Hereinscrollen.
  onVisible(els, (b) => b.forEach(prepareSplit), '0px 0px 35% 0px');
  onVisible(els, (b) => b.forEach((el) => playSplit(el)), '0px 0px -12% 0px');
}

function initReveal() {
  // Im ersten Bildschirm (data-hero) blendet CSS ein, siehe scripts/build-hero.mjs.
  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')].filter((el) => !el.closest('[data-hero]'));
  if (reduce) { gsap.set(els, { opacity: 1, y: 0, scale: 1 }); return; }
  onVisible(els, (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }), '0px 0px -10% 0px');
}

// ---------- Zähler ----------
function initCounters() {
  const els = [...document.querySelectorAll<HTMLElement>('[data-count]')];
  // Endbreite vorab reservieren (erst alles messen, dann schreiben): Beim Hochzählen verschiebt sich nichts daneben.
  const widths = reduce ? [] : els.map((el) => el.getBoundingClientRect().width);
  els.forEach((el, i) => {
    const target = parseFloat(el.dataset.count!.replace(',', '.'));
    const dec = (el.dataset.count!.split(/[.,]/)[1] || '').length;
    const fmt = (v: number) => v.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduce) { el.textContent = fmt(target); return; }
    const o = { v: 0 };
    Object.assign(el.style, { display: 'inline-block', minWidth: `${Math.ceil(widths[i])}px` });
    el.textContent = fmt(0);
    onVisible([el], () => gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)) }), '0px 0px -8% 0px');
  });
}

// ---------- Balken (Vorher/Heute) ----------
function initBars() {
  document.querySelectorAll<HTMLElement>('[data-bar]').forEach((el) => {
    const w = el.dataset.bar + '%';
    if (reduce) { el.style.width = w; return; }
    gsap.set(el, { width: '0%' });
    onVisible([el], () => gsap.to(el, { width: w, duration: 1.6, ease: 'expo.out', delay: parseFloat(el.dataset.delay || '0') }), '0px 0px -8% 0px');
  });
}

// ---------- Parallax ----------
function initParallax() {
  if (reduce) return;
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const amt = parseFloat(el.dataset.parallax || '0.15');
    gsap.fromTo(el, { yPercent: -amt * 100 }, { yPercent: amt * 100, ease: 'none', scrollTrigger: { trigger: el.parentElement || el, start: 'top bottom', end: 'bottom top', scrub: true } });
  });
}

// ---------- Horizontal gepinnte Sektion ----------
function initHorizontal() {
  if (reduce) return;
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((wrap) => {
      const track = wrap.querySelector<HTMLElement>('[data-hscroll-track]');
      if (!track) return;
      const dist = () => track.scrollWidth - wrap.clientWidth;
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: wrap, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
    });
  });
}

// ---------- Scroll-Fortschritt ----------
function initProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
}

// ---------- Magnetische Buttons + Karten-Spotlight + Tilt ----------
function initPointer() {
  if (!fine || reduce) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.28);
      yTo((e.clientY - r.top - r.height / 2) * 0.38);
    });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
  document.addEventListener('pointermove', (e) => {
    const card = (e.target as HTMLElement).closest?.('.card') as HTMLElement | null;
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    gsap.set(el, { transformPerspective: 900 });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 8);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    });
    el.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });
}

// ---------- Cursor-Licht ----------
function initCursor() {
  if (!fine || reduce) return;
  const dot = document.getElementById('cursor-glow');
  if (!dot) return;
  dot.style.opacity = '1';
  const x = gsap.quickTo(dot, 'x', { duration: 0.9, ease: 'power3.out' });
  const y = gsap.quickTo(dot, 'y', { duration: 0.9, ease: 'power3.out' });
  window.addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); }, { passive: true });
}

// Start in drei Stufen, damit der Hauptthread beim Laden frei bleibt:
// 1. sofort: Hero-Überschrift, Fortschrittsbalken, Maus-Effekte (nur Desktop)
initHeroSplit();
initProgress();
initPointer();
initCursor();
// 2. nach dem ersten Bild: Beobachter für Einblendungen, Überschriften, Zähler, Balken
requestAnimationFrame(() => setTimeout(() => { initReveal(); initSplit(); initCounters(); initBars(); }, 0));
// 3. wenn der Browser Luft hat: scroll-gekoppelte Effekte (Parallax, gepinnte Sektion)
const whenIdle = (fn: () => void) => ('requestIdleCallback' in window ? (window as any).requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 300));
const late = () => whenIdle(() => { initParallax(); initHorizontal(); ScrollTrigger.refresh(); document.fonts?.ready.then(() => ScrollTrigger.refresh()); });
if (document.readyState === 'complete') late(); else window.addEventListener('load', late, { once: true });
