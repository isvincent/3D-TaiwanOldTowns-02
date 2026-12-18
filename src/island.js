// 全島總覽：由國土輪廓與主要山脈生成的立體臺灣（高度誇大，供辨識用）
import * as THREE from 'three';
import outline from './data/outline.json';
import places from './data/places.js';
import { M, fbm, mkCanvas, rng } from './engine/tex.js';
import { World, ss, lerp } from './engine/world.js';
import { part } from './engine/geom.js';
import { BOAT, CAR } from './engine/vehicles.js';

export const proj = (lon, lat) => [(lon - 120.95) * 25.4, -(lat - 23.65) * 27.7];
const RID = [ // [經, 緯, 公尺]
  [.16, [121.72, 24.72, 900], [121.55, 24.55, 2400], [121.44, 24.36, 3742], [121.33, 24.09, 3607], [121.25, 23.75, 3300], [121.06, 23.49, 3825], [120.91, 23.23, 3668], [120.87, 23.05, 3295], [120.76, 22.63, 3092], [120.76, 22.36, 1500], [120.82, 22.1, 420]],
  [.14, [121.82, 25.02, 620], [121.65, 24.88, 900], [121.43, 24.72, 1950], [121.23, 24.38, 3886], [121.02, 24.18, 2500], [120.92, 23.98, 1300]],
  [.13, [120.957, 23.47, 3952], [120.8, 23.52, 2500], [120.7, 23.33, 1500]], [.06, [121.55, 23.85, 420], [121.46, 23.48, 1150], [121.37, 23.16, 1650], [121.2, 22.87, 480]],
  [.05, [121.52, 25.17, 1120], [121.57, 25.18, 900]], [.024, [121.43, 25.13, 600], [121.44, 25.13, 600]], [.03, [121.83, 25.1, 620], [121.9, 25.05, 560]], [.05, [120.6, 24.05, 380], [120.63, 23.85, 420]], [.05, [121.2, 24.88, 300], [121.3, 25.05, 260]],
];
const X0 = -48, Z0 = -56, GW = 480, GH = 560, CS = .2; let mask, dist;
function field() { // 遮罩 → 倒角距離
  const c = mkCanvas(GW, GH), g = c.getContext('2d'); g.fillStyle = '#fff'; for (const p of outline) { g.beginPath(); p.forEach(([a, b], i) => { const [x, z] = proj(a, b); g[i ? 'lineTo' : 'moveTo']((x - X0) / CS, (z - Z0) / CS); }); g.fill(); } const d = g.getImageData(0, 0, GW, GH).data; mask = new Uint8Array(GW * GH); for (let i = 0; i < mask.length; i++) mask[i] = d[i * 4 + 3] > 127 ? 1 : 0;
  const run = v => { const D = new Float32Array(GW * GH).map((_, i) => mask[i] === v ? 1e4 : 0); const A = (i, j, di, dj, w) => { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH) return; const k = j * GW + i, q = D[b * GW + a] + w; if (q < D[k]) D[k] = q; }; for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { A(i, j, -1, 0, 1); A(i, j, 0, -1, 1); A(i, j, -1, -1, 1.41); A(i, j, 1, -1, 1.41); } for (let j = GH - 1; j >= 0; j--) for (let i = GW - 1; i >= 0; i--) { A(i, j, 1, 0, 1); A(i, j, 0, 1, 1); A(i, j, 1, 1, 1.41); A(i, j, -1, 1, 1.41); } return D; };
  const a = run(1), b = run(0); dist = new Float32Array(GW * GH); for (let i = 0; i < dist.length; i++) dist[i] = (a[i] - b[i]) * CS;
}
const samp = (x, z) => { const a = (x - X0) / CS - .5, b = (z - Z0) / CS - .5, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= GW - 1 || j >= GH - 1) return -20; const u = a - i, v = b - j, k = j * GW + i; return lerp(lerp(dist[k], dist[k + 1], u), lerp(dist[k + GW], dist[k + GW + 1], u), v); };
const rs = RID.map(([w, ...p]) => [w * 26, p.map(q => [...proj(q[0], q[1]), q[2]])]);
export function elev(x, z) { const d = samp(x, z); if (d < 0) return Math.max(-6, d * 1.3 - .12); let m = 0; for (const [w, p] of rs) { let b = 0; for (let i = 0; i < p.length - 1; i++) { const ax = p[i][0], az = p[i][1], dx = p[i + 1][0] - ax, dz = p[i + 1][1] - az; let t = ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz); t = t < 0 ? 0 : t > 1 ? 1 : t; const q = Math.hypot(x - ax - dx * t, z - az - dz * t) / w; b = Math.max(b, lerp(p[i][2], p[i + 1][2], t) * Math.exp(-q * q * .75)); } m = Math.max(m, b) + Math.min(m, b) * .25; } const r = 1 - Math.abs(fbm(x * .42 + 60, z * .42 + 60, 5) * 2 - 1), n = fbm(x * .9 + 20, z * .9 + 80, 4); const h = m * (.42 + r * r * .72 + n * .12); return .1 + Math.min(1, d * .7) * (.1 + h / 3952 * 6.4 * (.3 + .7 * ss(0, 3, d))); }

export function buildIsland(stage) {
  if (!dist) field(); const w = new World({ n: 99, id: 'island', name: '臺灣', tags: Array(8).fill(''), text: [] }, stage); w.raw = elev; w.island = true;
  const C = h => new THREE.Color(h), K = [[0, C(0xc9b98a)], [.16, C(0x93a655)], [.45, C(0x7d9a49)], [1.2, C(0x567a3a)], [2.6, C(0x3f6436)], [4, C(0x66735a)], [5.2, C(0x9c9686)], [6.2, C(0xe6e4dc)]];
  w.tint = (x, z, h, sl, o) => { if (h < 0) return o.setHex(0x8fae98).lerp(C(0x1c4a56), ss(0, -3, h)); let i = 0; while (i < K.length - 2 && h > K[i + 1][0]) i++; const n = fbm(x * 1.4 + 9, z * 1.4 + 9, 4); o.copy(K[i][1]).lerp(K[i + 1][1], ss(K[i][0], K[i + 1][0], h + (n - .5) * .5)); if (h < .5 && n > .52) o.lerp(C(0xb7b16a), .5); return o.multiplyScalar(.8 + n * .45); };
  w.wcol = { a: 0x68b8a8, b: 0x155a72 }; w.flow = [.012, .008]; w.land(); w.ground(); w.water(); w.gmesh.material.normalMap = null;
  // 環島鐵路與列車
  const rail = [[121.74, 25.1], [121.5, 25.03], [121.22, 24.95], [120.97, 24.8], [120.8, 24.5], [120.67, 24.15], [120.52, 24.05], [120.45, 23.6], [120.32, 23.3], [120.23, 22.98], [120.32, 22.65], [120.5, 22.6], [120.62, 22.36], [120.8, 22.38], [121.0, 22.62], [121.13, 22.8], [121.2, 23.1], [121.35, 23.45], [121.58, 23.95], [121.75, 24.4], [121.8, 24.75], [121.95, 25.0], [121.8, 25.09]].map(([a, b]) => proj(a, b));
  w.part({ y: 0 }, p => { const c = new THREE.CatmullRomCurve3(rail.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal'), P = c.getSpacedPoints(360).map(v => [v.x, Math.max(elev(v.x, v.z), .12) + .07, v.z]); p.tube([...P, P[0]], .045, M.paint, { c: 0xf4e7c8, n: 900, seg: 4 }); });
  const trs = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { const c = CAR.rail(i === 1 ? 0xd9592f : 0x2a5a86), g = new THREE.Group(); c.scale.setScalar(.085); g.add(c); g.userData.k = [i, k]; trs.push(g); } w.mover(trs, rail, { closed: true, speed: 1.6, gap: 1.32 }); trs.forEach((g, i) => { }); w.tick(() => trs.forEach(g => g.position.y = Math.max(.15, g.position.y) + .06));
  const sea = (kind, s, pts, n, gap) => w.mover(Array.from({ length: n }, () => { const g = new THREE.Group(), b = BOAT[kind](); b.scale.setScalar(s); g.add(b); return g; }), pts, { closed: true, y: 0, speed: .5, gap, bob: .02 });
  sea('junk', .22, [[-34, -30], [-40, 0], [-38, 26], [-30, 30], [-31, 0], [-27, -24]], 4, 26); sea('galleon', .17, [[-22, 44], [14, 52], [26, 20], [40, -10], [36, -44], [4, -56], [-30, -46], [-46, 10]], 3, 60); sea('container', .07, [[34, -38], [46, -10], [40, 20], [48, -20]], 2, 22); sea('fishing', .22, [[18, 28], [26, 10], [32, -6], [38, 8], [26, 34]], 4, 16);
  // 地標針
  const TH = { port: 0x3f8fb0, mine: 0xd9a12c, tea: 0x6fa04a, craft: 0xd0653a, coast: 0x58b3a4, rail: 0x8a6a4a, spring: 0xe08aa0, faith: 0xc8382a }; w.pins = places.map(pl => { const [x, z] = proj(pl.lon, pl.lat), y = Math.max(.1, elev(x, z)), g = new THREE.Group(); g.add(part(p => { p.cyl(.03, .03, .9, M.metal, 0, 0, 0, { seg: 6, c: 0xf6efe0 }); p.sph(.16, M.gloss, 0, 1, 0, { c: TH[pl.theme], seg: 16 }); p.cyl(.2, .2, .03, M.paint, 0, .02, 0, { c: TH[pl.theme], seg: 18 }); })); g.position.set(x, y, z); w.g.add(g); const h = w.hit(g, pl.name, null, { r: .42 }); h.position.y = .8; h.userData.place = pl; return { pl, g, v: new THREE.Vector3(x, y + 1.25, z) }; });
  // 飄過山頭的雲
  const R = rng(3); for (let i = 0; i < 9; i++) { const a = proj(120.75 + R() * .8, 22.6 + R() * 2.3); w.smoke(null, a[0], 5 + R() * 2.4, a[1], { n: 8, s: 5.5, rise: .7, op: .26, life: 22, spread: 2.6, c: 0xffffff, drift: 1.2 }); }
  w.home = { t: [1.5, 0, 1], d: 128, az: 10, el: 57 }; w.moods = Array(8).fill('day'); return w;
}
export const THEMES = { port: ['河港商埠', '#3f8fb0'], mine: ['礦業山城', '#d9a12c'], tea: ['茶鄉溪谷', '#6fa04a'], craft: ['工藝職人', '#d0653a'], coast: ['海岸風土', '#58b3a4'], rail: ['鐵道糖蕉', '#a98258'], spring: ['溫泉原鄉', '#e08aa0'], faith: ['廟會慶典', '#d8503f'] };
export const REGIONS = [['全島', null], ['北海岸・礦山', [121.76, 25.11, 15]], ['大臺北', [121.5, 25.02, 20]], ['桃竹苗', [121.02, 24.64, 24]], ['中部', [120.6, 23.98, 26]], ['雲嘉南', [120.28, 23.3, 22]], ['高屏', [120.6, 22.5, 34]], ['宜花東', [121.5, 23.95, 56]]];
