// ตัวละคร 3 มิติเต็มตัว: โมเดล + กระดูก 19 ชิ้น + โซ่ผ้า/ผม ขยับด้วยท่าจากการจับการเคลื่อนไหวคนจริง (js/moves.js)
const T = THREE, D2R = Math.PI / 180;
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1), p: new T.PlaneGeometry(1, 1, 12, 16),
};
const POPT = .34; // เวลาพองก่อนพุงแตก (วินาทีของตัวละคร ฉากช้าอยู่แล้ว)
const SIZE = { krai: 1, sud: .88, phaen: 1.02, wan: .95, aphai: 1.01, hanu: 1.06, lak: 1, sida: .95, phip: 1.06, rama: 1.03, inda: 1.05, thot: 1.22, chang: 1.02, ngo: .94, sukrip: 1.06, suea: 1.12, ruesi: 1, narai: 1.05, chuchok: 1, kaew: .95, suriya: .92, suriyax: .98, khao: 1 };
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
POSES.pose = { f: 'pose' }; // ท่าโพสประจำตัว (SHOW)
POSES.ram = { f: 'dashF', ram: 1 }; // ก้มหัวพุ่งชน
for (const n in ANIMS) POSES[n + '.0'] = { f: n + '.0', n, q: .45, an: 0 };
// q: 0 เริ่มง้าง → 1 จังหวะโดน → 2 จบท่า
function sampleAnim(an, u) { const t = u * an.d, q = t < an.at ? t / an.at : 1 + (t - an.at) / (an.d - an.at); return { f: an.n, n: an.n, an: 1, q, hit: q > .75 && q < 1.5 }; }
// ---------- โครงกระดูก ----------
const JN = MOCAP.b, JI = {}; JN.forEach((j, i) => { JI[j] = i; }); const NJ = 19, PAR = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17];
const b64 = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
const qmul = (o, i, a, j, b, k) => { const x = a[j], y = a[j + 1], z = a[j + 2], w = a[j + 3], X = b[k], Y = b[k + 1], Z = b[k + 2], W = b[k + 3]; o[i] = w * X + x * W + y * Z - z * Y; o[i + 1] = w * Y - x * Z + y * W + z * X; o[i + 2] = w * Z + x * Y - y * X + z * W; o[i + 3] = w * W - x * X - y * Y - z * Z; };
const qimul = (o, i, a, j, b, k) => { const x = -a[j], y = -a[j + 1], z = -a[j + 2], w = a[j + 3], X = b[k], Y = b[k + 1], Z = b[k + 2], W = b[k + 3]; o[i] = w * X + x * W + y * Z - z * Y; o[i + 1] = w * Y - x * Z + y * W + z * X; o[i + 2] = w * Z + x * Y - y * X + z * W; o[i + 3] = w * W - x * X - y * Y - z * Z; }; // a⁻¹·b
const qlerp = (o, i, a, j, b, k, t) => { const s = a[j] * b[k] + a[j + 1] * b[k + 1] + a[j + 2] * b[k + 2] + a[j + 3] * b[k + 3] < 0 ? -t : t, r = 1 - t; let l = 0; for (let n = 0; n < 4; n++) { const v = o[i + n] = a[j + n] * r + b[k + n] * s; l += v * v; } l = 1 / Math.sqrt(l || 1); for (let n = 0; n < 4; n++) o[i + n] *= l; };
// เวกเตอร์หมุน <-> ควอเทอร์เนียน
const qexp = (o, v, j) => { const x = v[j], y = v[j + 1], z = v[j + 2], a = Math.sqrt(x * x + y * y + z * z), s = a < 1e-5 ? .5 : Math.sin(a / 2) / a; o[0] = x * s; o[1] = y * s; o[2] = z * s; o[3] = Math.cos(a / 2); };
const qlog = (o, j, q) => { const s = q[3] < 0 ? -1 : 1, x = q[0] * s, y = q[1] * s, z = q[2] * s, n = Math.sqrt(x * x + y * y + z * z), k = n < 1e-5 ? 2 : 2 * Math.atan2(n, q[3] * s) / n; o[j] = x * k; o[j + 1] = y * k; o[j + 2] = z * k; };
const qdiv = (o, a, j, b, k) => { const x = a[j], y = a[j + 1], z = a[j + 2], w = a[j + 3], X = -b[k], Y = -b[k + 1], Z = -b[k + 2], W = b[k + 3]; o[0] = w * X + x * W + y * Z - z * Y; o[1] = w * Y - x * Z + y * W + z * X; o[2] = w * Z + x * Y - y * X + z * W; o[3] = w * W - x * X - y * Y - z * Z; }; // a·b⁻¹
const CLIP = {}; { // แปลงเป็นมุมเทียบกระดูกแม่
  const q = new Int16Array(b64(MOCAP.q)), r = new Int16Array(b64(MOCAP.r)), n = q.length / 4, g = new Float32Array(q.length), L = new Float32Array(q.length); for (let i = 0; i < q.length; i++) g[i] = q[i] / 32767;
  for (let i = 0; i < n; i++) { const b = i % NJ, p = PAR[b]; if (p < 0) for (let k = 0; k < 4; k++) L[i * 4 + k] = g[i * 4 + k]; else qimul(L, i * 4, g, (i - b + p) * 4, g, i * 4); }
  let o = 0; for (const [nm, N, h, loop] of MOCAP.c) { CLIP[nm] = { n: nm, N, h, loop, q: L.subarray(o * NJ * 4, (o + N) * NJ * 4), r: Float32Array.from(r.subarray(o * 4, (o + N) * 4), v => v / 8000) }; o += N; } MOCAP.q = MOCAP.r = '';
  { const d = CLIP.down, y = [0, 1, 0, 0], t = [0, 0, 0, 0]; for (let i = 0; i < d.N; i++) { qmul(t, 0, y, 0, d.q, i * NJ * 4); for (let k = 0; k < 4; k++) d.q[i * NJ * 4 + k] = t[k]; } } // นอนหงายหันทางเดียวกับตอนล้ม
}
// ท่ายืน/เดิน/ฉลองประจำตัว
// ท่าโพสประจำตัวหน้าเลือกตัว ไม่ซ้ำกัน: N/F = ตำแหน่งมือข้างอาวุธ/มือว่างเทียบอก (x- = ข้างอาวุธ, y ขึ้น, z หน้า) eN/eF = ทิศศอก
// w = ทิศอาวุธ, c/h = [ก้ม, หัน, เอียง] อก/หัว, lN/lF = [x, y, z] เลื่อนเท้า, o = [มือ N แบ, มือ F แบ], b = คลิปฐาน, f = ใช้ท่าสำเร็จ
const SHOW = {
  krai: { N: [-.36, .02, .12], eN: [-1, -.2, -.4], w: [-.55, .85, .2], F: [.25, .04, .34], eF: [1, -.4, 0], o: [0, 0], c: [.03, -.15, 0], h: [0, .1, 0], lN: [-.08, 0, -.12], lF: [.07, 0, .16] },
  sud: { N: [-.20, .16, .10], eN: [-1, -.8, .1], w: [.35, .55, -.75], F: [.30, .34, .10], eF: [1, -.7, 0], o: [0, 1], c: [0, .1, .08], h: [0, 0, -.14], lF: [-.10, 0, .10] },
  phaen: { N: [-.20, -.08, .27], eN: [-1, -.3, 0], w: [-.42, 1, .1], F: [.06, .05, .26], eF: [1, -.6, 0], o: [0, .6], h: [.06, 0, 0], lN: [-.05, 0, -.08], lF: [.04, 0, .08] },
  wan: { N: [-.10, -.10, .27], eN: [-1, -.8, 0], w: [.6, .2, .4], F: [.13, .24, .17], eF: [1, -1, .1], o: [0, 1], c: [0, .1, -.05], h: [.04, -.1, .16], lF: [-.03, 0, .05] },
  aphai: { f: 'flute', c: [-.10, 0, 0], h: [-.34, .1, .05], lF: [-.12, 0, .10] },
  hanu: { N: [-.36, .20, .02], eN: [-1, -.4, -.3], w: [-.35, 1, .1], F: [.36, .46, .08], eF: [1, .3, -.1], o: [0, 1], c: [.10, .15, -.06], h: [0, -.1, .10], lN: [-.10, 0, 0], lF: [.06, .20, .16] },
  lak: { F: [.40, .02, .16], eF: [.8, -1, 0], N: [-.05, .05, .26], eN: [-1, -.4, 0], o: [.6, 0], c: [-.05, .1, 0], h: [.02, 0, .03], lN: [-.06, 0, .10], lF: [.05, 0, -.05] },
  sida: { N: [-.03, .02, .25], eN: [-1, -.8, 0], w: [.1, 1, .25], F: [.05, -.05, .25], eF: [1, -.8, 0], o: [0, .5], c: [0, -.1, .03], h: [.03, .1, -.13], lF: [-.03, 0, .06] },
  phip: { N: [-.34, -.08, .16], eN: [-1, -.3, -.5], w: [0, 1, .05], F: [.33, .20, .18], eF: [1, -.9, .1], o: [0, .8], c: [-.03, 0, 0], h: [0, .1, -.08], lF: [.04, 0, .08] },
  rama: { F: [.40, .14, .14], eF: [.6, -1, 0], N: [-.26, -.02, .22], eN: [-1, .1, -.3], o: [1, 0], c: [-.05, .1, 0], h: [0, 0, -.04], lN: [-.05, .19, .16], lF: [0, 0, -.02] },
  inda: { F: [.30, .40, .04], eF: [1, -.4, -.2], N: [-.33, -.24, .02], eN: [-1, .2, -.5], o: [0, 0], c: [-.10, -.1, 0], h: [-.06, .1, 0], lN: [-.10, 0, .04], lF: [.10, 0, -.02] },
  thot: { N: [-.42, .06, .16], eN: [-1, -.3, -.2], w: [-.75, .80, .05], F: [.36, -.02, .24], eF: [1, .2, -.2], o: [0, 1], c: [-.08, 0, 0], h: [0, 0, 0], lN: [-.10, 0, 0], lF: [.10, 0, .05] },
  chang: { N: [-.30, -.18, .24], eN: [-1, -.1, -.2], w: [-.3, .7, .6], F: [.25, .12, .30], eF: [1, -.4, .2], o: [0, .5], c: [-.12, 0, .04], h: [-.08, 0, .08], lF: [.05, 0, .06] },
  ngo: { N: [-.34, -.14, .14], eN: [-1, .4, -.3], w: [-.2, -.6, .7], F: [.26, .40, .06], eF: [1, 0, 0], o: [0, 1], c: [.12, -.1, .12], h: [-.04, .1, -.22], lN: [-.10, 0, 0], lF: [.12, .15, .05] },
  sukrip: { N: [-.22, .14, .12], eN: [-1, -.9, .2], w: [-.25, .6, -.75], F: [.12, -.02, .30], eF: [1, .1, 0], o: [0, 0], c: [.04, .2, 0], h: [0, -.15, 0], lN: [-.12, 0, -.06], lF: [.08, 0, .14] },
  suea: { N: [-.42, .08, .20], eN: [-1, -.5, -.3], F: [.42, .14, .20], eF: [1, -.5, -.3], o: [.8, .8], c: [.16, 0, 0], h: [-.06, 0, .06], lN: [-.10, 0, 0], lF: [.10, 0, .08] },
  ruesi: { N: [-.32, .06, .20], eN: [-1, -.7, -.1], w: [0, 1, .03], F: [.04, .06, .24], eF: [1, -.7, 0], o: [0, 1], c: [.06, 0, 0], h: [.05, 0, .05] },
  narai: { N: [-.22, -.20, .22], eN: [-1, .1, -.2], F: [.30, .02, .28], eF: [1, -1, 0], o: [1, 1], c: [-.05, 0, 0], h: [.03, 0, 0], lN: [.03, 0, 0], lF: [.02, .13, .14] },
  chuchok: { N: [-.30, -.06, .24], eN: [-1, -.1, -.4], w: [-.05, 1, .15], F: [.34, .02, .40], eF: [1, -.8, 0], o: [0, 1], c: [.26, 0, -.06], h: [-.10, -.05, .14], lN: [-.05, 0, -.06] },
  kaew: { N: [-.24, -.27, .06], eN: [-1, .1, -.4], F: [.20, .33, .20], eF: [1, -.6, .1], o: [0, 1], c: [-.04, .15, -.10], h: [0, -.15, .20], lN: [-.03, 0, -.03], lF: [.09, 0, .10] },
  khao: { F: [.42, .24, .04], eF: [1, -.35, 0], o: [0, 0], c: [-.05, -.1, 0], h: [0, .1, -.06], lN: [-.07, 0, 0], lF: [.08, 0, .08] },
  suriya: { c: [-.10, 0, 0], h: [-.08, 0, .10] },
  suriyax: { N: [-.24, -.24, .12], eN: [-1, .2, -.4], F: [.14, .46, .10], eF: [1, .2, .1], o: [0, 0], c: [-.08, .1, 0], h: [-.08, 0, 0], lN: [-.09, 0, -.03], lF: [.09, 0, .08] },
};
const STYLE = {
  krai: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' }, sud: { idle: 'idle_guard', stand: 'stand', win: 'win' }, phaen: { idle: 'idle_ready', stand: 'stand', win: 'win' }, wan: { idle: 'idle_lady', stand: 'stand_lady', win: 'win_lady', walk: 'walk_lady' },
  aphai: { idle: 'idle_guard', stand: 'stand', win: 'win' }, hanu: { idle: 'idle_ready', stand: 'idle_ready', win: 'win' }, lak: { idle: 'idle_guard', stand: 'stand_strong', win: 'win' }, sida: { idle: 'idle_lady', stand: 'stand_lady', win: 'win_lady', walk: 'walk_lady' },
  phip: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_genie', walk: 'walk_strong' }, rama: { idle: 'idle_guard', stand: 'stand_strong', win: 'win' }, inda: { idle: 'idle_guard', stand: 'stand_strong', win: 'win_strong' }, thot: { idle: 'idle_ready', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' },
  chang: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' }, ngo: { idle: 'idle_guard', stand: 'stand', win: 'win' }, sukrip: { idle: 'idle_ready', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' }, suea: { idle: 'idle_guard', stand: 'stand_strong', win: 'win_genie', walk: 'walk_strong' }, ruesi: { idle: 'idle_guard', stand: 'stand', win: 'win_genie' }, narai: { idle: 'idle_guard', stand: 'stand_strong', win: 'win' },
  chuchok: { idle: 'idle_ready', stand: 'stand_strong', win: 'win_genie', walk: 'walk_strong' }, kaew: { idle: 'idle_ready', stand: 'stand', win: 'win' },
  khao: { idle: 'idle_kar', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' }, suriya: { idle: 'idle_guard', stand: 'stand', win: 'win' }, suriyax: { idle: 'idle_ready', stand: 'stand_strong', win: 'win_strong', walk: 'walk_strong' },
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
// มือชิบิ 5 นิ้วของตัวละครแบบใหม่: ตัดก้อนมือเดิมที่ขอบกำไล แล้วต่อมือที่กำ/แบได้ (s ขนาด, t จุดตัดตามแนวแขน, c สีผิว, X แขนเสริม [ข้อมือ, ทิศ, ขนาด, แบบ])
const FHAND = {
  narai2: { s: 1.32, nc: 1, xr: [.0300, .0305], c: [.49, .70, 1.0], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459], X: [[-.470, 1.135, -.070, -.426, .891, .152, .98, 1], [.470, 1.135, -.070, .426, .891, .152, .98, 0]] },
  ruesi2: { s: 1.34, nc: 1, c: [.96, .715, .57], N: [-0.4008, 0.5907, 0.0393, 0.0385, 0.0395, -0.3972, -0.8842, 0.2459], F: [0.4008, 0.5907, 0.0393, 0.0385, 0.0395, 0.3972, -0.8842, 0.2459] },
  chang2: { s: 1.6, nc: 1, c: [1.0, .755, .595], N: [-0.4607, 0.6026, 0.0492, 0.0470, 0.0480, -0.4262, -0.8619, 0.2747], F: [0.4607, 0.6026, 0.0492, 0.0470, 0.0480, 0.4262, -0.8619, 0.2747] },
  chuchok2: { s: 1.62, nc: 1, c: [.91, .665, .492], N: [-0.5737, 0.4726, 0.0572, 0.0470, 0.0480, -0.4262, -0.8619, 0.2747], F: [0.5737, 0.4726, 0.0572, 0.0470, 0.0480, 0.4262, -0.8619, 0.2747] },
  suea2: { s: 1.58, nc: 1, c: [.375, .675, .63], N: [-0.4507, 0.5986, 0.0442, 0.0455, 0.0465, -0.4320, -0.8641, 0.2583], F: [0.4507, 0.5986, 0.0442, 0.0455, 0.0465, 0.4320, -0.8641, 0.2583] },
  sukrip2: { s: 1.42, nc: 1, c: [.985, .74, .60], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  ngo2: { s: 1.34, nc: 1, c: [.60, .36, .235], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  phip2: { s: 1.46, nc: 1, c: [0.294, 0.612, 0.4], N: [-0.4288, 0.5903, 0.0425, 0.0410, 0.0420, -0.4180, -0.8731, 0.2508], F: [0.4288, 0.5903, 0.0425, 0.0410, 0.0420, 0.4180, -0.8731, 0.2508] },
  kaew2: { s: 1.12, nc: 1, c: [1.03, .87, .77], N: [-0.3128, 0.6102, 0.0385, 0.0300, 0.0310, -0.3759, -0.8940, 0.2438], F: [0.3128, 0.6102, 0.0385, 0.0300, 0.0310, 0.3759, -0.8940, 0.2438] },
  sida2: { s: 1.12, nc: 1, c: [1.036, 0.881, 0.767], N: [-0.3128, 0.6102, 0.0385, 0.0300, 0.0310, -0.3759, -0.8940, 0.2438], F: [0.3128, 0.6102, 0.0385, 0.0300, 0.0310, 0.3759, -0.8940, 0.2438] },
  wan2: { s: 1.12, nc: 1, c: [1.032, 0.856, 0.734], N: [-0.3128, 0.6102, 0.0385, 0.0300, 0.0310, -0.3759, -0.8940, 0.2438], F: [0.3128, 0.6102, 0.0385, 0.0300, 0.0310, 0.3759, -0.8940, 0.2438] },
  krai2: { s: 1.4, nc: 1, c: [.995, .77, .575], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  khao2: { s: 1.42, nc: 1, c: [.985, .735, .545], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  aphai2: { s: 1.28, nc: 1, c: [1.03, .85, .70], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  suriya2: { s: 1.3, nc: 1, k: 1, c: [.98, .77, .59], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  suriyax2: { s: 1.36, nc: 1, c: [.98, .77, .59], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  sud2: { s: 1.3, nc: 1, c: [1.015, .81, .64], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  inda2: { s: 1.38, nc: 1, c: [.318, .640, .345], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  phaen2: { s: 1.34, nc: 1, c: [1.003, .775, .595], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  rama2: { s: 1.34, nc: 1, c: [.735, .83, .575], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  lak2: { s: 1.34, nc: 1, c: [1.03, .85, .70], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
hanu2: { s: 1.42, nc: 1, c: [1.0, .90, .88], N: [-.4005, .5905, .0390, .0385, .0395, -.3972, -.8842, .2459], F: [.4005, .5905, .0390, .0385, .0395, .3972, -.8842, .2459] },
  thot2: { s: 1.66, nc: 1, xr: [.0345, .0355], c: [.385, .555, .27], N: [-.4764, .5975, .0458, .0455, .0465, -.459, -.849, .261], F: [.4764, .5975, .0458, .0455, .0465, .459, -.849, .261], X: [[-0.5471, 1.1521, -0.1, -0.715, 0.694, 0.0841, 1.08, 2], [-0.6678, 1.006, -0.1, -0.9436, 0.3212, 0.0803, 1.08, 0], [-0.698, 0.8348, -0.1, -0.9939, -0.078, 0.078, 1.08, 2], [-0.6577, 0.6738, -0.1, -0.9103, -0.4067, 0.0775, 1.08, 1], [0.5471, 1.1521, -0.1, 0.715, 0.694, 0.0841, 1.08, 2], [0.6678, 1.006, -0.1, 0.9436, 0.3212, 0.0803, 1.08, 1], [0.698, 0.8348, -0.1, 0.9939, -0.078, 0.078, 1.08, 2], [0.6577, 0.6738, -0.1, 0.9103, -0.4067, 0.0775, 1.08, 0]] },
};
let CB = null; const chandB = () => CB || (CB = ['H', 'L'].map(k => { const H = CHAND[k], i16 = b => new Int16Array(b64(H[b])), i8 = b => new Int8Array(b64(H[b])); return { n: H.n, g: i16('g'), o: i16('o'), ng: i8('ng'), no: i8('no'), c: new Uint8Array(b64(H.c)), f: new Uint16Array(b64(H.f)) }; }));
// มือเกร็งงอของง่อย: ข้างไม้ค้ำกำปกติ ข้างที่ว่างนิ้วหงิกค้าง
const chandK = side => { const H = chandB()[0], K = CHAND.K, i16 = b => new Int16Array(b64(b)), i8 = b => new Int8Array(b64(b)), c1 = new Uint8Array(b64(K.c1)), c2 = new Uint8Array(b64(K.c2)), c = H.c.slice(); for (let i = 0; i < H.n; i++) { if (side === 'F') c[i * 4] = c1[i]; c[i * 4 + 3] = c2[i]; } return { ...H, u: H.o, g: side === 'F' ? i16(K.p1) : H.g, ng: side === 'F' ? i8(K.n1) : H.ng, o: i16(K.p2), no: i8(K.n2), c }; };
function figHands(d, x, A, R, al, cfg) {
  const L = [], q0 = new T.Quaternion(), P = A.P, nb = P.length / 3; for (const k of ['N', 'F']) { const hb = k === 'F' ? 12 : 8, z = cfg[k], u = z[5] ? new T.Vector3(z[5], z[6], z[7]).normalize() : R[hb].clone().sub(R[hb - 1]).normalize(); L.push({ k, hb, m: k === 'F' ? 1 : -1, s: cfg.s, u, p: new T.Vector3(z[0], z[1], z[2]), r: [z[3], z[4]], q: new T.Quaternion().setFromUnitVectors(new T.Vector3(k === 'F' ? 1 : -1, 0, 0), u), ob: hb - 1, R0: .115 * cfg.s + .03, far: .3, fl: k === 'F' ? 2 : 1, H: cfg.k ? chandK(k) : chandB()[0], md: 3 }); }
  for (const [a, b, c, dx, dy, dz, s, md] of cfg.X || []) { const u = new T.Vector3(dx, dy, dz).normalize(), m = a > 0 ? 1 : -1; L.push({ hb: 2, m, s, u, p: new T.Vector3(a, b, c), q: new T.Quaternion().setFromUnitVectors(new T.Vector3(m, 0, 0), u).multiply(q0.setFromAxisAngle(X1, -Math.PI / 2).clone()), ob: 2, r: cfg.xr || [.05 * s, .052 * s], R0: .085, far: .2, fl: 2, H: chandB()[1], md }); }
  let I = cfg.nc ? Array.from(A.I) : A.I; const a = new T.Vector3(), b = new T.Vector3();
  if (cfg.nc) for (const h of L) { h.r = h.r.map(v => v / (.0285 * h.s)); if (h.k) x.h[h.k].w = h.p.clone().sub(R[h.hb]); if (h.k) x.h[h.k].q = h.q; } else for (const h of L) { // ตัดก้อนมือ แล้ววัดหน้าตัดข้อมือ
    const out = new Uint8Array(nb), J = []; for (let i = 0; i < nb; i++) { let w = 0; for (let j = 0; j < 4; j++) if (A.SI[i * 4 + j] === h.hb || A.SI[i * 4 + j] === h.ob) w += A.SW[i * 4 + j]; if (w < 128) continue; a.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).sub(h.p); const t = a.dot(h.u); if (t > 0 && t < h.far && a.addScaledVector(h.u, -t).length() < h.R0) out[i] = 1; }
    const sn = new Set(); for (let i = 0; i < I.length; i += 3) { const n = out[I[i]] + out[I[i + 1]] + out[I[i + 2]]; if (n === 3) continue; J.push(I[i], I[i + 1], I[i + 2]); if (n) for (let j = 0; j < 3; j++) if (out[I[i + j]]) sn.add(I[i + j]); }
    { // ปลายแขนเรียวเข้าหาวงรีเดียวกับข้อมือ ขอบกำไลจึงเรียบ ไม่หยัก
      I = J; const iq = h.q.clone().invert(), BB = .062 * h.s, used = new Uint8Array(nb); for (const i of I) used[i] = 1;
      for (let i = 0; i < nb; i++) { if (!used[i]) continue; const rim = sn.has(i); a.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).sub(h.p); let t = a.dot(h.u); if (!rim) { if (t > .004 || t < -BB) continue; let w = 0; for (let j = 0; j < 4; j++) if (A.SI[i * 4 + j] === h.hb || A.SI[i * 4 + j] === h.ob) w += A.SW[i * 4 + j]; if (w < 128) continue; } a.addScaledVector(h.u, -t); const l = a.length(); if (l > h.R0 || l < 1e-5) { if (!rim) continue; } if (rim) t = 0; let k = Math.max(0, Math.min(1, 1 + t / BB)); k = k * k * (3 - 2 * k); b.copy(a).applyQuaternion(iq); const e = 1.1 / Math.max(1e-4, Math.hypot(b.y / h.r[0], b.z / h.r[1])); if (e > 1) k = Math.min(1, k * 3); a.multiplyScalar(1 + (e - 1) * k).addScaledVector(h.u, t); P[i * 3] = h.p.x + a.x; P[i * 3 + 1] = h.p.y + a.y; P[i * 3 + 2] = h.p.z + a.z; }
    }
    h.r = h.r.map(v => v * 1.05 / (.0285 * h.s)); if (h.k) { x.h[h.k].w = h.p.clone().sub(R[h.hb]); x.h[h.k].q = h.q; }
  }
  const n = nb + L.reduce((t, h) => t + h.H.n, 0), gr = (v, k, C) => { const o = new C(n * k); o.set(v); return o; }, B = { P: gr(P, 3, Float32Array), N: gr(A.N, 3, Int8Array), U: gr(A.U, 2, Uint16Array), SI: gr(A.SI, 4, Uint8Array), SW: gr(A.SW, 4, Uint8Array), O: new Float32Array(n * 4), D: new Int8Array(n * 4), C: new Uint8Array(n * 4) }; let v = nb;
  for (const h of L) {
    const H = h.H, K = .25 / 32767, v0 = v, m = h.m, op = h.md === 0, st = h.md < 2, G = op ? H.o : H.g, NG = op ? H.no : H.ng, wr = (a, g, i) => { const X = g[i * 3] * K, t = Math.min(1, Math.max(0, (X + .012) / .058)), e = 1 - t * t * (3 - 2 * t), f = 1 + .34 * Math.min(0, X + .006) / .028; return a.set(X * m, g[i * 3 + 1] * K * (1 + (h.r[0] - 1) * e) * f, g[i * 3 + 2] * K * (1 + (h.r[1] - 1) * e) * f).multiplyScalar(h.s).applyQuaternion(h.q); };
    for (let i = 0; i < H.n; i++, v++) {
      wr(a, G, i); wr(b, H.o, i); B.P[v * 3] = a.x + h.p.x; B.P[v * 3 + 1] = a.y + h.p.y; B.P[v * 3 + 2] = a.z + h.p.z; if (!st) { B.O[v * 4] = b.x - a.x; B.O[v * 4 + 1] = b.y - a.y; B.O[v * 4 + 2] = b.z - a.z; } B.O[v * 4 + 3] = h.fl;
      a.set(NG[i * 3] * m, NG[i * 3 + 1], NG[i * 3 + 2]).applyQuaternion(h.q); b.set(H.no[i * 3] * m, H.no[i * 3 + 1], H.no[i * 3 + 2]).applyQuaternion(h.q); B.N[v * 3] = a.x; B.N[v * 3 + 1] = a.y; B.N[v * 3 + 2] = a.z; if (!st) { B.D[v * 4] = (b.x - a.x) / 2; B.D[v * 4 + 1] = (b.y - a.y) / 2; B.D[v * 4 + 2] = (b.z - a.z) / 2; }
      const c0 = H.c[i * 4 + (op ? 3 : 0)]; B.D[v * 4 + 3] = (st ? c0 : H.c[i * 4 + 3]) >> 1; B.C[v * 4] = c0; B.C[v * 4 + 1] = H.c[i * 4 + 1]; B.C[v * 4 + 2] = H.c[i * 4 + 2]; B.U[v * 2] = 26000 + (H.u || H.o)[i * 3] * .8; B.U[v * 2 + 1] = 32000 + (H.u || H.o)[i * 3 + 2] * .8; B.SI[v * 4] = h.hb; B.SW[v * 4] = 255;
    }
    for (let i = 0; i < H.f.length; i += 3) m > 0 ? I.push(v0 + H.f[i], v0 + H.f[i + 1], v0 + H.f[i + 2]) : I.push(v0 + H.f[i], v0 + H.f[i + 2], v0 + H.f[i + 1]);
  }
  B.I = n < 65536 ? new Uint16Array(I) : new Uint32Array(I); return B;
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
// คลายไฟล์โมเดลที่บีบไว้ (deflate มาตรฐาน) ทำงานได้ทุกเบราว์เซอร์
const inflate = (S, size) => {
  const O = new Uint8Array(size), LB = [], LX = [], DB = [], DX = []; let p = 0, o = 0, B = 0, n = 0; for (let i = 0, b = 3; i < 28; i++) { LX[i] = i < 8 ? 0 : (i >> 2) - 1; LB[i] = b; b += 1 << LX[i]; } LB[28] = 258; LX[28] = 0; for (let i = 0, b = 1; i < 30; i++) { DX[i] = i < 4 ? 0 : (i >> 1) - 1; DB[i] = b; b += 1 << DX[i]; }
  const bits = k => { while (n < k) { B |= S[p++] << n; n += 8; } const v = B & ((1 << k) - 1); B >>>= k; n -= k; return v; };
  const mk = L => { const c = new Uint16Array(17), t = new Uint16Array(32768); let m = 1; for (const l of L) if (l) { c[l]++; if (l > m) m = l; } let k = 0; const nx = []; for (let i = 1; i < 16; i++) { nx[i] = k = (k + (i > 1 ? c[i - 1] : 0)) << 1; } for (let s = 0; s < L.length; s++) { const l = L[s]; if (!l) continue; let v = nx[l]++, r = 0; for (let i = 0; i < l; i++) { r = r << 1 | v & 1; v >>= 1; } for (; r < 1 << m; r += 1 << l) t[r] = s << 4 | l; } return { t, m: (1 << m) - 1 }; };
  const sym = h => { while (n < 15) { B |= (p < S.length ? S[p] : 0) << n; p++; n += 8; } const e = h.t[B & h.m], l = e & 15; B >>>= l; n -= l; return e >> 4; };
  for (let fin = 0; !fin;) { fin = bits(1); const ty = bits(2); let HL, HDs;
    if (!ty) { p -= n >> 3; B = n = 0; const l = S[p] | S[p + 1] << 8; p += 4; O.set(S.subarray(p, p + l), o); p += l; o += l; continue; }
    if (ty === 1) { const L = new Uint8Array(288); L.fill(8, 0, 144); L.fill(9, 144, 256); L.fill(7, 256, 280); L.fill(8, 280); HL = mk(L); HDs = mk(new Uint8Array(30).fill(5)); }
    else { const a = bits(5) + 257, d = bits(5) + 1, c = bits(4) + 4, q = new Uint8Array(19), L = new Uint8Array(a + d); for (let i = 0; i < c; i++) q[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const h = mk(q); for (let i = 0; i < a + d;) { const s = sym(h); if (s < 16) L[i++] = s; else { const v = s === 16 ? L[i - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L[i++] = v; } } HL = mk(L.subarray(0, a)); HDs = mk(L.subarray(a)); }
    for (;;) { let s = sym(HL); if (s < 256) O[o++] = s; else if (s === 256) break; else { s -= 257; let l = LB[s] + bits(LX[s]); const e = sym(HDs), d = DB[e] + bits(DX[e]); for (let q = o - d; l--;) O[o++] = O[q++]; } }
  } return O;
};
const unpack = g => { // คืนค่าพิกัดเดิมครบทุกบิต
  if (g[0] !== 'Z') { const a = g.split('|'), P = new Int16Array(b64(a[0])), n = P.length / 3; return [P, new Int8Array(b64(a[1])), new Uint16Array(b64(a[2])), new Uint8Array(b64(a[3])), new Uint8Array(b64(a[4])), n < 65536 ? new Uint16Array(b64(a[5])) : new Uint32Array(b64(a[5]))]; }
  const [z, n0, f0, d] = g.split('|'), n = +n0, m = f0 * 3, X = inflate(new Uint8Array(b64(d)), n * 21 + m * 3); let o = 0;
  const rd = (C, k, two) => { const A = new C(n * k); for (let c = 0; c < k; c++) { let v = 0; for (let i = 0; i < n; i++) { const e = two ? X[o + i] | X[o + n + i] << 8 : X[o + i]; v += e >> 1 ^ -(e & 1); A[i * k + c] = v; } o += two ? n * 2 : n; } return A; };
  const r = [rd(Int16Array, 3, 1), rd(Int8Array, 3), rd(Uint16Array, 2, 1), rd(Uint8Array, 4), rd(Uint8Array, 4)], I = n < 65536 ? new Uint16Array(m) : new Uint32Array(m), hi = z === 'Z1'; let h = 0; for (let i = 0; i < m; i++) { const e = X[o + i] | X[o + m + i] << 8 | X[o + 2 * m + i] << 16; if (hi) { I[i] = h - e; if (!e) h++; } else { h += e >> 1 ^ -(e & 1); I[i] = h; } } r.push(I); return r;
};
// น้ำหนักกระดูกพุง: ไล่นุ่มจากกลางพุงออกไป เว้นแขน หัว และหลัง (ผ้า ลูกประคำ ผ้าคาดที่ทับอยู่ขยายตามเอง)
function bellyW(B, b) {
  const st = (a, c, x) => { x = c01((x - a) / (c - a)); return x * x * (3 - 2 * x); }, S = B.SI, W = B.SW;
  for (let i = 0, n = B.P.length / 3; i < n; i++) {
    const x = (B.P[i * 3] - b.c.x) / b.r[0], y = (B.P[i * 3 + 1] - b.c.y) / b.r[1], z = (B.P[i * 3 + 2] - b.c.z) / b.r[2], e = Math.sqrt(x * x + y * y + z * z); if (e > 1.75) continue;
    let no = 0, sm = 0, lo = 0; for (let k = 0; k < 4; k++) { const j = S[i * 4 + k], w = W[i * 4 + k]; sm += w; if (j === 4 || j > 5 && j < 9 || j > 9 && j < 13) no += w; if (w < W[i * 4 + lo]) lo = k; } if (!sm) continue;
    const w = st(1.75, 1.05, e) * st(-.7, .05, z) * (1 - st(.02, .4, no / sm)); if (w < .01) continue;
    const kp = sm - W[i * 4 + lo] || 1; for (let k = 0; k < 4; k++) W[i * 4 + k] = k === lo ? 0 : Math.round(W[i * 4 + k] / kp * sm * (1 - w)); S[i * 4 + lo] = b.o; let r = 0; for (let k = 0; k < 4; k++) if (k !== lo) r += W[i * 4 + k]; W[i * 4 + lo] = Math.max(0, sm - r);
  }
}
// รูปหน้าประจำตัว (ปรับโครงหัวทั้งชุดพร้อมผมและมงกุฎ จึงไม่มีรอยทะลุ)
// j = กราม, c = แก้ม, e = ระดับตา, f = หน้าผากขึ้นไป (ตัวคูณความกว้าง), lo = ความยาวช่วงล่าง, up = ช่วงบน, n = จมูก, es = ขนาดตา, sl = หางตาเฉียง, ch = คางยื่น
const SKULL = {
  krai: { j: 1.24, c: 1.09, e: 1.02, f: 1.05, lo: 1.12, up: .86, n: 1.3, es: .90, sl: .05, ch: .012 },
  sud: { j: 1.02, c: 1.18, e: 1.11, f: 1.10, lo: .87, up: 1, n: .86, es: 1.12, sl: 0, ch: -.004 },
  phaen: { j: .78, c: .87, e: .94, f: .95, lo: 1.25, up: 1.06, n: 1.12, es: .92, sl: .20, ch: .006 },
  aphai: { j: .76, c: .86, e: .92, f: .92, lo: 1.12, up: 1.13, n: .96, es: 1, sl: .02, ch: 0 },
  lak: { j: .96, c: 1.06, e: 1.05, f: 1.03, lo: .93, up: .93, n: 1, es: 1.04, sl: .11, ch: .002 },
  rama: { j: .86, c: .94, e: .96, f: .97, lo: 1.10, up: 1.04, n: 1.05, es: 1, sl: .05, ch: .003 },
  suriya: { j: .88, c: .90, e: .97, f: 1.05, lo: 1.08, up: 1.16, n: 1.10, es: 1.02, sl: -.15, ch: 0 },
  khao: { j: 1.18, c: 1.22, e: 1.09, f: 1.05, lo: .90, up: .90, n: 1.36, es: .88, sl: .02, ch: .006 },
  sida: { j: .95, c: 1.10, e: 1.03, f: 1, lo: .89, up: 1, n: .88, es: 1.12, sl: 0, ch: 0 },
  wan: { j: .74, c: .87, e: .95, f: .96, lo: 1.17, up: 1.02, n: .98, es: .96, sl: .19, ch: 0 },
  kaew: { j: .90, c: .92, e: .97, f: 1, lo: 1.20, up: 1, n: 1.05, es: 1.06, sl: 0, ch: .008 },
  narai: { j: .90, c: .95, e: .98, f: .98, lo: 1.05, up: 1.04, n: 1.04, es: .96, sl: .10, ch: 0 },
  inda: { j: .88, c: .93, e: 1, f: 1.02, lo: 1.13, up: 1, n: 1.15, es: .93, sl: .14, ch: .010 },
  ruesi: { j: .92, c: .92, e: .96, f: .97, lo: 1.08, up: 1.03, n: 1.2, es: .92, sl: -.06, ch: 0 },
};
SKULL.suriyax = SKULL.suriya;
// โทนสีผมประจำตัว (คูณกับสีผมเดิม)
const HAIRC = { krai: [1.22, .98, .80], phaen: [.62, .60, .70], aphai: [1.06, .92, .92], lak: [.75, .68, .62], suriya: [1.42, 1.2, .92], suriyax: [1.42, 1.2, .92], khao: [.85, .78, .72], rama: [.7, .72, .85], sida: [1.15, .92, .84], wan: [.72, .62, .75], kaew: [1.12, .95, .82] };
function skull(d, V, N, SI, SW, S) {
  const E = d.rig.b[1], ye = E[1], ex = Math.abs(E[0]) + .040, eZ = E[2] + .07, hm = (x, a, b, u, v) => { const t = c01((x - a) / (b - a)), k = t * t * (3 - 2 * t); return u + (v - u) * k; };
  const W = y => y < -.055 ? hm(y, -.125, -.055, S.j, S.c) : y < .005 ? hm(y, -.055, .005, S.c, S.e) : hm(y, .005, .11, S.e, S.f);
  const map = (p, w, o, eye) => { const x = p[0], y = p[1] - ye, z = p[2], fr = c01((z - .02) / .08), k = w * c01((y + .22) / .07); if (k <= 0) { o[0] = x; o[1] = p[1]; o[2] = z; return; }
    const wx = W(y); let X = x * wx, Y = y < 0 ? y * S.lo : y * S.up, Z = z * (1 + (wx - 1) * .35);
    // รอบดวงตาย่อขยายเท่ากันทุกแกนและหมุนเฉียง เปลือกตาจึงยังปิดสนิท
    const sg = x < 0 ? -1 : 1, a0 = Math.abs(x) - ex, r2 = a0 * a0 + y * y, ge = eye ? 1 : Math.exp(-r2 * r2 / 6.5e-6) * fr, X0 = ex * W(0), cs = Math.cos(S.sl), sn = Math.sin(S.sl), Ze = eZ * (1 + (S.e - 1) * .35) + (z - eZ) * S.es; X += (sg * (X0 + (a0 * cs - y * sn) * S.es) - X) * ge; Y += ((y * cs + a0 * sn) * S.es - Y) * ge; Z += (Ze - Z) * ge;
    const ny = Y + .043 * S.lo, gn = Math.exp(-(X * X) / .0011 - ny * ny / .0010) * fr; X *= 1 + (S.n - 1) * gn; Z += (S.n - 1) * gn * .050; // จมูก
    const cy = Y + .108 * S.lo; Z += S.ch * Math.exp(-(X * X) / .0030 - cy * cy / .0010) * fr;
    o[0] = x + (X - x) * k; o[1] = p[1] + (ye + Y - p[1]) * k; o[2] = z + (Z - z) * k; };
  const h = .0015, a = [0, 0, 0], q = [0, 0, 0], J = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < V.length / 3; i++) {
    const i3 = i * 3; if (V[i3 + 1] < ye - .22) continue; let b = 0, t = 0; for (let k = 0; k < 4; k++) { const w = SW[i * 4 + k], j = SI[i * 4 + k]; t += w; if (j < 4 || j > 4 && j < 19) b += w; } const w = t ? 1 - b / t : 0; if (w < .01) continue; const p = [V[i3], V[i3 + 1], V[i3 + 2]]; map(p, w, a);
    for (let c = 0; c < 3; c++) { const v = p.slice(); v[c] += h; map(v, w, q); for (let r = 0; r < 3; r++) J[r][c] = (q[r] - a[r]) / h; }
    const n0 = N[i3], n1 = N[i3 + 1], n2 = N[i3 + 2], [A, B, C] = J, cf = (r1, r2, c) => r1[(c + 1) % 3] * r2[(c + 2) % 3] - r1[(c + 2) % 3] * r2[(c + 1) % 3]; const m = [0, 0, 0]; [[B, C], [C, A], [A, B]].forEach(([r1, r2], r) => { m[r] = cf(r1, r2, 0) * n0 + cf(r1, r2, 1) * n1 + cf(r1, r2, 2) * n2; }); const l = 127 / (Math.hypot(...m) || 1);
    V[i3] = a[0]; V[i3 + 1] = a[1]; V[i3 + 2] = a[2]; N[i3] = Math.round(m[0] * l); N[i3 + 1] = Math.round(m[1] * l); N[i3 + 2] = Math.round(m[2] * l);
  }
  for (const b of d.rig.b) { map(b, 1, a, b[0] !== 0); b[0] = a[0]; b[1] = a[1]; b[2] = a[2]; }
}
function hero3(id, d, geo, tex, x, xs) {
  const fh = window.CHAND !== 0 && FHAND[id]; if (fh) { x = { fh: 1, h: { N: { s: fh.s, c: fh.c }, F: { s: fh.s, c: fh.c } } }; d.gp = null; }
  const [P, n, u, si, sw, ix] = unpack(geo), g = new T.BufferGeometry(), k = d.m / 32767, V = new Float32Array(P.length); for (let i = 0; i < P.length; i++) V[i] = P[i] * k; { const S = window.SKULL0 ? 0 : SKULL[id.replace(/2$/, '')]; if (S && d.rig && d.fig) skull(d, V, n, si, sw, S); }
  const im = new Image(), t = new T.Texture(im); t.anisotropy = 8; t.flipY = false; let ready = new Promise(r => { im.onload = () => { t.needsUpdate = true; r(); }; im.onerror = r; }); im.src = tex;
  if (d.bm) { const bi = new Image(), bt = d.bt = new T.Texture(bi); bt.format = T.LuminanceFormat; bt.flipY = false; bt.anisotropy = 4; const r0 = ready, r1 = new Promise(r => { bi.onload = () => { bt.needsUpdate = true; r(); }; bi.onerror = r; }); bi.src = d.bm; d.bm = 1; ready = Promise.all([r0, r1]); } // แผนที่ความนูน
  if (d.fc && d.fc.bk) { const bi = new Image(), bt = d.fc.bt = new T.Texture(bi); bt.flipY = false; bt.generateMipmaps = false; bt.minFilter = T.LinearFilter; const r0 = ready, r1 = new Promise(r => { bi.onload = () => { bt.needsUpdate = true; r(); }; bi.onerror = r; }); bi.src = d.fc.bk; d.fc.bk = 1; ready = Promise.all([r0, r1]); } // เปลือกตาปิด
  // ภาพเสริม (รอยนูน+เงาซอก, หน้ากากวัสดุ, ใบหน้าละเอียด) โหลดเมื่อเรียกใช้จริง
  const xt = xs ? xs.map((_, i) => { const q = new T.Texture(new Image()); q.flipY = false; q.anisotropy = i ? 4 : 8; return q; }) : [], uX = { value: 0 }; let xr = null; const load = () => xr || (xr = xs ? Promise.all(xs.map((u, i) => new Promise(r => { const im = xt[i].image; im.onload = () => { xt[i].needsUpdate = true; r(); }; im.onerror = r; im.src = u; }))).then(() => { uX.value = 1; }) : Promise.resolve());
  const R = JN.map(j => new T.Vector3(...d.j[j])), tN = new T.Vector3(...d.j.tN), tF = new T.Vector3(...d.j.tF), at = j => R[JI[j]], child = { cN: 'aN', aN: 'eN', eN: 'hN', lN: 'kN', kN: 'fN', cF: 'aF', aF: 'eF', eF: 'hF', lF: 'kF', kF: 'fF' };
  // หมุนจากท่าพักของโมเดลไปท่าพักของโครงต้นแบบ
  const al = new Float32Array(NJ * 4); JN.forEach((j, i) => { const q = new T.Quaternion(); if (SRC[j]) { const a = j[0] === 'h' ? at(j).clone().sub(at('e' + j[1])) : j[0] === 'f' ? (j === 'fN' ? tN : tF).clone().sub(at(j)) : at(child[j]).clone().sub(at(j)); q.setFromUnitVectors(a.normalize(), new T.Vector3(...SRC[j]).normalize()); } q.toArray(al, i * 4); });
  const inv = [], ch = []; for (const r of R) inv.push(new T.Matrix4().makeTranslation(-r.x, -r.y, -r.z)); for (const [par, pts, , side, hw] of d.c) { const q = pts.map(a => new T.Vector3(...a)); ch.push({ par, side, hw, p: q, o: inv.length, l: q.slice(1).map((v, i) => v.distanceTo(q[i])) }); for (let i = 0; i < q.length - 1; i++) inv.push(new T.Matrix4().makeTranslation(-q[i].x, -q[i].y, -q[i].z)); }
  if (d.rig && d.clk) d.rig.cl *= d.clk; const rig = d.rig && { o: inv.length, p: d.rig.b.map(a => new T.Vector3(...a)), up: d.rig.up * Math.PI / 180, cl: d.rig.cl * Math.PI / 180, r: d.rig.r || .55 }; if (rig) for (const a of rig.p) inv.push(new T.Matrix4().makeTranslation(-a.x, -a.y, -a.z)); // ขากรรไกร เปลือกตา ลูกตา
  const belly = d.belly && { o: inv.length, c: new T.Vector3(...d.belly.c), r: d.belly.r }; if (belly) inv.push(new T.Matrix4().makeTranslation(-belly.c.x, -belly.c.y, -belly.c.z)); // กระดูกพุง (ขยายได้)
  const A = { P: V, N: n, U: u, SI: si, SW: sw, I: ix }, H0 = fh ? figHands(d, x, A, R, al, fh) : x ? addHands(d, x, A, R, al) : A, B = x && x.f ? addFeet(x, H0) : H0; if (belly) bellyW(B, belly);
  g.setAttribute('position', new T.BufferAttribute(B.P, 3)); g.setAttribute('normal', new T.BufferAttribute(B.N, 3, true)); g.setAttribute('uv', new T.BufferAttribute(B.U, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(B.SI, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(B.SW, 4, true)); g.setIndex(new T.BufferAttribute(B.I, 1)); if (x) { g.setAttribute('aHo', new T.BufferAttribute(B.O, 4)); g.setAttribute('aHn', new T.BufferAttribute(B.D, 4, true)); g.setAttribute('aHc', new T.BufferAttribute(B.C, 4, true)); } else { const z = new T.BufferAttribute(new Uint8Array(B.P.length / 3 * 4), 4, true); for (const k of ['aHo', 'aHn', 'aHc']) g.setAttribute(k, z); }
  const L = (at('lN').distanceTo(at('kN')) + at('kN').distanceTo(at('fN')) + at('lF').distanceTo(at('kF')) + at('kF').distanceTo(at('fF'))) / 2; // ความยาวขา
  HD[id] = { hr: d.fig && HAIRC[id.replace(/2$/, '')], bt: d.bt, tex: [t, ...xt], ready, load, uX, x, bn: d.n, tall: d.h, g, R, tN, tF, al, inv, ch, rig, belly, sq: d.sq, cg: d.cg && new T.Vector3(...d.cg), L, dress: /^(sida|wan)/.test(id), fig: d.fig, wpn: d.wpn, props: d.props, gp: d.gp, fc: x && x.e ? { ...d.fc, e: x.e, s: x.s } : d.fc };
}
// ผิว: ลายนูนจากภาพ, ทองเงาวาว, แสงขอบตัว, ร่างเงา, ชุดสี 2
const v4 = a => new T.Vector4(...a), v3 = a => new T.Vector3(...a);
function faceU(D, o) { const f = D.fc || { e: [[9, 9, 1, 1], [9, 9, 1, 1]], m: [9, 9, 1, 1], s: [1, 1, 1], l: [1, 1, 1], c: 8, z: 9 }; return { uBk: { value: 0 }, uMo: { value: 0 }, uMw: { value: 0 }, uJw: { value: f.bk ? 1 : 0 }, uE1: { value: v4(f.e[0]) }, uE2: { value: v4(f.e[1]) }, uMm: { value: v4(f.m) }, uSk: { value: v3(f.s) }, uLp: { value: v3(f.l) }, uFz: { value: new T.Vector3(f.z, f.c, o.open ? 0 : 1) }, uCs: { value: v4([D.R[2].x, D.R[2].y, D.R[2].z, 0]) }, uDt: { value: 0 }, uWd: { value: Array.from({ length: 6 }, () => new T.Vector4()) } }; }
const FACE_V = 'uniform vec4 uMm,uCs;uniform vec3 uFz;uniform float uMo,uJw;varying vec3 vR;\n', FACE_VB = `#include <begin_vertex>
vR=position;{float h=(uMm.y-position.y)/max(.001,uMm.y-uFz.y),ax=abs(position.x-uMm.x)/uMm.z,w=smoothstep(0.,.7,h)*(1.-smoothstep(1.05,1.6,h))*smoothstep(uFz.x,uFz.x+.05,position.z)*(1.-smoothstep(2.,3.4,ax));
#ifdef USE_SKINNING
if(uJw>.5){float hd=(abs(skinIndex.x-4.)<.5?skinWeight.x:0.)+(abs(skinIndex.y-4.)<.5?skinWeight.y:0.);w=(uFz.z>.5?smoothstep(.2,1.,h):smoothstep(0.,.75,h))*smoothstep(uFz.x-.07,uFz.x+.07,position.z)*(uFz.z>.5?1.-smoothstep(1.6,4.,ax):1.-smoothstep(.9,1.9,ax))*hd;}
#endif
transformed.y-=uMo*uMm.z*(uFz.z>.5?.6:.55)*w;vec3 b=position-uCs.xyz;transformed+=normal*uCs.w*exp(-dot(b,b)*26.);}`;
const FACE_F = `uniform float uB;uniform sampler2D tB;uniform float uLi,uBk,uMo,uMw,uDt,uX;uniform vec3 uFr;uniform sampler2D tF;uniform vec4 uE1,uE2,uMm,uWd[6];uniform vec3 uSk,uLp,uFz;varying vec3 vR;
float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(hs(i),hs(i+e.yxx),f.x),mix(hs(i+e.xyx),hs(i+e.yyx),f.x),f.y),mix(mix(hs(i+e.xxy),hs(i+e.yxy),f.x),mix(hs(i+e.xyy),hs(i+e.yyy),f.x),f.y),f.z);}
vec3 lid(vec3 c,vec4 e){vec2 q=(vR.xy-e.xy)/e.zw;float r=dot(q,q);if(r>1.7)return c;float y=mix(1.3-.35*q.x*q.x,-.5+.4*q.x*q.x,uBk),k=max(smoothstep(y-.1,y+.1,q.y),smoothstep(.8,1.,uBk))*(1.-smoothstep(1.1,1.65,r));vec3 sk=uSk*(.86+.09*q.y);if(uX>.5){vec2 a=vec2((mix(vR.x,e.x,.72)-uFr.x)/uFr.z+.5,.5-(e.y+e.w*1.45-uFr.y)/uFr.z),b=vec2(a.x,.5-(e.y-e.w*1.9-uFr.y)/uFr.z);vec3 lo=texture2D(tF,b,4.).rgb,hi=texture2D(tF,a,4.).rgb;float w=smoothstep(-1.1,.9,q.y)*smoothstep(.35,.75,(hi.r+hi.g+hi.b)/(lo.r+lo.g+lo.b+.01))*(1.-smoothstep(.04,.12,length(hi/(hi.r+hi.g+hi.b+.01)-lo/(lo.r+lo.g+lo.b+.01))));sk=mix(lo,hi,w);sk*=.97-.1*smoothstep(.2,.9,q.y)*(1.-smoothstep(.9,1.3,q.y));}c=mix(c,sk,k);float a=(q.y-y)/.13;return mix(c,vec3(.07,.035,.03),exp(-a*a)*min(1.,uBk*3.)*(1.-smoothstep(.95,1.3,r)));}
vec3 face(vec3 c){if(vR.z>uFz.x&&vR.y>uFz.y-.05){if(uBk>.02&&uLi>.5){vec2 q=vec2((vR.x-uFr.x)/uFr.z+.5,.5-(vR.y-uFr.y)*2./uFr.z);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 b=texture2D(tF,q);vec4 e=vR.x<(uE1.x+uE2.x)*.5==uE1.x<uE2.x?uE1:uE2;float h=(vR.y-e.y)/e.w,y=mix(1.5,-1.9,smoothstep(0.,1.,uBk)),k=b.a*smoothstep(y-.12,y+.12,h);c=mix(c,b.rgb,k);float a=(h-y)/.16;c=mix(c,vec3(.06,.035,.04),b.a*exp(-a*a)*(1.-smoothstep(.75,.98,uBk)));}}else if(uBk>.02){c=lid(c,uE1);c=lid(c,uE2);}
if(uMo>.02&&uFz.z>.5){float o=smoothstep(.0,.9,uMo),A=uMm.z*(1.04-.12*uMo+.16*uMw),x=(vR.x-uMm.x)/A,H=uMm.z*(.06+.86*uMo)*(1.-.18*uMw),y=(vR.y-uMm.y)/H,k=pow(max(0.,1.-x*x),.62),tp=.16*k,bt=-k;
if(abs(x)<1.35&&y<1.6&&y>-1.7){float e=.0016/H,ins=smoothstep(-e,e,tp-y)*smoothstep(-e,e,y-bt)*step(abs(x),1.),v=clamp((tp-y)/max(.001,tp-bt),0.,1.);
vec3 m=mix(vec3(.20,.045,.05),vec3(.09,.015,.02),smoothstep(0.,.5,v));float tg=smoothstep(.1,-.12,length(vec2(x*.95,(v-1.12)*1.25))-.62);m=mix(m,vec3(.74,.30,.31)*(1.12-.35*v),tg*smoothstep(.2,.45,uMo));
float th=1.-smoothstep(.24,.30,v+.10*x*x);m=mix(m,vec3(.93,.90,.86)*(.8+.2*smoothstep(0.,.12,v))*1.08*(1.-.35*x*x),th*smoothstep(.1,.25,uMo));m*=.78+.22*smoothstep(0.,.1,v);
float dy=min(abs(y-tp),abs(y-bt))*H,ln=exp(-dy*dy/(.0021*.0021))*step(abs(x),1.02)*smoothstep(1.02,.8,abs(x)*.98);c=mix(c,uLp*.72,ln*.75*smoothstep(.02,.12,uMo));float lo=exp(-pow((y-bt)*H/(uMm.z*.16)+1.,2.))*(1.-smoothstep(.45,.95,abs(x)));c=mix(c,uLp*1.12,lo*.38*o);c=mix(c,m,ins*smoothstep(.02,.1,uMo));}}}return c;}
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
  const u = { uF: { value: 0 }, uR: { value: new T.Color(o.shadow ? '#a03bff' : o.rim || '#ffffff') }, uK: { value: o.shadow ? 1.5 : .2 }, uHr: { value: new T.Vector3(...(D.hr || [-1, 1, 1])) }, uSh: { value: o.shadow ? 1 : 0 }, uFg: { value: D.fig ? 1 : 0 }, uH: { value: o.alt ? 1 : 0 }, uGl: { value: o.glow || new T.Color(0, 0, 0) }, uAm: { value: o.amb || new T.Color('#fff') }, uX: D.uX, tB: { value: D.bt || null }, uB: { value: D.bt ? 1 : 0 }, tN: { value: D.tex[1] || null }, tM: { value: D.tex[2] || null }, tF: { value: (D.fc && D.fc.bt) || D.tex[3] || null }, uLi: { value: D.fc && D.fc.bt ? 1 : 0 }, tG: { value: D.tex[4] || null }, tD: { value: detail() }, uFr: { value: new T.Vector3(...(D.fc && D.fc.bw || fr)) }, uHN: { value: hc('N') }, uHF: { value: hc('F') }, uHo: { value: new T.Vector2() }, ...faceU(D, o) }, m = new T.MeshPhongMaterial({ map: D.tex[0], skinning: true, shininess: 38, specular: '#fff0cc', side: T.DoubleSide }); m.extensions = { derivatives: true }; m.userData.u = u; if (D.load) D.load();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = FACE_V + HAND_V + s.vertexShader.replace('#include <begin_vertex>', FACE_VB + `
vNz=normal.z;vHf=vec2(aHo.w,0.);vHc=aHc;if(aHo.w>.5&&aHo.w<2.5){float k=aHo.w<1.5?uHo.x:uHo.y;transformed+=aHo.xyz*k;vHc.x=mix(aHc.x,aHn.w*2.,k);}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
if(aHo.w>.5&&aHo.w<2.5)objectNormal=normalize(objectNormal+aHn.xyz*2.*(aHo.w<1.5?uHo.x:uHo.y));`);
    s.fragmentShader = `uniform float uF,uK,uSh,uH;uniform vec3 uR,uGl,uAm,uHN,uHF,uHr;uniform sampler2D tN,tM,tG,tD;varying vec4 vHc;varying vec2 vHf;varying float vNz;uniform float uFg;vec3 gFg;float gGold,gSkin,gHair,gCloth,gAO,gFc,gEye,gLip,gHand,gNail;vec2 gDt;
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
      .replace('#include <map_fragment>', `vec4 mc=texture2D(map,vUv,-.4);vec3 c=mc.rgb;if(uHr.x>=0.&&vR.y>1.04&&vHf.x<.5){float hm=max(c.r,max(c.g,c.b)),hn=min(c.r,min(c.g,c.b));c*=mix(vec3(1.),uHr,(1.-smoothstep(.30,.52,hm))*(1.-smoothstep(.20,.34,hm-hn)));}gHand=step(.5,vHf.x);if(gHand<.5&&mc.a<.4)discard;float cuf=step(2.5,vHf.x),X=uX*(1.-gHand);gEye=gLip=gNail=gFc=0.;gDt=vec2(0.);
vec4 fx=vec4(0.);if(gHand<.5){vec2 fq=vec2((vR.x-uFr.x)/uFr.z+.5,.5-(vR.y-uFr.y)/uFr.z);if(X>.5&&vNz>-.05&&fq.x>0.&&fq.x<1.&&fq.y>0.&&fq.y<1.&&vR.z>uFz.x){float k=texture2D(tG,fq).r*smoothstep(-.05,.25,vNz);c=mix(c,texture2D(tF,fq,-.5).rgb,k);fx.x=k;gFc=k;}c=face(c);if(uDt>0.)c=hurt(c);
if(fx.x>.3){vec2 q1=(vR.xy-uE1.xy)/uE1.zw,q2=(vR.xy-uE2.xy)/uE2.zw,q3=(vR.xy-uMm.xy)/vec2(uMm.z,max(uMm.w,uMm.z*.28));vec2 qe=dot(q1,q1)<dot(q2,q2)?q1:q2;gEye=(1.-smoothstep(.35,.6,dot(qe,qe)))*smoothstep(-.55,-.15,qe.y)*(1.-smoothstep(.2,.5,uBk));gLip=(1.-smoothstep(.6,1.,dot(q3,q3)))*uFz.z;}}
{float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,sa=d/(mx+.001),h=(c.g-c.b)/(d+.001),w=step(c.g,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.59,.11)),au=w*smoothstep(.5,.68,sa)*smoothstep(.4,.55,h)*smoothstep(.3,.55,mx);{vec3 cb=texture2D(map,vUv,2.).rgb;float bx=max(cb.r,max(cb.g,cb.b)),bn=min(cb.r,min(cb.g,cb.b)),bh=(cb.g-cb.b)/(bx-bn+.001);au*=smoothstep(.42,.6,(bx-bn)/(bx+.001))*smoothstep(.34,.5,bh);}
vec3 mk=texture2D(tM,vUv).rgb;gGold=mix(au,mk.g*mix(.85,1.,au),X);gSkin=mk.r*X;gHair=mk.b*X;if(fx.x>.5){gSkin=max(gSkin,.0);}gAO=mix(1.,texture2D(tN,vUv).b,X*(1.-.6*gFc));
if(gHand>.5){gGold=cuf;gSkin=1.-cuf;gHair=0.;gAO=vHc.x;if(cuf<.5){vec3 sk=(vHf.x<1.5?uHN:uHF)*mix(vec3(1.),vec3(.93,.955,.93),uX);float n=vn(vR*70.);c=sk*(.96+.07*n);c*=mix(vec3(1.),vec3(1.05,.86,.82),vHc.z*.75);c=mix(c,c*vec3(1.08,.99,.97)+.02,vHc.w*.7);gNail=vHc.y;c=mix(c,sk*vec3(1.05,.93,.92)+vec3(.09,.06,.06),gNail*.85);c*=mix(vec3(.5,.36,.32),vec3(1.),smoothstep(.12,.7,vHc.x));if(uDt>0.)c=hurt(c);}
else{float a=vHc.y*6.28319*9.,z=vHc.z;c=vec3(.86,.6,.2)*(.86+.14*sin(a)*sin(z*9.4));float gm=1.-smoothstep(.16,.3,length(vec2((fract(vHc.y*8.)-.5)*1.1,(z-.52)*2.6)));c=mix(c,vec3(.62,.06,.08),gm);gGold=1.-gm;gLip=gm;}au=gGold;}
gCloth=(1.-gSkin)*(1.-gGold)*(1.-gHair)*(1.-gEye);if(X<.5&&gHand<.5)gCloth=0.;
if(uH>.5&&gHand*(1.-cuf)<.5){float rd=smoothstep(.1,.2,d)*(1.-w*smoothstep(.14,.26,h))*step(c.g,mx-.02);c=mix(mix(c,c.bgr,rd),vec3(.8,.95,1.2)*l*1.05,au);}
if(uSh>.5){l=dot(c,vec3(.3,.59,.11));c=mix(vec3(.05,.02,.1),vec3(.42,.24,.75),l*l*1.2);}}
gFg=c;c=c*.96-max(vec3(0.),c-.72)*.3;if(uX>.5){float lc=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),c);c=mix(c,c*c*(3.-2.*c),.12);{float gl=dot(c,vec3(.3,.59,.11));c=mix(c,gl*vec3(1.3,.92,.42)*.8,gGold*.12*smoothstep(-.02,.12,c.r*.9-c.b)*smoothstep(-.03,.05,c.g-c.r*.42));}c*=mix(1.,.9,gSkin*(1.-gFc)*(1.-gHand));}diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', `{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 a=cross(py,normal),b=cross(normal,px),TT=a*s0.x+b*s1.x,BB=a*s0.y+b*s1.y;TT/=length(TT)+1e-9;BB/=length(BB)+1e-9;vec2 t=vec2(0.);if(gHand<.5&&uX>.5)t=(texture2D(tN,vUv,1.2).rg*2.-1.)*(.3*gSkin+.1*gGold+.05*gCloth)*(1.-gFc);
vec2 du=vUv*(gHand>.5?7.:30.);vec4 dt=texture2D(tD,du)*2.-1.;gDt=dt.xy;vec2 k=dt.xy*gSkin*(gEye+gLip>.3||gNail>.3?.02:.06)+(texture2D(tD,du*2.6).zw*2.-1.)*gCloth*.1;t+=k;
if(gHair>.05){float hb=texture2D(tD,vUv*vec2(46.,46.)).r*2.-1.;t+=vec2(hb*.16*gHair,0.);}if(uB>.5&&gHand<.5){const float e=1./2048.;float h=texture2D(tB,vUv).r,hx=texture2D(tB,vUv+vec2(e,0.)).r-texture2D(tB,vUv-vec2(e,0.)).r,hy=texture2D(tB,vUv+vec2(0.,e)).r-texture2D(tB,vUv-vec2(0.,e)).r;vec2 s=vec2(hx,hy)*10.6*1.15;s/=1.+.35*length(s);t-=s;}normal=normalize(normal+TT*t.x+BB*t.y);}
#ifdef USE_MAP
if(uX<.5&&uFg<.5&&gHand<.5){float l=dot(texture2D(map,vUv).rgb,vec3(.33)),lx=dFdx(l),ly=dFdy(l);vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=sign(dt)*(lx*r1+ly*r2);normal=normalize(abs(dt)*normal+gr*.0010);}
#endif`)
      .replace('#include <aomap_fragment>', `{float a=clamp(gAO,0.,1.);vec3 ao=pow(vec3(a),mix(vec3(1.),vec3(.86,1.,1.05),gSkin));reflectedLight.indirectDiffuse*=mix(vec3(.3),vec3(1.),ao);reflectedLight.directDiffuse*=mix(vec3(.62),vec3(1.),ao);float ky=dot(normal,normalize(vec3(-.45,.55,.7)));reflectedLight.directDiffuse+=diffuseColor.rgb*(smoothstep(.12,.92,ky)*mix(.16,.02,gSkin*(1.-gFc))-.06*smoothstep(.1,-.5,ky))*uX*ao*mix(1.,.6,gCloth);}`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=mix(.05,.5,gGold);')
      .replace('#include <dithering_fragment>', `{vec3 V=normalize(vViewPosition);float f=1.-abs(dot(normal,V));vec3 rf=reflect(-V,normal);float e=smoothstep(-.1,.95,rf.y)*.42+smoothstep(.62,.9,abs(rf.x))*.22*step(-.3,rf.y)+smoothstep(.86,.97,rf.y*.7+rf.z*.5)*.45;
{float gx=gGold*uX*(1.-gHand),go=gGold-gx;gl_FragColor.rgb+=(diffuseColor.rgb*1.15+vec3(.08,.06,.03))*go*e*e*1.1*(.4+.6*gAO)-diffuseColor.rgb*vec3(.2,.25,.25)*go;}gl_FragColor.rgb+=gEye*vec3(.5,.55,.6)*smoothstep(.55,.8,rf.y)*.07;
{float g1=gGold*uX*(1.-gHand);vec3 gr=reflect(-V,normalize(vNormal));float up=smoothstep(-.2,.9,gr.y),hl=smoothstep(.8,.99,dot(gr,normalize(vec3(-.42,.68,.6))))+.5*smoothstep(.88,1.,dot(gr,normalize(vec3(.8,.2,.55))));vec3 L3=vec3(.3,.59,.11);float gd=dot(diffuseColor.rgb,L3),g0=dot(texture2D(map,vUv).rgb,L3),g2=dot(texture2D(map,vUv,3.).rgb,L3);gd=clamp(gd+(g0-g2)*1.1,0.,1.);vec3 gb=mix(vec3(.30,.12,.015),vec3(.86,.53,.12),smoothstep(.08,.42,gd));gb=mix(gb,vec3(1.08,.84,.36),smoothstep(.42,.74,gd));gb=mix(gb,diffuseColor.rgb*vec3(1.2,1.02,.7),.3);float bnd=.5+.5*sin(gr.y*3.4+gr.x*1.2+.5);vec3 G=gb*(.6+.38*up+.26*bnd)+hl*vec3(.7,.58,.3)*smoothstep(.1,.4,gd);gl_FragColor.rgb=mix(gl_FragColor.rgb,G*mix(.72,1.,gAO),g1*.88);}
gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuseColor.rgb*(.35+.65*gAO),mix(.16,.36,1.-max(uX,gHand))+gFc*.2+gEye*.35);gl_FragColor.rgb+=gSkin*vec3(.10,.035,.02)*pow(f,2.)*gAO;{float rl=smoothstep(.62,.86,f)*smoothstep(-.1,.45,normal.y*.7+abs(normal.x)*.6);gl_FragColor.rgb+=(diffuseColor.rgb*.75+.06)*rl*(.55-.35*gGold-.2*gCloth)*gAO*(1.-.6*max(gFc,uX*(1.-gHand)*gSkin*smoothstep(uFz.y-.03,uFz.y+.02,vR.y)));}
if(uFg>.5){vec3 L3=vec3(.3,.59,.11);float dl=dot(diffuseColor.rgb,L3)+.02,lt=dot(reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,L3)/dl,ky=dot(normal,normalize(vec3(-.4,.55,.72))),k=smoothstep(-.35,.95,ky);
vec3 b=gFg;float up=smoothstep(-.9,.8,normal.y);vec3 sh=mix(vec3(.60,.58,.72),vec3(1.),k);float s1=clamp(lt/1.05,.55,1.12);vec3 o=b*sh*mix(.86,1.04,up)*mix(.80,1.,smoothstep(.5,1.,s1))*1.05;
float hh=max(0.,dot(rf,normalize(vec3(-.35,.75,.55)))),h2=max(0.,dot(rf,normalize(vec3(.7,.35,.6))));o+=gGold*(vec3(1.,.86,.5)*(pow(hh,26.)*.38+pow(h2,40.)*.2)+b*smoothstep(.2,.95,rf.y)*.10);o+=(1.-gGold)*vec3(1.)*pow(hh,18.)*.07;
o+=(b*.7+.10)*smoothstep(.62,.95,f)*smoothstep(-.3,.6,normal.y*.6+abs(normal.x)*.7)*.42;vec3 q=max(o-.72,0.);o=min(o,.72)+.27*(1.-exp(-q/.34));gl_FragColor.rgb=o;}
if(uX>.5){float mx=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));if(mx>.6)gl_FragColor.rgb*=(.6+.4*(1.-exp(-(mx-.6)/.4)))/mx;}gl_FragColor.rgb*=uAm*mix(1.,1.06,uX);gl_FragColor.rgb+=uR*pow(f,3.)*uK*(.55+.45*normal.y)*(.4+.6*gAO)+uGl*(.1+f*f*.8);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.96,.88),uF*.55);}
#include <dithering_fragment>`);
  }; m.customProgramCacheKey = () => 'hero7'; return m;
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
    const i = (y * N + x) * 4; if (kind === 'gold') { const b = .5 + .5 * Math.sin(ry * 5.2 + rx * 1.6 + .4), t = Math.min(1, .1 + .62 * S(-.5, .95, ry) * (.55 + .45 * b) + .2 * S(.75, 1, r) + .9 * S(.86, .985, rx * -.42 + ry * .68 + rz * .6)), K = [[46, 22, 5], [142, 80, 16], [224, 148, 40], [255, 226, 150]], q = Math.min(2.999, t * 3), k = q | 0, f = q - k; for (let e = 0; e < 3; e++) d.data[i + e] = K[k][e] + (K[k + 1][e] - K[k][e]) * f; d.data[i + 3] = 255; continue; } d.data[i] = 255 * Math.min(1, l * 1.02 + w); d.data[i + 1] = 255 * Math.min(1, l + w * .96); d.data[i + 2] = 255 * Math.min(1, l * .97 + w * .88); d.data[i + 3] = 255;
  } g.putImageData(d, 0, 0); return new T.CanvasTexture(c); })());
const wm = (c, sh = 60, em) => c === '#e2a83a' ? WM.au || (WM.au = new T.MeshMatcapMaterial({ matcap: mcap('gold'), side: T.DoubleSide })) : WM[c + sh + (em || '')] || (WM[c + sh + (em || '')] = em && sh < 60 ? new T.MeshPhongMaterial({ color: c, shininess: sh, specular: '#443322', emissive: em, side: T.DoubleSide }) : new T.MeshMatcapMaterial({ color: new T.Color(c).multiplyScalar(sh > 50 ? 1.45 : 1.25), matcap: mcap(sh > 50 && !em ? 'metal' : 'soft'), side: T.DoubleSide }));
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
  if (k === 'mace') { A(() => lathe([[-.4, 0], [-.39, .035], [.6, .032], [.6, 0]]), '#3b2450', 40); for (const z of [-.42, -.16, .14, .52]) A(() => lathe([[z, .03], [z + .03, .052], [z + .06, .03]]), AU, 90); A(() => lathe([[.56, .04], [.6, .1], [.64, .115], [.67, .1], [.78, .15], [.89, .1], [.92, .115], [.96, .1], [1.02, .05], [1.1, .035], [1.24, 0]]), AU, 90); A(() => new T.OctahedronGeometry(.05, 1), '#8a3cc8', 120, '#3a1060', [0, .13, .78]); A(() => new T.OctahedronGeometry(.05, 1), '#8a3cc8', 120, '#3a1060', [0, -.13, .78]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(() => new T.ConeGeometry(.026, .09, 16).rotateZ(-Math.PI / 2).translate(.185, 0, .78).rotateZ(a), AU, 90); } }
  if (k === 'staff') { A(() => lathe([[-.7, 0], [-.69, .022], [.7, .024], [.7, 0]]), W, 20); for (const z of [-.7, -.2, .2, .62]) A(() => lathe([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => [z + .06 * (1 - Math.cos(i / 8 * Math.PI)) / 2, .021 + .019 * Math.sin(i / 8 * Math.PI)])), AU, 80); A(() => new T.TorusGeometry(.09, .02, 16, 48, 4.6).rotateZ(.9).rotateY(Math.PI / 2).translate(0, 0, .8), AU, 90); A(() => new T.SphereGeometry(.055, 32, 24).translate(0, 0, .8), '#6fc4ff', 120, '#1d6fd0'); }
  if (k === 'flute') { A(() => lathe([[-.24, 0], [-.24, .026], [-.2, .02], [.3, .026], [.36, .045], [.38, 0]]), '#8a4a20', 70); for (const z of [-.22, -.04, .14, .3]) A(() => lathe([[z, .022], [z + .015, .034], [z + .03, .022]]), AU, 90); }
  if (k === 'lotus') { A(() => lathe([[-.3, 0], [-.3, .011], [.12, .013], [.12, 0]]), '#4c7a45', 20);
    const petal = (len, wd, cup) => { const U = 10, V = 14, v = [], ix = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const t = j / V, u = i / U * 2 - 1, w = wd * Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .8) * (1 - .1 * t) + .002; v.push(u * w, cup * (t * t * .9 - .35 * t) + u * u * w * .55, t * len); } for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; ix.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    [[7, .15, .036, .3, '#f7dce4'], [8, .165, .042, .72, '#eeb4c6'], [9, .165, .044, 1.15, '#dd8fab']].forEach(([N, len, wd, t, col], r) => { for (let i = 0; i < N; i++) A(() => petal(len, wd, .05).rotateX(-t).rotateZ((i + r * .5) / N * 6.283).translate(0, 0, .115), col, 40); }); A(() => new T.SphereGeometry(.026, 20, 14).translate(0, 0, .145), '#e2b04a', 40); }
  if (k === 'fan') { const N = 14, SP = 2.5, arc = (r0, r1, y, amp = .008) => { const M = N * 6, v = [], ix = []; for (let i = 0; i <= M; i++) { const a = (i / M - .5) * SP, z = Math.abs((i / 6 % 1) * 2 - 1); [r0, r1].forEach(r => v.push(Math.sin(a) * r, y + (z - .5) * amp * r / .3, Math.cos(a) * r)); if (i < M) { const o = i * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); const q = g.toNonIndexed(); q.computeVertexNormals(); return q; };
    A(() => arc(.13, .385, 0), '#a83a5c', 40); for (const y of [.0016, -.0016]) { A(() => arc(.372, .392, y), AU, 90); A(() => arc(.335, .345, y), AU, 90); A(() => arc(.13, .15, y), AU, 90); A(() => arc(.2, .29, y * .8), '#c25a78', 40); }
    for (let i = 0; i <= N; i++) { const a = (i / N - .5) * SP; A(() => flat([[.0, .005], [.14, .006], [.36, .0035], [.36, -.0035], [.14, -.006], [0, -.005]], .0035).rotateY(a), i % N ? '#6b3a22' : AU, 40); } A(() => new T.SphereGeometry(.014, 20, 14), AU, 90); }
  if (k === 'bow') { const cv = s => new T.CatmullRomCurve3([[0, .0], [.2, .06], [.44, .02], [.62, -.13], [.72, -.12], [.78, -.03]].map(([z, y]) => new T.Vector3(0, -y, z * s))); for (const s of [1, -1]) { A(() => new T.TubeGeometry(cv(s), 40, .021, 14), AU, 90, '#3a2404'); for (const z of [.2, .44]) A(() => new T.SphereGeometry(.036, 20, 14).scale(.9, 1, 1.5).translate(0, z === .2 ? -.075 : -.03, z * s), AU, 100); A(() => new T.ConeGeometry(.028, .12, 18).rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(0, .02, .82 * s), AU, 100); } A(() => lathe([[-.09, .02], [-.08, .034], [.08, .034], [.09, .02]]), '#7a1f1f', 30); A(() => new T.CylinderGeometry(.004, .004, 1.3, 4).rotateX(Math.PI / 2).translate(0, .125, 0), '#fff6d0', 10, '#c8b060'); }
  if (k === 'bow') G.scale.setScalar(.88); return G;
}
// อาวุธปั้นจากภาพชีต
let _genv; const goldEnv = () => { // แสงสะท้อนห้องสตูดิโอโทนทอง
  if (_genv) return _genv; const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128); [[0, '#fff6d8'], [.22, '#ffe49a'], [.42, '#f2bc4c'], [.55, '#a8641a'], [.75, '#74400f'], [1, '#c98330']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(0, 0, 256, 128); x.filter = 'blur(5px)'; x.fillStyle = '#fffbea'; for (const [a, b, w, h] of [[30, 22, 34, 24], [118, 16, 22, 34], [196, 26, 40, 18]]) x.fillRect(a, b, w, h);
  _genv = new T.CanvasTexture(c); _genv.mapping = T.EquirectangularReflectionMapping; return _genv; };
const figWeapon = D => { const w = D.wpn; if (!w.o) { const [p, n, u, ix] = w.geo.split('|'), P = Float32Array.from(new Int16Array(b64(p)), v => v * w.m / 32767), g = new T.BufferGeometry(), im = new Image(), t = new T.Texture(im); w.ready = new Promise(r => { im.onload = () => { t.needsUpdate = true; r(); }; im.onerror = r; }); im.src = w.tex; t.flipY = false; t.anisotropy = 4; const tx = src => { const i = new Image(), q = new T.Texture(i), r0 = w.ready; w.ready = Promise.all([r0, new Promise(r => { i.onload = () => { q.needsUpdate = true; r(); }; i.onerror = r; })]); i.src = src; q.flipY = false; q.wrapS = T.RepeatWrapping; q.anisotropy = 4; return q; }; g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b64(n)), 3, true)); g.setAttribute('uv', new T.BufferAttribute(new Uint16Array(b64(u)), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(b64(ix)), 1)); w.o = [g, new T.MeshPhongMaterial({ map: t, emissiveMap: t, emissive: '#464646', color: '#8a8a8a', shininess: 60, specular: '#6a5020', side: T.DoubleSide })]; if (w.pl) w.o[1] = new T.MeshPhongMaterial({ map: t, emissiveMap: t, emissive: '#343434', color: '#dcdcdc', shininess: 46, specular: '#4c4636', side: T.DoubleSide }); if (w.mt) w.o[1] = new T.MeshPhongMaterial({ map: t, emissiveMap: t, emissive: '#4a4540', color: '#ece6da', shininess: 16, specular: '#241d10', side: T.DoubleSide }); if (w.nm) { /* กระบองปั้นนูน: ทองสะท้อนแสงจริง */ t.wrapS = T.RepeatWrapping; w.o[1] = new T.MeshPhongMaterial({ map: t, normalMap: tx(w.nm), specularMap: tx(w.sp), emissiveMap: t, emissive: '#2e2820', color: '#f4efe6', shininess: 38, specular: '#a88a4c', envMap: goldEnv(), combine: T.MixOperation, reflectivity: .36 }); } } const G = new T.Group(), m = new T.Mesh(...w.o); m.castShadow = true; G.add(m); return G; };
const TIP = { spear: 1.5, sword: 1.05, club: .95, mace: 1.1, staff: .85, fan: .38, lotus: .2, flute: .36, bow: 0, kratip: .2 };
const GRIP = { spear: 1, staff: 1 }; // จับสองมือ
const V3a = new T.Vector3(), GP = [.088, -.027, 0], GF = [.083, -.031, 0], _tq = new T.Quaternion(), _tz = new T.Vector3(), _tx = new T.Vector3(), _tp = new T.Vector3(), _td = new T.Vector3(), _ty = new T.Vector3();
// ตัวละครมี 2 แบบ: แบบใหม่ (id+'2') และแบบคลาสสิก ผู้เล่นเลือกได้
const heroData = id => window.CLASSIC ? HD[id] || HD[id + '2'] : HD[id + '2'] || HD[id];
class Model {
  constructor(id, opt = {}) {
    const D = this.D = heroData(id); this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt); this.root.scale.setScalar(this.B.h);
    this.mirror = false; this.flash = 0; this.time = Math.random() * 5; this.lift = 0; this.wp = H[id].wp; this.bow = this.wp === 'bow'; this.amb = new T.Color('#ffffff'); this.glow = new T.Color(0, 0, 0); this.st = STYLE[id] || {};
    this.bk = 0; this.mo = 0; this.mw = 0; this.nb = 1 + Math.random() * 3; this.spk = null; this.wn = 0; this.mat = heroMat(D, { ...opt, open: id === 'hanu' || id === 'thot', rim: H[id].fx, glow: this.glow, amb: this.amb }); const bones = D.inv.map(() => { const b = new T.Bone(); b.matrixAutoUpdate = false; return b; }), m = this.mesh = new T.SkinnedMesh(D.g, this.mat); m.frustumCulled = false; m.castShadow = true; m.bindMode = 'detached'; m.bind(new T.Skeleton(bones, D.inv), new T.Matrix4()); this.tilt.add(m); this.bones = bones; this.geo = D.g; if (D.x && window.HERO_LINE) { const l = this.line = new T.SkinnedMesh(D.g, lineMat(D, this.mat.userData.u, opt.shadow)); l.frustumCulled = false; l.bindMode = 'detached'; l.bind(m.skeleton, m.bindMatrix); this.tilt.add(l); }
    this.L = new Float32Array(NJ * 4); this.F = new Float32Array(NJ * 4); this.G = new Float32Array(NJ * 4); this.Q = JN.map(() => new T.Quaternion()); this.P = JN.map(() => new T.Vector3()); this.fr = new Float32Array(4); this.fz = new Float32Array(4); this.bl = 0; this.bt = .1; this.pt = 0; this.key = ''; this.rec = [0, 0, 0, 0]; this.rv = [0, 0, 0, 0]; this.wa = .3; this.ph = Math.random();
    if (D.props) for (const q in D.props) figWeapon({ wpn: D.props[q] }); if (this.wp) { this.W = D.wpn ? figWeapon(D) : weapon(this.wp); this.bsg = D.wpn && D.wpn.s || [.12, .66, -.66]; this.W.traverse(o => { if (o.isMesh) o.frustumCulled = false; }); if (opt.shadow) this.W.traverse(o => { if (o.isMesh) o.material = wm('#2a1145', 30, '#3a1070'); }); this.tilt.add(this.W); this.wd = new T.Vector3(0, 0, 1); this.wx = new T.Vector3(1, 0, 0);
      if (this.bow) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(9), 3)); this.str = new T.Line(g, new T.LineBasicMaterial({ color: '#fff3c4' })); this.str.frustumCulled = false; this.tilt.add(this.str); this.arw = new T.Group(); const s = new T.Mesh(GEO.y, wm('#c99a4a', 60)); s.scale.set(.009, .95, .009); s.rotation.x = Math.PI / 2; s.position.z = .47; const h = new T.Mesh(GEO.c, wm('#ffe9a0', 90, '#a07820')); h.scale.set(.03, .11, .03); h.rotation.x = Math.PI / 2; h.position.z = .98; this.arw.add(s, h); this.arw.visible = false; this.tilt.add(this.arw); } }
    this.sim = D.ch.map(c => ({ c, p: c.p.map(v => v.clone()), o: c.p.map(v => v.clone()), n: 0 })); this.tw = new T.Vector3(); this.snap(POSES.stand);
  }
  // เลือกคลิปและเฟรมจากท่าที่ระบบต่อสู้สั่ง
  pick(P, dt) {
    let c, f, b = .12, wa = .2; const n = P.n;
    if (n) { const a = ANIMS[n]; c = CLIP[a.c || n]; const r1 = Math.min(c.h, a.at * 30 * 3.1 + 3), r2 = Math.min(c.N - 1 - c.h, (a.d - a.at) * 30 * 2.6 + 4), q = P.q; f = q < 1 ? c.h - r1 * (1 - (P.an ? q ** 1.35 : q)) : c.h + r2 * (1 - (1 - Math.min(1, q - 1)) ** 1.4); if (!P.an) f += Math.sin(this.time * 60) * .12; b = a.at < .16 ? .055 : .08; wa = a.w[0] + (a.w[1] - a.w[0]) * c01(q * 1.3 - .3); if (q > 1.6) wa += (.2 - wa) * c01((q - 1.6) / .4); }
    else { const s = PCLIP[P.f], st = this.st; let nm = s ? s[0] : P.f, sp = s ? s[1] : 1; if (nm === 'pose') nm = (SHOW[this.id] || {}).b || st.stand; if (nm === 'idle' || nm === '*') nm = st.idle; else if (nm === 'stand') nm = st.stand; else if (nm === 'win') nm = st.win; else if (nm === 'walk') nm = st.walk || 'walk'; c = CLIP[nm]; b = s ? s[2] : .16; if (P.f === 'idle') sp = 1.15; if (P.f === 'walk') sp *= this.wk || 1; if (c.loop) { this.lp = (this.lp || 0) + dt * 30 * sp; f = ((this.lp % c.N) + c.N) % c.N; if (f >= c.N) f = 0; } else f = Math.min(P.f === 'air' ? 27 : c.N - 1.001, this.pt * 30 * sp + (P.f === 'jump' ? 8 : 0)); if (P.f === 'jump' && this.lift > 0) f = Math.min(f, c.h + 2 + 4 * c01(this.pt * 1.6)); wa = P.f === 'block' ? .1 : P.f === 'power' || P.f === 'cast' ? .5 : P.f === 'raise' || P.f === 'win' ? .8 : .18; }
    return [c, f, b, wa, (n || P.f) + (c.loop ? c.n : '')];
  }
  // อ่านเฟรมคลิปแบบเส้นโค้ง (Catmull-Rom) ความเร็วข้อต่อจึงต่อเนื่อง ไม่กระตุกตามเฟรมต้นฉบับ
  frame(c, f, o) {
    const N = c.N, i = Math.max(0, Math.floor(f)) % N, t = f - Math.floor(f), W = c.loop ? k => (k + N) % N : k => Math.max(0, Math.min(N - 1, k)), I = [W(i - 1), i, W(i + 1), W(i + 2)], t2 = t * t, t3 = t2 * t, w = [(-t3 + 2 * t2 - t) / 2, (3 * t3 - 5 * t2 + 2) / 2, (-3 * t3 + 4 * t2 + t) / 2, (t3 - t2) / 2], q = c.q, B = i * NJ * 4;
    for (let b = 0; b < NJ; b++) { const b4 = b * 4; let x = 0, y = 0, z = 0, u = 0; for (let k = 0; k < 4; k++) { const A = I[k] * NJ * 4 + b4, s = q[A] * q[B + b4] + q[A + 1] * q[B + b4 + 1] + q[A + 2] * q[B + b4 + 2] + q[A + 3] * q[B + b4 + 3] < 0 ? -w[k] : w[k]; x += q[A] * s; y += q[A + 1] * s; z += q[A + 2] * s; u += q[A + 3] * s; } const l = 1 / Math.sqrt(x * x + y * y + z * z + u * u || 1); o[b4] = x * l; o[b4 + 1] = y * l; o[b4 + 2] = z * l; o[b4 + 3] = u * l; }
    for (let k = 0; k < 4; k++) this.fr[k] = c.r[I[0] * 4 + k] * w[0] + c.r[I[1] * 4 + k] * w[1] + c.r[I[2] * 4 + k] * w[2] + c.r[I[3] * 4 + k] * w[3];
  }
  update(dt, P) {
    let sh = null; if (P && P.f === 'pose') { sh = SHOW[this.id] || null; if (sh && sh.f) P = POSES[sh.f]; } if (sh) this.sh = sh; this.sk = c01((this.sk || 0) + (sh ? 1 : -1) * dt * (dt < .001 ? 1e6 : 4)); 
    if (!P || (!P.n && !PCLIP[P.f] && !CLIP[P.f] && !['idle', 'stand', 'win', 'pose'].includes(P.f))) { window.__bad = (window.__bad || 0) + 1; P = POSES.idle; }
    this.time += dt; this.pt += dt; let [c, f, b, wa, key] = this.pick(P, dt);
    let cut = 0; if (key !== this.key) { if (this.key) cut = 1; this.key = key; this.pt = dt; const k = KICKB[P.f]; if (k) for (let i = 0; i < 4; i++) this.rv[i] += k[i] * 2.4; if (c.loop && P.f !== 'hit') this.lp = P.f === 'idle' ? this.ph * c.N : 0; [c, f, b, wa, key] = this.pick(P, 0); }
    else if (P.n && this.lq > P.q + .3) cut = 1; this.lq = P.q;
    const L = this.L, D = this.D, C = this.C || (this.C = new Float32Array(NJ * 4)), cf = this.cf || (this.cf = new Float32Array(4)); this.frame(c, f, L);
    if (D.dress) { if (!this.sl) { this.sl = new Float32Array(NJ * 4); const t = this.fr.slice(); this.frame(CLIP.stand_lady, 0, this.sl); this.fr.set(t); } const lie = P.f === 'fall' || P.f === 'down' || P.f === 'getup' || P.f === 'air' ? .25 : .52; for (const i of [13, 14, 16, 17]) qlerp(L, i * 4, L, i * 4, this.sl, i * 4, lie); }
    this.join(L, C, cf, cut, b, dt);
    // แรงสะบัดแบบสปริง
    { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let s = 0; s < n; s++) for (let i = 0; i < 4; i++) { this.rv[i] += (-this.rec[i] * 190 - this.rv[i] * 15) * h; this.rec[i] = Math.max(-.7, Math.min(.7, this.rec[i] + this.rv[i] * h)); } }
    this.solve(P, dt, wa); this.weap(P, dt); if (this.D.cg && !this.opt.shadow) this.chestRay(dt); this.cloth(dt); this.flash = Math.max(0, this.flash - dt * 6); this.mat.userData.u.uF.value = this.flash; this.face(P, dt);
  }
  // เชื่อมท่าแบบรักษาความเร็วเดิม (inertialization): ส่วนต่างระหว่างท่าเก่า-ใหม่ค่อย ๆ สลายตามเส้นโค้งกระตุกต่ำสุด
  join(L, C, cf, cut, b, dt) {
    const S = this.jn || (this.jn = { x: new Float32Array(NJ * 3), v: new Float32Array(NJ * 3), w: new Float32Array(NJ * 3), P: new Float32Array(NJ * 4), q: new Float32Array(NJ * 4), t: new Float32Array(4), e: new Float32Array(4), a: new Float32Array(3), rx: new Float32Array(4), rv: new Float32Array(4), rw: new Float32Array(4), rP: new Float32Array(4), x0: new Float32Array(NJ * 3), r0: new Float32Array(4), T: .2, t0: 0, on: 0, pend: 0 }), { x, v, w, t, e, a } = S, h = Math.max(dt, 1e-4);
    if (!S.on) { x.fill(0); v.fill(0); w.fill(0); S.rx.fill(0); S.rv.fill(0); S.rw.fill(0); S.pend = 0; cut = 0; }
    if (cut) { S.T = Math.max(.125, b * 2.3); S.t0 = 0; S.pend = 1; for (let i = 0; i < NJ; i++) { for (let k = 0; k < 3; k++) a[k] = w[i * 3 + k] * h; qexp(e, a, 0); qmul(t, 0, e, 0, C, i * 4); qdiv(e, t, 0, L, i * 4); qlog(x, i * 3, e); for (let k = 0; k < 3; k++) v[i * 3 + k] = 0; } S.x0.set(x); for (let k = 0; k < 4; k++) { S.r0[k] = S.rx[k] = cf[k] + S.rw[k] * h - this.fr[k]; S.rv[k] = 0; } }
    else { if (S.pend) { S.pend = 0; for (let i = 0; i < NJ; i++) { qdiv(e, L, i * 4, S.P, i * 4); qlog(a, 0, e); for (let k = 0; k < 3; k++) v[i * 3 + k] = Math.max(-9, Math.min(9, w[i * 3 + k] - a[k] / h)); } for (let k = 0; k < 4; k++) S.rv[k] = Math.max(-3, Math.min(3, S.rw[k] - (this.fr[k] - S.rP[k]) / h)); }
      S.t0 += dt; const T = S.T, u = Math.min(1, S.t0 / T), u3 = u * u * u, A = 1 - u3 * (10 - 15 * u + 6 * u * u), B = T * (u - u3 * (6 - 8 * u + 3 * u * u)); for (let i = 0; i < NJ * 3; i++) x[i] = u < 1 ? S.x0[i] * A + v[i] * B : 0; for (let k = 0; k < 4; k++) S.rx[k] = u < 1 ? S.r0[k] * A + S.rv[k] * B : 0; }
    S.q.set(C); for (let i = 0; i < NJ; i++) { qexp(e, x, i * 3); qmul(C, i * 4, e, 0, L, i * 4); if (dt < .002) w[i * 3] = w[i * 3 + 1] = w[i * 3 + 2] = 0; else if (S.on) { qdiv(e, C, i * 4, S.q, i * 4); qlog(w, i * 3, e); for (let k = 0; k < 3; k++) w[i * 3 + k] = Math.max(-16, Math.min(16, w[i * 3 + k] / h)); } }
    for (let k = 0; k < 4; k++) { const n = this.fr[k] + S.rx[k]; S.rw[k] = S.on && dt > .002 ? (n - cf[k]) / h : 0; cf[k] = n; } S.P.set(L); S.rP.set(this.fr); S.on = 1;
  }
  // สีหน้า: กระพริบตา หลับตาตอนเจ็บ อ้าปากตอนออกแรง/พูด หายใจ
  // เริ่มพูด: k = ชื่อไฟล์เสียง (ไม่มีก็ได้) d = เวลาประมาณเมื่อปิดเสียง
  speak(k, d, look = 0) { this.look = look; this.quiet = look ? this.time + d + 2 : 0; this.spk = { k, d, t: 0 }; }
  face(P, dt) {
    const u = this.mat.userData.u, f = P.f, t = this.time; this.nb -= dt; if (this.nb < -.17) this.nb = 1.4 + Math.random() * 3.4; let b = this.nb < 0 ? Math.sin(-this.nb / .17 * Math.PI) : 0, m = 0;
    if (f === 'hit' || f === 'hit2' || f === 'hit3' || f === 'air' || f === 'fall') { b = Math.max(b, .85); m = .55; } else if (f === 'down') b = 1; else if (f === 'stun') { b = .55; m = .25; } else if (P.an) m = this.quiet > t ? .1 : P.q > .5 && P.q < 1.6 ? .75 : .1; else if (f === 'power' || f === 'raise') m = .6; else if (f === 'win') m = .22; else if (f === 'idle' && this.wn > 2) m = .16 + .1 * Math.sin(t * 5); if (f === 'flute') { b = Math.max(b, .9); m = 0; }
    const op = this.D.rig || this.D.fc && this.D.fc.bk && (this.id === 'hanu' || this.id === 'thot'), S = this.spk; let wd = 0, sp = false;
    if (S) { S.t += dt; const v = S.k ? Snd.lip(S.k) : null; if (v) { S.on = 1; sp = true; m = v[0]; wd = v[1]; } else if (v === null && (S.on || S.t > S.d)) this.spk = null; else { sp = true; const q = S.t * 9.6, r = Math.sin(q * .23 + S.d) * .5 + Math.sin(q * .37) * .5; m = v === 0 ? 0 : Math.pow(Math.abs(Math.sin(q)), .8) * (.5 + .32 * r) * (Math.sin(q * .19 + 1) > -.86 ? 1 : 0); wd = Math.sin(q * .41 + 2) * .8; if (v === 0) S.t -= dt; } if (f === 'hit' || f === 'hit2' || f === 'hit3' || f === 'air' || f === 'fall') m = Math.max(m, .55); }
    if (op) { const lo = this.D.rig ? -1 : this.id === 'thot' ? -.9  : -.95; m = sp ? lo + (.55 - lo) * Math.min(1, m * 1.25) : m > .3 ? m * .7 : f === 'idle' || f === 'stand' || f === 'walk' || f === 'block' ? lo * (this.D.rig ? this.D.rig.r : .55) : this.D.rig && this.D.rig.r > .9 ? -.75 : 0; }
    this.mw += (wd - this.mw) * (1 - Math.exp(-dt * 16)); if (this.shut) b = 1; this.bk += (b - this.bk) * Math.min(1, dt * 34); { const r = m > this.mo ? 26 : 17, a = this.mx = (this.mx || 0) + (m - (this.mx || 0)) * (1 - Math.exp(-dt * r * 1.6)); this.mo += (a - this.mo) * (1 - Math.exp(-dt * r * 1.6)); } u.uBk.value = this.bk; u.uMo.value = this.mo; u.uMw.value = this.mw; u.uCs.value.w = .0045 * Math.sin(t * (this.wn > 2 ? 4.6 : 2.3)) * (this.wn > 2 ? 1.6 : 1);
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
    const rm = this.rm = (this.rm || 0) + ((P.ram ? 1 : 0) - (this.rm || 0)) * (1 - Math.exp(-dt * 18));
    for (let i = 0; i < NJ; i++) { const k = PAR[i]; if (k < 0) for (let n = 0; n < 4; n++) G[n] = C[n]; else qmul(G, i * 4, G, k * 4, C, i * 4); if (i === 1) this.turn(1, r[0] * .5 - sky * .5 + rm * .46, r[1] * .5); else if (i === 2) this.turn(2, r[0] * .5 - sky * .5 + rm * .46, r[1] * .5); else if (i === 3 && rm > .01) this.turn(3, rm * .36, 0); else if (i === 4) { const k = this.spw = (this.spw || 0) + ((this.spk ? 1 : 0) - (this.spw || 0)) * Math.min(1, dt * 6); this.turn(4, r[2] - r[0] * .3 - k * (Math.max(0, this.mo) * .09 - .03), r[3] + k * Math.sin(this.time * 2.1) * .07); } }
    for (let i = 0; i < NJ; i++) { qmul(t, 0, G, i * 4, D.al, i * 4); Q[i].set(t[0], t[1], t[2], t[3]); }
    // เงยหน้ามองคู่ต่อสู้: จำกัดการก้มหัวขณะยืนสู้
    { const lie = P.ram || ['down', 'fall', 'air', 'getup', 'flute', 'stun', 'spinjump'].includes(P.f), up = _v.set(0, 1, 0).applyQuaternion(Q[2]).y; this.hk = (this.hk || 0) + ((lie ? 0 : 1) - (this.hk || 0)) * (1 - Math.exp(-dt * 12)); const f = _v.set(0, 0, 1).applyQuaternion(Q[4]), want = this.id === 'thot' ? 0 : -.1, h = Math.hypot(f.x, f.z);
      if (this.look && this.spw > .02 && !lie && h > .15) { let d = this.look - Math.atan2(f.x, f.z); d = Math.atan2(Math.sin(d), Math.cos(d)); d = Math.max(-.95, Math.min(.95, d)) * this.spw; _w.set(0, 1, 0); Q[3].premultiply(_q.setFromAxisAngle(_w, d * .45)); Q[4].premultiply(_q.setFromAxisAngle(_w, d)); f.set(0, 0, 1).applyQuaternion(Q[4]); }
      if (f.y < want && h > .15) { const g = Math.min(1, (Math.asin(want) - Math.asin(Math.max(-1, f.y)))) * this.hk * c01((up - .35) / .3) * .92; _w.set(-f.z / h, 0, f.x / h); Q[3].premultiply(_q.setFromAxisAngle(_w, g * .4)); Q[4].premultiply(_q.setFromAxisAngle(_w, g)); }
      this.hy = (this.hy || 0) + ((P.f === 'power' ? 1 : 0) - (this.hy || 0)) * (1 - Math.exp(-dt * 10)); if (this.hy > .01) { f.set(0, 0, 1).applyQuaternion(Q[4]); const g = -Math.atan2(f.x, f.z) * this.hy * .92; _w.set(0, 1, 0); Q[3].premultiply(_q.setFromAxisAngle(_w, g * .5)); Q[4].premultiply(_q.setFromAxisAngle(_w, g)); } }
    const sk = this.sk * this.sk * (3 - 2 * this.sk), sh = sk > .001 ? this.sh : null; if (sh) this.show1(sh, sk);
    if (this.id === 'suriya') this.lean(P, dt);
    this.fk(); if (sh) this.show2(sh, sk); if (this.id === 'suriya') this.limp(); if (an && an.kneel) this.kneel(c01(P.q * 2.2) * (P.q > 1.6 ? (2 - P.q) / .4 : 1));
    // วางเท้าให้แตะพื้นพอดี (หรือส่วนที่ต่ำสุดของตัวตอนล้ม)
    let lo = 9; const z = (i, h) => { lo = Math.min(lo, p[i].y - h); }; z(15, R[15].y); z(18, R[18].y); for (const [i, q] of [[15, D.tN], [18, D.tF]]) { _v.copy(q).sub(R[i]).applyQuaternion(Q[i]).add(p[i]); lo = Math.min(lo, _v.y - q.y); } z(0, .15); z(4, .1); z(2, .17); z(8, .05); z(12, .05); z(14, .07); z(17, .07); z(7, .05); z(11, .05);
    const air = this.lift > 0 ? this.lift : Math.min(.5, this.cf[3] * D.L * .6), dx = this.cf[0] * D.L, dz = this.cf[2] * D.L, loose = this.lift > 0 || FREE.has(P.f); let dy = air - lo;
    if (this.jn.fy === undefined || this.jn.fresh !== this.ft) this.dyS = dy; this.dyS = loose ? dy : this.dyS + (dy - this.dyS) * (1 - Math.exp(-dt * 24)); dy = this.dyS; this.jn.fy = 0; for (const v of p) { v.y += dy; v.x += dx; v.z += dz; }
    { const J = P.f === 'jump' && this.lift > 0, vy = this.vy || 0, tk = J ? Math.exp(-(((vy + .6) / 3.4) ** 2)) : 0, k = this.jk = (this.jk || 0) + (tk - (this.jk || 0)) * (1 - Math.exp(-dt * 16)); if (k > .01) { const sp = J ? c01(-vy / 6) : 0;
      this.ik(13, 14, 15, _fa.copy(p[15]).add(_v.set(0, D.L * .42, D.L * .22).multiplyScalar(k))); this.ik(16, 17, 18, _fa.copy(p[18]).add(_v.set(0, D.L * .2, -D.L * .3).multiplyScalar(k))); _cr.set(1, 0, 0).applyQuaternion(Q[0]); Q[15].premultiply(_q.setFromAxisAngle(_cr, .35 * k)); Q[18].premultiply(_q.setFromAxisAngle(_cr, .75 * k));
      const S = [[6, 7, 8, -1], [10, 11, 12, 1]]; for (const [a, b, c, m] of S) this.ik(a, b, c, _fa.copy(p[c]).add(_v.set(m * D.L * .24, D.L * (.2 + .3 * sp), -D.L * .06).applyQuaternion(Q[2]).multiplyScalar(k))); } }
    if (sh) this.show3(sh, sk);
    this.feet(P, dt, loose);
    this.wa += (wa - this.wa) * (1 - Math.exp(-dt * 26));
  }
  // เท้า: ก้าวตามระยะที่เดินจริง ยึดพื้นตอนยืน ก้าวตามเมื่อตัวเลื่อน ไม่ไถล ไม่จมพื้น
  feet(P, dt, loose) {
    const p = this.P, Q = this.Q, R = this.D.R, LL = this.D.L, h = Math.min(dt, .05), rt = this.root; rt.updateMatrix(); const M = _m2.copy(this.fix ? rt.matrix : ONEM), I = _m3.copy(M).invert(), sc = this.fix ? rt.scale.x : 1, px = this.fix ? rt.position.x : 0;
    let F = this.ft; if (F && Math.abs(px - F.px) > .7) F = null; const fresh = !F; if (!F) F = this.ft = { px, ph: 0, gw: 0, drop: 0, f: [0, 1].map(() => ({ m: 0, l: new T.Vector3(), a: new T.Vector3(), o: new T.Vector3(), p: new T.Vector3(), d: new T.Vector3(), t: 0, k: 0, fl: 0 })) }; this.jn.fresh = F; const vr = dt > 0 ? (px - F.px) / Math.max(dt, .001) : 0; F.px = px;
    const gait = P.f === 'walk' && !loose, gv = this.gv || 0; F.gw += ((gait ? 1 : 0) - F.gw) * (1 - Math.exp(-h * (gait ? 16 : 13))); if (F.gw < .01) F.gw = 0;
    // ทิศเดินในกรอบของตัวละคร
    const e = LL * (this.D.dress ? .62 : this.D.fc && this.D.fc.bk ? 1 : .8), duty = .44, fw = _cf.set(gv < 0 ? -1 : 1, 0, 0); if (this.fix) fw.applyQuaternion(_q2.copy(rt.quaternion).invert()); fw.y = 0; fw.normalize(); if (gait) F.ph = (F.ph + Math.abs(gv) / sc * duty / e * h) % 1;
    const w0 = R[13].x - R[16].x; let need = 0; const T2 = [];
    [[13, 14, 15, 0], [16, 17, 18, 1]].forEach(([a, b, c, n]) => {
      const f = F.f[n], g = R[c].y, an = f.a.copy(p[c]); let pit = 0, lft = 0; an.y = Math.max(g, an.y);
      if (F.gw > 0) { const s = (F.ph + n * .5) % 1, tgt = _u; let z, y = 0; if (s < duty) { z = .5 - s / duty; pit = z > .3 ? -(z - .3) * 1.1 : z < -.1 ? (-.1 - z) * .75 : 0; } else { const u = (s - duty) / (1 - duty), u2 = u * u, u3 = u2 * u, k = 3 * u2 - 2 * u3, m = -(1 - duty) / duty * .8, q = Math.sin(Math.PI * u); z = k - .5 + m * (u3 - 2 * u2 + u + u3 - u2); y = q * q * LL * .3; pit = .3 - .52 * k + .5 * q * q * (1 - u); } if (_cr.set(0, 0, 1).dot(fw) < 0) pit = -pit * .5;
        tgt.set(p[0].x + R[c].x * .92, g + y, p[0].z).addScaledVector(fw, z * e); an.lerp(tgt, F.gw); lft = y; }
      const des = f.d.copy(an).applyMatrix4(M), up = an.y - g, fast = Math.abs(vr) > 4.5, free = loose || fast || up > LL * .12 || (gait && F.gw > .5), out = f.p;
      if (fresh) { f.m = free ? 0 : 1; f.l.copy(des); f.o.set(0, 0, 0); f.fl = free ? 0 : 1; }
      if (f.m && free) { f.o.copy(out).sub(des); f.m = 0; f.k = 0; }
      if (f.m === 0) { f.o.multiplyScalar(Math.exp(-h * (loose ? 26 : 17))); if (!free) { f.m = 1; f.l.copy(des).add(f.o); f.k = 0; f.oy = f.l.y; } else out.copy(des).add(f.o); }
      if (f.m) { const oth = F.f[1 - n]; const ds = Math.hypot(des.x - f.l.x, des.z - f.l.z); if (!f.k && ds > (P.n ? .1 : .055) * sc && (!oth.k || oth.t > .55 || ds > .24 * sc)) { f.k = 1; f.t = 0; f.s = f.s || new T.Vector3(); f.s.copy(f.l); f.T = P.n ? .14 : .24; f.h = Math.min(.09, .025 + ds * .28) * sc; }
        if (f.k) { f.t += h / f.T; const u = Math.min(1, f.t), k = u * u * u * (u * (u * 6 - 15) + 10); f.l.x = f.s.x + (des.x - f.s.x) * k; f.l.z = f.s.z + (des.z - f.s.z) * k; lft = Math.sin(Math.PI * u) ** 1.3 * f.h / sc; if (u >= 1) f.k = 0; }
        const gy = g * sc; f.oy = (f.oy === undefined ? gy : f.oy) + (gy - (f.oy === undefined ? gy : f.oy)) * (1 - Math.exp(-h * 22)); f.l.y = gy; out.set(f.l.x, f.oy + lft * sc, f.l.z); }
      const to = (n ? _fb : _fa).copy(out).applyMatrix4(I); if (!loose) to.y = Math.max(g, to.y); T2.push(to);
      // ฝ่าเท้าราบเมื่อเหยียบพื้น
      const fw2 = loose ? 0 : gait ? F.gw : c01(1 - (to.y - g) / (LL * .16)); f.fl += (fw2 - f.fl) * (1 - Math.exp(-h * 20)); if (f.fl > .01) { const u = _v.set(0, 1, 0).applyQuaternion(Q[c]); _q.setFromUnitVectors(u, _w.set(0, 1, 0)); Q[c].premultiply(_q2.set(0, 0, 0, 1).slerp(_q, f.fl)); }
      f.pi = (f.pi || 0) + (pit * F.gw - (f.pi || 0)) * (1 - Math.exp(-h * 30)); if (Math.abs(f.pi) > .005) { _cr.set(1, 0, 0).applyQuaternion(Q[c]); _cr.y = 0; Q[c].premultiply(_q.setFromAxisAngle(_cr.normalize(), f.pi)); if (!loose) to.y += Math.max(0, Math.abs(f.pi)) * .075; }
      const l = (p[a].distanceTo(p[b]) + p[b].distanceTo(p[c])) * .965, hx = Math.hypot(to.x - p[a].x, to.z - p[a].z), mh = Math.sqrt(Math.max(.0004, l * l - Math.min(l * l, hx * hx))); need = Math.max(need, p[a].y - to.y - mh);
    });
    // สะโพกยุบให้ขาไปถึงพื้น + ยุบรับแรงตอนลงพื้น
    if (loose) need = 0; F.drop += (Math.min(LL * .34, need) - F.drop) * (1 - Math.exp(-h * 26)); if (this.land) { F.lv = 1.5; this.land = 0; } if (F.lv || F.ls) { F.lv = (F.lv || 0) + (-(F.ls || 0) * 210 - (F.lv || 0) * 21) * h; F.ls = (F.ls || 0) + F.lv * h; if (Math.abs(F.ls) < .0005 && Math.abs(F.lv) < .01) F.ls = F.lv = 0; }
    const bob = F.gw ? LL * .035 * Math.cos(F.ph * 12.566) * F.gw : 0, dn = F.drop + (loose ? 0 : Math.max(-.02, F.ls || 0)) - bob + (this.id === 'suriya' && F.gw ? LL * .075 * Math.max(0, Math.sin(F.ph * 6.2832)) * F.gw : 0); if (dn) for (let i = 0; i < NJ; i++) if (i < 13 || i === 13 || i === 16) p[i].y -= dn;
    if (dn) { p[14].y -= dn; p[17].y -= dn; } if (!loose || F.f.some(f => f.o.lengthSq() > 1e-6)) { this.ik(13, 14, 15, T2[0]); this.ik(16, 17, 18, T2[1]); }
  }
  fk() { const p = this.P, R = this.D.R; p[0].set(0, R[0].y, 0); for (let i = 1; i < NJ; i++) { const k = PAR[i]; p[i].copy(R[i]).sub(R[k]).applyQuaternion(this.Q[k]).add(p[k]); } }
  sub(a) { const p = this.P, R = this.D.R; for (const i of a) { const k = PAR[i]; p[i].copy(R[i]).sub(R[k]).applyQuaternion(this.Q[k]).add(p[k]); } }
  // แก้ข้อต่อ 2 ท่อนให้ปลายไปถึงเป้า
  show1(S, k) { const Q = this.Q, r = (i, e, w) => { const z = _v.set(0, 0, 1).applyQuaternion(Q[0]).setY(0).normalize().clone(), x = new T.Vector3(z.z, 0, -z.x), y = new T.Vector3(0, 1, 0); Q[i].premultiply(_q.setFromAxisAngle(x, e[0] * w)).premultiply(_q.setFromAxisAngle(z, e[2] * w)).premultiply(_q.setFromAxisAngle(y, e[1] * w)); };
    const b = Math.sin(this.time * 1.7) * .012, C = S.c || [0, 0, 0], H = S.h || [0, 0, 0]; r(1, C, .5 * k); for (const i of [2, 5, 6, 7, 8, 9, 10, 11, 12]) r(i, C, k); r(3, [C[0] + H[0] * .4, C[1] + H[1] * .4, C[2] * .6 + H[2] * .4], k); r(4, [C[0] * .4 + H[0] + b, C[1] + H[1], C[2] * .3 + H[2]], k); if (!S.f) { const f = _v.set(0, 0, 1).applyQuaternion(Q[4]), g = (.12 + H[1] - Math.atan2(f.x, f.z)) * k * .9; _w.set(0, 1, 0); Q[3].premultiply(_q.setFromAxisAngle(_w, g * .5)); Q[4].premultiply(_q.setFromAxisAngle(_w, g)); } }
  show2(S, k) { const q = this.Q[2], p = this.P, br = Math.sin(this.time * 1.7) * .006, g = (a, y = 0) => new T.Vector3(a[0], a[1] + y, a[2]).applyQuaternion(q).add(p[2]), v = a => new T.Vector3(...a).applyQuaternion(q); if (S.N) this.ik(6, 7, 8, g(S.N, br), k, v(S.eN)); if (S.F) this.ik(10, 11, 12, g(S.F, br), k, v(S.eF)); }
  show3(S, k) { const p = this.P, L = (a, h, e, o) => o && this.ik(a, h, e, p[e].clone().add(_v.set(o[0], o[1], o[2]).applyQuaternion(this.Q[0]).multiplyScalar(k)), 1, o[1] ? new T.Vector3(a === 13 ? -.5 : .5, .3, 1).applyQuaternion(this.Q[0]) : null); L(13, 14, 15, S.lN); L(16, 17, 18, S.lF); }
  ik(a, b, c, to, k = 1, pv = null) {
    const p = this.P, Q = this.Q, l1 = p[a].distanceTo(p[b]), l2 = p[b].distanceTo(p[c]), g = new T.Vector3().copy(p[c]).lerp(to, k), d = g.clone().sub(p[a]), n = Math.min(d.length(), (l1 + l2) * .995); d.normalize(); const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pole = p[b].clone().sub(p[a]); if (pv) pole.lerp(pv, k); if (a >= 13) pole.add(_w.set(0, 0, .06).applyQuaternion(Q[a])); pole.addScaledVector(d, -pole.dot(d)).normalize(); const e = p[a].clone().addScaledVector(d, x).addScaledVector(pole, h), end = p[a].clone().addScaledVector(d, n);
    _q.setFromUnitVectors(_v.copy(p[b]).sub(p[a]).normalize(), _w.copy(e).sub(p[a]).normalize()); Q[a].premultiply(_q); Q[b].premultiply(_q); const c1 = _v.copy(p[c]).sub(p[b]).applyQuaternion(_q).normalize(); _q2.setFromUnitVectors(c1, _w.copy(end).sub(e).normalize()); Q[b].premultiply(_q2); if (c === 8 || c === 12) Q[c].premultiply(_q).premultiply(_q2); p[b].copy(e); p[c].copy(end);
  }
  kneel(k) { const p = this.P, fN = p[15].clone(), fF = p[18].clone(); for (const v of p) v.y -= .42 * k * this.D.L; fN.z -= .12 * k; fF.z += .1 * k; p[15].copy(p[15]); this.ik(13, 14, 15, fN); this.ik(16, 17, 18, fF); }
  weap(P, dt) {
    { const H = this.hs || (this.hs = {}), Qh = this.Q, r = 1 - Math.exp(-dt * (P.n ? 62 : 30)); for (const k of [8, 12]) { const q = Qh[k]; if (H[k] && this.jn.t0 > 0 && dt > .002) { H[k].slerp(q, r); q.copy(H[k]); } else H[k] = q.clone(); } } // ข้อมือตามหลังแขนเล็กน้อย ไม่แข็งไม่สั่น
    const p = this.P, Q = this.Q, W = this.W, an = P.n && ANIMS[P.n]; if (W) {
      const far = this.bow || (this.wp === 'flute' && P.f === 'flute'), hi = far ? 12 : 8, s = far ? 1 : -1, G = this.G, q = _q.set(G[hi * 4], G[hi * 4 + 1], G[hi * 4 + 2], G[hi * 4 + 3]), H = _v.copy(this.D.R[hi]).sub(this.D.R[hi - 1]).normalize().applyQuaternion(Q[hi]), Th = _w.set(0, 0, 1).applyQuaternion(q), a = this.wa, d = _u;
      const HX = this.D.x && this.D.x.h, gp = (k, o) => { const z = HX && HX[k === 12 ? 'F' : 'N'], c = z ? z.s : .95, g = z && z.w ? GF : GP; return o.set((k === 12 ? 1 : -1) * g[0] * c, g[1] * c, g[2] * c); }, hq = (k, o) => o.multiplyQuaternions(Q[k], HX && HX.N.q ? HX[k === 12 ? 'F' : 'N'].q : this.ai ? this.ai[k] : (this.ai = JN.map((_, i) => new T.Quaternion(this.D.al[i * 4], this.D.al[i * 4 + 1], this.D.al[i * 4 + 2], this.D.al[i * 4 + 3]).invert()))[k]);
      // บิดข้อมือให้แนวกำขนานด้ามอาวุธ
      const twist = (k, dir, mx) => { const g = hq(k, _tq), z = _tz.set(0, 0, 1).applyQuaternion(g), dt = Math.max(-1, Math.min(1, z.dot(dir))), an = Math.acos(dt); if (an < .01) return; _tx.crossVectors(z, dir); if (_tx.lengthSq() < 1e-6) return; _tq.setFromAxisAngle(_tx.normalize(), Math.min(an, mx)); Q[k].premultiply(_tq); }, palm = (k, o) => this.D.gp ? o.fromArray(this.D.gp[k === 12 ? 'F' : 'N']).applyQuaternion(Q[k]) : HX && HX.N.w ? gp(k, o).applyQuaternion(hq(k, _tq)).add(_ty.copy(HX[k === 12 ? 'F' : 'N'].w).applyQuaternion(Q[k])) : gp(k, o).applyQuaternion(hq(k, _tq));
      W.position.copy(p[hi]).add(palm(hi, _tp));
      if (this.bow) { const shot = P.f === 'draw' || (an && an.c === 'shoot') || P.n === 'shoot', dr = P.f === 'draw' ? 1 : shot && P.q < 1 ? c01(P.q * 1.7) : 0; if (shot) { d.set(0, 1, 0).addScaledVector(H, -H.y).normalize(); } else { d.copy(Th).addScaledVector(H, -.15).normalize(); if (!an) { const o = _tp.copy(p[12]).sub(p[1]).setY(0).normalize(); const hi = c01((p[12].y - p[2].y + .12) / .16), t = .30 + 1.15 * hi; /* มือยกถึงหน้า: เอียงคันศรออกข้าง ไม่บังหน้า */ d.multiplyScalar(.12).add(_ty.set(o.x * t, 1 - .45 * hi, o.z * t + .10)).normalize(); } } this.wd.lerp(d, 1 - Math.exp(-dt * 22)).normalize(); twist(12, this.wd, 1.1); W.position.copy(p[12]).add(palm(12, _tp)); const y = new T.Vector3().copy(H).multiplyScalar(-1).addScaledVector(this.wd, H.dot(this.wd)).normalize(), x = new T.Vector3().crossVectors(y, this.wd); _m.makeBasis(x, y, this.wd); W.quaternion.setFromRotationMatrix(_m);
        const e = this.str.geometry.attributes.position, A = [0, .12, .69], m = new T.Vector3(); W.updateMatrix(); const mid = new T.Vector3(0, this.bsg[0], 0).applyMatrix4(W.matrix); if (dr) { const h = p[8].clone().addScaledVector(_v.copy(this.D.R[8]).sub(this.D.R[7]).normalize().applyQuaternion(Q[8]), .1); mid.lerp(h, dr); } m.set(0, this.bsg[0], this.bsg[1]).applyMatrix4(W.matrix); e.setXYZ(0, m.x, m.y, m.z); e.setXYZ(1, mid.x, mid.y, mid.z); m.set(0, this.bsg[0], this.bsg[2]).applyMatrix4(W.matrix); e.setXYZ(2, m.x, m.y, m.z); e.needsUpdate = true; this.arw.visible = dr > .3; if (dr > .3) { this.arw.position.copy(mid); this.arw.quaternion.setFromUnitVectors(_v.set(0, 0, 1), _w.copy(W.position).sub(mid).normalize()); } }
      else { if (this.wp === 'flute' && P.f === 'flute') { const h = new T.Vector3(0, .135, .16).applyQuaternion(Q[4]).add(p[4]); d.set(-1, -.1, .25).applyQuaternion(Q[4]).normalize(); W.position.copy(h).addScaledVector(d, .24); this.wd.copy(d); this.ik(6, 7, 8, h.clone().addScaledVector(d, .34).add(_v.set(0, -.05, .06)), .9); this.ik(10, 11, 12, h.clone().addScaledVector(d, .14).add(_v.set(0, -.05, .07)), .9); }
        else { const Hf = new T.Vector3().copy(this.D.R[8]).sub(this.D.R[7]).normalize().applyQuaternion(Q[7]); d.copy(Th).multiplyScalar(1 - a).addScaledVector(Hf, a); if (an && a > .55 && P.q < 1.6) { d.normalize(); d.z += (a - .55) * 1.6; } if (d.lengthSq() < .01) d.copy(Th); d.normalize(); if (this.sk > .01 && this.sh.w) d.lerp(_tx.set(...this.sh.w).normalize(), this.sk).normalize(); else if (!an && this.D.rig && this.id === 'thot') { const o = _ty.copy(p[8]).sub(p[1]).setY(0).normalize(); d.multiplyScalar(.3).add(_tx.set(o.x * .85, -.60, o.z * .85 + .26)).normalize(); } this.wd.lerp(d, 1 - Math.exp(-dt * 40)); if (this.wd.lengthSq() < .02) this.wd.copy(d); this.wd.normalize(); twist(8, this.wd, 1.15); W.position.copy(p[8]).add(palm(8, _tp)); if (this.id === 'suriya') this.crutch(P, dt, palm, twist); if (this.wp === 'kratip') this.hug(P, dt, palm); }
        const x = this.wx.copy(this.wp === 'fan' ? H : _w.set(0, 1, 0)).cross(this.wd); if (x.lengthSq() < .001) x.set(1, 0, 0); x.normalize(); _m.makeBasis(x, new T.Vector3().crossVectors(this.wd, x), this.wd); W.quaternion.setFromRotationMatrix(_m);
        // กันปลายอาวุธจมพื้น
        const L = TIP[this.wp], ty = W.position.y + this.wd.y * L; if (ty < .04 && this.wp !== 'lotus') { this.wd.y = Math.max(-.98, (.04 - W.position.y) / L); this.wd.normalize(); W.quaternion.setFromUnitVectors(_v.set(0, 0, 1), this.wd); }
        if (GRIP[this.wp] && this.id !== 'suriya' && (P.f === 'idle' || P.f === 'block' || P.n === 'thrust' || P.n === 'stab')) { const b = W.position.clone().addScaledVector(this.wd, P.n ? -.36 : .42); if (b.distanceTo(p[10]) < .62) this.gk = Math.min(1, (this.gk || 0) + dt * 7); else this.gk = Math.max(0, (this.gk || 0) - dt * 7); if (this.gk) { const fw = _td.copy(this.wd); if (_tz.set(0, 0, 1).applyQuaternion(hq(12, _tq)).dot(fw) < 0) fw.negate(); twist(12, fw, 1.2); this.ik(10, 11, 12, b.sub(palm(12, _tp)), this.gk); twist(12, fw, 1.2); } } else this.gk = 0; }
    }
    { // มือแบ/กำตามท่า
      const f = P.f, ow = this.mat.userData.u.uHo.value, hold = W && !(this.bow || (this.wp === 'flute' && f === 'flute')), fr = P.n ? (P.an ? 0 : .35) : f === 'cast' || f === 'power' || f === 'raise' || f === 'win' ? 1 : f === 'stand' || f === 'down' || f === 'stun' || f === 'air' || f === 'fall' ? .85 : f === 'hit' || f === 'hit2' || f === 'hit3' || f === 'jump' ? .7 : 0; let n = hold ? 0 : fr, q = fr; if (f === 'flute' && this.wp === 'flute') n = q = 0; if (this.bow) { q = 0; if (f === 'draw' || P.n === 'shoot') n = 0; } if (this.gk > .2) q = 0; const k = 1 - Math.exp(-dt * 20); if (this.sk > .5 && this.sh.o) { n = this.sh.o[0]; q = this.sh.o[1]; } ow.x += (n - ow.x) * k; ow.y += (q - ow.y) * k; }
    for (let i = 0; i < NJ; i++) { const b = this.bones[i]; b.matrixWorld.compose(p[i], Q[i], ONE); }
    if (this.D.rig) this.faceRig(this.D.rig, dt); if (this.D.belly) this.gut(this.D.belly, dt);
  }
  // พุง: fat 0-1 = เลือดที่หายไป โตขึ้นเรื่อย ๆ และเด้งตามแรง | pop = เวลาตั้งแต่ล้ม พองสุดแล้วแตก (การ์ตูน ไม่มีเลือด)
  gut(b, dt) {
    const g = this.gu || (this.gu = { f: 0, x: 0, v: 0, sq: 1, y: this.P[1].y, vy: 0 }), h = Math.min(dt, .04), y = this.P[1].y; let a = 0, tr = 0;
    if (this.pop != null) { this.pop += dt; const t = this.pop; if (t < POPT) { const u = t / POPT; a = g.f + (1.8 - g.f) * u * u; tr = u * .05; this.hole && (this.hole.visible = false); } else { if (!this.popd) { this.popd = 1; g.x = 1.6; g.v = 0; this.tear(b); } a = -.62; } } else { g.f += ((this.fat || 0) - g.f) * (1 - Math.exp(-h * 3.2)); a = g.f; if (this.popd) { this.popd = 0; if (this.hole) this.hole.visible = false; } }
    const vy = h ? (y - g.y) / h : 0; g.v += Math.max(-30, Math.min(30, (vy - g.vy) * -1.1)) * .12 + (this.jig || 0) * 6; this.jig = 0; g.y = y; g.vy = vy; for (let n = 0; n < 4; n++) { g.v += (-g.x * 210 - g.v * 7.5) * h / 4; g.x = Math.max(-1.5, Math.min(1.8, g.x + g.v * h / 4)); }
    const w = g.x * .085 * (1 + Math.max(0, a) * .8), q = Math.sin(this.time * 2.1) * .012 + (tr ? Math.sin(this.time * 95) * tr : 0) + (a > .55 && !tr ? Math.sin(this.time * 17) * .012 * a : 0), S = _tx.set(1 + a * .40 + w * .7 + q, 1 + a * .36 - w + q, 1 + a * .46 + w + q), Q = _q.copy(this.Q[1]).slerp(this.Q[0], .35);
    _v.copy(b.c).sub(this.D.R[1]).applyQuaternion(Q).add(this.P[1]); _u.set(0, a > 0 ? a * .012 : 0, a > 0 ? a * b.r[2] * .10 : a * b.r[2] * .2).applyQuaternion(Q); this.bones[b.o].matrixWorld.compose(_v.add(_u), Q, S); if (this.hole && this.hole.visible) { this.hole.position.set(0, 0, b.r[2] * .90 * S.z).applyQuaternion(Q).add(_v); this.hole.quaternion.copy(Q); }
  }
  // รอยแตกบนพุง: รูแฉกขอบผ้า/ผิวฉีก ข้างในมืด มีแสงทองลอดออกมา
  tear(b) {
    if (!this.hole) { const sh = (r, k, n = 13) => { const s = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = r * (i % 2 ? k : 1 + .22 * Math.sin(i * 2.7)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q * .86); } return new T.ShapeGeometry(s); }, G = this.hole = new T.Group(), R = b.r[0] * .52, L = [[1.18, .66, '#f0b98c'], [1.02, .64, '#b4583c'], [.84, .66, '#4a1712'], [.5, .7, '#ffcf4a']]; L.forEach(([r, k, c], i) => { const g = sh(R * r, k), p = g.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, -.55 * (p.getX(j) ** 2 + p.getY(j) ** 2) / b.r[2] + i * .006); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.frustumCulled = false; G.add(m); }); this.tilt.add(G); }
    this.hole.visible = true; if (this.onPop) this.onPop();
  }
  // ไม้ค้ำยันใต้รักแร้ตอนยืนและเดินกะเผลก: มือกำคานจับ ปลายไม้แตะพื้น ก้าวไปพร้อมขาที่เจ็บ
  // ร่างกายของง่อย: ลำตัวค้อมเอียง คอเอียง ขาข้างพันผ้าบิดเข้า แขนข้างหนึ่งงอเกร็งแนบอก ข้อมือพับ
  lean(P, dt) {
    const f = P.f, L = this.lk || (this.lk = { b: 0, a: 0 }), e = 1 - Math.exp(-dt * 9), Q = this.Q, lie = f === 'fall' || f === 'down' || f === 'air' || f === 'getup'; L.b += ((lie ? .2 : P.n ? .45 : 1) - L.b) * e; L.a += ((lie || P.n || f === 'jump' || f === 'cast' || f === 'raise' || f === 'power' ? 0 : f === 'win' ? .55 : 1) - L.a) * e;
    const z = _v.set(0, 0, 1).applyQuaternion(Q[0]).clone(), x = _w.set(1, 0, 0).applyQuaternion(Q[0]).clone(), sw = Math.sin(this.time * 1.3) * .02 + (this.spk ? Math.sin(this.time * 5.2) * .035 : 0), roll = (i, a, b) => Q[i].premultiply(_q.setFromAxisAngle(z, a * L.b)).premultiply(_q.setFromAxisAngle(x, b * L.b));
    roll(1, .05, .06); roll(2, .10, .13); roll(3, -.04, .10); roll(4, -.17 + sw, .02 + sw * .6);
    _w.set(0, 1, 0); for (const i of [13, 14, 15]) Q[i].premultiply(_q.setFromAxisAngle(_w, .08 * L.b)); for (const i of [16, 17, 18]) Q[i].premultiply(_q.setFromAxisAngle(_w, -.55 * L.b));
  }
  limp() {
    const L = this.lk, Q = this.Q, p = this.P, k = L.a; if (k > .01) this.ik(10, 11, 12, new T.Vector3(.055, .045 + Math.sin(this.time * 2.1) * .004, .215).applyQuaternion(Q[2]).add(p[2]), k);
    const q0 = this.hq0 || (this.hq0 = new T.Quaternion().setFromUnitVectors(new T.Vector3(1, 0, 0), new T.Vector3(.3972, -.8842, .2459).normalize()).invert()), X = new T.Vector3(-.62, -.62, .38).normalize(), Y = new T.Vector3(-.1, .3, 1); Y.addScaledVector(X, -Y.dot(X)).normalize(); _m.makeBasis(X, Y, new T.Vector3().crossVectors(X, Y));
    _q.setFromRotationMatrix(_m).premultiply(Q[2]).multiply(q0); Q[12].slerp(_q, .9 * k);
  }
  // กระติ๊บข้าวเหนียว: ยืน/เดิน = กอดสองแขนแนบอก, ตั้งการ์ด = หนีบแขนเดียว, รวมพลัง = ยกเหนือหัว, ตี = จับก้นกระติ๊บฟาด
  hug(P, dt, palm) {
    const f = P.f, g = this.hg || (this.hg = { a: 0, b: 0, c: 0 }), n = !!P.n, e = Math.min(1, dt * 9), a = !n && (f === 'stand' || f === 'walk' || f === 'power') ? 1 : 0, c = !n && f === 'raise' ? 1 : 0, b = !n && !a && !c && ['idle', 'pose', 'block', 'dashF', 'dashB', 'jump', 'cast', 'stun'].includes(f) ? 1 : 0;
    g.a += (a - g.a) * e; g.b += (b - g.b) * e; g.c += (c - g.c) * e; const w = Math.min(1, g.a + g.b + g.c), p = this.P, W = this.W, q = this.Q[2]; W.position.addScaledVector(this.wd, .085 * (1 - w)); if (w < .02) return;
    const L = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q).add(p[2]), C = new T.Vector3(), s = g.a + g.b + g.c, bob = Math.sin(this.time * 2.2) * .004; C.addScaledVector(L(0, -.115 + bob, .262), g.a / s).addScaledVector(L(-.105, -.135 + bob, .235), g.b / s).addScaledVector(L(-.285, .375, .10), g.c / s);
    const d = new T.Vector3(0, 1, g.c ? .30 * g.c : -.06).applyQuaternion(q).normalize(); this.wd.lerp(d, w).normalize(); W.position.lerp(C, w); const X = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q).add(W.position);
    this.ik(6, 7, 8, X(-.128, -.045, .03).lerp(X(.0, -.05, .135), g.b / s).lerp(X(.02, -.085, -.02), g.c / s).sub(palm(8, _tp)), w); const wF = g.a; if (wF > .02) this.ik(10, 11, 12, X(.128, -.045, .03).sub(palm(12, _tp)), wF);
  }
  crutch(P, dt, palm, twist) {
    const on = P.f === 'stand' || P.f === 'pose' || P.f === 'walk', p = this.P, k = this.cr = c01((this.cr || 0) + (on ? 1 : -1) * dt * 5), e = k * k * (3 - 2 * k); if (!e) return; const w = P.f === 'walk' && this.ft ? Math.sin(this.ft.ph * 6.2832) * this.ft.gw * .30 : 0, t = new T.Vector3(-.125, 0, .035).applyQuaternion(this.Q[0]).setY(0).add(p[6]), d = new T.Vector3(.10, 1, -.07 - w).applyQuaternion(this.Q[0]).normalize(); t.y = .645; t.addScaledVector(_ty.set(0, 0, 1).applyQuaternion(this.Q[0]), w * .22);
    this.wd.lerp(d, e).normalize(); this.ik(6, 7, 8, t.sub(palm(8, _tp)), e); twist(8, this.wd, 1.3); this.W.position.copy(p[8]).add(palm(8, _tp)).addScaledVector(this.wd, -.335 * e);
  }
  // แสงเจ็ดสีเปล่งจากตรากลางอกเกราะเพชร: ลำแสงยาวไม่เท่ากัน กะพริบและแกว่งช้า ๆ
  chestRay(dt) {
    let G = this.cr7; if (!G) {
      G = this.cr7 = new T.Group(); const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'), im = g.createImageData(256, 32); for (let y = 0; y < 32; y++) for (let x = 0; x < 256; x++) { const u = x / 255, v = Math.abs(y - 15.5) / 15.5, w = .06 + .94 * (1 - u) ** 1.2, k = Math.max(0, 1 - v / w) ** 2 * Math.min(1, u * 14) * (1 - u) ** .8, i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * k; } g.putImageData(im, 0, 0); const tx = Model.ray = Model.ray || new T.CanvasTexture(c), pg = Model.rayG = Model.rayG || new T.PlaneGeometry(1, 1).translate(.5, 0, 0);
      // [องศา, ยาว, หนา, สี] ตามภาพต้นแบบ
      for (const [a, l, w, k] of [[62, .30, .034, '#ffe52e'], [18, .15, .026, '#3ee07a'], [-8, .17, .026, '#2fc4ff'], [-38, .27, .040, '#6a3cff'], [-62, .22, .034, '#b03cff'], [-108, .20, .022, '#ff8a2a'], [-138, .24, .036, '#e05aff'], [-172, .24, .026, '#6a6cff'], [112, .18, .030, '#ff3b4a'], [146, .13, .024, '#ff9a3a']]) { const m = new T.Mesh(pg, new T.MeshBasicMaterial({ map: tx, color: k, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.rotation.z = a * Math.PI / 180; m.L = l; m.H = w; m.renderOrder = 4; G.add(m); }
      const h = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: typeof FX === 'undefined' ? tx : FX.glowTex, color: '#ffffff', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); h.renderOrder = 5; G.add(h); this.tilt.add(G);
    }
    const i = JI.ch, q = this.Q[i], t = this.time, b = this.rayK || 1; G.position.copy(this.D.cg).sub(this.D.R[i]).applyQuaternion(q).add(this.P[i]); G.quaternion.copy(q); G.children.forEach((m, j) => { if (!m.L) { m.scale.setScalar((.085 + .010 * Math.sin(t * 5)) * b); m.material.opacity = .8; return; } const f = .78 + .22 * Math.sin(t * (1.7 + j * .37) + j * 2.1); m.scale.set(m.L * f * b, m.H, 1); m.material.opacity = .5 + .4 * f; });
  }
  // กระดูกหน้า: 0 ขากรรไกร 1-2 เปลือกตา 3-4 ลูกตา
  faceRig(r, dt) {
    const Q = this.Q[4], p = this.P[4], R = this.D.R[4], t = this.time, e = this.ey || (this.ey = { x: 0, y: 0, a: 0, b: 0, n: 0 }); if (t > e.n || t < e.n - 9) { e.n = t + .7 + Math.random() * 2.2; e.a = (Math.random() - .5) * .22; e.b = (Math.random() - .5) * .10; } const k = 1 - Math.exp(-dt * 26); e.x += (e.a - e.x) * k; e.y += (e.b - e.y) * k;
    for (let i = 0; i < r.p.length; i++) { const o = this.bones[r.o + i]; _v.copy(r.p[i]).sub(R).applyQuaternion(Q).add(p); if (i === 0) _e.set(this.mo < 0 ? this.mo * r.cl : this.mo * .2, 0, 0); else if (i < 3) _e.set(r.up * Math.min(1, Math.max(this.bk, this.D.sq ? this.D.sq[i - 1] * (1 - .35 * Math.max(0, this.mo)) : 0)), 0, 0); // sq = ตาหยีประจำตัว
      else _e.set(e.y, e.x, 0); _q.setFromEuler(_e).premultiply(Q); o.matrixWorld.compose(_v, _q, ONE); }
  }
  // ผ้า ผม สายคาด: โซ่จุดน้ำหนักที่แกว่งตามแรงจริง ชนขาและลำตัวได้
  cloth(dt) {
    this.root.updateMatrix(); const M = _m2.copy(this.root.matrix), I = _m3.copy(M).invert(), h = Math.min(dt, .034), sc = this.root.scale.x, Q = this.Q, p = this.P, R = this.D.R, far = this.tw.distanceToSquared(_v.setFromMatrixPosition(M)) > .5; this.tw.setFromMatrixPosition(M);
    for (const s of this.sim) {
      const c = s.c, k = c.par, N = c.p.length, tgt = s.t || (s.t = c.p.map(() => new T.Vector3())); for (let i = 0; i < N; i++) tgt[i].copy(c.p[i]).sub(R[k]).applyQuaternion(Q[k]).add(p[k]).applyMatrix4(M);
      if (far || !s.n) { for (let i = 0; i < N; i++) { s.p[i].copy(tgt[i]); s.o[i].copy(tgt[i]); } s.n = 1; }
      s.p[0].copy(tgt[0]); if (h > 0) for (let i = 1; i < N; i++) { const a = s.p[i], o = s.o[i]; _v.copy(a).sub(o).multiplyScalar(Math.exp(-h * 3.2)); if (_v.length() > .22 * sc) _v.setLength(.22 * sc); o.copy(a); a.add(_v); a.y -= 5.5 * h * h * sc; a.x += Math.sin(this.time * 1.9 + i) * .02 * h * sc; a.lerp(tgt[i], 1 - Math.exp(-h * (c.side > 0 ? (i === 1 ? 14 : 9) : i === 1 ? 7 : 3.6))); }
      for (let n = 0; n < 3; n++) for (let i = 1; i < N; i++) { const a = s.p[i], b = s.p[i - 1]; _v.copy(a).sub(b); _v.setLength(c.l[i - 1] * sc); a.copy(b).add(_v); }
      // ผ้าคลุมหลัง: แต่ละช่วงเบนจากแนวทิ้งตัวได้ไม่เกินมุมจำกัด ไม่ม้วนกองตอนหมุนเร็ว
      if (c.side < 0) for (let i = 1; i < N; i++) { const a = s.p[i], b = s.p[i - 1], L = c.l[i - 1] * sc; _v.copy(a).sub(b).normalize(); _u.copy(tgt[i]).sub(tgt[i - 1]).normalize(); const cs = _v.dot(_u), CM = i === 1 ? .64 : .5; if (cs < CM) { _v.addScaledVector(_u, -cs); if (_v.lengthSq() < 1e-6) _v.set(0, 0, c.side).applyQuaternion(Q[0]); _v.normalize().multiplyScalar(Math.sqrt(1 - CM * CM)).addScaledVector(_u, CM); } _w.copy(b).addScaledVector(_v, L); s.o[i].add(_v.copy(_w).sub(a)); a.copy(_w); }
      for (let i = 1; i < N; i++) { const a = _w.copy(s.p[i]).applyMatrix4(I); let hit = 0; for (const [u, v, r] of CAPS) { const A = p[u], B = p[v], d = _u.copy(B).sub(A), l = d.lengthSq(), t = c01(_v.copy(a).sub(A).dot(d) / l); _v.copy(A).addScaledVector(d, t); const e = a.distanceTo(_v), rr = r; if (e < rr && e > .001) { a.sub(_v).multiplyScalar(rr / e).add(_v); hit = 1; } } if (a.y < .03) { a.y = .03; hit = 1; } if (hit) s.p[i].copy(a.applyMatrix4(M)); }
      // แผ่นผ้าหน้า/หลัง: วางทับผิวกางเกงจริง ไม่จมเข้าขา
      if (c.side && this.D.fc && this.D.fc.pr) { const PR = this.D.fc.pr, f = _cf.set(0, 0, c.side).applyQuaternion(Q[0]), rt = _cr.set(1, 0, 0).applyQuaternion(Q[0]); let last = 0, cum = 0;
        const SG = this.sg || (this.sg = LEG.map(([, , j]) => [new T.Vector3(), new T.Vector3(), PR[j]]).concat([.14, .3, .46].map(t => [new T.Vector3(), new T.Vector3(), [0, 1, 2].map(() => (PR[1][1] + PR[2][1]) * .5 * (t > .4 ? .7 : .9)), t])));
        SG.forEach((g, n) => { if (n < 4) { g[0].copy(p[LEG[n][0]]); g[1].copy(p[LEG[n][1]]); } else { g[0].copy(p[13]).lerp(p[14], g[3]); g[1].copy(p[16]).lerp(p[17], g[3]); } });
        if (c.side < 0) { // ผ้าคลุมหลัง: ตรวจทั้งแผ่น (กลางช่วงและขอบด้วย ไม่ใช่เฉพาะข้อ) แล้วดันพ้นขา สะโพก ผ้านุ่ง
          const n = s.q || (s.q = c.p.map(() => new T.Vector3())), D1 = s.d || (s.d = new Float32Array(N)), wr = _cr; D1.fill(0); let len = 0; for (const l of c.l) len += l; const CL = SG.slice(); if (k === 2) CL.push([p[0], p[2], [.15, .15, .13], 1]); for (const o of this.sim) { if (o === s) break; if (o.c.side < 0) for (let i = 1; i < o.c.p.length; i++) CL.push([o.p[i - 1].clone().applyMatrix4(I), o.p[i].clone().applyMatrix4(I), [.05, .05, .05], 1]); } /* ชายผ้าอีกผืนที่อยู่ข้างใต้ */ for (let rd = 0; rd < 3; rd++) { D1.fill(0); for (let i = 0; i < N; i++) { n[i].copy(s.p[i]).applyMatrix4(I); if (i) { const u = _v.copy(n[i]).sub(n[0]).dot(f); if (u < -.03) n[i].addScaledVector(f, -.03 - u); } }
          for (let ps = 0; ps < 4; ps++) { let cm = 0; for (let i = 1; i < N; i++) { const L = c.l[i - 1]; { _u.copy(n[i]).addScaledVector(f, D1[i]).sub(n[i - 1]).addScaledVector(f, -D1[i - 1]).normalize(); _q.copy(Q[k]); _v.copy(c.p[i]).sub(c.p[i - 1]).normalize().applyQuaternion(_q); _q.premultiply(_cq.setFromUnitVectors(_v, _u)); wr.set(1, 0, 0).applyQuaternion(_q); } /* แนวกว้างของผ้าหมุนตามโซ่จริง */ for (let j = 1; j < 5; j++) { const v = j / 4, hw = c.hw * (.75 + (k === 2 ? 1.38 : .95) * (cm + L * v) / len), cur = D1[i - 1] * (1 - v) + D1[i] * v; let x = cur;
            for (let e = -3; e < 4; e++) for (const [A, Bb, r3, br] of CL) { const ax = _u.copy(Bb).sub(A), l = ax.lengthSq(); for (let z = 0; z < 2; z++) { _v.copy(n[i - 1]).lerp(n[i], v).addScaledVector(wr, e / 3 * hw).addScaledVector(f, x).sub(A); const t0 = _v.dot(ax) / l; if (t0 > 1.35 || t0 < (br ? -.05 : -.3)) break; const t = c01(t0), rr = (t < .5 ? r3[0] + (r3[1] - r3[0]) * t * 2 : r3[1] + (r3[2] - r3[1]) * (t * 2 - 1)) + .05; _v.addScaledVector(ax, -t); const d2 = _v.lengthSq(); if (d2 >= rr * rr) break; const b = _v.dot(f); x += -b + Math.sqrt(b * b + rr * rr - d2); } }
            const g = x - cur; if (g > 1e-4) { if (i === 1) D1[1] += g / v; else { const w = g / (v * v + (1 - v) * (1 - v)); D1[i] += w * v; D1[i - 1] += w * (1 - v); } } }
            cm += L; D1[i] = Math.min(D1[i], cm * 1.2, .6); } }
          for (let i = 1; i < N; i++) { const a = _w.copy(n[i]).addScaledVector(f, D1[i]).applyMatrix4(M), b = s.p[i - 1], L = c.l[i - 1] * sc; _v.copy(a).sub(b); const d = _v.length(); if (d > L * 1.25) a.copy(b).addScaledVector(_v, L * 1.25 / d); s.o[i].add(_v.copy(a).sub(s.p[i])); s.p[i].copy(a); } }
        } else
        for (let i = 1; i < N; i++) { const a = _w.copy(s.p[i]).applyMatrix4(I); cum += c.l[i - 1]; const mx = Math.min(.24, cum * .95); let push = 0; for (let e = -1; e < 2; e++) for (const [A, Bb, r3, br] of SG) { const ax = _u.copy(Bb).sub(A), l = ax.lengthSq(), al = Math.abs(ax.dot(f)) / Math.sqrt(l); for (let n = 0, x = push; n < 2; n++) { _v.copy(a).addScaledVector(rt, e * c.hw).addScaledVector(f, x).sub(A); const t0 = _v.dot(ax) / l; if (t0 > 1.12 || t0 < (br ? -.05 : -.25)) break; const t = c01(t0), rr = (t < .5 ? r3[0] + (r3[1] - r3[0]) * t * 2 : r3[1] + (r3[2] - r3[1]) * (t * 2 - 1)) * (e ? .96 : 1) + .016; _v.addScaledVector(ax, -t); const d2 = _v.lengthSq(); if (d2 >= rr * rr) break; const b = _v.dot(f), h2 = b * b + rr * rr - d2; x += (-b + Math.sqrt(h2)) * (al > .75 ? .45 : 1); push = Math.max(push, Math.min(mx, x)); } }
          push = Math.min(mx, Math.max(push, last * .55)); last = push; if (push > 0) { a.addScaledVector(f, push).applyMatrix4(M); s.o[i].add(_v.copy(a).sub(s.p[i])); s.p[i].copy(a); } }
        for (let i = 1; i < N; i++) { const a = s.p[i], b = s.p[i - 1]; _v.copy(a).sub(b); const L = c.l[i - 1] * sc, d = _v.length(); if (d > L * 1.12) a.copy(b).addScaledVector(_v, L * 1.12 / d); if (d < L * .8) { if (c.side < 0) a.addScaledVector(_v, (L * .8 - d) / Math.max(d, .001)); else a.y -= (L * .8 - d); } } }
      let q = Q[k], prev = null; for (let i = 0; i < N - 1; i++) { const a = _u.copy(s.p[i]).applyMatrix4(I), b = _w.copy(s.p[i + 1]).applyMatrix4(I).sub(a).normalize(); _v.copy(c.p[i + 1]).sub(c.p[i]).normalize().applyQuaternion(q); _q.setFromUnitVectors(_v, b).multiply(q); this.bones[c.o + i].matrixWorld.compose(a, _q, ONE); }
    }
  }
  snap(P) { this.key = ''; if (this.jn) this.jn.on = 0; this.ft = null; this.rec.fill(0); this.rv.fill(0); this.C = null; this.cf = null; this.wa = .3; for (const s of this.sim) s.n = 0; this.update(.0001, P); this.update(.0001, P); if (this.W && !this.bow) for (let i = 0; i < 4; i++) this.update(.03, P); this.pt = 0; }
  world(j, v = new T.Vector3()) { this.root.updateMatrix(); if (j === 'w0') return this.W ? v.copy(this.W.position).applyMatrix4(this.root.matrix) : this.world('hN', v); if (j === 'w1') return this.tip(v); const i = JI[j]; v.copy(this.P[i]); if (j === 'hd') v.add(_v.set(0, .13, .05).applyQuaternion(this.Q[4])); else if (j === 'hN' || j === 'hF') v.add(_v.copy(this.D.R[i]).sub(this.D.R[i - 1]).normalize().multiplyScalar(.09).applyQuaternion(this.Q[i])); return v.applyMatrix4(this.root.matrix); }
  tip(v = new T.Vector3()) { if (this.W && this.D.wpn && this.D.wpn.tl) { this.root.updateMatrix(); return v.copy(this.W.position).addScaledVector(this.wd, this.D.wpn.tl).applyMatrix4(this.root.matrix); } if (!this.W || this.bow) return this.world('hN', v); this.root.updateMatrix(); return v.copy(this.W.position).addScaledVector(this.wd, TIP[this.wp]).applyMatrix4(this.root.matrix); }
  // เงาตามตัว: แช่แข็งท่าปัจจุบัน
  ghost(c, order = 2) { const b = this.bones.map(x => { const n = new T.Bone(); n.matrixWorld.copy(x.matrixWorld); return n; }), m = new T.SkinnedMesh(this.D.g, ghostMat(this.D, c)); m.bindMode = 'detached'; m.bind(new T.Skeleton(b, this.D.inv), new T.Matrix4()); m.frustumCulled = false; m.renderOrder = order; m.position.copy(this.root.position); m.quaternion.copy(this.root.quaternion); m.scale.copy(this.root.scale); m.userData.sk = m.skeleton; return m; }
  dispose() { if (this.cr7) this.cr7.children.forEach(m => m.material.dispose()); this.mat.dispose(); if (this.line) this.line.material.dispose(); this.mesh.skeleton.dispose(); if (this.str) { this.str.geometry.dispose(); this.str.material.dispose(); } }
}
const ONEM = new T.Matrix4(), _fa = new T.Vector3(), _fb = new T.Vector3(), FREE = new Set(['fall', 'air', 'down', 'getup', 'jump', 'spinjump']), _e = new T.Euler(0, 0, 0, 'YXZ'), _m2 = new T.Matrix4(), _m3 = new T.Matrix4(), _cf = new T.Vector3(), _cr = new T.Vector3(), _cq = new T.Quaternion(), LEG = [[13, 14, 1], [16, 17, 2], [14, 15, 3], [17, 18, 4]], CAPS = [[0, 2, .15], [13, 14, .1], [16, 17, .1], [14, 15, .075], [17, 18, .075]];
