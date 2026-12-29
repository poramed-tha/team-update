// ตัวละครชิ้นส่วน: ตัดจากภาพต้นแบบ (ลำตัว แขน 2 ข้าง หัว 3 สีหน้า อาวุธ) ขยับด้วยโครงกระดูก 2 มิติ
// หน้าและชุดจึงเหมือนเดิมทุกเฟรม ท่าทางเขียนเป็นคีย์เฟรมในไฟล์นี้
const T = THREE, D2R = Math.PI / 180;
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1), p: new T.PlaneGeometry(1, 1, 12, 16),
};
const SIZE = { krai: 1, sud: .88, phaen: 1.02, wan: .95, aphai: 1.01, hanu: 1.06, lak: 1, sida: .95, phip: 1.06, rama: 1.03, inda: 1.05, thot: 1.22 };
const c01 = x => Math.min(1, Math.max(0, x)), ez = x => x * x * (3 - 2 * x);
/* ---------- ท่าทาง ----------
 มุมเป็นองศา: 0 = ชี้เข้าหาศัตรู, 90 = ขึ้น, -90 = ลง, 180 = ไปข้างหลัง
 x,y เลื่อนสะโพก  b ก้มลำตัว(+หน้า)  h ก้มหัว  n1,n2 แขนใกล้(ต้นแขน,ปลายแขน)  f1,f2 แขนไกล  ns,fs ขยายแขน(พุ่งเข้ากล้อง)
 nx,ny,na เท้าใกล้(เลื่อน,ยก,มุม)  fx,fy,fa เท้าไกล  w มุมอาวุธ  r หมุนทั้งตัว(+หงายหลัง)  t หันตัวรอบแกนตั้ง  sx,sy ยืด-หด  d เลื่อนลงหลังหมุน  e สีหน้า 0 นิ่ง 1 ตะโกน 2 เจ็บ */
const KEYS = ['x', 'y', 'b', 'h', 'n1', 'n2', 'f1', 'f2', 'ns', 'fs', 'nx', 'ny', 'na', 'fx', 'fy', 'fa', 'w', 'r', 't', 'sx', 'sy', 'd'];
const ZERO = { x: 0, y: 0, b: 0, h: 0, n1: -100, n2: -92, f1: -66, f2: -60, ns: 1, fs: 1, nx: 0, ny: 0, na: 0, fx: 0, fy: 0, fa: 0, w: 70, r: 0, t: 0, sx: 1, sy: 1, d: 0, e: 0 };
const mkP = (o, b = ZERO) => ({ ...b, ...o });
const IDLE = mkP({ y: -.05, b: 5, h: 2, n1: -128, n2: -24, f1: -46, f2: 50, nx: -.1, fx: .1, w: 34 });
const STAND = mkP({ n1: -104, n2: -70, f1: -66, f2: -52, w: 62 });
const POSES = {
  stand: STAND, idle: IDLE,
  block: mkP({ x: -.06, y: -.1, b: -4, h: 8, n1: -62, n2: 62, f1: -28, f2: 82, w: 112, nx: -.16, fx: .08 }, IDLE),
  dashF: mkP({ x: .1, y: -.1, b: 24, h: -12, n1: -150, n2: -118, f1: -30, f2: 34, w: 176, nx: -.3, na: -34, ny: .08, fx: .34, fy: .04 }, IDLE),
  dashB: mkP({ x: -.1, y: -.06, b: -13, h: 9, n1: -70, n2: 30, f1: -20, f2: 40, w: 84, nx: -.3, fx: .02, fy: .1, fa: 18 }, IDLE),
  jump: mkP({ y: .08, b: 10, h: -6, n1: 140, n2: 96, f1: -8, f2: 32, w: 118, nx: -.16, ny: .3, na: -36, fx: .16, fy: .44, fa: -14 }, IDLE),
  hit: mkP({ x: -.2, y: -.08, b: -31, h: -26, n1: -58, n2: -6, f1: 6, f2: -28, w: 30, nx: -.2, fx: .05, e: 2 }, IDLE),
  hit2: mkP({ x: -.24, y: -.17, b: 30, h: 22, n1: -96, n2: -34, f1: -70, f2: -8, w: 8, nx: -.3, na: -16, fx: -.02, e: 2 }, IDLE), // จุกท้อง ตัวงอ
  hit3: mkP({ x: -.15, y: -.12, b: -14, h: 27, n1: -118, n2: -92, f1: -34, f2: -66, w: -28, nx: -.3, fx: .1, fa: 12, e: 2 }, IDLE), // หน้าหันสะบัด
  fall: mkP({ y: .06, d: .02, b: -16, h: -14, n1: 40, n2: 66, f1: 30, f2: 58, w: 96, nx: -.02, ny: .16, na: 6, fx: .16, fy: .34, fa: 14, r: 56, e: 2 }, IDLE),
  down: mkP({ y: 0, d: -.72, b: -3, h: -4, n1: 128, n2: 152, f1: 38, f2: 12, w: 170, nx: .02, ny: .1, fx: 0, fy: .26, fa: 8, r: 88, e: 2 }, IDLE),
  stun: mkP({ x: -.05, y: -.12, b: 17, h: 24, n1: -88, n2: -72, f1: -78, f2: -62, w: -30, nx: -.12, fx: .06, e: 2 }, IDLE),
  cast: mkP({ x: .1, y: -.09, b: 9, h: -4, n1: -28, n2: 6, f1: 4, f2: 14, ns: 1.06, fs: 1.1, w: 34, nx: -.24, fx: .2, e: 1 }, IDLE),
  power: mkP({ y: -.13, b: -7, h: -10, n1: -146, n2: -196, f1: -30, f2: 38, w: 128, nx: -.24, fx: .22, e: 1 }, IDLE),
  win: mkP({ y: .01, b: -5, h: -7, n1: 74, n2: 88, f1: -64, f2: -128, w: 98, nx: -.03, fx: .03, e: 0 }, STAND),
  raise: mkP({ y: .01, b: -8, h: -13, n1: 62, n2: 88, f1: 34, f2: 74, w: 92, nx: -.15, fx: .14, e: 1 }, IDLE),
  flute: mkP({ x: .02, y: -.04, b: 2, h: 5, n1: -72, n2: 60, f1: -44, f2: 98, w: 4, nx: -.1, fx: .1, e: 0 }, IDLE),
  draw: mkP({ x: -.05, y: -.08, b: -4, h: -2, n1: 178, n2: 2, f1: 3, f2: 3, w: 90, nx: -.2, fx: .2, e: 1 }, IDLE),
};
for (const n in POSES) POSES[n].f = n; POSES.hit2.f = POSES.hit3.f = 'hit';
// ท่าโจมตี: d ระยะเวลา, at จังหวะโดน, lim อวัยวะที่ใช้, k = [สัดส่วนเวลาก่อนโดน(0..1) หรือหลังโดน(1..2), ท่า]
const A = (d, at, lim, ...k) => ({ d, at, lim, k: k.map(([u, o]) => [u, mkP({ e: 1, ...o }, IDLE)]) });
const ANIMS = {
  jab: A(.3, .11, 'eF', [.4, { x: -.05, b: -3, f1: -96, f2: 38, n1: -74, n2: 50 }], [1, { x: .17, y: -.08, b: 15, f1: 3, f2: 0, fs: 1.24, n1: -118, n2: 34, fx: .3, nx: -.22 }], [1.4, { x: .19, y: -.09, b: 17, f1: 5, f2: 1, fs: 1.26, n1: -124, n2: 30, fx: .3, nx: -.22 }]),
  cross: A(.34, .15, 'eN', [.45, { x: -.1, y: -.09, b: -11, n1: -156, n2: -20, f1: -20, f2: 40, w: 100, nx: -.2 }], [1, { x: .24, y: -.1, b: 25, h: -8, n1: -4, n2: 1, ns: 1.3, f1: -112, f2: 22, w: 32, nx: -.26, na: -26, fx: .36 }], [1.4, { x: .27, y: -.11, b: 29, h: -9, n1: -9, n2: -5, ns: 1.32, f1: -120, f2: 14, w: 18, nx: -.26, na: -30, fx: .36 }]),
  elbow: A(.36, .16, 'eN', [.45, { x: -.08, y: -.1, b: -13, n1: -128, n2: 44, f1: -14, f2: 60, w: 118 }], [1, { x: .32, y: -.09, b: 20, n1: 16, n2: 152, ns: 1.22, f1: -100, f2: -20, w: 150, fx: .42, nx: -.18, na: -30 }], [1.4, { x: .35, y: -.1, b: 25, n1: 28, n2: 166, ns: 1.24, f1: -112, f2: -30, w: 172, fx: .42, nx: -.18, na: -34 }]),
  knee: A(.36, .16, 'kN', [.45, { x: -.06, y: -.12, b: 8, n1: 26, n2: 56, f1: 22, f2: 50, nx: -.28, na: -24 }], [1, { x: .28, y: .08, b: -14, h: 10, n1: -62, n2: -108, f1: -56, f2: -96, nx: .42, ny: .62, na: -52, fx: .2, fa: -12, w: -40 }], [1.4, { x: .3, y: .1, b: -17, h: 12, n1: -72, n2: -122, f1: -64, f2: -110, nx: .44, ny: .68, na: -56, fx: .2, fa: -14, w: -52 }]),
  kick: A(.4, .17, 'kN', [.45, { x: -.06, y: -.03, b: -6, n1: -116, n2: 20, f1: -22, f2: 64, nx: .1, ny: .46, na: -20 }], [1, { x: .1, y: .02, b: -30, h: 20, n1: -150, n2: -122, f1: -60, f2: 24, nx: 1.24, ny: .98, na: 62, fx: .05, fa: 0, w: 150 }], [1.35, { x: .12, y: .02, b: -33, h: 22, n1: -156, n2: -130, f1: -66, f2: 18, nx: 1.27, ny: 1.02, na: 66, fx: .05, w: 160 }]),
  swipe: A(.34, .15, 'eN', [.5, { x: -.08, y: -.06, b: -12, h: -4, n1: 122, n2: 150, f1: -12, f2: 26, w: 188 }], [.8, { x: .1, y: -.08, b: 6, n1: 62, n2: 74, ns: 1.12, w: 82, f1: -60, f2: 10 }], [1, { x: .22, y: -.12, b: 21, n1: -2, n2: -8, ns: 1.24, w: -4, f1: -112, f2: -40, fx: .32, nx: -.24, na: -22 }], [1.4, { x: .25, y: -.14, b: 28, n1: -58, n2: -72, ns: 1.14, w: -92, f1: -124, f2: -56, fx: .32, nx: -.24, na: -26 }]),
  slashB: A(.34, .15, 'eN', [.5, { x: -.06, y: -.13, b: 15, h: -8, n1: -128, n2: -150, f1: -18, f2: 44, w: -168 }], [.8, { x: .1, y: -.1, b: 6, n1: -62, n2: -50, ns: 1.12, w: -58 }], [1, { x: .22, y: -.05, b: -5, n1: 2, n2: 12, ns: 1.24, w: 18, f1: -106, f2: -60, fx: .3, nx: -.22, na: -18 }], [1.4, { x: .22, y: -.01, b: -14, h: -6, n1: 62, n2: 78, ns: 1.12, w: 112, f1: -118, f2: -82, fx: .3, nx: -.2, na: -12 }]),
  thrust: A(.44, .2, 'eN', [.55, { x: -.18, y: -.14, b: -9, n1: -166, n2: -8, f1: -2, f2: 14, w: 3, nx: -.24, fx: .06 }], [1, { x: .36, y: -.15, b: 27, h: -13, n1: 3, n2: 1, ns: 1.26, f1: -138, f2: -168, w: 0, nx: -.4, na: -36, fx: .5 }], [1.5, { x: .39, y: -.16, b: 29, h: -14, n1: 3, n2: 1, ns: 1.28, f1: -144, f2: -176, w: 0, nx: -.4, na: -38, fx: .5 }]),
  spinslash: A(.5, .25, 'eN', [.35, { x: -.1, y: -.14, b: 10, n1: 150, n2: 168, f1: -20, f2: 20, w: 196 }], [.75, { x: .1, y: .02, b: 0, n1: 172, n2: 176, f1: 4, f2: 0, w: 180, t: 250, nx: 0, fx: 0 }], [1, { x: .24, y: -.1, b: 17, n1: 4, n2: 0, ns: 1.26, w: 2, f1: -128, f2: -160, t: 360, fx: .36, nx: -.28, na: -24 }], [1.35, { x: .27, y: -.13, b: 25, n1: -36, n2: -48, ns: 1.18, w: -68, f1: -138, f2: -168, t: 360, fx: .36, nx: -.28, na: -28 }]),
  spinkick: A(.5, .26, 'kN', [.35, { x: -.06, y: -.14, b: 12, n1: -70, n2: 44, f1: -40, f2: 60 }], [.75, { x: .08, y: .12, b: -6, n1: -150, n2: -100, f1: -60, f2: 0, t: 250, nx: .2, ny: .5, fy: .14 }], [1, { x: .14, y: .14, b: -34, h: 24, n1: -160, n2: -140, f1: -84, f2: -40, t: 360, nx: 1.26, ny: 1.2, na: 60, fx: .02, fy: .12, w: 170 }], [1.35, { x: .16, y: .08, b: -36, h: 26, n1: -166, n2: -150, f1: -92, f2: -50, t: 360, nx: 1.28, ny: 1.12, na: 56, fx: .02, fy: .05, w: 178 }]),
  uppercut: A(.46, .19, 'eN', [.55, { x: -.02, y: -.27, b: 25, h: -12, n1: -118, n2: -66, f1: -20, f2: 60, w: -120, nx: -.16, fx: .16 }], [1, { x: .22, y: .1, b: -15, h: -17, n1: 48, n2: 82, ns: 1.24, f1: -98, f2: -60, w: 84, nx: -.12, ny: .06, na: -38, fx: .24, fa: -16 }], [1.5, { x: .23, y: .16, b: -21, h: -20, n1: 68, n2: 98, ns: 1.2, f1: -108, f2: -74, w: 108, nx: -.1, ny: .1, na: -42, fx: .22, fa: -18 }]),
  slam: A(.54, .26, 'eN', [.55, { x: -.09, y: .06, b: -21, h: -8, n1: 106, n2: 134, f1: 72, f2: 102, w: 176, nx: -.18, na: -14, fx: .1, fy: .16, fa: 12 }], [.82, { x: .08, y: .05, b: 4, n1: 62, n2: 70, ns: 1.12, f1: 34, f2: 44, w: 84 }], [1, { x: .28, y: -.25, b: 37, h: -20, n1: -16, n2: -30, ns: 1.24, f1: -64, f2: -30, w: -16, nx: -.32, na: -32, fx: .42 }], [1.55, { x: .29, y: -.28, b: 41, h: -22, n1: -26, n2: -42, ns: 1.2, f1: -74, f2: -40, w: -30, nx: -.32, na: -34, fx: .42 }]),
  lunge: A(.36, .12, 'kN', [.5, { x: .02, y: .12, b: 0, n1: -40, n2: 60, f1: 0, f2: 60, nx: .24, ny: .56, na: 0, fx: .1, fy: .1 }], [1, { x: .16, y: .22, b: -30, h: 20, n1: -146, n2: -106, f1: -40, f2: 40, nx: 1.24, ny: .94, na: 66, fx: .14, fy: .3, fa: -34, w: 150 }], [1.4, { x: .18, y: .1, b: -30, h: 20, n1: -150, n2: -112, f1: -46, f2: 34, nx: 1.24, ny: .86, na: 66, fx: .1, fy: .12, fa: -20, w: 154 }]),
  shoot: A(.5, .26, 'eN', [.6, { x: -.07, y: -.09, b: -5, h: -2, n1: 176, n2: 2, f1: 4, f2: 3, w: 90, nx: -.22, fx: .2 }], [.94, { x: -.1, y: -.1, b: -7, h: -2, n1: 182, n2: 3, f1: 4, f2: 3, w: 90, nx: -.22, fx: .2 }], [1, { x: -.05, y: -.09, b: -2, n1: 196, n2: 176, f1: 4, f2: 3, fs: 1.12, w: 84, nx: -.22, fx: .2 }], [1.5, { x: -.05, y: -.08, b: -2, n1: 206, n2: 196, f1: 3, f2: 2, fs: 1.08, w: 72, nx: -.22, fx: .2 }]),
  sweep: A(.42, .17, 'kN', [.5, { x: -.05, y: -.3, b: 18, h: -10, n1: -120, n2: -60, f1: -34, f2: 30, nx: -.24, fx: .1 }], [1, { x: .02, y: -.4, b: -16, h: 14, n1: -142, n2: -112, f1: -30, f2: 30, nx: 1.16, ny: .06, na: 40, fx: .02, fa: -10, w: 170 }], [1.4, { x: .04, y: -.4, b: -18, h: 15, n1: -148, n2: -118, f1: -34, f2: 26, nx: 1.2, ny: .1, na: 42, fx: .02, fa: -10, w: 176 }]),
  dive: A(.5, .18, 'kN', [.5, { y: .14, b: 10, n1: -60, n2: 40, f1: 0, f2: 50, nx: .1, ny: .5, fx: .1, fy: .4 }], [1, { x: .06, y: .1, b: -26, h: 16, n1: 160, n2: 172, f1: -46, f2: 26, nx: 1.05, ny: .3, na: 34, fx: .06, fy: .5, fa: -40, w: 178, r: 12 }], [1.8, { x: .06, y: .1, b: -26, h: 16, n1: 166, n2: 178, f1: -50, f2: 22, nx: 1.06, ny: .28, na: 34, fx: .06, fy: .5, fa: -40, w: 184, r: 14 }]),
  axe: A(.5, .24, 'kN', [.6, { x: -.02, y: .05, b: -26, h: 14, n1: -146, n2: -120, f1: -30, f2: 50, nx: .82, ny: 1.7, na: 88, fx: .04 }], [1, { x: .22, y: -.1, b: 6, n1: -132, n2: -84, f1: -70, f2: 10, nx: 1.12, ny: .52, na: 26, fx: .06, w: 130 }], [1.4, { x: .25, y: -.13, b: 13, n1: -126, n2: -74, f1: -80, f2: 4, nx: 1.02, ny: .14, na: 8, fx: .06, w: 120 }]),
};
for (const n in ANIMS) ANIMS[n].n = n;
const mixP = (a, b, m, o = {}) => { for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * m; o.e = m > .4 ? b.e : a.e; return o; };
// ง้างช้า → เหวี่ยงเร่ง → ค้างที่จุดกระทบ → ผ่อนกลับ
function sampleAnim(an, u) {
  const t = u * an.d, q = t < an.at ? t / an.at : 1 + (t - an.at) / (an.d - an.at), K = an.k; let i = 0; while (i < K.length && K[i][0] < q) i++;
  const a = i ? K[i - 1] : [0, IDLE], b = i < K.length ? K[i] : [2, IDLE], m = c01((q - a[0]) / (b[0] - a[0])), last = i >= K.length, s = i === 0 ? 1 - (1 - m) ** 2 : last ? ez(m) : b[0] <= 1 ? m ** 1.5 : 1 - (1 - m) ** 2;
  const o = mixP(a[1], b[1], s); if (last && a[1].t) o.t = 360; o.f = an.n + (q < .7 ? '.0' : '.1'); o.an = 1; o.hit = q > .75 && q < 1.5; return o;
}
for (const n in ANIMS) { const k = ANIMS[n].k[ANIMS[n].k.length > 3 || ANIMS[n].k[0][0] < .7 ? 0 : 1][1]; POSES[n + '.0'] = { ...k, f: n + '.0' }; }
// ---------- โครง ----------
const JN = ['hips', 'sp', 'ch', 'hd', 'aN', 'eN', 'hN', 'aF', 'eF', 'hF', 'lN', 'kN', 'fN', 'lF', 'kF', 'fF', 'w0', 'w1'], JI = {}; JN.forEach((j, i) => { JI[j] = i; });
const U = 1 / 620, HD = {};
// เมตริกซ์ 2 มิติ [a b c d x y]: หมุน th แล้วยืด s ตามแนว (ux,uy) ให้จุด (px,py) ไปอยู่ที่ (qx,qy)
function bone(M, o, px, py, qx, qy, th, s = 1, ux = 1, uy = 0, z = 1) { const c = Math.cos(th) * z, n = Math.sin(th) * z, k = s - 1, a = 1 + k * ux * ux, b = k * ux * uy, d = 1 + k * uy * uy; M[o] = c * a - n * b; M[o + 1] = c * b - n * d; M[o + 2] = n * a + c * b; M[o + 3] = n * b + c * d; M[o + 4] = qx - M[o] * px - M[o + 1] * py; M[o + 5] = qy - M[o + 2] * px - M[o + 3] * py; }
const NBN = 0, LEG = 1; // 0 ลำตัว 1-3 ขาใกล้ 4-6 ขาไกล 7 เชิงกราน 8 ชายผ้าหน้า 9.. ผ้า/หาง แล้วต่อด้วยแขน หัว อาวุธ
function heroArt(id, d, src) {
  const im = new Image(), tex = new T.Texture(im); tex.anisotropy = 4; tex.premultiplyAlpha = true; tex.minFilter = T.LinearMipmapLinearFilter; const ready = new Promise(r => { im.onload = () => { tex.needsUpdate = true; r(); }; im.onerror = r; }); im.src = src;
  const X0 = (d.k[6][0] + d.k[7][0]) / 2, g = d.g, P = ([x, y]) => [(x - X0) * U, (g - y) * U], [aF, aN, eF, eN, wF, wN, lF, lN, kF, kN, fF, fN] = d.k.map(P), mid = (a, b, t = .5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], ex = (a, b, t) => mid(a, b, 1 + t);
  const hips = mid(lN, lF), ch = mid(aN, aF), eye = P(d.e), neck = [ch[0] * .55 + eye[0] * .45 - .02, ch[1] + .05], hN = id === 'phip' ? ex(eF, wF, .32) : ex(eN, wN, .32), hF = ex(eF, wF, .32), dress = d.k[8][0] - d.k[9][0] < 125 && (id === 'sida' || id === 'wan');
  const rest = { hips, ch, neck, eye, aN, eN, wN, aF, eF, wF, lF, lN, kF, kN, fF, fN, hN, hF }; if (id === 'phip') { rest.uN = aF; rest.vN = eF; rest.yN = wF; } else { rest.uN = aN; rest.vN = eN; rest.yN = wN; }
  const cl = d.c.map(c => { const a = P(c), b = P(c.slice(2)); return { a, b, tail: id === 'hanu' }; });
  // จุดตาข่ายของแต่ละชิ้น + น้ำหนักกระดูก
  const pos = [], uv = [], part = [], W = [], idx = [], nb = 9 + cl.length, AN = nb, AF = nb + 2, HB = nb + 4, WB = nb + 5, NB = nb + 6, at = {};
  const seg = (x, y, a, b, r, k, p = 3) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = c01(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)), q = Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); return k / (Math.max(0, q - r) / .05 + .3) ** p; };
  const grid = (nm, gx, gy, w, pt) => { const [ax, ay, aw, ah, X, Y, Wd, Ht] = d.p[nm], b0 = pos.length / 3, i0 = idx.length; for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) { const u = i / gx, v = j / gy, isW = nm === 'w', x = isW ? (X + u * Wd) * U : (X + u * Wd - X0) * U, y = isW ? -(Y + v * Ht) * U : (g - Y - v * Ht) * U; pos.push(x, y, 0); uv.push((ax + u * aw) / d.w, 1 - (ay + v * ah) / d.h); part.push(pt); const ww = w(x, y), s = Object.values(ww).reduce((a, b) => a + b, 0); const l = Object.entries(ww).map(([k, v]) => [+k, v / s]).filter(e => e[1] > .012).sort((a, b) => b[1] - a[1]).slice(0, 5), z = l.reduce((a, e) => a + e[1], 0); W.push(l.map(e => [e[0], e[1] / z])); } for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const a = b0 + j * (gx + 1) + i; idx.push(a, a + 1, a + gx + 1, a + 1, a + gx + 2, a + gx + 1); } at[nm] = [b0, pos.length / 3 - b0, i0, idx.length - i0]; };
  const arm = (o, S, E, H, L) => (x, y) => { const v = [E[0] - S[0], E[1] - S[1]], n = [H[0] - E[0], H[1] - E[1]], q = (a, l) => [a[0] / l, a[1] / l], e = q(v, Math.hypot(...v)), f = q(n, Math.hypot(...n)), t = (x - E[0]) * (e[0] + f[0]) / 2 + (y - E[1]) * (e[1] + f[1]) / 2, m = ez(c01(t / .16 + .5)); return { [o]: 1 - m, [o + 1]: m }; };
  grid('f', 8, 20, arm(AF, aF, eF, wF), 1); const top = Math.min(hips[1] + .12, ch[1] - .2), lp = dress ? 1.3 : id === 'thot' || id === 'phip' ? 2.2 : 3, lr = dress ? .1 : id === 'thot' || id === 'hanu' ? .11 : .085;
  grid('b', 30, 46, (x, y) => { const w = { 0: seg(x, y, [hips[0], top], [ch[0], ch[1]], .2, 1.2, 3) + (y > ch[1] - .08 ? 60 : 0), 7: seg(x, y, [lN[0], hips[1] + .02], [lF[0], hips[1] + .02], .07, 1.1), 1: seg(x, y, [lN[0], lN[1] - .1], kN, lr, 1, lp), 2: seg(x, y, kN, fN, lr, 1.1, lp), 3: y < fN[1] + .05 ? seg(x, y, [fN[0], fN[1] - .04], [fN[0], .02], .09, 1.6) : 0, 4: seg(x, y, [lF[0], lF[1] - .1], kF, lr, 1, lp), 5: seg(x, y, kF, fF, lr, 1.1, lp), 6: y < fF[1] + .05 ? seg(x, y, [fF[0], fF[1] - .04], [fF[0] + .08, .02], .1, 1.6) : 0, 8: seg(x, y, [hips[0] + .01, hips[1] - .05], [hips[0] + .02, kN[1] + .02], dress ? .06 : .05, dress ? 1 : 1.3, dress ? 1.3 : 3) };
    if (y > hips[1] + .1) for (const k of [1, 2, 4, 5]) w[k] = 0; cl.forEach((c, i) => { w[9 + i] = seg(x, y, c.a, c.b, c.tail ? .05 : .1, 1.6); }); for (const e of d.x) w[0] += seg(x, y, P(e), P(e.slice(2)), .12, 5); return w; }, 0);
  for (const h of ['h0', 'h1', 'h2']) grid(h, 1, 1, () => ({ [HB]: 1 }), 2); grid('w', 1, 1, () => ({ [WB]: 1 }), 3); grid('n', 8, 20, arm(AN, rest.uN, rest.vN, rest.yN), 1);
  // เตรียมเป็นแถวตัวเลขล้วนให้เร็ว
  const n = W.length, WI = new Uint8Array(n * 5), WV = new Float32Array(n * 5); W.forEach((l, i) => l.forEach(([b, v], j) => { WI[i * 5 + j] = b; WV[i * 5 + j] = v; }));
  const topY = Math.max(...['h0', 'b'].map(k => (g - d.p[k][5]) * U)), wh = d.p.w; HD[id] = { tex: [tex], ready, tall: topY, rest, cl, rp: Float32Array.from(pos), uv: Float32Array.from(uv), r2: Float32Array.from(pos.filter((_, i) => i % 3 < 2)), part: Float32Array.from(part), WI, WV, n, idx, at, nb, AN, AF, HB, WB, NB, dress, tip: -wh[5] * U };
}
// ภาพท่าไม้ตาย 4 ช็อต (ตาราง 2x2) + ความลึก
const heroUlt = (id, src, dep) => { const mk = s => { const i = new Image(), t = new T.Texture(i); t.minFilter = T.LinearFilter; t.generateMipmaps = false; i.onload = () => { t.needsUpdate = true; }; i.src = s; return t; }, a = mk(src), b = mk(dep), w = setInterval(() => { if (HD[id]) { HD[id].ult = a; HD[id].dep = b; clearInterval(w); } }, 20); };
const VS = `attribute float aP;uniform float uFl,uY,uG;varying vec2 vU,vP,vR;varying float vK;attribute vec2 aR;
void main(){vR=aR;vP=position.xy;vU=uv;vK=aP;vec2 p=position.xy;p.x*=uFl;p.y+=uY;float k=length(modelMatrix[1].xyz);vec4 o=modelMatrix*vec4(0.,0.,0.,1.);
if(uG>.5){vec3 w=vec3(o.x+(p.x+p.y*.42)*k,.025,o.z-(p.y-uY*.6)*.3*k+.02);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
else{vec4 v=viewMatrix*vec4(o.xyz,1.);v.xy+=p*k;gl_Position=projectionMatrix*v;}}`;
const FS = `uniform sampler2D map;uniform float uT,uA,uF,uSh,uH,uG,uFl;uniform vec3 uR,uAm,uGl;varying vec2 vU,vP,vR;varying float vK;
void main(){vec4 t=texture2D(map,vU);if(vK<.5){float s=max(length(dFdx(vP))/(length(dFdx(vR))+1e-5),length(dFdy(vP))/(length(dFdy(vR))+1e-5));t*=1.-smoothstep(uT,uT*1.5,s);}if(t.a<.02)discard;if(uG>.5){gl_FragColor=vec4(0.,0.,0.,t.a*uA*.42);return;}vec3 c=t.rgb/max(t.a,.02),c0=c;
if(uH>.5&&(vK<1.5||vK>2.5)){float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,sa=d/(mx+.001),h=(c.g-c.b)/(d+.001),w=step(c.g,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.59,.11));
float au=w*smoothstep(.5,.66,sa)*smoothstep(.36,.5,h)*smoothstep(.35,.55,mx),rd=smoothstep(.1,.2,d)*(1.-w*smoothstep(.14,.26,h))*step(c.g,mx-.02);c=mix(mix(c,c.bgr,rd),vec3(.8,.95,1.2)*l*1.05,au);}
if(uSh>.5){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(.05,.02,.1),vec3(.5,.28,.86),l*l*1.3);float e=1.-smoothstep(.0,1.,min(min(texture2D(map,vU+vec2(.005,0.)).a,texture2D(map,vU-vec2(.005,0.)).a),texture2D(map,vU+vec2(0.,.004)).a));c+=uR*e*.8;}
float rim=1.-smoothstep(.2,1.,min(texture2D(map,vU+vec2(.004,.003)).a,texture2D(map,vU+vec2(-.004,.003)).a));c+=uGl*(rim*.9+.12);c=mix(c*uAm*mix(.8,1.04,smoothstep(0.,1.3,vP.y)),vec3(1.,.97,.9),uF*.42);gl_FragColor=vec4(c,t.a*uA);}`;
class Model {
  constructor(id, opt = {}) {
    const D = this.D = HD[id]; this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt); this.root.scale.setScalar(this.B.h);
    this.mirror = false; this.flash = 0; this.time = Math.random() * 5; this.lift = 0; this.wp = H[id].wp; this.amb = new T.Color('#ffffff'); this.glow = new T.Color(0, 0, 0); this.far = this.wp === 'bow' || !this.wp; this.bow = this.wp === 'bow'; this.J = new Float32Array(36); this.M = new Float32Array(D.NB * 6); this.c = null; this.ph = 0; this.cs = D.cl.map(() => [0, 0]); this.face = 0; this.hs = [0, 0]; this.pan = [0, 0];
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(D.rp.slice(), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('uv', new T.BufferAttribute(D.uv, 2)); g.setAttribute('aR', new T.BufferAttribute(D.r2, 2)); g.setAttribute('aP', new T.BufferAttribute(D.part, 1)); this.geo = g;
    // ลำดับวาด: แขนไกล → ลำตัว → หัว → อาวุธ → แขนใกล้ (คันศรอยู่หลังแขนไกล)
    this.ix = [0, 1, 2].map(e => { const o = this.far ? ['w', 'f', 'b', 'h' + e, 'n'] : ['f', 'b', 'h' + e, 'w', 'n'], a = []; for (const k of o) { const [, , i, n] = D.at[k]; for (let j = 0; j < n; j++) a.push(D.idx[i + j]); } return new T.BufferAttribute(new Uint16Array(a), 1); }); g.setIndex(this.ix[0]);
    const mk = (gr, order) => { const u = { map: { value: D.tex[0] }, uFl: { value: 1 }, uY: { value: 0 }, uG: { value: gr }, uT: { value: D.dress || id === 'thot' ? 30 : 5 }, uA: { value: 1 }, uF: { value: 0 }, uSh: { value: opt.shadow ? 1 : 0 }, uH: { value: opt.alt ? 1 : 0 }, uR: { value: new T.Color('#a03bff') }, uAm: { value: this.amb }, uGl: { value: this.glow } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, extensions: { derivatives: true }, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = order; m.u = u; this.tilt.add(m); return m; };
    this.sh = mk(1, 1); this.mesh = mk(0, 3); this.mat = this.mesh.material; this.snap(POSES.stand);
  }
  // ท่าเป้าหมาย + การเคลื่อนไหวตามธรรมชาติ
  aim(P, dt) {
    const g = this.g = mixP(P, P, 0, this.g || {}), t = this.time, f = P.f; g.e = P.e || 0; if (this.D.dress) { g.ny *= .3; g.fy *= .4; g.x += Math.max(0, g.nx - .3) * .5; g.nx *= .32; g.fx *= .4; g.ny *= .6; g.fy *= .6; if (g.nr) g.nr *= .4; g.na *= .4; }
    if (P.an) { if (this.far && !/^shoot/.test(f)) { g.w = this.bow ? 62 + (P.f1 + 40) * .3 : 90; } return g; }
    const br = Math.sin(t * 3.1), sw = Math.sin(t * 1.55);
    if (f === 'idle' || f === 'block' || f === 'stand' || f === 'win' || f === 'power' || f === 'flute' || f === 'draw') { const q = f === 'idle' ? 1 : .55; g.x += sw * .022 * q; g.y += (br * .016 - .012) * q; g.b += br * 1.5 * q; g.h -= Math.sin(t * 3.1 - .8) * 2 * q; g.n1 += Math.sin(t * 3.1 - .6) * 4 * q; g.n2 += Math.sin(t * 3.1 - 1.1) * 7 * q; g.f1 += Math.sin(t * 3.1 - .4) * 3 * q; g.f2 += Math.sin(t * 3.1 - 1) * 6 * q; g.w += Math.sin(t * 3.1 - 1.6) * 6 * q; }
    if ((f === 'idle') && /fan|lotus|mace|club/.test(this.wp)) { g.n1 -= 4; g.n2 -= 30; g.w -= 26; }
    if (f === 'power') { g.x += Math.sin(t * 61) * .008; g.y += Math.sin(t * 53) * .006; }
    if (f === 'dashF' || f === 'dashB') { this.ph += dt * (f === 'dashF' ? 19 : 15); const s = Math.sin(this.ph), c = Math.cos(this.ph), k = f === 'dashF' ? 1 : .55; g.nx = -.04 + s * .5 * k; g.fx = .04 - s * .5 * k; g.ny = Math.max(0, c) * .3 * k; g.fy = Math.max(0, -c) * .3 * k; g.na = -s * 26; g.fa = s * 26; g.y += Math.abs(c) * .05; g.n1 = -106 - s * 46; g.n2 = g.n1 + 62; g.f1 = -78 + s * 46; g.f2 = g.f1 + 74; g.w = 150 - s * 20; }
    if (f === 'stun') { g.x += Math.sin(t * 3.4) * .05; g.b += Math.sin(t * 3.4) * 7; g.h += Math.sin(t * 3.4 + 1) * 12; }
    if (f === 'cast' || f === 'raise') { g.n2 += Math.sin(t * 31) * 1.6; g.f2 += Math.sin(t * 27) * 1.6; }
    if (this.bow) { if (f === 'idle' || f === 'stand' || f === 'win') g.w = 70 + br * 3; else if (f !== 'draw') g.w = 66 + (g.f1 + 40) * .3; } else if (!this.wp) g.w = 90 + br * 2; if (this.id === 'thot' && f !== 'down') g.b *= .75;
    return g;
  }
  pose(dt) {
    const D = this.D, R = D.rest, c = this.c, M = this.M, J = this.J, put = (n, x, y) => { J[JI[n] * 2] = x; J[JI[n] * 2 + 1] = y; }, b = -c.b * D2R, rot = (v, o, a) => { const s = Math.sin(a), k = Math.cos(a), x = v[0] - o[0], y = v[1] - o[1]; return [o[0] + x * k - y * s, o[1] + x * s + y * k]; };
    // สะโพก/ลำตัว
    const off = [c.x, c.y], add = (v, o) => [v[0] + o[0], v[1] + o[1]], hp = add(R.hips, off), T0 = v => add(rot(v, R.hips, b), off), T7 = v => add(rot(v, R.hips, b * .25), off); bone(M, 0, R.hips[0], R.hips[1], hp[0], hp[1], b); bone(M, 42, R.hips[0], R.hips[1], hp[0], hp[1], b * .25);
    // ขา: งอเข่าครึ่งหนึ่ง ที่เหลือหดตามระยะลึก
    const leg = (o, L, K, F, dx, dy, a, sg) => { const h = T7(L), tx = F[0] + dx, ty = F[1] + dy, ux = tx - h[0], uy = ty - h[1], l1 = Math.hypot(K[0] - L[0], K[1] - L[1]), l2 = Math.hypot(F[0] - K[0], F[1] - K[1]), d = Math.hypot(ux, uy), full = (l1 + l2) * .999; let s = Math.min(1.16, Math.max(.45, d / full)), z = s < 1 ? 1 - (1 - s) * .5 : s, a1 = l1 * z, a2 = l2 * z; const dd = Math.min(d, (a1 + a2) * .9995), ca = Math.max(-1, Math.min(1, (a1 * a1 + dd * dd - a2 * a2) / (2 * a1 * dd))), th = Math.atan2(uy, ux) + Math.acos(ca) * sg, k = [h[0] + Math.cos(th) * a1, h[1] + Math.sin(th) * a1], fx = h[0] + ux * dd / d, fy = h[1] + uy * dd / d, r1 = Math.atan2(K[1] - L[1], K[0] - L[0]), r2 = Math.atan2(F[1] - K[1], F[0] - K[0]), t2 = Math.atan2(fy - k[1], fx - k[0]); bone(M, o * 6, L[0], L[1], h[0], h[1], th - r1, z, Math.cos(r1), Math.sin(r1)); bone(M, o * 6 + 6, K[0], K[1], k[0], k[1], t2 - r2, z, Math.cos(r2), Math.sin(r2)); bone(M, o * 6 + 12, F[0], F[1], fx, fy, a * D2R); return [h, k, [fx, fy]]; };
    const hiN = c.ny > .3, nl = leg(1, R.lN, R.kN, R.fN, c.nx, c.ny, c.na, hiN ? 1 : -1), fl = leg(4, R.lF, R.kF, R.fF, c.fx, c.fy, c.fa, 1); ['lN', 'kN', 'fN'].forEach((n, i) => put(n, ...nl[i])); ['lF', 'kF', 'fF'].forEach((n, i) => put(n, ...fl[i]));
    // ผ้าและหาง: ตามหลังแรงเหวี่ยง
    bone(M, 48, R.hips[0], R.hips[1], hp[0], hp[1], b * .3 + this.pan[0] + (nl[1][0] + fl[1][0] - R.kN[0] - R.kF[0] - c.x * 2) * .22); D.cl.forEach((q, i) => { const m = q.a[1] > R.hips[1] + .25 ? T0(q.a) : T7(q.a); bone(M, (9 + i) * 6, q.a[0], q.a[1], m[0], m[1], this.cs[i][0] + b * .35); });
    // แขน
    const armB = (o, S0, S, E, W, HH, a1, a2, z) => { const s = T0(S0), r1 = Math.atan2(E[1] - S[1], E[0] - S[0]), r2 = Math.atan2(W[1] - E[1], W[0] - E[0]), l1 = Math.hypot(E[0] - S[0], E[1] - S[1]), l2 = Math.hypot(HH[0] - E[0], HH[1] - E[1]), z1 = 1 + (z - 1) * .4, t1 = a1 * D2R, t2 = a2 * D2R, e = [s[0] + Math.cos(t1) * l1 * z1, s[1] + Math.sin(t1) * l1 * z1], h = [e[0] + Math.cos(t2) * l2 * z, e[1] + Math.sin(t2) * l2 * z]; bone(M, o * 6, S[0], S[1], s[0], s[1], t1 - r1, 1, 1, 0, z1); bone(M, o * 6 + 6, E[0], E[1], e[0], e[1], t2 - r2, 1, 1, 0, z); return [s, e, h]; };
    const na = armB(D.AN, R.aN, R.uN, R.vN, R.yN, R.hN, c.n1 - c.b * .4, c.n2 - c.b * .25, c.ns), fa = armB(D.AF, R.aF, R.aF, R.eF, R.wF, R.hF, c.f1 - c.b * .4, c.f2 - c.b * .25, c.fs); ['aN', 'eN', 'hN'].forEach((n, i) => put(n, ...na[i])); ['aF', 'eF', 'hF'].forEach((n, i) => put(n, ...fa[i]));
    // หัว
    const nk = T0(R.neck), ha = b * .55 - c.h * D2R + this.hs[0]; bone(M, D.HB * 6, R.neck[0], R.neck[1], nk[0], nk[1], ha, 1, 1, 0, this.id === 'thot' ? 1.04 : 1.1); const ey = [nk[0] + (R.eye[0] - R.neck[0]) * Math.cos(ha) - (R.eye[1] - R.neck[1]) * Math.sin(ha), nk[1] + (R.eye[0] - R.neck[0]) * Math.sin(ha) + (R.eye[1] - R.neck[1]) * Math.cos(ha)]; put('hd', ...ey); put('hips', ...hp); put('ch', ...T0(R.ch)); put('sp', ...T0([(R.hips[0] + R.ch[0]) / 2, (R.hips[1] + R.ch[1]) / 2]));
    // อาวุธ (ภาพตั้งตรง = 90 องศา)
    const hd = this.far ? fa[2] : na[2], wa = c.w * D2R, wz = 1 + ((this.far ? c.fs : c.ns) - 1) * .5; bone(M, D.WB * 6, 0, 0, hd[0], hd[1], wa - Math.PI / 2, 1, 1, 0, wz); put('w0', ...hd); put('w1', hd[0] + Math.cos(wa) * D.tip * wz, hd[1] + Math.sin(wa) * D.tip * wz);
    // หมุนทั้งตัว + หันรอบแกน + ยืดหด
    const r = c.r * D2R, cr = Math.cos(r), sr = Math.sin(r), px = hp[0], py = hp[1], tc = Math.cos(c.t * D2R), tw = Math.abs(tc) < .22 ? .22 * (tc < 0 ? -1 : 1) : tc, sx = c.sx * this.qx * tw, sy = c.sy * this.qy, fin = (o, i) => { const x = o[i] - px, y = o[i + 1] - py; o[i] = (px + x * cr - y * sr) * sx; o[i + 1] = (py + x * sr + y * cr) * sy + c.d; };
    for (let i = 0; i < 36; i += 2) fin(J, i); const p = this.geo.attributes.position, o = p.array, q = D.rp, WI = D.WI, WV = D.WV;
    for (let i = 0; i < D.n; i++) { const x = q[i * 3], y = q[i * 3 + 1]; let X = 0, Y = 0; for (let j = 0; j < 5; j++) { const w = WV[i * 5 + j]; if (!w) break; const m = WI[i * 5 + j] * 6; X += w * (M[m] * x + M[m + 1] * y + M[m + 4]); Y += w * (M[m + 2] * x + M[m + 3] * y + M[m + 5]); } o[i * 3] = X; o[i * 3 + 1] = Y; fin(o, i * 3); } p.needsUpdate = true;
  }
  // สปริงของผ้า หัว: แรงเฉื่อยจากการเคลื่อนที่
  sway(dt) {
    const c = this.c, wx = this.root.position.x * (this.mirror ? -1 : 1) / this.B.h + c.x, vx = dt ? Math.max(-9, Math.min(9, (wx - (this.wx === undefined ? wx : this.wx)) / dt)) : 0; this.wx = wx; const vy = this.v ? this.v.y : 0, t = this.time, st = (s, tgt, k, z) => { const n = 3, h = dt / n; for (let i = 0; i < n; i++) { s[1] += ((tgt - s[0]) * k - s[1] * z) * h; s[0] += s[1] * h; } };
    this.cs.forEach((s, i) => { const q = this.D.cl[i], sd = q.b[0] < q.a[0] ? -1 : 1; st(s, q.tail ? Math.sin(t * 2.2 + i) * .13 - vx * .05 : Math.max(-.75, Math.min(.75, -vx * .1 - vy * .06 * sd)) + Math.sin(t * 2.3 + i * 1.7) * .035, 70, 7); }); st(this.pan, Math.max(-.4, Math.min(.4, -vx * .06)) + Math.sin(t * 2.6) * .02, 90, 9); st(this.hs, Math.max(-.2, Math.min(.2, vx * .015)), 160, 14);
  }
  setFace(e) { if (e !== this.face) { this.face = e; this.geo.setIndex(this.ix[e]); } }
  update(dt, P, k = 18) {
    // กันภาพหาย: ถ้าค่าเสีย ให้ตั้งท่าใหม่ทันที
    if (!P || P.n1 === undefined) { window.__bad = (window.__bad || 0) + 1; P = POSES.idle; } if (!(Math.abs(this.c.x + this.c.y + this.c.n1 + this.c.w + this.c.t) < 1e6)) { window.__bad = (window.__bad || 0) + 1; this.pan = [0, 0]; this.hs = [0, 0]; this.snap(POSES.idle); }
    if (P.f !== this.raw) { const f = P.f; if (f === 'hit') { this.qx = .93; this.qy = 1.04; this.hs[1] += 7; } else if (f === 'down') { this.qx = 1.08; this.qy = .84; } else if (/\.1$/.test(f)) { this.qx = 1.05; this.qy = .97; } this.raw = f; }
    this.time += dt; const g = this.aim(P, dt), c = this.c, v = this.v, om = P.an ? 95 : P.f === 'hit' ? 42 : Math.max(13, k * 1.05), ze = P.an ? .95 : P.f === 'hit' ? .55 : .74, n = Math.max(1, Math.ceil(dt / .005)), h = dt / n;
    if (P.an && this.last !== 'an') c.t = 0; else if (!P.an && g.t === 0 && c.t > 180) { c.t -= 360; } this.last = P.an ? 'an' : '';
    for (const q of KEYS) { const w = q === 'w' ? om * .8 : om, z = 2 * ze * w; for (let i = 0; i < n; i++) { v[q] += ((g[q] - c[q]) * w * w - v[q] * z) * h; c[q] += v[q] * h; } } if (P.an && g.t) { c.t = g.t; v.t = 0; }
    const e = Math.exp(-13 * dt); this.qx = 1 + (this.qx - 1) * e; this.qy = 1 + (this.qy - 1) * e; if (dt) this.sway(Math.min(dt, .04)); this.setFace(P.f === 'down' ? 2 : g.e | 0); this.pose(dt); this.flash = Math.max(0, this.flash - dt * 7);
    if (this.scn !== this.root.parent) { this.scn = this.root.parent; this.amb.set(this.scn && this.scn.userData.amb || '#ffffff'); }
    const fl = this.mirror ? -1 : 1, jit = P.f === 'hit' && this.flash > 0 ? Math.sin(this.time * 90) * .03 : 0; this.tilt.position.x = 0; this.jit = jit; for (const m of [this.mesh, this.sh]) { m.u.uFl.value = fl; m.u.uY.value = this.lift; m.u.uF.value = this.flash; } if (jit) { const o = this.geo.attributes.position.array; for (let i = 0; i < o.length; i += 3) o[i] += jit; }
    this.sh.visible = !!(this.root.parent && this.root.parent.userData.tick); this.sh.u.uA.value = Math.max(.35, 1 - this.lift * .4); this.mesh.renderOrder = P.hit ? 5 : P.f === 'down' || P.f === 'fall' ? 2.5 : 3;
  }
  snap(P) { const f = P.f === 'dashF' ? POSES.stand : P; this.raw = f.f; this.qx = this.qy = 1; const g = this.aim(f, 0); this.c = { ...g }; this.v = {}; for (const k of KEYS) this.v[k] = 0; this.wx = undefined; this.cs.forEach(s => { s[0] = s[1] = 0; }); this.pose(0); this.mesh.u.uFl.value = this.sh.u.uFl.value = this.mirror ? -1 : 1; }
  world(j, v = new T.Vector3()) { const J = this.J, i = JI[j] === undefined ? JI.ch : JI[j], s = this.root.scale.x, r = this.root.position; return v.set(r.x + J[i * 2] * s * (this.mirror ? -1 : 1), r.y + (J[i * 2 + 1] + this.lift) * s, r.z + .15); }
  tip(v) { return this.world(this.wp && !this.bow ? 'w1' : 'hN', v); }
  dispose() { this.mesh.material.dispose(); this.sh.material.dispose(); this.geo.dispose(); for (const t of [this.D.tex[0], this.D.ult, this.D.dep]) if (t) t.dispose(); }
}
