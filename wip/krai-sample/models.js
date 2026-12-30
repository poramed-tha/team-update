// ตัวละคร 3 มิติเต็มตัว: โมเดล + กระดูก 19 ชิ้น + โซ่ผ้า/ผม ขยับด้วยท่าจากการจับการเคลื่อนไหวคนจริง (js/moves.js)
const T = THREE, D2R = Math.PI / 180;
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1), p: new T.PlaneGeometry(1, 1, 12, 16),
};
const SIZE = { krai: 1, sud: .88, phaen: 1.02, wan: .95, aphai: 1.01, hanu: 1.06, lak: 1, sida: .95, phip: 1.06, rama: 1.03, inda: 1.05, thot: 1.22 };
const c01 = x => Math.min(1, Math.max(0, x)), ez = x => x * x * (3 - 2 * x);
/* ---------- ท่าทาง ----------
 A(เวลารวม, เวลาที่โดน, ส่วนที่ใช้ตี, { c คลิป, w อาวุธชี้ตามแขนแค่ไหนตอนง้าง→ตอนโดน (0 = ตั้งตามนิ้วโป้ง, 1 = พุ่งตรงตามแขน), s ตัวคูณความเร็วคลิปสูงสุด }) */
const A = (d, at, lim, o = {}) => ({ d, at, lim, w: [.25, .75], ...o });
const ANIMS = {
  jab: A(.3, .11, 'eF'), cross: A(.34, .15, 'eN', { w: [.2, .5] }), elbow: A(.36, .16, 'eF'), knee: A(.36, .16, 'kN'), kick: A(.4, .17, 'kN'), swipe: A(.34, .15, 'eN', { w: [.45, .8] }), slashB: A(.34, .15, 'eN', { w: [.45, .8] }),
  thrust: A(.44, .2, 'eN', { w: [.9, 1] }), spinslash: A(.5, .25, 'eN', { w: [.6, .85] }), spinkick: A(.5, .26, 'kN'), uppercut: A(.46, .19, 'eN', { w: [.4, .7] }), slam: A(.54, .26, 'eN', { w: [.5, .75] }), lunge: A(.36, .12, 'kN'), shoot: A(.5, .26, 'eN'), sweep: A(.42, .17, 'kN'),
  dive: A(.5, .18, 'kN'), axe: A(.5, .24, 'kN'), risecut: A(.5, .22, 'eN', { w: [.6, .8] }), leapslam: A(.72, .4, 'eN', { w: [.5, .75] }), palm: A(.5, .24, 'eF'), heaven: A(.7, .34, 'eN', { w: [.3, .9] }), command: A(.6, .28, 'eN', { w: [.3, .95] }), hurl: A(.62, .32, 'eN', { w: [.4, .8] }),
  twirl: A(.64, .34, 'eN', { w: [.6, .85] }), flip: A(.66, .36, 'kN'), skyshot: A(.56, .3, 'eF', { c: 'shoot', sky: 1 }), kneelshot: A(.52, .28, 'eF', { c: 'shoot', kneel: 1 }), roar: A(.8, .34, 'eN'), stab: A(.3, .12, 'eN', { w: [.9, 1] }), beckon: A(1.1, .5, 'eF'),
};
for (const n in ANIMS) ANIMS[n].n = n;
const POSES = {}; for (const n of ['idle', 'stand', 'block', 'dashF', 'dashB', 'jump', 'hit', 'hit2', 'hit3', 'fall', 'air', 'down', 'getup', 'stun', 'cast', 'power', 'win', 'raise', 'flute', 'draw', 'walk', 'spinjump']) POSES[n] = { f: n };
for (const n in ANIMS) POSES[n + '.0'] = { f: n + '.0', n, q: .45, an: 0 };
// q: 0 เริ่มง้าง → 1 จังหวะโดน → 2 จบท่า
function sampleAnim(an, u) { const t = u * an.d, q = t < an.at ? t / an.at : 1 + (t - an.at) / (an.d - an.at); return { f: an.n, n: an.n, an: 1, q, hit: q > .75 && q < 1.5 }; }
// ---------- โครงกระดูก ----------
const JN = MOCAP.b, JI = {}; JN.forEach((j, i) => { JI[j] = i; }); const NJ = 19, PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17];
const b64 = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const qmul = (o, i, a, j, b, k) => { const x = a[j], y = a[j + 1], z = a[j + 2], w = a[j + 3], X = b[k], Y = b[k + 1], Z = b[k + 2], W = b[k + 3]; o[i] = w * X + x * W + y * Z - z * Y; o[i + 1] = w * Y - x * Z + y * W + z * X; o[i + 2] = w * Z + x * Y - y * X + z * W; o[i + 3] = w * W - x * X - y * Y - z * Z; };
const qimul = (o, i, a, j, b, k) => { const x = -a[j], y = -a[j + 1], z = -a[j + 2], w = a[j + 3], X = b[k], Y = b[k + 1], Z = b[k + 2], W = b[k + 3]; o[i] = w * X + x * W + y * Z - z * Y; o[i + 1] = w * Y - x * Z + y * W + z * X; o[i + 2] = w * Z + x * Y - y * X + z * W; o[i + 3] = w * W - x * X - y * Y - z * Z; }; // a⁻¹·b
const qlerp = (o, i, a, j, b, k, t) => { const s = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -t : t, r = 1 - t; let l = 0; for (let n = 0; n < 4; n++) { const v = o[i + n] = a[j + n] * r + b[k + n] * s; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let n = 0; n < 4; n++) o[i + n] *= l; };
const CLIP = {}; { // แปลงเป็นมุมเทียบกระดูกแม่
  const q = new Int16Array(b64(MOCAP.q)), r = new Int16Array(b64(MOCAP.r)), n = q.length / 4, g = new Float32Array(q.length), L = new Float32Array(q.length); for (let i = 0; i < q.length; i++) g[i] = q[i] / 32767;
  for (let i = 0; i < n; i++) { const b = i % NJ, p = PAR[b]; if (p < 0) for (let k = 0; k < 4; k++) L[i * 4 + k] = g[i * 4 + k]; else qimul(L, i * 4, g, (i - b + p) * 4, g, i * 4); }
  let o = 0; for (const [nm, N, h, loop] of MOCAP.c) { CLIP[nm] = { n: nm, N, h, loop, q: L.subarray(o * NJ * 4, (o + N) * NJ * 4), r: Float32Array.from(r.subarray(o * 4, (o + N) * 4), v => v / 8000) }; o += N; } MOCAP.q = MOCAP.r = '';
  { const d = CLIP.down, y = [0, 1, 0, 0], t = [0, 0, 0, 0]; for (let i = 0; i < d.N; i++) { qmul(t, 0, y, 0, d.q, i * NJ * 4); for (let k = 0; k < 4; k++) d.q[i * NJ * 4 + k] = t[k]; } } // นอนหงายหันทางเดียวกับตอนล้ม
}
// ท่ายืน/เดิน/ฉลองประจำตัว
const STYLE = {
  krai: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' }, sud: { idle: 'idle_guard', stand: 'stand', win: 'win' }, phaen: { idle: 'idle_ready', stand: 'stand', win: 'win' }, wan: { idle: 'idle_lady', stand: 'stand_lady', win: 'win_lady', walk: 'walk_lady' },
  aphai: { idle: 'idle_guard', stand: 'stand', win: 'win' }, hanu: { idle: 'idle_ready', stand: 'idle_ready', win: 'win' }, lak: { idle: 'idle_guard', stand: 'stand', win: 'win' }, sida: { idle: 'idle_lady', stand: 'stand_lady', win: 'win_lady', walk: 'walk_lady' },
  phip: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_genie', walk: 'walk_strong' }, rama: { idle: 'idle_guard', stand: 'stand_strong', win: 'win' }, inda: { idle: 'idle_guard', stand: 'stand_strong', win: 'win_strong' }, thot: { idle: 'idle_ready', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' },
};
// ท่า → [คลิป, ความเร็ว, เวลาผสมท่า(วิ), เล่นครั้งเดียว?]
const PCLIP = { block: ['block', 1, .09], dashF: ['run', 1.15, .1], dashB: ['back', 1.7, .1], walk: ['walk', 1, .2], jump: ['jump', 1, .1, 1], spinjump: ['spinjump', 1.25, .08, 1], fall: ['fall', 2.1, .09, 1], air: ['ko', 1.35, .1, 1], down: ['down', 1, .14], getup: ['getup', 5.5, .16, 1], stun: ['stun', 1, .2], cast: ['cast', 1, .1], power: ['power', 1, .14], raise: ['raise', 1, .12], flute: ['flute', 1, .16], draw: ['draw', 1, .14], hit: ['*', 1, .05], hit2: ['*', 1, .05], hit3: ['*', 1, .05] };
// แรงสะบัดเมื่อโดนตี: [ลำตัวก้มเงย, บิด, หัวก้มเงย, หัวหัน]
const KICKB = { hit: [-6.5, 4.5, -9, 7], hit2: [7.5, -3, 5, -3], hit3: [-5, -6, -8, -9] };
const HD = {}, _v = new T.Vector3(), _w = new T.Vector3(), _u = new T.Vector3(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _m = new T.Matrix4(), X1 = new T.Vector3(1, 0, 0), ONE = new T.Vector3(1, 1, 1);
// ทิศกระดูกในโครงต้นแบบ (ยืนกางแขน)
const SRC = { cN: [-.197, .043, -.018], aN: [-1, 0, 0], eN: [-1, 0, 0], hN: [-1, 0, 0], lN: [-.146, -.402, 0], kN: [-.139, -.383, 0], fN: [-.013, -.036, .12] }; for (const k in SRC) SRC[k[0] + 'F'] = [-SRC[k][0], SRC[k][1], SRC[k][2]];
// มือ 5 นิ้ว: ถอดข้อมูลครั้งเดียว ใช้ร่วมทุกตัว
let HB = null; const handB = () => HB || (HB = (() => { const H = HANDS, i16 = k => new Int16Array(b64(H[k])), i8 = k => new Int8Array(b64(H[k])), u8 = k => new Uint8Array(b64(H[k])); return { n: H.n, g: i16('g'), o: i16('o'), ng: i8('ng'), no: i8('no'), c: u8('c'), p: u8('p'), a: u8('a'), f: new Uint16Array(b64(H.f)) }; })());
const CUFF = [[.012, .5], [.010, .86], [.006, 1.02], [.001, 1.09], [-.004, 1.06], [-.008, 1.11], [-.014, 1.13], [-.020, 1.11], [-.024, 1.05], [-.029, 1.08], [-.034, 1.03], [-.037, .9]], CN = 28;
function addHands(d, x, A, R, al) {
  const CF = x.nc ? [] : CUFF, H = handB(), sd = Object.keys(x.h), nb = A.P.length / 3, ne = CF.length * (CN + 1), per = H.n + ne, n = nb + per * sd.length, P = new Float32Array(n * 3), N = new Int8Array(n * 3), U = new Uint16Array(n * 2), SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4), O = new Float32Array(n * 4), D = new Int8Array(n * 4), C = new Uint8Array(n * 4), IX = [];
  P.set(A.P); N.set(A.N); U.set(A.U); SI.set(A.SI); SW.set(A.SW); let v = nb; const q = new T.Quaternion(), a = new T.Vector3(), b = new T.Vector3();
  for (const k of sd) {
    const h = x.h[k], far = k === 'F', hb = far ? 12 : 8, m = far ? 1 : -1, s = h.s, r = R[hb]; q.set(al[hb * 4], al[hb * 4 + 1], al[hb * 4 + 2], al[hb * 4 + 3]).invert(); const v0 = v, K = .25 / 32767 * s;
    for (let i = 0; i < H.n; i++, v++) {
      const st = H.a[i] / 255, oy = h.o[0] * st, oz = h.o[1] * st; a.set(H.g[i * 3] * K * m, H.g[i * 3 + 1] * K + oy, H.g[i * 3 + 2] * K + oz).applyQuaternion(q); b.set(H.o[i * 3] * K * m, H.o[i * 3 + 1] * K + oy, H.o[i * 3 + 2] * K + oz).applyQuaternion(q);
      P[v * 3] = a.x + r.x; P[v * 3 + 1] = a.y + r.y; P[v * 3 + 2] = a.z + r.z; O[v * 4] = b.x - a.x; O[v * 4 + 1] = b.y - a.y; O[v * 4 + 2] = b.z - a.z; O[v * 4 + 3] = far ? 2 : 1;
      a.set(H.ng[i * 3] * m, H.ng[i * 3 + 1], H.ng[i * 3 + 2]).applyQuaternion(q); b.set(H.no[i * 3] * m, H.no[i * 3 + 1], H.no[i * 3 + 2]).applyQuaternion(q); N[v * 3] = a.x; N[v * 3 + 1] = a.y; N[v * 3 + 2] = a.z; D[v * 4] = (b.x - a.x) / 2; D[v * 4 + 1] = (b.y - a.y) / 2; D[v * 4 + 2] = (b.z - a.z) / 2; D[v * 4 + 3] = H.c[i * 4 + 3] >> 1;
      C[v * 4] = H.c[i * 4]; C[v * 4 + 1] = H.c[i * 4 + 1]; C[v * 4 + 2] = H.c[i * 4 + 2]; C[v * 4 + 3] = H.p[i]; U[v * 2] = 26000 + H.o[i * 3] * .8; U[v * 2 + 1] = 32000 + H.o[i * 3 + 2] * .8;
      SI[v * 4] = hb; SI[v * 4 + 1] = hb - 1; const w = H.a[i]; SW[v * 4] = 255 - w; SW[v * 4 + 1] = w;
    }
    for (let i = 0; i < H.f.length; i += 3) far ? IX.push(v0 + H.f[i], v0 + H.f[i + 1], v0 + H.f[i + 2]) : IX.push(v0 + H.f[i], v0 + H.f[i + 2], v0 + H.f[i + 1]);
    const c0 = v; CF.forEach(([cx, f], i) => { const p0 = CF[Math.max(0, i - 1)], p1 = CF[Math.min(CF.length - 1, i + 1)], dx = p1[0] - p0[0], dr = (p1[1] - p0[1]) * .03, l = Math.hypot(dx, dr) || 1; for (let j = 0; j <= CN; j++, v++) {
      const t = j / CN * 6.28319, cy = Math.cos(t), sz = Math.sin(t), g = f; a.set(cx * m, cy * h.r[0] * g + h.o[0], sz * h.r[1] * g + h.o[1]).applyQuaternion(q); P[v * 3] = a.x + r.x; P[v * 3 + 1] = a.y + r.y; P[v * 3 + 2] = a.z + r.z; a.set(dr / l * m, -dx / l * cy, -dx / l * sz).applyQuaternion(q); N[v * 3] = a.x * 126; N[v * 3 + 1] = a.y * 126; N[v * 3 + 2] = a.z * 126;
      O[v * 4 + 3] = 3; C[v * 4] = i < 2 ? 110 : i === 4 || i === 8 ? 150 : 255; C[v * 4 + 1] = j / CN * 255; C[v * 4 + 2] = i / (CF.length - 1) * 255; U[v * 2] = 20000 + j * 600; U[v * 2 + 1] = 20000 + i * 500; SI[v * 4] = hb - 1; SI[v * 4 + 1] = hb; SW[v * 4] = i < 3 ? 150 : 255; SW[v * 4 + 1] = i < 3 ? 105 : 0;
      if (i < CF.length - 1 && j < CN) { const e = c0 + i * (CN + 1) + j; IX.push(e, e + 1, e + CN + 1, e + 1, e + CN + 2, e + CN + 1); } } });
  }
  const I = n < 65536 ? new Uint16Array(A.I.length + IX.length) : new Uint32Array(A.I.length + IX.length); I.set(A.I); I.set(IX, A.I.length); return { P, N, U, SI, SW, I, O, D, C };
}
// เท้าเปล่า 5 นิ้ว + กำไลข้อเท้า
let FB = null; const ANK = [[.022, .9], [.017, 1.07], [.011, 1.1], [.005, 1.04], [0, 1.09], [-.005, 1.04], [-.011, 1.1], [-.017, 1.07], [-.022, .9]];
function addFeet(x, A) {
  const F = FB || (FB = { n: FEET.n, r: FEET.r, o: FEET.o, g: new Int16Array(b64(FEET.g)), ng: new Int8Array(b64(FEET.ng)), c: new Uint8Array(b64(FEET.c)), f: new Uint16Array(b64(FEET.f)) }), sd = Object.keys(x.f), nb = A.P.length / 3, n = nb + (F.n + ANK.length * (CN + 1)) * sd.length, gr = (a, k, C) => { const b = new C(n * k); b.set(a); return b; };
  const P = gr(A.P, 3, Float32Array), N = gr(A.N, 3, Int8Array), U = gr(A.U, 2, Uint16Array), SI = gr(A.SI, 4, Uint8Array), SW = gr(A.SW, 4, Uint8Array), O = gr(A.O, 4, Float32Array), D = gr(A.D, 4, Int8Array), C = gr(A.C, 4, Uint8Array), IX = []; let v = nb;
  for (const k of sd) {
    const h = x.f[k], far = k === 'F', m = far ? 1 : -1, fb = far ? 18 : 15, L = h.l, K = L / 32767, c = Math.cos(h.a), s = Math.sin(h.a), v0 = v, y1 = .44 * L;
    for (let i = 0; i < F.n; i++, v++) {
      let a = F.g[i * 3] * K, y = F.g[i * 3 + 1] * K, z = F.g[i * 3 + 2] * K; const t = Math.min(1, Math.max(0, (y / L - .2) / .22)), e = t * t * (3 - 2 * t), kx = 1 + (h.r[0] * .97 / (F.r[0] * L) - 1) * e, kz = 1 + (h.r[1] * .97 / (F.r[1] * L) - 1) * e; a = (a - F.o[0] * L * e) * kx * m; z = (z - F.o[1] * L * e) * kz;
      P[v * 3] = h.c[0] + a * c + z * s; P[v * 3 + 1] = y; P[v * 3 + 2] = h.c[1] - a * s + z * c; const nx = F.ng[i * 3] * m, nz = F.ng[i * 3 + 2]; N[v * 3] = nx * c + nz * s; N[v * 3 + 1] = F.ng[i * 3 + 1]; N[v * 3 + 2] = -nx * s + nz * c;
      O[v * 4 + 3] = far ? 2 : 1; for (let j = 0; j < 4; j++) C[v * 4 + j] = F.c[i * 4 + j]; D[v * 4 + 3] = F.c[i * 4] >> 1; U[v * 2] = 26000 + F.g[i * 3] * .5; U[v * 2 + 1] = 32000 + F.g[i * 3 + 2] * .5; const w = Math.round(Math.min(1, Math.max(0, (y / L - .24) / .2)) * 255); SI[v * 4] = fb; SI[v * 4 + 1] = fb - 1; SW[v * 4] = 255 - w; SW[v * 4 + 1] = w;
    }
    for (let i = 0; i < F.f.length; i += 3) far ? IX.push(v0 + F.f[i], v0 + F.f[i + 1], v0 + F.f[i + 2]) : IX.push(v0 + F.f[i], v0 + F.f[i + 2], v0 + F.f[i + 1]);
    const c0 = v; ANK.forEach(([dy, f], i) => { const p0 = ANK[Math.max(0, i - 1)], p1 = ANK[Math.min(ANK.length - 1, i + 1)], dh = p1[0] - p0[0], dr = (p1[1] - p0[1]) * .06, l = Math.hypot(dh, dr) || 1; for (let j = 0; j <= CN; j++, v++) {
      const t = j / CN * 6.28319, cx = Math.cos(t), sz = Math.sin(t); P[v * 3] = h.c[0] + cx * (h.r[0] * f); P[v * 3 + 1] = y1 + dy; P[v * 3 + 2] = h.c[1] + sz * (h.r[1] * f); N[v * 3] = -dh / l * cx * 126; N[v * 3 + 1] = dr / l * 126; N[v * 3 + 2] = -dh / l * sz * 126;
      O[v * 4 + 3] = 3; C[v * 4] = i === 3 || i === 5 ? 130 : 240; C[v * 4 + 2] = 255; U[v * 2] = 20000 + j * 600; U[v * 2 + 1] = 20000 + i * 500; SI[v * 4] = fb - 1; SW[v * 4] = 255; if (i < ANK.length - 1 && j < CN) { const e = c0 + i * (CN + 1) + j; IX.push(e, e + 1, e + CN + 1, e + 1, e + CN + 2, e + CN + 1); } } });
  }
  const I = n < 65536 ? new Uint16Array(A.I.length + IX.length) : new Uint32Array(A.I.length + IX.length); I.set(A.I); I.set(IX, A.I.length); return { P, N, U, SI, SW, I, O, D, C };
}
function hero3(id, d, geo, tex, x, xs) {
  const [p, n, u, si, sw, ix] = geo.split('|'), g = new T.BufferGeometry(), P = new Int16Array(b64(p)), k = d.m / 32767, V = new Float32Array(P.length); for (let i = 0; i < P.length; i++) V[i] = P[i] * k;
  const im = new Image(), t = new T.Texture(im); t.anisotropy = 8; t.flipY = false; const ready = new Promise(r => { im.onload = () => { t.needsUpdate = true; r(); }; im.onerror = r; }); im.src = tex;
  // ภาพเสริม (รอยนูน+เงาซอก, หน้ากากวัสดุ, ใบหน้าละเอียด) โหลดเมื่อเรียกใช้จริง
  const xt = xs ? xs.map((_, i) => { const q = new T.Texture(new Image()); q.flipY = false; q.anisotropy = i ? 4 : 8; return q; }) : [], uX = { value: 0 }; let xr = null; const load = () => xr || (xr = xs ? Promise.all(xs.map((u, i) => new Promise(r => { const im = xt[i].image; im.onload = () => { xt[i].needsUpdate = true; r(); }; im.onerror = r; im.src = u; }))).then(() => { uX.value = 1; }) : Promise.resolve());
  const R = JN.map(j => new T.Vector3(...d.j[j])), tN = new T.Vector3(...d.j.tN), tF = new T.Vector3(...d.j.tF), at = j => R[JI[j]], child = { cN: 'aN', aN: 'eN', eN: 'hN', lN: 'kN', kN: 'fN', cF: 'aF', aF: 'eF', eF: 'hF', lF: 'kF', kF: 'fF' };
  // หมุนจากท่าพักของโมเดลไปท่าพักของโครงต้นแบบ
  const al = new Float32Array(NJ * 4); JN.forEach((j, i) => { const q = new T.Quaternion(); if (SRC[j]) { const a = j[0] === 'h' ? at(j).clone().sub(at('e' + j[1])) : j[0] === 'f' ? (j === 'fN' ? tN : tF).clone().sub(at(j)) : at(child[j]).clone().sub(at(j)); q.setFromUnitVectors(a.normalize(), new T.Vector3(...SRC[j]).normalize()); } q.toArray(al, i * 4); });
  const inv = [], ch = []; for (const r of R) inv.push(new T.Matrix4().makeTranslation(-r.x, -r.y, -r.z)); for (const [par, pts, , side, hw] of d.c) { const q = pts.map(a => new T.Vector3(...a)); ch.push({ par, side, hw, p: q, o: inv.length, l: q.slice(1).map((v, i) => v.distanceTo(q[i])) }); for (let i = 0; i < q.length - 1; i++) inv.push(new T.Matrix4().makeTranslation(-q[i].x, -q[i].y, -q[i].z)); }
  const A = { P: V, N: new Int8Array(b64(n)), U: new Uint16Array(b64(u)), SI: new Uint8Array(b64(si)), SW: new Uint8Array(b64(sw)), I: d.n < 65536 ? new Uint16Array(b64(ix)) : new Uint32Array(b64(ix)) }, H0 = x ? addHands(d, x, A, R, al) : A, B = x && x.f ? addFeet(x, H0) : H0;
  g.setAttribute('position', new T.BufferAttribute(B.P, 3)); g.setAttribute('normal', new T.BufferAttribute(B.N, 3, true)); g.setAttribute('uv', new T.BufferAttribute(B.U, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(B.SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(B.SW, 4, true)); g.setIndex(new T.BufferAttribute(B.I, 1)); if (x) { g.setAttribute('aHo', new T.BufferAttribute(B.O, 4)); g.setAttribute('aHn', new T.BufferAttribute(B.D, 4, true)); g.setAttribute('aHc', new T.BufferAttribute(B.C, 4, true)); }
  const L = (at('lN').distanceTo(at('kN')) + at('kN').distanceTo(at('fN')) + at('lF').distanceTo(at('kF')) + at('kF').distanceTo(at('fF'))) / 2; // ความยาวขา
  HD[id] = { tex: [t, ...xt], ready, load, uX, x, bn: d.n, tall: d.h, g, R, tN, tF, al, inv, ch, L, dress: id === 'sida' || id === 'wan', fc: x && x.e ? { ...d.fc, e: x.e, s: x.s } : d.fc };
}
// ผิว: ลายนูนจากภาพ, ทองเงาวาว, แสงขอบตัว, ร่างเงา, ชุดสี 2
const v4 = a => new T.Vector4(...a), v3 = a => new T.Vector3(...a);
function faceU(D, o) { const f = D.fc || { e: [[9, 9, 1, 1], [9, 9, 1, 1]], m: [9, 9, 1, 1], s: [1, 1, 1], l: [1, 1, 1], c: 8, z: 9 }; return { uBk: { value: 0 }, uMo: { value: 0 }, uE1: { value: v4(f.e[0]) }, uE2: { value: v4(f.e[1]) }, uMm: { value: v4(f.m) }, uSk: { value: v3(f.s) }, uLp: { value: v3(f.l) }, uFz: { value: new T.Vector3(f.z, f.c, o.open ? 0 : 1) }, uCs: { value: v4([D.R[2].x, D.R[2].y, D.R[2].z, 0]) }, uDt: { value: 0 }, uWd: { value: Array.from({ length: 6 }, () => new T.Vector4()) } }; }
const FACE_V = 'uniform vec4 uMm,uCs;uniform vec3 uFz;uniform float uMo;varying vec3 vR;\n', FACE_VB = `#include <begin_vertex>
vR=position;{float h=(uMm.y-position.y)/max(.001,uMm.y-uFz.y),w=smoothstep(0.,.7,h)*(1.-smoothstep(1.05,1.6,h))*smoothstep(uFz.x,uFz.x+.05,position.z)*(1.-smoothstep(2.,3.4,abs(position.x-uMm.x)/uMm.z));transformed.y-=uMo*uMm.z*.55*w;vec3 b=position-uCs.xyz;transformed+=normal*uCs.w*exp(-dot(b,b)*26.);}`;
const FACE_F = `uniform float uBk,uMo,uDt,uX;uniform vec3 uFr;uniform sampler2D tF;uniform vec4 uE1,uE2,uMm,uWd[6];uniform vec3 uSk,uLp,uFz;varying vec3 vR;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(hs(i),hs(i+e.yxx),f.x),mix(hs(i+e.xyx),hs(i+e.yyx),f.x),f.y),mix(mix(hs(i+e.xxy),hs(i+e.yxy),f.x),mix(hs(i+e.xyy),hs(i+e.yyy),f.x),f.y),f.z);}
vec3 lid(vec3 c,vec4 e){vec2 q=(vR.xy-e.xy)/e.zw;float r=dot(q,q);if(r>1.7)return c;float y=mix(1.3-.35*q.x*q.x,-.5+.4*q.x*q.x,uBk),k=max(smoothstep(y-.1,y+.1,q.y),smoothstep(.8,1.,uBk))*(1.-smoothstep(1.1,1.65,r));vec3 sk=uSk*(.86+.09*q.y);if(uX>.5){vec2 a=vec2((vR.x-uFr.x)/uFr.z+.5,.5-(e.y+e.w*1.75-uFr.y)/uFr.z),b=vec2(a.x,.5-(e.y-e.w*1.9-uFr.y)/uFr.z);sk=mix(texture2D(tF,b,3.5).rgb,texture2D(tF,a,3.5).rgb,smoothstep(-1.1,.9,q.y));sk*=.97-.1*smoothstep(.2,.9,q.y)*(1.-smoothstep(.9,1.3,q.y));}c=mix(c,sk,k);float a=(q.y-y)/.13;return mix(c,vec3(.07,.035,.03),exp(-a*a)*min(1.,uBk*3.)*(1.-smoothstep(.95,1.3,r)));}
vec3 face(vec3 c){if(vR.z>uFz.x&&vR.y>uFz.y-.05){if(uBk>.02){c=lid(c,uE1);c=lid(c,uE2);}
if(uMo>.03&&uFz.z>.5){vec2 q=(vR.xy-uMm.xy+vec2(0.,uMo*uMm.z*.22))/vec2(uMm.z*(.93-.14*uMo),uMm.z*(.08+.5*uMo));float r=length(q);if(r<1.5){vec3 m=mix(vec3(.17,.03,.04),vec3(.68,.25,.25),smoothstep(-.3,-.6,q.y));{float tx=abs(fract(q.x*4.)-.5)*2.;vec3 tc=vec3(.80,.72,.63)*(1.-.55*q.x*q.x)*mix(.72,1.,smoothstep(0.,.22,tx))*(1.-.45*smoothstep(.68,1.,q.y));m=mix(m,tc,smoothstep(.40,.50,q.y+.12*q.x*q.x));}c=mix(c,uLp,(1.-smoothstep(1.05,1.42,r))*.7*smoothstep(.15,-.35,q.y));c=mix(c,m,(1.-smoothstep(.88,1.,r))*smoothstep(.03,.12,uMo));}}}return c;}
vec3 hurt(vec3 c){float n=vn(vR*38.);for(int i=0;i<6;i++){vec4 W=uWd[i];if(W.w>0.){vec3 d=vR-W.xyz;float l=length(d);if(l<.13){float a=float(i)*2.1+.6;c=mix(c,c*vec3(.74,.4,.44),(1.-smoothstep(.2,1.,l/.085+n*.6-.3))*W.w*.7);vec2 r=vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));float s=abs(fract(r.x*34.+.5)-.5)/34.+abs(r.y)*.035+(n-.5)*.0016;c=mix(c,vec3(.45,.03,.04),(1.-smoothstep(.0011,.003,s))*step(abs(r.x),.044)*(1.-smoothstep(.045,.065,abs(r.y)))*min(1.,W.w*1.1));}}}
return mix(c,c*vec3(.6,.52,.44),uDt*smoothstep(.5,.82,vn(vR*8.)*.8+n*.25));}
`;
// ลายละเอียดผิว (รูขุมขน) + เส้นด้าย เป็นพื้นผิวต่อเนื่อง
let DTX = null; const detail = () => DTX || (DTX = (() => {
  const N = 256, h = new Float32Array(N * N), w = new Float32Array(N * N), d = new Uint8Array(N * N * 4); let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647, G = 44, P = []; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) P.push([x + .15 + rn() * .7, y + .15 + rn() * .7, .6 + rn() * .7]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const gx = x / N * G, gy = y / N * G, ix = gx | 0, iy = gy | 0; let a = 9, b = 9, k = 1; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = (ix + i + G) % G, cy = (iy + j + G) % G, p = P[cy * G + cx], e = Math.hypot(gx - (p[0] - cx + ix + i), gy - (p[1] - cy + iy + j)); if (e < a) { b = a; a = e; k = p[2]; } else if (e < b) b = e; } h[y * N + x] = Math.min(1, (b - a) * 1.6) * .7 - Math.exp(-a * a * 22) * .9 * k;
    const tx = x / N * 40, ty = y / N * 40, o = ((tx | 0) + (ty | 0)) & 1, u = tx % 1 - .5, v = ty % 1 - .5; w[y * N + x] = o ? Math.sqrt(Math.max(0, 1 - 3.4 * u * u)) * (1 - 1.2 * v * v) : Math.sqrt(Math.max(0, 1 - 3.4 * v * v)) * (1 - 1.2 * u * u) * .92; }
  const at = (a, x, y) => a[((y + N) % N) * N + (x + N) % N]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; [h, w].forEach((a, k) => { d[i + k * 2] = 128 + 110 * Math.max(-1, Math.min(1, at(a, x - 1, y) - at(a, x + 1, y))); d[i + k * 2 + 1] = 128 + 110 * Math.max(-1, Math.min(1, at(a, x, y - 1) - at(a, x, y + 1))); }); }
  const t = new T.DataTexture(d, N, N, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; })());
const HAND_V = 'attribute vec4 aHo,aHn,aHc;uniform vec2 uHo;varying vec4 vHc;varying vec2 vHf;varying float vNz;\n';
function heroMat(D, o = {}) {
  const X = D.x || {}, hc = k => new T.Vector3(...((X.h && X.h[k] || {}).c || [.6, .45, .35])), fr = X.fr || [99, 99, 1];
  const u = { uF: { value: 0 }, uR: { value: new T.Color(o.shadow ? '#a03bff' : o.rim || '#ffffff') }, uK: { value: o.shadow ? 1.5 : .2 }, uSh: { value: o.shadow ? 1 : 0 }, uH: { value: o.alt ? 1 : 0 }, uGl: { value: o.glow || new T.Color(0, 0, 0) }, uAm: { value: o.amb || new T.Color('#fff') }, uX: D.uX, tN: { value: D.tex[1] || null }, tM: { value: D.tex[2] || null }, tF: { value: D.tex[3] || null }, tG: { value: D.tex[4] || null }, tD: { value: detail() }, uFr: { value: new T.Vector3(...fr) }, uHN: { value: hc('N') }, uHF: { value: hc('F') }, uHo: { value: new T.Vector2() }, ...faceU(D, o) }, m = new T.MeshPhongMaterial({ map: D.tex[0], skinning: true, shininess: 38, specular: '#fff0cc', side: T.DoubleSide }); m.extensions = { derivatives: true }; m.userData.u = u; if (D.load) D.load();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = FACE_V + HAND_V + s.vertexShader.replace('#include <begin_vertex>', FACE_VB + `
vNz=normal.z;vHf=vec2(aHo.w,0.);vHc=aHc;if(aHo.w>.5&&aHo.w<2.5){float k=aHo.w<1.5?uHo.x:uHo.y;transformed+=aHo.xyz*k;vHc.x=mix(aHc.x,aHn.w*2.,k);}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if(aHo.w>.5&&aHo.w<2.5)objectNormal=normalize(objectNormal+aHn.xyz*2.*(aHo.w<1.5?uHo.x:uHo.y));`);
    s.fragmentShader = `uniform float uF,uK,uSh,uH;uniform vec3 uR,uGl,uAm,uHN,uHF;uniform sampler2D tN,tM,tG,tD;varying vec4 vHc;varying vec2 vHf;varying float vNz;float gGold,gSkin,gHair,gCloth,gAO,gFc,gEye,gLip,gHand,gNail;vec2 gDt;
` + FACE_F + s.fragmentShader
      .replace('#include <lights_phong_pars_fragment>', `#include <lights_phong_pars_fragment>
// ผิว: แสงซึมใต้ผิว + เงามัน 2 ชั้น / ผม: ประกายตามแนวเส้น / ผ้า: ขอบนวล / ทอง: เงาคม
void heroDirect(const in IncidentLight L,const in GeometricContext g,const in BlinnPhongMaterial m,inout ReflectedLight r){
float nl=dot(g.normal,L.direction),s=saturate(nl);vec3 w=vec3(.34,.13,.07),d=clamp((nl+w)/(1.+w),0.,1.);vec3 df=mix(vec3(s),d*d*vec3(1.)+d*(1.-d)*vec3(.62,.5,.46),gSkin);df=mix(df,vec3(clamp((nl+.25)/1.25,0.,1.)),gCloth*.55);
vec3 I=L.color*df;
#ifndef PHYSICALLY_CORRECT_LIGHTS
I*=PI;
#endif
r.directDiffuse+=I*BRDF_Diffuse_Lambert(m.diffuseColor);
vec3 H=normalize(L.direction+g.viewDir);float nh=saturate(dot(g.normal,H)),nv=saturate(dot(g.normal,g.viewDir)),vh=saturate(dot(g.viewDir,H)),fr=.04+.96*pow(1.-vh,5.);
vec3 T0=normalize(cross(g.normal,cross(vec3(0.,1.,0.),g.normal)+1e-4)+g.normal*(gDt.x*.35));float th=dot(T0,H),hs1=pow(sqrt(max(0.,1.-th*th)),70.),hs2=pow(sqrt(max(0.,1.-pow(th+.12,2.))),26.);
vec3 sp=vec3(1.,.93,.86)*gSkin*(pow(nh,12.)*.05+smoothstep(.93,.985,nh)*.085)*(1.+fr*5.)*(1.+gLip*2.2+gNail*3.);
sp+=gEye*vec3(1.)*(pow(nh,900.)*1.6+pow(nh,60.)*.015);
sp+=gHair*(hs1*vec3(.34,.31,.29)+hs2*(m.diffuseColor*1.4+.05))*step(0.,nl);
sp+=gGold*(m.diffuseColor*1.2+vec3(.2,.17,.1))*(pow(nh,30.)*.4+pow(nh,150.)*1.2);
sp+=gCloth*(m.diffuseColor*.9+.05)*(pow(1.-nv,3.)*.5+pow(nh,12.)*.16);
r.directSpecular+=sp*L.color*s*gAO;}
#undef RE_Direct
#define RE_Direct heroDirect`)
      .replace('#include <map_fragment>', `vec4 mc=texture2D(map,vUv,-.4);vec3 c=mc.rgb;gHand=step(.5,vHf.x);if(gHand<.5&&mc.a<.4)discard;float cuf=step(2.5,vHf.x),X=uX*(1.-gHand);gEye=gLip=gNail=gFc=0.;gDt=vec2(0.);
vec4 fx=vec4(0.);if(gHand<.5){vec2 fq=vec2((vR.x-uFr.x)/uFr.z+.5,.5-(vR.y-uFr.y)/uFr.z);if(X>.5&&vNz>-.05&&fq.x>0.&&fq.x<1.&&fq.y>0.&&fq.y<1.&&vR.z>uFz.x){float k=texture2D(tG,fq).r*smoothstep(-.05,.25,vNz);c=mix(c,texture2D(tF,fq,-.5).rgb,k);fx.x=k;gFc=k;}c=face(c);if(uDt>0.)c=hurt(c);
if(fx.x>.3){vec2 q1=(vR.xy-uE1.xy)/uE1.zw,q2=(vR.xy-uE2.xy)/uE2.zw,q3=(vR.xy-uMm.xy)/vec2(uMm.z,max(uMm.w,uMm.z*.28));vec2 qe=dot(q1,q1)<dot(q2,q2)?q1:q2;gEye=(1.-smoothstep(.35,.6,dot(qe,qe)))*smoothstep(-.55,-.15,qe.y)*(1.-smoothstep(.2,.5,uBk));gLip=(1.-smoothstep(.6,1.,dot(q3,q3)))*uFz.z;}}
{float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,sa=d/(mx+.001),h=(c.g-c.b)/(d+.001),w=step(c.g,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.59,.11)),au=w*smoothstep(.5,.68,sa)*smoothstep(.4,.55,h)*smoothstep(.3,.55,mx);{vec3 cb=texture2D(map,vUv,2.).rgb;float bx=max(cb.r,max(cb.g,cb.b)),bn=min(cb.r,min(cb.g,cb.b)),bh=(cb.g-cb.b)/(bx-bn+.001);au*=smoothstep(.42,.6,(bx-bn)/(bx+.001))*smoothstep(.34,.5,bh);}
vec3 mk=texture2D(tM,vUv).rgb;gGold=mix(au,mk.g*max(au,.75),X);gSkin=mk.r*X;gHair=mk.b*X;if(fx.x>.5){gSkin=max(gSkin,.0);}gAO=mix(1.,texture2D(tN,vUv).b,X*(1.-.6*gFc));
if(gHand>.5){gGold=cuf;gSkin=1.-cuf;gHair=0.;gAO=vHc.x;if(cuf<.5){vec3 sk=(vHf.x<1.5?uHN:uHF)*mix(vec3(1.),vec3(.93,.955,.93),uX);float n=vn(vR*70.);c=sk*(.96+.07*n);c*=mix(vec3(1.),vec3(1.05,.86,.82),vHc.z*.75);c=mix(c,c*vec3(1.08,.99,.97)+.02,vHc.w*.7);gNail=vHc.y;c=mix(c,sk*vec3(1.05,.93,.92)+vec3(.09,.06,.06),gNail*.85);c*=mix(vec3(.5,.36,.32),vec3(1.),smoothstep(.12,.7,vHc.x));if(uDt>0.)c=hurt(c);}
else{float a=vHc.y*6.28319*9.,z=vHc.z;c=vec3(.86,.6,.2)*(.86+.14*sin(a)*sin(z*9.4));float gm=1.-smoothstep(.16,.3,length(vec2((fract(vHc.y*8.)-.5)*1.1,(z-.52)*2.6)));c=mix(c,vec3(.62,.06,.08),gm);gGold=1.-gm;gLip=gm;}au=gGold;}
gCloth=(1.-gSkin)*(1.-gGold)*(1.-gHair)*(1.-gEye);if(X<.5&&gHand<.5)gCloth=0.;
if(uH>.5&&gHand*(1.-cuf)<.5){float rd=smoothstep(.1,.2,d)*(1.-w*smoothstep(.14,.26,h))*step(c.g,mx-.02);c=mix(mix(c,c.bgr,rd),vec3(.8,.95,1.2)*l*1.05,au);}
if(uSh>.5){l=dot(c,vec3(.3,.59,.11));c=mix(vec3(.05,.02,.1),vec3(.42,.24,.75),l*l*1.2);}}
c=c*.96-max(vec3(0.),c-.72)*.3;if(uX>.5){float lc=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),c);c=mix(c,c*c*(3.-2.*c),.12);{float gl=dot(c,vec3(.3,.59,.11));c=mix(c,gl*vec3(1.3,.92,.42)*.8,gGold*.5*step(c.b,c.r*.75)*step(c.r*.45,c.g));}c*=mix(1.,.9,gSkin*(1.-gFc)*(1.-gHand));}diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', `{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 a=cross(py,normal),b=cross(normal,px),TT=a*s0.x+b*s1.x,BB=a*s0.y+b*s1.y;TT/=length(TT)+1e-9;BB/=length(BB)+1e-9;vec2 t=vec2(0.);if(gHand<.5&&uX>.5)t=(texture2D(tN,vUv,1.2).rg*2.-1.)*(.3*gSkin+.5*gGold+.16*gCloth)*(1.-gFc);
vec2 du=vUv*(gHand>.5?7.:30.);vec4 dt=texture2D(tD,du)*2.-1.;gDt=dt.xy;vec2 k=dt.xy*gSkin*(gEye+gLip>.3||gNail>.3?.02:.06)+(texture2D(tD,du*2.6).zw*2.-1.)*gCloth*.1;t+=k;
if(gHair>.05){float hb=texture2D(tD,vUv*vec2(46.,46.)).r*2.-1.;t+=vec2(hb*.16*gHair,0.);}normal=normalize(normal+TT*t.x+BB*t.y);}
#ifdef USE_MAP
if(uX<.5&&gHand<.5){float l=dot(texture2D(map,vUv).rgb,vec3(.33)),lx=dFdx(l),ly=dFdy(l);vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=sign(dt)*(lx*r1+ly*r2);normal=normalize(abs(dt)*normal+gr*.0010);}
#endif`)
      .replace('#include <aomap_fragment>', `{float a=clamp(gAO,0.,1.);vec3 ao=pow(vec3(a),mix(vec3(1.),vec3(.86,1.,1.05),gSkin));reflectedLight.indirectDiffuse*=mix(vec3(.3),vec3(1.),ao);reflectedLight.directDiffuse*=mix(vec3(.62),vec3(1.),ao);float ky=dot(normal,normalize(vec3(-.45,.55,.7)));reflectedLight.directDiffuse+=diffuseColor.rgb*(smoothstep(.12,.92,ky)*mix(.16,.02,gSkin*(1.-gFc))-.06*smoothstep(.1,-.5,ky))*uX*ao*mix(1.,.6,gCloth);}`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=mix(.05,.5,gGold);')
      .replace('#include <dithering_fragment>', `{vec3 V=normalize(vViewPosition);float f=1.-abs(dot(normal,V));vec3 rf=reflect(-V,normal);float e=smoothstep(-.1,.95,rf.y)*.42+smoothstep(.62,.9,abs(rf.x))*.22*step(-.3,rf.y)+smoothstep(.86,.97,rf.y*.7+rf.z*.5)*.45;
gl_FragColor.rgb+=(diffuseColor.rgb*1.15+vec3(.08,.06,.03))*gGold*e*e*1.1*(.4+.6*gAO)-diffuseColor.rgb*vec3(.2,.25,.25)*gGold;gl_FragColor.rgb+=gEye*vec3(.5,.55,.6)*smoothstep(.55,.8,rf.y)*.07;
{float g1=smoothstep(.72,.95,gGold)*uX*(1.-gHand);float q=.5+.5*sin(rf.x*4.6+rf.y*2.6+1.1);float q2=.5+.5*sin(rf.x*9.+rf.y*4.-.6);q=q*.75+q2*.25;vec3 G=mix(vec3(.30,.13,.02),vec3(.80,.47,.08),smoothstep(.08,.5,q));G=mix(G,vec3(1.,.80,.33),smoothstep(.52,.82,q));G+=vec3(.35,.32,.22)*smoothstep(.86,.98,q);float gd=dot(diffuseColor.rgb,vec3(.3,.59,.11));G*=mix(.55,1.,gAO)*(.6+.75*smoothstep(.1,.6,gd));gl_FragColor.rgb=mix(gl_FragColor.rgb,G,g1*.85);}
gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*(.35+.65*gAO),mix(.16,.36,1.-max(uX,gHand))+gFc*.2+gEye*.35);gl_FragColor.rgb+=gSkin*vec3(.10,.035,.02)*pow(f,2.)*gAO;{float rl=smoothstep(.62,.86,f)*smoothstep(-.1,.45,normal.y*.7+abs(normal.x)*.6);gl_FragColor.rgb+=(diffuseColor.rgb*.75+.06)*rl*(.55-.35*gGold-.2*gCloth)*gAO*(1.-.6*max(gFc,uX*(1.-gHand)*gSkin*smoothstep(uFz.y-.03,uFz.y+.02,vR.y)));}
if(uX>.5){float mx=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));if(mx>.6)gl_FragColor.rgb*=(.6+.4*(1.-exp(-(mx-.6)/.4)))/mx;}gl_FragColor.rgb*=uAm*mix(1.,1.06,uX);gl_FragColor.rgb+=uR*pow(f,3.)*uK*(.55+.45*normal.y)*(.4+.6*gAO)+uGl*(.1+f*f*.8);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.96,.88),uF*.55);}
#include <dithering_fragment>`);
  }; m.customProgramCacheKey = () => 'hero4'; return m;
}
// เส้นขอบคมแบบภาพวาด: ผิวซ้อนขยายตามแนวตั้งฉาก แสดงเฉพาะด้านใน หนาคงที่บนจอ
function lineMat(D, hu, shadow) { const u = { map: { value: D.tex[0] }, uHo: hu.uHo, uMo: hu.uMo, uMm: hu.uMm, uFz: hu.uFz, uCs: hu.uCs, uW: { value: .0011 }, uC: { value: new T.Color(shadow ? '#1a0733' : '#140a08') } }, m = new T.ShaderMaterial({ skinning: true, side: T.BackSide, vertexShader: `attribute vec4 aHo,aHn;uniform vec2 uHo;uniform vec4 uMm,uCs;uniform vec3 uFz;uniform float uMo,uW;varying vec2 u;varying float vH;
#include <skinning_pars_vertex>
void main(){u=uv;vH=aHo.w;
#include <beginnormal_vertex>
float hk=aHo.w>.5&&aHo.w<2.5?(aHo.w<1.5?uHo.x:uHo.y):0.;objectNormal=normalize(objectNormal+aHn.xyz*2.*hk);
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
transformed+=aHo.xyz*hk;{float h=(uMm.y-position.y)/max(.001,uMm.y-uFz.y),w=smoothstep(0.,.7,h)*(1.-smoothstep(1.05,1.6,h))*smoothstep(uFz.x,uFz.x+.05,position.z)*(1.-smoothstep(2.,3.4,abs(position.x-uMm.x)/uMm.z));transformed.y-=uMo*uMm.z*.55*w;vec3 b=position-uCs.xyz;transformed+=normal*uCs.w*exp(-dot(b,b)*26.);}
#include <skinning_vertex>
vec4 v=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);float fk=position.z>uFz.x?smoothstep(.06,.115,length((position.xy-vec2(uMm.x,uMm.y+.05))*vec2(1.,.8))):1.;v.xyz+=n*min(.012,uW*-v.z)*fk;v.z-=.004;gl_Position=projectionMatrix*v;}`, fragmentShader: 'uniform sampler2D map;uniform vec3 uC;varying vec2 u;varying float vH;void main(){vec3 c=texture2D(map,u,2.).rgb;gl_FragColor=vec4(vH>.5?uC*1.6:mix(uC,c*c*.3,.6),1.);}' }); m.uniforms = u; return m; }
const ghostMat = (D, c) => { const u = { uA: { value: .5 }, uR: { value: new T.Color(c) }, map: { value: D.tex[0] } }, m = new T.ShaderMaterial({ uniforms: T.UniformsUtils.merge([{}]), skinning: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying float f;varying vec2 u;\n#include <skinning_pars_vertex>\nvoid main(){u=uv;\n#include <beginnormal_vertex>\n#include <skinbase_vertex>\n#include <skinnormal_vertex>\n#include <begin_vertex>\n#include <skinning_vertex>\nvec4 v=modelViewMatrix*vec4(transformed,1.);vec3 n=normalize(normalMatrix*objectNormal);f=1.-abs(dot(n,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}', fragmentShader: 'uniform float uA;uniform vec3 uR;uniform sampler2D map;varying float f;varying vec2 u;void main(){float l=dot(texture2D(map,u).rgb,vec3(.33));gl_FragColor=vec4(uR*(f*f*.9+l*.35+.08)*uA,1.);}' }); m.uniforms = u; return m; };
// ---------- อาวุธ (แกนยาวชี้ +z จุดจับอยู่ที่ 0) ----------
// โลหะ: แสงสะท้อนรอบทิศแบบสตูดิโอ (matcap) โค้งเนียนทุกมุม
const WM = {}, MC = {}; const mcap = kind => MC[kind] || (MC[kind] = (() => {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), d = g.createImageData(N, N), mt = kind === 'metal', S = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let nx = (x + .5) / N * 2 - 1, ny = 1 - (y + .5) / N * 2; const r = Math.hypot(nx, ny); if (r > .995) { nx *= .995 / r; ny *= .995 / r; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), ry = 2 * nz * ny, rx = 2 * nz * nx, rz = 2 * nz * nz - 1; let l, w = 0;
    if (mt) { l = .2 + .42 * S(-.25, .95, ry) + .16 * S(-.05, .12, ry) - .1 * S(-.1, -.7, ry); w = .85 * S(.9, .99, rx * -.42 + ry * .68 + rz * .6) + .22 * S(.8, .97, rx * .8 + ry * .2 + rz * .55); l += .2 * S(.72, 1, r) * (ny > 0 ? 1 : .5); }
    else { const df = Math.max(0, nx * -.35 + ny * .62 + nz * .7); l = .34 + .5 * df; w = .16 * S(.86, .99, rx * -.42 + ry * .68 + rz * .6); }
    const i = (y * N + x) * 4; d.data[i] = 255 * Math.min(1, l * 1.02 + w); d.data[i + 1] = 255 * Math.min(1, l + w * .96); d.data[i + 2] = 255 * Math.min(1, l * .97 + w * .88); d.data[i + 3] = 255;
  } g.putImageData(d, 0, 0); return new T.CanvasTexture(c); })());
const wm = (c, sh = 60, em) => WM[c + sh + (em || '')] || (WM[c + sh + (em || '')] = em && sh < 60 ? new T.MeshPhongMaterial({ color: c, shininess: sh, specular: '#443322', emissive: em, side: T.DoubleSide }) : new T.MeshMatcapMaterial({ color: new T.Color(c).multiplyScalar(sh > 50 ? 1.45 : 1.25), matcap: mcap(sh > 50 && !em ? 'metal' : 'soft'), side: T.DoubleSide }));
// โปรไฟล์กลึง: เส้นโค้งผ่านจุดคุม แล้วแบ่งละเอียด
const lathe = (pts, sharp) => { let P = pts.map(([z, r]) => new T.Vector2(r, z)); if (!sharp && P.length > 2) { const q = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; if (Math.abs(c.y - b.y) > .22 || b.x < .001 || c.x < .001 || Math.abs(c.y - b.y) < .002) { q.push(b); continue; } const m1 = c.clone().sub(a).multiplyScalar(.42), m2 = d.clone().sub(b).multiplyScalar(.42); if (Math.abs(b.y - a.y) > .22) m1.set(0, c.y - b.y); if (Math.abs(d.y - c.y) > .22) m2.set(0, c.y - b.y); for (let t = 0; t < 6; t++) { const u = t / 6, u2 = u * u, u3 = u2 * u; q.push(new T.Vector2(Math.max(0, (2 * u3 - 3 * u2 + 1) * b.x + (u3 - 2 * u2 + u) * m1.x + (3 * u2 - 2 * u3) * c.x + (u3 - u2) * m2.x), (2 * u3 - 3 * u2 + 1) * b.y + (u3 - 2 * u2 + u) * m1.y + (3 * u2 - 2 * u3) * c.y + (u3 - u2) * m2.y)); } } q.push(P[P.length - 1]); P = q; } return new T.LatheGeometry(P, 32).rotateX(Math.PI / 2); };
// ใบมีดมีสันกลาง: pts=[z,ครึ่งกว้าง,ศูนย์กลาง]
const blade = (pts, th) => { const n = 28, cu = new T.CatmullRomCurve3(pts.map(([z, w, c]) => new T.Vector3(z, w, c || 0)), false, 'centripetal').getPoints(n), v = [], ix = []; for (const s of [1, -1]) for (const h of [1, -1]) { const o = v.length / 3; for (let i = 0; i <= n; i++) { const p = cu[i], w = Math.max(0, p.y), e = h * th * Math.min(1, w / .03); v.push(e, p.z, p.x, 0, p.z + s * w, p.x); if (i < n) { const a = o + i * 2; s * h > 0 ? ix.push(a, a + 2, a + 3, a, a + 3, a + 1) : ix.push(a, a + 3, a + 2, a, a + 1, a + 3); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const flat = (pts, th) => { const s = new T.Shape(); pts.forEach(([z, x], i) => i ? s.lineTo(x, z) : s.moveTo(x, z)); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: th * .8, bevelSize: th * .7, bevelSegments: 3, curveSegments: 12 }); return g.translate(0, 0, -th / 2).rotateX(Math.PI / 2).rotateZ(Math.PI / 2); };
const WGEO = {}; function weapon(k) {
  const G = new T.Group(), W = '#6b3f22', AU = '#e2a83a', ST = '#cfd8e2'; let n = 0;
  const A = (mk, c, sh, em, p, r) => { const q = k + n++, m = new T.Mesh(WGEO[q] || (WGEO[q] = mk()), wm(c, sh, em)); if (p) m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = true; G.add(m); return m; };
  if (k === 'spear') { A(() => lathe([[-.85, 0], [-.85, .02], [1, .02], [1, 0]]), W, 20); for (const z of [-.86, -.4, .3, .82]) A(() => lathe([[z, 0], [z, .03], [z + .035, .036], [z + .07, .03], [z + .07, 0]]), AU, 80); A(() => lathe([[.98, .024], [1.03, .05], [1.08, .026], [1.14, .045], [1.18, .02]]), AU, 80); A(() => blade([[1.16, .012], [1.2, .05], [1.27, .078], [1.36, .06], [1.48, .03], [1.62, 0]], .017), ST, 90); for (const y of [1, -1]) A(() => lathe([[1.08, .012], [1.2, .018], [1.3, 0]]).rotateX(-y * .32).translate(0, y * -.36 + y * .0, .06).translate(0, y * .0, 0), AU, 90); A(() => lathe([[1.15, .016], [1.45, .02], [1.52, .004]]), AU, 100); }
  if (k === 'sword') { A(() => lathe([[-.2, 0], [-.21, .035], [-.17, .04], [-.14, .022], [.08, .024], [.09, 0]]), '#3a2016', 20); A(() => lathe([[-.24, 0], [-.2, .036], [-.17, .03]]), AU, 90); A(() => lathe([[.08, .03], [.1, .075], [.125, .075], [.14, .03]]), AU, 90); A(() => flat([[.12, .032], [.5, .038], [.86, .055], [1.06, .035], [1.2, -.05], [.95, -.028], [.5, -.03], [.12, -.03]], .008), ST, 130, '#3a2c08'); A(() => flat([[.2, .008], [.9, .014], [.9, 0], [.2, -.004]], .02), '#ffd76a', 100, '#7a5410'); }
  if (k === 'club') { A(() => lathe([[-.24, 0], [-.23, .03], [-.18, .034], [-.15, .024], [.2, .026], [.24, .045], [.5, .075], [.76, .085], [.82, .05], [.84, 0]]), '#c9ccd4', 80); for (const z of [.22, .46, .72]) A(() => lathe([[z, .05 + z * .05], [z + .03, .075 + z * .04], [z + .06, .05 + z * .05]]), AU, 90); A(() => lathe([[.82, .05], [.88, .06], [.98, .02], [1.08, 0]]), AU, 90); A(() => lathe([[-.3, 0], [-.26, .04], [-.22, .03]]), AU, 90); }
  if (k === 'mace') { A(() => lathe([[-.4, 0], [-.39, .035], [.6, .032], [.6, 0]]), '#3b2450', 40); for (const z of [-.42, -.16, .14, .52]) A(() => lathe([[z, .03], [z + .03, .052], [z + .06, .03]]), AU, 90); A(() => lathe([[.56, .04], [.62, .12], [.78, .17], [.94, .15], [1.02, .07], [1.1, .05], [1.24, 0]]), AU, 90); A(() => new T.OctahedronGeometry(.07), '#c05cff', 120, '#6a1fb0', [0, .15, .8]); A(() => new T.OctahedronGeometry(.07), '#c05cff', 120, '#6a1fb0', [0, -.15, .8]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(() => new T.ConeGeometry(.03, .11, 6).rotateZ(-Math.PI / 2).translate(.2, 0, .8).rotateZ(a), AU, 90); } }
  if (k === 'staff') { A(() => lathe([[-.7, 0], [-.69, .022], [.7, .024], [.7, 0]]), W, 20); for (const z of [-.7, -.2, .2, .62]) A(() => lathe([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [z + .06 * (1 - Math.cos(i / 8 * Math.PI)) / 2, .021 + .019 * Math.sin(i / 8 * Math.PI)])), AU, 80); A(() => new T.TorusGeometry(.09, .02, 16, 48, 4.6).rotateZ(.9).rotateY(Math.PI / 2).translate(0, 0, .8), AU, 90); A(() => new T.SphereGeometry(.055, 32, 24).translate(0, 0, .8), '#6fc4ff', 120, '#1d6fd0'); }
  if (k === 'flute') { A(() => lathe([[-.24, 0], [-.24, .026], [-.2, .02], [.3, .026], [.36, .045], [.38, 0]]), '#8a4a20', 70); for (const z of [-.22, -.04, .14, .3]) A(() => lathe([[z, .022], [z + .015, .034], [z + .03, .022]]), AU, 90); }
  if (k === 'lotus') { A(() => lathe([[-.3, 0], [-.3, .012], [.12, .012], [.12, 0]]), '#4f8a4a', 20); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const a = (i + r * .5) / 8 * 6.283, t = .2 + r * .42; A(() => new T.SphereGeometry(1, 8, 6).scale(.036, .012, .1).translate(0, 0, .08).rotateX(-t).rotateZ(a).translate(0, 0, .11), ['#ffd3e8', '#ff9ac8', '#f06aa8'][r], 40, ['#6a3048', '#5a2040', '#4a1030'][r]); } A(() => new T.SphereGeometry(.03, 8, 6).translate(0, 0, .15), '#ffe27a', 60, '#a06a10'); }
  if (k === 'fan') { const N = 11; for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * 2.5; A(() => flat([[.02, .006], [.14, .012], [.36, .052], [.4, 0], [.36, -.052], [.14, -.012], [.02, -.006]], .004).rotateY(a), i % 2 ? '#c2366f' : '#e0568a', 40, '#3a0a1c'); A(() => flat([[.3, .046], [.33, .05], [.33, -.05], [.3, -.046]], .008).rotateY(a), AU, 90); } A(() => new T.SphereGeometry(.025, 8, 6), AU, 90); }
  if (k === 'bow') { const cv = s => new T.CatmullRomCurve3([[0, .0], [.2, .06], [.44, .02], [.62, -.13], [.72, -.12], [.78, -.03]].map(([z, y]) => new T.Vector3(0, -y, z * s))); for (const s of [1, -1]) { A(() => new T.TubeGeometry(cv(s), 24, .022, 7), AU, 90, '#3a2404'); for (const z of [.2, .44]) A(() => new T.OctahedronGeometry(.045).scale(.7, 1.3, 1).translate(0, z === .2 ? -.075 : -.03, z * s), AU, 100); A(() => new T.ConeGeometry(.03, .12, 7).rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(0, .02, .82 * s), AU, 100); } A(() => lathe([[-.09, .02], [-.08, .034], [.08, .034], [.09, .02]]), '#7a1f1f', 30); A(() => new T.CylinderGeometry(.004, .004, 1.3, 4).rotateX(Math.PI / 2).translate(0, .125, 0), '#fff6d0', 10, '#c8b060'); }
  if (k === 'bow') G.scale.setScalar(.88); return G;
}
const TIP = { spear: 1.5, sword: 1.05, club: .95, mace: 1.1, staff: .85, fan: .38, lotus: .2, flute: .36, bow: 0 };
const GRIP = { spear: 1, staff: 1 }; // จับสองมือ
const V3a = new T.Vector3(), GP = [.088, -.027, 0], _tq = new T.Quaternion(), _tz = new T.Vector3(), _tx = new T.Vector3(), _tp = new T.Vector3(), _td = new T.Vector3();
class Model {
  constructor(id, opt = {}) {
    const D = this.D = HD[id]; this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt); this.root.scale.setScalar(this.B.h);
    this.mirror = false; this.flash = 0; this.time = Math.random() * 5; this.lift = 0; this.wp = H[id].wp; this.bow = this.wp === 'bow'; this.amb = new T.Color('#ffffff'); this.glow = new T.Color(0, 0, 0); this.st = STYLE[id] || {};
    this.bk = 0; this.mo = 0; this.nb = 1 + Math.random() * 3; this.talk = 0; this.wn = 0; this.mat = heroMat(D, { ...opt, open: id === 'hanu' || id === 'thot', rim: H[id].fx, glow: this.glow, amb: this.amb }); const bones = D.inv.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), m = this.mesh = new T.SkinnedMesh(D.g, this.mat); m.frustumCulled = false; m.castShadow = true; m.bindMode = 'detached'; m.bind(new T.Skeleton(bones, D.inv), new T.Matrix4()); this.tilt.add(m); this.bones = bones; this.geo = D.g; if (D.x && window.HERO_LINE) { const l = this.line = new T.SkinnedMesh(D.g, lineMat(D, this.mat.userData.u, opt.shadow)); l.frustumCulled = false; l.bindMode = 'detached'; l.bind(m.skeleton, m.bindMatrix); this.tilt.add(l); }
    this.L = new Float32Array(NJ * 4); this.F = new Float32Array(NJ * 4); this.G = new Float32Array(NJ * 4); this.Q = JN.map(() => new T.Quaternion()); this.P = JN.map(() => new T.Vector3()); this.fr = new Float32Array(4); this.fz = new Float32Array(4); this.bl = 0; this.bt = .1; this.pt = 0; this.key = ''; this.rec = [0, 0, 0, 0]; this.rv = [0, 0, 0, 0]; this.wa = .3; this.ph = Math.random();
    if (this.wp) { this.W = weapon(this.wp); this.W.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); if (opt.shadow) this.W.traverse(o => { if (o.isMesh) o.material = wm('#2a1145', 30, '#3a1070'); }); this.tilt.add(this.W); this.wd = new T.Vector3(0, 0, 1); this.wx = new T.Vector3(1, 0, 0);
      if (this.bow) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); this.str = new T.Line(g, new T.LineBasicMaterial({ color: '#fff3c4' })); this.str.frustumCulled = false; this.tilt.add(this.str); this.arw = new T.Group(); const s = new T.Mesh(GEO.y, wm('#c99a4a', 60)); s.scale.set(.009, .95, .009); s.rotation.x = Math.PI / 2; s.position.z = .47; const h = new T.Mesh(GEO.c, wm('#ffe9a0', 90, '#a07820')); h.scale.set(.03, .11, .03); h.rotation.x = Math.PI / 2; h.position.z = .98; this.arw.add(s, h); this.arw.visible = false; this.tilt.add(this.arw); } }
    this.sim = D.ch.map(c => ({ c, p: c.p.map(v => v.clone()), o: c.p.map(v => v.clone()), n: 0 })); this.tw = new T.Vector3(); this.snap(POSES.stand);
  }
  // เลือกคลิปและเฟรมจากท่าที่ระบบต่อสู้สั่ง
  pick(P, dt) {
    let c, f, b = .12, wa = .2; const n = P.n;
    if (n) { const a = ANIMS[n]; c = CLIP[a.c || n]; const r1 = Math.min(c.h, a.at * 30 * 3.1 + 3), r2 = Math.min(c.N - 1 - c.h, (a.d - a.at) * 30 * 2.6 + 4), q = P.q; f = q < 1 ? c.h - r1 * (1 - (P.an ? q ** 1.35 : q)) : c.h + r2 * (1 - (1 - Math.min(1, q - 1)) ** 1.4); if (!P.an) f += Math.sin(this.time * 60) * .12; b = a.at < .16 ? .055 : .08; wa = a.w[0] + (a.w[1] - a.w[0]) * c01(q * 1.3 - .3); if (q > 1.6) wa += (.2 - wa) * c01((q - 1.6) / .4); }
    else { const s = PCLIP[P.f], st = this.st; let nm = s ? s[0] : P.f, sp = s ? s[1] : 1; if (nm === 'idle' || nm === '*') nm = st.idle; else if (nm === 'stand') nm = st.stand; else if (nm === 'win') nm = st.win; else if (nm === 'walk') nm = st.walk || 'walk'; c = CLIP[nm]; b = s ? s[2] : .16; if (P.f === 'idle') sp = 1.15; if (c.loop) { this.lp = (this.lp || 0) + dt * 30 * sp; f = this.lp % c.N; } else f = Math.min(P.f === 'air' ? 27 : c.N - 1.001, this.pt * 30 * sp + (P.f === 'jump' ? 8 : 0)); if (P.f === 'jump' && this.lift > 0) f = Math.min(f, c.h + 4); wa = P.f === 'block' ? .1 : P.f === 'power' || P.f === 'cast' ? .5 : P.f === 'raise' || P.f === 'win' ? .8 : .18; }
    return [c, f, b, wa, (n || P.f) + (c.loop ? c.n : '')];
  }
  frame(c, f, o) { const i = Math.max(0, Math.floor(f)) % c.N, j = c.loop ? (i + 1) % c.N : Math.min(c.N - 1, i + 1), t = f - Math.floor(f), A = i * NJ * 4, B = j * NJ * 4; for (let b = 0; b < NJ; b++) qlerp(o, b * 4, c.q, A + b * 4, c.q, B + b * 4, t); for (let k = 0; k < 4; k++) this.fr[k] = c.r[i * 4 + k] * (1 - t) + c.r[j * 4 + k] * t; }
  update(dt, P) {
    if (!P || (!P.n && !PCLIP[P.f] && !CLIP[P.f] && !['idle', 'stand', 'win'].includes(P.f))) { window.__bad = (window.__bad || 0) + 1; P = POSES.idle; }
    this.time += dt; this.pt += dt; const [c, f, b, wa, key] = this.pick(P, dt);
    if (key !== this.key) { if (this.key) { this.fz.set(this.cf || this.fr); this.F.set(this.C || this.L); this.bl = 1; this.bt = b; } this.key = key; this.pt = dt; const k = KICKB[P.f]; if (k) for (let i = 0; i < 4; i++) this.rv[i] += k[i] * 2.4; if (c.loop && P.f !== 'hit') this.lp = P.f === 'idle' ? this.ph * c.N : 0; }
    else if (P.n && this.lq > P.q + .3) { this.F.set(this.C); this.fz.set(this.cf); this.bl = 1; this.bt = b; } this.lq = P.q;
    const L = this.L, D = this.D, C = this.C || (this.C = new Float32Array(NJ * 4)), cf = this.cf || (this.cf = new Float32Array(4)); this.frame(c, f, L); this.bl = Math.max(0, this.bl - dt / (this.bt * 1.9)); const w = ez(this.bl);
    if (D.dress) { if (!this.sl) { this.sl = new Float32Array(NJ * 4); const t = this.fr.slice(); this.frame(CLIP.stand_lady, 0, this.sl); this.fr.set(t); } const lie = P.f === 'fall' || P.f === 'down' || P.f === 'getup' || P.f === 'air' ? .25 : .52; for (const i of [13, 14, 16, 17]) qlerp(L, i * 4, L, i * 4, this.sl, i * 4, lie); }
    for (let i = 0; i < NJ; i++) qlerp(C, i * 4, L, i * 4, this.F, i * 4, w); for (let k = 0; k < 4; k++) cf[k] = this.fr[k] * (1 - w) + this.fz[k] * w;
    // แรงสะบัดแบบสปริง
    { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let s = 0; s < n; s++) for (let i = 0; i < 4; i++) { this.rv[i] += (-this.rec[i] * 190 - this.rv[i] * 15) * h; this.rec[i] = Math.max(-.7, Math.min(.7, this.rec[i] + this.rv[i] * h)); } }
    this.solve(P, dt, wa); this.weap(P, dt); this.cloth(dt); this.flash = Math.max(0, this.flash - dt * 6); this.mat.userData.u.uF.value = this.flash; this.face(P, dt);
  }
  // สีหน้า: กระพริบตา หลับตาตอนเจ็บ อ้าปากตอนออกแรง/พูด หายใจ
  face(P, dt) {
    const u = this.mat.userData.u, f = P.f, t = this.time; this.nb -= dt; if (this.nb < -.17) this.nb = 1.4 + Math.random() * 3.4; let b = this.nb < 0 ? Math.sin(-this.nb / .17 * Math.PI) : 0, m = 0;
    if (f === 'hit' || f === 'hit2' || f === 'hit3' || f === 'air' || f === 'fall') { b = Math.max(b, .85); m = .55; } else if (f === 'down') b = 1; else if (f === 'stun') { b = .55; m = .25; } else if (P.an) m = P.q > .5 && P.q < 1.6 ? .75 : .1; else if (f === 'power' || f === 'raise') m = .6; else if (f === 'win') m = .22; else if (f === 'idle' && this.wn > 2) m = .16 + .1 * Math.sin(t * 5); if (f === 'flute') { b = Math.max(b, .9); m = 0; }
    if (this.talk > 0) m = Math.max(m, this.talk); if (this.shut) b = 1; this.bk += (b - this.bk) * Math.min(1, dt * 34); this.mo += (m - this.mo) * Math.min(1, dt * 22); u.uBk.value = this.bk; u.uMo.value = this.mo; u.uCs.value.w = .0045 * Math.sin(t * (this.wn > 2 ? 4.6 : 2.3)) * (this.wn > 2 ? 1.6 : 1);
  }
  // แผลตรงจุดที่โดน (k: 0 หัว 1 ลำตัว 2 แขน 3 ขา)
  hurt(k, sev, dir = 1) {
    const u = this.mat.userData.u, R = this.D.R, j = k === 0 ? 4 : k === 1 ? (Math.random() < .5 ? 2 : 1) : k === 2 ? (Math.random() < .5 ? 6 : 10) : (Math.random() < .5 ? 13 : 16), c = R[j], q = V3a.set(c.x + (Math.random() - .5) * (k === 0 ? .16 : k === 1 ? .22 : .08), c.y + (k === 0 ? .04 + Math.random() * .12 : k === 1 ? Math.random() * .14 : -Math.random() * .22), c.z + .3), P = this.D.g.attributes.position.array; let bd = 9, bi = 0;
    for (let i = 0, l = this.D.bn ? this.D.bn * 3 : P.length; i < l; i += 9) { const x = P[i] - q.x, y = P[i + 1] - q.y, z = P[i + 2] - q.z, d = x * x + y * y + z * z * .3; if (d < bd) { bd = d; bi = i; } }
    const w = u.uWd.value, n = this.wn < 6 ? this.wn++ : Math.random() * 6 | 0; w[n].set(P[bi], P[bi + 1], P[bi + 2], Math.min(1, .55 + sev)); u.uDt.value = Math.min(.8, u.uDt.value + .1 + sev * .15);
  }
  heal() { const u = this.mat.userData.u; this.wn = 0; u.uDt.value = 0; u.uWd.value.forEach(w => w.set(0, 0, 0, 0)); }
  turn(i, x, y, z = 0) { const e = _q.setFromEuler(_e.set(x, y, z)), t = this.t4 || (this.t4 = new Float32Array(4)); t[0] = e.x; t[1] = e.y; t[2] = e.z; t[3] = e.w; const G = this.G, a = [G[i * 4], G[i * 4 + 1], G[i * 4 + 2], G[i * 4 + 3]]; qmul(G, i * 4, t, 0, a, 0); }
  solve(P, dt, wa) {
    const D = this.D, C = this.C, G = this.G, Q = this.Q, p = this.P, R = D.R, r = this.rec, an = P.n && ANIMS[P.n], t = this.t5 || (this.t5 = new Float32Array(4));
    const sky = an && an.sky ? c01(P.q * 1.6) * (P.q > 1.5 ? 2 - P.q : 1) * .5 : 0;
    for (let i = 0; i < NJ; i++) { const k = PAR[i]; if (k < 0) for (let n = 0; n < 4; n++) G[n] = C[n]; else qmul(G, i * 4, G, k * 4, C, i * 4); if (i === 1) this.turn(1, r[0] * .5 - sky * .5, r[1] * .5); else if (i === 2) this.turn(2, r[0] * .5 - sky * .5, r[1] * .5); else if (i === 4) this.turn(4, r[2] - r[0] * .3, r[3]); }
    for (let i = 0; i < NJ; i++) { qmul(t, 0, G, i * 4, D.al, i * 4); Q[i].set(t[0], t[1], t[2], t[3]); }
    // เงยหน้ามองคู่ต่อสู้: จำกัดการก้มหัวขณะยืนสู้
    { const lie = ['down', 'fall', 'air', 'getup', 'flute', 'stun', 'spinjump'].includes(P.f), up = _v.set(0, 1, 0).applyQuaternion(Q[2]).y; this.hk = (this.hk || 0) + ((lie ? 0 : 1) - (this.hk || 0)) * (1 - Math.exp(-dt * 12)); const f = _v.set(0, 0, 1).applyQuaternion(Q[4]), want = this.id === 'thot' ? 0 : -.1, h = Math.hypot(f.x, f.z);
      if (f.y < want && h > .15) { const g = Math.min(1, (Math.asin(want) - Math.asin(Math.max(-1, f.y)))) * this.hk * c01((up - .35) / .3) * .92; _w.set(-f.z / h, 0, f.x / h); Q[3].premultiply(_q.setFromAxisAngle(_w, g * .4)); Q[4].premultiply(_q.setFromAxisAngle(_w, g)); }
      this.hy = (this.hy || 0) + ((P.f === 'power' ? 1 : 0) - (this.hy || 0)) * (1 - Math.exp(-dt * 10)); if (this.hy > .01) { f.set(0, 0, 1).applyQuaternion(Q[4]); const g = -Math.atan2(f.x, f.z) * this.hy * .92; _w.set(0, 1, 0); Q[3].premultiply(_q.setFromAxisAngle(_w, g * .5)); Q[4].premultiply(_q.setFromAxisAngle(_w, g)); } }
    this.fk(); if (an && an.kneel) this.kneel(c01(P.q * 2.2) * (P.q > 1.6 ? (2 - P.q) / .4 : 1));
    // วางเท้าให้แตะพื้นพอดี (หรือส่วนที่ต่ำสุดของตัวตอนล้ม)
    let lo = 9; const z = (i, h) => { lo = Math.min(lo, p[i].y - h); }; z(15, R[15].y); z(18, R[18].y); for (const [i, q] of [[15, D.tN], [18, D.tF]]) { _v.copy(q).sub(R[i]).applyQuaternion(Q[i]).add(p[i]); lo = Math.min(lo, _v.y - q.y); } z(0, .15); z(4, .1); z(2, .17); z(8, .05); z(12, .05); z(14, .07); z(17, .07); z(7, .05); z(11, .05);
    const air = this.lift > 0 ? this.lift : Math.min(.5, this.cf[3] * D.L * .6), dy = air - lo, dx = this.cf[0] * D.L, dz = this.cf[2] * D.L; for (const v of p) { v.y += dy; v.x += dx; v.z += dz; }
    this.wa += (wa - this.wa) * (1 - Math.exp(-dt * 26));
  }
  fk() { const p = this.P, R = this.D.R; p[0].set(0, R[0].y, 0); for (let i = 1; i < NJ; i++) { const k = PAR[i]; p[i].copy(R[i]).sub(R[k]).applyQuaternion(this.Q[k]).add(p[k]); } }
  sub(a) { const p = this.P, R = this.D.R; for (const i of a) { const k = PAR[i]; p[i].copy(R[i]).sub(R[k]).applyQuaternion(this.Q[k]).add(p[k]); } }
  // แก้ข้อต่อ 2 ท่อนให้ปลายไปถึงเป้า
  ik(a, b, c, to, k = 1) {
    const p = this.P, Q = this.Q, l1 = p[a].distanceTo(p[b]), l2 = p[b].distanceTo(p[c]), g = new T.Vector3().copy(p[c]).lerp(to, k), d = g.clone().sub(p[a]), n = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pole = p[b].clone().sub(p[a]); pole.addScaledVector(d, -pole.dot(d)).normalize(); const e = p[a].clone().addScaledVector(d, x).addScaledVector(pole, h), end = p[a].clone().addScaledVector(d, n);
    _q.setFromUnitVectors(_v.copy(p[b]).sub(p[a]).normalize(), _w.copy(e).sub(p[a]).normalize()); Q[a].premultiply(_q); Q[b].premultiply(_q); const c1 = _v.copy(p[c]).sub(p[b]).applyQuaternion(_q).normalize(); _q2.setFromUnitVectors(c1, _w.copy(end).sub(e).normalize()); Q[b].premultiply(_q2); if (c === 8 || c === 12) Q[c].premultiply(_q).premultiply(_q2); p[b].copy(e); p[c].copy(end);
  }
  kneel(k) { const p = this.P, fN = p[15].clone(), fF = p[18].clone(); for (const v of p) v.y -= .42 * k * this.D.L; fN.z -= .12 * k; fF.z += .1 * k; p[15].copy(p[15]); this.ik(13, 14, 15, fN); this.ik(16, 17, 18, fF); }
  weap(P, dt) {
    const p = this.P, Q = this.Q, W = this.W, an = P.n && ANIMS[P.n]; if (W) {
      const far = this.bow || (this.wp === 'flute' && P.f === 'flute'), hi = far ? 12 : 8, s = far ? 1 : -1, G = this.G, q = _q.set(G[hi * 4], G[hi * 4 + 1], G[hi * 4 + 2], G[hi * 4 + 3]), H = _v.copy(this.D.R[hi]).sub(this.D.R[hi - 1]).normalize().applyQuaternion(Q[hi]), Th = _w.set(0, 0, 1).applyQuaternion(q), a = this.wa, d = _u;
      const HX = this.D.x && this.D.x.h, gp = (k, o) => { const z = HX && HX[k === 12 ? 'F' : 'N'], c = z ? z.s : .95; return o.set((k === 12 ? 1 : -1) * GP[0] * c, GP[1] * c, GP[2] * c); }, hq = (k, o) => o.multiplyQuaternions(Q[k], this.ai ? this.ai[k] : (this.ai = JN.map((_, i) => new T.Quaternion(this.D.al[i * 4], this.D.al[i * 4 + 1], this.D.al[i * 4 + 2], this.D.al[i * 4 + 3]).invert()))[k]);
      // บิดข้อมือให้แนวกำขนานด้ามอาวุธ
      const twist = (k, dir, mx) => { const g = hq(k, _tq), z = _tz.set(0, 0, 1).applyQuaternion(g), dt = Math.max(-1, Math.min(1, z.dot(dir))), an = Math.acos(dt); if (an < .01) return; _tx.crossVectors(z, dir); if (_tx.lengthSq() < 1e-6) return; _tq.setFromAxisAngle(_tx.normalize(), Math.min(an, mx)); Q[k].premultiply(_tq); }, palm = (k, o) => gp(k, o).applyQuaternion(hq(k, _tq));
      W.position.copy(p[hi]).add(palm(hi, _tp));
      if (this.bow) { const shot = P.f === 'draw' || (an && an.c === 'shoot') || P.n === 'shoot', dr = P.f === 'draw' ? 1 : shot && P.q < 1 ? c01(P.q * 1.7) : 0; if (shot) { d.set(0, 1, 0).addScaledVector(H, -H.y).normalize(); } else d.copy(Th).addScaledVector(H, -.15).normalize(); this.wd.lerp(d, 1 - Math.exp(-dt * 22)).normalize(); twist(12, this.wd, 1.1); W.position.copy(p[12]).add(palm(12, _tp)); const y = new T.Vector3().copy(H).multiplyScalar(-1).addScaledVector(this.wd, H.dot(this.wd)).normalize(), x = new T.Vector3().crossVectors(y, this.wd); _m.makeBasis(x, y, this.wd); W.quaternion.setFromRotationMatrix(_m);
        const e = this.str.geometry.attributes.position, A = [0, .12, .69], m = new T.Vector3(); W.updateMatrix(); const mid = new T.Vector3(0, .12, 0).applyMatrix4(W.matrix); if (dr) { const h = p[8].clone().addScaledVector(_v.copy(this.D.R[8]).sub(this.D.R[7]).normalize().applyQuaternion(Q[8]), .1); mid.lerp(h, dr); } m.set(0, .12, .66).applyMatrix4(W.matrix); e.setXYZ(0, m.x, m.y, m.z); e.setXYZ(1, mid.x, mid.y, mid.z); m.set(0, .12, -.66).applyMatrix4(W.matrix); e.setXYZ(2, m.x, m.y, m.z); e.needsUpdate = true; this.arw.visible = dr > .3; if (dr > .3) { this.arw.position.copy(mid); this.arw.quaternion.setFromUnitVectors(_v.set(0, 0, 1), _w.copy(W.position).sub(mid).normalize()); } }
      else { if (this.wp === 'flute' && P.f === 'flute') { const h = new T.Vector3(0, .135, .16).applyQuaternion(Q[4]).add(p[4]); d.set(-1, -.1, .25).applyQuaternion(Q[4]).normalize(); W.position.copy(h).addScaledVector(d, .24); this.wd.copy(d); this.ik(6, 7, 8, h.clone().addScaledVector(d, .34).add(_v.set(0, -.05, .06)), .9); this.ik(10, 11, 12, h.clone().addScaledVector(d, .14).add(_v.set(0, -.05, .07)), .9); }
        else { const Hf = new T.Vector3().copy(this.D.R[8]).sub(this.D.R[7]).normalize().applyQuaternion(Q[7]); d.copy(Th).multiplyScalar(1 - a).addScaledVector(Hf, a); if (an && a > .55 && P.q < 1.6) { d.normalize(); d.z += (a - .55) * 1.6; } if (d.lengthSq() < .01) d.copy(Th); d.normalize(); this.wd.lerp(d, 1 - Math.exp(-dt * 40)); if (this.wd.lengthSq() < .02) this.wd.copy(d); this.wd.normalize(); twist(8, this.wd, 1.15); W.position.copy(p[8]).add(palm(8, _tp)); }
        const x = this.wx.copy(this.wp === 'fan' ? H : _w.set(0, 1, 0)).cross(this.wd); if (x.lengthSq() < .001) x.set(1, 0, 0); x.normalize(); _m.makeBasis(x, new T.Vector3().crossVectors(this.wd, x), this.wd); W.quaternion.setFromRotationMatrix(_m);
        // กันปลายอาวุธจมพื้น
        const L = TIP[this.wp], ty = W.position.y + this.wd.y * L; if (ty < .04 && this.wp !== 'lotus') { this.wd.y = Math.max(-.98, (.04 - W.position.y) / L); this.wd.normalize(); W.quaternion.setFromUnitVectors(_v.set(0, 0, 1), this.wd); }
        if (GRIP[this.wp] && (P.f === 'idle' || P.f === 'block' || P.n === 'thrust' || P.n === 'stab')) { const b = W.position.clone().addScaledVector(this.wd, P.n ? -.36 : .42); if (b.distanceTo(p[10]) < .62) this.gk = Math.min(1, (this.gk || 0) + dt * 7); else this.gk = Math.max(0, (this.gk || 0) - dt * 7); if (this.gk) { const fw = _td.copy(this.wd); if (_tz.set(0, 0, 1).applyQuaternion(hq(12, _tq)).dot(fw) < 0) fw.negate(); twist(12, fw, 1.2); this.ik(10, 11, 12, b.sub(palm(12, _tp)), this.gk); twist(12, fw, 1.2); } } else this.gk = 0; }
    }
    { // มือแบ/กำตามท่า
      const f = P.f, ow = this.mat.userData.u.uHo.value, hold = W && !(this.bow || (this.wp === 'flute' && f === 'flute')), fr = P.n ? (P.an ? 0 : .35) : f === 'cast' || f === 'power' || f === 'raise' || f === 'win' ? 1 : f === 'stand' || f === 'down' || f === 'stun' || f === 'air' || f === 'fall' ? .85 : f === 'hit' || f === 'hit2' || f === 'hit3' || f === 'jump' ? .7 : 0; let n = hold ? 0 : fr, q = fr; if (f === 'flute' && this.wp === 'flute') n = q = 0; if (this.bow) { q = 0; if (f === 'draw' || P.n === 'shoot') n = 0; } if (this.gk > .2) q = 0; const k = 1 - Math.exp(-dt * 20); ow.x += (n - ow.x) * k; ow.y += (q - ow.y) * k; }
    for (let i = 0; i < NJ; i++) { const b = this.bones[i]; b.matrixWorld.compose(p[i], Q[i], ONE); }
  }
  // ผ้า ผม สายคาด: โซ่จุดน้ำหนักที่แกว่งตามแรงจริง ชนขาและลำตัวได้
  cloth(dt) {
    this.root.updateMatrix(); const M = _m2.copy(this.root.matrix), I = _m3.copy(M).invert(), h = Math.min(dt, .034), sc = this.root.scale.x, Q = this.Q, p = this.P, R = this.D.R, far = this.tw.distanceToSquared(_v.setFromMatrixPosition(M)) > .5; this.tw.setFromMatrixPosition(M);
    for (const s of this.sim) {
      const c = s.c, k = c.par, N = c.p.length, tgt = s.t || (s.t = c.p.map(() => new T.Vector3())); for (let i = 0; i < N; i++) tgt[i].copy(c.p[i]).sub(R[k]).applyQuaternion(Q[k]).add(p[k]).applyMatrix4(M);
      if (far || !s.n) { for (let i = 0; i < N; i++) { s.p[i].copy(tgt[i]); s.o[i].copy(tgt[i]); } s.n = 1; }
      s.p[0].copy(tgt[0]); if (h > 0) for (let i = 1; i < N; i++) { const a = s.p[i], o = s.o[i]; _v.copy(a).sub(o).multiplyScalar(Math.exp(-h * 3.2)); if (_v.length() > .22 * sc) _v.setLength(.22 * sc); o.copy(a); a.add(_v); a.y -= 5.5 * h * h * sc; a.x += Math.sin(this.time * 1.9 + i) * .02 * h * sc; a.lerp(tgt[i], 1 - Math.exp(-h * (c.side > 0 ? (i === 1 ? 14 : 9) : i === 1 ? 7 : 3.6))); }
      for (let n = 0; n < 3; n++) for (let i = 1; i < N; i++) { const a = s.p[i], b = s.p[i - 1]; _v.copy(a).sub(b); _v.setLength(c.l[i - 1] * sc); a.copy(b).add(_v); }
      for (let i = 1; i < N; i++) { const a = _w.copy(s.p[i]).applyMatrix4(I); let hit = 0; for (const [u, v, r] of CAPS) { const A = p[u], B = p[v], d = _u.copy(B).sub(A), l = d.lengthSq(), t = c01(_v.copy(a).sub(A).dot(d) / l); _v.copy(A).addScaledVector(d, t); const e = a.distanceTo(_v), rr = r; if (e < rr && e > .001) { a.sub(_v).multiplyScalar(rr / e).add(_v); hit = 1; } } if (a.y < .03) { a.y = .03; hit = 1; } if (hit) s.p[i].copy(a.applyMatrix4(M)); }
      // แผ่นผ้าหน้า/หลัง: วางทับผิวกางเกงจริง ไม่จมเข้าขา
      if (c.side && this.D.fc && this.D.fc.pr) { const PR = this.D.fc.pr, f = _cf.set(0, 0, c.side).applyQuaternion(Q[0]), rt = _cr.set(1, 0, 0).applyQuaternion(Q[0]); let last = 0, cum = 0;
        const SG = this.sg || (this.sg = LEG.map(([, , j]) => [new T.Vector3(), new T.Vector3(), PR[j]]).concat([.14, .3, .46].map(t => [new T.Vector3(), new T.Vector3(), [0, 1, 2].map(() => (PR[1][1] + PR[2][1]) * .5 * (t > .4 ? .7 : .9)), t])));
        SG.forEach((g, n) => { if (n < 4) { g[0].copy(p[LEG[n][0]]); g[1].copy(p[LEG[n][1]]); } else { g[0].copy(p[13]).lerp(p[14], g[3]); g[1].copy(p[16]).lerp(p[17], g[3]); } });
        for (let i = 1; i < N; i++) { const a = _w.copy(s.p[i]).applyMatrix4(I); cum += c.l[i - 1]; const mx = Math.min(.24, cum * .95); let push = 0; for (let e = -1; e < 2; e++) for (const [A, Bb, r3, br] of SG) { const ax = _u.copy(Bb).sub(A), l = ax.lengthSq(), al = Math.abs(ax.dot(f)) / Math.sqrt(l); for (let n = 0, x = push; n < 2; n++) { _v.copy(a).addScaledVector(rt, e * c.hw).addScaledVector(f, x).sub(A); const t0 = _v.dot(ax) / l; if (t0 > 1.12 || t0 < (br ? -.05 : -.25)) break; const t = c01(t0), rr = (t < .5 ? r3[0] + (r3[1] - r3[0]) * t * 2 : r3[1] + (r3[2] - r3[1]) * (t * 2 - 1)) * (e ? .96 : 1) + .016; _v.addScaledVector(ax, -t); const d2 = _v.lengthSq(); if (d2 >= rr * rr) break; const b = _v.dot(f), h2 = b * b + rr * rr - d2; x += (-b + Math.sqrt(h2)) * (al > .75 ? .45 : 1); push = Math.max(push, Math.min(mx, x)); } }
          push = Math.min(mx, Math.max(push, last * .55)); last = push; if (push > 0) { a.addScaledVector(f, push).applyMatrix4(M); s.o[i].add(_v.copy(a).sub(s.p[i])); s.p[i].copy(a); } }
        for (let i = 1; i < N; i++) { const a = s.p[i], b = s.p[i - 1]; _v.copy(a).sub(b); const L = c.l[i - 1] * sc, d = _v.length(); if (d > L * 1.12) a.copy(b).addScaledVector(_v, L * 1.12 / d); if (d < L * .8) { a.y -= (L * .8 - d); } } }
      let q = Q[k], prev = null; for (let i = 0; i < N - 1; i++) { const a = _u.copy(s.p[i]).applyMatrix4(I), b = _w.copy(s.p[i + 1]).applyMatrix4(I).sub(a).normalize(); _v.copy(c.p[i + 1]).sub(c.p[i]).normalize().applyQuaternion(q); _q.setFromUnitVectors(_v, b).multiply(q); this.bones[c.o + i].matrixWorld.compose(a, _q, ONE); }
    }
  }
  snap(P) { this.key = ''; this.bl = 0; this.rec.fill(0); this.rv.fill(0); this.C = null; this.cf = null; this.wa = .3; for (const s of this.sim) s.n = 0; this.update(.0001, P); this.update(.0001, P); if (this.W && !this.bow) for (let i = 0; i < 4; i++) this.update(.03, P); this.pt = 0; }
  world(j, v = new T.Vector3()) { this.root.updateMatrix(); if (j === 'w0') return this.W ? v.copy(this.W.position).applyMatrix4(this.root.matrix) : this.world('hN', v); if (j === 'w1') return this.tip(v); const i = JI[j]; v.copy(this.P[i]); if (j === 'hd') v.add(_v.set(0, .13, .05).applyQuaternion(this.Q[4])); else if (j === 'hN' || j === 'hF') v.add(_v.copy(this.D.R[i]).sub(this.D.R[i - 1]).normalize().multiplyScalar(.09).applyQuaternion(this.Q[i])); return v.applyMatrix4(this.root.matrix); }
  tip(v = new T.Vector3()) { if (!this.W || this.bow) return this.world('hN', v); this.root.updateMatrix(); return v.copy(this.W.position).addScaledVector(this.wd, TIP[this.wp]).applyMatrix4(this.root.matrix); }
  // เงาตามตัว: แช่แข็งท่าปัจจุบัน
  ghost(c, order = 2) { const b = this.bones.map(x => { const n = new T.Bone(); n.matrixWorld.copy(x.matrixWorld); return n; }), m = new T.SkinnedMesh(this.D.g, ghostMat(this.D, c)); m.bindMode = 'detached'; m.bind(new T.Skeleton(b, this.D.inv), new T.Matrix4()); m.frustumCulled = false; m.renderOrder = order; m.position.copy(this.root.position); m.quaternion.copy(this.root.quaternion); m.scale.copy(this.root.scale); m.userData.sk = m.skeleton; return m; }
  dispose() { this.mat.dispose(); if (this.line) this.line.material.dispose(); this.mesh.skeleton.dispose(); if (this.str) { this.str.geometry.dispose(); this.str.material.dispose(); } }
}
const _e = new T.Euler(0, 0, 0, 'YXZ'), _m2 = new T.Matrix4(), _m3 = new T.Matrix4(), _cf = new T.Vector3(), _cr = new T.Vector3(), LEG = [[13, 14, 1], [16, 17, 2], [14, 15, 3], [17, 18, 4]], CAPS = [[0, 2, .15], [13, 14, .1], [16, 17, .1], [14, 15, .075], [17, 18, .075]];
