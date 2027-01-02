// โครงกระดูก + ผิวตัวละคร + IK
import * as T from 'three';
import { cap, ell, field, mesh, shade, prim } from './sdf.js';
import { cv, tex, drawFace, faceRelief, FACES, FW, FH, hairTex } from './tex.js';
const V = (x, y, z) => new T.Vector3(x, y, z);
export const BN = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR'];
const PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15];
export const DIM = { hipY: .755, hipX: .08, spine: .12, chest: .16, neck: .215, head: .085, shX: .148, shY: .165, ua: .265, fa: .24, th: .345, sh: .33, ank: .075, legR: 1, armR: 1, waist: 1, rib: 1, shoulder: 1, hipW: 1, hand: 1.24, foot: 1.1, headS: 1.62, neckR: .9, bust: 0 };

export function rest(d) {
  const a = .7, sx = Math.sin(a), cy = -Math.cos(a), P = {};
  P.hips = V(0, d.hipY, 0); P.spine = V(0, d.hipY + d.spine, 0); P.chest = V(0, P.spine.y + d.chest, 0); P.neck = V(0, P.chest.y + d.neck, -.012); P.head = V(0, P.neck.y + d.head, .005);
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    P['arm' + s] = V(m * d.shX, P.chest.y + d.shY, -.01); P['fore' + s] = P['arm' + s].clone().add(V(m * sx * d.ua, cy * d.ua, 0)); P['hand' + s] = P['fore' + s].clone().add(V(m * sx * d.fa, cy * d.fa, 0));
    P['thigh' + s] = V(m * d.hipX, d.hipY - .03, 0); P['shin' + s] = V(m * d.hipX, d.hipY - .03 - d.th, 0); P['foot' + s] = V(m * d.hipX, d.hipY - .03 - d.th - d.sh, 0);
  }
  return P;
}
const A = v => [v.x, v.y, v.z], off = (v, x, y, z) => [v.x + x, v.y + y, v.z + z];
export function bodyPrims(d, P, male) {
  const r = [], L = d.legR, R = d.armR, h = P.hips, c = P.chest;
  r.push(ell('hips', off(h, 0, -.01, -.008), [.142 * d.hipW, .115, .1 * d.hipW]));
  r.push(ell('spine', off(h, 0, .15, 0), [.1 * d.waist, .15, .074 * d.waist], { k: .06 }));
  r.push(ell('chest', off(c, 0, .055, -.004), [.122 * d.rib, .16, .085 * d.rib], { k: .05 }));
  r.push(cap('chest', off(P.armR, .03, .0, -.004), off(P.armL, -.03, .0, -.004), .046 * d.shoulder, undefined, { k: .07 }));
  r.push(cap('chest', off(P.neck, 0, -.03, -.01), off(P.armL, -.05, .015, -.01), .032 * d.shoulder, .025, { k: .05 }), cap('chest', off(P.neck, 0, -.03, -.01), off(P.armR, .05, .015, -.01), .032 * d.shoulder, .025, { k: .05 }));
  r.push(cap('neck', off(P.neck, 0, -.05, -.005), off(P.head, 0, .03, -.004), .041 * (d.neckR || 1), .038 * (d.neckR || 1), { k: .045 }));
  if (d.bust) for (const m of [-1, 1]) r.push(ell('chest', off(c, m * .055, .045, .058), [.055 * d.bust, .055 * d.bust, .045 * d.bust], { k: .045 }));
  if (male) for (const m of [-1, 1]) {
    r.push(ell('chest', off(c, m * .07, .095, .062), [.072, .05, .036], { k: .025 })); for (let i = 0; i < 3; i++) r.push(ell(i ? 'spine' : 'chest', off(c, m * .03, -.01 - i * .058, .077 - i * .004), [.029, .026, .018], { k: .012 }));
    r.push(ell('chest', off(c, m * .125, .06, -.02), [.035, .1, .06], { k: .04 }));
  }
  if (d.bones) for (const m of [-1, 1]) for (let i = 0; i < 4; i++) r.push(cap('chest', off(c, m * .03, .13 - i * .036, .085 * d.rib), off(c, m * .118 * d.rib, .11 - i * .036, .01), .0075, .006, { k: .012 }));
  r.push(cap('chest', off(P.neck, .012, -.03, .034), off(P.armL, -.02, .03, .02), .0085, undefined, { k: .03 }), cap('chest', off(P.neck, -.012, -.03, .034), off(P.armR, .02, .03, .02), .0085, undefined, { k: .03 }));
  for (const [s, m] of [['L', 1], ['R', -1]]) {
    const a = P['arm' + s], f = P['fore' + s], w = P['hand' + s], t = P['thigh' + s], n = P['shin' + s], k = P['foot' + s];
    r.push(ell('arm' + s, off(a, m * .006, -.008, 0), [.046 * R, .05 * R, .046 * R], { k: .04 }), cap('arm' + s, A(a), A(f), .04 * R, .03 * R));
    if (male) { const q = a.clone().lerp(f, .55); r.push(ell('arm' + s, off(q, 0, 0, .014), [.042, .06, .036], { k: .03, rz: m * .7 })); }
    const q = f.clone().lerp(w, .28); r.push(cap('fore' + s, A(f), A(w), .03 * R, .0195 * R, { k: .02 }), ell('fore' + s, off(q, m * .003, 0, 0), [.034 * R, .07, .033 * R], { k: .03, rz: m * .7 }));
    r.push(cap('thigh' + s, off(t, 0, -.01, 0), A(n), .077 * L, .046 * L, { k: .04 }), cap('shin' + s, A(n), A(k), .044 * L, .027 * L, { k: .02 }));
    const cf = n.clone().lerp(k, .28); r.push(ell('shin' + s, off(cf, 0, 0, -.016), [.042 * L, .1, .043 * L], { k: .03 }), ell('shin' + s, off(n, 0, 0, .014), [.034 * L, .04, .034 * L], { k: .02 }));
    for (const e of [-1, 1]) r.push(ell('shin' + s, off(k, e * .024 * L, .0, -.004), [.012, .014, .013], { k: .012 }));
  }
  return r;
}
export function handPrims(bone, o, d, n, s, sc = 1, { curl = .32, nail = 0, thick = 1 } = {}) {
  const r = [], at = (a, b, c) => A(o.clone().addScaledVector(d, a * sc).addScaledVector(n, b * sc).addScaledVector(s, c * sc)), k = .012 * sc;
  for (let i = 0; i < 4; i++) { const c = .024 - .0158 * i, L = [.92, 1.05, 1, .8][i], R = .0094 * sc * thick;
    r.push(cap(bone, at(.0, 0, c * .55), at(.076 + (i === 1 || i === 2 ? .005 : 0), -.002, c), .0145 * sc, .0115 * sc, { k }));
    let x = .078 + (i === 1 || i === 2 ? .005 : 0), y = -.002, a = curl * .5, z = c; const sp = c * .6;
    for (let j = 0; j < 3; j++) { const l = [.034, .026, .021][j] * L, nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l, nz = z + sp * l * 4; r.push(cap(bone, at(x, y, z), at(nx, ny, nz), R * (1 - j * .12), R * (.88 - j * .12), { k: .004 * sc })); x = nx; y = ny; z = nz; a += curl * (j ? .9 : 1.1); }
    if (nail) r.push(cap(bone, at(x, y, z), at(x + Math.cos(a) * nail, y + Math.sin(a) * nail, z), .005 * sc, .001, { k: .003 }));
  }
  r.push(cap(bone, at(.012, .004, .016), at(.045, .014, .046), .015 * sc, .0115 * sc, { k }), cap(bone, at(.045, .014, .046), at(.085, .024, .058), .0105 * sc, .0075 * sc, { k: .006 * sc }));
  if (nail) r.push(cap(bone, at(.085, .024, .058), at(.085 + nail, .03, .062), .005 * sc, .001, { k: .003 }));
  return r;
}
const footPrims = (b, p, m, s = 1) => {
  const r = [cap(b, off(p, 0, .03, -.002), off(p, 0, -.03, -.008), .028, .032, { k: .03 }), cap(b, off(p, 0, -.045, -.03), off(p, m * .004, -.055, .1 * s), .028, .02, { k: .035 }), cap(b, off(p, -m * .006, -.035, .02), off(p, -m * .016, -.056, .11 * s), .025, .017, { k: .03 }), cap(b, off(p, m * .02, -.055, .04), off(p, m * .03, -.06, .1 * s), .016, .013, { k: .03 })];
  for (let i = 0; i < 5; i++) r.push(cap(b, off(p, m * (-.024 + i * .0155), -.06, .11 * s - i * .005), off(p, m * (-.026 + i * .0165), -.065, (.145 - i * .009) * s), i ? .0085 : .0125, i ? .0075 : .011, { k: .006 }));
  return r;
};
// ศีรษะ: พิกัดท้องถิ่นของกระดูก head
export function headPrims(h = {}) {
  const j = h.jaw || 1, es = h.eye || 1, n = h.nose || 1, ch = h.cheek || 0, r = [
    ell('head', [0, .125, -.008], [.074, .084, .09]), ell('head', [0, .075, .024], [.061 * (h.wide || 1), .08, .062], { k: .03 }), ell('head', [0, .035, .03], [.045 * j, .042, .046], { k: .03 }),
    ell('head', [0, .005 - (h.chin || 0), .058 + (h.chinZ || 0)], [.019 * j, .016, .018], { k: .035 }),
    ell('head', [0, .034, .067], [.03, .026, .02], { k: .03 }),
    cap('head', [0, .1, .082], [0, .0625, .1 + .008 * n], .0068 * n, .0082 * n, { k: .018 }), ell('head', [0, .0605, .1 + .006 * n], [.0085 * n, .007 * n, .0085 * n], { k: .01 }),
    ell('head', [0, .0375, .0895], [.0155, .0042, .006], { k: .009 }), ell('head', [0, .0262, .0885], [.0128, .0052, .0068], { k: .009 })];
  for (const m of [-1, 1]) {
    r.push(ell('head', [m * .036, .062, .06], [.023, .02, .022], { k: .03 }), cap('head', [m * .012, .104, .086], [m * .05, .106, .068], .009 * (h.brow || 1), undefined, { k: .022 }));
    r.push(ell('head', [m * .032, .0875, .1], [.021 * es, .0135 * es, .012], { sub: 1, k: .02 }), ell('head', [m * .0315, .0875, .0695], [.0185 * es, .0155 * es, .0165], { k: .007 }));
    r.push(ell('head', [m * .0095 * n, .0585, .096], [.0062 * n, .0055, .0075], { k: .007 }));
    r.push(ell('head', [m * .047, .067, .055], [.018, .012, .019], { k: .02 }), cap('head', [m * .016, .1045 + (es - 1) * .012, .0845], [m * .05, .1055 + (es - 1) * .012, .068], .0042, .0036, { k: .007 }));
    if (ch) r.push(ell('head', [m * .058, .038, .054], [.017, .024, .018], { sub: 1, k: .04 }));
    r.push(ell('head', [m * .0735, .08, -.004], [.0075, .028, .017], { k: .01, rz: -m * .18 }), ell('head', [m * .0815, .082, .004], [.005, .016, .008], { sub: 1, k: .006 }));
    if (h.earPt) r.push(cap('head', [m * .075, .1, -.008], [m * .09, .135, -.025], .01, .002, { k: .012 }));
  }
  return r;
}
export const U = { rim: { value: new T.Color(.35, .45, .9) }, time: { value: 0 } };
// เพิ่มแสงขอบ (rim), แฟลชตอนโดนตี และการสลายตัว
export function ghostify(m, u, rim = 1) {
  const hair = rim < 0; rim = Math.abs(rim); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uRim: U.rim, uFlash: u.flash, uGlow: u.glow, uFade: u.fade });
    if (hair) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;uniform vec4 uFlash;uniform vec3 uGlow;uniform float uFade;\nfloat hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}')
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(normal),normalize(vViewPosition))),2.6);
      outgoingLight+=(uRim*.55+uGlow)*fr*${rim.toFixed(2)}*(.45+.55*saturate(normal.y*.6+.5));${hair ? 'outgoingLight*=mix(.12,1.,smoothstep(-.35,.3,dot(normalize(normal),normalize(vViewPosition))));' : ''}outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
      if(uFade<1.){float q=hs(floor(gl_FragCoord.xy/2.));if(q>uFade)discard;outgoingLight+=uGlow*smoothstep(uFade-.2,uFade,q)*3.;}
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'g' + rim + hair; return m;
}
const hex = c => new T.Color(c);
function geo(parts) {
  let n = 0; for (const p of parts) n += p.pos.length / 3; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), UV = new Float32Array(n * 2), I = []; let o = 0;
  for (const p of parts) { const c = p.pos.length / 3; P.set(p.pos, o * 3); N.set(p.n, o * 3); C.set(p.col, o * 3); SI.set(p.si, o * 4); SW.set(p.sw, o * 4); if (p.uv) UV.set(p.uv, o * 2); for (const i of p.idx) I.push(i + o); o += c; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(SW, 4)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setIndex(I); return g;
}
export class Rig {
  constructor(spec) {
    this.spec = spec; const d = this.d = { ...DIM, ...spec.dim }, P = this.P = rest(d);
    this.u = { flash: { value: new T.Vector4(1, 1, 1, 0) }, glow: { value: new T.Color(0, 0, 0) }, fade: { value: 1 } };
    this.root = new T.Group(); this.root.scale.setScalar(spec.scale || 1); this.B = {}; this.bones = BN.map((n, i) => { const b = new T.Bone(); b.name = n; const p = PAR[i]; b.position.copy(P[n]); if (p >= 0) b.position.sub(P[BN[p]]); this.B[n] = b; return b; });
    BN.forEach((_, i) => PAR[i] >= 0 ? this.bones[PAR[i]].add(this.bones[i]) : this.root.add(this.bones[i]));
    this.root.updateMatrixWorld(true); const inv = BN.map(n => new T.Matrix4().makeTranslation(-P[n].x, -P[n].y, -P[n].z)); this.skel = new T.Skeleton(this.bones, inv);
    this.world = new T.Group(); this.sims = []; this.build();
  }
  weights(prims, pos, s = .016) {
    const by = {}; for (const p of prims) if (!p.sub) (by[p.bone] ||= []).push(p); const bs = Object.keys(by).map(b => [BN.indexOf(b), by[b]]), n = pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], l = bs.map(([b, ps]) => { let m = 9; for (const p of ps) { const e = prim(p, x, y, z); if (e < m) m = e; } return [b, m]; }).sort((a, b) => a[1] - b[1]).slice(0, 4);
      let t = 0; l.forEach((q, j) => { const w = Math.exp(-(q[1] - l[0][1]) / s); si[i * 4 + j] = q[0]; sw[i * 4 + j] = w; t += w; }); for (let j = 0; j < 4; j++) sw[i * 4 + j] /= t;
    } return { si, sw };
  }
  part(prims, mn, mx, h, col, o = {}) {
    const f0 = field(prims), f = o.clip ? o.clip(f0) : f0, m = mesh(f, mn, mx, h), { n, a } = shade(f, m.pos, h * .6, o.ao || .05), c = new Float32Array(m.pos.length), q = hex(col);
    for (let i = 0; i < a.length; i++) { const k = a[i]; const r = o.paint ? o.paint(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2], q) : q; c[i * 3] = r.r * (.25 + .75 * k); c[i * 3 + 1] = r.g * k; c[i * 3 + 2] = r.b * k; }
    return { ...m, n, col: c, ...this.weights(o.wp || prims, m.pos, o.s) };
  }
  skin(parts, mat) { const s = new T.SkinnedMesh(geo(parts), mat); s.bind(this.skel, new T.Matrix4()); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; this.root.add(s); return s; }
  // เสื้อผ้าแนบตัว = ผิวกายขยายออกแล้วตัดขอบ
  shell(grow, clip, mn, mx, map, o = {}) {
    const bp = this.bp, p = this.part(bp, mn, mx, o.h || .0095, o.col || '#fff', { clip: f => (x, y, z) => Math.max(f(x, y, z) - grow, clip(x, y, z)), ao: .03 }); p.uv = new Float32Array(p.pos.length / 3 * 2);
    for (let i = 0; i < p.uv.length / 2; i++) { p.uv[i * 2] = (p.pos[i * 3] + p.pos[i * 3 + 2] * .6) * 2; p.uv[i * 2 + 1] = p.pos[i * 3 + 1] * 2; }
    return this.skin([p], this.mat({ map, roughness: o.rough ?? .9, metalness: o.metal || 0, side: T.DoubleSide, vertexColors: true }, .6));
  }
  mat(o, rim = 1, M = T.MeshStandardMaterial) { return ghostify(new M(o), this.u, rim); }
  build() {
    const { spec: s, d, P } = this, sk = s.skin, parts = []; this.bp = bodyPrims(d, P, s.male); const skinM = this.skinM = this.mat({ color: '#fff', vertexColors: true, roughness: s.rough ?? .5, emissive: s.skin, emissiveIntensity: .07 }, 1.0);
    if (!s.float) {
      const xr = Math.abs(P.handL.x) + .05, yb = .0;
      parts.push(this.part(this.bp, [-xr, yb + .05, -.16], [xr, P.head.y + .07, .18], s.res || .0115, sk, { ao: .06, paint: s.paint }));
      for (const [a, m] of [['L', 1], ['R', -1]]) {
        const D = P['hand' + a].clone().sub(P['fore' + a]).normalize(), nn = V(-m * -D.y, -Math.abs(D.x), 0).normalize(), hp = handPrims('hand' + a, P['hand' + a].clone().addScaledVector(D, .004), D, nn, V(0, 0, 1), d.hand, s.handO), q = P['hand' + a].clone().addScaledVector(D, .09 * d.hand), R = (.125 + (s.handO?.nail || 0)) * d.hand;
        hp.push(cap('fore' + a, A(P['hand' + a].clone().addScaledVector(D, -.05)), A(P['hand' + a]), .0215 * d.armR, .0195 * d.armR, { k: .02 }));
        parts.push(this.part(hp, [q.x - R, q.y - R, -.08 * d.hand], [q.x + R, q.y + R, .1 * d.hand], .0046 * d.hand, sk, { ao: .018, s: .008, paint: s.paintHand }));
        const fp = footPrims('foot' + a, P['foot' + a], m, d.foot), k = P['foot' + a]; fp.push(cap('shin' + a, off(k, 0, .1, 0), off(k, 0, .01, 0), .03 * d.legR, .0275 * d.legR, { k: .02 })); parts.push(this.part(fp, [k.x - .07, k.y - .085, -.08], [k.x + .07, k.y + .1, .18 * d.foot], .0062, sk, { ao: .025, s: .01 }));
      }
      this.bodyMesh = this.skin(parts, skinM);
    }
    // ศีรษะ
    const hp = headPrims(s.head), hg = new T.Group(); this.hg = hg; hg.scale.setScalar(d.headS * (s.headS || 1)); this.B.head.add(hg); this.headF = field(hp);
    if (s.float) hp.push(cap('head', [0, .03, -.01], [0, -.045, -.018], .036, .03, { k: .03 }));
    const m = mesh(this.headF = field(hp), [-.11, -.08, -.12], [.11, .23, .13], .0037), { n, a } = shade(this.headF, m.pos, .002, .02), g = new T.BufferGeometry(), nv = m.pos.length / 3, uv = new Float32Array(nv * 2), c = new Float32Array(nv * 3);
    for (let i = 0; i < nv; i++) { const x = m.pos[i * 3], y = m.pos[i * 3 + 1], z = m.pos[i * 3 + 2], f = z > .02 && n[i * 3 + 2] > -.1; uv[i * 2] = f ? x / FW + .5 : x > 0 ? .99 : .01; uv[i * 2 + 1] = (y + .03) / FH; const k = .48 + .52 * a[i]; c[i * 3] = .3 + .7 * k; c[i * 3 + 1] = k; c[i * 3 + 2] = k; }
    g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setIndex(m.idx);
    this.faces = {}; this.faceMat = this.mat({ vertexColors: true, roughness: (s.rough ?? .5) * .95, map: this.faceTex('normal') }, .38); const hm = new T.Mesh(g, this.faceMat); hm.castShadow = true; this.faceMat.emissive.set('#ffffff'); this.faceMat.emissiveIntensity = .1; this.faceMat.roughness = 1; this.setRelief('normal'); this.faceMat.emissiveMap = this.faceMat.map; hg.add(hm); this.headMesh = hm; this.face = 'normal';
  }
  setRelief(n) { const k = n + (this.detached ? '*' : ''), R = (this.rel ||= {})[k] ||= (() => { const w = this.detached && this.spec.wild || {}; return faceRelief({ ...this.spec, face: { ...this.spec.faceO, ...w.faceO } }, FACES[n]); })(); this.faceMat.normalMap = R[0]; this.faceMat.roughnessMap = R[1]; }
  faceTex(n) { return this.faces[n + (this.detached ? '*' : '')] ||= (() => { const [c] = cv(window.FACE || 1024); const w = this.detached && this.spec.wild || {}; drawFace(c, { ...this.spec, ...w, face: { ...this.spec.faceO, ...w.faceO } }, FACES[n]); const t = tex(c); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; return t; })(); }
  setFace(n) { const k = n + (this.detached ? '*' : ''); if (k === this.face) return; this.face = k; this.faceMat.emissiveMap = this.faceMat.map = this.faceTex(n); this.setRelief(n); }
  hairCap(line, color, grow = .006) {
    const f0 = this.headF, f = (x, y, z) => Math.max(f0(x, y, z) - grow, line(x, y, z)), m = mesh(f, [-.1, .0, -.13], [.1, .24, .12], .005), { n } = shade(f0, m.pos, .006, .01), g = new T.BufferGeometry(), uv = [];
    for (let i = 0; i < m.pos.length; i += 3) uv.push(Math.atan2(m.pos[i], m.pos[i + 2]) * 1.4 + .5, .2 - m.pos[i + 1] * .8);
    g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(m.idx);
    const q = new T.Mesh(g, this.mat({ color, roughness: .42 }, 1.3)); q.castShadow = true; this.hg.add(q); return q;
  }
  // ---- ท่าทาง + IK ----
  solve(p) {
    const { B, P, d } = this, e = (b, r) => B[b].rotation.set(r[0] * R, r[1] * R, r[2] * R), R = Math.PI / 180;
    B.hips.position.set(p.hp[0], d.hipY * (1 + p.hp[1]), p.hp[2]); e('hips', p.hr); e('spine', p.sp); e('chest', p.ch); e('neck', p.hd.map(x => x * .4)); e('head', p.hd.map(x => x * .6));
    const Qh = B.hips.quaternion, Qs = q1.copy(Qh).multiply(B.spine.quaternion), Qc = q2.copy(Qs).multiply(B.chest.quaternion), hp = B.hips.position;
    const cp = v1.copy(B.spine.position).applyQuaternion(Qh).add(hp).add(v2.copy(B.chest.position).applyQuaternion(Qs)), ar = (d.ua + d.fa) / .505;
    for (const [s, m] of [['L', 1], ['R', -1]]) {
      const sh = v3.copy(B['arm' + s].position).applyQuaternion(Qc).add(cp), t = v4.set(...p['h' + s]).multiplyScalar(ar).applyQuaternion(Qc).add(cp), po = v5.set(...p['e' + s]).applyQuaternion(Qc);
      this.ik('arm' + s, 'fore' + s, 'hand' + s, sh, t, po, Qc, d.ua, d.fa, NZ); const w = p['w' + s], ax = ua.copy(B['hand' + s].position).normalize();
      B['hand' + s].quaternion.setFromAxisAngle(FZ, m * w[0] * R).multiply(q5.setFromAxisAngle(ax, m * w[1] * R));
      const th = v3.copy(B['thigh' + s].position).applyQuaternion(Qh).add(hp), f = p['f' + s], ft = v4.set(f[0] * m * (d.hipX / .082), f[1] * d.hipY + d.ank + Math.max(0, Math.sin(Math.abs(p['p' + s]) * R)) * (p['p' + s] > 0 ? .12 * d.foot : .04), f[2] * d.hipY / .93);
      this.ik('thigh' + s, 'shin' + s, 'foot' + s, th, ft, v5.set(m * .18, p.knee || 0, 1), Qh, d.th, d.sh, FZ); q4.setFromEuler(eu.set(p['p' + s] * R, m * 9 * R, 0)); B['foot' + s].quaternion.copy(QF.invert()).multiply(q4);
    }
  }
  ik(a, b, c, O, tg, pole, Qp, l1, l2, rp) {
    const B = this.B, D = d1.copy(tg).sub(O), L = Math.min(Math.max(D.length(), .05), (l1 + l2) * .998); D.normalize(); const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const pv = d2.copy(pole).addScaledVector(D, -pole.dot(D)).normalize(), u = d3.copy(D).multiplyScalar(x).addScaledVector(pv, y).normalize(), w = d4.copy(D).multiplyScalar(L).addScaledVector(u, -l1).normalize();
    const Q1 = frame(ua.copy(B[b].position).normalize(), rp, u, pv, qa); B[a].quaternion.copy(q3.copy(Qp).invert()).multiply(Q1);
    const Q2 = frame(ua.copy(B[c].position).normalize(), rp, w, pv, qb); B[b].quaternion.copy(q3.copy(Q1).invert()).multiply(Q2); QF.copy(Q2);
  }
  wpos(b, o = V(0, 0, 0)) { return o.setFromMatrixPosition(this.B[b].matrixWorld); }
}
const q1 = new T.Quaternion(), q2 = q1.clone(), q3 = q1.clone(), q4 = q1.clone(), q5 = q1.clone(), qa = q1.clone(), qb = q1.clone(), QF = q1.clone(), eu = new T.Euler(0, 0, 0, 'YXZ'), FZ = V(0, 0, 1), NZ = V(0, 0, -1);
const v1 = V(), v2 = V(), v3 = V(), v4 = V(), v5 = V(), d1 = V(), d2 = V(), d3 = V(), d4 = V(), ua = V(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), a1 = V(), a2 = V(), a3 = V(), b1 = V(), b2 = V(), b3 = V();
function frame(rd, rp, d, p, q) { a1.copy(rd); a2.copy(rp).addScaledVector(rd, -rp.dot(rd)).normalize(); a3.crossVectors(a1, a2); b1.copy(d); b2.copy(p).addScaledVector(d, -p.dot(d)).normalize(); b3.crossVectors(b1, b2); m1.makeBasis(b1, b2, b3); m2.makeBasis(a1, a2, a3).transpose(); return q.setFromRotationMatrix(m1.multiply(m2)); }
