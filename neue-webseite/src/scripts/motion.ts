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
          inner.className = 'inline-block will-change-transform' + extra;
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

function initSplit() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    const words = splitWords(el);
    if (!words.length || reduce) return;
    const isHero = el.dataset.split === 'hero';
    gsap.set(words, { yPercent: 110, rotate: 4 });
    const anim = () => gsap.to(words, { yPercent: 0, rotate: 0, duration: isHero ? 1.1 : 1, ease: 'expo.out', stagger: isHero ? 0.05 : 0.025, delay: isHero ? 0.05 : 0 });
    if (isHero) anim();
    else ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: anim });
  });
}

function initReveal() {
  const els = gsap.utils.toArray<HTMLElement>('[data-reveal]');
  if (reduce) { gsap.set(els, { opacity: 1, y: 0, scale: 1 }); return; }
  ScrollTrigger.batch(els, {
    start: 'top 90%',
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });
}

// ---------- Zähler ----------
function initCounters() {
  document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count!.replace(',', '.'));
    const dec = (el.dataset.count!.split(/[.,]/)[1] || '').length;
    const fmt = (v: number) => v.toLocaleString('de-DE', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (reduce) { el.textContent = fmt(target); return; }
    const o = { v: 0 };
    el.textContent = fmt(0);
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(o, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)) }) });
  });
}

// ---------- Balken (Vorher/Heute) ----------
function initBars() {
  document.querySelectorAll<HTMLElement>('[data-bar]').forEach((el) => {
    const w = el.dataset.bar + '%';
    if (reduce) { el.style.width = w; return; }
    gsap.set(el, { width: '0%' });
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.to(el, { width: w, duration: 1.6, ease: 'expo.out', delay: parseFloat(el.dataset.delay || '0') }) });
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

initSplit();
initReveal();
initCounters();
initBars();
initParallax();
initHorizontal();
initProgress();
initPointer();
initCursor();
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
