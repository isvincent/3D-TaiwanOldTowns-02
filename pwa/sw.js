// Service Worker：npm run build 時由 vite.config.js 填入版本與預先快取清單，輸出到 dist/sw.js。
const VERSION = '__VERSION__';
const PRECACHE = __PRECACHE__;
const CORE = 'tw3d-core-' + VERSION, RUNTIME = 'tw3d-runtime';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CORE).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tw3d-core-') && k !== CORE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin) return; // 地圖圖磚等外部資源直接走網路
  if (q.headers.has('range') || /\.mp4$/i.test(u.pathname)) return; // 影片太大，不快取
  if (q.mode === 'navigate') { // 頁面：網路優先，離線時用快取
    e.respondWith(fetch(q).then(r => { const c = r.clone(); caches.open(CORE).then(x => x.put('./', c)); return r; }).catch(() => caches.match('./', { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(q, { ignoreSearch: true }).then(hit => hit || fetch(q).then(r => {
    if (r.ok && r.type === 'basic') { const c = r.clone(); caches.open(RUNTIME).then(x => x.put(q, c)); }
    return r;
  })));
});
