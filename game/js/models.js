// โมเดลฮีโร่ปั้นจากรูปทรงพื้นฐาน + ระบบท่าทาง (หันหน้าไปทาง +z)
const T = THREE, D2R = Math.PI / 180;
const ramp = (() => { const t = new T.DataTexture(new Uint8Array([95, 150, 215, 255]), 4, 1, T.LuminanceFormat); t.magFilter = t.minFilter = T.NearestFilter; t.needsUpdate = true; return t; })();
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1),
};
const limbCache = {};
function limbGeo(a, m, b, len) {
  const k = [a, m, b, len].join(); if (limbCache[k]) return limbCache[k];
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10, r = u < .35 ? a + (m - a) * Math.sin(u / .35 * Math.PI / 2) : m + (b - m) * (1 - Math.cos((u - .35) / .65 * Math.PI / 2)); pts.push(new T.Vector2(r, -u * len)); }
  pts.reverse(); return limbCache[k] = new T.LatheGeometry(pts, 14);
}
const inkMat = new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: .014 } },
  vertexShader: 'uniform float w;void main(){vec3 n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=n*w;gl_Position=projectionMatrix*p;}',
  fragmentShader: 'void main(){gl_FragColor=vec4(.05,.03,.07,1.);}' });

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
const lerp = (a, b, t) => a + (b - a) * t;
function sampleAnim(an, u) {
  const k = an.k; let i = 0; while (i < k.length - 2 && u > k[i + 1][0]) i++;
  const [t0, a] = k[i], [t1, b] = k[i + 1]; let f = Math.min(1, Math.max(0, (u - t0) / (t1 - t0)));
  f = i === 0 ? f * f : f * f * (3 - 2 * f); // ง้างช้า ปล่อยเร็ว แล้วค่อยเก็บท่า
  const o = {}; for (const j of JN) o[j] = [0, 1, 2].map(n => lerp(a[j][n], b[j][n], f));
  for (const j of ['rx', 'up', 'spin']) o[j] = lerp(a[j], b[j], f); return o;
}

const BODY = { // h=สูง w=ความหนา
  mek: { h: 1, w: 1, skin: '#c98252', top: '#c98252', leg: '#2350c8', shin: '#c98252', arm: '#c98252', hair: '#1b1420' },
  kin: { h: .97, w: .8, fem: 1, skin: '#f0b98d', top: '#d93a6e', leg: '#a3214f', shin: '#ffc94a', arm: '#f0b98d', hair: '#2a1230' },
  yak: { h: 1.17, w: 1.38, skin: '#2f9a63', top: '#2f9a63', leg: '#8a2b2b', shin: '#d9a832', arm: '#2f9a63', hair: '#d9a832', eye: '#fff36b' },
  nak: { h: 1.05, w: 1, skin: '#46bfb2', top: '#0b6f78', leg: '#0a4f63', shin: '#0b6f78', arm: '#46bfb2', hair: '#e8c04a', eye: '#fdf38a' },
  van: { h: .93, w: .94, skin: '#d5d2cc', top: '#d5d2cc', leg: '#c22f2f', shin: '#d5d2cc', arm: '#d5d2cc', hair: '#f4f1ea', face: '#f0a58c' },
  smi: { h: 1.07, w: 1.18, skin: '#ee8b2a', top: '#ee8b2a', leg: '#4a2a1c', shin: '#ee8b2a', arm: '#ee8b2a', hair: '#2a1712', eye: '#f7ff70' },
  kho: { h: 1, w: .88, skin: '#5b2a7d', top: '#e5349a', leg: '#1d8fc4', shin: '#ffb627', arm: '#4fb84a', hair: '#ffb627' },
  kol: { h: 1.08, w: 1.14, skin: '#b98a45', top: '#8a5c2a', leg: '#5d6470', shin: '#b98a45', arm: '#5d6470', hair: '#c9a35a', eye: '#7af1ff' },
  kal: { h: 1.13, w: 1.08, skin: '#6d6480', top: '#2a1738', leg: '#1d1029', shin: '#3a2150', arm: '#2a1738', hair: '#d8d2e6', eye: '#e08bff' },
  jan: { h: .99, w: .8, fem: 1, skin: '#aab4e6', top: '#4a5fc4', leg: '#323f92', shin: '#b9c3ee', arm: '#aab4e6', hair: '#c9cff0' },
};
const SKINC = new T.Color();
class Model {
  constructor(id, opt = {}) {
    this.id = id; this.opt = opt; this.B = BODY[id]; this.mats = {}; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt);
    this.mirror = false; this.cur = JSON.parse(JSON.stringify(P0)); this.flash = 0; this.time = Math.random() * 5; this.sway = [];
    this.build(); this.root.scale.setScalar(this.B.h);
  }
  mat(c, glow) {
    const k = c + (glow || ''); if (this.mats[k]) return this.mats[k];
    const col = new T.Color(c); if (this.opt.shadow) col.lerp(SKINC.set('#2a1145'), .82);
    if (this.opt.alt && c !== this.B.skin && c !== this.B.face) col.offsetHSL(.42, 0, 0); // ชุดสีสำรองของผู้เล่น 2 เมื่อเลือกตัวซ้ำกัน
    const m = glow ? new T.MeshBasicMaterial({ color: this.opt.shadow ? '#d06bff' : c }) : new T.MeshToonMaterial({ color: col, gradientMap: ramp });
    if (this.opt.shadow && !glow) m.emissive.set('#1b0833'); m.userData.em = m.emissive ? m.emissive.clone() : null; return this.mats[k] = m;
  }
  add(p, g, c, pos = [0, 0, 0], s = 1, r = [0, 0, 0], glow) {
    const m = new T.Mesh(typeof g === 'string' ? GEO[g] : g, this.mat(c, glow)); m.position.set(...pos); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s);
    m.rotation.set(r[0] * D2R, r[1] * D2R, r[2] * D2R); if (!glow) { m.castShadow = true; const o = new T.Mesh(m.geometry, inkMat); m.add(o); } p.add(m); return m;
  }
  joint(p, x, y, z) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.order = 'YXZ'; p.add(g); return g; }
  build() {
    const B = this.B, w = B.w, f = B.fem, J = this.J = {}, A = this.add.bind(this);
    J.hips = this.joint(this.tilt, 0, 1, 0); J.sp = this.joint(J.hips, 0, .1, 0); J.ch = this.joint(J.sp, 0, .26, 0); J.hd = this.joint(J.ch, 0, .46, .02);
    const sw = (f ? .215 : .27) * w, hw = (f ? .115 : .11) * w;
    // ลำตัว
    A(J.hips, 's', B.leg, [0, 0, 0], [(f ? .2 : .18) * w, .15, .15 * w]);
    A(J.sp, 's', B.top, [0, .1, 0], [(f ? .135 : .17) * w, .22, .125 * w]);
    A(J.ch, 's', B.top, [0, .14, 0], [(f ? .2 : .265) * w, .25, .165 * w]);
    if (f) { for (const x of [-1, 1]) A(J.ch, 's', B.top, [x * .075, .12, .1], [.082, .08, .075]); }
    else { for (const x of [-1, 1]) { A(J.ch, 's', B.top, [x * .11 * w, .18, .095 * w], [.125 * w, .1, .085 * w]); A(J.sp, 's', B.top, [x * .055 * w, .15, .095 * w], [.055 * w, .05, .045]); A(J.sp, 's', B.top, [x * .055 * w, .04, .095 * w], [.055 * w, .05, .045]); } }
    A(J.ch, 's', B.arm === B.top ? B.top : B.skin, [0, .32, -.02], [(f ? .12 : .19) * w, .1, .1 * w]);
    A(J.ch, limbGeo(.07, .072, .085, .16), B.skin, [0, .46, .01], [w, 1, w]);
    // แขนขา
    for (const [s, k] of [[-1, 'N'], [1, 'F']]) {
      const a = J['a' + k] = this.joint(J.ch, s * sw, .27, 0), e = J['e' + k] = this.joint(a, 0, -.33, 0);
      A(a, 's', B.arm, [0, 0, 0], (f ? .085 : .125) * w); A(a, limbGeo(.07, .1, .062, .34), B.arm, [0, 0, 0], [(f ? .7 : 1) * w, 1, (f ? .7 : 1) * w]);
      A(e, limbGeo(.062, .082, .05, .3), B.arm, [0, 0, 0], [(f ? .75 : 1) * w, 1, (f ? .75 : 1) * w]);
      const h = J['h' + k] = this.joint(e, 0, -.35, 0); A(h, 's', B.glove || B.skin, [0, 0, 0], [.072 * (f ? .8 : 1.1) * w, .085, .078 * (f ? .8 : 1.1) * w]); A(h, 's', B.glove || B.skin, [-s * .03, .01, .06], .034 * w);
      const l = J['l' + k] = this.joint(J.hips, s * hw, -.04, 0), n = J['k' + k] = this.joint(l, 0, -.46, 0);
      A(l, limbGeo(.1, .135, .08, .47), B.leg, [0, 0, 0], [(f ? .85 : 1) * w, 1, (f ? .9 : 1) * w]); A(n, 's', B.shin, [0, 0, .01], .078 * w);
      A(n, limbGeo(.075, .094, .05, .44), B.shin, [0, 0, 0], [(f ? .8 : 1) * w, 1, (f ? .85 : 1) * w]);
      const t = J['f' + k] = this.joint(n, 0, -.44, 0); A(t, 's', B.boot || B.shin, [0, -.035, .06], [.068 * w, .055, .15]);
    }
    this.head(); this['x_' + this.id](A, J, B, w);
  }
  head() {
    const B = this.B, J = this.J, A = this.add.bind(this), F = B.face || B.skin, hd = J.hd;
    A(hd, 's', B.skin, [0, .15, 0], [.145, .175, .155]); A(hd, 's', F, [0, .07, .04], [.105, .1, .11]);
    if (this.id === 'kho' || this.id === 'kol') return;
    for (const x of [-1, 1]) {
      A(hd, 's', B.eye || '#ffffff', [x * .056, .155, .134], [.034, .019, .02], [0, 0, x * 14], 1);
      if (!B.eye) A(hd, 's', '#1a1020', [x * .052, .155, .15], [.012, .015, .008], [0, 0, 0], 1);
      A(hd, 'b', B.fem || this.id === 'mek' ? B.hair : '#2a1712', [x * .058, .195, .142], [.075, .017, .03], [0, x * 18, x * 20]); A(hd, 's', B.skin, [x * .145, .14, 0], [.022, .05, .035]);
    }
    if (this.id !== 'van' && this.id !== 'smi') { A(hd, 'c', F, [0, .13, .16], [.022, .075, .03]); A(hd, 's', B.fem ? '#c2264f' : '#6b2f2a', [0, .058, .142], [.036, .009, .012], [0, 0, 0], 1); }
  }
  skirt(c1, c2, len = .42) { // ผ้าเตี่ยวหน้า-หลัง และเข็มขัด
    const J = this.J, A = this.add.bind(this), w = this.B.w; A(J.hips, 't', c2, [0, .07, 0], [.17 * w, .15 * w, .3], [90, 0, 0]);
    for (const z of [1, -1]) { const g = this.joint(J.hips, 0, .05, z * .15 * w); A(g, 'b', c1, [0, -len / 2, 0], [.17 * w, len, .018]); A(g, 'b', c2, [0, -len, 0], [.18 * w, .04, .024]); this.sway.push([g, z]); }
    A(J.hips, 'o', c2, [0, .07, .17 * w], [.055, .055, .03]);
  }
  cuffs(c, up = 1) { const A = this.add.bind(this), w = this.B.w * (this.B.fem ? .78 : 1); for (const k of ['N', 'F']) { A(this.J['e' + k], 'y', c, [0, -.24, 0], [.074 * w, .1, .074 * w]); if (up) A(this.J['a' + k], 't', c, [0, -.17, 0], [.1 * w, .1 * w, .16], [90, 0, 0]); A(this.J['k' + k], 'y', c, [0, -.38, 0], [.072 * w, .07, .072 * w]); } }
  chada(c, gem, h = 1) { const hd = this.J.hd, A = this.add.bind(this); A(hd, 't', c, [0, .235, 0], [.145, .155, .22], [90, 0, 0]); A(hd, 's', c, [0, .28, 0], [.13, .1, .135]); [[.095, .37, .09], [.07, .44, .08], [.045, .51, .08]].forEach(([r, y, k]) => A(hd, 'y', c, [0, y, 0], [r, k * .7, r])); A(hd, 'c', c, [0, .53 + .15 * h, 0], [.036, .3 * h, .036]); A(hd, 'o', gem, [0, .27, .155], [.03, .045, .02], [0, 0, 0], 1); for (const x of [-1, 1]) A(hd, 'c', c, [x * .175, .2, 0], [.03, .2, .06], [0, 0, -x * 20]); }
  x_mek(A, J, B, w) {
    A(J.hd, 's', B.hair, [0, .2, -.025], [.158, .15, .16]); for (let i = 0; i < 9; i++) A(J.hd, 'c', B.hair, [Math.sin(i * 1.3) * .08, .32 + (i % 3) * .02, .09 - i * .024], [.045, .17, .045], [35 - i * 13, 0, Math.sin(i * 1.3) * -35]);
    A(J.hd, 't', '#f4f1ea', [0, .235, 0], [.15, .162, .2], [98, 0, 0]); A(J.hd, 't', '#e8412a', [0, .25, 0], [.15, .162, .1], [98, 0, 0]); for (const x of [-1, 1]) { const g = this.joint(J.hd, x * .05, .24, -.16); A(g, 'b', '#e8412a', [0, -.17, 0], [.04, .34, .012]); this.sway.push([g, -1.6]); }
    for (const k of ['N', 'F']) { A(J['h' + k], 's', '#e8412a', [0, 0, 0], [.1, .11, .105]); A(J['e' + k], 'y', '#f4f1ea', [0, -.24, 0], [.07, .13, .07]); A(J['l' + k], 'y', '#2350c8', [0, -.17, 0], [.152, .3, .15]); A(J['l' + k], 'y', '#ffc21a', [0, -.31, 0], [.156, .035, .154]); A(J['f' + k], 'y', '#f4f1ea', [0, .02, 0], [.064, .09, .064]); A(J['a' + k], 't', '#ffc21a', [0, -.15, 0], [.1, .1, .1], [90, 0, 0]); }
    A(J.hips, 't', '#ffc21a', [0, .08, 0], [.185, .16, .3], [90, 0, 0]); this.bolt(J.ch, [-.0, .16, .185], .8, '#ffe45c');
  }
  bolt(p, pos, s, c) { const g = new T.Group(); g.position.set(...pos); g.scale.setScalar(s); p.add(g); this.add(g, 'b', c, [.02, .05, 0], [.035, .11, .012], [0, 0, -25], 1); this.add(g, 'b', c, [-.02, -.04, 0], [.035, .11, .012], [0, 0, -25], 1); }
  x_kin(A, J, B) {
    A(J.hd, 's', B.hair, [0, .19, -.03], [.16, .17, .16]); A(J.hd, 's', B.hair, [0, .02, -.12], [.12, .22, .07]); this.chada('#ffc94a', '#ff3b6b', .7); this.skirt('#ff7aa5', '#ffc94a', .5); this.cuffs('#ffc94a');
    A(J.ch, 't', '#ffc94a', [0, .31, .02], [.13, .1, .25], [70, 0, 0]);
    this.wings = []; for (const x of [-1, 1]) { const g = this.joint(J.ch, x * .07, .24, -.13); for (let i = 0; i < 8; i++) { const a = (62 - i * 19) * D2R, L = .95 - Math.abs(i - 2) * .09; A(g, 's', i % 2 ? '#ffe3ec' : '#ff86ae', [x * Math.cos(a) * L * .52, Math.sin(a) * L * .52, -i * .012], [L * .5, .075, .018], [0, 0, x * a / D2R]); } A(g, 's', '#ffc94a', [x * .1, .07, .015], [.16, .09, .04], [0, 0, x * 30]); this.wings.push([g, x]); }
    for (let i = -1; i < 2; i++) { const g = this.joint(J.hips, i * .06, .02, -.14); A(g, 's', i ? '#ff86ae' : '#ffc94a', [i * .08, -.28, -.08], [.055, .34, .02], [14, 0, i * 16]); this.sway.push([g, -1]); }
  }
  x_yak(A, J, B, w) {
    this.chada('#e3b23a', '#ff4a3a', .8); this.skirt('#c43a2e', '#e3b23a', .46); this.cuffs('#e3b23a');
    for (const x of [-1, 1]) { A(J.hd, 'c', '#fffbe6', [x * .06, .075, .15], [.017, .085, .017], [-12, 0, x * -16]); A(J.hd, 's', '#ffffff', [x * .062, .16, .13], [.045, .038, .03], [0, 0, 0], 1); A(J.hd, 's', '#c22020', [x * .06, .158, .156], [.018, .02, .01], [0, 0, 0], 1); A(J['a' + (x < 0 ? 'N' : 'F')], 's', '#e3b23a', [x * .04, .06, 0], [.2, .11, .2]); A(J['a' + (x < 0 ? 'N' : 'F')], 'c', '#e3b23a', [x * .17, .17, 0], [.06, .26, .06], [0, 0, -x * 40]); }
    A(J.hd, 's', '#1d6b43', [0, .055, .135], [.085, .03, .04]); A(J.ch, 't', '#e3b23a', [0, .3, .04], [.21, .17, .3], [68, 0, 0]); A(J.ch, 'o', '#ff4a3a', [0, .16, .23], [.055, .07, .03], [0, 0, 0], 1);
    const c = this.joint(J.hN, 0, 0, .03); A(c, 'y', '#5a3420', [0, 0, .12], [.032, .62, .032], [90, 0, 0]); A(c, 'd', '#9aa08e', [0, 0, .56], [.15, .15, .24]); for (const z of [.42, .56, .7]) A(c, 't', '#e3b23a', [0, 0, z], [.155, .155, .16]);
  }
  x_nak(A, J, B, w) {
    A(J.hd, 's', '#0b6f78', [0, .2, -.03], [.158, .155, .16]); for (let i = 0; i < 5; i++) A(J.hd, 'c', '#e8c04a', [(i - 2) * .055, .36 - Math.abs(i - 2) * .03, .03], [.026, .24 - Math.abs(i - 2) * .045, .026], [-12, 0, (2 - i) * 15]); A(J.hd, 'o', '#ff5f6d', [0, .27, .15], [.03, .045, .02], [0, 0, 0], 1);
    const g = this.joint(J.ch, 0, .3, -.15); for (let i = 0; i < 7; i++) { const a = (i - 3) * 24 * D2R, x = Math.sin(a), y = Math.cos(a); A(g, 's', i % 2 ? '#0fa3a3' : '#0b6f78', [x * .3, y * .3 + .06, 0], [.085, .3, .04], [0, 0, -a / D2R]); A(g, 's', '#46bfb2', [x * .56, y * .56 + .06, .04], [.062, .085, .08]); for (const e of [-1, 1]) A(g, 's', '#fdf38a', [x * .56 + e * .03, y * .56 + .08, .115], [.014, .018, .01], [0, 0, 0], 1); A(g, 'c', '#e8c04a', [x * .67, y * .67 + .06, .02], [.022, .11, .022], [0, 0, -a / D2R]); }
    this.skirt('#0fa3a3', '#e8c04a', .5); this.cuffs('#e8c04a'); this.tail('#0b6f78', '#e8c04a', 9, .1, 0); A(J.ch, 't', '#e8c04a', [0, .31, .03], [.16, .13, .28], [68, 0, 0]);
    for (const k of ['N', 'F']) A(J['e' + k], 'c', '#0fa3a3', [0, -.12, -.1], [.03, .26, .1], [150, 0, 0]);
  }
  tail(c, tip, n, r, curl) { let p = this.J.hips; this.tl = []; for (let i = 0; i < n; i++) { const g = this.joint(p, 0, i ? 0 : -.02, i ? -.115 : -.13); this.add(g, 's', i > n - 3 ? tip : c, [0, 0, -.05], [r * (1 - i / n * .7), r * (1 - i / n * .7), .1]); this.tl.push([g, curl]); p = g; } }
  x_van(A, J, B) {
    A(J.hd, 's', '#ffffff', [0, .19, -.03], [.18, .185, .16]); for (let i = 0; i < 10; i++) { const a = (i - 4.5) * 30 * D2R; A(J.hd, 'c', '#ffffff', [Math.sin(a) * .17, .17 + Math.cos(a) * .17, -.02], [.05, .13, .05], [0, 0, -a / D2R]); }
    A(J.hd, 's', '#f0a58c', [0, .07, .11], [.085, .06, .07]); A(J.hd, 's', '#7c2c26', [0, .055, .165], [.05, .012, .02], [0, 0, 0], 1); for (const x of [-1, 1]) { A(J.hd, 's', '#f0a58c', [x * .185, .16, 0], [.03, .06, .045]); A(J.hd, 's', '#5a2418', [x * .02, .1, .176], [.009, .007, .006], [0, 0, 0], 1); A(J.hd, 's', '#f0a58c', [x * .055, .155, .115], [.05, .045, .03]); }
    A(J.hd, 't', '#ffc21a', [0, .25, 0], [.168, .172, .2], [100, 0, 0]); A(J.hd, 'o', '#e8412a', [0, .275, .175], [.03, .04, .02], [0, 0, 0], 1); this.skirt('#e8412a', '#ffc21a', .4); this.cuffs('#ffc21a'); this.tail('#f4f1ea', '#ffffff', 11, .05, 1); A(J.ch, 't', '#ffc21a', [0, .31, .03], [.16, .13, .2], [68, 0, 0]);
    const s = this.joint(J.ch, 0, .3, -.12); for (const x of [-1, 1]) { const g = this.joint(s, x * .06, 0, 0); A(g, 'b', '#e8412a', [x * .04, -.32, -.02], [.09, .64, .014]); this.sway.push([g, -2]); }
  }
  x_smi(A, J, B) {
    A(J.hd, 's', '#fff1dc', [0, .08, .115], [.09, .062, .085]); A(J.hd, 's', '#3a1a14', [0, .115, .19], [.028, .018, .016]); A(J.hd, 's', B.hair, [0, .2, -.06], [.17, .19, .15]);
    for (let i = 0; i < 9; i++) A(J.hd, 'c', B.hair, [Math.sin(i * 2.1) * .12, .28 - i * .035, -.14], [.055, .24, .055], [-70 - i * 9, 0, Math.sin(i * 2.1) * 25]); for (const x of [-1, 1]) { A(J.hd, 'c', B.skin, [x * .11, .335, .01], [.055, .12, .035], [0, 0, -x * 18]); A(J.hd, 'c', '#ffffff', [x * .04, .035, .165], [.012, .055, .012], [180, 0, 0]); for (const y of [0, 1]) A(J.hd, 'b', '#2a1712', [x * .125, .1 + y * .05, .075], [.06, .014, .05], [0, x * 40, x * 10]); }
    for (const k of ['N', 'F']) { const s = k === 'N' ? -1 : 1; for (let i = 0; i < 3; i++) { A(J['a' + k], 't', '#2a1712', [0, -.08 - i * .075, 0], [.108 - i * .006, .108 - i * .006, .13], [90 + s * 10, 0, 0]); A(J['e' + k], 't', '#2a1712', [0, -.07 - i * .075, 0], [.088 - i * .008, .088 - i * .008, .12], [90, 0, 0]); A(J['h' + k], 'c', '#fffbe6', [(i - 1) * .045, -.12, .035], [.017, .17, .017], [168, 0, 0]); } for (let i = 0; i < 2; i++) A(J['k' + k], 't', '#2a1712', [0, -.12 - i * .1, 0], [.098 - i * .012, .098 - i * .012, .1], [90, 0, 0]); }
    for (const x of [-1, 1]) for (let i = 0; i < 2; i++) A(J.sp, 'b', '#2a1712', [x * .165, .16 - i * .1, .04], [.08, .022, .1], [0, x * 35, x * 14]); this.skirt('#6b3b22', '#d8b27a', .36); this.tail(B.skin, '#2a1712', 9, .06, .7);
    A(J.ch, 's', '#fff1dc', [0, .13, .1], [.13, .16, .09]); for (let i = 0; i < 5; i++) A(J.ch, 'c', '#fffbe6', [(i - 2) * .06, .3 - (2 - Math.abs(i - 2)) * .035, .19], [.018, .09, .018], [180, 0, 0]);
  }
  x_kho(A, J, B) {
    // หน้ากากยาว จมูกงอน หมวกทรงหวด
    A(J.hd, 's', '#fff3da', [0, .13, .055], [.17, .25, .12]); A(J.hd, 'c', '#e8412a', [0, .13, .27], [.04, .3, .045], [72, 0, 0]); A(J.hd, 's', '#7c1c2a', [0, -.02, .15], [.1, .04, .04]);
    for (let i = 0; i < 6; i++) A(J.hd, 'b', '#ffffff', [(i - 2.5) * .028, -.005, .187], [.02, .035, .015], [0, 0, 0], 1);
    for (const x of [-1, 1]) { A(J.hd, 's', '#1a1020', [x * .075, .18, .15], [.046, .036, .03], [0, 0, x * 18]); A(J.hd, 's', '#ffe45c', [x * .075, .18, .178], [.02, .02, .01], [0, 0, 0], 1); A(J.hd, 't', '#1d8fc4', [x * .1, .07, .145], [.04, .04, .1], [0, x * 25, 0]); A(J.hd, 'c', '#4fb84a', [x * .22, .32, .02], [.05, .3, .05], [0, 0, -x * 38]); A(J.hd, 'c', '#ffb627', [x * .33, .46, .02], [.035, .16, .035], [0, 0, -x * 10]); }
    [['#ffb627', .19, .3, .1], ['#e5349a', .215, .39, .1], ['#1d8fc4', .175, .47, .08], ['#ffb627', .12, .54, .08]].forEach(([c, r, y, h]) => A(J.hd, 'y', c, [0, y, 0], [r, h, r * .9])); A(J.hd, 'c', '#e8412a', [0, .67, 0], [.08, .2, .08]);
    const c = ['#ffb627', '#e8412a', '#1d8fc4', '#4fb84a', '#fff3da']; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, g = this.joint(J.hips, Math.sin(a) * .16, .06, Math.cos(a) * .14); A(g, 'b', c[i % 5], [0, -.21, 0], [.065, .42, .014], [0, a / D2R, 0]); this.sway.push([g, Math.cos(a) * 1.4]); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, g = this.joint(J.ch, Math.sin(a) * .2, .3, Math.cos(a) * .13); A(g, 'b', c[(i * 2) % 5], [0, -.11, .03 * Math.cos(a)], [.09, .24, .014], [0, a / D2R, 0]); this.sway.push([g, Math.cos(a)]); } this.cuffs('#ffb627'); for (let i = -1; i < 2; i++) A(J.hips, 's', '#ffc94a', [i * .09, .03, .17], .035);
  }
  x_kol(A, J, B, w) {
    A(J.hd, 'y', '#8a5c2a', [0, .15, 0], [.165, .27, .165]); A(J.hd, 's', '#c9a35a', [0, .285, 0], [.168, .1, .168]); A(J.hd, 'b', '#17222c', [0, .17, .12], [.25, .085, .1]); for (const x of [-1, 1]) { A(J.hd, 'b', '#7af1ff', [x * .06, .17, .175], [.07, .028, .01], [0, 0, x * 10], 1); A(J.hd, 'y', '#5d6470', [x * .17, .15, 0], [.055, .05, .055], [0, 0, 90]); } for (let i = 0; i < 4; i++) A(J.hd, 'b', '#17222c', [0, .02 + i * .022, .16], [.13, .009, .02]); A(J.hd, 'c', '#c9a35a', [0, .43, 0], [.04, .22, .04]);
    A(J.ch, 'y', '#c9a35a', [0, .15, .15], [.165, .07, .165], [90, 0, 0]); A(J.ch, 'y', '#f5efdc', [0, .15, .19], [.138, .012, .138], [90, 0, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; A(J.ch, 'b', '#17222c', [Math.sin(a) * .115, .15 + Math.cos(a) * .115, .2], [.01, .025, .006], [0, 0, -a / D2R], 1); }
    this.clk = [.1, .07].map((l, i) => { const g = this.joint(J.ch, 0, .15, .205 + i * .006); this.add(g, 'b', i ? '#e8412a' : '#17222c', [0, l / 2, 0], [.014, l, .005], [0, 0, 0], 1); return g; });
    for (const k of ['N', 'F']) { const s = k === 'N' ? -1 : 1; A(J['a' + k], 'y', '#c9a35a', [s * .05, .02, 0], [.17, .12, .17], [0, 0, 90]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; A(J['a' + k], 'b', '#8a5c2a', [s * .05, .02 + Math.sin(a) * .18, Math.cos(a) * .18], [.1, .06, .06], [a / D2R, 0, 0]); } A(J['e' + k], 'y', '#b98a45', [0, -.19, 0], [.105, .2, .105]); A(J['h' + k], 'b', '#b98a45', [0, -.02, .01], [.19, .17, .19]); A(J['k' + k], 'y', '#b98a45', [0, -.24, 0], [.105, .3, .115]); A(J['f' + k], 'b', '#5d6470', [0, -.03, .05], [.17, .1, .3]); }
    A(J.hips, 'y', '#c9a35a', [0, .07, 0], [.21, .08, .19]); this.key = this.joint(J.ch, 0, .15, -.18); A(this.key, 'y', '#c9a35a', [0, 0, -.08], [.03, .2, .03], [90, 0, 0]); for (const x of [-1, 1]) A(this.key, 't', '#c9a35a', [x * .1, 0, -.2], [.085, .085, .2]);
  }
  x_kal(A, J, B, w) {
    A(J.hd, 's', B.hair, [0, .2, -.04], [.16, .16, .16]); A(J.hd, 's', B.hair, [0, 0, -.14], [.13, .34, .06]); A(J.hd, 'c', B.hair, [0, -.03, .13], [.045, .2, .035], [180, 0, 0]);
    A(J.hd, 't', '#2a1738', [0, .25, 0], [.155, .165, .25], [95, 0, 0]); for (let i = 0; i < 7; i++) { const a = (i - 3) * 32 * D2R; A(J.hd, 'c', i % 2 ? '#3a2150' : '#c9b458', [Math.sin(a) * .15, .38 + (i === 3 ? .05 : 0), Math.cos(a) * .13], [.026, .27 + (i === 3 ? .1 : 0), .026], [Math.cos(a) * 14, 0, -Math.sin(a) * 26]); }
    for (const x of [-1, 1]) { const k = x < 0 ? 'N' : 'F'; A(J['a' + k], 's', '#3a2150', [x * .03, .05, 0], [.18, .11, .18]); for (let i = 0; i < 3; i++) A(J['a' + k], 'c', '#c9b458', [x * (.06 + i * .05), .16 - i * .02, 0], [.03, .22, .03], [0, 0, -x * (15 + i * 25)]); A(J['e' + k], 'y', '#c9b458', [0, -.22, 0], [.078, .12, .078]); }
    A(J.ch, 'o', '#e08bff', [0, .15, .2], [.06, .09, .035], [0, 0, 0], 1); [[-.06, .05, 30], [.07, .08, -35], [-.09, .22, -40], [.08, .24, 30]].forEach(([x, y, r]) => A(J.ch, 'b', '#e08bff', [x, y, .182], [.012, .11, .012], [0, 0, r], 1)); this.skirt('#3a2150', '#c9b458', .62);
    for (let i = 0; i < 5; i++) { const g = this.joint(J.ch, (i - 2) * .11, .28, -.16); A(g, 'b', i % 2 ? '#2a1738' : '#1d1029', [(i - 2) * .05, -.6, -.04], [.15, 1.2 - Math.abs(i - 2) * .1, .016], [4, 0, (i - 2) * 5]); this.sway.push([g, -1.7]); }
    this.halo = this.joint(J.ch, 0, .42, -.26); this.add(this.halo, new T.TorusGeometry(.56, .018, 6, 48), '#e08bff', [0, 0, 0], 1, [0, 0, 0], 1); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; this.add(this.halo, 'o', i < 7 ? '#c9b458' : '#e08bff', [Math.cos(a) * .56, Math.sin(a) * .56, 0], [.045, .075, .03], [0, 0, a / D2R - 90]); }
  }
  x_jan(A, J, B) {
    A(J.hd, 's', B.hair, [0, .19, -.035], [.162, .17, .16]); A(J.hd, 's', B.hair, [0, -.08, -.14], [.12, .36, .06]); A(J.hd, 't', '#a9c4ff', [0, .25, 0], [.155, .16, .18], [98, 0, 0]); const m = this.joint(J.hd, 0, .43, -.02); this.add(m, new T.TorusGeometry(.13, .028, 8, 24, 4.2), '#fff6c8', [0, 0, 0], 1, [0, 0, -30], 1);
    this.skirt('#8ea6ff', '#fff6c8', .56); this.cuffs('#fff6c8'); A(J.ch, 't', '#fff6c8', [0, .31, .02], [.13, .1, .25], [70, 0, 0]); for (const x of [-1, 1]) { const g = this.joint(J.ch, x * .16, .26, -.1); A(g, 'b', '#8ea6ff', [0, -.42, 0], [.1, .84, .012]); this.sway.push([g, -2.4]); }
    const h = this.joint(J.ch, 0, .3, -.24); this.add(h, new T.TorusGeometry(.48, .022, 6, 40), '#fff6c8', [0, 0, 0], 1, [0, 0, 0], 1);
  }
  // k = ความเร็วเข้าหาท่าเป้าหมาย
  update(dt, target, k = 18) {
    this.time += dt; const c = this.cur, a = 1 - Math.exp(-k * dt), J = this.J, br = Math.sin(this.time * 2.6);
    for (const j of JN) for (let n = 0; n < 3; n++) c[j][n] += (target[j][n] - c[j][n]) * a;
    c.rx += (target.rx - c.rx) * a; c.up += (target.up - c.up) * a; c.spin = target.spin;
    const m = this.mirror, s = m ? -1 : 1, set = (g, v, y) => g.rotation.set(v[0] * D2R, y * s * D2R, v[2] * s * D2R), O = m ? { N: 'F', F: 'N' } : { N: 'N', F: 'F' };
    const yh = c.hips[1], yc = yh + c.sp[1] + c.ch[1];
    set(J.hips, c.hips, yh); set(J.sp, c.sp, c.sp[1]); J.sp.rotation.x += br * .02; set(J.ch, c.ch, c.ch[1]); J.ch.rotation.x -= br * .025; set(J.hd, c.hd, c.hd[1] - yc);
    for (const q of ['N', 'F']) {
      set(J['a' + O[q]], c['a' + q], c['a' + q][1] - yc); J['a' + O[q]].rotation.x += br * .03; set(J['e' + O[q]], c['e' + q], 0); set(J['l' + O[q]], c['l' + q], c['l' + q][1] - yh); set(J['k' + O[q]], c['k' + q], 0);
      const lift = c['l' + q][0] < -62 && c.up > .05; J['f' + O[q]].rotation.x = lift ? .3 : Math.max(-.9, Math.min(.9, -(c['l' + q][0] + c['k' + q][0] + c.hips[0]) * D2R));
    }
    const reach = q => .46 * Math.cos(c['l' + q][0] * D2R) * Math.cos(c['l' + q][2] * D2R) + .44 * Math.cos((c['l' + q][0] + c['k' + q][0]) * D2R);
    J.hips.position.y = Math.max(reach('N'), reach('F')) + .13;
    this.tilt.rotation.x = c.rx * D2R; this.tilt.rotation.y = c.spin * D2R; this.tilt.position.y = c.up;
    const vx = Math.min(1, Math.abs(this.vel || 0) / 6); for (const [g, z] of this.sway) g.rotation.x = (z > 0 ? -.12 : .12) * (1 + Math.abs(z) * .5) * (1 + .6 * Math.sin(this.time * 3 + g.position.x * 20)) + (z < 0 ? vx * .7 : 0);
    if (this.wings) for (const [g, x] of this.wings) { g.rotation.y = x * (.35 + .22 * Math.sin(this.time * 3.4) + vx * .5); g.rotation.z = x * .1 * Math.sin(this.time * 3.4); }
    if (this.tl) this.tl.forEach(([g, cu], i) => { g.rotation.y = .16 * Math.sin(this.time * 2.4 - i * .5); g.rotation.x = cu ? (i < 2 ? .1 : .3 * cu) : (i < 3 ? -.32 : .22); });
    if (this.halo) this.halo.rotation.z = this.time * .35; if (this.key) this.key.rotation.z = this.time * 1.4; if (this.clk) { this.clk[0].rotation.z = -this.time * .6; this.clk[1].rotation.z = -this.time * 3; }
    this.flash = Math.max(0, this.flash - dt * 7); const fl = this.flash; for (const q in this.mats) { const M = this.mats[q]; if (M.emissive) M.emissive.copy(M.userData.em).addScalar(fl * .75); }
  }
  snap(p) { this.cur = JSON.parse(JSON.stringify(p)); }
  world(j, v = new T.Vector3()) { const q = this.mirror && /[NF]$/.test(j) ? j.slice(0, -1) + (j.endsWith('N') ? 'F' : 'N') : j; return this.J[q].getWorldPosition(v); }
  dispose() { for (const q in this.mats) this.mats[q].dispose(); }
}
