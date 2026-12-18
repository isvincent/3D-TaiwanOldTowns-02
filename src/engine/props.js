// 可拖曳的小物件：g = 外型，col = Rapier 碰撞體，m = 重量倍率
import { M } from './tex.js';
import { part } from './geom.js';
import { rockGeo } from './nature.js';
const H2 = Math.PI / 2;
export const PROP = {
  crate: () => ({ n: '木箱', col: ['box', .5, .4, .5], g: part(p => { p.box(1, .8, 1, M.palewood, 0, -.4, 0); for (const s of [-1, 1]) { for (const x of [-.46, .46]) p.box(.1, .82, .1, M.wood, x, -.41, s * .47); p.box(1.04, .1, .06, M.wood, 0, .3, s * .5); p.box(1.04, .1, .06, M.wood, 0, -.4, s * .5); } }) }),
  barrel: () => ({ n: '木桶', col: ['cyl', .5, .42], m: 1.2, g: part(p => { p.lathe([[0, -.5], [.34, -.5], [.43, 0], [.34, .5], [0, .5]], M.wood); for (const y of [-.34, .34]) p.tor(.39, .025, M.metal, 0, y, 0, { rx: H2 }); }) }),
  jar: (c = 0x7a4424) => ({ n: '陶甕', col: ['cyl', .5, .36], g: part(p => p.lathe([[0, -.5], [.24, -.5], [.4, -.1], [.38, .2], [.22, .38], [.28, .48], [.2, .48], [.16, .36], [0, .34]], M.gloss, 0, 0, 0, { c, seg: 24 })) }),
  bowl: (c = 0x4f86a0) => ({ n: '瓷碗', col: ['cyl', .14, .34], m: .4, g: part(p => p.lathe([[0, -.14], [.14, -.14], [.16, -.1], [.34, .14], [.31, .14], [.12, -.06], [0, -.06]], M.gloss, 0, 0, 0, { c, seg: 24 })) }),
  basket: (c = 0xd98032) => ({ n: '竹籃', col: ['cyl', .3, .5], m: .8, g: part(p => { p.lathe([[0, -.3], [.36, -.3], [.5, .2], [.46, .2], [.3, -.22], [0, -.22]], M.straw); for (let i = 0; i < 16; i++) p.sph(.12, M.plain, Math.cos(i * 2.4) * .3 * Math.sqrt(i / 16), .12 + (i < 6 ? .1 : 0), Math.sin(i * 2.4) * .3 * Math.sqrt(i / 16), { c, seg: 7 }); }) }),
  log: () => ({ n: '原木', col: ['cylx', 1.5, .3], m: 2, g: part(p => { p.cyl(.3, .28, 3, M.wood, 0, 0, 0, { rz: H2, mid: 1 }); for (const s of [-1, 1]) { p.cyl(.29, .29, .03, M.palewood, s * 1.5, 0, 0, { rz: H2, mid: 1 }); p.tor(.16, .01, M.wood, s * 1.52, 0, 0, { ry: H2 }); } }) }),
  coal: () => ({ n: '煤塊', col: ['ball', .3], g: part(p => p.add(rockGeo(3, 1.5, .7, 1), M.gloss, 0, 0, 0, { s: .36, c: 0x19191b })) }),
  ore: () => ({ n: '金礦石', col: ['ball', .32], m: 1.4, g: part(p => { p.add(rockGeo(2, 1.5, .7, 2), M.rock, 0, 0, 0, { s: .38, c: 0xa08a6a }); for (let i = 0; i < 7; i++) p.sph(.06, M.gold, Math.cos(i * 2.1) * .27, Math.sin(i * 1.7) * .26, Math.sin(i * 2.1) * .2, { seg: 5 }); }) }),
  stone: () => ({ n: '石塊', col: ['ball', .4], m: 1.6, g: part(p => p.add(rockGeo(1, 1.2, .5, 2), M.rock, 0, 0, 0, { s: .46 })) }),
  bananas: () => ({ n: '香蕉', col: ['box', .4, .22, .3], m: .7, g: part(p => { for (let i = 0; i < 9; i++) p.tube([[-.05, .18, (i - 4) * .065], [.2, .02, (i - 4) * .075], [.2, -.2, (i - 4) * .07]], .055, M.plain, { c: 0xe3c238, n: 6, seg: 6 }); p.sph(.08, M.plain, -.08, .2, 0, { c: 0x6a6a2a, seg: 6 }); }) }),
  sack: () => ({ n: '麻袋', col: ['box', .45, .28, .32], g: part(p => { p.sph(.5, M.cloth, 0, 0, 0, { c: 0xd6c193, s: [1, .6, .68] }); p.cone(.12, .2, M.cloth, .48, -.05, 0, { c: 0xd6c193, rz: -H2 }); }) }),
  umbrella: (c = 0xc9482e) => ({ n: '油紙傘', col: ['cyl', .2, .9], m: .5, g: part(p => { p.cone(1, .5, M.cloth, 0, -.1, 0, { c, seg: 18 }); for (let i = 0; i < 18; i++) p.rod([0, .4, 0], [Math.cos(i * .349), -.1, Math.sin(i * .349)], .012, M.wood, { seg: 4 }); for (let i = 0; i < 6; i++) p.sph(.1, M.paint, Math.cos(i * 1.047) * .55, .16, Math.sin(i * 1.047) * .55, { c: 0xf4e3d2, s: [1, .35, 1], seg: 7 }); p.cyl(.025, .025, 1.3, M.wood, 0, -.9, 0); }) }),
  buoy: () => ({ n: '浮球', col: ['ball', .36], m: .5, g: part(p => { p.sph(.36, M.gloss, 0, 0, 0, { c: 0xe0702c }); p.tor(.37, .03, M.cloth, 0, 0, 0, { c: 0xf2ece0 }); }) }),
  shell: () => ({ n: '蚵串', col: ['ball', .26], m: .6, g: part(p => { for (let i = 0; i < 5; i++) p.add(rockGeo(i, 1.6, .7, 1), M.rock, Math.cos(i * 1.3) * .14, Math.sin(i * 2) * .1, Math.sin(i * 1.3) * .14, { s: .2, c: 0x9a9c98 }); }) }),
  tofu: () => ({ n: '豆腐', col: ['box', .36, .2, .36], m: .5, g: part(p => { p.box(.72, .4, .72, M.gloss, 0, -.2, 0, { c: 0xfaf3df }); p.box(.4, .01, .4, M.gloss, 0, .2, 0, { c: 0xe9dcb8 }); }) }),
  bento: () => ({ n: '池上便當', col: ['box', .4, .12, .3], m: .4, g: part(p => { p.box(.8, .22, .6, M.palewood, 0, -.12, 0); p.box(.7, .03, .5, M.plain, 0, .1, 0, { c: 0xfbf7ec }); p.box(.3, .06, .22, M.gloss, -.14, .12, .08, { c: 0x8a4a22 }); p.sph(.08, M.gloss, .2, .14, -.08, { c: 0xe2bc3c, s: [1, .6, 1], seg: 8 }); p.box(.2, .05, .16, M.plain, .2, .12, .12, { c: 0x4f8a3a }); p.sph(.04, M.gloss, 0, .14, -.1, { c: 0xb52c2c, seg: 7 }); }) }),
  lantern: () => ({ n: '燈籠', col: ['ball', .4], m: .3, g: part(p => { p.sph(.4, M.lantern, 0, 0, 0, { s: [1, .85, 1] }); p.cyl(.18, .18, .1, M.gold, 0, .3, 0); p.cyl(.18, .18, .1, M.gold, 0, -.4, 0); }) }),
  ball: () => ({ n: '沙灘球', col: ['ball', .4], m: .3, g: part(p => { p.sph(.4, M.gloss, 0, 0, 0, { c: 0xf2efe6, seg: 20 }); for (const r of [0, 1.05, 2.1]) p.tor(.37, .06, M.gloss, 0, 0, 0, { ry: r, c: 0xd9482e }); }) }),
  trunk: () => ({ n: '皮箱', col: ['box', .6, .35, .4], g: part(p => { p.box(1.2, .7, .8, M.wood, 0, -.35, 0, { c: 0xc87850 }); for (const x of [-.4, .4]) p.box(.08, .72, .82, M.darkwood, x, -.36, 0); p.box(.16, .14, .05, M.gold, 0, .02, .42); }) }),
  onion: () => ({ n: '洋蔥', col: ['ball', .26], m: .4, g: part(p => { p.sph(.26, M.gloss, 0, 0, 0, { c: 0xd9a45c, s: [1, .86, 1] }); p.cone(.06, .18, M.straw, 0, .2, 0); }) }),
  cloth: (c = 0x24466f) => ({ n: '布匹', col: ['cylx', .7, .2], m: .6, g: part(p => { p.cyl(.2, .2, 1.4, M.cloth, 0, 0, 0, { rz: H2, mid: 1, c }); p.cyl(.06, .06, 1.5, M.wood, 0, 0, 0, { rz: H2, mid: 1 }); }) }),
};
