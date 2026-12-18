// Rapier 物理：拖曳、拋擲、堆疊小物件
import * as THREE from 'three';
let R, ready;
export const loadPhysics = () => ready || (ready = import('@dimforge/rapier3d-compat').then(async m => { R = m.default?.init ? m.default : m; await R.init(); return R; }));
export class Physics {
  constructor(w) {
    this.w = w; const P = this.P = new R.World({ x: 0, y: -16, z: 0 }), n = 100, hs = new Float32Array((n + 1) * (n + 1)); // rapier 的高度場為 column-major：x 為欄、z 為列
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) hs[i * (n + 1) + j] = w.h(-90 + i * 1.8, -90 + j * 1.8);
    P.createCollider(R.ColliderDesc.heightfield(n, n, hs, { x: 180, y: 1, z: 180 }).setFriction(1));
    const q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), m = new THREE.Matrix4(); this.solids = [];
    for (const pt of w.parts) if (pt.boxes) for (const b of pt.boxes) { const sc = pt.userData.sy; m.compose(pt.position, pt.quaternion, s.set(sc, sc, sc)).multiply(b.m).decompose(p, q, s); const c = P.createCollider(R.ColliderDesc.cuboid(b.w * s.x / 2, b.h * s.y / 2, b.d * s.z / 2).setTranslation(p.x, p.y, p.z).setRotation(q).setFriction(.9)); this.solids.push([c, pt.userData]); }
    this.items = w.props.map(g => { const { prop: { col, m = 1 }, home } = g.userData, b = P.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(home.x, home.y, home.z).setAngularDamping(1.6).setLinearDamping(.25).setCanSleep(true)); let c; if (col[0] === 'box') c = R.ColliderDesc.cuboid(col[1], col[2], col[3]); else if (col[0] === 'ball') c = R.ColliderDesc.ball(col[1]); else { c = R.ColliderDesc.cylinder(col[1], col[2]); if (col[0] === 'cylx') c.setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2))); } P.createCollider(c.setMass(m).setFriction(.85).setRestitution(.18), b); const it = { g, b }; g.userData.item = it; return it; }); this.acc = 0; this.era(w.era);
  }
  era(i) { for (const [c, u] of this.solids) c.setEnabled(i >= u.from && i <= u.to); for (const { g, b } of this.items) { const on = i >= g.userData.from && i <= g.userData.to; b.setEnabled(on); } }
  grab(g, pt) { this.held = g.userData.item; this.aim = pt.clone(); this.held.b.wakeUp(); this.held.b.setGravityScale(0, true); this.held.b.setAngularDamping(6); }
  drop() { if (!this.held) return; const b = this.held.b; b.setGravityScale(1, true); b.setAngularDamping(1.6); const v = b.linvel(), l = Math.hypot(v.x, v.y, v.z); if (l > 22) b.setLinvel({ x: v.x * 22 / l, y: v.y * 22 / l, z: v.z * 22 / l }, true); this.held = null; }
  reset() { for (const { g, b } of this.items) { b.setTranslation(g.userData.home, true); b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); b.setAngvel({ x: 0, y: 0, z: 0 }, true); } }
  tick(dt) { if (this.held) { const b = this.held.b, t = b.translation(), k = 13; b.setLinvel({ x: (this.aim.x - t.x) * k, y: (this.aim.y - t.y) * k, z: (this.aim.z - t.z) * k }, true); } this.acc = Math.min(.1, this.acc + dt); while (this.acc >= 1 / 60) { this.P.step(); this.acc -= 1 / 60; } for (const { g, b } of this.items) { if (!b.isEnabled() || b.isSleeping()) continue; const t = b.translation(), r = b.rotation(), wy = this.w.waterY, gh = this.w.h(t.x, t.z); if (gh < wy - .2 && t.y < wy + .25 && this.held?.b !== b) { const v = b.linvel(); b.setLinvel({ x: v.x * .97, y: v.y * .86 + (wy + .1 - t.y) * 1.6, z: v.z * .97 }, true); } if (t.y < gh - .5 && Math.abs(t.x) < 90 && Math.abs(t.z) < 90) { t.y = gh + .6; b.setTranslation(t, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); } else if (t.y < -30) { b.setTranslation(g.userData.home, true); b.setLinvel({ x: 0, y: 0, z: 0 }, true); } g.position.set(t.x, t.y, t.z); g.quaternion.set(r.x, r.y, r.z, r.w); } }
  free() { this.P.free(); this.items = []; this.solids = []; this.tick = () => { }; this.era = () => { }; }
}
