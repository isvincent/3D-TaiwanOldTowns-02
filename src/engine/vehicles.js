// 船、火車、道路車輛、動物（皆以 +x 為前進方向）
import * as THREE from 'three';
import { M, rng } from './tex.js';
import { part, gridGeo, hullGeo } from './geom.js';
import { rockGeo } from './nature.js';

const H2 = Math.PI / 2;
const hull = (p, L, W, H, c, o) => { p.add(hullGeo(L, W, H, o), M.wood, 0, -.35, 0, { c }); p.box(L * .74, .12, W * .78, M.palewood, 0, H * .55, 0); };
const battenSail = (p, x, y, z, w, h, c, yaw = .35) => p.at(x, y, z, yaw, q => {
  q.add(gridGeo(6, 8, (u, v) => [(u - .28) * w * (1 - v * .28) + v * w * .06, v * h * (1 + .12 * u), Math.sin(u * 3.14) * .5, u * w, v * h]), M.cloth, 0, 0, 0, { c, uv: 1 });
  for (let i = 0; i <= 6; i++) q.rod([-.28 * w * (1 - i * .046), i * h / 6, .1], [.72 * w * (1 - i * .046), i * h / 6 * 1.12, .1], .05, M.wood);
});
export const BOAT = {
  junk: (c = 0xb0522e) => part(p => {
    hull(p, 13, 4, 2.2, 0xc98a5a, { sheer: .55, stern: .75, bow: .8 }); p.box(3.2, 1.7, 3, M.wood, -3.6, 1.4, 0);
    p.add(gridGeo(6, 1, (u, v) => [(v - .5) * 3.6, Math.sin(u * 3.14) * .8, (u - .5) * -3.2, v, u]), M.straw, -3.6, 3.05, 0); p.box(.6, 1.4, 3.6, M.paint, -6, 1.9, 0, { c: 0x9a3524 });
    p.cyl(.16, .08, 10, M.wood, 1, .8, 0); p.cyl(.13, .07, 7, M.wood, 4.6, .9, 0); battenSail(p, 1, 2.6, .1, 5.4, 7, c); battenSail(p, 4.6, 2.5, .1, 3.2, 4.6, c, .5);
    for (const s of [-1, 1]) { p.sph(.3, M.paint, 5.1, 1.75, s * .95, { c: 0xf4efe0, s: [1, 1, .4], seg: 8 }); p.sph(.14, M.paint, 5.15, 1.78, s * 1.07, { c: 0x111111, seg: 6 }); }
    for (let i = 0; i < 5; i++) p.box(.8, .7, .8, M.palewood, -.8 + (i % 3) * .95, 1.3 + (i / 3 | 0) * .7, i % 2 ? .7 : -.5);
  }),
  galleon: () => part(p => {
    hull(p, 22, 6, 4, 0x9a6a42, { sheer: .35, stern: .85 }); p.box(5, 3, 4.8, M.wood, -8, 2.6, 0); p.box(3, 1.6, 4.4, M.wood, -9.2, 5.6, 0); for (let i = 0; i < 4; i++) p.box(.1, .8, .7, M.window, -10.55, 3.6, -1.6 + i * 1.05); p.box(3, 1.4, 4, M.wood, 7.4, 3, 0);
    for (const [x, h] of [[-5, 13], [1, 17], [6.5, 13]]) {
      p.cyl(.26, .1, h, M.wood, x, 2, 0);
      for (let k = 0; k < 3; k++) { const y = 2 + h * (.28 + k * .24), w = 7.4 - k * 1.7, hh = h * .2; p.rod([x, y + hh, -w / 2], [x, y + hh, w / 2], .09, M.wood); p.add(gridGeo(6, 4, (u, v) => [1.2 * Math.sin(v * 3.14) * Math.sin(u * 2.9 + .15) + .1, v * hh, (u - .5) * w * (1 + (1 - v) * .12), u * 3, v * 2]), M.cloth, x, y, 0, { c: 0xefe6d2, uv: 1 }); }
      for (const s of [-2.6, 2.6]) p.rod([x, 2 + h * .9, 0], [x - 4, 3.4, s], .03, M.cloth); p.add(gridGeo(4, 1, (u, v) => [-u * 2, v * .8 + Math.sin(u * 5) * .1, Math.sin(u * 4) * .2, u, v]), M.cloth, x, 2 + h, 0, { c: 0xc0472c });
    }
    p.rod([9.5, 4, 0], [14, 6.6, 0], .14, M.wood); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { p.box(.7, .6, .1, M.dark, -5 + i * 2.1, 2.1, s * 2.86); p.cyl(.14, .12, .8, M.metal, -5 + i * 2.1, 2.4, s * 3, { rx: H2, mid: 1, c: 0x333333 }); }
  }),
  sampan: () => part(p => { hull(p, 6, 1.5, .8, 0xb98a5c, { sheer: .5, stern: .5 }); p.rod([-2.6, 2, .6], [-3.6, -.3, 1], .05, M.wood); p.box(.8, .5, .8, M.straw, .6, .5, 0); }),
  canoe: () => part(p => { hull(p, 5.4, .95, .6, 0x8a6038, { sheer: .7, stern: .25, bow: .7 }); p.rod([.2, 1.3, .9], [.9, -.3, .7], .04, M.wood); }),
  fishing: (c = 0x2f6f9a) => part(p => {
    p.add(hullGeo(10, 3.2, 2, { sheer: .5, stern: .85 }), M.paint, 0, -.4, 0, { c: 0xf2efe6 }); p.add(hullGeo(10.15, 3.3, .9, { sheer: .2, stern: .85 }), M.paint, 0, -.45, 0, { c }); p.box(7, .12, 2.5, M.palewood, 0, 1.1, 0);
    p.box(2.6, 2, 2, M.paint, -1.4, 1.2, 0, { c: 0xf6f3ea }); p.box(.1, .9, 1.7, M.window, -.07, 2.1, 0); p.box(3, .15, 2.4, M.paint, -1.4, 3.2, 0, { c }); p.cyl(.07, .05, 4, M.metal, -1.4, 3.2, 0);
    p.rod([-1.4, 7, 0], [4.4, 2, 0], .025, M.metal); p.rod([-1.4, 7, 0], [-4.6, 1.8, 0], .025, M.metal); for (let i = 0; i < 6; i++) p.sph(.15, M.bulb, -.6 + i * .8, 4.4 - i * .3, 0, { seg: 7 }); p.box(.8, .6, 1.4, M.paint, 2.4, 1.2, 0, { c: 0xe08a3a });
  }),
  steamer: () => part(p => {
    p.add(hullGeo(28, 6, 4, { sheer: .25, stern: .7 }), M.paint, 0, -.6, 0, { c: 0x25292c }); p.add(hullGeo(28.1, 6.05, 1.2, { sheer: .05, stern: .7 }), M.paint, 0, -.65, 0, { c: 0x8a2f20 }); p.box(20, .2, 5, M.palewood, 0, 2.4, 0);
    p.box(11, 2.2, 4.2, M.paint, -1, 2.5, 0, { c: 0xefe8d6 }); p.box(11.04, .7, 4.24, M.window, -1, 3.4, 0); p.box(5, 1.8, 3.4, M.paint, 1.5, 4.7, 0, { c: 0xefe8d6 }); p.cyl(1, .9, 5, M.paint, -1.4, 4.7, 0, { c: 0x191919, seg: 16 }); p.cyl(1.02, 1, .9, M.paint, -1.4, 7.6, 0, { c: 0xc43f28, seg: 16 });
    for (const x of [7.5, -8.5]) { p.cyl(.16, .08, 9, M.wood, x, 2.4, 0); p.rod([x, 4, 0], [x - 4, 8, 1.6], .08, M.wood); } for (let i = 0; i < 8; i++) p.box(1.1, .9, 1.1, M.palewood, 5 + (i % 4) * 1.2, 2.6, i < 4 ? -1 : 1);
  }),
  ferry: () => part(p => { p.add(hullGeo(13, 4, 2, { sheer: .3, stern: .85 }), M.paint, 0, -.4, 0, { c: 0xf4f2ea }); p.add(hullGeo(13.1, 4.05, .9, { sheer: .1, stern: .85 }), M.paint, 0, -.45, 0, { c: 0x2a6a8c }); p.box(8, 2, 3.3, M.paint, -.5, 1.3, 0, { c: 0xf8f6ee }); p.box(8.05, .9, 3.35, M.window, -.5, 1.9, 0); p.box(8.6, .15, 3.7, M.paint, -.5, 3.3, 0, { c: 0xe0a03a }); p.box(2, 1.4, 2.4, M.window, 2, 3.45, 0); }),
  cruise: () => part(p => {
    p.add(hullGeo(60, 10, 8, { sheer: .2, stern: .85, flat: .35 }), M.paint, 0, -1, 0, { c: 0xf6f4ee }); p.add(hullGeo(60.2, 10.1, 1.6, { sheer: 0, stern: .85 }), M.paint, 0, -1.05, 0, { c: 0x1f3f63 });
    for (let i = 0; i < 5; i++) { const L = 46 - i * 3; p.box(L, 2.2, 9 - i * .5, M.paint, -2 - i * .6, 5.4 + i * 2.3, 0, { c: 0xfaf8f2 }); for (const s of [-1, 1]) for (let k = 0; k < L / 1.5; k++) p.box(.9, 1, .08, M.window, -2 - i * .6 - L / 2 + .9 + k * 1.5, 6 + i * 2.3, s * (4.52 - i * .25)); } p.box(4, 4.6, 4, M.paint, -13, 17, 0, { c: 0xd5532f });
  }),
  container: () => part(p => {
    p.add(hullGeo(58, 9, 6, { sheer: .15, stern: .9, flat: .3 }), M.paint, 0, -1, 0, { c: 0x2d4d5e }); p.add(hullGeo(58.2, 9.1, 1.6, { sheer: 0, stern: .9 }), M.paint, 0, -1.05, 0, { c: 0x8c3524 });
    const R = rng(4), C = [0xb9482f, 0x2f6b8a, 0xd29a3a, 0x3f7d5a, 0x8a8f94, 0xe0dccf]; for (let x = 0; x < 6; x++) for (let z = 0; z < 3; z++) { const n = 2 + (R() * 2.6 | 0); for (let y = 0; y < n; y++) p.box(5.9, 2.4, 2.4, M.tin, -14 + x * 6.2, 4.2 + y * 2.45, (z - 1) * 2.5, { c: C[R() * 6 | 0] }); }
    p.box(5, 10, 8, M.paint, -22, 4, 0, { c: 0xf3efe4 }); p.box(5.1, 1, 7.6, M.window, -22, 12, 0); p.cyl(1, .9, 4, M.paint, -25.6, 11, 0, { c: 0xc9502e });
  }),
};

const bogie = (p, x, g = 1.05, r = .42) => { for (const s of [-1, 1]) for (const dx of [-.75, .75]) p.cyl(r, r, .16, M.metal, x + dx, r, s * g / 2, { rx: H2, mid: 1, c: 0x3a3a3a, seg: 14 }); p.box(2.3, .3, g * .8, M.metal, x, r - .05, 0, { c: 0x2b2b2b }); };
export const CAR = {
  steam: () => part(p => {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) p.cyl(.62, .62, .16, M.metal, -1.4 + i * 1.35, .62, s * .6, { rx: H2, mid: 1, c: 0x5a1f18, seg: 18 }); for (const s of [-1, 1]) p.box(4.4, .14, .1, M.metal, .6, .55, s * .72);
    p.box(8, .35, 1.5, M.metal, 0, 1.1, 0, { c: 0x1d1f20 }); p.cyl(.86, .86, 5.4, M.metal, 1.1, 2.15, 0, { rz: H2, mid: 1, c: 0x1c1e20, seg: 20 }); for (const x of [-1, .6, 2.2]) p.cyl(.89, .89, .1, M.gold, x, 2.15, 0, { rz: H2, mid: 1, seg: 20 });
    p.cyl(.9, .9, .2, M.metal, 3.85, 2.15, 0, { rz: H2, mid: 1, c: 0x34383a, seg: 20 }); p.cyl(.22, .34, 1.1, M.metal, 3, 2.9, 0, { c: 0x1c1e20 }); p.sph(.42, M.metal, 1.5, 3, 0, { c: 0x1c1e20 }); p.sph(.36, M.gold, .1, 3, 0); p.cyl(.22, .22, .3, M.white, 4, 3, 0, { rz: H2, mid: 1 });
    p.box(2.1, 2.3, 2.1, M.metal, -2.6, 1.4, 0, { c: 0x1c1e20 }); p.box(2.5, .15, 2.4, M.metal, -2.6, 3.7, 0, { c: 0x26292a }); for (const s of [-1, 1]) p.box(1.1, .8, .06, M.window, -2.6, 2.5, s * 1.06); p.box(.3, .6, 2.1, M.paint, 4.3, .5, 0, { c: 0xb03a24 }); p.W = 9; p.funnel = [3, 4.1];
  }),
  diesel: (a = 0x2b5f43, b = 0xe6a23a) => part(p => {
    bogie(p, -2.6); bogie(p, 2.6); p.box(9, .4, 2, M.metal, 0, .85, 0, { c: 0x2a2a2a }); p.box(2.4, 2.6, 2.1, M.paint, 1.4, 1.2, 0, { c: a }); p.box(4.6, 1.9, 1.7, M.paint, -1.9, 1.2, 0, { c: a }); p.box(1.8, 1.9, 1.7, M.paint, 3.4, 1.2, 0, { c: a }); p.box(9.02, .3, 2.12, M.paint, 0, 1.2, 0, { c: b });
    for (const s of [-1, 1]) p.box(1.2, .8, .05, M.window, 1.4, 2.7, s * 1.06); p.box(.05, .8, 1.6, M.window, 2.62, 2.75, 0); p.cyl(.2, .2, .2, M.white, 4.35, 2.5, 0, { rz: H2, mid: 1 }); p.W = 9.4; p.funnel = [-1.5, 3.2];
  }),
  rail: (a = 0x2a5a86, b = 0xeee3c8) => part(p => {
    bogie(p, -4.6); bogie(p, 4.6); p.box(14, 2.5, 2.5, M.paint, 0, .9, 0, { c: a }); p.box(14.04, .95, 2.54, M.paint, 0, 1.95, 0, { c: b });
    for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) p.box(1, .8, .05, M.window, -5.2 + i * 1.3, 2.02, s * 1.28); p.box(1, 2, .05, M.paint, 5.9, 1.1, s * 1.28, { c: 0xc9c0aa }); p.box(.05, .9, 2, M.window, s * 7.03, 2.1, 0); for (const z of [-.8, .8]) p.cyl(.15, .15, .1, M.white, s * 7.05, 1.35, z, { rz: H2, mid: 1 }); }
    p.add(gridGeo(8, 1, (u, v) => [(v - .5) * 14, Math.sin(u * 3.14) * .42, (u - .5) * -2.6, u, v]), M.paint, 0, 3.4, 0, { c: 0xb9bcb8 }); p.box(2, .35, 1.4, M.metal, -1.5, 3.8, 0); p.W = 14.8;
  }),
  coal: () => part(p => { bogie(p, 0, 1.05, .36); p.box(4.2, 1.5, 2, M.rust, 0, .75, 0); p.box(3.9, .1, 1.7, M.plain, 0, 2.2, 0, { c: 0x141414 }); const R = rng(2); for (let i = 0; i < 34; i++) p.add(rockGeo(i % 4, 1.5, .6, 1), M.gloss, (R() - .5) * 3.6, 2.28 + R() * .25, (R() - .5) * 1.5, { s: .2 + R() * .16, c: 0x1b1b1d }); p.W = 4.7; }),
  logs: () => part(p => { bogie(p, -1.8, 1.05, .34); bogie(p, 1.8, 1.05, .34); p.box(6.6, .3, 1.8, M.wood, 0, .8, 0); for (let i = 0; i < 6; i++) { const y = i < 3 ? 1.45 : i < 5 ? 2.05 : 2.6, z = i < 3 ? (i - 1) * .7 : i < 5 ? (i - 3.5) * .7 : 0; p.cyl(.34, .32, 6.4, M.wood, 0, y, z, { rz: H2, mid: 1 }); for (const s of [-1, 1]) p.cyl(.33, .33, .04, M.palewood, s * 3.2, y, z, { rz: H2, mid: 1 }); } p.W = 7; }),
  banana: (c = 0x9ab23c) => part(p => { bogie(p, 0, 1.05, .34); p.box(4, .3, 1.9, M.wood, 0, .75, 0); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.box(.1, 1.2, .1, M.wood, -1.9 + i * .76, 1, s * .9); const R = rng(8); for (let i = 0; i < 60; i++) p.sph(.2, M.plain, (R() - .5) * 3.6, 1.2 + R(), (R() - .5) * 1.6, { c: R() < .3 ? 0xcfc544 : c, s: [1.5, .7, .7], seg: 6 }); p.W = 4.5; }),
  trolley: () => part(p => { for (const x of [-.8, .8]) for (const s of [-1, 1]) p.cyl(.28, .28, .1, M.metal, x, .28, s * .5, { rx: H2, mid: 1, c: 0x333333 }); p.box(2.8, .2, 1.5, M.wood, 0, .5, 0); for (const x of [-.9, 0, .9]) { p.box(.5, .4, 1.4, M.paint, x, .7, 0, { c: 0xc44a2c }); p.box(.08, .9, 1.4, M.paint, x - .26, .9, 0, { c: 0xe0a640 }); } for (const x of [-1.3, 1.3]) for (const z of [-.7, .7]) p.cyl(.035, .035, 2, M.metal, x, .7, z); p.box(3, .1, 1.7, M.paint, 0, 2.7, 0, { c: 0x2f7a66 }); p.W = 3.4; }),
  timber: () => part(p => { for (const x of [-.8, .8]) for (const s of [-1, 1]) p.cyl(.28, .28, .1, M.metal, x, .28, s * .5, { rx: H2, mid: 1, c: 0x333333 }); p.box(2.8, .2, 1.4, M.wood, 0, .5, 0); for (let i = 0; i < 3; i++) p.cyl(.26, .24, 4, M.wood, 0, i < 2 ? .96 : 1.4, i < 2 ? (i - .5) * .56 : 0, { rz: H2, mid: 1 }); p.W = 4.4; }),
  mine: (ore = 0xc99a3a) => part(p => { for (const x of [-.5, .5]) for (const s of [-1, 1]) p.cyl(.22, .22, .1, M.metal, x, .22, s * .42, { rx: H2, mid: 1, c: 0x333333 }); p.box(1.7, .9, 1.1, M.rust, 0, .4, 0); for (let i = 0; i < 12; i++) p.add(rockGeo(i % 4, 1.5, .6, 1), M.rock, Math.cos(i * 2.4) * .5, 1.3 + (i % 3) * .07, Math.sin(i * 2.4) * .3, { s: .2, c: ore }); p.W = 2.1; }),
};

const wheel = (p, x, z, r, t = .2) => { p.cyl(r, r, t, M.plain, x, r, z, { rx: H2, mid: 1, c: 0x1c1c1c, seg: 16 }); p.cyl(r * .55, r * .55, t + .02, M.metal, x, r, z, { rx: H2, mid: 1, seg: 12 }); };
const spoke = (p, x, z, r) => { p.tor(r, .05, M.wood, x, r, z); for (let i = 0; i < 4; i++) p.box(r * 2, .05, .05, M.wood, x, r - .02, z, { rz: i * .785 }); p.cyl(.1, .1, .2, M.wood, x, r, z, { rx: H2, mid: 1 }); };
const ox = (p, x, z, c = 0x4c433d) => {
  p.sph(.62, M.plain, x, 1.1, z, { c, s: [1.5, .88, .8] }); p.sph(.3, M.plain, x + 1.15, 1.35, z, { c, s: [1.3, .95, .8] }); p.sph(.4, M.plain, x + .7, 1.28, z, { c, s: [1, .9, .75] });
  for (const s of [-1, 1]) { p.tube([[x + 1, 1.55, z + s * .15], [x + .9, 1.7, z + s * .5], [x + .6, 1.85, z + s * .6]], .05, M.plain, { c: 0x2c2824, n: 6 }); for (const dx of [-.6, .55]) p.cyl(.11, .08, .8, M.plain, x + dx, 0, z + s * .3, { c, seg: 7 }); }
};
export const ROAD = {
  bus: (c = 0x3d7f8c) => part(p => { for (const x of [-2.8, 2.8]) for (const s of [-1, 1]) wheel(p, x, s * 1.05, .5); p.box(9, 2.3, 2.4, M.paint, 0, .5, 0, { c: 0xf0e8d2 }); p.box(9.04, .7, 2.44, M.paint, 0, .5, 0, { c }); p.box(8.4, .8, 2.45, M.window, 0, 1.7, 0); p.box(.05, 1, 2.1, M.window, 4.5, 1.5, 0); p.box(8.8, .12, 2.3, M.paint, 0, 2.8, 0); for (const z of [-.8, .8]) p.box(.06, .22, .35, M.white, 4.53, .9, z); }),
  car: (c = 0xb8bcbf) => part(p => { for (const x of [-1.3, 1.3]) for (const s of [-1, 1]) wheel(p, x, s * .75, .33); p.box(4.1, .7, 1.7, M.gloss, 0, .35, 0, { c }); p.box(2.2, .6, 1.5, M.window, -.2, 1.05, 0); p.box(1.8, .06, 1.4, M.gloss, -.2, 1.65, 0, { c }); for (const z of [-.55, .55]) { p.box(.05, .16, .3, M.white, 2.06, .72, z); p.box(.05, .16, .3, M.lantern, -2.06, .72, z); } }),
  truck: (c = 0x4f7d66) => part(p => { for (const x of [-1.6, 1.7]) for (const s of [-1, 1]) wheel(p, x, s * .85, .42); p.box(1.5, 1.7, 1.9, M.paint, 1.8, .6, 0, { c }); p.box(.05, .7, 1.6, M.window, 2.56, 1.4, 0); p.box(3.4, .9, 2, M.wood, -.8, .85, 0); for (let i = 0; i < 6; i++) p.box(.95, .8, .85, M.palewood, -2 + (i % 3) * 1.05, 1.3, i < 3 ? -.45 : .45); }),
  scooter: (c = 0xd0482e) => part(p => { for (const x of [-.6, .6]) wheel(p, x, 0, .27, .12); p.box(.9, .22, .3, M.gloss, -.25, .5, 0, { c }); p.box(.65, .12, .28, M.plain, -.3, .74, 0, { c: 0x222222 }); p.box(.12, .7, .34, M.gloss, .5, .35, 0, { c, rz: .25 }); p.box(.06, .06, .65, M.metal, .38, 1.05, 0); p.sph(.09, M.white, .55, .95, 0); }),
  bike: (c = 0x3a7d8c) => part(p => { for (const x of [-.55, .55]) { p.tor(.34, .025, M.plain, x, .36, 0, { c: 0x222222 }); for (let i = 0; i < 4; i++) p.box(.66, .01, .01, M.metal, x, .36, 0, { rz: i * .785 }); } for (const [a, b] of [[[-.55, .36, 0], [-.1, .4, 0]], [[-.1, .4, 0], [.42, .85, 0]], [[-.55, .36, 0], [-.2, .85, 0]], [[-.1, .4, 0], [-.2, .9, 0]], [[-.2, .85, 0], [.42, .85, 0]], [[.55, .36, 0], [.4, 1, 0]]]) p.rod(a, b, .025, M.gloss, { c }); p.box(.28, .07, .16, M.plain, -.22, .92, 0, { c: 0x222222 }); p.rod([.4, 1, -.25], [.4, 1, .25], .02, M.metal); }),
  rickshaw: () => part(p => { for (const s of [-1, 1]) spoke(p, 0, s * .6, .55); p.box(.9, .5, 1, M.paint, -.1, .6, 0, { c: 0x2b2320 }); p.box(.12, .9, 1, M.paint, -.5, .9, 0, { c: 0x7a2a20 }); p.add(gridGeo(6, 1, (u, v) => [-.5 + Math.sin(u * 1.6) * 1.1, Math.cos(u * 1.6) * .2 + .2 - u * .1, (v - .5) * -1.1, u, v]), M.cloth, 0, 1.75, 0, { c: 0x2a2a2c }); for (const s of [-1, 1]) p.rod([.2, .7, s * .35], [2, .95, s * .35], .03, M.wood); }),
  oxcart: (load = 'sack') => part(p => {
    for (const s of [-1, 1]) spoke(p, -1.2, s * .85, .75); p.box(2.8, .15, 1.4, M.wood, -1, .8, 0); for (const s of [-1, 1]) { p.box(2.8, .4, .08, M.wood, -1, 1, s * .7); p.rod([.2, .85, s * .5], [2.4, 1.1, s * .4], .05, M.wood); }
    for (let i = 0; i < 7; i++) load === 'oyster' ? p.add(rockGeo(i % 4, 1.4, .7, 1), M.rock, -1.9 + i * .3, 1.2, (i % 2 - .5) * .6, { s: .34, c: 0x8d8f8a }) : p.sph(.38, M.cloth, -1.9 + (i % 4) * .6, 1.15 + (i / 4 | 0) * .4, (i % 2 - .5) * .6, { c: 0xcdb88c, s: [1.2, .8, .9], seg: 8 }); ox(p, 1.9, 0);
  }),
  cart: () => part(p => { for (const s of [-1, 1]) spoke(p, 0, s * .6, .45); p.box(1.8, .12, 1.1, M.wood, 0, .6, 0); for (let i = 0; i < 4; i++) p.box(.7, .6, .48, M.palewood, -.5 + (i % 2) * .8, .72, (i / 2 | 0) * .5 - .25); for (const s of [-1, 1]) p.rod([.7, .65, s * .4], [1.9, .9, s * .4], .03, M.wood); }),
  harvester: () => part(p => { for (const s of [-1, 1]) p.box(2.8, .8, .5, M.plain, -.2, 0, s * .8, { c: 0x222222 }); p.box(3, 1.4, 1.8, M.paint, -.4, .8, 0, { c: 0xc93f2a }); p.box(1.1, 1.3, 1.1, M.window, .5, 2.1, .2); p.box(1.3, .1, 1.3, M.paint, .5, 3.4, .2, { c: 0xf2ece0 }); p.rod([-1.4, 2, -.5], [-2.6, 3.6, -1.8], .16, M.paint, { c: 0xe9e2d2 }); p.box(.8, .5, 2.6, M.metal, 1.9, .15, 0); }),
  float: () => part(p => { // 真人藝閣花車
    p.box(7, 1, 3, M.paint, 0, .5, 0, { c: 0xb5342a }); for (const x of [-2.3, 2.3]) for (const s of [-1, 1]) wheel(p, x, s * 1.35, .45); for (let i = 0; i < 30; i++) p.sph(.2, i % 3 ? M.paint : M.bulb, -3.4 + (i % 15) * .49, 1.5, i < 15 ? 1.5 : -1.5, { c: i % 2 ? 0xf2a4b8 : 0xffe2a0, seg: 6 });
    p.box(3, 1.4, 2.2, M.paint, -1.6, 1.5, 0, { c: 0xd9a441 }); for (const x of [-2.9, -.3]) for (const s of [-1, 1]) p.cyl(.1, .1, 2.4, M.gold, x, 2.9, s); p.cone(2.3, 1.2, M.goldroof, -1.6, 5.2, 0, { seg: 4, ry: .785 }); for (let i = 0; i < 4; i++) { const x = .6 + (i % 2) * 1.3, z = (i / 2 | 0) * 1.4 - .7; p.cone(.42, 1.2, M.cloth, x, 1.5, z, { c: [0xf08aa8, 0x6ab0c0, 0xf2c050, 0xc95a8a][i] }); p.sph(.17, M.plain, x, 2.85, z, { c: 0xf0c8a4, seg: 10 }); p.sph(.18, M.plain, x, 2.94, z - .02, { c: 0x1a1412, seg: 10, s: [1, .9, 1] }); p.cyl(.16, .2, .4, M.cloth, x, 2.4, z, { c: 0xf6e6c0 }); }
  }),
  palanquin: () => part(p => { p.box(1.3, 1.5, 1.2, M.paint, 0, 1, 0, { c: 0xa82a1e }); for (const x of [-.6, .6]) for (const s of [-1, 1]) p.cyl(.06, .06, 1.6, M.gold, x, 1, s * .58); p.box(1.5, .14, 1.4, M.gold, 0, .95, 0); p.cone(1.25, .9, M.goldroof, 0, 2.5, 0, { seg: 4, ry: .785 }); p.sph(.16, M.gold, 0, 3.5, 0); for (const s of [-1, 1]) p.rod([-2.4, 1.2, s * .75], [2.4, 1.2, s * .75], .05, M.wood); p.box(.06, .7, .6, M.dark, .66, 1.4, 0); }),
};
export const ANIMAL = {
  ox: () => part(p => ox(p, 0, 0)),
  deer: () => part(p => {
    const c = 0xa9713f; p.sph(.4, M.plain, 0, .95, 0, { c, s: [1.5, .85, .75] }); p.rod([.45, 1.05, 0], [.78, 1.6, 0], .12, M.plain, { c }); p.sph(.15, M.plain, .88, 1.66, 0, { c, s: [1.5, .9, .8], seg: 8 });
    for (const s of [-1, 1]) { for (const x of [-.4, .4]) p.cyl(.05, .035, .8, M.plain, x, 0, s * .17, { c, seg: 6 }); p.rod([.78, 1.75, s * .05], [.7, 2.2, s * .25], .02, M.plain, { c: 0xd8c4a0 }); p.rod([.74, 2, s * .16], [.95, 2.2, s * .22], .016, M.plain, { c: 0xd8c4a0 }); }
    for (let i = 0; i < 16; i++) p.sph(.035, M.plain, -.4 + (i % 8) * .12, 1.12 + (i % 3) * .06, (i < 8 ? 1 : -1) * .27, { c: 0xf3e8d2, seg: 5 });
  }),
  cat: (c = 0xd98c3f) => part(p => {
    p.sph(.15, M.plain, 0, .2, 0, { c, s: [1.5, 1, .85], seg: 10 }); p.sph(.115, M.plain, .25, .34, 0, { c, seg: 10 });
    for (const s of [-1, 1]) { p.cone(.045, .1, M.plain, .25, .41, s * .07, { c, seg: 4 }); p.sph(.018, M.gloss, .35, .36, s * .045, { c: 0x2c5a2a, seg: 6 }); for (const x of [-.14, .14]) p.cyl(.03, .03, .17, M.plain, x, 0, s * .07, { c, seg: 6 }); }
    p.tube([[-.2, .22, 0], [-.36, .34, .03], [-.36, .52, 0]], .026, M.plain, { c, n: 8 }); p.sph(.05, M.plain, .34, .31, 0, { c: 0xf6ecdc, seg: 7 });
  }),
  crab: () => part(p => {
    p.sph(.2, M.gloss, 0, .16, 0, { c: 0x5a4a6a, s: [1, .6, 1.4], seg: 10 }); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) p.rod([(i - 1) * .1, .16, s * .2], [(i - 1) * .22, 0, s * .46], .022, M.plain, { c: 0xb0603a }); p.cyl(.012, .012, .14, M.plain, .14, .22, s * .07); p.sph(.025, M.plain, .14, .37, s * .07, { c: 0x111111, seg: 5 }); }
    p.sph(.15, M.gloss, .22, .26, .24, { c: 0xe86a2a, s: [.6, 1.3, .7], seg: 8 }); p.sph(.06, M.gloss, .2, .18, -.2, { c: 0xe8a04a, seg: 6 });
  }),
  egret: () => part(p => { p.sph(.24, M.plain, 0, .85, 0, { c: 0xf7f5ef, s: [1.6, .8, .7], seg: 10 }); p.tube([[.3, .9, 0], [.5, 1.15, 0], [.42, 1.4, 0], [.55, 1.55, 0]], .05, M.plain, { c: 0xf7f5ef }); p.cone(.03, .3, M.plain, .74, 1.4, 0, { rz: -H2, c: 0x222222 }); for (const s of [-1, 1]) p.cyl(.02, .02, .75, M.plain, 0, 0, s * .08, { c: 0x222222 }); }),
  gull: () => part(p => { p.sph(.16, M.plain, 0, 0, 0, { c: 0xf8f6f0, s: [1.9, .8, .8], seg: 8 }); for (const s of [-1, 1]) p.add(gridGeo(4, 1, (u, v) => [(v - .5) * -.4 * (1 - u * .6) - u * .15, Math.sin(u * 2.4) * .22, s * u * .95, u, v]), M.cloth, 0, 0, 0, { c: 0xe9ecec }); }),
};
