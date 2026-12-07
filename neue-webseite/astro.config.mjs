import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Neue TarifWerk-Webseite. Läuft auf GitHub Pages unter /TarifWerk/.
// Für eine eigene Domain: SITE und BASE per Umgebungsvariable setzen (BASE=/).
const SITE = process.env.SITE || 'https://pyn7r68zsg-lgtm.github.io';
const BASE = process.env.BASE || '/TarifWerk/';

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
  vite: {
    plugins: [tailwindcss()],
    // Astro baut mit target "esnext"; dann bekommt der CSS-Minifier keine Browserziele und
    // wirft nötige -webkit-Präfixe weg (z. B. Glas-Unschärfe in Safari 16.4–17).
    build: { cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'] },
  },
  image: { responsiveStyles: true },
});
