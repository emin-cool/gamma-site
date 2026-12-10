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

export default defineConfig({
  plugins: [partials()],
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
