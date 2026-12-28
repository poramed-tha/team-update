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
function sampleAnim(an, u) {
  const a = an.at / an.d, f = u < a * .66 ? an.n + '.0' : u < a + (1 - a) * .72 ? an.n + '.1' : 'idle', s = an.spin ? Math.min(1, Math.max(0, (u - a * .15) / (a * .85))) : 0;
  return { f, spin: s < 1 ? s * 360 : 0 };
}
// ท่าที่ฮีโร่บางตัวไม่มีภาพเฉพาะ ใช้ภาพใกล้เคียงแทน
const ALT = { raise: ['win'], flute: ['cast'], draw: ['cast'], 'dive.0': ['jump'], 'shoot.0': ['draw'], 'shoot.1': ['draw', 'cast'], 'uppercut.0': ['block'], 'lunge.0': ['dashF'], 'sweep.0': ['dashF'], 'kick.0': ['knee.1', 'dashB'], 'axe.0': ['knee.1', 'dashB'], 'knee.0': ['dashB'], 'spinkick.0': ['dashB'], 'jab.1': ['cross.1', 'swipe.1'], 'cross.1': ['swipe.1'], 'swipe.1': ['cross.1'], 'slashB.1': ['swipe.1', 'jab.1'], 'elbow.1': ['cross.1', 'swipe.1'], 'knee.1': ['lunge.1'], 'kick.1': ['lunge.1'], 'axe.1': ['kick.1', 'lunge.1'], 'spinkick.1': ['kick.1', 'lunge.1'], 'spinslash.1': ['swipe.1', 'cross.1'], 'thrust.1': ['cross.1', 'swipe.1'] };
// ---------- ภาพฮีโร่ ----------
const HD = {};
// d = { tall, s: [[ภาพ, กว้าง, สูง], ...], fr: { ท่า: [แผ่น, x, y, w, h, ox, oy, {ข้อต่อ: [x, y]}, พิกเซลต่อหน่วย] } }
function heroArt(id, d) {
  const tex = [], wait = d.s.map(([src], i) => new Promise(r => { const im = new Image(), t = tex[i] = new T.Texture(im); t.anisotropy = 4; t.premultiplyAlpha = true; im.onload = () => { t.needsUpdate = true; r(); }; im.onerror = r; im.src = src; }));
  HD[id] = { tex, fr: d.fr, tall: d.tall, dim: d.s.map(s => s.slice(1)), ready: Promise.all(wait) }; d.s.forEach(s => { s[0] = null; });
}
function heroUlt(id, src) { const i = new Image(), t = new T.Texture(i); i.onload = () => { t.needsUpdate = true; }; i.src = src; const w = setInterval(() => { if (HD[id]) { HD[id].ult = t; HD[id].ultSrc = src; clearInterval(w); } }, 20); }
function frameOf(id, f) { const F = HD[id].fr; if (F[f]) return f; for (const a of ALT[f] || []) { if (F[a]) return a; for (const b of ALT[a] || []) if (F[b]) return b; } return 'idle'; }
const VS = `uniform vec4 uQ,uV;uniform vec2 uS2;uniform float uT,uL,uA2,uFl,uX,uY,uG,uM;varying vec2 vU,vP;
void main(){vec2 q=position.xy+.5;vU=uV.xy+q*uV.zw;vec2 p=uQ.xy+q*uQ.zw;vP=p;float h=clamp(p.y,0.,2.4),e=smoothstep(.22,.8,abs(p.x));
p.x+=(sin(uT*2.6+p.y*1.4)*.011*h+sin(uT*3.4+p.y*5.+p.x*4.)*.016*e*smoothstep(.1,.5,h)*(1.-smoothstep(1.,1.6,h)))*uM;p.y+=sin(uT*2.6)*.011*h*uM;
float c=cos(uL),s=sin(uL);p.y-=.75;p=vec2(c*p.x+s*p.y,c*p.y-s*p.x);p.y+=.75;p*=uS2;p.x=(p.x+uX)*uFl;p.y+=uY;float k=length(modelMatrix[1].xyz);vec4 o=modelMatrix*vec4(0.,0.,0.,1.);
if(uG>.5){vec3 w=vec3(o.x+(p.x+p.y*.42)*k,.025,o.z-(p.y-uY*.6)*.3*k+.02);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}
else{vec4 v=viewMatrix*vec4(o.xyz,1.);v.xy+=p*k;gl_Position=projectionMatrix*v;}}`;
const FS = `uniform sampler2D map;uniform float uA,uF,uSh,uH,uG;uniform vec3 uR,uAm;uniform vec4 uHd;varying vec2 vU,vP;
void main(){vec4 t=texture2D(map,vU);if(t.a<.02)discard;if(uG>.5){gl_FragColor=vec4(0.,0.,0.,t.a*uA*.42);return;}vec3 c=t.rgb/max(t.a,.02),c0=c;
if(uH>.5){float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b)),d=mx-mn,sa=d/(mx+.001),h=(c.g-c.b)/(d+.001),w=step(c.g,c.r)*step(c.b,c.g),l=dot(c,vec3(.3,.59,.11));
float au=w*smoothstep(.5,.66,sa)*smoothstep(.36,.5,h)*smoothstep(.35,.55,mx),rd=smoothstep(.1,.2,d)*(1.-w*smoothstep(.14,.26,h))*step(c.g,mx-.02);
c=mix(mix(mix(c,c.bgr,rd),vec3(.8,.95,1.2)*l*1.05,au),c0,1.-smoothstep(uHd.z*.8,uHd.z,distance(vP,uHd.xy)));}
if(uSh>.5){float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(.05,.02,.1),vec3(.5,.28,.86),l*l*1.3);float e=1.-smoothstep(.0,1.,min(min(texture2D(map,vU+vec2(.006,0.)).a,texture2D(map,vU-vec2(.006,0.)).a),texture2D(map,vU+vec2(0.,.006)).a));c+=uR*e*.8;}
c=mix(c*uAm,vec3(1.,.97,.9),uF*.65);gl_FragColor=vec4(c,t.a*uA);}`;
const pick = (f, j) => f[7][j] || f[7].ch;
class Model {
  constructor(id, opt = {}) {
    const D = this.D = HD[id]; this.id = id; this.opt = opt; this.B = { h: SIZE[id] }; this.tall = D.tall; this.root = new T.Group(); this.tilt = new T.Group(); this.root.add(this.tilt); this.root.scale.setScalar(this.B.h);
    this.mirror = false; this.flash = 0; this.time = Math.random() * 5; this.lift = 0; this.lean = 0; this.ox = 0; this.sx = 1; this.sy = 1; this.fade = 0; this.act = 0; this.wp = H[id].wp; this.W = this.wp ? { updateWorldMatrix() {} } : null; this.amb = new T.Color('#ffffff');
    const mk = (g, order) => { const u = { map: { value: null }, uQ: { value: new T.Vector4() }, uV: { value: new T.Vector4() }, uHd: { value: new T.Vector4() }, uS2: { value: new T.Vector2(1, 1) }, uT: { value: 0 }, uL: { value: 0 }, uA2: { value: 0 }, uFl: { value: 1 }, uX: { value: 0 }, uY: { value: 0 }, uG: { value: g }, uM: { value: 1 }, uA: { value: 1 }, uF: { value: 0 }, uSh: { value: opt.shadow ? 1 : 0 }, uH: { value: opt.alt ? 1 : 0 }, uR: { value: new T.Color('#a03bff') }, uAm: { value: this.amb } };
      const m = new T.Mesh(GEO.p, new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = order; m.u = u; this.tilt.add(m); return m; };
    this.sh = mk(1, 1); this.old = mk(0, 2); this.mesh = mk(0, 3); this.mat = this.mesh.material; this.old.visible = false; this.cur = 'stand'; this.put(this.mesh, frameOf(id, 'stand')); this.put(this.sh, this.cur);
  }
  put(m, f) { const F = this.D.fr[f], [s, x, y, w, h, ox, oy, , pu] = F, [W, Hh] = this.D.dim[s], u = m.u; u.map.value = this.D.tex[s]; u.uQ.value.set(-ox / pu, -(h - oy) / pu, w / pu, h / pu); u.uV.value.set(x / W, 1 - (y + h) / Hh, w / W, h / Hh); const q = pick(F, 'hd'); u.uHd.value.set((q[0] - ox) / pu, (oy - q[1]) / pu + .14, this.id === 'thot' ? .5 : .27, 0); m.f = f; }
  // เปลี่ยนเฟรม: ภาพเก่าจางเป็นเงาตาม ภาพใหม่ยืด-หดตามแรง
  go(f) {
    const g = frameOf(this.id, f), was = this.raw; this.raw = f; if (g === this.mesh.f && f === was) return;
    if (g !== this.mesh.f) { this.put(this.old, this.mesh.f); for (const k of ['uX', 'uY', 'uL', 'uFl']) this.old.u[k].value = this.mesh.u[k].value; this.old.u.uS2.value.copy(this.mesh.u.uS2.value); this.fade = 1; this.put(this.mesh, g); this.put(this.sh, g); }
    if (/\.1$/.test(f)) { this.ox = -.16; this.sx = 1.12; this.sy = .93; this.lean = -.1; } else if (/\.0$/.test(f)) { this.sx = .96; this.sy = 1.03; } else if (f === 'hit') { this.sx = .9; this.sy = 1.05; this.ox = .1; } else if (f === 'down') { this.sx = 1.12; this.sy = .82; } else if (f === 'idle' || f === 'stand') { this.sy = .965; this.sx = 1.025; } else { this.sx = .95; this.sy = 1.05; }
  }
  update(dt, P, k = 18) {
    this.time += dt; this.go(P.f); const f = P.f, wind = /\.0$/.test(f), hit = /\.1$/.test(f), a = 1 - Math.exp(-Math.min(k, 26) * dt), b = 1 - Math.exp(-13 * dt), calm = f === 'idle' || f === 'stand' || f === 'block' || f === 'power' || f === 'win' || f === 'stun';
    const TL = wind ? -.1 : hit ? .05 : f === 'hit' ? -.09 : 0, TX = wind ? -.11 : hit ? .13 : 0; this.lean += (TL - this.lean) * a; this.ox += (TX - this.ox) * a; this.sx += (1 - this.sx) * b; this.sy += (1 - this.sy) * b;
    this.fade = Math.max(0, this.fade - dt * 9); this.flash = Math.max(0, this.flash - dt * 7); const fl = this.mirror ? -1 : 1, c = P.spin ? Math.cos(P.spin * D2R) : 1, sp = Math.abs(c) < .22 ? .22 * (c < 0 ? -1 : 1) : c, inA = !!(this.root.parent && this.root.parent.userData.tick);
    if (this.scn !== this.root.parent) { this.scn = this.root.parent; this.amb.set(this.scn && this.scn.userData.amb || '#ffffff'); }
    const jit = f === 'hit' && this.flash > 0 ? Math.sin(this.time * 90) * .03 : 0, n = [this.mesh, this.sh]; for (const m of n) { const u = m.u; u.uS2.value.set(this.sx, this.sy); u.uL.value = this.lean; u.uX.value = this.ox + jit; u.uY.value = this.lift; u.uFl.value = fl * sp; u.uM.value = calm ? 1 : .35; u.uT.value = this.time; u.uF.value = this.flash; }
    this.sh.visible = inA; this.sh.u.uA.value = Math.max(.35, 1 - this.lift * .4); this.old.visible = this.fade > 0; this.old.u.uA.value = this.fade * .55; this.old.u.uT.value = this.time; this.mesh.renderOrder = hit ? 5 : f === 'down' || f === 'fall' ? 2.500 : 3; this.old.renderOrder = this.mesh.renderOrder - .2;
  }
  snap(P) { const g = P.f === 'dashF' ? 'stand' : P.f; this.raw = g; this.put(this.mesh, frameOf(this.id, g)); this.put(this.sh, this.mesh.f); this.fade = 0; this.sx = this.sy = 1; this.ox = this.lean = 0; }
  world(j, v = new T.Vector3()) { const F = this.D.fr[this.mesh.f], pu = F[8], q = pick(F, j), s = this.root.scale.x, r = this.root.position; return v.set(r.x + ((q[0] - F[5]) / pu + this.ox) * s * (this.mirror ? -1 : 1), r.y + ((F[6] - q[1]) / pu + this.lift) * s, r.z + .15); }
  tip(v) { return this.world(this.D.fr[this.mesh.f][7].w1 ? 'w1' : 'hN', v); }
  dispose() { for (const m of [this.sh, this.old, this.mesh]) m.material.dispose(); const t = this.D.tex[1]; if (t) t.dispose(); }
}
