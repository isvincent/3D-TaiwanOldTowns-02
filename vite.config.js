import { defineConfig } from 'vite';
import fs from 'node:fs';
import crypto from 'node:crypto';

// 產生 dist/sw.js：把主程式、樣式、楷體字型與 PWA 圖示列入預先快取，其餘（地圖、黑體字型分割檔）在使用時才快取。
const pwa = () => ({
  name: 'tw3d-sw',
  apply: 'build',
  generateBundle(_, bundle) {
    const files = Object.keys(bundle).filter(f => f === 'index.html' || (/\.(js|css|wasm)$/.test(f) && !/(maplibre|map-)/.test(f)) || /lxgw-wenkai-tc-.*\.woff2$/.test(f));
    const pub = ['manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
    const list = ['./', ...files, ...pub];
    const ver = crypto.createHash('sha1').update(list.join('|')).digest('hex').slice(0, 10);
    const src = fs.readFileSync(new URL('./pwa/sw.js', import.meta.url), 'utf8').replace('__VERSION__', ver).replace('__PRECACHE__', JSON.stringify(list, null, 2));
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: src });
  },
});

export default defineConfig({
  base: './',
  plugins: [pwa()],
  worker: { format: 'es' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000, outDir: 'dist', assetsInlineLimit: 0 },
  server: { port: 5188, host: '127.0.0.1', watch: { ignored: ['**/影片/**', '**/影片_原始/**', '**/dist/**'] } },
});
