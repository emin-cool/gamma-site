import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = import.meta.dirname;
const partial = (name) => readFileSync(resolve(root, 'partials', `${name}.html`), 'utf8');

// <!-- @nav --> / <!-- @footer --> yer tutucularını ortak parçalarla değiştirir.
const partials = () => ({
  name: 'gamma-partials',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replace('<!-- @nav -->', partial('nav'))
        .replace('<!-- @footer -->', partial('footer')),
  },
});

// GitHub Pages alt klasörde yayınlanır: BASE=/gamma-site/ npm run build
const base = process.env.BASE || '/';

// HTML ve JS içindeki sabit kök yollarını (/img/, /takim.html, /#about…) base'e taşır
const RE = /(["'(`=\s])\/(?=img\/|projeler\/|takim\.html|basvuru\.html|index\.html|#|["'`])/g;
const rebase = () => ({
  name: 'rebase-absolute-paths',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => (base === '/' ? html : html.replace(RE, `$1${base}`)),
  },
  generateBundle(_, bundle) {
    if (base === '/') return;
    // JS'te yalnızca site yolları: tek başına "/" kütüphane kodunda da geçer
    const re = /(["'`])\/(?=img\/|projeler\/|takim\.html|basvuru\.html)/g;
    for (const f of Object.values(bundle)) {
      if (f.type === 'asset' && /\.(html|css)$/.test(f.fileName) && typeof f.source === 'string') f.source = f.source.replace(re, `$1${base}`);
      if (f.type === 'chunk') f.code = f.code.replace(re, `$1${base}`);
    }
  },
});

export default defineConfig({
  base,
  plugins: [partials(), rebase()],
  server: { port: 5173 },
  build: {
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        index: resolve(root, 'index.html'),
        takim: resolve(root, 'takim.html'),
        basvuru: resolve(root, 'basvuru.html'),
        zenith: resolve(root, 'projeler/zenith.html'),
        suru: resolve(root, 'projeler/suru-iha.html'),
        goktug: resolve(root, 'projeler/goktug-311.html'),
      },
    },
  },
});
