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
  vite: { plugins: [tailwindcss()] },
  image: { responsiveStyles: true },
});
