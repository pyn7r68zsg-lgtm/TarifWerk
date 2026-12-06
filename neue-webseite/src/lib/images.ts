import type { ImageMetadata } from 'astro';

const all = import.meta.glob<{ default: ImageMetadata }>('../assets/img/**/*.{webp,jpg,png}', { eager: true });
const ADVISORS: Record<string, string> = { '1': 'marvin-egenolf', '3': 'anna', '5': 'ian', '6': 'amin', '7': 'denis-resner' };

/** '/assets/leistungen/energie.webp' | 'advisor:1' | 'berater/anna' -> ImageMetadata */
export function img(src: string): ImageMetadata {
  let key = src;
  if (src.startsWith('advisor:')) key = `berater/${ADVISORS[src.split(':')[1]]}.webp`;
  else if (src.startsWith('/assets/leistungen/')) key = 'leistungen/' + src.split('/').pop();
  else if (src.startsWith('/assets/berater/')) key = 'berater/' + src.split('/').pop();
  else if (src.startsWith('/assets/')) key = 'misc/' + src.split('/').pop();
  else if (!/\.[a-z]+$/.test(src)) key = src + '.webp';
  const hit = all[`../assets/img/${key}`];
  if (!hit) throw new Error(`Bild nicht gefunden: ${src} (${key})`);
  return hit.default;
}
export const hasImg = (src: string) => { try { img(src); return true; } catch { return false; } };
