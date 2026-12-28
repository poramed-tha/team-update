// ตัวละครภาพวาด: แต่ละท่าเป็นภาพ 1 เฟรม (heroes/<id>.js) ขยับด้วยการบิดตาข่าย ยืด-หด และเอียงตามแรง
const T = THREE, D2R = Math.PI / 180;
const GEO = {
  s: new T.SphereGeometry(1, 20, 14), b: new T.BoxGeometry(1, 1, 1), c: new T.ConeGeometry(1, 1, 14), y: new T.CylinderGeometry(1, 1, 1, 16),
  o: new T.OctahedronGeometry(1), t: new T.TorusGeometry(1, .16, 8, 28), d: new T.DodecahedronGeometry(1), p: new T.PlaneGeometry(1, 1, 12, 16),
};
const SIZE = { krai: 1, sud: .86, phaen: 1.02, wan: .95, aphai: 1.01, hanu: 1.06, lak: 1, sida: .95, phip: 1.06, rama: 1.03, inda: 1.05, thot: 1.2 };
// ---------- ท่าทาง ----------
const POSES = {}; for (const f of ['stand', 'idle', 'block', 'dashF', 'dashB', 'jump', 'hit', 'fall', 'down', 'stun', 'cast', 'power', 'win', 'raise', 'flute', 'draw']) POSES[f] = { f, spin: 0 };
// ท่าโจมตี: d ระยะเวลา, at จังหวะโดน, lim อวัยวะที่ใช้ (เฟรม .0 = ง้าง, .1 = ปล่อย)
const ANIMS = {
  jab: { d: .3, at: .11, lim: 'eF' }, cross: { d: .34, at: .15, lim: 'eN' }, elbow: { d: .36, at: .16, lim: 'eN' }, knee: { d: .36, at: .16, lim: 'kN' }, kick: { d: .4, at: .17, lim: 'kN' },
  swipe: { d: .34, at: .15, lim: 'eN' }, slashB: { d: .34, at: .15, lim: 'eN' }, thrust: { d: .44, at: .2, lim: 'eN' }, spinslash: { d: .5, at: .25, lim: 'eN', spin: 1 }, spinkick: { d: .5, at: .26, lim: 'kN', spin: 1 },
  uppercut: { d: .46, at: .19, lim: 'eN' }, slam: { d: .54, at: .26, lim: 'eN' }, lunge: { d: .36, at: .12, lim: 'kN' }, shoot: { d: .5, at: .26, lim: 'eN' }, sweep: { d: .42, at: .17, lim: 'kN' }, dive: { d: .5, at: .18, lim: 'kN' }, axe: { d: .5, at: .24, lim: 'kN' },
};
for (const n in ANIMS) ANIMS[n].n = n;
const ez = x => x * x * (3 - 2 * x), c01 = x => Math.min(1, Math.max(0, x));
// จังหวะท่า: ง้าง → ค้างสั้น ๆ → เหวี่ยงเร่ง → ส่งแรงเลยเป้า → เก็บท่า  (a → b ผสมด้วย m, f = ภาพที่ใช้วาด)
function sampleAnim(an, u) {
  u = Math.min(1, u + .03 / an.d); const a = an.at / an.d, n = an.n, w = n + '.0', h = n + '.1', s = an.spin ? c01((u - a * .2) / (a * .8)) : 0, r = (u - a) / (1 - a); let o;
  if (u < a * .5) o = { a: 'idle', b: w, m: 1 - (1 - u / (a * .5)) ** 2, f: w }; else if (u < a) { const x = (u - a * .5) / (a * .5); o = { a: w, b: h, m: x < .2 ? -.14 * (x / .2) : -.14 + 1.14 * ((x - .2) / .8) ** 1.7, f: x > .55 ? h : w }; }
  else if (r < .4) o = { a: w, b: h, m: 1 + .1 * Math.sin(r / .4 * 1.57), f: h }; else o = { a: h, b: 'idle', m: ez(c01((r - .4) / .6)), f: r > .68 ? 'idle' : h };
  o.w = 70; o.spin = s < 1 ? ez(s) * 360 : 0; return o;
}
// ท่าที่ฮีโร่บางตัวไม่มีภาพเฉพาะ ใช้ภาพใกล้เคียงแทน
const ALT = { 'swipe.0': ['slam.0'], 'spinslash.0': ['slam.0'], raise: ['win'], flute: ['cast'], draw: ['cast'], 'dive.0': ['jump'], 'shoot.0': ['draw'], 'shoot.1': ['draw', 'cast'], 'sweep.0': ['dashF'], 'lunge.0': ['dashF'], 'jab.1': ['cross.1', 'swipe.1'], 'cross.1': ['swipe.1'], 'swipe.1': ['cross.1'], 'slashB.1': ['swipe.1', 'jab.1'], 'elbow.1': ['cross.1', 'swipe.1'], 'knee.1': ['lunge.1'], 'kick.1': ['lunge.1'], 'axe.1': ['kick.1', 'lunge.1'], 'spinkick.1': ['kick.1', 'lunge.1'], 'spinslash.1': ['swipe.1', 'cross.1'], 'thrust.1': ['cross.1', 'swipe.1'] };
// ---------- โครงกระดูก 2 มิติ ----------
// RIG[id][ท่า] = พิกัดข้อต่อ (หน่วยตัวละคร) เรียงตาม JN; ภาพวาดทุกภาพถูกดัดตามโครงเดียวกันนี้ จึงขยับต่อเนื่องระหว่างท่าได้
const JN = ['hips', 'sp', 'ch', 'hd', 'aN', 'eN', 'hN', 'aF', 'eF', 'hF', 'lN', 'kN', 'fN', 'lF', 'kF', 'fF', 'w0', 'w1'], JI = {}; JN.forEach((j, i) => { JI[j] = i; });
const JP = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14, 6, 16], JV = [1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], NJ = 18; // JV = เลื่อนเป็นเวกเตอร์ นอกนั้นหมุนเป็นมุม
const RIG = {}; function heroRig(d) { for (const id in d) { RIG[id] = {}; for (const n in d[id]) RIG[id][n] = Float32Array.from(d[id][n], v => v / 1000); const ro = RIG[id]; for (const [n, b, k] of [['cross.0', 'idle', .5], ['thrust.0', 'idle', .55], ['knee.0', 'idle', .5], ['jab.0', 'idle', .7], ['slashB.0', 'idle', .7], ['elbow.0', 'idle', .6], ['swipe.0', 'slam.0', .1], ['spinslash.0', 'slam.0', .1]]) for (let i = 0; i < NJ * 2; i++) ro[n][i] = ro[b][i] + (ro[n][i] - ro[b][i]) * k; /* ง้างไม่เกินที่ภาพรับได้ */ for (const n in ro) { const r = ro[n]; r.up = /\.0$/.test(n) && n !== 'dive.0' ? Math.max(0, Math.min(r[25], r[31]) - .17) : 0; } } } // up = ส่วนที่ลอยจากพื้นตอนง้าง
const GX = 24, GY = 32, NV = (GX + 1) * (GY + 1), GUV = new Float32Array(NV * 2), GI = []; for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) { const i = y * (GX + 1) + x; GUV[i * 2] = x / GX; GUV[i * 2 + 1] = y / GY; if (x < GX && y < GY) GI.push(i, i + 1, i + GX + 1, i + 1, i + GX + 2, i + GX + 1); }
// กระดูก: [ต้น, ปลาย, รัศมี, น้ำหนัก, มุมบิดสูงสุด, ต่อปลาย]
const BONE = [[0, 2, .2, .3, 1.3, 0], [2, 3, .17, 1, .5, .3], [4, 5, .08, 1, 2.1, 0], [5, 6, .08, 1.2, 2.6, .1], [7, 8, .08, 1, 1.9, 0], [8, 9, .08, 1.2, 2.4, .1], [10, 11, .12, .8, .9, 0], [11, 12, .1, 1, .9, 0], [13, 14, .12, .8, .9, 0], [14, 15, .1, 1, .9, 0], [12, 12, .13, 1.5, 1, 0], [15, 15, .13, 1.5, 1, 0]], NB = BONE.length;
const wrap = a => { a %= 6.28318; return a > 3.14159 ? a - 6.28318 : a < -3.14159 ? a + 6.28318 : a; };
// ภาพ 1 เฟรม → จุดตาข่ายเดิม + น้ำหนักกระดูก (คำนวณครั้งแรกที่ใช้)
function skinOf(D, id, f) {
  const F = D.fr[f]; if (F.sk) return F.sk; const [, , , w, h, ox, oy, , pu] = F, B = RIG[id] && RIG[id][f], p = new Float32Array(NV * 2), W = B ? new Float32Array(NV * NB) : null;
  for (let i = 0; i < NV; i++) {
    const x = p[i * 2] = (GUV[i * 2] * w - ox) / pu, y = p[i * 2 + 1] = (GUV[i * 2 + 1] * h - (h - oy)) / pu; if (!B) continue; let sum = 0;
    for (let b = 0; b < NB; b++) { const [s, e, r, k, , ext] = BONE[b]; let ax = B[s * 2], ay = B[s * 2 + 1], dx = B[e * 2] - ax, dy = B[e * 2 + 1] - ay; const L = Math.hypot(dx, dy) || .01, q = ext / L; dx *= 1 + q; dy *= 1 + q;
      const t = c01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(x - ax - dx * t, y - ay - dy * t), v = k / (Math.max(0, d - r) / .07 + .25) ** 3; W[i * NB + b] = v; sum += v; }
    for (let b = 0; b < NB; b++) W[i * NB + b] /= sum;
  }
  return F.sk = { p, W, B };
}
const MX = new Float32Array(NB * 6);
function deform(out, sk, J) {
  const { p, W, B } = sk; if (!W || !J) { for (let i = 0; i < NV; i++) { out[i * 3] = p[i * 2]; out[i * 3 + 1] = p[i * 2 + 1]; } return; }
  let base = 0; const turn = [];
  for (let b = 0; b < NB; b++) {
    const [s, e, , , lim] = BONE[b], bx = B[e * 2] - B[s * 2], by = B[e * 2 + 1] - B[s * 2 + 1], jx = J[e * 2] - J[s * 2], jy = J[e * 2 + 1] - J[s * 2 + 1], L = Math.hypot(bx, by) || .01, M = Math.hypot(jx, jy) || .01, cf = c01((Math.min(L, M) - .05) / .1);
    let d = wrap(Math.atan2(jy, jx) - Math.atan2(by, bx) - base); d = lim * Math.tanh(d / lim) * cf + base; if (!b) base = d; if (b > 9) d = base + (turn[b === 10 ? 7 : 9] - base) * .5; turn[b] = d; const sc = 1 + (Math.min(1.35, Math.max(.65, M / L)) - 1) * cf, ux = bx / L, uy = by / L, c = Math.cos(d), n = Math.sin(d), o = b * 6;
    // R(d) · (ยืดตามแนวกระดูก sc)
    const k = sc - 1, a11 = 1 + k * ux * ux, a12 = k * ux * uy, a22 = 1 + k * uy * uy; MX[o] = c * a11 - n * a12; MX[o + 1] = c * a12 - n * a22; MX[o + 2] = n * a11 + c * a12; MX[o + 3] = n * a12 + c * a22; MX[o + 4] = J[s * 2] - MX[o] * B[s * 2] - MX[o + 1] * B[s * 2 + 1]; MX[o + 5] = J[s * 2 + 1] - MX[o + 2] * B[s * 2] - MX[o + 3] * B[s * 2 + 1];
  }
  for (let i = 0; i < NV; i++) { const x = p[i * 2], y = p[i * 2 + 1], q = i * NB; let X = 0, Y = 0; for (let b = 0; b < NB; b++) { const w = W[q + b]; if (w < .004) continue; const o = b * 6; X += w * (MX[o] * x + MX[o + 1] * y + MX[o + 4]); Y += w * (MX[o + 2] * x + MX[o + 3] * y + MX[o + 5]); } out[i * 3] = X; out[i * 3 + 1] = Y; }
}
// ---------- ภาพฮีโร่ ----------
const HD = {};
// d = { tall, s: [[ภาพ, กว้าง, สูง], ...], fr: { ท่า: [แผ่น, x, y, w, h, ox, oy, {ข้อต่อ: [x, y]}, พิกเซลต่อหน่วย] } }
function heroArt(id, d) {
  const tex = [], wait = d.s.map(([src], i) => new Promise(r => { const im = new Image(), t = tex[i] = new T.Texture(im); t.anisotropy = 4; t.premultiplyAlpha = true; im.onload = () => { t.needsUpdate = true; r(); }; im.onerror = r; im.src = src; }));
  HD[id] = { tex, fr: d.fr, tall: d.tall, dim: d.s.map(s => s.slice(1)), w: d.w, ready: Promise.all(wait) }; d.s.forEach(s => { s[0] = null; });
}
function heroUlt(id, src) { const i = new Image(), t = new T.Texture(i); i.onload = () => { t.needsUpdate = true; }; i.src = src; const w = setInterval(() => { if (HD[id]) { HD[id].ult = t; HD[id].ultSrc = src; clearInterval(w); } }, 20); }
function frameOf(id, f) { const F = HD[id].fr; if (F[f]) return f; for (const a of ALT[f] || []) { if (F[a]) return a; for (const b of ALT[a] || []) if (F[b]) return b; } return 'idle'; }
const VS = `uniform vec4 uQ,uV;uniform vec2 uS2;uniform float uT,uL,uA2,uFl,uX,uY,uG,uM;varying vec2 vU,vP,vW;
void main(){vW=position.xy;vU=uV.xy+uv*uV.zw;vP=uQ.xy+uv*uQ.zw;vec2 p=position.xy;float h=clamp(p.y,0.,2.4),e=smoothstep(.22,.8,abs(p.x));
p.x+=(sin(uT*2.6+p.y*1.4)*.011*h+sin(uT*3.4+p.y*5.+p.x*4.)*.016*e*smoothstep(.1,.5,h)*(1.-smoothstep(1.,1.6,h)))*uM;p.y+=sin(uT*2.6)*.011*h*uM;
float c=cos(uL),s=sin(uL);p.y-=.75;p=vec2(c*p.x+s*p.y,c*p.y-s*p.x);p.y+=.75;p*=uS2;p.x=(p.x+uX)*uFl;p.y+=uY;float k=length(modelMatrix[1].xyz);vec4 o=modelMatrix*vec4(0.,0.,0.,1.);
if(uG>.5){vec3 w=vec3(o.x+(p.x+p.y*.42)*k,.025,o.z-(p.y-uY*.6)*.3*k+.02);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
else{vec4 v=viewMatrix*vec4(o.xyz,1.);v.xy+=p*k;gl_Position=projectionMatrix*v;}}`;
const FS = `uniform sampler2D map;uniform float uA,uF,uSh,uH,uG;uniform vec3 uR,uAm;uniform vec4 uHd;uniform vec2 uP;uniform float uS;varying vec2 vU,vP,vW;
void main(){vec4 t=texture2D(map,vU)*smoothstep(.05,.066,distance(vW,uP));if(uS>.5){float s=max(length(dFdx(vW))/(length(dFdx(vP))+1e-5),length(dFdy(vW))/(length(dFdy(vP))+1e-5));t*=1.-smoothstep(1.7,2.5,s);}if(t.a<.02)discard;if(uG>.5){gl_FragColor=vec4(0.,0.,0.,t.a*uA*.42);return;}vec3 c=t.rgb/max(t.a,.02),c0=c;
if(uH>.5){float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,sa=d/(mx+.001),h=(c.g-c.b)/(d+.001),w=step(c.g,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.59,.11));
float au=w*smoothstep(.5,.66,sa)*smoothstep(.36,.5,h)*smoothstep(.35,.55,mx),rd=smoothstep(.1,.2,d)*(1.-w*smoothstep(.14,.26,h))*step(c.g,mx-.02);
c=mix(mix(mix(c,c.bgr,rd),vec3(.8,.95,1.2)*l*1.05,au),c0,1.-smoothstep(uHd.z*.8,uHd.z,distance(vP,uHd.xy)));}
if(uSh>.5){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(.05,.02,.1),vec3(.5,.28,.86),l*l*1.3);float e=1.-smoothstep(.0,1.,min(min(texture2D(map,vU+vec2(.006,0.)).a,texture2D(map,vU-vec2(.006,0.)).a),texture2D(map,vU+vec2(0.,.006)).a));c+=uR*e*.8;}
c=mix(c*uAm,vec3(1.,.97,.9),uF*.42);gl_FragColor=vec4(c,t.a*uA);}`;
const pick = (f, j) => f[7][j] || f[7].ch;
class Model {
  constructor(id, opt = {}) {
    const D = this.D = HD[id]; this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt); this.root.scale.setScalar(this.B.h);
    this.mirror = false; this.flash = 0; this.time = Math.random() * 5; this.lift = 0; this.lean = 0; this.ox = 0; this.sx = 1; this.sy = 1; this.fade = 0; this.act = 0; this.wp = H[id].wp; this.W = this.wp ? { updateWorldMatrix() {} } : null; this.amb = new T.Color('#ffffff');
    this.bow = this.wp === 'bow'; this.S = null; this.J = new Float32Array(NJ * 2); this.G = new Float32Array(NJ * 2); this.ph = 0;
    const mk = (g, order) => { const u = { map: { value: null }, uQ: { value: new T.Vector4() }, uV: { value: new T.Vector4() }, uHd: { value: new T.Vector4() }, uS2: { value: new T.Vector2(1, 1) }, uT: { value: 0 }, uL: { value: 0 }, uA2: { value: 0 }, uFl: { value: 1 }, uX: { value: 0 }, uY: { value: 0 }, uG: { value: g }, uM: { value: 1 }, uS: { value: 1 }, uP: { value: new T.Vector2(99, 0) }, uA: { value: 1 }, uF: { value: 0 }, uSh: { value: opt.shadow ? 1 : 0 }, uH: { value: opt.alt ? 1 : 0 }, uR: { value: new T.Color('#a03bff') }, uAm: { value: this.amb } };
      const m = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, extensions: { derivatives: true }, transparent: true, depthWrite: false, side: T.DoubleSide })); m.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(NV * 3), 3).setUsage(T.DynamicDrawUsage)); m.geometry.setAttribute('uv', new T.BufferAttribute(GUV, 2)); m.geometry.setIndex(GI); m.frustumCulled = false; m.renderOrder = order; m.u = u; this.tilt.add(m); return m; };
    this.sh = mk(1, 1); this.old = mk(0, 2); this.mesh = mk(0, 3); this.mat = this.mesh.material; this.sh.geometry.dispose(); this.sh.geometry = this.mesh.geometry; this.old.visible = false; if (D.w) { const w = this.wm = mk(0, 3.1), F = D.fr._w; w.u.map.value = D.tex[F[0]]; const [WW, HH] = D.dim[F[0]]; w.u.uV.value.set(F[1] / WW, 1 - (F[2] + F[4]) / HH, F[3] / WW, F[4] / HH); w.u.uM.value = 0; w.u.uS.value = 0; w.u.uQ.value.set(9, 9, 0, 0); } this.cur = 'stand'; this.put(this.mesh, frameOf(id, 'stand')); this.put(this.sh, this.cur);
  }
  put(m, f) { const F = this.D.fr[f], [s, x, y, w, h, ox, oy, , pu] = F, [W, Hh] = this.D.dim[s], u = m.u; u.map.value = this.D.tex[s]; u.uQ.value.set(-ox / pu, -(h - oy) / pu, w / pu, h / pu); u.uV.value.set(x / W, 1 - (y + h) / Hh, w / W, h / Hh); const q = pick(F, 'hd'); u.uHd.value.set((q[0] - ox) / pu, (oy - q[1]) / pu + .14, this.id === 'thot' ? .5 : .27, 0); m.f = f; }
  // เป้าหมายของข้อต่อในท่านี้ + การขยับตามธรรมชาติ (หายใจ โยกตัว วิ่ง)
  aim(P, dt) {
    const R = RIG[this.id], g = this.G, f = P.f, t = this.time, A = R[P.a || f] || R.idle, B = P.a ? R[P.b] || R.idle : A, m = P.a ? P.m : 0, fl = A.up + (B.up - A.up) * m; for (let i = 0; i < NJ * 2; i++) g[i] = A[i] + (B[i] - A[i]) * m - (i & 1 ? fl : 0);
    const mv = (l, x, y) => { for (const j of l) { g[JI[j] * 2] += x; g[JI[j] * 2 + 1] += y; } }, up = ['sp', 'ch', 'hd', 'aN', 'eN', 'hN', 'aF', 'eF', 'hF', 'w0', 'w1'];
    if (f === 'idle' && !P.a || f === 'block' || f === 'power' || f === 'win') { const q = f === 'idle' ? 1 : .55, b = Math.sin(t * 4.2), x = Math.sin(t * 2.1) * .022 * q, y = (-.022 + .022 * b) * q; mv(['hips', ...up, 'lN', 'lF'], x, y); mv(['kN', 'kF'], x * .5 + .012 * q, y * .4); const c = Math.sin(t * 4.2 - .7); mv(up.slice(1), .008 * c, .01 * c * q); mv(this.bow ? ['eN', 'hN'] : ['eN', 'hN', 'w0', 'w1'], .012 * Math.sin(t * 4.2 - 1.3), .018 * c * q); mv(this.bow ? ['eF', 'hF', 'w0', 'w1'] : ['eF', 'hF'], .016 * Math.sin(t * 4.2 - 1.7), .02 * Math.sin(t * 4.2 - 1.2) * q); mv(['w1'], 0, .03 * Math.sin(t * 4.2 - 2) * q); }
    else if (f === 'dashF' || f === 'dashB') { this.ph += dt * 15; for (const [h, k, e, z] of [['lN', 'kN', 'fN', 1], ['lF', 'kF', 'fF', -1]]) { const w = Math.sin(this.ph) * z * .34, X = g[JI[h] * 2], Y = g[JI[h] * 2 + 1], c = Math.cos(w), n = Math.sin(w); for (const j of [k, e]) { const i = JI[j] * 2, x = g[i] - X, y = g[i + 1] - Y; g[i] = X + c * x - n * y; g[i + 1] = Y + n * x + c * y; } } mv(this.bow ? ['eN', 'hN'] : ['eN', 'hN', 'w0', 'w1'], Math.sin(this.ph) * .06, 0); mv(['eF', 'hF'], -Math.sin(this.ph) * .07, 0); }
    else if (f === 'stun') { const a = Math.sin(t * 3.4) * .06; mv(up, a * .5, 0); mv(['hd'], a * .7, 0); mv(['hN', 'hF', 'w0', 'w1'], a * .4, 0); }
    else if (f === 'cast' || f === 'jump') { mv(['hN', 'hF'], Math.sin(t * 31) * .008, Math.sin(t * 27) * .008); }
  }
  // สปริงแยกรายข้อ: ลำตัวนำ แขนและอาวุธตามหลัง จึงเหวี่ยงต่อเนื่องและมีแรงส่ง
  solve(dt, om, ze) {
    const g = this.G, J = this.J; if (!this.S) { this.S = { a: new Float32Array(NJ * 2), v: new Float32Array(NJ * 2) }; dt = 0; }
    const { a, v } = this.S, n = Math.max(1, Math.ceil(dt / .006)), h = dt / n;
    for (let j = 0; j < NJ; j++) {
      const p = j === 16 && this.bow ? 9 : JP[j], x = g[j * 2] - (p < 0 ? 0 : g[p * 2]), y = g[j * 2 + 1] - (p < 0 ? 0 : g[p * 2 + 1]), ang = !JV[j]; let tx = x, ty = y; if (ang) { ty = Math.hypot(x, y); tx = ty < .04 ? a[j * 2] : a[j * 2] + wrap(Math.atan2(y, x) - a[j * 2]); }
      if (!dt) { a[j * 2] = ang ? Math.atan2(y, x) : x; a[j * 2 + 1] = ty; v[j * 2] = v[j * 2 + 1] = 0; } else { const w = om * (j < 3 ? 1.15 : j === 17 || j === 6 || j === 9 ? .82 : 1), z = 2 * ze * w; for (let i = 0; i < n; i++) { v[j * 2] += ((tx - a[j * 2]) * w * w - v[j * 2] * z) * h; a[j * 2] += v[j * 2] * h; v[j * 2 + 1] += ((ty - a[j * 2 + 1]) * w * w - v[j * 2 + 1] * z) * h; a[j * 2 + 1] += v[j * 2 + 1] * h; } }
      const X = p < 0 ? 0 : J[p * 2], Y = p < 0 ? 0 : J[p * 2 + 1]; if (ang) { J[j * 2] = X + Math.cos(a[j * 2]) * a[j * 2 + 1]; J[j * 2 + 1] = Y + Math.sin(a[j * 2]) * a[j * 2 + 1]; } else { J[j * 2] = X + a[j * 2]; J[j * 2 + 1] = Y + a[j * 2 + 1]; }
    }
  }
  pose(m) { const g = m.geometry.attributes.position; deform(g.array, skinOf(this.D, this.id, m.f), RIG[this.id] && this.J); g.needsUpdate = true; }
  // อาวุธเป็นชิ้นแข็งแยกจากตัว หมุนตามข้อมือ
  arm() {
    const w = this.wm; if (!w) return; const F = this.D.fr._w, [A, L] = this.D.w, [, , , W, Hh, ox, oy, , pu] = F, J = this.J, gx = J[32], gy = J[33], dx = J[34] - gx, dy = J[35] - gy, M = Math.hypot(dx, dy), th = M > .03 ? Math.atan2(dy, dx) : this.wth || A, k = Math.min(1.08, Math.max(.42, M / L)), ca = Math.cos(A), sa = Math.sin(A), c = Math.cos(th), s = Math.sin(th), p = w.geometry.attributes.position, o = p.array; this.wth = th;
    for (let i = 0; i < NV; i++) { const x = (GUV[i * 2] * W - ox) / pu, y = (GUV[i * 2 + 1] * Hh - (Hh - oy)) / pu, u = (x * ca + y * sa) * k, v = -x * sa + y * ca; o[i * 3] = gx + u * c - v * s; o[i * 3 + 1] = gy + u * s + v * c; } p.needsUpdate = true; w.u.uP.value.set(gx, gy); w.visible = this.mesh.f !== 'stand';
  }
  // เปลี่ยนภาพ: ภาพเก่าและใหม่ถูกดัดเป็นท่าเดียวกันแล้วละลายเข้าหากัน
  go(f) {
    const g = frameOf(this.id, f), was = this.raw; this.raw = f; if (g === this.mesh.f && f === was) return;
    if (g !== this.mesh.f) { this.put(this.old, this.mesh.f); this.fade = 1; this.rate = /\.1$/.test(f) ? 16 : f === 'hit' ? 15 : 12; this.put(this.mesh, g); this.put(this.sh, g); }
    if (/\.1$/.test(f)) { this.sx = 1.06; this.sy = .97; } else if (f === 'hit') { this.sx = .94; this.sy = 1.03; if (this.S) { this.S.v[JI.hd * 2] += 9; this.S.v[JI.ch * 2] -= 1.6; } } else if (f === 'down') { this.sx = 1.08; this.sy = .86; }
  }
  update(dt, P, k = 18) {
    this.time += dt; this.go(P.f); const f = P.f, hit = /\.1$/.test(f), a = 1 - Math.exp(-22 * dt), b = 1 - Math.exp(-13 * dt), calm = !P.a && f !== 'hit' && f !== 'fall';
    if (RIG[this.id]) { this.aim(P, dt); this.solve(dt, P.w || Math.max(16, k * 1.35), f === 'hit' ? .5 : P.a ? .85 : .72); }
    this.ox += ((P.a && hit ? .1 : P.a ? -.06 : 0) - this.ox) * a; this.lean += (0 - this.lean) * a; this.sx += (1 - this.sx) * b; this.sy += (1 - this.sy) * b;
    this.fade = Math.max(0, this.fade - dt * (this.rate || 9)); this.flash = Math.max(0, this.flash - dt * 7); const fl = this.mirror ? -1 : 1, c = P.spin ? Math.cos(P.spin * D2R) : 1, sp = Math.abs(c) < .3 ? .3 * (c < 0 ? -1 : 1) : c, inA = !!(this.root.parent && this.root.parent.userData.tick);
    if (this.scn !== this.root.parent) { this.scn = this.root.parent; this.amb.set(this.scn && this.scn.userData.amb || '#ffffff'); }
    const jit = f === 'hit' && this.flash > 0 ? Math.sin(this.time * 90) * .03 : 0; for (const m of this.wm ? [this.mesh, this.sh, this.old, this.wm] : [this.mesh, this.sh, this.old]) { const u = m.u; u.uS2.value.set(this.sx, this.sy); u.uL.value = this.lean; u.uX.value = this.ox + jit; u.uY.value = this.lift; u.uFl.value = fl * sp; u.uM.value = calm ? 1 : .35; u.uT.value = this.time; u.uF.value = this.flash; }
    this.pose(this.mesh); if (this.fade > 0) this.pose(this.old); this.mesh.u.uA.value = Math.min(1, (1 - this.fade) * 2);
    if (this.wm) { this.arm(); this.wm.u.uM.value = 0; } this.sh.visible = inA; this.sh.u.uA.value = Math.max(.35, 1 - this.lift * .4); this.old.visible = this.fade > 0; this.old.u.uA.value = Math.min(1, this.fade * 2); this.mesh.renderOrder = hit ? 5 : f === 'down' || f === 'fall' ? 2.500 : 3; this.old.renderOrder = this.mesh.renderOrder - .2; if (this.wm) this.wm.renderOrder = this.mesh.renderOrder + (this.D.fr[this.mesh.f][9] ? .1 : -.4);
  }
  snap(P) { const g = P.f === 'dashF' ? 'stand' : P.f; this.raw = g; this.put(this.mesh, frameOf(this.id, g)); this.put(this.sh, this.mesh.f); this.fade = 0; this.sx = this.sy = 1; this.ox = this.lean = 0; this.S = null; if (RIG[this.id]) { this.aim({ f: g }, 0); this.solve(0, 1, 1); } this.pose(this.mesh); this.arm(); }
  world(j, v = new T.Vector3()) { const J = this.J, i = JI[j] === undefined ? JI.ch : JI[j], s = this.root.scale.x, r = this.root.position; return v.set(r.x + (J[i * 2] * this.sx + this.ox) * s * (this.mirror ? -1 : 1), r.y + (J[i * 2 + 1] * this.sy + this.lift) * s, r.z + .15); }
  tip(v) { return this.world(this.wp ? 'w1' : 'hN', v); }
  dispose() { for (const m of [this.sh, this.old, this.mesh, this.wm]) if (m) { m.material.dispose(); m.geometry.dispose(); } const t = this.D.tex[1]; if (t) t.dispose(); }
}
