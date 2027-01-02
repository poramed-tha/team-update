// โครงกระดูก: แก้ท่าทางด้วย IK ในพิกัดตัวละคร (+z = หน้า, +x = ซ้ายของตัวละคร) แล้วค่อยเขียนลงกระดูก
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), AX = V(1), AY = V(0, 1), AZ = V(0, 0, 1);
export const rot = (x, y, z, o = 'YXZ') => Q().setFromEuler(new THREE.Euler(x, y, z, o));
const m = new THREE.Matrix4(), frame = (d, p) => { const y = d.clone().normalize(), z = p.clone().addScaledVector(y, -p.dot(y)).normalize(), x = V().crossVectors(y, z); return Q().setFromRotationMatrix(m.makeBasis(x, y, z)); };
export const spring = (x = 0, k = 90, c = 12) => ({ x, v: 0, k, c, to(t, dt) { const n = Math.max(1, Math.ceil(dt / .012)), h = dt / n; for (let i = 0; i < n; i++) { this.v += ((t - this.x) * this.k - this.v * this.c) * h; this.x += this.v * h; } return this.x; } });
export const spring3 = (k, c) => { const s = [spring(0, k, c), spring(0, k, c), spring(0, k, c)]; let first = true; return (t, dt) => { if (first) { first = false; s[0].x = t.x; s[1].x = t.y; s[2].x = t.z; } return V(s[0].to(t.x, dt), s[1].to(t.y, dt), s[2].to(t.z, dt)); }; };

export function makeRig(per) {
  const R = per.rest, P = {}, W = {}, par = {}; for (const n in per.B) par[n] = per.B[n].parent.isBone ? per.B[n].parent.name : null; const order = Object.keys(per.B);
  const off = {}; for (const n of order) off[n] = par[n] ? V().subVectors(R[n], R[par[n]]) : R[n].clone();
  const set = (n, q) => { W[n] = q; const p = par[n]; P[n] = p ? off[n].clone().applyQuaternion(W[p]).add(P[p]) : P[n]; };
  const H = {}; for (const s of ['L', 'R']) { const f = V().subVectors(R['finger3-3.' + s], R['finger3-1.' + s]).normalize(), a = V().subVectors(R['finger2-1.' + s], R['finger5-1.' + s]), n = V().crossVectors(f, a).normalize(); if (n.y > 0) n.negate(); H[s] = { f, n, ax: V().crossVectors(f, n).normalize(), inv: frame(f, n).invert(), tax: V().crossVectors(V().subVectors(R['finger1-3.' + s], R['finger1-1.' + s]).normalize(), V().subVectors(R['finger3-1.' + s], R['finger1-1.' + s]).normalize()).normalize() }; }
  function limb(u, l, e, tgt, pole, rp) { // u=[บน1,บน2] l=[ล่าง1,ล่าง2] e=ข้อ
    const a = P[u[0]] = off[u[0]].clone().applyQuaternion(W[par[u[0]]]).add(P[par[u[0]]]), d0 = V().subVectors(R[l[0]], R[u[0]]), d1 = V().subVectors(R[e], R[l[0]]), l1 = d0.length(), l2 = d1.length(), d = V().subVectors(tgt, a); let n = Math.min(d.length(), (l1 + l2) * .9985); n = Math.max(n, Math.abs(l1 - l2) + .02); d.normalize();
    const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pp = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), k = a.clone().addScaledVector(d, x).addScaledVector(pp, h), t = a.clone().addScaledVector(d, n);
    const q1 = frame(V().subVectors(k, a), pp).multiply(frame(d0, rp).invert()), q2 = frame(V().subVectors(t, k), pp).multiply(frame(d1, rp).invert()); set(u[0], q1); set(u[1], q1); set(l[0], q2); set(l[1], q2);
  }
  const FR = V(0, .0, 1), BK = V(0, 0, -1);
  // p: hip,hipQ,bend,twist,side,head(Q),neck,foot{L,R}{p,yaw,pitch,toe,pole},hand{L,R}{p,pole,fing,palm,w},curl{L,R},clav{L,R},eye[x,y]
  function solve(p) {
    P.root = p.hip; W.root = p.hipQ; const sp = ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'], wt = [.12, .32, .56, .8, 1]; sp.forEach((n, i) => set(n, p.hipQ.clone().multiply(rot(p.bend * wt[i], p.twist * wt[i], p.side * wt[i]))));
    const ch = W.spine01; set('neck01', ch.clone().slerp(p.head, .3)); set('neck03', ch.clone().slerp(p.head, .6)); set('head', p.head.clone()); set('jaw', p.head.clone()); for (const s of ['L', 'R']) if (par['eye.' + s]) set('eye.' + s, p.head.clone().multiply(rot(-p.eye[1], p.eye[0], 0)));
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1, f = p.foot[s]; if (W.root) { limb(['upperleg01.' + s, 'upperleg02.' + s], ['lowerleg01.' + s, 'lowerleg02.' + s], 'foot.' + s, f.p, f.pole || V(Math.sin(f.yaw), 0.15, Math.cos(f.yaw)), FR); const q = rot(f.pitch || 0, f.yaw, f.roll || 0); set('foot.' + s, q); set('toe1-1.' + s, q.clone().multiply(rot(-(f.toe || 0), 0, 0))); }
      const c = p.clav ? p.clav[s] : 0; set('clavicle.' + s, ch.clone().multiply(rot(0, 0, g * c))); if (par['shoulder01.' + s]) set('shoulder01.' + s, W['clavicle.' + s]);
      const h = p.hand[s]; limb(['upperarm01.' + s, 'upperarm02.' + s], ['lowerarm01.' + s, 'lowerarm02.' + s], 'wrist.' + s, h.p, h.pole, BK); let q = W['lowerarm02.' + s].clone().multiply(Q().setFromAxisAngle(H[s].f, g * (h.tw || 0))).multiply(Q().setFromAxisAngle(H[s].ax, h.bend || 0));
      if (h.w > .001) { const a = frame(h.fing, h.palm).multiply(H[s].inv); q.slerp(a, h.w); W['lowerarm02.' + s] = W['lowerarm01.' + s].clone().slerp(q.clone(), .35 * h.w); } set('wrist.' + s, q);
      const cu = p.curl[s]; for (let i = 1; i <= 5; i++) { let b = q; for (let j = 1; j <= 3; j++) { const n = `finger${i}-${j}.${s}`; if (!par[n]) continue; b = b.clone().multiply(Q().setFromAxisAngle(i === 1 ? H[s].tax : H[s].ax, cu[i - 1] * (i === 1 ? .55 : j === 1 ? .8 : 1))); set(n, b); } }
    }
    const inv = Q(); for (const n of order) { const b = per.B[n]; if (!W[n]) continue; if (par[n] && W[par[n]]) b.quaternion.copy(inv.copy(W[par[n]]).invert().multiply(W[n])); else b.quaternion.copy(W[n]); } per.B.root.position.copy(P.root);
  }
  return { solve, P, W, R };
}
export const curl = (a, b = a, c = a, d = a, t = .3) => [t, a, b, c, d];

// คนเดินถนน: วงจรก้าวจริง ส้นลงก่อน ปลายเท้าดัน สะโพก-ไหล่สวนกัน
export function walkPose(rig, t, speed, k = {}) {
  const R = rig.R, leg = R['upperleg01.L'].y, L = .62 * leg / .9, ph = t * speed / (L * 2) % 1, st = Math.min(1, speed), foot = {}, hand = {}; const hipY = R.root.y - .025 * st + Math.cos(ph * Math.PI * 4) * .016 * st, sw = Math.sin(ph * Math.PI * 2);
  for (const s of ['L', 'R']) {
    const g = s === 'L' ? 1 : -1, a = (ph + (s === 'L' ? 0 : .5)) % 1, r = R['foot.' + s]; let z, y = 0, pit = 0, toe = 0; if (a < .6) { const u = a / .6; z = L * (.62 - u * 1.2); pit = u < .16 ? -.32 * (1 - u / .16) : u > .62 ? (u - .62) / .38 * .75 : 0; toe = Math.max(0, pit); y = pit > 0 ? pit * .13 : -pit * .04; } else { const u = (a - .6) / .4, e = u * u * (3 - 2 * u); z = L * (-.58 + e * 1.2); y = Math.sin(u * Math.PI) * .09 + .097 * (1 - u); pit = .75 * (1 - u) ** 1.5 - .32 * u * u; }
    foot[s] = { p: V(r.x * .62, r.y + y * st, r.z + z * st), yaw: g * .1, pitch: pit * st, toe: toe * st }; const arm = Math.cos((ph + (s === 'L' ? .5 : 0)) * Math.PI * 2) * st, sh = R['upperarm01.' + s], len = sh.y - R['wrist.' + s].y; hand[s] = { p: V(g * (.235 + .02 * Math.abs(arm)), sh.y - .5 * (R.head.y / 1.5) + Math.max(0, arm) * .06, .03 + arm * .24), pole: V(g * .35, 0, -1), tw: 0 };
  }
  rig.solve({ hip: V(Math.sin(ph * Math.PI * 2 + .6) * .014 * st, hipY, R.root.z), hipQ: rot(.03, -Math.cos(ph * Math.PI * 2) * -.09 * st, Math.sin(ph * Math.PI * 2) * .03 * st), bend: .03, twist: -Math.cos(ph * Math.PI * 2) * .2 * st, side: -Math.sin(ph * Math.PI * 2) * .035 * st, head: rot(k.nod || .02, (k.look || 0), 0), eye: [0, 0], foot, hand, curl: { L: curl(.35, .4, .45, .5), R: curl(.35, .4, .45, .5) }, clav: { L: 0, R: 0 } });
}
