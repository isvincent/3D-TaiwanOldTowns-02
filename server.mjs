// 正式版伺服器：提供 dist（影片在 dist/影片，由 public/影片 打包複製而來），支援影片分段讀取。只使用 Node 內建模組。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), dist = path.join(root, 'dist'), films = path.join(dist, '影片');
const args = process.argv.slice(2), lan = args.includes('--lan'), open = args.includes('--open');
let port = +(args.find(a => /^\d+$/.test(a)) || process.env.PORT || 5190);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.webp': 'image/webp', '.webmanifest': 'application/manifest+json; charset=utf-8' };
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('找不到 dist/index.html，請先執行 npm run build。'); process.exit(1); }
const server = http.createServer((q, r) => {
  const end = (c, h = {}) => { r.writeHead(c, h); r.end(); };
  if (q.method !== 'GET' && q.method !== 'HEAD') return end(405, { Allow: 'GET, HEAD' });
  let p; try { p = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return end(400); }
  if (p.includes('\0')) return end(400);
  const film = p.startsWith('/影片/'), base = film ? films : dist, file = path.join(base, film ? p.slice(4) : p === '/' ? 'index.html' : p);
  if (!file.startsWith(base + path.sep) || (film && path.extname(file).toLowerCase() !== '.mp4')) return end(404);
  fs.stat(file, (e, s) => {
    if (e || !s.isFile()) return end(404);
    const h = { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache' };
    let a = 0, b = s.size - 1, code = 200; const m = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range || '');
    if (m && (m[1] || m[2])) {
      if (m[1]) { a = +m[1]; if (m[2]) b = Math.min(b, +m[2]); } else a = Math.max(0, s.size - +m[2]);
      if (a > b) return end(416, { 'Content-Range': `bytes */${s.size}` });
      code = 206; h['Content-Range'] = `bytes ${a}-${b}/${s.size}`;
    }
    h['Content-Length'] = s.size ? b - a + 1 : 0; r.writeHead(code, h);
    if (q.method === 'HEAD' || !s.size) return r.end();
    const st = fs.createReadStream(file, { start: a, end: b }); st.on('error', () => r.destroy()); r.on('close', () => st.destroy()); st.pipe(r);
  });
});
let tries = 0;
server.on('error', e => { if (e.code === 'EADDRINUSE' && tries++ < 20) { port++; listen(); } else { console.error(e.message); process.exit(1); } });
server.on('listening', () => {
  const url = `http://127.0.0.1:${port}/`; console.log(`\n小鳥視角・臺灣老城 3D\n本機網址：${url}`);
  if (lan) for (const n of Object.values(os.networkInterfaces()).flat()) if (n.family === 'IPv4' && !n.internal) console.log(`同一網路的手機：http://${n.address}:${port}/`);
  console.log('關閉這個視窗即可停止。');
  if (open && process.platform === 'win32') spawn('cmd', ['/c', 'start', '', url], { stdio: 'ignore', detached: true }).unref();
});
const listen = () => server.listen(port, lan ? '0.0.0.0' : '127.0.0.1'); listen();
