// 植物與岩石
import * as THREE from 'three';
import { M, rng, fbm, vnoise } from './tex.js';
import { part, gridGeo } from './geom.js';

const leafQuad = (p, mat, R, cx, cy, cz, r, n, size, c, up = .3) => { // 葉叢：法線朝外，受光柔和
  for (let i = 0; i < n; i++) {
    const a = R() * 6.283, b = Math.acos(2 * R() - 1), d = r * (.45 + R() * .5), x = Math.cos(a) * Math.sin(b) * d, y = Math.cos(b) * d * .8, z = Math.sin(a) * Math.sin(b) * d;
    const g = new THREE.PlaneGeometry(size, size); g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(R() * 3, R() * 6, R() * 3)));
    const N = g.attributes.normal, P = g.attributes.position;
    for (let k = 0; k < N.count; k++) { const v = new THREE.Vector3(x + P.getX(k) * .6, y + P.getY(k) * .6 + r * up, z + P.getZ(k) * .6).normalize(); N.setXYZ(k, v.x, v.y, v.z); }
    p.add(g, mat, cx + x, cy + y, cz + z, { c: new THREE.Color(c).multiplyScalar(.78 + (y / r * .5 + .5) * .6 + R() * .2) });
  }
};
const up = g => { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); return g; };
function fronds(p, R, mat, x, y, z, n, L, W, c) {
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + R() * .3, k = .5 + R() * .7;
    const g = gridGeo(2, 5, (u, v) => { const s = (u - .5) * W, t = v * L, h = Math.sin(v * 1.7) * L * .42 * k - v * v * L * .36 - Math.abs(u - .5) * .35; return [s, h, t, u, v]; });
    p.add(g, mat, x, y, z, { ry: a, c: new THREE.Color(c).multiplyScalar(.8 + R() * .35) });
  }
}
const blade = (w, h) => { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h * .46, 0); return up(g); };
const bark = M => M.darkwood;

const FL = {
  tree(p, R) { p.cyl(.28, .16, 3, bark(M), 0, -.3, 0, { seg: 7, c: 0xc9b09a }); for (let i = 0; i < 5; i++) { const a = i * 1.26 + R(), r = i ? 1.2 + R() * .5 : 0, y = 3.6 + (i ? R() * .9 : 1.1); if (i) p.rod([0, 2, 0], [Math.cos(a) * r, y - .3, Math.sin(a) * r], .07, bark(M)); leafQuad(p, M.leaf, R, Math.cos(a) * r, y, Math.sin(a) * r, 1.35, 11, 1.9, 0x6f9440); } },
  camphor(p, R) { p.cyl(.6, .34, 4, bark(M), 0, -.4, 0, { seg: 8, c: 0xd6bfa4 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .6 + (i / 9) * 3, y = 5.2 + R() * 1.6 - r * .12; p.rod([0, 3, 0], [Math.cos(a) * r, y - .4, Math.sin(a) * r], .12, bark(M)); leafQuad(p, M.leaf, R, Math.cos(a) * r, y, Math.sin(a) * r, 1.8, 13, 2.5, 0x5f8a38); } },
  banyan(p, R) {
    for (let i = 0; i < 7; i++) p.rod([Math.cos(i) * .8, -.5, Math.sin(i) * .8], [Math.cos(i) * .3, 4, Math.sin(i) * .3], .35, bark(M), { c: 0xcbb49c });
    for (let i = 0; i < 16; i++) { const a = i * .393, r = 1.5 + R() * 3.5; p.rod([Math.cos(a) * r, -.4, Math.sin(a) * r], [Math.cos(a) * r * .7, 5, Math.sin(a) * r * .7], .05 + R() * .05, bark(M), { c: 0xb59f86, seg: 4 }); }
    for (let i = 0; i < 13; i++) { const a = i * 2.4, r = Math.sqrt(i / 13) * 5, y = 6.6 + R() - r * .16; p.rod([0, 3.6, 0], [Math.cos(a) * r, y - .6, Math.sin(a) * r], .18, bark(M)); leafQuad(p, M.leaf, R, Math.cos(a) * r, y, Math.sin(a) * r, 2, 14, 2.6, 0x4f7a34); }
  },
  pine(p, R) { p.cyl(.26, .08, 9, bark(M), 0, -.3, 0, { seg: 6 }); for (let i = 0; i < 7; i++) leafQuad(p, M.needle, R, 0, 2.6 + i, 0, 1.9 - i * .2, 8, 2.2 - i * .16, 0x47683a); },
  cypress(p, R) { p.cone(.7, 2, bark(M), 0, -.3, 0, { seg: 8, c: 0xd9a27a }); p.cyl(.26, .07, 10, bark(M), 0, -.3, 0, { seg: 6, c: 0xd9a27a }); for (let i = 0; i < 8; i++) leafQuad(p, M.needle, R, 0, 3 + i, 0, 1.45 - i * .13, 8, 1.9 - i * .14, 0xb5622c); },
  bamboo(p, R) {
    for (let i = 0; i < 9; i++) {
      const a = R() * 6.3, r = R() * .8, bx = Math.cos(a) * r, bz = Math.sin(a) * r, lx = Math.cos(a) * (1 + R()), lz = Math.sin(a) * (1 + R()), h = 5 + R() * 3;
      p.tube([[bx, -.2, bz], [bx + lx * .25, h * .6, bz + lz * .25], [bx + lx, h, bz + lz]], .05, M.plain, { c: 0x8aa04c, n: 6, seg: 5 }); leafQuad(p, M.bamboo, R, bx + lx * .8, h * .86, bz + lz * .8, 1.1, 5, 2, 0x86a548);
    }
  },
  palm(p, R) { p.tube([[0, -.3, 0], [.35, 3.6, .1], [.2, 7.6, 0]], .15, bark(M), { n: 8, c: 0xd8c4a8 }); fronds(p, R, M.frond, .2, 7.5, 0, 13, 2.5, 1.05, 0x86a64e); },
  banana(p, R) { for (let k = 0; k < 2; k++) { const x = k * 1.1, h = 2.2 + R(); p.cyl(.17, .11, h, M.plain, x, -.2, k * .5, { c: 0x8a9a55, seg: 7 }); fronds(p, R, M.banana, x, h - .3, k * .5, 8, 2.5, .95, 0x86b040); for (let i = 0; i < 14; i++) p.sph(.09, M.plain, x + .4 + Math.cos(i * 1.3) * .16, h - .6 - (i / 14) * .7, k * .5 + Math.sin(i * 1.3) * .16, { c: 0xb5bf3a, s: [1, 1.9, 1], seg: 5 }); } },
  tea(p, R) { for (let i = 0; i < 5; i++) leafQuad(p, M.leaf, R, i * .62 - 1.24, .42, 0, .55, 6, .95, 0x4c7d33, .8); },
  rice(p, R) { for (let i = 0; i < 9; i++) p.add(blade(1.1, .85), M.grass, (i % 3 - 1) * .62 + R() * .2, 0, ((i / 3 | 0) - 1) * .62 + R() * .2, { ry: R() * 3, c: new THREE.Color(1, 1, 1).multiplyScalar(.8 + R() * .3) }); },
  grass(p, R) { for (let i = 0; i < 3; i++) p.add(blade(.9, .55), M.grass, R() * .5 - .25, 0, R() * .5 - .25, { ry: i * 1.1 }); },
  reed(p, R) { for (let i = 0; i < 5; i++) p.add(blade(1.5, 1.5), M.grass, R() * 1.2 - .6, 0, R() * 1.2 - .6, { ry: R() * 3 }); },
  blossom(p, R) { p.cyl(.24, .14, 3, bark(M), 0, -.3, 0, { seg: 7 }); for (let i = 0; i < 6; i++) { const a = i * 1.05, r = i ? 1.2 : 0, y = 3.7 + R(); leafQuad(p, M.leaf, R, Math.cos(a) * r, y, Math.sin(a) * r, 1.3, 7, 1.8, 0x6b8f3f); leafQuad(p, M.leaf, R, Math.cos(a) * r, y + .25, Math.sin(a) * r, 1.4, 5, 1.2, 0xf6f2e4); } },
  far(p) { const g = new THREE.IcosahedronGeometry(1, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = .8 + vnoise(P.getX(i) * 2 + 9, P.getY(i) * 2 + P.getZ(i) * 3 + 9) * .45; P.setXYZ(i, P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k); } g.computeVertexNormals(); p.add(g, M.plain, 0, .5, 0); },
};
const protos = {};
export const flora = (k, v = 0) => protos[k + v] || (protos[k + v] = part(p => FL[k](p, rng(v * 31 + k.length * 7 + 3))));

const rg = {};
export function rockGeo(seed = 1, f = 1.3, amp = .5, det = 3) {
  const key = [seed, f, amp, det].join(); if (rg[key]) return rg[key];
  const g = new THREE.IcosahedronGeometry(1, det), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 - amp / 2 + fbm(x * f + seed * 7 + 9, y * f + z * f * 1.7 + 9, 3) * amp; P.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals();
  const N = g.attributes.normal, acc = new Map(); // 合併重複頂點的法線，讓岩石表面平順
  const kf = i => `${P.getX(i).toFixed(3)},${P.getY(i).toFixed(3)},${P.getZ(i).toFixed(3)}`;
  for (let i = 0; i < P.count; i++) { const k = kf(i), v = acc.get(k) || new THREE.Vector3(); v.x += N.getX(i); v.y += N.getY(i); v.z += N.getZ(i); acc.set(k, v); }
  for (let i = 0; i < P.count; i++) { const v = acc.get(kf(i)).clone().normalize(); N.setXYZ(i, v.x, v.y, v.z); }
  return rg[key] = g;
}
export const rock = (p, x, y, z, s, c = 0xb0a898, seed = 1) => p.add(rockGeo(seed % 5), M.rock, x, y, z, { s, c, ry: seed });
