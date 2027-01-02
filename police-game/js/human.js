// ตัวละคร: ผิวต่อเนื่อง (SkinnedMesh) สร้างจากวงแหวนหน้าตัด + ท่าทางแบบคำนวณ
import * as THREE from 'three';
import { clamp, damp, rng, Kit } from './kit.js';

const B = { hips: 0, spine: 1, chest: 2, neck: 3, head: 4, shL: 5, elL: 6, haL: 7, shR: 8, elR: 9, haR: 10, hipL: 11, knL: 12, ftL: 13, hipR: 14, knR: 15, ftR: 16 };
const PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
const POS = [[0, .95, 0], [0, 1.08, 0], [0, 1.27, 0], [0, 1.47, 0], [0, 1.52, 0], [.19, 1.41, 0], [.215, 1.13, 0], [.225, .88, .01], [-.19, 1.41, 0], [-.215, 1.13, 0], [-.225, .88, .01], [.095, .92, 0], [.1, .5, 0], [.1, .08, 0], [-.095, .92, 0], [-.1, .5, 0], [-.1, .08, 0]];

let BODY_MAT;
class Body {
  constructor() { this.p = []; this.c = []; this.si = []; this.sw = []; this.ix = []; }
  vert(x, y, z, col, w) { this.p.push(x, y, z); this.c.push(col.r, col.g, col.b); const a = w[0], b = w[1] || [0, 0]; this.si.push(a[0], b[0], 0, 0); this.sw.push(a[1], b[1], 0, 0); return this.p.length / 3 - 1; }
  // rings: [y, rx, rz, cx, cz, weights, color?]
  loft(rings, color, seg = 12, e = 1, col) {
    const C = new THREE.Color(color); let prev = null; if (rings[0][0] > rings[rings.length - 1][0]) rings = rings.slice().reverse();
    rings.forEach((r, j) => {
      const row = [], cc = r[6] ? new THREE.Color(r[6]) : C;
      for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); row.push(this.vert((r[3] || 0) + Math.sign(c) * Math.abs(c) ** e * r[1], r[0], (r[4] || 0) + Math.sign(s) * Math.abs(s) ** e * r[2], col ? col(a, r[0], cc, i, j) : cc, r[5])); }
      if (prev) for (let i = 0; i < seg; i++) { const k = (i + 1) % seg; this.ix.push(prev[i], row[i], prev[k], prev[k], row[i], row[k]); }
      prev = row;
    });
  }
  geo(g, color, bone, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)), v = new THREE.Vector3(), C = new THREE.Color(color), o = this.p.length / 3, P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m); this.vert(v.x, v.y, v.z, C, [[bone, 1]]); }
    for (const i of g.index.array) this.ix.push(o + i);
  }
  build() {
    for (let i = 0; i < this.si.length; i += 4) { const q = (this.si[i] === 4 ? this.sw[i] : 0) + (this.si[i + 1] === 4 ? this.sw[i + 1] : 0); this.p[i / 4 * 3 + 1] -= .03 * q; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4)); g.setIndex(this.ix); g.computeVertexNormals(); return g;
  }
}
const SPH = new THREE.SphereGeometry(1, 10, 8), SPH2 = new THREE.SphereGeometry(1, 18, 14), BOX = new THREE.BoxGeometry(1, 1, 1);
const SKINS = ['#c68a5e', '#b87a4e', '#a5683f', '#d39a6e', '#8f5836'];
const W = (a, b, t) => b === undefined ? [[a, 1]] : [[a, 1 - t], [b, t]];

function bodyGeo(L) {
  const b = new Body(), f = L.female, bel = L.belly || 0, skin = L.skin, sh = f ? .93 : 1;
  const { hips, spine, chest, neck, head } = B;
  // ลำตัว/เสื้อ
  const st = L.tuck ? .93 : .84, sl = L.tuck ? 0 : .034;
  b.loft([[st, .01, .01, 0, 0, W(hips), L.shirt], [st, .158 + sl, .112 + sl * .7 + bel * .3, 0, bel * .3, W(hips)], [1.0, .153 + sl * .6, .108 + sl * .5 + bel * .7, 0, bel * .7, W(hips, spine, .5)], [1.1, (f ? .138 : .15) + sl * .3, .106 + bel, 0, bel * .8, W(spine)],
    [1.2, .168 * sh, .116 + bel * .6, 0, .006 + bel * .5, W(spine, chest, .5)], [1.3, .188 * sh, .124 + (f ? .016 : 0), 0, .01 + (f ? .012 : 0), W(chest)], [1.38, .192 * sh, .112, 0, 0, W(chest)], [1.43, .165 * sh, .094, 0, -.004, W(chest)], [1.47, .1, .076, 0, -.006, W(chest)], [1.495, .062, .066, 0, -.004, W(chest, neck, .4)]], L.shirt, 16, .88, L.shirtCol);
  // กางเกง
  b.loft([[.83, .02, .02, 0, 0, W(hips)], [.845, .09, .07, 0, 0, W(hips)], [.9, .155, .1, 0, 0, W(hips)], [1.0, .15, .104, 0, 0, W(hips)], [1.02, .1, .08, 0, 0, W(hips)]], L.pants, 14, .88);
  for (const s of [1, -1]) {
    const H = s > 0 ? B.hipL : B.hipR, K = H + 1, T = H + 2, S = s > 0 ? B.shL : B.shR, E = S + 1, A = S + 2, x = .095 * s, fl = L.slim ? -.006 : L.shorts ? .014 : .008;
    const leg = (o, end, col) => { const r = [[.95, .07, .08, x, 0, W(hips)], [.87, .09 + o, .1 + o, x, 0, W(H, hips, .35)], [.75, .082 + o, .09 + o, x, .002, W(H)], [.62, .068 + o, .074 + o, x, .004, W(H)], [.55, .06 + o, .064 + o, x, .004, W(H, K, .25)], [.5, .057 + o, .06 + o, x, .003, W(H, K, .5)], [.45, .056 + o, .058 + o, x, 0, W(H, K, .78)], [.36, .056 + o, .062 + o, x, -.008, W(K)], [.24, .046 + o * 1.2, .05 + o * 1.2, x, -.006, W(K)], [.1, .038 + o * 1.5, .042 + o * 1.5, x, -.004, W(K)], [.085, .01, .01, x, 0, W(K)]]; b.loft(r.filter(q => q[0] > end), col, 10); };
    if (L.shorts) { leg(-.004, 0, skin); leg(fl, .48, L.pants); } else leg(fl, 0, L.pants);
    // แขน
    const arm = (o, y0, col) => { const X = a => (.19 + (1.41 - a) * .07) * s; const r = [[1.455, .016, .02, .172 * s, 0, W(chest, S, .5)], [1.44, .042 + o, .046 + o, .18 * s, 0, W(S, chest, .25)], [1.39, .054 + o, .056 + o, X(1.39), 0, W(S)], [1.28, .046 + o, .05 + o, X(1.28), 0, W(S)], [1.18, .04 + o, .043 + o, X(1.18), 0, W(S, E, .2)], [1.13, .038 + o, .04 + o, X(1.13), 0, W(S, E, .5)], [1.08, .038 + o, .04 + o, X(1.08), .002, W(S, E, .8)], [1.0, .037 + o, .038 + o, X(1), .004, W(E)], [.9, .028 + o, .03 + o, X(.9), .008, W(E, A, .4)], [.88, .01, .01, X(.88), .01, W(A)]]; b.loft(r.filter(q => q[0] >= y0).concat([[Math.max(y0, .88) - .002, .012, .012, X(y0), .004, W(y0 > 1.1 ? S : E)]]), col, 10); };
    arm(0, .88, skin); arm(L.slim ? .007 : .012, L.long ? .9 : 1.18, L.sleeve || L.shirt);
    const hx = .226 * s; b.loft([[.9, .024, .02, hx, .01, W(A)], [.86, .034, .02, hx, .014, W(A)], [.81, .036, .019, hx, .018, W(A)], [.765, .03, .016, hx, .024, W(A)], [.735, .012, .01, hx, .03, W(A)]], skin, 8);
    b.geo(SPH, skin, A, hx - .018 * s, .835, .042, .011, .03, .012, -.4);
    // รองเท้า
    const fc = L.shoe || '#1a1715'; b.geo(SPH, fc, T, x, .045, .05, .047, .045, .125); b.geo(BOX, L.sole || '#0d0c0b', T, x, .014, .048, .082, .028, .235);
    if (L.boots) b.loft([[.05, .04, .05, x, 0, W(T)], [.1, .05, .054, x, 0, W(T)], [.22, .056, .06, x, -.004, W(K)], [.235, .02, .02, x, 0, W(K)]], fc, 10);
    // หู ตา คิ้ว
    b.geo(SPH, skin, head, .083 * s, 1.665, .004, .012, .024, .016);
    b.geo(SPH, '#f3efe8', head, .032 * s, 1.672, .083, .0165, .0105, .012); b.geo(SPH, '#1c110b', head, .031 * s, 1.672, .0905, .0085, .0092, .007);
    b.geo(BOX, L.hair, head, .033 * s, 1.697, .09, .036, .007, .01, 0, .2 * s, -.1 * s);
  }
  // คอ-หัว
  b.loft([[1.44, .056, .058, 0, -.004, W(chest)], [1.5, .05, .054, 0, -.002, W(neck)], [1.57, .05, .056, 0, .002, W(neck, head, .6)]], skin, 10);
  b.loft([[1.535, .012, .02, 0, .04, W(head)], [1.545, .034, .046, 0, .034, W(head)], [1.57, .056, .074, 0, .018, W(head)], [1.61, .07, .09, 0, .008, W(head)], [1.66, .08, .1, 0, 0, W(head)], [1.71, .083, .102, 0, -.003, W(head)], [1.755, .077, .095, 0, -.005, W(head)], [1.79, .055, .07, 0, -.006, W(head)], [1.808, .01, .012, 0, -.006, W(head)]], skin, 18, .96);
  b.geo(SPH, skin, head, 0, 1.643, .104, .0135, .012, .014); b.geo(SPH, skin, head, 0, 1.662, .099, .0085, .022, .01);
  b.geo(SPH, '#7d3a30', head, 0, 1.606, .09, .022, .0052, .01);
  if (L.mus) b.geo(BOX, L.hair, head, 0, 1.62, .1, .042, .008, .008);
  // ผม
  if (!L.bald) {
    const H = SPH2.clone(), P = H.attributes.position, back = L.longhair ? 1.5 : 1.615, v = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); let x = v.x * .093, y = 1.712 + v.y * .106, z = -.008 + v.z * .111; const fr = clamp((z + .01) / .06, 0, 1), m = back + (1.738 - back) * fr; if (y < m) { y = m + (y - m) * .05; const k = L.longhair && fr < .3 ? 1 : .9; x *= k; z *= k; } P.setXYZ(i, x, y, z); }
    b.geo(H, L.hair, head, 0, 0, 0);
    if (L.bun) b.geo(SPH, L.hair, head, 0, 1.79, -.07, .045);
    if (L.spiky) for (let i = 0; i < 9; i++) b.geo(SPH, L.hair, head, (i % 3 - 1) * .042, 1.805 + (i % 2) * .008, .05 - (i / 3 | 0) * .045, .022, .032, .026, .4);
  }
  if (L.ngob) { const c = '#d8b873'; b.loft([[1.74, .24, .24, 0, 0, W(head)], [1.745, .245, .245, 0, 0, W(head)], [1.8, .14, .14, 0, 0, W(head)], [1.86, .07, .07, 0, 0, W(head)], [1.875, .01, .01, 0, 0, W(head)]], c, 18); }
  if (L.sash) { const c2 = new THREE.Color(L.sash), c3 = new THREE.Color('#f0e6d2'); b.loft([[.95, .17, .13 + bel, 0, bel * .6, W(hips, spine, .3)], [.965, .182, .14 + bel, 0, bel * .6, W(hips, spine, .4)], [.985, .182, .14 + bel, 0, bel * .6, W(hips, spine, .5)], [1.005, .182, .138 + bel, 0, bel * .6, W(hips, spine, .5)], [1.025, .165, .126 + bel, 0, bel * .6, W(hips, spine, .6)]], L.sash, 20, .9, (a, y, c, i, j) => (i + j) % 2 ? c2 : c3); }
  if (L.chain) b.geo(new THREE.TorusGeometry(.075, .006, 6, 20), '#e0b040', chest, 0, 1.43, .035, 1, 1.2, 1, 1.15);
  if (L.police) {
    const gold = '#e2b64a', k = '#151312';
    b.loft([[.955, .1, .08, 0, 0, W(hips)], [.958, .163, .118, 0, 0, W(hips, spine, .2)], [.998, .162, .116, 0, 0, W(hips, spine, .5)], [1.0, .1, .08, 0, 0, W(hips, spine, .5)]], k, 16, .88);
    b.geo(BOX, gold, hips, 0, .977, .118, .045, .034, .012); b.geo(BOX, k, hips, -.165, .9, 0, .035, .14, .075); b.geo(BOX, k, hips, .165, .93, .02, .03, .09, .05);
    for (const s of [1, -1]) { if (!L.vest) b.geo(BOX, L.shirt, chest, .082 * s, 1.315, .125, .075, .085, .012, -.06, .25 * s); if (!L.vest) b.geo(BOX, '#6d5b38', chest, .082 * s, 1.35, .131, .078, .022, .012, -.06, .25 * s); b.geo(BOX, L.epa || '#5a0f1c', chest, .125 * s, 1.452, -.002, .1, .012, .05, 0, 0, -.28 * s); b.geo(BOX, gold, chest, .135 * s, 1.457, -.002, .03, .012, .03, 0, 0, -.28 * s); }
    b.geo(SPH, gold, chest, .082, 1.388, .117, .018, .022, .008); b.geo(BOX, k, chest, -.082, 1.385, .117, .06, .014, .008);
    b.geo(BOX, k, chest, .15, 1.4, .085, .035, .065, .028); b.geo(BOX, '#c9b37c', chest, 0, 1.45, .078, .07, .03, .02, -.7);
    if (L.medals) for (let i = 0; i < 6; i++) b.geo(BOX, ['#b3121d', '#f4c20d', '#1b4fa0', '#e8e3d4', '#0e7a46', '#7a1224'][i], chest, .055 + (i % 3) * .024, 1.408 - (i / 3 | 0) * .013, .121, .022, .011, .008, -.06, .25);
    if (L.vest) { const ve = '#c6f01e'; b.loft([[1.02, .1, .1, 0, 0, W(spine)], [1.02, .17, .13, 0, .002, W(spine)], [1.12, .172, .13, 0, .003, W(spine)], [1.2, .184, .136, 0, .006, W(spine, chest, .5), '#e8f0f2'], [1.24, .192, .14, 0, .008, W(spine, chest, .7), '#e8f0f2'], [1.3, .2, .14, 0, .01, W(chest)], [1.38, .2, .128, 0, 0, W(chest)], [1.44, .15, .1, 0, 0, W(chest)]], ve, 16, .88); }
  }
  return b.build();
}

export function makeLook(kind, seed) {
  const R = rng(seed * 7919 + 13), skin = R.pick(SKINS), L = { skin, hair: '#14100e', shoe: R.pick(['#2a2522', '#4a3a2c', '#33405c']) };
  if (kind === 'police') return Object.assign(L, { police: 1, shirt: '#8d7748', pants: '#7c673c', tuck: 1, boots: 1, shoe: '#100e0d', skin: seed === 1 ? '#c68a5e' : skin });
  if (kind === 'racer') return Object.assign(L, { shirt: R.pick(['#15151a', '#d92b4b', '#f2f2f2', '#2747d8', '#ff7a1a', '#7b2bd9']), pants: R.pick(['#1b2233', '#2f4468', '#111']), slim: 1, hair: R.pick(['#d9a441', '#c2452d', '#14100e', '#8fa3b8', '#e0c060']), spiky: R() < .7, shoe: R.pick(['#f2f2f2', '#d92b4b', '#eee']), long: R() < .4, chain: R() < .3 });
  if (kind === 'boss') return Object.assign(L, { shirt: '#b8232f', shirtCol: (a, y, c, i, j) => (i * 3 + j * 5) % 7 < 2 ? new THREE.Color('#f3c64a') : c, belly: .07, pants: '#e9e4d6', chain: 1, mus: 1, shoe: '#f5f0e6', hair: '#2a2624' });
  if (kind === 'lookout') return Object.assign(L, { shirt: R.pick(['#3a4a2a', '#26324a', '#4a2a2a']), pants: '#2b2b2e', long: 1, mus: R() < .5 });
  // ชาวบ้าน / นักพนัน
  const f = R() < .35;
  Object.assign(L, { female: f, shirt: R.pick(['#f0ece0', '#c9402f', '#2f6fb0', '#e6b93a', '#3f8a52', '#d77a9c', '#7f6bb0', '#e87f3c', '#8fb8c9', '#4a4a50']), pants: R.pick(['#26344f', '#4b4136', '#2b2b2e', '#5b3040', '#3d4f45']), shorts: !f && R() < .5, belly: R() < .4 ? R.r(.02, .07) : 0, hair: R() < .2 ? '#8a8682' : '#14100e', longhair: f && R() < .6, bun: f, mus: !f && R() < .35 });
  if (!f && R() < .4) L.sash = R.pick(['#b3121d', '#0c5aa6', '#4a7a2a']); if (R() < .16) L.ngob = 1; if (!f && R() < .12) L.bald = 1;
  return L;
}

// หมวก
function capMesh(gold) {
  const k = new Kit(), kh = '#7c673c'; // ตำแหน่งเทียบกับกระดูกหัว (y-1.55)
  k.add(new THREE.LatheGeometry([[.086, .175], [.089, .2], [.094, .215], [.128, .245], [.134, .258], [.12, .272], [.06, .28], [.001, .28]].map(p => new THREE.Vector2(...p)), 24), 'cloth', kh, 0, 0, -.004, 0, -.07, 0, [1, 1, 1.14]);
  k.add(new THREE.CylinderGeometry(.0915, .0885, .032, 24, 1, true), 'cloth', '#5a0f1c', 0, .188, -.004, 0, -.07, 0, [1, 1, 1.14]);
  k.add(new THREE.SphereGeometry(1, 18, 8, 0, Math.PI, 0, Math.PI / 2), 'paint', '#0c0b0b', 0, .168, .055, 0, .32, 0, [.085, .012, .095]);
  k.sph('gold', '#ffd25e', 0, .222, .118, .022, .026, .01); if (gold) k.add(new THREE.TorusGeometry(.0935, .006, 6, 28, Math.PI), 'gold', '#ffd25e', 0, .18, .0, 0, Math.PI / 2, 0, [1, 1.14, 1]);
  const g = k.build(); g.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.side = THREE.DoubleSide; } }); return g;
}
function helmetMesh(c1 = '#f2f2f2', c2 = '#7a1224') {
  const k = new Kit(); k.add(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI * .58), 'paint', c1, 0, .15, -.006, 0, -.12, 0, [.122, .135, .142]);
  k.add(new THREE.TorusGeometry(.122, .009, 6, 26), 'paint', c2, 0, .135, -.006, 0, Math.PI / 2 - .12, 0, [1, 1.15, 1]); k.add(new THREE.SphereGeometry(1, 16, 6, Math.PI * 1.15, Math.PI * .7, Math.PI * .36, Math.PI * .22), 'glass', '#111820', 0, .15, 0, Math.PI, 0, 0, [.127, .135, .15]); return k.build();
}

const cache = new Map();
const P0 = () => new Float32Array(17 * 3 + 1); // มุมกระดูก + ความสูงสะโพก
export class Human {
  constructor(kind, seed = 1, extra = {}) {
    BODY_MAT ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 });
    const key = kind + seed + JSON.stringify(extra); let g = cache.get(key); const L = Object.assign(makeLook(kind, seed), extra);
    if (!g) { g = bodyGeo(L); cache.set(key, g); }
    const bones = POS.map((p, i) => { const b = new THREE.Bone(), q = PAR[i] < 0 ? [0, 0, 0] : POS[PAR[i]]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); return b; });
    bones.forEach((b, i) => PAR[i] >= 0 && bones[PAR[i]].add(b));
    this.mesh = new THREE.SkinnedMesh(g, BODY_MAT); this.mesh.add(bones[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(bones)); this.mesh.castShadow = this.mesh.receiveShadow = true; this.mesh.frustumCulled = false;
    this.root = new THREE.Group(); this.root.add(this.mesh); this.bones = bones; this.look = L; this.kind = kind;
    this.pos = this.root.position; this.yaw = 0; this.ph = seed; this.cur = P0(); this.tgt = P0(); this.pose = 'idle'; this.speed = 0; this.t = seed * 1.7; this.cur[51] = this.tgt[51] = .95;
    this.scale = kind === 'police' ? 1.03 : .94 + (seed * 37 % 10) * .012; if (L.female) this.scale *= .94; this.root.scale.setScalar(this.scale);
    if (kind === 'police') { this.cap = capMesh(L.medals); this.helmet = helmetMesh(); this.helmet.visible = false; bones[4].add(this.cap, this.helmet); }
  }
  dispose() { this.mesh.skeleton.dispose(); }
  s(b, x = 0, y = 0, z = 0) { const i = B[b] * 3; this.tgt[i] = x; this.tgt[i + 1] = y; this.tgt[i + 2] = z; }
  update(dt, k = 12) {
    this.t += dt; const T = this.tgt, t = this.t, v = this.speed; T.fill(0); T[51] = .95;
    const br = Math.sin(t * 1.9) * .02;
    switch (this.pose) {
      case 'run': case 'idle': case 'crouch': {
        const cr = this.pose === 'crouch', r = clamp((v - 1.6) / 4, 0, 1), on = clamp(v / 1.2, 0, 1); this.ph += dt * (2.2 + v * 1.45) * (on > .05 ? 1 : 0);
        const s = Math.sin(this.ph), c = Math.cos(this.ph), A = on * (.5 + r * .55) * (cr ? .7 : 1), K = on * (.75 + r * .95);
        this.s('hipL', -s * A - r * .16 - (cr ? .95 : 0), 0, .02); this.s('hipR', s * A - r * .16 - (cr ? .95 : 0), 0, -.02);
        this.s('knL', Math.max(0, c) * K + .06 + r * .22 + (cr ? 1.25 : 0)); this.s('knR', Math.max(0, -c) * K + .06 + r * .22 + (cr ? 1.25 : 0));
        this.s('ftL', -.1 * r + s * .25 * on - (cr ? .3 : 0)); this.s('ftR', -.1 * r - s * .25 * on - (cr ? .3 : 0));
        const a = on * (.42 + r * .6); this.s('shL', s * a + r * .1 - (cr ? .5 : 0), 0, .1 + r * .08); this.s('shR', -s * a + r * .1 - (cr ? .5 : 0), 0, -.1 - r * .08);
        this.s('elL', -.14 - r * 1.45 - (cr ? .8 : 0) - on * .15); this.s('elR', -.14 - r * 1.45 - (cr ? .8 : 0) - on * .15);
        this.s('spine', .03 + r * .2 + (cr ? .45 : 0), s * .1 * on); this.s('chest', br + r * .05, -s * .2 * on); this.s('head', -r * .14 - (cr ? .35 : 0), -s * -.08 * on); this.s('hips', r * .05, -s * .1 * on, c * .03 * on);
        T[51] = .95 - .015 + Math.abs(c) * .05 * on * (.5 + r) - on * .03 - (cr ? .22 : 0); break;
      }
      case 'sit': { this.s('hipL', -1.45, .75, .35); this.s('hipR', -1.45, -.75, -.35); this.s('knL', 2.15); this.s('knR', 2.15); const w = Math.sin(t * .9 + this.ph); this.s('spine', .18 + br); this.s('chest', .1, w * .12); this.s('head', .12 + Math.max(0, -w) * .1, w * .35); const g = Math.max(0, Math.sin(t * 1.3 + this.ph * 2)); this.s('shL', -.55, 0, .2); this.s('elL', -1.25, 0, -.4); this.s('shR', -.5 - g * .6, 0, -.2); this.s('elR', -1.2 + g * .7, 0, .35); T[51] = .17; break; }
      case 'squat': { this.s('hipL', -2.0, .3, .25); this.s('hipR', -2.0, -.3, -.25); this.s('knL', 2.4); this.s('knR', 2.4); this.s('ftL', -.4); this.s('ftR', -.4); this.s('spine', .5); this.s('head', -.3, Math.sin(t * .8 + this.ph) * .3); this.s('shL', -.9, 0, .15); this.s('shR', -.9, 0, -.15); this.s('elL', -.6); this.s('elR', -.6); T[51] = .38; break; }
      case 'cheer': { const w = Math.sin(t * 7 + this.ph), q = Math.sin(t * 1.1 + this.ph) > -.2; this.s('shL', q ? -2.5 + w * .25 : -.3, 0, .25); this.s('shR', q ? -2.4 - w * .25 : -.9, 0, -.25); this.s('elL', -.6 + w * .3); this.s('elR', -.7 - w * .3); this.s('spine', .12); this.s('head', .1, w * .1); this.s('knL', .15); this.s('knR', .15); this.s('hipL', -.1); this.s('hipR', -.1); T[51] = .93 + Math.abs(w) * .03; break; }
      case 'table': { const w = Math.sin(t * 1.2 + this.ph); this.s('spine', .32); this.s('head', .15, w * .25); this.s('shL', -.75, 0, .25); this.s('shR', -.75 - Math.max(0, w) * .4, 0, -.2); this.s('elL', -.6); this.s('elR', -.5); break; }
      case 'guard': { this.s('shL', -.5, 0, .1); this.s('shR', -.5, 0, -.1); this.s('elL', -1.5, 0, -1); this.s('elR', -1.5, 0, 1); this.s('chest', -.04 + br); this.s('hipL', 0, 0, .08); this.s('hipR', 0, 0, -.08); this.s('head', 0, Math.sin(t * .7) * .35); break; }
      case 'ride': { this.s('hipL', -1.28, .1, .16); this.s('hipR', -1.28, -.1, -.16); this.s('knL', 1.45); this.s('knR', 1.45); this.s('ftL', -.15); this.s('ftR', -.15); this.s('spine', .18 + (this.lean || 0)); this.s('chest', .12); this.s('head', -.2 - (this.lean || 0)); this.s('shL', -1.0, 0, .16); this.s('shR', -1.0, 0, -.16); this.s('elL', -.45, 0, .1); this.s('elR', -.45, 0, -.1); T[51] = .95; break; }
      case 'caught': { this.s('hipL', -.12, 0, .1); this.s('hipR', -.12, 0, -.1); this.s('knL', 1.68); this.s('knR', 1.68); this.s('ftL', .5); this.s('ftR', .5); this.s('spine', .12 + br); this.s('head', .38); this.s('shL', -2.75, 0, -.55); this.s('shR', -2.75, 0, .55); this.s('elL', -2.1, 0, 0); this.s('elR', -2.1, 0, 0); T[51] = .5; break; }
      case 'hands': { this.s('shL', -2.9, 0, .35); this.s('shR', -2.9, 0, -.35); this.s('elL', -.35); this.s('elR', -.35); this.s('head', .15, Math.sin(t * 2) * .15); break; }
      case 'lunge': { this.s('spine', .6); this.s('chest', .2); this.s('head', -.5); this.s('shL', -1.9, 0, .1); this.s('shR', -1.9, 0, -.1); this.s('elL', -.25); this.s('elR', -.25); this.s('hipL', -1.1); this.s('knL', .8); this.s('hipR', .65); this.s('knR', .5); T[51] = .8; break; }
      case 'stun': { const w = Math.sin(t * 24) * .04; this.s('shL', -1.2, 0, .6 + w); this.s('shR', -1.2, 0, -.6 + w); this.s('elL', -1.5); this.s('elR', -1.5); this.s('spine', -.15); this.s('head', -.15, w * 2); this.s('knL', .25); this.s('knR', .25); this.s('hipL', -.2); this.s('hipR', -.2); T[51] = .92; break; }
      case 'whistle': { this.s('shR', -1.5, 0, .5); this.s('elR', -2.1, 0, .2); this.s('shL', -1.55, 0, .1); this.s('elL', -.1); this.s('chest', -.06); break; }
      case 'salute': { this.s('shR', -1.0, 0, -1.15); this.s('elR', -2.25, 0, .0); this.s('haR', 0, 0, .1); this.s('shL', 0, 0, .05); this.s('chest', -.05 + br); break; }
      case 'proud': { this.s('shL', .18, 0, .55); this.s('elL', -1.5, 0, -.9); this.s('shR', .05, 0, -.1); this.s('elR', -.15); this.s('hipL', -.05, .15, .1); this.s('hipR', .03, -.1, -.05); this.s('chest', -.05 + br, .05); this.s('head', -.02, Math.sin(t * .4) * .25); break; }
    }
    const q = 1 - Math.exp(-k * dt), C = this.cur; for (let i = 0; i < 52; i++) C[i] += (T[i] - C[i]) * q;
    for (let i = 0; i < 17; i++) this.bones[i].rotation.set(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]);
    this.bones[0].position.y = C[51]; this.root.rotation.y = this.yaw;
  }
}
