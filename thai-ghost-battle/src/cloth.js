// ฟิสิกส์ผม ผ้าซิ่น สไบ และเครื่องใน (verlet)
import * as T from 'three';
import { hairTex, hairAlpha, rng } from './tex.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), a = V(), b = V(), c = V(), e = V(), f = V(), w = V();
export const wind = { x: 0, t: 0 };
// ทรงกลมกันทะลุตัว
function colliders(rig) {
  const s = rig.root.scale.x, d = rig.d, o = rig.col ||= [0, 1, 2, 3].map(() => ({ p: V(), r: 0 })), B = rig.B;
  rig.hg.localToWorld(o[0].p.set(0, .115, -.005)); o[0].r = .098 * s * d.headS; 
  o[1].p.set(0, .1, -.01).applyMatrix4(B.chest.matrixWorld); o[1].r = .138 * s * d.rib; o[2].p.set(0, .06, 0).applyMatrix4(B.spine.matrixWorld); o[2].r = .118 * s; o[3].p.set(0, -.03, 0).applyMatrix4(B.hips.matrixWorld); o[3].r = .155 * s;
  if (rig.detached) for (let i = 1; i < 4; i++) o[i].r = 0; return o;
}
const push = (p, i, cs, m = 0) => { for (const q of cs) { const r = q.r + m, x = p[i] - q.p.x, y = p[i + 1] - q.p.y, z = p[i + 2] - q.p.z, l = x * x + y * y + z * z; if (l < r * r && l > 1e-8) { const k = r / Math.sqrt(l); p[i] = q.p.x + x * k; p[i + 1] = q.p.y + y * k; p[i + 2] = q.p.z + z * k; } } if (p[i + 1] < .015) p[i + 1] = .015; };
export function longHair(o = {}) {
  const r = rng(o.seed || 21), S = [], n = o.n || 96, fr = o.frame ?? .95;
  for (let i = 0; i < n; i++) {
    const L = i % 3, t0 = (i + r() * .8) / n, t = t0 + .075 * Math.sin(t0 * 6.283), ph = fr + t * (Math.PI * 2 - 2 * fr), bk = 1 - Math.abs(Math.PI - ph) / (Math.PI - fr), gr = .004 + L * (.0042 + (o.vol || 0)) + r() * .003, pts = [], sd = Math.sin(ph) > 0 ? 1 : -1;
    const al = .98 - Math.min(1, bk * 1.25) * 1.5 + r() * .14, A = a.set(sd * .035, Math.cos(al), Math.sin(al)).clone().normalize(), B = b.set(Math.sin(ph), -.12 - r() * .1, Math.cos(ph)).clone().normalize(), om = Math.acos(Math.min(.999, A.dot(B)));
    for (let j = 0; j < 9; j++) { const u = j / 8, q = A.clone().multiplyScalar(Math.sin((1 - u) * om)).addScaledVector(B, Math.sin(u * om)).divideScalar(Math.sin(om)); const lift = gr + .007 * Math.sin(Math.min(1, u * 2.2) * 1.57); pts.push(V((.074 + lift) * q.x, .125 + (.084 + lift) * q.y, -.008 + (.09 + lift) * q.z)); }
    S.push({ pts, len: (o.len || .95) * (.72 + r() * .32) * (bk > .55 ? .82 : 1), w: (o.w || .034) * (.75 + r() * .5), v: .55 + r() * .6, curl: (o.curl || 0) * (r() - .5) });
  }
  for (let i = 0; i < (o.wisp ?? 8); i++) { const sd = i & 1 ? 1 : -1, ph = sd * (.62 + r() * .35), pts = []; for (let j = 0; j < 4; j++) { const th = .55 + j * .3; pts.push(V(.082 * Math.sin(th) * Math.sin(ph), .125 + .092 * Math.cos(th), -.008 + .1 * Math.sin(th) * Math.cos(ph) + .006)); } S.push({ pts, len: (o.len || .95) * (.25 + r() * .3), w: .009, v: .8, curl: 0 }); }
  return S;
}
export class Hair {
  constructor(rig, strands, o) {
    this.rig = rig; this.o = o; this.S = strands; this.N = o.nodes || 11; const q = strands.length, N = this.N; let tot = 0, rows = 0;
    for (const s of strands) { s.K = s.pts.length; s.M = s.K + N; s.o = tot; s.seg = s.len / N; tot += s.M; s.m = s.M * 2 - 1; s.w0 = rows; rows += s.m; }
    this.tot = tot; this.p = new Float32Array(tot * 3); this.q = new Float32Array(tot * 3); this.P = new Float32Array(rows * 9); this.Nn = new Float32Array(rows * 9); this.sp = new Float32Array(192); const uv = [], col = [], idx = [], base = new T.Color(o.color);
    for (const s of strands) { const u0 = Math.random() * .5; for (let i = 0; i < s.m; i++) { const t = i / (s.m - 1), k = s.v; for (let j = 0; j < 3; j++) { uv.push(s.w < .012 ? .3 + j * .2 : j / 2, 1 - t * .97); col.push(base.r * k, base.g * k, base.b * k); } if (i < s.m - 1) for (let j = 0; j < 2; j++) { const v = (s.w0 + i) * 3 + j; idx.push(v, v + 3, v + 1, v + 1, v + 3, v + 4); } } }
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('normal', new T.BufferAttribute(this.Nn, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const m = rig.mat({ map: hairTex(), alphaMap: hairAlpha(), alphaTest: .5, alphaToCoverage: true, vertexColors: true, side: T.DoubleSide, roughness: o.rough || .36, metalness: .1 }, -(o.rim || .8)); this.mesh = new T.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.castShadow = true; rig.world.add(this.mesh);
  }
  reset() { this.pin(); const { p, q } = this, s0 = this.rig.root.scale.x; for (const s of this.S) for (let i = s.K; i < s.M; i++) { const k = (s.o + i) * 3; p[k] = p[k - 3]; p[k + 1] = p[k - 2] - s.seg * s0; p[k + 2] = p[k - 1]; } q.set(p); for (let i = 0; i < 40; i++) this.step(1 / 60); }
  pin() { const m = this.rig.hg.matrixWorld, p = this.p; for (const s of this.S) for (let i = 0; i < s.K; i++) { a.copy(s.pts[i]).applyMatrix4(m); const k = (s.o + i) * 3; p[k] = a.x; p[k + 1] = a.y; p[k + 2] = a.z; } }
  step(dt) {
    const { p, q } = this, cs = colliders(this.rig), sc = this.rig.root.scale.x, g = (this.o.grav ?? 9) * dt * dt, t = wind.t; this.pin();
    for (const s of this.S) {
      const dr = this.o.drag || .93, mxv = .055 * sc, cl = v => v > mxv ? mxv : v < -mxv ? -mxv : v;
      for (let i = s.K; i < s.M; i++) { const k = (s.o + i) * 3, h = i / s.M, x = p[k], y = p[k + 1], z = p[k + 2], wv = Math.sin(t * 1.7 + s.o * .37 + h * 3) * .6 + Math.sin(t * 3.1 + s.o) * .3; p[k] += cl(x - q[k]) * dr + (wind.x + wv * .9) * h * dt * dt * 2.2; p[k + 1] += cl(y - q[k + 1]) * dr - g + (this.o.lift || 0) * (.6 + wv) * dt * dt; p[k + 2] += cl(z - q[k + 2]) * dr + (Math.cos(t * 1.3 + s.o) * .8 + s.curl * 6) * h * dt * dt * 2; q[k] = x; q[k + 1] = y; q[k + 2] = z; }
      // แก้ระยะข้อ + ความตึงดัดงอ; ถ่ายส่วนแก้ให้ตำแหน่งเก่าด้วยเพื่อไม่ให้เกิดแรงดีด
      const L = s.seg * sc; for (let n = 0; n < 2; n++) for (let i = s.K; i < s.M; i++) {
        const k = (s.o + i) * 3, bx = p[k], by = p[k + 1], bz = p[k + 2], st = .2 * (1 - (i - s.K) / (s.M - s.K)) + .05;
        for (let c = 0; c < 3; c++) p[k + c] += (p[k - 3 + c] * 2 - p[k - 6 + c] - p[k + c]) * (i === s.K ? .04 : st) * .5;
        push(p, k, cs, .004 + .002 * (s.o % 3)); const x = p[k] - p[k - 3], y = p[k + 1] - p[k - 2], z = p[k + 2] - p[k - 1], d = L / (Math.hypot(x, y, z) || 1e-6); p[k] = p[k - 3] + x * d; p[k + 1] = p[k - 2] + y * d; p[k + 2] = p[k - 1] + z * d;
        q[k] += (p[k] - bx) * .82; q[k + 1] += (p[k + 1] - by) * .82; q[k + 2] += (p[k + 2] - bz) * .82;
      }
    }
  }
  draw() {
    const { p, P, Nn } = this, sc = this.rig.root.scale.x, hc = this.rig.hg.localToWorld(e.set(0, .11, -.01)); f.set(0, 0, 0).applyMatrix4(this.rig.B.spine.matrixWorld);
    const z = this.sp, det = this.rig.detached; for (const s of this.S) {
      // เส้นโค้ง Catmull-Rom: เพิ่มข้อกลางให้เส้นผมโค้งเนียน
      for (let i = 0; i < s.M; i++) { const k = (s.o + i) * 3, u = i * 6; for (let j = 0; j < 3; j++) { z[u + j] = p[k + j]; if (i < s.M - 1) { const p0 = p[k + j - (i ? 3 : 0)], p3 = p[k + j + (i < s.M - 2 ? 6 : 3)]; z[u + 3 + j] = (p[k + j] + p[k + 3 + j]) * .5625 - (p0 + p3) * .0625; } } }
      for (let i = 0; i < s.m; i++) {
        const k = i * 3, n = i < s.m - 1 ? 3 : 0, m = i ? 3 : 0, I = i / 2; a.set(z[k + n] - z[k - m], z[k + 1 + n] - z[k + 1 - m], z[k + 2 + n] - z[k + 2 - m]).normalize();
        const t = Math.min(1, Math.max(0, (hc.y - z[k + 1]) / (.25 * sc))); b.set(z[k] - hc.x * (1 - t) - (det ? hc.x : f.x) * t, (z[k + 1] - hc.y) * (1 - t), z[k + 2] - hc.z * (1 - t) - (det ? hc.z : f.z) * t); b.addScaledVector(a, -a.dot(b)).normalize(); c.crossVectors(a, b).normalize();
        const h = i / (s.m - 1), wv = this.o.wave && s.w > .012 ? Math.sin(I * .95 + s.o * .31) * this.o.wave * sc * Math.min(1, Math.max(0, (I - s.K + 3) / 5)) : 0, W = s.w * sc * (I < 2 ? .55 + I * .2 : 1) * (1 - h * h * .55) * .5;
        for (let j = 0; j < 3; j++) { const v = (s.w0 + i) * 9 + j * 3, q = j - 1, l = (1 - q * q) * W * .35; P[v] = z[k] + c.x * (W * q + wv) + b.x * l; P[v + 1] = z[k + 1] + c.y * (W * q + wv) + b.y * l; P[v + 2] = z[k + 2] + c.z * (W * q + wv) + b.z * l; Nn[v] = b.x + c.x * q * .6; Nn[v + 1] = b.y + c.y * q * .6; Nn[v + 2] = b.z + c.z * q * .6; }
      }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
export class Skirt {
  constructor(rig, o) {
    this.rig = rig; this.o = { len: .84, flare: .02, top: .1, fold: .05, rag: 0, r: 1, ...o }; const R = this.R = 26, S = this.S = 48; this.pos = new Float32Array((R + 1) * (S + 1) * 3); const uv = [], idx = [];
    for (let i = 0; i <= R; i++) for (let j = 0; j <= S; j++) { uv.push(j / S, 1 - i / R); if (i < R && j < S) { const v = i * (S + 1) + j; idx.push(v, v + S + 1, v + 1, v + 1, v + S + 1, v + S + 2); } }
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    this.mesh = new T.Mesh(g, rig.mat({ map: o.map, roughness: o.rough ?? .8, metalness: o.metal || 0, side: T.DoubleSide }, .7)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; rig.root.add(this.mesh); this.lag = Array.from({ length: (R + 1) * 2 }, () => V()); this.fresh = 1;
  }
  reset() { this.fresh = 1; } step() { }
  draw(dt) {
    const { rig, o, R, S, pos, lag } = this, { B, d } = rig, inv = m4.copy(rig.root.matrixWorld).invert(), L = [], tot = d.th + d.sh, hx = V(1, 0, 0), hm = new T.Matrix4().multiplyMatrices(inv, B.hips.matrixWorld);
    hx.transformDirection(hm); for (const s of ['L', 'R']) L.push(['thigh', 'shin', 'foot'].map(n => V().setFromMatrixPosition(B[n + s].matrixWorld).applyMatrix4(inv)));
    const at = (l, q, o) => q < d.th ? o.copy(l[0]).lerp(l[1], q / d.th) : o.copy(l[1]).lerp(l[2], (q - d.th) / d.sh), end = (tot + o.top) * o.len, TT = V(), e1 = V(), e2 = V(), C = V(), sg = V(), pc = V(), pl = V(), pr = V(), t0 = wind.t;
    const Q = this.Q ||= Array.from({ length: (R + 1) * 2 }, () => V());
    for (let i = 0; i <= R; i++) {
      const s = i / R * end, h = o.top + .06, k = T.MathUtils.smoothstep(s, h * .5, h + .12); C.set(0, o.top - s, -.004).applyMatrix4(hm); pl.copy(C).addScaledVector(hx, .045 * d.hipW); pr.copy(C).addScaledVector(hx, -.045 * d.hipW);
      at(L[0], Math.max(0, s - o.top + .03), a); at(L[1], Math.max(0, s - o.top + .03), b); Q[i * 2].copy(pl.lerp(a, k)); Q[i * 2 + 1].copy(pr.lerp(b, k));
    }
    for (let n = 0; n < 6; n++) for (let i = 2; i < R; i++) for (const e of [0, 1]) Q[i * 2 + e].multiplyScalar(.5).addScaledVector(Q[i * 2 - 2 + e], .25).addScaledVector(Q[i * 2 + 2 + e], .25);
    for (let i = 0; i <= R; i++) {
      const t = i / R, s = t * end, lg = this.fresh ? 1 : 1 - Math.pow(.0002, dt * (1.25 - t * .9) * 3); lag[i * 2].lerp(Q[i * 2], lg); lag[i * 2 + 1].lerp(Q[i * 2 + 1], lg); pl.copy(lag[i * 2]); pr.copy(lag[i * 2 + 1]);
      C.copy(pl).add(pr).multiplyScalar(.5); sg.copy(pl).sub(pr).multiplyScalar(.5); if (i) TT.copy(C).sub(pc); else TT.set(0, -1, 0).transformDirection(hm); TT.normalize(); pc.copy(C); e1.copy(hx).addScaledVector(TT, -hx.dot(TT)).normalize(); e2.crossVectors(TT, e1); sg.addScaledVector(TT, -sg.dot(TT));
      const bw = Math.min(1, s / .12), r0 = ((.088 + .03 * bw) * d.hipW * (1 - t * .14) + o.flare * t) * o.r, am = o.fold * t, sl = sg.length() || 1e-5, sx = sg.dot(e1) / sl, sz = sg.dot(e2) / sl;
      for (let j = 0; j <= S; j++) { const th = (j / S - .5) * Math.PI * 2, cx = Math.sin(th), cz = Math.cos(th), fr = Math.pow(Math.abs(Math.sin(th * .5)), .7), q = r0 * (1 + am * fr * (Math.sin(th * 7 + 1) + .6 * Math.sin(th * 13 + t * 3)) + t * .03 * Math.sin(t0 * 2 + th * 2)), dt2 = cx * sx + cz * sz, ss = Math.tanh(dt2 * 2.6); let v = (i * (S + 1) + j) * 3; const rg = o.rag && i === R ? Math.sin(j * 2.7) * o.rag : 0;
        pos[v] = C.x + e1.x * cx * q + e2.x * cz * q * .92 + sg.x * ss + TT.x * rg; pos[v + 1] = Math.max(.01, C.y + e1.y * cx * q + e2.y * cz * q * .92 + sg.y * ss + TT.y * rg); pos[v + 2] = C.z + e1.z * cx * q + e2.z * cz * q * .92 + sg.z * ss + TT.z * rg; }
    }
    this.fresh = 0; this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); const n = this.g.attributes.normal; for (let i = 0; i <= R; i++) { const p = i * (S + 1), q = p + S; a.fromBufferAttribute(n, p).add(b.fromBufferAttribute(n, q)).normalize(); n.setXYZ(p, a.x, a.y, a.z); n.setXYZ(q, a.x, a.y, a.z); }
  }
}
const m4 = new T.Matrix4();
// ผืนผ้า: pins = จุดยึดแถวบน [[bone, x,y,z], ...]
export class Drape {
  constructor(rig, o) {
    this.rig = rig; this.o = o; const X = this.X = o.pins.length, Y = this.Y = o.rows || 15; this.p = new Float32Array(X * Y * 3); this.q = this.p.slice(); this.l = o.len / (Y - 1); const uv = [], idx = [];
    for (let i = 0; i < Y; i++) for (let j = 0; j < X; j++) { uv.push(j / (X - 1) * (o.uv?.[0] || 1), (1 - i / (Y - 1)) * (o.uv?.[1] || 1)); if (i < Y - 1 && j < X - 1) { const v = i * X + j; idx.push(v, v + X, v + 1, v + 1, v + X, v + X + 1); } }
    const g = this.g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); this.mesh = new T.Mesh(g, rig.mat({ map: o.map, roughness: .92, side: T.DoubleSide, ...o.mat }, .6)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; rig.world.add(this.mesh);
  }
  pin() { this.o.pins.forEach((n, j) => { a.set(n[1], n[2], n[3]).applyMatrix4(this.rig.B[n[0]].matrixWorld); this.p[j * 3] = a.x; this.p[j * 3 + 1] = a.y; this.p[j * 3 + 2] = a.z; }); }
  reset() { this.pin(); const { p, q, X, Y } = this, s = this.rig.root.scale.x; for (let i = X; i < X * Y; i++) { const k = i * 3, u = k - X * 3; p[k] = p[u]; p[k + 1] = p[u + 1] - this.l * s; p[k + 2] = p[u + 2]; } q.set(p); for (let i = 0; i < 50; i++) this.step(1 / 60); }
  step(dt) {
    const { p, q, X, Y } = this, s = this.rig.root.scale.x, cs = colliders(this.rig), W = (this.o.w || .2) / (X - 1) * s, t = wind.t; this.pin();
    for (let i = X; i < X * Y; i++) { const k = i * 3, x = p[k], y = p[k + 1], z = p[k + 2], h = (i / X | 0) / Y, M = .07 * s; if (Math.hypot(x - q[k], y - q[k + 1], z - q[k + 2]) > M) { const d = M / Math.hypot(x - q[k], y - q[k + 1], z - q[k + 2]); q[k] = x - (x - q[k]) * d; q[k + 1] = y - (y - q[k + 1]) * d; q[k + 2] = z - (z - q[k + 2]) * d; } p[k] += (x - q[k]) * .955 + (wind.x + Math.sin(t * 2.1 + h * 5 + i % X) * .8) * h * dt * dt * 2.5; p[k + 1] += (y - q[k + 1]) * .955 - 7.5 * dt * dt; p[k + 2] += (z - q[k + 2]) * .955 + Math.sin(t * 1.6 + h * 4 + i % X * .8) * h * dt * dt * 2; q[k] = x; q[k + 1] = y; q[k + 2] = z; }
    const con = (i, j, L, soft) => { const u = i * 3, v = j * 3, x = p[v] - p[u], y = p[v + 1] - p[u + 1], z = p[v + 2] - p[u + 2], l = Math.hypot(x, y, z) || 1e-6, d = (l - L) / l * soft, fx = i < X ? 0 : .5, fy = i < X ? 1 : .5; p[u] += x * d * fx; p[u + 1] += y * d * fx; p[u + 2] += z * d * fx; p[v] -= x * d * fy; p[v + 1] -= y * d * fy; p[v + 2] -= z * d * fy; };
    for (let n = 0; n < 4; n++) { for (let i = X; i < X * Y; i++) con(i - X, i, this.l * s, 1); for (let i = X; i < X * Y; i++) if (i % X) con(i - 1, i, W * (this.o.gather ? .6 + .6 * Math.min(1, i / X / 5) : 1), .5); for (let i = X; i < X * Y; i++) push(p, i * 3, cs, .012); }
    const e0 = (X * Y - 1) * 3; if (!(Math.hypot(p[e0] - p[0], p[e0 + 1] - p[1], p[e0 + 2] - p[2]) < this.o.len * s * 1.5)) { for (let i = X; i < X * Y; i++) { const k = i * 3; p[k] = p[k - X * 3]; p[k + 1] = p[k - X * 3 + 1] - this.l * s; p[k + 2] = p[k - X * 3 + 2]; } q.set(p); }
  }
  draw() { this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); }
}
