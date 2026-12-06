// Zerlegt gecrawlte Blöcke einer Seite in Hero + Abschnitte mit Gruppen (Karten, FAQ, Listen, Links …).
export type Block = { t: string; x?: string; href?: string; src?: string; alt?: string };
export type Group =
  | { kind: 'text'; items: Block[] }
  | { kind: 'cards'; items: { h: string; p: string[]; links: Block[] }[] }
  | { kind: 'faq'; items: { q: string; a: string }[] }
  | { kind: 'list'; items: string[] }
  | { kind: 'links'; items: Block[] }
  | { kind: 'img'; items: Block[] }
  | { kind: 'quote'; items: Block[] }
  | { kind: 'dl'; items: { k: string; v: string }[] };
export type Section = { eyebrow?: string; title?: string; intro: string[]; groups: Group[] };
export type Parsed = { eyebrow?: string; title: string; lead?: string; heroLinks: Block[]; sections: Section[] };

const SKIP = ['Zum Weiterblättern wischen.'];
const isShort = (b?: Block) => !!b && b.t === 'p' && (b.x || '').length <= 60;

export function parse(blocks: Block[]): Parsed {
  const h1i = blocks.findIndex((b) => b.t === 'h1');
  const eyebrow = h1i > 0 && isShort(blocks[h1i - 1]) ? blocks[h1i - 1].x : undefined;
  let i = h1i + 1;
  let lead: string | undefined;
  if (blocks[i]?.t === 'p' && !(isShort(blocks[i]) && blocks[i + 1]?.t === 'h2')) { lead = blocks[i].x; i++; }
  const heroLinks: Block[] = [];
  while (blocks[i]?.t === 'a') heroLinks.push(blocks[i++]);

  const sections: Section[] = [];
  let sec: Section = { intro: [], groups: [] };
  const push = () => { if (sec.title || sec.groups.length || sec.intro.length) sections.push(sec); };
  const last = () => sec.groups[sec.groups.length - 1];
  const group = <K extends Group['kind']>(kind: K): Extract<Group, { kind: K }> => {
    const g = last();
    if (g && g.kind === kind) return g as any;
    const ng = { kind, items: [] } as any;
    sec.groups.push(ng);
    return ng;
  };

  for (; i < blocks.length; i++) {
    const b = blocks[i];
    const next = blocks[i + 1];
    if (b.t === 'label' || SKIP.includes(b.x || '')) continue;
    if (isShort(b) && next?.t === 'h2') { push(); sec = { eyebrow: b.x, intro: [], groups: [] }; continue; }
    if (b.t === 'h2') {
      if (sec.title || sec.groups.length) { push(); sec = { intro: [], groups: [] }; }
      sec.title = b.x;
      while (blocks[i + 1]?.t === 'p' && !(isShort(blocks[i + 1]) && blocks[i + 2]?.t === 'h2') && sec.intro.length < 2) sec.intro.push(blocks[++i].x!);
      continue;
    }
    if (b.t === 'h3' || b.t === 'h4') {
      const card = { h: b.x!, p: [] as string[], links: [] as Block[] };
      while (blocks[i + 1] && ['p', 'li'].includes(blocks[i + 1].t) && !(isShort(blocks[i + 1]) && blocks[i + 2]?.t === 'h2')) card.p.push(blocks[++i].x!);
      while (blocks[i + 1]?.t === 'a') card.links.push(blocks[++i]);
      group('cards').items.push(card);
      continue;
    }
    if (b.t === 'summary') {
      const a: string[] = [];
      // Die erste Zeile nach der Frage ist immer die Antwort, auch wenn direkt danach die nächste Überschrift folgt.
      if (blocks[i + 1] && ['p', 'li'].includes(blocks[i + 1].t)) a.push(blocks[++i].x!);
      while (blocks[i + 1] && ['p', 'li'].includes(blocks[i + 1].t) && blocks[i + 2]?.t !== 'h2') a.push(blocks[++i].x!);
      group('faq').items.push({ q: b.x!, a: a.join('\n') });
      continue;
    }
    if (b.t === 'li') { group('list').items.push(b.x!); continue; }
    if (b.t === 'a') { group('links').items.push(b); continue; }
    if (b.t === 'img') { group('img').items.push(b); continue; }
    if (b.t === 'blockquote' || b.t === 'figcaption') { group('quote').items.push(b); continue; }
    if (b.t === 'dt') { group('dl').items.push({ k: b.x!, v: next?.t === 'dd' ? next.x! : '' }); if (next?.t === 'dd') i++; continue; }
    if (b.t === 'td' || b.t === 'th' || b.t === 'dd') { group('text').items.push({ t: 'p', x: b.x }); continue; }
    group('text').items.push(b);
  }
  push();
  return { eyebrow, title: blocks[h1i]?.x || '', lead, heroLinks, sections };
}
