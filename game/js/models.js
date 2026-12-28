// โมเดลฮีโร่ 3 มิติแบบมีกระดูก (ตาข่ายและพื้นผิวอยู่ใน heroes/<id>.js) + ระบบท่าทาง (หันหน้าไปทาง +z)
const T = THREE, D2R = Math.PI / 180;
const ramp = (() => { const t = new T.DataTexture(new Uint8Array([95, 150, 215, 255]), 4, 1, T.LuminanceFormat); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1),
};

const JN = ['hips', 'sp', 'ch', 'hd', 'aN', 'eN', 'aF', 'eF', 'lN', 'kN', 'lF', 'kF'];
/* ท่าทาง: องศา [x,y,z]; N=ข้างใกล้กล้อง F=ข้างไกล; y เป็นทิศเทียบกับคู่ต่อสู้
   rx=เอนทั้งตัว up=ยกตัว spin=หมุนทั้งตัว */
const P0 = { hips: [0, -40, 0], sp: [8, 10, 0], ch: [6, 0, 0], hd: [4, -22, 0], aN: [-38, -10, -14], eN: [-108, 0, 0], aF: [-62, 0, 10], eF: [-88, 0, 0], lN: [22, -30, -8], kN: [34, 0, 0], lF: [-34, 0, 6], kF: [34, 0, 0], rx: 0, up: 0, spin: 0 };
const pose = o => ({ ...P0, ...o });
const POSES = {
  idle: P0,
  block: pose({ sp: [18, 10, 0], hd: [14, -10, 0], aN: [-88, 25, 0], eN: [-118, 0, 0], aF: [-84, -20, 0], eF: [-120, 0, 0], lN: [26, -20, -8], kN: [52, 0, 0], lF: [-46, 0, 6], kF: [56, 0, 0] }),
  dashF: pose({ sp: [30, 0, 0], hd: [-22, -10, 0], aN: [40, 0, -20], eN: [-60, 0, 0], aF: [40, 0, 20], eF: [-60, 0, 0], lN: [38, 0, 0], kN: [60, 0, 0], lF: [-66, 0, 0], kF: [60, 0, 0], up: .08 }),
  dashB: pose({ sp: [-14, 10, 0], hd: [14, -20, 0], aN: [-50, 0, -40], eN: [-70, 0, 0], aF: [-70, 0, 40], eF: [-50, 0, 0], lN: [-10, 0, -10], kN: [30, 0, 0], lF: [-60, 0, 0], kF: [26, 0, 0], up: .16 }),
  hit: pose({ hips: [0, -20, 0], sp: [-24, -14, 0], ch: [-10, 0, 0], hd: [-32, -40, 0], aN: [-20, 0, -50], eN: [-40, 0, 0], aF: [-30, 0, 50], eF: [-40, 0, 0], lN: [16, -20, -10], kN: [20, 0, 0], lF: [-24, 0, 6], kF: [14, 0, 0], rx: -8 }),
  fall: pose({ hips: [0, -20, 0], sp: [-10, 0, 0], hd: [20, 0, 0], aN: [-90, 0, -40], eN: [-20, 0, 0], aF: [-90, 0, 40], eF: [-20, 0, 0], lN: [-50, 0, -10], kN: [40, 0, 0], lF: [-70, 0, 10], kF: [30, 0, 0], rx: -62, up: .75 }),
  down: pose({ hips: [0, -14, 0], sp: [0, 0, 0], ch: [0, 0, 0], hd: [6, -40, 0], aN: [-10, 0, -70], eN: [-14, 0, 0], aF: [-10, 0, 80], eF: [-20, 0, 0], lN: [-6, 0, -12], kN: [8, 0, 0], lF: [-34, 0, 10], kF: [60, 0, 0], rx: -88, up: .2 }),
  stun: pose({ sp: [26, 0, 0], ch: [16, 0, 0], hd: [34, -30, 14], aN: [0, 0, -8], eN: [-16, 0, 0], aF: [-10, 0, 8], eF: [-20, 0, 0], lN: [10, -20, -8], kN: [36, 0, 0], lF: [-26, 0, 6], kF: [40, 0, 0] }),
  cast: pose({ hips: [0, -30, 0], sp: [6, 0, 0], hd: [0, -10, 0], aN: [-92, 6, 0], eN: [-6, 0, 0], aF: [-92, -6, 0], eF: [-6, 0, 0], lN: [30, -20, -8], kN: [26, 0, 0], lF: [-40, 0, 6], kF: [46, 0, 0] }),
  raise: pose({ sp: [-12, 0, 0], ch: [-8, 0, 0], hd: [-26, -20, 0], aN: [-168, 0, -16], eN: [-20, 0, 0], aF: [-168, 0, 16], eF: [-20, 0, 0], up: .12 }),
  power: pose({ hips: [0, -60, 0], sp: [-6, 0, 0], ch: [-8, 0, 0], hd: [8, -30, 0], aN: [-14, -50, -44], eN: [-74, 0, 0], aF: [-14, -50, 44], eF: [-74, 0, 0], lN: [10, -60, -20], kN: [22, 0, 0], lF: [-10, -50, 20], kF: [22, 0, 0], up: .05 }),
  win: pose({ hips: [0, -66, 0], sp: [-4, 0, 0], ch: [-6, 0, 0], hd: [-10, -50, 0], aN: [-172, -60, -14], eN: [-14, 0, 0], aF: [10, -60, 34], eF: [-86, 0, 0], lN: [4, -66, -10], kN: [4, 0, 0], lF: [-4, -60, 12], kF: [6, 0, 0] }),
  stand: pose({ hips: [0, -46, 0], sp: [0, 0, 0], ch: [-6, 0, 0], hd: [2, -26, 0], aN: [-6, -40, -30], eN: [-44, 0, 0], aF: [-34, -20, 26], eF: [-66, 0, 0], lN: [8, -56, -12], kN: [10, 0, 0], lF: [-18, -14, 10], kF: [20, 0, 0] }),
};
// ท่าโจมตี: d ระยะเวลา, at จังหวะโดน, lim อวัยวะที่ใช้, keys [เวลา 0..1, ท่า]
const wind = pose({ hips: [0, -62, 0], sp: [4, -10, 0], aN: [10, -10, -30], eN: [-120, 0, 0] });
const ANIMS = {
  jab: { d: .3, at: .12, lim: 'eF', k: [[0, P0], [.35, pose({ hips: [0, -64, 0], sp: [14, -14, 0], aF: [-92, 0, 0], eF: [-2, 0, 0], aN: [-60, -10, -8], eN: [-120, 0, 0], lF: [-44, 0, 6], kF: [40, 0, 0] })], [1, P0]] },
  cross: { d: .34, at: .15, lim: 'eN', k: [[0, wind], [.4, pose({ hips: [0, 24, 0], sp: [18, 20, 0], aN: [-92, 0, 0], eN: [-2, 0, 0], aF: [-50, 0, 14], eF: [-120, 0, 0], lN: [34, 0, -6], kN: [30, 0, 0], lF: [-48, 0, 6], kF: [50, 0, 0] })], [1, P0]] },
  elbow: { d: .36, at: .16, lim: 'eN', k: [[0, wind], [.42, pose({ hips: [0, 40, 0], sp: [16, 26, 0], aN: [-104, 40, 0], eN: [-138, 0, 0], aF: [-40, 0, 20], eF: [-110, 0, 0], lN: [34, 10, -6], kN: [34, 0, 0], lF: [-44, 0, 6], kF: [46, 0, 0] })], [1, P0]] },
  uppercut: { d: .46, at: .2, lim: 'eN', k: [[0, pose({ sp: [34, -20, 0], aN: [20, -10, -20], eN: [-80, 0, 0], kN: [70, 0, 0], kF: [70, 0, 0], lF: [-60, 0, 0] })], [.45, pose({ hips: [0, 30, 0], sp: [-14, 10, 0], hd: [-20, 0, 0], aN: [-158, 0, 0], eN: [-26, 0, 0], aF: [-20, 0, 26], eF: [-90, 0, 0], lN: [16, 0, -6], kN: [10, 0, 0], lF: [-50, 0, 0], kF: [90, 0, 0], up: .28 })], [1, P0]] },
  knee: { d: .36, at: .16, lim: 'kN', k: [[0, wind], [.42, pose({ hips: [-14, 10, 0], sp: [-12, 0, 0], hd: [10, -10, 0], aN: [-40, 0, -20], eN: [-100, 0, 0], aF: [-120, 0, 0], eF: [-60, 0, 0], lN: [-104, 0, 0], kN: [124, 0, 0], lF: [4, 0, 4], kF: [6, 0, 0], up: .1 })], [1, P0]] },
  kick: { d: .4, at: .18, lim: 'kN', k: [[0, pose({ lN: [-60, 0, 0], kN: [100, 0, 0], sp: [-6, 0, 0] })], [.42, pose({ hips: [-22, 10, 0], sp: [-20, 0, 0], hd: [24, -10, 0], aN: [-10, 0, -40], eN: [-60, 0, 0], aF: [-50, 0, 20], eF: [-90, 0, 0], lN: [-74, 0, 0], kN: [2, 0, 0], lF: [18, 0, 4], kF: [12, 0, 0] })], [1, P0]] },
  spinkick: { d: .5, at: .27, lim: 'kN', k: [[0, pose({ sp: [10, -30, 0], spin: 0 })], [.5, pose({ hips: [-10, 20, 0], sp: [-14, 0, 0], hd: [10, 0, 0], aN: [-60, 0, -60], eN: [-30, 0, 0], aF: [-60, 0, 60], eF: [-30, 0, 0], lN: [-96, 0, 0], kN: [2, 0, 0], lF: [14, 0, 4], kF: [20, 0, 0], up: .2, spin: 360 })], [1, pose({ spin: 360 })]] },
  swipe: { d: .34, at: .15, lim: 'eN', k: [[0, pose({ hips: [0, -66, 0], sp: [6, -20, 0], aN: [-110, -110, 0], eN: [-50, 0, 0] })], [.42, pose({ hips: [0, 34, 0], sp: [22, 24, 0], aN: [-78, 34, 0], eN: [-12, 0, 0], aF: [0, 0, 30], eF: [-80, 0, 0], lN: [34, 0, -6], kN: [32, 0, 0], lF: [-48, 0, 6], kF: [50, 0, 0] })], [1, P0]] },
  swipeF: { d: .34, at: .15, lim: 'eF', k: [[0, pose({ hips: [0, 20, 0], sp: [6, 20, 0], aF: [-130, 80, 0], eF: [-50, 0, 0] })], [.42, pose({ hips: [0, -60, 0], sp: [24, -20, 0], aF: [-70, -30, 0], eF: [-10, 0, 0], aN: [0, 0, -30], eN: [-80, 0, 0], lF: [-50, 0, 6], kF: [52, 0, 0] })], [1, P0]] },
  slam: { d: .54, at: .27, lim: 'eN', k: [[0, pose({ sp: [-24, 0, 0], hd: [10, 0, 0], aN: [-178, 0, -6], eN: [-40, 0, 0], aF: [-178, 0, 6], eF: [-40, 0, 0], up: .3, lN: [30, 0, -6], kN: [70, 0, 0] })], [.5, pose({ sp: [48, 0, 0], ch: [16, 0, 0], hd: [-30, 0, 0], aN: [-64, 0, 0], eN: [-6, 0, 0], aF: [-64, 0, 0], eF: [-6, 0, 0], lN: [30, 0, -8], kN: [60, 0, 0], lF: [-64, 0, 8], kF: [74, 0, 0] })], [1, P0]] },
  lunge: { d: .36, at: .13, lim: 'kN', k: [[0, POSES.dashF], [.36, pose({ hips: [-20, 0, 0], sp: [-10, 0, 0], hd: [14, -10, 0], aN: [-20, 0, -40], eN: [-70, 0, 0], aF: [-70, 0, 20], eF: [-60, 0, 0], lN: [-70, 0, 0], kN: [2, 0, 0], lF: [-20, 0, 4], kF: [96, 0, 0], up: .34 })], [1, P0]] },
};
// ท่าใช้อาวุธ  w=[ก้มเงย, หัน] ทิศปลายอาวุธเทียบกับคู่ต่อสู้ (0,0 = ชี้ตรงไปหา)
Object.assign(ANIMS, {
  slashB: { d: .34, at: .15, lim: 'eN', k: [[0, pose({ hips: [0, 20, 0], sp: [10, 26, 0], aN: [-84, 74, 0], eN: [-70, 0, 0], w: [20, 100] })], [.42, pose({ hips: [0, -30, 0], sp: [14, -22, 0], aN: [-84, -24, 0], eN: [-10, 0, 0], aF: [-20, 0, 34], eF: [-80, 0, 0], lN: [30, 0, -6], kN: [30, 0, 0], lF: [-48, 0, 6], kF: [50, 0, 0], w: [-4, -26] })], [1, P0]] },
  thrust: { d: .44, at: .2, lim: 'eN', k: [[0, pose({ hips: [0, -76, 0], sp: [2, -16, 0], aN: [34, -20, -16], eN: [-96, 0, 0], aF: [-80, 0, 0], eF: [-20, 0, 0], w: [2, 0] })], [.42, pose({ hips: [0, 30, 0], sp: [26, 20, 0], aN: [-94, 0, 0], eN: [-2, 0, 0], aF: [10, 0, 24], eF: [-60, 0, 0], lN: [46, 0, -6], kN: [14, 0, 0], lF: [-62, 0, 6], kF: [66, 0, 0], w: [-2, 0] })], [1, P0]] },
  spinslash: { d: .5, at: .26, lim: 'eN', k: [[0, pose({ sp: [10, -30, 0], aN: [-80, -80, 0], eN: [-30, 0, 0], w: [10, -100], spin: 0 })], [.5, pose({ hips: [0, 10, 0], sp: [12, 0, 0], aN: [-88, 10, 0], eN: [-6, 0, 0], aF: [-60, 0, 60], eF: [-20, 0, 0], lN: [24, 0, -10], kN: [40, 0, 0], lF: [-40, 0, 8], kF: [44, 0, 0], w: [0, 0], up: .12, spin: 360 })], [1, pose({ spin: 360 })]] },
  shoot: { d: .5, at: .26, lim: 'eN', k: [[0, pose({ hips: [0, -74, 0], sp: [0, -8, 0], hd: [0, 0, 0], aF: [-90, 0, 0], eF: [-4, 0, 0], aN: [-90, -52, 0], eN: [-128, 0, 0], lN: [16, -60, -14], kN: [18, 0, 0], lF: [-26, 0, 8], kF: [22, 0, 0], w: [90, 0] })], [.42, pose({ hips: [0, -74, 0], sp: [-4, -8, 0], hd: [0, 0, 0], aF: [-92, 0, 0], eF: [-2, 0, 0], aN: [-88, -96, 0], eN: [-70, 0, 0], lN: [18, -60, -14], kN: [18, 0, 0], lF: [-28, 0, 8], kF: [22, 0, 0], w: [86, 0] })], [1, P0]] },
});
Object.assign(POSES, {
  flute: pose({ hips: [0, -50, 0], sp: [2, 0, 0], ch: [0, 0, 0], hd: [6, -26, 0], aN: [-52, -14, -20], eN: [-112, 0, 0], aF: [-62, 14, 16], eF: [-104, 0, 0], lN: [8, -56, -10], kN: [14, 0, 0], lF: [-16, -14, 8], kF: [22, 0, 0], w: [4, 78], up: .04 }),
  draw: ANIMS.shoot.k[0][1],
});
ANIMS.swipe.k[0][1].w = [30, -100]; ANIMS.swipe.k[1][1].w = [-4, 24]; ANIMS.slam.k[0][1].w = [150, 0]; ANIMS.slam.k[1][1].w = [-14, 0]; ANIMS.cross.k[0][1].w = [0, 0]; ANIMS.cross.k[1][1].w = [0, 0]; ANIMS.uppercut.k[0][1].w = [-50, 0]; ANIMS.uppercut.k[1][1].w = [70, 0]; POSES.down.w = [4, 60]; POSES.stun.w = [-50, 0]; POSES.raise.w = [88, 0]; POSES.win.w = [84, 0]; POSES.hit.w = [60, -40];
const lerp = (a, b, t) => a + (b - a) * t;
function sampleAnim(an, u) {
  const k = an.k; let i = 0; while (i < k.length - 2 && u > k[i + 1][0]) i++;
  const [t0, a] = k[i], [t1, b] = k[i + 1]; let f = Math.min(1, Math.max(0, (u - t0) / (t1 - t0)));
  f = i === 0 ? f * f : f * f * (3 - 2 * f); // ง้างช้า ปล่อยเร็ว แล้วค่อยเก็บท่า
  const o = {}; for (const j of JN) o[j] = [0, 1, 2].map(n => lerp(a[j][n], b[j][n], f));
  for (const j of ['rx', 'up', 'spin']) o[j] = lerp(a[j], b[j], f); o.w = f < .5 && i ? a.w : b.w || a.w; if (i === 0 && f < .12) o.w = a.w; return o;
}


// ---------- ข้อมูลตาข่าย ----------
const HD = {}, BN = ['hips', 'sp', 'ch', 'hd', 'aN', 'eN', 'hN', 'aF', 'eF', 'hF', 'lN', 'kN', 'fN', 'lF', 'kF', 'fF'];
const PAR = { sp: 'hips', ch: 'sp', hd: 'ch', aN: 'ch', eN: 'aN', hN: 'eN', aF: 'ch', eF: 'aF', hF: 'eF', lN: 'hips', kN: 'lN', fN: 'kN', lF: 'hips', kF: 'lF', fF: 'kF' }, KID = { aN: 'eN', eN: 'hN', aF: 'eF', eF: 'hF', lN: 'kN', kN: 'fN', lF: 'kF', kF: 'fF' };
const SIZE = { krai: 1, sud: .86, phaen: 1.02, wan: .95, aphai: 1.01, hanu: 1.06, lak: 1, sida: .95, phip: 1.06, rama: 1.03, inda: 1.05, thot: 1.2 }, LEGK = { sida: .42, wan: .42 };
function heroData(id, d) {
  const bin = atob(d.geo), u8 = new Uint8Array(bin.length); for (let i = 0; i < u8.length; i++) u8[i] = bin.charCodeAt(i);
  const n = d.n, f = d.f, buf = u8.buffer; let o = 0; const take = (C, k) => { const a = new C(buf, o, k); o += k * C.BYTES_PER_ELEMENT; return a; };
  const sh = (d.j.aN[1] + d.j.aF[1]) / 2 - d.y0, K = 1.5 / sh, p = take(Int16Array, n * 3), uv = take(Uint16Array, n * 2), ix = take(Uint16Array, f * 3), nr = take(Int8Array, n * 3), bi = take(Uint8Array, n * 4), bw = take(Uint8Array, n * 4), cl = take(Uint8Array, n);
  const P = new Float32Array(n * 3), cx = d.j.hips[0], cz = d.j.hips[2]; for (let i = 0; i < n; i++) { P[i * 3] = (p[i * 3] / 30000 - cx) * K; P[i * 3 + 1] = (p[i * 3 + 1] / 30000 - d.y0) * K; P[i * 3 + 2] = (p[i * 3 + 2] / 30000 - cz) * K; }
  const nr4 = new Int8Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) nr4[i * 4 + c] = nr[i * 3 + c];
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(nr4, 4), 3, 0, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2, true)); g.setAttribute('skinIndex', new T.BufferAttribute(bi, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(bw, 4, true)); g.setAttribute('cloth', new T.BufferAttribute(cl, 1, true)); g.setIndex(new T.BufferAttribute(ix, 1));
  const j = {}; for (const b of BN) j[b] = new T.Vector3((d.j[b][0] - cx) * K, (d.j[b][1] - d.y0) * K, (d.j[b][2] - cz) * K);
  const q = {}, down = new T.Vector3(0, -1, 0); for (const b of BN) { q[b] = new T.Quaternion(); if (KID[b]) q[b].setFromUnitVectors(down, j[KID[b]].clone().sub(j[b]).normalize()); } q.hN.copy(q.eN); q.hF.copy(q.eF);
  const inv = BN.map(b => new T.Matrix4().compose(j[b], q[b], new T.Vector3(1, 1, 1)).invert()), off = {};
  for (const b of BN) if (PAR[b]) off[b] = KID[PAR[b]] === b ? new T.Vector3(0, -j[b].distanceTo(j[PAR[b]]), 0) : j[b].clone().sub(j[PAR[b]]);
  const len = {}; for (const s of 'NF') { len['t' + s] = j['l' + s].distanceTo(j['k' + s]); len['s' + s] = j['k' + s].distanceTo(j['f' + s]); } len.foot = Math.min(j.fN.y, j.fF.y); len.hip = j.hips.y - (j.lN.y + j.lF.y) / 2;
  const img = new Image(), tex = new T.Texture(img); tex.flipY = false; tex.anisotropy = 4; HD[id] = { g, inv, off, len, tex, tall: d.h * K, ready: new Promise(r => { img.onload = () => { tex.needsUpdate = true; r(); }; img.onerror = r; }) }; img.src = d.tex; d.geo = d.tex = null;
}
function heroUlt(id, src) { const i = new Image(), t = new T.Texture(i); i.onload = () => { t.needsUpdate = true; }; i.src = src; const w = setInterval(() => { if (HD[id]) { HD[id].ult = t; HD[id].ultSrc = src; clearInterval(w); } }, 20); }
// วัสดุ: ผิวภาพวาด + ทองสะท้อนแสง + แสงขอบ + ผ้าพลิ้ว
function heroMat(tex, o) {
  const u = { uT: { value: 0 }, uD: { value: 0 }, uF: { value: 0 }, uR: { value: new T.Color(o.rim || '#9fc4ff') }, uS: { value: o.shadow ? 1 : 0 }, uH: { value: o.alt ? 1 : 0 } };
  const m = new T.MeshPhongMaterial({ map: tex, skinning: !o.stiff, shininess: 46, specular: '#ffe2a0', side: T.DoubleSide }); m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute float cloth;uniform float uT,uD;varying float vHd;\n' + s.vertexShader.replace('#include <skinning_vertex>', `#include <skinning_vertex>
      vHd=0.;
      #ifdef USE_SKINNING
      vHd=dot(skinWeight,vec4(1.)-step(.5,abs(skinIndex-3.)));
      #endif
      transformed.x+=sin(uT*2.6+position.y*6.+position.z*4.)*.04*cloth;transformed.z+=(cos(uT*2.1+position.y*5.+position.x*3.)*.04-uD)*cloth;transformed.y+=abs(uD)*.4*cloth;`);
    s.fragmentShader = 'uniform float uF,uS,uH;uniform vec3 uR;varying float vHd;\n' + s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      vec3 c0=diffuseColor.rgb;float mx=max(c0.r,max(c0.g,c0.b)),mn=min(c0.r,min(c0.g,c0.b));float gold=smoothstep(.12,.4,c0.g-c0.b)*smoothstep(.45,.8,c0.r);
      if(uH>.5){float d=mx-mn,sa=d/(mx+.001),h=(c0.g-c0.b)/(d+.001),warm=step(c0.g,c0.r)*step(c0.b,c0.g),l=dot(c0,vec3(.3,.59,.11));float au=warm*smoothstep(.5,.66,sa)*smoothstep(.36,.5,h)*smoothstep(.35,.55,mx);float red=smoothstep(.1,.2,d)*(1.-warm*smoothstep(.14,.26,h))*step(c0.g,mx-.02);diffuseColor.rgb=mix(mix(mix(c0,c0.bgr,red),vec3(.8,.95,1.2)*l*1.05,au),c0,smoothstep(.3,.7,vHd));}
      if(uS>.5){float l=dot(c0,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(.05,.02,.1),vec3(.42,.24,.72),l*l);gold=0.;}`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=.04+gold*.55;')
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );', `float fr=pow(1.-min(1.,abs(dot(normalize(vViewPosition),normal))),3.);outgoingLight+=uR*fr*(.38*(1.-.75*smoothstep(.3,.7,vHd))+uS*.9);outgoingLight=mix(outgoingLight,vec3(1.,.97,.9),uF*.6);gl_FragColor=vec4(outgoingLight,diffuseColor.a);`);
  }; return m;
}
// ---------- อาวุธ (แกนยาวชี้ +z จุดจับอยู่ที่ 0) ----------
const WREST = { spear: [-8, -6], sword: [52, -8], fan: [58, 0], flute: [48, 0], club: [58, -10], bow: [80, 0], lotus: [78, 0], staff: [56, -8], mace: [54, -10] };
const WM = {}; const wm = (c, sh = 60, em) => WM[c + sh + (em || '')] || (WM[c + sh + (em || '')] = new T.MeshPhongMaterial({ color: c, shininess: sh, specular: sh > 50 ? '#fff0c0' : '#443322', emissive: em || '#000000', side: T.DoubleSide }));
const lathe = pts => new T.LatheGeometry(pts.map(([z, r]) => new T.Vector2(r, z)), 14).rotateX(Math.PI / 2);
const flat = (pts, th) => { const s = new T.Shape(); pts.forEach(([z, x], i) => i ? s.lineTo(x, z) : s.moveTo(x, z)); const g = new T.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: th * .8, bevelSize: th * .7, bevelSegments: 1, curveSegments: 8 }); return g.translate(0, 0, -th / 2).rotateX(Math.PI / 2).rotateZ(Math.PI / 2); };
const WGEO = {}; function weapon(k) {
  const G = new T.Group(), W = '#6b3f22', AU = '#e2a83a', ST = '#cfd8e2'; let n = 0;
  const A = (mk, c, sh, em, p, r) => { const q = k + n++, m = new T.Mesh(WGEO[q] || (WGEO[q] = mk()), wm(c, sh, em)); if (p) m.position.set(...p); if (r) m.rotation.set(...r); m.castShadow = true; G.add(m); return m; };
  if (k === 'spear') { A(() => lathe([[-.85, 0], [-.85, .02], [1, .02], [1, 0]]), W, 20); for (const z of [-.86, -.4, .3, .82]) A(() => lathe([[z, 0], [z, .03], [z + .035, .036], [z + .07, .03], [z + .07, 0]]), AU, 80); A(() => lathe([[.98, .024], [1.03, .05], [1.08, .026], [1.14, .045], [1.18, .02]]), AU, 80); A(() => new T.ConeGeometry(.075, .36, 4).rotateX(Math.PI / 2).scale(.3, 1, 1).translate(0, 0, 1.4), ST, 90); A(() => new T.ConeGeometry(.075, .08, 4).rotateX(-Math.PI / 2).scale(.3, 1, 1).translate(0, 0, 1.18), ST, 90); for (const y of [1, -1]) A(() => lathe([[1.08, .012], [1.2, .018], [1.3, 0]]).rotateX(-y * .32).translate(0, y * -.36 + y * .0, .06).translate(0, y * .0, 0), AU, 90); A(() => lathe([[1.15, .016], [1.45, .02], [1.52, .004]]), AU, 100); }
  if (k === 'sword') { A(() => lathe([[-.2, 0], [-.21, .035], [-.17, .04], [-.14, .022], [.08, .024], [.09, 0]]), '#3a2016', 20); A(() => lathe([[-.24, 0], [-.2, .036], [-.17, .03]]), AU, 90); A(() => lathe([[.08, .03], [.1, .075], [.125, .075], [.14, .03]]), AU, 90); A(() => flat([[.12, .032], [.5, .038], [.86, .055], [1.06, .035], [1.2, -.05], [.95, -.028], [.5, -.03], [.12, -.03]], .008), ST, 130, '#3a2c08'); A(() => flat([[.2, .008], [.9, .014], [.9, 0], [.2, -.004]], .02), '#ffd76a', 100, '#7a5410'); }
  if (k === 'club') { A(() => lathe([[-.24, 0], [-.23, .03], [-.18, .034], [-.15, .024], [.2, .026], [.24, .045], [.5, .075], [.76, .085], [.82, .05], [.84, 0]]), '#c9ccd4', 80); for (const z of [.22, .46, .72]) A(() => lathe([[z, .05 + z * .05], [z + .03, .075 + z * .04], [z + .06, .05 + z * .05]]), AU, 90); A(() => lathe([[.82, .05], [.88, .06], [.98, .02], [1.08, 0]]), AU, 90); A(() => lathe([[-.3, 0], [-.26, .04], [-.22, .03]]), AU, 90); }
  if (k === 'mace') { A(() => lathe([[-.4, 0], [-.39, .035], [.6, .032], [.6, 0]]), '#3b2450', 40); for (const z of [-.42, -.16, .14, .52]) A(() => lathe([[z, .03], [z + .03, .052], [z + .06, .03]]), AU, 90); A(() => lathe([[.56, .04], [.62, .12], [.78, .17], [.94, .15], [1.02, .07], [1.1, .05], [1.24, 0]]), AU, 90); A(() => new T.OctahedronGeometry(.07), '#c05cff', 120, '#6a1fb0', [0, .15, .8]); A(() => new T.OctahedronGeometry(.07), '#c05cff', 120, '#6a1fb0', [0, -.15, .8]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(() => new T.ConeGeometry(.03, .11, 6).rotateZ(-Math.PI / 2).translate(.2, 0, .8).rotateZ(a), AU, 90); } }
  if (k === 'staff') { A(() => lathe([[-.7, 0], [-.69, .022], [.7, .024], [.7, 0]]), W, 20); for (const z of [-.7, -.2, .2, .62]) A(() => lathe([[z, .02], [z + .03, .038], [z + .06, .02]]), AU, 80); A(() => new T.TorusGeometry(.09, .02, 8, 20, 4.6).rotateZ(.9).rotateY(Math.PI / 2).translate(0, 0, .8), AU, 90); A(() => new T.SphereGeometry(.055, 14, 10).translate(0, 0, .8), '#6fc4ff', 120, '#1d6fd0'); }
  if (k === 'flute') { A(() => lathe([[-.24, 0], [-.24, .026], [-.2, .02], [.3, .026], [.36, .045], [.38, 0]]), '#8a4a20', 70); for (const z of [-.22, -.04, .14, .3]) A(() => lathe([[z, .022], [z + .015, .034], [z + .03, .022]]), AU, 90); }
  if (k === 'lotus') { A(() => lathe([[-.3, 0], [-.3, .012], [.12, .012], [.12, 0]]), '#4f8a4a', 20); for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const a = (i + r * .5) / 8 * 6.283, t = .2 + r * .42; A(() => new T.SphereGeometry(1, 8, 6).scale(.036, .012, .1).translate(0, 0, .08).rotateX(-t).rotateZ(a).translate(0, 0, .11), ['#ffd3e8', '#ff9ac8', '#f06aa8'][r], 40, ['#6a3048', '#5a2040', '#4a1030'][r]); } A(() => new T.SphereGeometry(.03, 8, 6).translate(0, 0, .15), '#ffe27a', 60, '#a06a10'); }
  if (k === 'fan') { const N = 11; for (let i = 0; i < N; i++) { const a = (i / (N - 1) - .5) * 2.5; A(() => flat([[.02, .006], [.14, .012], [.36, .052], [.4, 0], [.36, -.052], [.14, -.012], [.02, -.006]], .004).rotateY(a), i % 2 ? '#c2366f' : '#e0568a', 40, '#3a0a1c'); A(() => flat([[.3, .046], [.33, .05], [.33, -.05], [.3, -.046]], .008).rotateY(a), AU, 90); } A(() => new T.SphereGeometry(.025, 8, 6), AU, 90); }
  if (k === 'bow') { const cv = s => new T.CatmullRomCurve3([[0, .0], [.2, .06], [.44, .02], [.62, -.13], [.72, -.12], [.78, -.03]].map(([z, y]) => new T.Vector3(0, -y, z * s))); for (const s of [1, -1]) { A(() => new T.TubeGeometry(cv(s), 24, .022, 7), AU, 90, '#3a2404'); for (const z of [.2, .44]) A(() => new T.OctahedronGeometry(.045).scale(.7, 1.3, 1).translate(0, z === .2 ? -.075 : -.03, z * s), AU, 100); A(() => new T.ConeGeometry(.03, .12, 7).rotateX(s > 0 ? Math.PI / 2 : -Math.PI / 2).translate(0, .02, .82 * s), AU, 100); } A(() => lathe([[-.09, .02], [-.08, .034], [.08, .034], [.09, .02]]), '#7a1f1f', 30); A(() => new T.CylinderGeometry(.004, .004, 1.3, 4).rotateX(Math.PI / 2).translate(0, .125, 0), '#fff6d0', 10, '#c8b060'); }
  if (k === 'bow') G.scale.setScalar(.88); return G;
}
const _q = new T.Quaternion(), _e = new T.Euler(0, 0, 0, 'YXZ'), _q2 = new T.Quaternion();
class Model {
  constructor(id, opt = {}) {
    const D = this.D = HD[id]; this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt);
    this.mirror = false; this.cur = JSON.parse(JSON.stringify(P0)); this.flash = 0; this.time = Math.random() * 5; this.drag = 0; this.wp = H[id].wp; this.lk = LEGK[id] || 1;
    const J = this.J = {}, bones = BN.map(b => { const q = J[b] = new T.Bone(); q.rotation.order = 'YXZ'; if (D.off[b]) q.position.copy(D.off[b]); return q; }); for (const b of BN) (PAR[b] ? J[PAR[b]] : this.tilt).add(J[b]);
    this.mat = heroMat(D.tex, { ...opt, rim: opt.shadow ? '#a03bff' : H[id].fx }); const m = this.mesh = new T.SkinnedMesh(D.g, this.mat); m.frustumCulled = false; m.castShadow = true; this.tilt.add(m); m.bind(new T.Skeleton(bones, D.inv), new T.Matrix4());
    if (this.wp) { this.W = weapon(this.wp); this.cw = [...WREST[this.wp]]; if (opt.shadow) this.W.traverse(o => { if (o.isMesh) o.material = wm('#2a1145', 30, '#3a1070'); }); } this.root.scale.setScalar(this.B.h);
  }
  // k = ความเร็วเข้าหาท่าเป้าหมาย
  update(dt, target, k = 18) {
    this.time += dt; const c = this.cur, a = 1 - Math.exp(-k * dt), J = this.J, L = this.D.len, br = Math.sin(this.time * 2.6);
    for (const j of JN) for (let n = 0; n < 3; n++) c[j][n] += (target[j][n] - c[j][n]) * a;
    c.rx += (target.rx - c.rx) * a; c.up += (target.up - c.up) * a; c.spin = target.spin;
    const m = this.mirror, s = m ? -1 : 1, lk = this.lk, set = (g, v, y, f = 1) => g.rotation.set(v[0] * f * D2R, y * s * D2R, v[2] * s * D2R), O = m ? { N: 'F', F: 'N' } : { N: 'N', F: 'F' };
    const yh = c.hips[1], yc = yh + c.sp[1] + c.ch[1];
    set(J.hips, c.hips, yh); set(J.sp, c.sp, c.sp[1]); J.sp.rotation.x += br * .015; set(J.ch, c.ch, c.ch[1]); J.ch.rotation.x -= br * .02; set(J.hd, c.hd, c.hd[1] - yc);
    for (const q of ['N', 'F']) {
      set(J['a' + O[q]], c['a' + q], c['a' + q][1] - yc); J['a' + O[q]].rotation.x += br * .03; J['a' + O[q]].rotation.z += (O[q] === 'N' ? -1 : 1) * .12; set(J['e' + O[q]], c['e' + q], 0); set(J['l' + O[q]], c['l' + q], (c['l' + q][1] - yh) * (lk < 1 ? .3 : 1), lk); set(J['k' + O[q]], c['k' + q], 0, lk);
      const lift = c['l' + q][0] < -62 && c.up > .05; J['f' + O[q]].rotation.x = lift ? .3 : Math.max(-.9, Math.min(.9, -((c['l' + q][0] + c['k' + q][0]) * lk + c.hips[0]) * D2R));
    }
    const reach = q => L['t' + O[q]] * Math.cos(c['l' + q][0] * lk * D2R) * Math.cos(c['l' + q][2] * D2R) + L['s' + O[q]] * Math.cos((c['l' + q][0] + c['k' + q][0]) * lk * D2R);
    J.hips.position.y = Math.max(reach('N'), reach('F')) + L.foot + L.hip;
    this.tilt.rotation.x = c.rx * D2R; this.tilt.rotation.y = c.spin * D2R; this.tilt.position.y = c.up;
    if (this.W) { const hk = this.wp === 'bow' ? (m ? 'hN' : 'hF') : (m ? 'hF' : 'hN'), hb = J[hk], t = target.w || WREST[this.wp], w = this.cw, b = 1 - Math.exp(-Math.max(k, 14) * dt); if (this.W.parent !== hb) { hb.add(this.W); this.W.position.set(0, -.085, .01); }
      w[0] += (t[0] - w[0]) * b; w[1] += (t[1] - w[1]) * b; hb.updateWorldMatrix(true, false); hb.getWorldQuaternion(_q).invert(); this.tilt.getWorldQuaternion(_q2); _e.set(-w[0] * D2R, w[1] * s * D2R, 0); this.W.quaternion.copy(_q.multiply(_q2)).multiply(_q2.setFromEuler(_e)); }
    this.drag += (Math.max(-.5, Math.min(.5, (this.vel || 0) * (m ? -1 : 1) * .05)) - this.drag) * Math.min(1, dt * 9);
    this.flash = Math.max(0, this.flash - dt * 7); const u = this.mat.userData.u; u.uT.value = this.time; u.uD.value = this.drag; u.uF.value = this.flash;
  }
  snap(p) { this.cur = JSON.parse(JSON.stringify(p)); if (this.W) this.cw = [...(p.w || WREST[this.wp])]; }
  world(j, v = new T.Vector3()) { const q = this.mirror && /[NF]$/.test(j) ? j.slice(0, -1) + (j.endsWith('N') ? 'F' : 'N') : j; return this.J[q].getWorldPosition(v); }
  tip(v = new T.Vector3()) { if (!this.W) return this.world('hN', v); return this.W.localToWorld(v.set(0, 0, { spear: 1.5, sword: 1.05, club: .8, mace: .9, staff: .8, fan: .36, lotus: .16, flute: .3, bow: 0 }[this.wp])); }
  dispose() { this.mat.dispose(); this.mesh.skeleton.dispose(); }
}
