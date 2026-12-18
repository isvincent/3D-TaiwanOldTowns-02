// 程序生成的 PBR 貼圖與材質庫（磚、瓦、木、石、灰泥、葉片……全部在瀏覽器裡畫出來）
import * as THREE from 'three';

export const rng = s => () => ((s = (s + 0x6D2B79F5) | 0), (s = Math.imul(s ^ (s >>> 15), 1 | s)), (s = (s + Math.imul(s ^ (s >>> 7), 61 | s)) ^ s), ((s ^ (s >>> 14)) >>> 0) / 4294967296);
export const U = { time: { value: 0 }, night: { value: 0 }, wind: { value: 0.5 }, dt: 0 };

// ---- 可平鋪雜訊 ----
const NS = 256, lat = (() => { const r = rng(7), a = new Float32Array(NS * NS); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
const L = (x, y, p) => lat[((y % p + p) % p) * NS + ((x % p + p) % p)];
export function vnoise(x, y, p = NS) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = L(xi, yi, p), b = L(xi + 1, yi, p), c = L(xi, yi + 1, p), d = L(xi + 1, yi + 1, p); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
export function fbm(x, y, o = 4, p = NS) { let s = 0, a = .5, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y, p); n += a; a *= .5; x *= 2; y *= 2; p = Math.min(NS, p * 2); } return s / n; }

export const mkCanvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let grainCv;
function grain() { // 半透明斑駁層
  if (grainCv) return grainCv; const S = 256; grainCv = mkCanvas(S); const g = grainCv.getContext('2d'), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const n = fbm(x / 32, y / 32, 5, 8), i = (y * S + x) * 4, v = n < .5 ? 0 : 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.min(255, Math.abs(n - .5) * 560); }
  g.putImageData(im, 0, 0); return grainCv;
}
function normalFrom(h, k) {
  const S = h.width, s = h.getContext('2d').getImageData(0, 0, S, S).data, c = mkCanvas(S), g = c.getContext('2d'), o = g.createImageData(S, S), at = (x, y) => s[(((y + S) % S) * S + ((x + S) % S)) * 4] / 255;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = (at(x - 1, y) - at(x + 1, y)) * k, dy = (at(x, y + 1) - at(x, y - 1)) * k, l = Math.hypot(dx, dy, 1), i = (y * S + x) * 4; o.data[i] = (dx / l * .5 + .5) * 255; o.data[i + 1] = (dy / l * .5 + .5) * 255; o.data[i + 2] = (1 / l * .5 + .5) * 255; o.data[i + 3] = 255; }
  g.putImageData(o, 0, 0); return c;
}
const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
function surf(draw, { S = 512, k = 2, dirt = .35, tile = 2, rough = .85, metal = 0, ...rest } = {}) {
  const c = mkCanvas(S), h = mkCanvas(S), g = c.getContext('2d'), q = h.getContext('2d'); q.fillStyle = '#808080'; q.fillRect(0, 0, S, S);
  draw(g, q, S, rng(S + tile * 97 | 0)); g.globalAlpha = dirt * .5; g.drawImage(grain(), 0, 0, S, S); g.globalAlpha = 1; q.globalAlpha = .12; q.drawImage(grain(), 0, 0, S, S);
  const m = new THREE.MeshStandardMaterial({ map: tex(c, true), normalMap: tex(normalFrom(h, k)), roughness: rough, metalness: metal, vertexColors: true, ...rest });
  m.userData.tile = tile; return m;
}
const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`, gray = v => `rgb(${v},${v},${v})`;

function bricks(bw, bh, pal, mortar) {
  return (g, q, S, R) => { g.fillStyle = mortar; g.fillRect(0, 0, S, S); q.fillStyle = '#303030'; q.fillRect(0, 0, S, S); const nx = S / bw, ny = S / bh;
    for (let j = 0; j < ny; j++) for (let i = -1; i <= nx; i++) { const x = (i + (j % 2) * .5) * bw, y = j * bh, p = pal[(R() * pal.length) | 0]; g.fillStyle = hsl(p[0] + R() * 6 - 3, p[1] + R() * 8 - 4, p[2] + R() * 9 - 4); g.fillRect(x + 1.5, y + 1.5, bw - 3, bh - 3); q.fillStyle = gray(165 + R() * 60); q.fillRect(x + 2, y + 2, bw - 4, bh - 4); } };
}
const planks = (n, pal) => (g, q, S, R) => { const w = S / n; for (let i = 0; i < n; i++) { const p = pal[(R() * pal.length) | 0]; g.fillStyle = hsl(p[0], p[1], p[2] + R() * 8 - 4); g.fillRect(i * w, 0, w, S); q.fillStyle = gray(150 + R() * 40); q.fillRect(i * w, 0, w, S); for (let k = 0; k < 26; k++) { const x = i * w + R() * w; g.strokeStyle = `rgba(${R() > .5 ? '20,10,4' : '255,220,170'},${R() * .16})`; g.lineWidth = .6 + R() * 1.6; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + R() * 5 - 2, S * .3, x + R() * 5 - 2, S * .7, x, S); g.stroke(); } g.fillStyle = 'rgba(15,8,4,.75)'; g.fillRect(i * w, 0, 2.2, S); q.fillStyle = '#101010'; q.fillRect(i * w, 0, 3, S); } };
const tiles = (h, s, l) => (g, q, S, R) => { // 筒瓦：縱向瓦壟 + 橫向疊瓦
  const n = 8, w = S / n, rows = 8, rh = S / rows; g.fillStyle = hsl(h, s, l); g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) { for (let j = 0; j < rows; j++) { const y = j * rh; g.fillStyle = hsl(h + R() * 8 - 4, s + R() * 10 - 5, l + R() * 10 - 5); g.fillRect(i * w, y, w, rh); const gr = g.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, 'rgba(0,0,0,.42)'); gr.addColorStop(.2, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,240,220,.10)'); g.fillStyle = gr; g.fillRect(i * w, y, w, rh); }
    const x = i * w, a = g.createLinearGradient(x, 0, x + w, 0); a.addColorStop(0, 'rgba(0,0,0,.6)'); a.addColorStop(.28, 'rgba(0,0,0,.05)'); a.addColorStop(.5, 'rgba(255,245,230,.17)'); a.addColorStop(.72, 'rgba(0,0,0,.05)'); a.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = a; g.fillRect(x, 0, w, S);
    const b = q.createLinearGradient(x, 0, x + w, 0); for (let k = 0; k <= 8; k++) b.addColorStop(k / 8, gray(Math.sin(k / 8 * Math.PI) ** .7 * 215 + 20)); q.fillStyle = b; q.fillRect(x, 0, w, S); }
  for (let j = 0; j < rows; j++) { const y = j * rh, b = q.createLinearGradient(0, y, 0, y + rh); b.addColorStop(0, 'rgba(0,0,0,.5)'); b.addColorStop(.25, 'rgba(0,0,0,0)'); q.fillStyle = b; q.fillRect(0, y, S, rh); } };
const stones = (n, pal, gap = '#4a443c') => (g, q, S, R) => { g.fillStyle = gap; g.fillRect(0, 0, S, S); q.fillStyle = '#202020'; q.fillRect(0, 0, S, S); const c = S / n;
  for (let j = 0; j < n; j++) { let x = -((j % 2) * c * .5); while (x < S) { const w = c * (.8 + R() * .7), p = pal[(R() * pal.length) | 0], y = j * c; g.fillStyle = hsl(p[0], p[1], p[2] + R() * 12 - 6); g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, c - 4, c * .16); g.fill(); q.fillStyle = gray(140 + R() * 80); q.beginPath(); q.roundRect(x + 3, y + 3, w - 6, c - 6, c * .2); q.fill(); x += w; } } };

export const M = {};
export function initMats() {
  const red = [[12, 55, 37], [9, 52, 33], [15, 50, 41], [6, 46, 30]];
  M.brick = surf(bricks(64, 24, red, '#b9a892'), { tile: 2.2, k: 1.8, rough: .92 });
  M.oldbrick = surf(bricks(64, 26, [[14, 42, 33], [10, 38, 27], [20, 30, 38], [8, 44, 36]], '#85755f'), { tile: 2.4, k: 2.6, dirt: .8, rough: .97 });
  M.stone = surf(stones(6, [[38, 10, 56], [30, 12, 50], [210, 5, 54]]), { tile: 3, k: 2.2, dirt: .5, rough: .93 });
  M.cobble = surf(stones(12, [[30, 12, 54], [18, 16, 48], [36, 10, 60]], '#57493c'), { tile: 4, k: 1.6, dirt: .5 });
  M.plaster = surf((g, q, S) => { g.fillStyle = '#f3efe6'; g.fillRect(0, 0, S, S); }, { tile: 5, k: 1.2, dirt: .42, rough: .95 });
  M.paint = surf((g, q, S) => { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); }, { S: 128, tile: 3, k: .6, dirt: .14, rough: .62 });
  M.concrete = surf((g, q, S, R) => { g.fillStyle = '#c3bfb4'; g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(40,36,30,.35)'; g.fillRect(0, i * S / 4, S, 2); q.fillStyle = '#333'; q.fillRect(0, i * S / 4, S, 3); } for (let i = 0; i < 40; i++) { const x = R() * S, y = R() * S * .6, a = g.createLinearGradient(0, y, 0, y + 190); a.addColorStop(0, 'rgba(52,44,32,.15)'); a.addColorStop(1, 'rgba(52,44,32,0)'); g.fillStyle = a; g.fillRect(x, y, 3 + R() * 12, 190); } }, { tile: 6, k: 1.4, dirt: .35, rough: .95 });
  M.wood = surf(planks(8, [[26, 38, 31], [22, 36, 27], [30, 34, 36]]), { tile: 2.2, k: 1.6, rough: .84 });
  M.darkwood = surf(planks(8, [[22, 28, 17], [18, 26, 14], [26, 24, 20]]), { tile: 2.2, k: 1.6, rough: .85 });
  M.palewood = surf(planks(6, [[33, 42, 56], [30, 40, 50], [36, 44, 61]]), { tile: 2.4, k: 1.2, rough: .8 });
  M.roof = surf(tiles(14, 42, 30), { tile: 2.6, k: 2.6, rough: .8 });
  M.darkroof = surf(tiles(205, 9, 23), { tile: 2.6, k: 2.6, rough: .7 });
  M.goldroof = surf(tiles(25, 72, 42), { tile: 2.6, k: 2.4, rough: .42 });
  M.greenroof = surf(tiles(158, 30, 31), { tile: 2.6, k: 2.4, rough: .55 });
  M.tin = surf((g, q, S, R) => { g.fillStyle = '#c9c9c4'; g.fillRect(0, 0, S, S); for (let i = 0; i < 24; i++) { const x = i * S / 24, b = q.createLinearGradient(x, 0, x + S / 24, 0); b.addColorStop(0, '#222'); b.addColorStop(.5, '#ddd'); b.addColorStop(1, '#222'); q.fillStyle = b; q.fillRect(x, 0, S / 24, S); } for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${130 + R() * 30},${62 + R() * 20},24,${R() * .34})`; g.fillRect(((R() * 24) | 0) * S / 24, R() * S, S / 24, 30 + R() * 160); } }, { tile: 3, k: 2, rough: .6, metal: .25 });
  M.metal = surf((g, q, S) => { g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, S, S); }, { S: 128, tile: 2, k: .5, dirt: .3, rough: .42, metal: .75 });
  M.rust = surf((g, q, S, R) => { g.fillStyle = '#71462d'; g.fillRect(0, 0, S, S); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${R() * 120 + 50},${R() * 50 + 22},16,.3)`; g.fillRect(R() * S, R() * S, R() * 30, R() * 30); } }, { S: 256, tile: 2.4, k: 1.2, dirt: .8, rough: .9, metal: .3 });
  M.rock = surf((g, q, S) => { const im = g.createImageData(S, S), hh = q.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4, n = fbm(x / 64, y / 32, 6, 8), v = 110 + n * 150; im.data[i] = v; im.data[i + 1] = v * .96; im.data[i + 2] = v * .89; hh.data[i] = hh.data[i + 1] = hh.data[i + 2] = n * 255; im.data[i + 3] = hh.data[i + 3] = 255; } g.putImageData(im, 0, 0); q.putImageData(hh, 0, 0); }, { tile: 6, k: 5, dirt: .3, rough: .96 });
  M.cloth = surf((g, q, S) => { g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 4) { g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(i, 0, 2, S); g.fillRect(0, i, S, 2); q.fillStyle = 'rgba(0,0,0,.3)'; q.fillRect(i, 0, 2, S); q.fillRect(0, i, S, 2); } }, { S: 128, tile: 1, k: .8, dirt: .18, rough: .95, side: THREE.DoubleSide });
  M.straw = surf((g, q, S, R) => { g.fillStyle = '#b8944e'; g.fillRect(0, 0, S, S); for (let i = 0; i < 1500; i++) { const x = R() * S, y = R() * S; g.strokeStyle = hsl(36 + R() * 12, 45, 34 + R() * 36); g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 8 - 4, y + 40); g.stroke(); q.strokeStyle = gray(R() * 255); q.beginPath(); q.moveTo(x, y); q.lineTo(x + 3, y + 40); q.stroke(); } }, { S: 256, tile: 1.6, k: 1.4, rough: 1 });
  // 木造外牆：木條玻璃窗，夜間亮燈
  const win = (emCol) => { const S = 256, c = mkCanvas(S), g = c.getContext('2d'), e = mkCanvas(S), q = e.getContext('2d'); g.fillStyle = '#2f3b40'; g.fillRect(0, 0, S, S); const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, '#6f8791'); gr.addColorStop(.5, '#34454d'); gr.addColorStop(1, '#4d626b'); g.fillStyle = gr; g.fillRect(0, 0, S, S); const w = q.createRadialGradient(S / 2, S * .55, 10, S / 2, S / 2, S * .7); w.addColorStop(0, emCol[0]); w.addColorStop(1, emCol[1]); q.fillStyle = w; q.fillRect(0, 0, S, S);
    for (const z of [g, q]) { z.fillStyle = z === g ? '#4a3423' : '#000'; for (let i = 0; i <= 2; i++) { z.fillRect(i * S / 2 - 8, 0, 16, S); } for (let i = 0; i <= 3; i++) z.fillRect(0, i * S / 3 - 6, S, 12); }
    const m = new THREE.MeshStandardMaterial({ map: tex(c, true), emissiveMap: tex(e, true), emissive: 0xffffff, emissiveIntensity: 0, roughness: .25, metalness: .1, vertexColors: true }); m.userData = { tile: 1.5, glow: 2.1, base: .04 }; return m; };
  M.window = win(['#ffcf86', '#c8762c']);
  M.dark = new THREE.MeshStandardMaterial({ color: 0x1b1511, roughness: .95, vertexColors: true, emissive: 0xff9a3c, emissiveIntensity: 0 }); M.dark.userData = { tile: 1, glow: .34, base: 0 };
  const emis = (col, base, glow) => { const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: base, roughness: .6, vertexColors: true }); m.userData = { tile: 1, base, glow }; return m; };
  M.lantern = emis(0xd62a16, .18, 2.3); M.bulb = emis(0xffc46b, .3, 4.5); M.white = emis(0xfff3d8, .15, 2.6); M.fire = emis(0xff6a14, 3.2, 1); M.ember = emis(0xff4a10, 1.1, .6); M.sky = emis(0xffa24a, 1.5, 1.7); M.neon = emis(0xff5a8a, .3, 3);
  M.gold = new THREE.MeshStandardMaterial({ color: 0xd8a23c, metalness: .85, roughness: .34, vertexColors: true }); M.gold.userData.tile = 1;
  M.glass = new THREE.MeshStandardMaterial({ color: 0xa8cfd8, metalness: .2, roughness: .06, transparent: true, opacity: .42, vertexColors: true }); M.glass.userData.tile = 1;
  M.plain = new THREE.MeshStandardMaterial({ roughness: .72, vertexColors: true }); M.plain.userData.tile = 1;
  M.gloss = new THREE.MeshStandardMaterial({ roughness: .2, metalness: .05, vertexColors: true }); M.gloss.userData.tile = 1;
  // 葉片
  const leaf = (fn, o = {}) => { const S = 256, c = mkCanvas(S), g = c.getContext('2d'); fn(g, S, rng(5)); const t = tex(c, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: .42, side: THREE.DoubleSide, roughness: .82, vertexColors: true, ...o }); m.userData = { tile: 0, leaf: true }; sway(m, o.sway ?? .12); return m; };
  const blob = (n, len, wid, spread) => (g, S, R) => { g.translate(S / 2, S / 2); for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * S * spread; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + (R() - .5) * 1.6); g.fillStyle = hsl(0, 0, 70 + R() * 30); g.beginPath(); g.ellipse(0, 0, len * (.6 + R() * .6), wid * (.6 + R() * .6), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-len, 0); g.lineTo(len, 0); g.stroke(); g.restore(); } };
  M.leaf = leaf(blob(170, 15, 7.5, .41)); M.needle = leaf(blob(300, 20, 2.4, .40)); M.bamboo = leaf(blob(120, 24, 3.6, .40), { sway: .4 });
  M.frond = leaf((g, S) => { for (let k = 0; k < 2; k++) for (let i = 0; i < 40; i++) { const y = S - i / 40 * S, w = Math.sin((i + 3) / 43 * Math.PI) ** .55 * S * .46; g.strokeStyle = hsl(0, 0, 66 + i * .7); g.lineWidth = 5; g.beginPath(); g.moveTo(S / 2, y); g.quadraticCurveTo(S / 2 + (k ? 1 : -1) * w * .6, y - 22, S / 2 + (k ? 1 : -1) * w, y - 6 + i * .3); g.stroke(); } g.fillStyle = '#ddd'; g.fillRect(S / 2 - 3, 0, 6, S); }, { sway: .3 });
  M.banana = leaf((g, S, R) => { g.fillStyle = '#d8d8d8'; g.beginPath(); g.moveTo(S / 2, S); g.bezierCurveTo(S * .04, S * .72, S * .1, S * .16, S / 2, 4); g.bezierCurveTo(S * .9, S * .16, S * .96, S * .72, S / 2, S); g.fill(); for (let i = 0; i < 44; i++) { const y = i / 44 * S; g.strokeStyle = `rgba(0,0,0,${.06 + R() * .16})`; g.beginPath(); g.moveTo(S / 2, y + 22); g.lineTo(S * .06, y - 5); g.moveTo(S / 2, y + 22); g.lineTo(S * .94, y - 5); g.stroke(); } g.fillStyle = '#fff'; g.fillRect(S / 2 - 3, 0, 6, S); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const y = 30 + R() * 190, s = R() > .5; g.beginPath(); g.moveTo(s ? 0 : S, y); g.lineTo(s ? S * .35 : S * .65, y + 18); g.lineTo(s ? 0 : S, y + 8); g.fill(); } }, { sway: .25 });
  M.grass = leaf((g, S, R) => { for (let i = 0; i < 46; i++) { const x = R() * S, t = R() * .7 + .3, b = (R() - .5) * 60; g.fillStyle = hsl(0, 0, 60 + R() * 40); g.beginPath(); g.moveTo(x - 4, S); g.quadraticCurveTo(x - 2 + b * .3, S - t * S * .5, x + b, S - t * S); g.quadraticCurveTo(x + 4 + b * .3, S - t * S * .5, x + 4, S); g.fill(); } }, { sway: .3, alphaTest: .35 });
  return M;
}
// 隨風擺動：頂點越高擺幅越大
export function sway(m, amt) { m.onBeforeCompile = s => { if (m.userData.leaf) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); s.uniforms.uT = U.time; s.uniforms.uW = U.wind; s.vertexShader = 'uniform float uT,uW;\n' + s.vertexShader.replace('#include <project_vertex>', `
  vec4 wp0=vec4(transformed,1.);
  #ifdef USE_INSTANCING
   wp0=instanceMatrix*wp0;
  #endif
  float sw=${amt.toFixed(3)}*(.35+uW*1.8)*clamp(transformed.y*.28,0.,1.6);
  wp0.x+=sin(uT*(1.3+uW*2.)+wp0.x*.35+wp0.z*.22)*sw+uW*sw*.6; wp0.z+=cos(uT*1.1+wp0.x*.27)*sw*.6;
  vec4 mvPosition=modelViewMatrix*wp0; gl_Position=projectionMatrix*mvPosition;`); }; m.customProgramCacheKey = () => 'sway' + amt; }
// 任意顏色的發光材質（燈節花燈）
export const glow = c => M['g' + c] || (M['g' + c] = Object.assign(new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .3, roughness: .6, vertexColors: true }), { userData: { tile: 1, base: .3, glow: 1.5 } }));
export function setNight(n) { U.night.value = n; for (const k in M) { const u = M[k].userData; if (u.glow !== undefined) M[k].emissiveIntensity = u.base + u.glow * n; } }
