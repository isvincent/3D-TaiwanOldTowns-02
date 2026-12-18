// 幾何工具：Part 會把許多零件依材質合併成少量網格，並自動以公尺比例貼圖
import * as THREE from 'three';
import { M } from './tex.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const cache = new Map(); const cg = (k, f) => { let g = cache.get(k); if (!g) cache.set(k, g = f()); return g; };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = V(), _s = V(1, 1, 1), _n = V(), _c = new THREE.Color(), _nm = new THREE.Matrix3();

export class Part extends THREE.Group {
  constructor() { super(); this.bins = new Map(); this.mx = new THREE.Matrix4(); this.stack = []; this.boxes = []; this.hull = new THREE.Box3(); }
  push(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.stack.push(this.mx.clone()); this.mx.multiply(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), V(s, s, s))); return this; }
  pop() { this.mx = this.stack.pop(); return this; }
  at(x, y, z, ry, f, s) { this.push(x, y, z, ry, s); f(this); return this.pop(); }
  add(geo, mat = M.plain, x = 0, y = 0, z = 0, o = {}) {
    const s = o.s; _s.set(1, 1, 1); if (s !== undefined) Array.isArray(s) ? _s.set(...s) : _s.setScalar(s);
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)), _s).premultiply(this.mx);
    let b = this.bins.get(mat); if (!b) this.bins.set(mat, b = []); b.push({ geo, m: _m.clone(), c: o.c, uv: o.uv }); return this;
  }
  box(w, h, d, mat, x = 0, y = 0, z = 0, o = {}) { this.add(cg('box', () => new THREE.BoxGeometry(1, 1, 1)), mat, x, y + h / 2, z, { ...o, s: [w, h, d] }); if (o.solid) this.solid(w, h, d, x, y, z); return this; }
  solid(w, h, d, x = 0, y = 0, z = 0) { const m = this.mx.clone().multiply(new THREE.Matrix4().makeTranslation(x, y + h / 2, z)); this.boxes.push({ m, w, h, d }); return this; }
  cyl(r0, r1, h, mat, x = 0, y = 0, z = 0, o = {}) { const n = o.seg || 12, k = r0 ? r1 / r0 : 1; this.add(cg(`c${n}_${k.toFixed(3)}_${o.open ? 1 : 0}`, () => new THREE.CylinderGeometry(k, 1, 1, n, 1, !!o.open)), mat, x, o.mid ? y : y + h / 2, z, { ...o, s: [r0, h, r0] }); return this; }
  cone(r, h, mat, x, y, z, o = {}) { this.add(cg('k' + (o.seg || 12), () => new THREE.ConeGeometry(1, 1, o.seg || 12)), mat, x, y + h / 2, z, { ...o, s: [r, h, r] }); return this; }
  sph(r, mat, x, y, z, o = {}) { const s = o.s || [1, 1, 1]; this.add(cg('s' + (o.seg || 14), () => new THREE.SphereGeometry(1, o.seg || 14, Math.ceil((o.seg || 14) * .7))), mat, x, y, z, { ...o, s: [r * s[0], r * s[1], r * s[2]] }); return this; }
  tor(R, r, mat, x, y, z, o = {}) { this.add(cg(`t${(r / R).toFixed(3)}_${o.arc || 0}`, () => new THREE.TorusGeometry(1, r / R, 8, 24, o.arc || 6.2832)), mat, x, y, z, { ...o, s: R }); return this; }
  rod(a, b, r, mat, o = {}) { const A = V(...a), B = V(...b), d = B.clone().sub(A), l = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()); const m = new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, V(r, l, r)).premultiply(this.mx); let bn = this.bins.get(mat); if (!bn) this.bins.set(mat, bn = []); bn.push({ geo: cg('c' + (o.seg || 7) + 'rod', () => new THREE.CylinderGeometry(1, 1, 1, o.seg || 7)), m, c: o.c }); return this; }
  tube(pts, r, mat, o = {}) { this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), o.n || pts.length * 5, r, o.seg || 6), mat, 0, 0, 0, o); return this; }
  lathe(pts, mat, x = 0, y = 0, z = 0, o = {}) { this.add(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), o.seg || 20), mat, x, y, z, o); return this; }
  bake({ shadow = true } = {}) {
    for (const [mat, list] of this.bins) {
      let nv = 0, ni = 0; for (const e of list) { nv += e.geo.attributes.position.count; ni += e.geo.index ? e.geo.index.count : e.geo.attributes.position.count; }
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), T = new Float32Array(nv * 2), C = new Float32Array(nv * 3), I = new (nv > 65535 ? Uint32Array : Uint16Array)(ni); let v = 0, k = 0; const tile = mat.userData.tile ?? 1;
      for (const e of list) {
        const a = e.geo.attributes, n = a.position.count; _nm.getNormalMatrix(e.m); if (e.c !== undefined) _c.set(e.c); else _c.setRGB(1, 1, 1);
        const flip = e.m.determinant() < 0;
        for (let i = 0; i < n; i++) {
          _p.fromBufferAttribute(a.position, i).applyMatrix4(e.m); _n.fromBufferAttribute(a.normal, i).applyMatrix3(_nm).normalize(); const j = v + i;
          P[j * 3] = _p.x; P[j * 3 + 1] = _p.y; P[j * 3 + 2] = _p.z; N[j * 3] = _n.x; N[j * 3 + 1] = _n.y; N[j * 3 + 2] = _n.z;
          if (e.uv || !tile) { T[j * 2] = a.uv.getX(i); T[j * 2 + 1] = a.uv.getY(i); } else { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z); if (ay > ax && ay > az) { T[j * 2] = _p.x / tile; T[j * 2 + 1] = _p.z / tile; } else if (ax > az) { T[j * 2] = _p.z / tile; T[j * 2 + 1] = _p.y / tile; } else { T[j * 2] = _p.x / tile; T[j * 2 + 1] = _p.y / tile; } }
          if (a.color) { C[j * 3] = a.color.getX(i) * _c.r; C[j * 3 + 1] = a.color.getY(i) * _c.g; C[j * 3 + 2] = a.color.getZ(i) * _c.b; } else { C[j * 3] = _c.r; C[j * 3 + 1] = _c.g; C[j * 3 + 2] = _c.b; }
        }
        const ix = e.geo.index, m = ix ? ix.count : n; for (let i = 0; i < m; i += 3) { const q = t => (ix ? ix.getX(t) : t) + v; I[k + i] = q(i); I[k + i + 1] = q(flip ? i + 2 : i + 1); I[k + i + 2] = q(flip ? i + 1 : i + 2); } k += m; v += n;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(T, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(new THREE.BufferAttribute(I, 1));
      g.computeBoundingBox(); g.computeBoundingSphere(); this.hull.union(g.boundingBox);
      const o = new THREE.Mesh(g, mat); o.castShadow = shadow && !mat.transparent; o.receiveShadow = true; o.userData.own = true; super.add(o);
    }
    this.bins.clear(); return this;
  }
  node(o) { super.add(o); return o; } // 加入會動的子物件
}
export const part = f => { const p = new Part(); f(p); return p.bake(); };

// ---- 曲面屋頂 ----
function gridGeo(nx, ny, f) { const P = [], T = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const r = f(i / nx, j / ny); P.push(r[0], r[1], r[2]); T.push(r[3], r[4]); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; I.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
export { gridGeo };
// 雙坡頂；lift>0 時成為燕尾脊
export function gable(p, mat, w, d, h, o = {}) {
  const { x = 0, y = 0, z = 0, lift = 0, curve = .25, ox = .5, oz = .8, wall, ridge = true, ridgeMat = M.plaster, ridgeC = 0xd8c8b0, ry = 0 } = o, W = w + ox * 2, D = d + oz * 2, sl = Math.hypot(D / 2, h), t = mat.userData.tile || 2;
  const yy = (u, v) => h * (1 - v) - curve * h * 4 * v * (1 - v) * .5 + lift * Math.abs(u) ** 2.6 * (1 - v * .55);
  const drop = h * oz / (d / 2 + oz) * .8; p.push(x, y - drop, z, ry);
  const nx = lift ? 14 : 2, ny = curve ? 5 : 1;
  for (const s of [1, -1]) {
    p.add(gridGeo(nx, ny, (a, v) => { const u = (a * 2 - 1) * s; return [u * W / 2, yy(u, v) + .16, s * v * D / 2, a * W / t, -v * sl / t]; }), mat, 0, 0, 0, { uv: 1 });
    p.add(gridGeo(nx, ny, (a, v) => { const u = (1 - a * 2) * s; return [u * W / 2, yy(u, v) - .02, s * v * D / 2, a, v]; }), M.darkwood, 0, 0, 0);
    p.add(gridGeo(nx, 1, (a, v) => { const u = (a * 2 - 1) * s; return [u * W / 2, yy(u, 1) + .17 - v * .22, s * (D / 2 + .01), a, v]; }), M.plaster, 0, 0, 0, { c: o.fascia ?? 0x7a5a44 });
    const e = []; // 山牆側封邊
    for (const q of [1, -1]) p.add(gridGeo(ny, 1, (a, v) => { const k = q * s > 0 ? a : 1 - a; return [s * (W / 2 + .01), yy(1, k) + .18 - v * .24, q * k * D / 2 * (q * s > 0 ? 1 : 1), a, v]; }), M.plaster, 0, 0, 0, { c: o.fascia ?? 0x7a5a44 });
  }
  if (wall) for (const s of [1, -1]) { const sh = new THREE.Shape(), n = 8, k = d / D; sh.moveTo(-d / 2, 0); for (let i = 0; i <= n; i++) { const q = -1 + i / n * 2, v = Math.abs(q) * k; sh.lineTo(q * d / 2, yy(w / W, v)); } sh.lineTo(d / 2, 0); p.add(new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: false }), wall, s * w / 2 - (s > 0 ? .2 : 0), 0, 0, { ry: 0, c: o.wallC, ...{ ry: Math.PI / 2 * 1 } }); }
  if (ridge) { const n = lift ? 16 : 2, rh = lift ? .42 : .26, rw = lift ? .2 : .16, top = u => yy(u, 0) + .12; const ext = lift ? 1.06 : 1.0;
    for (const s of [1, -1]) p.add(gridGeo(n, 1, (a, v) => { const u = (a * 2 - 1) * s * ext; return [u * W / 2, top(Math.max(-1.1, Math.min(1.1, u))) + v * rh + (lift ? Math.max(0, Math.abs(u) - .9) * 3.2 * v * lift : 0), s * rw, a, v]; }), ridgeMat, 0, 0, 0, { c: ridgeC });
    p.add(gridGeo(n, 1, (a, v) => { const u = (a * 2 - 1) * ext; return [u * W / 2, top(u) + rh + (lift ? Math.max(0, Math.abs(u) - .9) * 3.2 * lift : 0), (v * 2 - 1) * rw, a, v]; }), o.ridgeTop || mat, 0, 0, 0, { uv: 1 }); }
  p.pop(); return h - drop;
}
// 攢尖／廡殿／腰簷：外圈多邊形收到內圈多邊形
export function skirt(p, mat, outer, inner, h, o = {}) {
  const { x = 0, y = 0, z = 0, curve = .3, lift = .3 } = o, n = outer.length, t = mat.userData.tile || 2; p.push(x, y, z, o.ry || 0);
  for (let i = 0; i < n; i++) { const A = outer[i], B = outer[(i + 1) % n], a = inner[i], b = inner[(i + 1) % n], L = Math.hypot(B[0] - A[0], B[1] - A[1]), S = Math.hypot((A[0] + B[0] - a[0] - b[0]) / 2, (A[1] + B[1] - a[1] - b[1]) / 2, h);
    const f = (u, v, dy) => { const X0 = a[0] + (b[0] - a[0]) * u, Z0 = a[1] + (b[1] - a[1]) * u, X1 = A[0] + (B[0] - A[0]) * u, Z1 = A[1] + (B[1] - A[1]) * u, q = Math.abs(u * 2 - 1) ** 4; return [X0 + (X1 - X0) * v, h * (1 - v) - curve * h * 2 * v * (1 - v) + lift * q * v * v + dy, Z0 + (Z1 - Z0) * v]; };
    p.add(gridGeo(8, 5, (u, v) => { const r = f(1 - u, v, .16); return [...r, (1 - u) * L / t, -v * S / t]; }), mat, 0, 0, 0, { uv: 1 });
    p.add(gridGeo(8, 5, (u, v) => [...f(u, v, 0), u, v]), M.darkwood); p.add(gridGeo(8, 1, (u, v) => { const r = f(1 - u, 1, .16 - v * .2); return [...r, u, v]; }), M.plaster, 0, 0, 0, { c: o.fascia ?? 0x6b4a36 });
    if (o.hips !== false) { const c = []; for (let k = 0; k <= 5; k++) { const r = f(0, k / 5, .2); c.push(r); } p.tube(c, .09, mat, { n: 8, seg: 5 }); } }
  p.pop();
}
export const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
export const ngon = (n, r, a = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a + i / n * 6.28318) * r, Math.sin(a + i / n * 6.28318) * r]);
export const hip = (p, mat, w, d, h, o = {}) => { const ov = o.over ?? .9; skirt(p, mat, rect(w + ov * 2, d + ov * 2), rect(Math.max(w - d, 0) + .02, .02), h, { ...o, y: (o.y || 0) - .15 }); const r = Math.max(w - d, 0) / 2; if (r) p.at(o.x || 0, (o.y || 0) + h - .05, o.z || 0, o.ry || 0, q => q.box(r * 2 + .5, .34, .3, mat)); };

// ---- 拱牆：有拱門與窗洞的立面 ----
const arch = (S, x, y, w, h, flat) => { const a = new THREE.Path(), r = w / 2; a.moveTo(x - r, y); a.lineTo(x - r, y + h - (flat ? 0 : r)); if (flat) a.lineTo(x + r, y + h); else a.absarc(x, y + h - r, r, Math.PI, 0, true); a.lineTo(x + r, y); a.lineTo(x - r, y); S.holes.push(a); };
export function facade(w, h, holes, depth = .4, top) { return cg(`f${w}_${h}_${depth}_${JSON.stringify(holes)}_${top || ''}`, () => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); (PED[top] || (() => { }))(s, w, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0); holes.forEach(q => arch(s, ...q)); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 7 }); }); }
const PED = {
  curve: (s, w, h) => { s.lineTo(w * .46, h + .5); s.lineTo(w * .3, h + .5); s.bezierCurveTo(w * .26, h + 1.5, w * .14, h + 1.1, w * .12, h + 1.9); s.absarc(0, h + 1.9, w * .12, 0, Math.PI, false); s.bezierCurveTo(-w * .14, h + 1.1, -w * .26, h + 1.5, -w * .3, h + .5); s.lineTo(-w * .46, h + .5); },
  tri: (s, w, h) => { s.lineTo(w / 2, h + .7); s.lineTo(w * .28, h + .7); s.lineTo(0, h + 2.1); s.lineTo(-w * .28, h + .7); s.lineTo(-w / 2, h + .7); },
  step: (s, w, h) => { s.lineTo(w / 2, h + .6); s.lineTo(w * .25, h + .6); s.lineTo(w * .25, h + 1.3); s.lineTo(-w * .25, h + 1.3); s.lineTo(-w * .25, h + .6); s.lineTo(-w / 2, h + .6); },
  flat: (s, w, h) => { s.lineTo(w / 2, h + .8); s.lineTo(-w / 2, h + .8); },
};
// 船體放樣
export function hullGeo(L, W, H, { sheer = .5, bow = 1, stern = .6, flat = .5 } = {}) {
  const k = [L, W, H, sheer, bow, stern, flat].join(); return cg('h' + k, () => { const nx = 22, ny = 8; const sec = (t, a) => { const u = t * 2 - 1, f = u > 0 ? Math.pow(1 - u ** 2.2, .75 / bow) : Math.pow(1 - (Math.abs(u) ** 3) * (1 - stern), .9), hw = W / 2 * Math.max(.02, f), top = H + sheer * u * u * H; const ang = a * Math.PI; const c = Math.cos(ang), q = Math.sin(ang); return [u * L / 2 * (1 - .12 * q * Math.max(0, u)), top * (1 - Math.pow(q, flat)), hw * Math.sign(c) * Math.pow(Math.abs(c), .5)]; };
    const hull = gridGeo(nx, ny, (t, a) => { const p = sec(t, a); return [...p, t * L / 2, a * 3]; }); const ix = hull.index.array; return hull; });
}
