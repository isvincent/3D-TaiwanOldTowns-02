// 各場景共用的小工具
import { M, U } from '../engine/tex.js';
import * as B from '../engine/build.js';
import { CAR } from '../engine/vehicles.js';
import { R3 } from '../engine/machines.js';
export const wind = (w, v = 35) => w.control('wind', '風速', 0, 100, v, '%', x => U.wind.value = x / 100);
export const rail = (w, v = 18, unit = '公里／時') => w.control('train', '車速', 0, 40, v, unit);
export const T = { key: 'train', k: .28 };
// 石階：沿線鋪一階一階的石板
export const steps = (w, L, width = 4, o = {}) => w.part({ y: 0, from: o.from, to: o.to }, p => { for (let s = .3; s < L.L; s += .62) { const [x, z, dx, dz] = L.at(s); p.box(.72, .34, width, M.stone, x, w.h(x, z) - .16, z, { ry: -Math.atan2(dz, dx) }); } });
// 依年代分段的街屋與行人
export function town(w, line, segs, o = {}) { segs.forEach(([from, to, styles, texts, x = {}], i) => w.street(line, { from, to, styles, texts, seed: (o.seed || 3) + i * 4, ...o, ...x })); }
export function folks(w, line, segs, o = {}) { for (const [pal, from, to, n] of segs) w.crowd(line, { pal, from, to, n, wide: 4, ...o }); }
export const fields = (w, L, o) => L.forEach(([x, z, W, d, ry = 0, k = {}]) => w.field({ x, z, w: W, d, ry, ...o, ...k }));
// 可開關的機具：石磨、轆轤、鋸台
export const machine = (w, kind, x, z, { key, k = .05, axis = 'y', y = 1, from, to, name, say, on = 60, sfx = 'click', ry = 0, arg } = {}) => { const o = R3[kind](arg); o.position.set(x, w.h(x, z) + y, z); o.rotation.y = axis === 'y' ? 0 : ry; w.rotor(o, { axis, key, k, from, to }); w.hit(o, name, () => { w.sfx(sfx); const run = w.v[key] > 1; w.setCtl(key, run ? 0 : on); return run ? name + '停下來了' : say; }, { r: 1.6 }); return o; };
export const steamTrain = (car = 'coal', n = 4) => [CAR.steam(), ...Array.from({ length: n }, () => CAR[car]())];
export const railcar = (a, b, n = 2) => Array.from({ length: n }, () => CAR.rail(a, b));
export const count = (w, key, label, max, unit, rate, when = () => true) => { let v = 0; w.gauge(key, label, 0, max, unit, () => v, { g: 'odo' }); w.tick(dt => { if (when(w.era)) v = Math.min(max, v + dt * rate()); }); };
export { B, M, U, CAR, R3 };
