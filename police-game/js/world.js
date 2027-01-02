// สร้างแผนที่แต่ละท้องที่: ถนน บ้านเรือน ต้นไม้ แสง การชน และ nav grid
import * as THREE from 'three';
import { Kit, MAT, TEX, rng, clamp, signUV, signUVv, SIGN_N, shared, windy } from './kit.js';
import { car, randomCar } from './vehicles.js';

export const ZCFG = [
  { xs: [-100, -5, 100], zs: [-95, 15, 100], rw: 7, B: 128, night: 7 },
  { xs: [-105, -36, 36, 105], zs: [-100, -34, 32, 98], rw: 9, B: 126, side: 2.6 },
  { xs: [-110, -38, 38, 110], zs: [-112, -46, 20], rw: 9, B: 128, side: 2.6, z1: 74, beach: 28 },
  { xs: [-112, -60, 0, 60, 112], zs: [-108, -54, 0, 54, 108], rw: 8, B: 130, side: 2 },
  { xs: [-116, -40, 40, 116], zs: [-116, -40, 40, 116], rw: 13, B: 140, side: 3.4 },
];
const SKY = {
  day: { top: '#3d7fc4', hor: '#c9dbe2', sun: '#fff1d6', si: 3.1, hemi: 1.0, hs: '#bcd8f2', hg: '#8a7c56', dir: [.45, .75, .35], fog: .0034, env: .55, exp: .95 },
  dusk: { top: '#3c4680', hor: '#f0a070', sun: '#ff9a5c', si: 2.3, hemi: 1.05, hs: '#b9b2e0', hg: '#9a6a4c', dir: [-.78, .2, -.45], fog: .0042, env: .5, exp: 1.08 },
  night: { top: '#050b1c', hor: '#1c2b4a', sun: '#9dbcff', si: 1.35, hemi: .85, hs: '#6f8fd0', hg: '#2a2a38', dir: [.5, .7, -.4], fog: .0062, env: .42, exp: 1.25 },
};

export class World extends Kit {
  constructor(scene, zone, tod, seed = 1, q = 1, game = 'cards') {
    super(); Object.assign(this, ZCFG[zone]); this.zone = zone; this.tod = tod; this.q = q; this.night = tod === 'night'; this.dark = tod !== 'day'; this.R = rng(zone * 1000 + 77);
    this.scene = scene; this.G = new THREE.Group(); scene.add(this.G); this.col = []; this.lamps = []; this.trees = { rain: [], coco: [], palm: [], banana: [], bush: [] }; this.rice = []; this.spots = []; this.water = []; this.movers = []; this.wind = []; this.roosters = [];
    this.bx0 = -this.B; this.bx1 = this.B; this.bz0 = -this.B; this.bz1 = this.z1 || this.B; this.S = SKY[tod];
    MAT.sign.emissiveIntensity = this.night ? .95 : this.dark ? .5 : .08; MAT.tower.emissiveIntensity = this.night ? 1.5 : this.dark ? .7 : 0;
    this.game = game; this.sky(); this.layout(seed); this.finish();
  }
  /* ---------- ท้องฟ้า/แสง ---------- */
  sky() {
    const S = this.S, d = new THREE.Vector3(...S.dir).normalize(); this.sunDir = d; const C = c => new THREE.Color(c);
    this.skyMat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: C(S.top) }, hor: { value: C(S.hor) }, sun: { value: C(S.sun) }, dir: { value: d }, n: { value: this.night ? 1 : 0 }, city: { value: this.zone > 2 && this.night ? 1 : 0 }, t: shared.time },
      vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 top,hor,sun,dir;uniform float n,city,t;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 r=normalize(v);float y=max(r.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(r,dir),0.);
      c+=sun*(pow(s,6.)*.16+pow(s,60.)*.4)*(1.-n*.75);c+=sun*smoothstep(.9990,.9994,s)*(n>.5?2.2:9.);
      if(n>.5){vec2 q=r.xz/(r.y+.35)*70.;vec2 i=floor(q);float k=h(i);c+=vec3(.9,.95,1.)*step(.986,k)*smoothstep(.22,.0,length(fract(q)-.5))*(.5+.5*sin(t*2.+k*90.))*y*1.5*(1.-city*.7);c+=vec3(.16,.09,.12)*city*pow(1.-y,7.);}
      vec2 p=r.xz/(r.y+.16)*.9+t*.004;float m=smoothstep(.48,.82,fb(p*1.5))*smoothstep(.02,.22,r.y);vec3 cl=mix(hor*1.06+sun*.1,sun*(n>.5?.11:.95),.45+.3*fb(p*3.+2.));c=mix(c,cl,m*(n>.5?.5:.78));
      gl_FragColor=vec4(c,1.);}` });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(600, 40, 24), this.skyMat); dome.frustumCulled = false; dome.renderOrder = -1; this.dome = dome; this.G.add(dome);
    this.fogObj = new THREE.FogExp2(S.hor, S.fog * (this.q ? 1 : 1.25));
    this.hemi = new THREE.HemisphereLight(S.hs, S.hg, S.hemi); this.G.add(this.hemi);
    const L = this.sunL = new THREE.DirectionalLight(S.sun, S.si); L.castShadow = true; const m = this.q ? 2048 : 1024; L.shadow.mapSize.set(m, m); const c = L.shadow.camera, e = 38; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.near = 1; c.far = 190; L.shadow.bias = -.0004; L.shadow.normalBias = .05; this.G.add(L, L.target);
  }
  env(renderer) { const p = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), d = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), this.skyMat); s.add(d, new THREE.Mesh(new THREE.CircleGeometry(49, 24).rotateX(-Math.PI / 2).translate(0, -4, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(this.S.hg).multiplyScalar(this.night ? .12 : .6) }))); this.envRT = p.fromScene(s, .02, .1, 100); p.dispose(); return this.envRT.texture; }
  /* ---------- ตัวช่วย ---------- */
  solid(x, z, w, d, h = 3, o = {}) { const v = new THREE.Vector3(x, 0, z).applyMatrix4(this.M); if (this.k % 2) [w, d] = [d, w]; this.col.push({ x0: v.x - w / 2, x1: v.x + w / 2, z0: v.z - d / 2, z1: v.z + d / 2, h, y0: o.y0 || 0, cam: o.cam, kind: o.kind || 0 }); }
  lamp(x, y, z, color = '#ffca7a', i = 30, r = 3.4, gl = 1) { const v = new THREE.Vector3(x, y, z).applyMatrix4(this.M); this.lamps.push({ x: v.x, y: v.y, z: v.z, c: new THREE.Color(color), i, r, gl }); }
  glow(c, k) { const a = new THREE.Color(c); return [a.r * k, a.g * k, a.b * k]; }
  free(x, z, w, d, pad = 0) { const a = x - w / 2 - pad, b = x + w / 2 + pad, c = z - d / 2 - pad, e = z + d / 2 + pad; for (const r of this.res) if (b > r[0] && a < r[2] && e > r[1] && c < r[3]) return false; return true; }
  take(x, z, w, d) { this.res.push([x - w / 2, z - d / 2, x + w / 2, z + d / 2]); }
  try(x, z, w, d, fn, k = 0) { const [W, D] = k % 2 ? [d, w] : [w, d]; if (!this.free(x, z, W, D)) return false; this.take(x, z, W, D); this.at(x, z, k, fn); return true; }
  tree(t, x, z, s) { const v = new THREE.Vector3(x, 0, z).applyMatrix4(this.M); this.trees[t].push([v.x, v.z, s * (.85 + this.R() * .35), this.R() * 6.28]); if (t !== 'bush' && t !== 'banana') this.col.push({ x0: v.x - .3, x1: v.x + .3, z0: v.z - .3, z1: v.z + .3, h: 1, y0: 0, kind: 2 }); }
  win(x, y, z, w, h, a = 0) { // หน้าต่าง/ประตู: กลางคืนบางบานเปิดไฟ
    const R = this.R, ry = Math.abs(Math.sin(a)) > .5, lit = this.dark && R() < (this.night ? .5 : .35), q = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)); this.box('plaster', '#d8d2c4', x, y, z, ry ? .08 : w + .16, h + .16, ry ? w + .16 : .08);
    this.box(lit ? 'glow' : 'glass', lit ? this.glow(R.pick(['#ffc36b', '#ffd9a0', '#dfe9ff', '#ffb55a']), R.r(.5, 1.1)) : '#26323d', x + q.x * .04, y, z + q.z * .04, ry ? .05 : w, h, ry ? w : .05); this.box('plaster', '#cfc8b8', x + q.x * .07, y, z + q.z * .07, ry ? .03 : .05, h, ry ? .05 : .03);
  }
  gable(w, d, h, y, mat, color, over = .5, wall) {
    const D = d / 2 + over, sl = Math.hypot(D, h * D / (d / 2)), a = Math.atan2(h, d / 2), W = w + over * 2;
    for (const s of [1, -1]) this.box(mat, color, 0, y + h - Math.sin(a) * sl / 2, s * Math.cos(a) * sl / 2, W, .09, sl, { rx: s * a, s: 3 });
    if (wall) { const sh = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, h)]), g = new THREE.ExtrudeGeometry(sh, { depth: w - .05, bevelEnabled: false }); g.translate(0, 0, -(w - .05) / 2); g.rotateY(Math.PI / 2); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 4, u.getY(i) / 4); this.add(g, wall[0], wall[1], 0, y, 0); }
  }
  /* ---------- ผังเมือง ---------- */
  layout(seed) {
    const { xs, zs, rw, zone, R } = this; this.res = []; const X = xs.length, Z = zs.length;
    // สถานีตำรวจข้างสี่แยกกลาง
    const sx = xs[X >> 1 ? (X - 1 >> 1) : 0], sz = zs[Z - 1 >> 1]; this.station = { x: sx + rw / 2 + 19, z: sz + rw / 2 + 14 }; this.start = { x: sx + rw / 2 + 12, z: sz + rw / 2 + 4.5 };
    this.take(this.station.x, this.station.z, 34, 27);
    // จุดเกิดเหตุ: กลางบล็อกต่าง ๆ
    this.blocks = []; const gx = [this.bx0 - 30, ...xs, this.bx1 + 30], gz = [this.bz0 - 30, ...zs, this.bz1 + 30];
    for (let i = 0; i < gx.length - 1; i++) for (let j = 0; j < gz.length - 1; j++) { const r = { i, j, x0: gx[i] + rw / 2, x1: gx[i + 1] - rw / 2, z0: gz[j] + rw / 2, z1: gz[j + 1] - rw / 2, inner: i > 0 && j > 0 && i < gx.length - 2 && j < gz.length - 2 }; if (this.beach && j === gz.length - 2) continue; this.blocks.push(r); }
    const inner = this.blocks.filter(b => b.inner); this.spots = []; const sr = rng(seed * 31 + 5);
    const cand = inner.map(b => zone === 0 ? [b.x0 + (b.x1 - b.x0) * (.35 + sr() * .3), b.z0 + (b.z1 - b.z0) * (.3 + sr() * .4)] : [(b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2]).filter(c => Math.hypot(c[0] - this.start.x, c[1] - this.start.z) > (zone === 3 ? 42 : 48) && this.free(c[0], c[1], 13, 13));
    if (this.beach) cand.push([sr.r(-70, -20), 36], [sr.r(40, 80), 38]);
    const s = sr.pick(cand); this.spot = { x: s[0], z: s[1] }; this.take(s[0], s[1], 13, 13); if (zone === 0) { this.take(s[0], s[1], 20, 9); this.take(s[0], s[1] - 9, 13, 12); }
    this.ground(); this.roads(); this.stationBuild(); this.spotBuild();
    for (const b of this.blocks) this.fill(b); if (this.beach) this.beachBuild();
    this.poles(); this.backdrop();
  }
  ground() {
    const z = this.zone; const g = (m, c, x, zz, w, d, s) => this.plane(m, c, x, 0, zz, w, d, s);
    if (this.beach) { g('grass', '#e9f0d8', 0, -490 + 1, 1000, 1000 + 46, 9); g('sand', '#fff', 0, 54, 1000, 64, 10); } else g(z < 1 ? 'grass' : z < 3 ? 'grass' : 'concrete', z < 1 ? '#fff' : z < 3 ? '#e9f0d8' : '#9a978f', 0, 0, 1000, 1000, z < 3 ? 9 : 12);
    if (z === 3 || z === 4) return;
  }
  roads() {
    const { xs, zs, rw, zone } = this, L = 420; const mat = (i, ax) => zone === 0 && !(ax === 'z' && i === 1) && !(ax === 'x' && i === 1) ? 'dirt' : 'asphalt'; const z1 = this.beach ? zs[zs.length - 1] + rw / 2 : L / 2, z0 = -L / 2;
    const strip = (m, x, y, z, w, d, sp = 6) => { const c = m === 'dirt' ? '#fff' : this.night ? '#8f929c' : '#c4c4c6'; this.plane(m, c, x, y, z, w, d, sp); };
    zs.forEach((z, i) => strip(mat(i, 'z'), 0, .035, z, L, rw)); xs.forEach((x, i) => strip(mat(i, 'x'), x, .03, (z0 + z1) / 2, rw, z1 - z0));
    const W = '#e9e6da', Y = '#e0b43a', cut = (p, arr) => arr.every(a => Math.abs(p - a) > rw / 2 + 3.4);
    const line = (v, c, a, w, len) => v ? this.plane('plaster', c, a[0], .055, a[1], w, len) : this.plane('plaster', c, a[0], .055, a[1], len, w);
    zs.forEach((z, i) => { if (mat(i, 'z') === 'dirt') return; for (let x = -138; x < 138; x += 5) if (cut(x, xs)) line(0, Y, [x, z], .13, 2.4); });
    xs.forEach((x, i) => { if (mat(i, 'x') === 'dirt') return; for (let z = -138; z < Math.min(138, z1 - 2); z += 5) if (cut(z, zs)) line(1, Y, [x, z], .13, 2.4); });
    if (zone > 0) { // ขอบทาง + ทางม้าลาย
      const seg = (v, p, arr, a, b) => { let s = a; for (const q of [...arr, 1e9]) { const e = Math.min(b, q - rw / 2 - .4); if (e > s) for (const k of [1, -1]) line(v, W, v ? [p + k * (rw / 2 - .35), (s + e) / 2] : [(s + e) / 2, p + k * (rw / 2 - .35)], .12, e - s); s = q + rw / 2 + .4; if (s > b) break; } };
      zs.forEach(z => seg(0, z, xs, -200, 200)); xs.forEach(x => seg(1, x, zs, -200, Math.min(200, z1)));
      for (const x of xs) for (const z of zs) for (const s of [1, -1]) for (let k = -rw / 2 + .8; k < rw / 2 - .4; k += 1.1) { this.plane('plaster', W, x + k, .056, z + s * (rw / 2 + 1.9), .55, 2.2); this.plane('plaster', W, x + s * (rw / 2 + 1.9), .056, z + k, 2.2, .55); }
    }
  }
  walk(x, z) { return 0; }
  /* ---------- อาคาร ---------- */
  stilt(hero = false) { // บ้านไม้เก่าใต้ถุนสูง หน้า +z ไม้แผ่นซ้อนเกล็ด หน้าต่างบานไม้เปิดไฟเหลือง หลังคาจั่วสังกะสี
    const R = this.R, wc = R.pick(['#77706b', '#676462', '#827a72', '#706c66']), dk = '#4c4743', F = 2.5, w = 9, d = 6.4, top = F + 2.5;
    for (const x of [-4.2, -1.4, 1.4, 4.2]) for (const z of [-2.9, 0, 2.9]) { this.box('concrete', '#d6d0c4', x, F / 2, z, .26, F, .26); this.solid(x, z, .32, .32, F); }
    this.box('wood', dk, 0, F, 0, w + .5, .18, d + .4, { s: 2.5 }); for (const x of [-3, 0, 3]) this.box('wood', dk, x, F - .16, 0, .14, .16, d); this.solid(0, 0, w, d, 9, { y0: F, cam: 1 });
    this.box('wood', wc, 0, F + 1.25, 0, w, 2.5, d, { s: 2.5 });
    for (let y = F + .2; y < top; y += .2) { const c = R.pick([wc, '#5f5b58', '#7d766f', '#6c6762']); for (const s of [1, -1]) { this.box('wood', c, 0, y, s * (d / 2 + .03), w + .08, .19, .05, { s: 2.5, rx: s * -.16 }); this.box('wood', c, s * (w / 2 + .03), y, 0, .05, .19, d + .08, { s: 2.5, rz: s * .16 }); } }
    const win = (x, z, ry, lit) => this.at(x, z, ry, () => { this.box('wood', dk, 0, F + 1.45, .06, 1.24, 1.44, .1); this.box(lit ? 'glow' : 'glass', lit ? this.glow('#ffc050', hero ? 1.25 : .9) : '#1c2026', 0, F + 1.45, .09, 1.04, 1.24, .06); if (lit) { this.box('wood', '#c98a3a', -.3, F + 1.2, .13, .18, .7, .02); this.sph('glow', this.glow('#fff0c0', 3.4), .2, F + 1.9, .15, .05); } for (let i = -2; i < 3; i++) this.box('dark', '#2a2018', i * .2, F + 1.45, .14, .025, 1.24, .025); for (const s of [1, -1]) { this.box('wood', '#6a4c3a', s * .93, F + 1.45, .14, .6, 1.4, .05, { ry: s * -.25 }); for (const y of [-.35, .35]) this.box('wood', dk, s * .93, F + 1.45 + y, .18, .42, .5, .02, { ry: s * -.25 }); } });
    const on = k => this.dark && (hero ? k < 2 : R() < .45); win(-2.3, d / 2 + .05, 0, on(0)); win(1.9, d / 2 + .05, 0, on(1)); win(w / 2 + .05, -.6, 1, on(2)); win(-w / 2 - .05, .8, 3, on(2)); win(-w / 2 - .05, -1.6, 3, on(2));
    this.gable(w, d, 2.1, top, 'zinc', R.pick(['#8d8784', '#9a7a6c', '#7f8890']), .85, ['wood', wc]); for (const s of [1, -1]) { const a = Math.atan2(2.1, d / 2), L = Math.hypot(d / 2 + .85, 2.1 * (d / 2 + .85) / (d / 2)); for (const e of [1, -1]) this.box('wood', '#4a382c', e * (w / 2 + .87), top + 2.1 - Math.sin(a) * L / 2 - .05, s * Math.cos(a) * L / 2, .06, .22, L, { rx: s * a }); }
    this.box('zinc', '#77736e', 0, top - .12, d / 2 + .75, w + .4, .05, 1.5, { rx: .24, s: 2 });
    for (let i = 0; i < 9; i++) this.box('wood', dk, 3.1, .22 + i * .28, d / 2 + 2.5 - i * .27, 1.05, .07, .3); for (const x of [2.55, 3.65]) this.box('wood', dk, x, 1.25, d / 2 + 1.35, .07, .14, 3.5, { rx: .8 }); this.solid(3.1, d / 2 + 1.5, 1.1, 2.4, 1.7);
    this.box('wood', dk, 3.1, F + 1, d / 2 + .07, 1, 2, .08);
    for (const x of [-4.1, -3.0]) this.jar(x, d / 2 + .9); this.box('wood', '#8a6748', -2, .5, -.8, 2.2, .1, 1.6, { s: 2 }); this.solid(-2, -.8, 2.2, 1.6, .6); for (const a of [-2.9, -1.1]) for (const b of [-1.4, -.2]) this.box('wood', dk, a, .24, b, .08, .48, .08);
    for (let i = 0; i < 7; i++) this.box('wood', R.pick(['#6a4c3a', '#7a5a44', '#4f3c30']), 2.2 + R() * 1.6, .25 + R() * .5, -2.3 + R() * .5, .1 + R() * .5, .5 + R() * .8, .1 + R() * .3, { ry: R() }); this.solid(2.9, -2.1, 2, .8, 1);
    if (this.dark && (hero || R() < .6)) { this.box('glow', this.glow('#eafff0', 3), .2, F - .22, 1.6, 1.5, .06, .07); this.box('plaster', '#eee', .2, F - .16, 1.6, 1.6, .07, .12); this.lamp(.2, F - .5, 1.9, '#d8ffe6', hero ? 38 : 24, 3.8); }
  }
  jar(x, z) { this.add(new THREE.LatheGeometry([[.01, 0], [.3, 0], [.48, .35], [.5, .6], [.36, .95], [.38, 1.02], [.3, 1.02]].map(p => new THREE.Vector2(...p)), 16), 'paint', '#6b3a22', x, 0, z); this.solid(x, z, .8, .8, 1); }
  shop(w, d, fl, seed, tall) { // ตึกแถว หน้า +z, จุดกลาง
    const R = this.R, H = 3.3, h = fl * H + .5, c = R.pick(['#efe3c8', '#d9c9a8', '#c7d3cf', '#e5c4ae', '#cfd6df', '#e9dcb4', '#d7b9b0', '#b9c6b2', '#f0ece4']), f = d / 2;
    this.box('plaster', c, 0, h / 2, 0, w, h, d, { s: 5 }); this.solid(0, 0, w, d, h); this.box('concrete', '#aaa59a', 0, h + .25, f - .1, w, .55, .22); this.box('zinc', R.pick(['#fff', '#b98a7a']), 0, h + .5, -d * .2, w * .96, .1, d * .5, { rx: .12 });
    const open = R() < (this.night ? .38 : .6), sc = R.pick(['#9fb4c4', '#c0c0c0', '#7fa08c', '#c9a98a', '#8c9ab8']);
    if (open) { this.box('glow', this.glow(R.pick(['#ffe2b0', '#e8f2ff', '#ffd08a']), this.dark ? .95 : .35), 0, 1.45, f + .02, w - .7, 2.6, .06); this.box('wood', '#7a5a40', 0, .5, f + .25, w - 1.6, 1, .5); for (let i = 0; i < 4; i++) this.box('cloth', R.pick(['#b3121d', '#e6b93a', '#2f6fb0', '#3f8a52', '#eee']), -w / 2 + .9 + i * (w - 1.8) / 3, 1.12 + R() * .1, f + .28, .4, .28, .3); for (let i = 0; i < 3; i++) this.box('dark', '#3a3028', 0, 1.6 + i * .45, f + .07, w - .9, .04, .1); if (this.dark) this.lamp(0, 2.7, f + 1, '#ffdca0', 20, 2.8, .5); } else this.box('shutter', sc, 0, 1.45, f + .03, w - .6, 2.7, .08, { s: 3 });
    this.box('concrete', '#8d8a82', -w / 2 + .12, h / 2, f + .05, .26, h, .16); this.box('cloth', R.pick(['#b3121d', '#1b5fa0', '#2f7a4a', '#d9a02a', '#7a4a8a']), 0, 2.95, f + .8, w - .3, .05, 1.6, { rx: .24 });
    const u = signUV(R.i(SIGN_N)); this.box('dark', '#26262a', 0, 3.72, f + .16, w - .5, .92, .14); this.quad('sign', '#fff', 0, 3.72, f + .24, w - .6, .84, u);
    for (let i = 1; i < fl; i++) { const y = i * H + 1.9; const bal = R() < .5; for (const s of [-1, 1]) this.win(s * w * .23, y + .05, f, w * .3, 1.35); if (bal) { this.box('concrete', '#bdb7aa', 0, i * H + .75, f + .45, w - .2, .12, .95); for (let x = -w / 2 + .3; x < w / 2; x += .28) this.box('dark', '#4a4540', x, i * H + 1.2, f + .9, .03, .8, .03); this.box('dark', '#4a4540', 0, i * H + 1.6, f + .9, w - .3, .05, .05); if (R() < .5) for (let q = 0; q < 4; q++) this.box('cloth', R.pick(['#eee', '#8fb8c9', '#d77a9c', '#e6b93a']), -w * .3 + q * w * .2, i * H + 1.5, f + .78, .42, .55, .02); } else if (R() < .65) { const s = R() < .5 ? -1 : 1; this.box('plaster', '#e8e8e4', s * w * .26, y - 1.05, f + .28, .85, .6, .42); this.cyl('dark', '#333', s * w * .26, y - 1.05, f + .5, .2, .2, .03, 12, { rx: Math.PI / 2 }); } }
    if (R() < .34 && fl > 2) { const v = signUVv(R.i(8)); for (const q of [0, 1]) this.quad('sign', '#fff', w / 2 - .5 + (q ? -.06 : .06), H * 1.9 + 1, f + 1.15, 1, 3.8, v, q ? -Math.PI / 2 : Math.PI / 2); this.box('dark', '#222', w / 2 - .5, H * 1.9 + 1, f + 1.15, .09, 3.9, 1.08); if (this.night && R() < .6) this.lamp(w / 2, 5.5, f + 2, R.pick(['#ff4a7a', '#4ab8ff', '#ffb04a', '#7affc0']), 16, 0, .35); }
    for (let i = 0; i < fl; i++) { if (R() < .75) this.win(w * .2, i * H + 1.9, -f, .9, 1.1, Math.PI); if (R() < .4) this.box('plaster', '#e8e8e4', -w * .22, i * H + 1.3, -f - .25, .8, .55, .4); } this.cyl('plaster', '#d8d4c8', -w / 2 + .3, h / 2, -f - .08, .06, .06, h, 6); this.box('wood', '#8a6a4e', -w * .2, 1, -f - .03, .85, 2, .06);
    if (R() < .4) this.cyl('chrome', '#c9ccd0', w * .2, h + 1.3, 0, .55, .55, 1.5, 14); if (R() < .3) { this.cyl('dark', '#666', -w * .3, h + 1, 1, .03, .03, 2, 5); this.box('dark', '#777', -w * .3, h + 1.8, 1, 1, .03, .03); }
  }
  tower(w, d, h) { const R = this.R, c = R.pick(['#aebcc9', '#c9c2b4', '#8fa3b5', '#d5d8da', '#9a8f86']); this.box('tower', c, 0, h / 2 + 4, 0, w, h, d, { s: 24 }); this.solid(0, 0, w + 2, d + 2, h); this.box('concrete', '#d8d4ca', 0, 2.2, 0, w + 2, 4.4, d + 2); for (const [x, z, a] of [[0, d / 2 + 1.02, 0], [w / 2 + 1.02, 0, 1], [0, -d / 2 - 1.02, 0], [-w / 2 - 1.02, 0, 1]]) this.box(this.dark ? 'glow' : 'glass', this.dark ? this.glow('#ffe3b4', .8) : '#26323d', x, 1.9, z, a ? .05 : w * .8, 2.8, a ? d * .8 : .05); this.box('dark', '#555', 0, h + 5, 0, w * .5, 2, d * .5); if (this.night) { this.box('glow', this.glow(R.pick(['#ff3a5a', '#3a9aff', '#ffb43a', '#6affd0', '#c05aff']), 2.2), 0, h + 4.1, 0, w + .3, .25, d + .3); } this.lamp(0, 4, d / 2 + 2.5, '#ffe0b0', 26, 4, .5); }
  temple() {
    const W = '#f4f1e8', g = this.S; this.box('concrete', '#ddd6c6', 0, .5, 0, 14, 1, 20); this.solid(0, 0, 14, 20, 12); this.box('plaster', W, 0, 3.5, 0, 9, 5, 15);
    for (const z of [-6, -2, 2, 6]) for (const s of [1, -1]) { this.cyl('plaster', W, 5.9 * s, 3.4, z, .28, .26, 4.9, 12); this.box('gold', '#e7b84a', 5.9 * s, 5.9, z, .8, .25, .8); this.box('gold', '#e7b84a', 4.53 * s, 3.2, z + 2, .08, 2.3, 1.2); this.box('dark', '#4a1a14', 4.56 * s, 3.2, z + 2, .09, 2, .9); }
    const M = this.M; [[17, 12.6, 3.6, 5.8], [13, 9, 4.2, 7.7], [9, 6, 4.4, 9.7]].forEach(([l, w, h, y]) => { this.M = M.clone().multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)); this.gable(l, w, h, y, 'tile', '#c8501e', .5, ['gold', '#d9a840']); for (const s of [1, -1]) { const a = Math.atan2(h, w / 2); for (const q of [1, -1]) this.box('gold', '#f0c04a', s * (l / 2 + .5), y + h / 2, q * w / 4, .16, .26, Math.hypot(w / 2, h) + 1, { rx: q * a }); this.tube('gold', '#f0c04a', [[s * (l / 2 + .4), y + h, 0], [s * (l / 2 + .8), y + h + .7, 0], [s * (l / 2 + .5), y + h + 1.3, 0], [s * (l / 2 + 1.1), y + h + 2, 0]], .09, 8, 5); } }); this.M = M;
    for (let i = 0; i < 5; i++) this.box('concrete', '#ddd6c6', 0, .9 - i * .2, 10.2 + i * .4, 4, .2, .4); this.lamp(4, 1, 12, '#ffc870', 40, 4, .4); this.lamp(-4, 1, 12, '#ffc870', 40, 4, .4);
  }
  chedi() { this.add(new THREE.LatheGeometry([[3.4, 0], [3.4, .8], [2.9, .9], [2.9, 1.7], [2.4, 1.8], [2.4, 2.4], [2.1, 2.6], [2.2, 3.2], [1.7, 4.8], [.9, 5.9], [.9, 6.5], [.55, 6.6], [.4, 8], [.14, 10.4], [.01, 12]].map(p => new THREE.Vector2(...p)), 28), 'gold', '#eab948'); this.solid(0, 0, 6, 6, 8); this.lamp(2.8, .8, 3.4, '#ffcf80', 40, 3, .3); }
  stationBuild() {
    const { x, z } = this.station, big = this.zone > 2; this.at(x, z, 2, () => { // หันหน้าสู่ -z (ถนน)
      this.plane('concrete', '#cfcac0', 0, .045, 2, 33, 26, 5); const fl = big ? 4 : 2, H = fl * 3.4; this.box('plaster', '#f6f3ec', 0, H / 2 + .4, -6, 24, H, 9); this.solid(0, -6, 24, 9, H); this.box('concrete', '#c9c4b8', 0, .25, -5.4, 25.5, .5, 11);
      for (let i = 1; i <= fl; i++) this.box('plaster', '#8c1024', 0, i * 3.4 + .25, -1.42, 24.1, .42, .2); for (let i = 0; i < fl; i++) for (let q = -4; q <= 4; q++) if (i || q) this.win(q * 2.5, i * 3.4 + 2.1, -1.48, 1.5, 1.4);
      this.box('plaster', '#8c1024', 0, 3.75, .2, 8.4, 1.1, 3.6); for (const s of [1, -1]) { this.cyl('plaster', '#fff', 3.8 * s, 1.7, 1.6, .24, .24, 3.4, 14); this.solid(3.8 * s, 1.6, .5, .5, 3); } this.box('glow', this.glow('#dfeaff', this.dark ? 1.1 : .4), 0, 1.7, -1.44, 3.2, 2.6, .08); this.box('dark', '#333', 0, 1.7, -1.4, .07, 2.6, .07);
      const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#8c1024'; g.fillRect(0, 0, 1024, 128); g.fillStyle = '#ffe7a6'; g.font = '700 74px Kanit,"Noto Sans Thai",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(['สภ.โคกอีแหลว', 'สภ.ตลาดเก่า', 'สภ.หาดทรายทอง', 'สน.ตรอกสามแยก', 'สน.ใจกลางกรุง'][this.zone], 512, 70);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), new THREE.MeshBasicMaterial({ map: t, color: this.dark ? 0xffffff : 0xdddddd })); m.position.set(0, 3.76, 2.02).applyMatrix4(this.M); m.rotation.y = Math.PI; this.G.add(m);
      if (big) { const M = this.M; } else { const M = this.M; this.M = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -6)); this.gable(24, 9, 2.6, H + .4, 'tile', '#a8442a', .8, ['plaster', '#f6f3ec']); this.M = M; }
      this.cyl('chrome', '#ddd', -9.5, 4.5, 9, .05, .05, 9, 8); this.solid(-9.5, 9, .3, .3, 9); ['#c8102e', '#f4f4f4', '#241d6e', '#f4f4f4', '#c8102e'].forEach((q, i) => this.box('cloth', q, -8.3, 8.6 - [.1, .32, .65, .98, 1.2][i], 9, 2.3, [.21, .21, .44, .21, .21][i], .02));
      this.at(10, 3.5, 2, () => { car(this, 'police', '#fff', this.dark); this.solid(0, 0, 2.1, 5.3, 1.8); }); this.at(13.4, 3.5, 2, () => { car(this, this.zone > 2 ? 'sedan' : 'pickup', '#f1f1ee', false); this.solid(0, 0, 2, 5, 1.6); });
      this.lamp(0, 3, 2.5, '#fff0d0', 34, 4.5); this.lamp(-9, 4, 4, '#ffe0a8', 30, 4); for (const q of [-13.5, -11, 7]) this.tree('bush', q, .8, 1); this.tree('rain', -14, 10, .6);
    });
  }
  /* ---------- วงพนันแต่ละแบบ ---------- */
  spotBuild() {
    const R = this.R, g = this.game; this.seats = []; const seat = (x, z, pose, yaw) => this.seats.push({ x: this.spot.x + x, z: this.spot.z + z, pose, yaw: yaw ?? Math.atan2(-x, -z) });
    this.at(this.spot.x, this.spot.z, 0, () => {
      if (g === 'none') return; if (this.zone === 0) this.at(0, -9.6, 0, () => this.stilt(true));
      if (this.zone === 0 || this.zone === 2) this.plane('patch', '#fff', 0, .03, 0, 17, 17, 17);
      const roof = (w, d, h, c) => { for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) { this.cyl('wood', '#8a6344', x, h / 2, z, .07, .06, h, 7); this.solid(x, z, .2, .2, h); } this.box('cloth', c, 0, h + .18, d / 4, w + .8, .04, d / 2 + .5, { rx: .2 }); this.box('cloth', c, 0, h + .18, -d / 4, w + .8, .04, d / 2 + .5, { rx: -.2 }); this.solid(0, 0, w, d, h + 1, { y0: h, cam: 1 }); };
      const bulb = (x, z, y = 2.3) => { this.sph('glow', this.glow('#ffd890', this.dark ? 4 : 1.6), x, y, z, .07); this.cyl('dark', '#111', x, y + .3, z, .01, .01, .5, 4); this.lamp(x, y, z, '#ffc874', 34, 3.6, .8); };
      const money = (n, y, r) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, q = R() * r; this.box('cloth', R.pick(['#d2694a', '#8a6fb0', '#4f9a62', '#8a6fb0']), Math.cos(a) * q, y, Math.sin(a) * q, .16, .006, .075, { ry: R() * 6 }); } };
      const mat = (c, r) => { for (let i = -3; i <= 3; i++) this.box('cloth', i % 2 ? c : '#f0e6d2', i * r * .28, .05, 0, r * .28, .02, r * 2); };
      if (g === 'cards' || g === 'dice') {
        mat(g === 'cards' ? '#b8402e' : '#3f7a8a', 1.5); roof(5.4, 5.4, 2.5, g === 'cards' ? '#3a78b8' : '#e08a2a'); bulb(0, 0); money(16, .075, .9);
        if (g === 'cards') for (let i = 0; i < 26; i++) { const a = R() * 6.28, q = R() * .85; this.box('plaster', '#fff', Math.cos(a) * q, .07 + i * .0006, Math.sin(a) * q, .09, .003, .13, { ry: R() * 6 }); } else { this.box('cloth', '#f4f0e0', 0, .066, 0, 1.1, .01, .8); this.sph('paint', '#e9e6dc', 0, .12, 0, .16, .1, .16); for (const a of [-.35, .3]) this.box('plaster', '#fff', a, .1, .2, .06, .06, .06, { ry: a }); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; seat(Math.sin(a) * 1.55, Math.cos(a) * 1.55, 'sit'); } for (let i = 0; i < 4; i++) { this.cyl('glass', '#5a3212', Math.sin(i * 1.7 + .4) * 1.15, .18, Math.cos(i * 1.7 + .4) * 1.15, .035, .03, .26, 8); }
        for (const [x, z] of [[2.9, 1], [-2.8, -1.4]]) { this.box('paint', '#c8202a', x, .22, z, .7, .44, .45); this.solid(x, z, .7, .5, .5); }
      } else if (g === 'cock') {
        for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; this.box('wood', '#b08a5c', Math.sin(a) * 2, .28, Math.cos(a) * 2, .5, .56, .05, { ry: a, s: 1.5 }); } this.solid(0, 0, 3.4, 3.4, .6); this.add(new THREE.CircleGeometry(1.95, 24).rotateX(-Math.PI / 2), 'sand', '#d8b98a', 0, .04, 0); roof(7.4, 7.4, 3, '#5f8a5a'); bulb(0, 0, 2.8); for (const s of [1, -1]) this.roosters.push(s); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + .2; seat(Math.sin(a) * 2.7, Math.cos(a) * 2.7, 'cheer'); }
      } else if (g === 'slot') {
        roof(7, 5, 2.8, '#7a4a9a'); for (let i = 0; i < 6; i++) { const x = -2.5 + i; this.box('paint', R.pick(['#7a1fa0', '#c81e5a', '#1f4fc0', '#d98a10']), x, .85, -1.6, .8, 1.7, .6); this.box('glow', this.glow(R.pick(['#4affc8', '#ffe14a', '#ff5ad0', '#5ab8ff']), this.dark ? 1.8 : 1), x, 1.2, -1.29, .6, .5, .04); this.sph('glow', [3, .4, .3], x, 1.78, -1.6, .08); this.solid(x, -1.6, 1, .6, 1.7); seat(x, -.75, 'table', Math.PI); this.cyl('dark', '#8c1024', x, .5, -.72, .16, .16, .06, 10); } bulb(-1.8, .4); bulb(1.8, .4); this.lamp(0, 1.2, -.6, '#c05aff', 24, 0, .3);
      } else if (g === 'online') {
        roof(6.6, 5.6, 2.8, '#4a5a6a'); for (const z of [-1.2, 1.2]) { this.box('wood', '#8a6a4a', 0, .74, z, 4.6, .06, .8); this.solid(0, z, 4.6, .8, .9); for (let i = 0; i < 4; i++) { const x = -1.7 + i * 1.13; for (const s of [-1, 1]) this.box('dark', '#222', x, .4, z + s * .3, .04, .72, .04); this.box('dark', '#1a1a1e', x, 1.05, z, .62, .4, .04); this.box('glow', this.glow(R.pick(['#5ac8ff', '#6aff9a', '#ffd25a']), 1.5), x, 1.06, z + (z > 0 ? .03 : -.03), .56, .34, .02); seat(x, z + (z > 0 ? .8 : -.8), 'table', z > 0 ? Math.PI : 0); } } bulb(-1.6, 0); bulb(1.6, 0); this.lamp(0, 1.3, 0, '#6ac8ff', 20, 0, .2);
      } else { // casino / น้ำเต้าปูปลา
        roof(9, 8, 3, '#8c1a24'); for (const [x, z] of [[-2.2, -1.6], [2.2, -1.6], [0, 1.9]]) { this.add(new THREE.CylinderGeometry(1, 1, .12, 24), 'cloth', '#0f6a3c', x, .88, z, 0, 0, 0, [1.3, 1, .8]); this.add(new THREE.TorusGeometry(1, .06, 6, 28), 'wood', '#8a5030', x, .9, z, 0, Math.PI / 2, 0, [1.3, .8, 1]); this.cyl('wood', '#6a4028', x, .42, z, .3, .2, .84, 10); this.solid(x, z, 2.2, 1.3, 1); for (let i = 0; i < 12; i++) this.cyl('paint', R.pick(['#c8202a', '#f2f2f2', '#1f4fc0', '#151515', '#e6b93a']), x + R.r(-.8, .8), .97, z + R.r(-.4, .4), .035, .035, .02 + R() * .06, 10); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.28 + .7; seat(x + Math.sin(a) * 1.5, z + Math.cos(a) * 1.1, 'table', Math.atan2(-Math.sin(a) * 1.5, -Math.cos(a) * 1.1)); } bulb(x, z, 2.2); }
      }
    });
  }
  /* ---------- เติมบล็อก ---------- */
  fill(b) { if (this.zone === 0) return this.rural(b); this.urban(b); }
  rural(b) {
    const R = this.R, w = b.x1 - b.x0, d = b.z1 - b.z0, nx = Math.max(1, Math.round(w / 30)), nz = Math.max(1, Math.round(d / 30)), cw = w / nx, cd = d / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x = b.x0 + (i + .5) * cw, z = b.z0 + (j + .5) * cd, near = Math.hypot(x - this.spot.x, z - this.spot.z) < 24, edge = i === 0 || j === 0 || i === nx - 1 || j === nz - 1;
      const t = R(); if (!this.templeDone && b.inner && edge && this.free(x, z, 24, 26)) { this.templeDone = 1; this.try(x - 3, z, 14, 20, () => this.temple()); this.try(x + 9, z, 7, 7, () => this.chedi()); for (let q = 0; q < 4; q++) this.tree('palm', x + R.r(-12, 12), z + (q % 2 ? 12.5 : -12.5), 1); continue; }
      if (near || (b.inner && t < .42) || (!b.inner && t < .2)) { for (let q = 0; q < 2; q++) this.try(x + (q ? 7 : -7) + R.r(-1, 1), z + R.r(-5, 5), 9.5, 13, () => this.stilt(), R.i(4)); this.yard(x, z, cw, cd); }
      else if (t < .84 && this.free(x, z, cw - 3, cd - 3)) this.paddy(x, z, cw - 2.4, cd - 2.4); else this.yard(x, z, cw, cd, 1);
    }
  }
  yard(x, z, w, d, wild) { const R = this.R; for (let i = 0; i < (wild ? 9 : 6); i++) { const a = x + R.r(-w / 2 + 2, w / 2 - 2), b = z + R.r(-d / 2 + 2, d / 2 - 2); if (!this.free(a, b, 2.4, 2.4)) continue; this.take(a, b, 1.6, 1.6); const q = R(); if (q < .3) this.tree('rain', a, b, .8 + R() * .5); else if (q < .5) this.tree('banana', a, b, 1); else if (q < .68) this.tree('coco', a, b, 1); else if (q < .8) this.tree('bush', a, b, 1.1); else if (q < .9) this.at(a, b, 0, () => { this.sph('leafsolid', '#c9a552', 0, .9, 0, 1.5, 1.7, 1.5, 14); this.solid(0, 0, 2.4, 2.4, 2.2); }); else this.at(a, b, 0, () => this.jar(0, 0)); } }
  paddy(x, z, w, d) {
    this.take(x, z, w, d); const R = this.R, c = '#b08a60', wet = R() < .35; this.plane('mud', wet ? '#9ab' : '#fff', x, .02, z, w, d, 7);
    for (const s of [1, -1]) { this.box('grass', '#fff', x, .08, z + s * d / 2, w + .8, .22, .8, { s: 5 }); this.box('grass', '#fff', x + s * w / 2, .08, z, .8, .22, d, { s: 5 }); } this.rice.push([x, z, w - 1, d - 1, wet ? .55 : 1]); if (R() < .6) this.tree('palm', x + w / 2, z + R.r(-.4, .4) * d, 1); if (R() < .3) this.buffalo(x + R.r(-.3, .3) * w, z + R.r(-.3, .3) * d);
    if (R() < .25) this.at(x - w * .3, z + d * .3, 0, () => { for (const a of [-1.2, 1.2]) for (const b of [-1, 1]) this.cyl('wood', '#8a6344', a, .9, b, .06, .06, 1.9, 6); this.box('wood', '#a87c54', 0, .7, 0, 2.8, .1, 2.4); this.gable(2.8, 2.6, .9, 1.9, 'leafsolid', '#b0935a', .4); this.solid(0, 0, 2.6, 2.2, 2); });
  }
  buffalo(x, z) { this.at(x, z, this.R.i(4), () => { const c = '#3a3532'; this.sph('dark', c, 0, .95, 0, .42, .48, .95, 14); this.sph('dark', c, 0, 1.15, 1.05, .2, .24, .36); for (const a of [-.24, .24]) { for (const b of [-.6, .6]) this.cyl('dark', c, a, .4, b, .08, .1, .8, 7); this.tube('dark', '#1a1816', [[a * .5, 1.32, 1.0], [a * 2.2, 1.45, .85], [a * 2.4, 1.6, .5]], .045, 6, 5); } this.solid(0, 0, 1.2, 1.2, 1.4); }); }
  urban(b) {
    const { R, zone: Z, side: sd } = this, down = Z === 4, dep = down ? 13 : 9, x0 = b.x0 + sd, x1 = b.x1 - sd, z0 = b.z0 + sd, z1 = b.z1 - sd, ex = b.i === 0 ? [1, 0] : b.x1 > this.bx1 ? [0, 1] : [1, 1], ez = b.j === 0 ? [1, 0] : b.z1 > this.bz1 ? [0, 1] : [1, 1];
    // ทางเท้า
    const sw = (x, z, w, d) => this.plane('pave', this.night ? '#b0aeb4' : '#e6e0d6', x, .04, z, w, d, 3.2), sides = [];
    if (b.i > 0) sides.push('w'); if (b.x1 < this.bx1 + 2) sides.push('e'); if (b.j > 0) sides.push('n'); if (b.z1 < this.bz1 + 2) sides.push('s');
    for (const s of sides) { if (s === 'w') sw(b.x0 + sd / 2, (b.z0 + b.z1) / 2, sd, b.z1 - b.z0); if (s === 'e') sw(b.x1 - sd / 2, (b.z0 + b.z1) / 2, sd, b.z1 - b.z0); if (s === 'n') sw((b.x0 + b.x1) / 2, b.z0 + sd / 2, b.x1 - b.x0, sd); if (s === 's') sw((b.x0 + b.x1) / 2, b.z1 - sd / 2, b.x1 - b.x0, sd); }
    const row = (s) => { const hor = s === 'n' || s === 's', a = hor ? x0 : z0 + dep + .6, e = hor ? x1 : z1 - dep - .6, k = { s: 0, e: 1, n: 2, w: 3 }[s], mid = (a + e) / 2, per = (s === 'n' || s === 's') ? z0 : x0; let p = Math.max(a, -this.B - 16); const E = Math.min(e, this.B + 16); const fl0 = Z === 1 ? 2 : Z === 2 ? 3 : 3;
      while (p < E - 3.5) { const w = down ? R.r(9, 15) : R.r(4.1, 5.2), c = p + w / 2; if (c + w / 2 > E + .4) break; if (Math.abs(c - mid) < w / 2 + 1.9) { p = mid + 1.95; if (c > mid + 1.95 + w) p = c; if (this._gap === s + b.i + b.j) { p = c + w / 2; continue; } this._gap = s + b.i + b.j; continue; }
        const cx = hor ? c : s === 'w' ? x0 + dep / 2 : x1 - dep / 2, cz = hor ? (s === 'n' ? z0 + dep / 2 : z1 - dep / 2) : c; if (R() < (Z === 1 ? .1 : .05)) { if (Z < 3) this.tree(Z === 2 ? 'coco' : 'rain', cx, cz, .8); } else this.try(cx, cz, w, dep, () => down && R() < .62 ? this.tower(w - 2, dep - 2, R.r(24, 78)) : this.shop(w, dep, fl0 + R.i(Z === 1 ? 2 : 3)), k); p += w + (R() < .08 ? 1.6 : 0); } };
    sides.forEach(row);
    // ลานด้านใน
    if (b.inner) { const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, iw = x1 - x0 - dep * 2 - 3, id = z1 - z0 - dep * 2 - 3; this.plane('concrete', this.night ? '#8d8b88' : '#b8b4aa', cx, .015, cz, x1 - x0, z1 - z0, 7); for (let i = 0; i < 15; i++) { const x = cx + R.r(-.5, .5) * iw, z = cz + R.r(-.5, .5) * id, q = R(); if (Math.abs(x - cx) < 2 || Math.abs(z - cz) < 2) continue; if (q < .25) { if (this.free(x, z, 2, 2)) { this.take(x, z, 2, 2); this.tree(Z === 2 ? 'coco' : 'rain', x, z, .65); } } else if (q < .5) this.try(x, z, 1.5, 1.3, () => { for (let n = 0; n < 4; n++) this.box('wood', R.pick(['#a8845a', '#8a6a4a', '#b0442e']), (n % 2) * .62 - .3, .25 + (n >> 1) * .5, 0, .58, .48, .6, { ry: R() * .3, s: 1.5 }); this.solid(0, 0, 1.3, .8, 1); }); else if (q < .7) this.try(x, z, 2.4, 5.2, () => { const [t, c] = randomCar(R, Z); car(this, t, c, 0); this.solid(0, 0, 1.9, 4.8, 1.5); }, R.i(4)); else if (q < .85) this.try(x, z, 4.4, 3.6, () => { this.box('zinc', R.pick(['#fff', '#9bb4c9', '#c98a74']), 0, 1.2, 0, 4, 2.4, 3, { s: 3 }); this.box('zinc', '#b98a7a', 0, 2.5, .2, 4.6, .08, 3.8, { rx: .09 }); this.solid(0, 0, 4, 3, 2.5); this.win(0, 1.3, 1.5, .9, .8); }, R.i(4)); else this.tree('bush', x, z, .8); } this.lamp(cx + iw * .36, 4.2, cz - id * .36, '#ffd08a', 30, 4); this.cyl('dark', '#555', cx + iw * .36, 2.1, cz - id * .36, .05, .05, 4.2, 6); }
    // ริมทาง: รถเข็น รถจอด ต้นไม้
    for (const s of sides) { const hor = s === 'n' || s === 's', L = hor ? b.x1 - b.x0 : b.z1 - b.z0; for (let p = 9; p < L - 9; p += R.r(7, 13)) { const q = R(), off = sd * .5, x = hor ? b.x0 + p : s === 'w' ? b.x0 + off : b.x1 - off, z = hor ? (s === 'n' ? b.z0 + off : b.z1 - off) : b.z0 + p, k = { s: 0, e: 1, n: 2, w: 3 }[s]; if (Math.abs(x) > this.B || Math.abs(z) > this.B || Math.abs(p - L / 2) < 3) continue; if (q < .24) this.try(x, z, 2.2, 1.3, () => this.cart(), k); else if (q < .44 && Z !== 3) { if (this.free(x, z, 1, 1)) { this.take(x, z, 1, 1); this.tree(Z === 2 ? 'coco' : 'rain', x, z, .55); } } else if (q < .56) this.try(x, z, 1, 1, () => { this.cyl('paint', '#2f6a3a', 0, .45, 0, .28, .3, .9, 12); this.solid(0, 0, .6, .6, .9); }); } }
  }
  cart() { const R = this.R, c = R.pick(['#c8202a', '#1b6fb0', '#e0a020', '#2f7a4a']); this.box('chrome', '#c9ccd0', 0, .85, 0, 1.7, .7, .8); this.box('paint', c, 0, .5, .41, 1.72, .3, .04); for (const s of [-.8, .8]) { this.cyl('chrome', '#bbb', s, 1.6, -.3, .02, .02, 1.3, 5); this.cyl('dark', '#222', s, .26, .1, .26, .26, .06, 14, { rz: Math.PI / 2 }); } this.box('cloth', c, 0, 2.25, .1, 2.1, .05, 1.5, { rx: .12 }); this.box('glass', '#9ab', 0, 1.42, .2, 1.4, .42, .4); this.sph('glow', this.glow('#fff0c8', this.dark ? 4 : 1), 0, 2.02, .1, .07); this.solid(0, 0, 1.8, .9, 2); this.lamp(0, 2, .5, '#ffe2a8', 20, 2.6, .7); }
  poles() {
    const { R, xs, zs, rw, zone: Z } = this, h = Z === 4 ? 8.5 : 7.6; const pole = (x, z, v, s) => { this.at(x, z, 0, () => { this.box('concrete', '#b5b0a4', 0, h / 2, 0, .22, h, .22); this.solid(0, 0, .3, .3, h); const a = v ? [1.7, .1, .1] : [.1, .1, 1.7]; if (Z < 4) { this.box('concrete', '#a8a294', 0, h - .5, 0, ...a); this.box('concrete', '#a8a294', 0, h - 1.5, 0, ...a); if (R() < .3) this.cyl('dark', '#6a6e70', v ? .4 : 0, h - 2.2, v ? 0 : .4, .28, .28, .8, 12); } const dx = v ? -s : 0, dz = v ? 0 : -s; if (Z || this._lp++ % 2 === 0) { this.tube('chrome', '#9a9ea4', [[0, h - 1.9, 0], [dx * .9, h - 1.4, dz * .9], [dx * 1.9, h - 1.45, dz * 1.9]], .04, 6, 5); this.box(this.dark ? 'glow' : 'plaster', this.dark ? this.glow(Z > 2 ? '#fff0d8' : '#ffb860', 3.4) : '#eee', dx * 2, h - 1.52, dz * 2, .5, .07, .5); this.lamp(dx * 2.2, h - 1.8, dz * 2.2, Z > 2 ? '#ffe3b8' : '#ffae55', 72, 6.5); } }); return [x, z]; }; this._lp = 0;
    const wires = (a, b, v) => { const n = Z === 0 ? 3 : Z === 4 ? 0 : 7; for (let i = 0; i < n; i++) { const o = i < 3 ? (i - 1) * .7 : (R() - .5) * .5, y = i < 3 ? h - .4 : h - 1.6 - R() * .9, sag = .35 + R() * .6; const p = t => [a[0] + (b[0] - a[0]) * t + (v ? o : 0), y - Math.sin(t * Math.PI) * sag, a[1] + (b[1] - a[1]) * t + (v ? 0 : o)]; this.tube('dark', '#0c0c0e', [p(0), p(.25), p(.5), p(.75), p(1)], .018, 6, 3); } };
    const gap = Z === 4 ? 26 : 23; xs.forEach((x, i) => { if (Z === 0 && i !== 1) return; let pr = null; for (let z = -this.B + 6; z < Math.min(this.B, this.bz1 - 40); z += gap) { if (zs.some(q => Math.abs(z - q) < rw / 2 + 1)) z += rw + 1; const c = pole(x + rw / 2 + .5, z, 1, 1); if (pr) wires(pr, c, 1); pr = c; } });
    zs.forEach((z, i) => { if (Z === 0 && i !== 1) return; let pr = null; for (let x = -this.B + 12; x < this.B; x += gap) { if (xs.some(q => Math.abs(x - q) < rw / 2 + 1.6)) x += rw + 2; const c = pole(x, z + rw / 2 + .5, 0, 1); if (pr) wires(pr, c, 0); pr = c; } });
    if (Z === 4) this.train();
  }
  train() { // รถไฟฟ้ายกระดับกลางถนน
    const x = this.xs[1]; for (let z = -230; z <= 230; z += 25) { if (this.zs.some(q => Math.abs(q - z) < 9)) continue; this.box('concrete', '#c4c0b6', x, 4.6, z, 1.5, 9.2, 1.5); this.col.push({ x0: x - .8, x1: x + .8, z0: z - .8, z1: z + .8, h: 9, y0: 0 }); this.box('concrete', '#c4c0b6', x, 9.3, z, 7.4, 1.1, 1.8); }
    this.box('concrete', '#b8b4aa', x, 10.3, 0, 8.6, 1, 480); for (const s of [1, -1]) this.box('concrete', '#cfcbc0', x + s * 4.2, 11.2, 0, .25, 1.1, 480); this.col.push({ x0: x - 4.3, x1: x + 4.3, z0: -240, z1: 240, h: 12, y0: 9.5, cam: 1 });
    const k = new Kit(); for (let i = 0; i < 4; i++) { const z = (i - 1.5) * 20.4; k.box('paint', '#eef0f2', 0, 1.75, z, 2.9, 3.1, 19.8); k.box('paint', '#1f4fa8', 0, .7, z, 2.95, .5, 19.9); k.box('paint', '#c8202a', 0, 1.02, z, 2.95, .14, 19.9); k.box(this.dark ? 'glow' : 'glass', this.dark ? this.glow('#eaf4ff', 1.5) : '#1a2430', 0, 2.15, z, 2.96, .95, 17.5); } const g = k.build({ cast: false }); g.position.set(x + 1.9, 10.9, -400); this.G.add(g); this.movers.push({ g, v: 21, a: -420, b: 420 });
    const st = this.zs[1] + 32; this.box('concrete', '#d8d4ca', x, 12, st, 15, .4, 34); this.box('zinc', '#cfd8e0', x, 17, st, 16, .2, 36); for (const s of [1, -1]) for (let z = -15; z <= 15; z += 6) this.cyl('chrome', '#ccc', x + s * 7, 14.5, st + z, .1, .1, 5, 8); if (this.dark) for (const s of [1, -1]) this.box('glow', this.glow('#f4f8ff', 1.6), x + s * 5, 16.7, st, .2, .1, 30);
  }
  beachBuild() {
    const R = this.R; for (let x = -120; x < 124; x += R.r(7, 13)) { const z = R.r(29, 33); if (this.free(x, z, 1.5, 1.5)) this.tree('coco', x, z, 1.05); }
    for (let x = -100; x < 110; x += 9) { const z = R.r(44, 54); this.try(x, z, 4, 4, () => { this.cyl('wood', '#d8c8a8', 0, 1.15, 0, .035, .035, 2.3, 6); const c = R.pick(['#e8452e', '#f4c20d', '#2b8fd0', '#ffffff', '#2f9a6a']); this.add(new THREE.ConeGeometry(1.5, .55, 12), 'cloth', c, 0, 2.3, 0); for (const s of [-1, 1]) { this.box('wood', '#d8b88a', s * 1, .32, 0, .65, .06, 1.5); this.box('cloth', c, s * 1, .6, -.85, .65, .06, .8, { rx: .9 }); } this.solid(0, 0, 2.6, 1.6, .7); }); }
    for (const x of [-92, 8, 96]) this.try(x, 33, 9, 6, () => { this.box('wood', '#b08a60', 0, .9, 0, 7, 1.1, 2.4); this.solid(0, 0, 7, 2.6, 2.6); this.gable(8, 5, 1.6, 2.9, 'leafsolid', '#b0935a', .5); for (const a of [-3.6, 3.6]) for (const b of [-2, 2]) this.cyl('wood', '#8a6344', a, 1.5, b, .09, .09, 3, 7); this.quad('sign', '#fff', 0, 2.7, 2.6, 4, 1, signUV(12)); this.quad('sign', '#fff', 0, 2.7, -2.6, 4, 1, signUV(7), Math.PI); this.lamp(0, 2.5, 2.4, '#ff7ac0', 30, 4); this.lamp(2, 2.5, -2.6, '#6ac8ff', 26, 4); });
    const g = new THREE.PlaneGeometry(1000, 400, 1, 1).rotateX(-Math.PI / 2); const m = new THREE.MeshStandardMaterial({ color: this.night ? '#0a2030' : this.dark ? '#3a5a78' : '#1f8fa0', roughness: .12, metalness: .35, transparent: true, opacity: .93 });
    m.onBeforeCompile = s => { s.uniforms.uT = shared.time; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;varying vec3 wp;').replace('#include <normal_fragment_maps>', `{vec2 p=wp.xz;vec3 wn=vec3(0.);wn.x=sin(p.x*.6+uT*1.3+sin(p.y*.35))*.05+sin(p.x*1.9-p.y*1.3+uT*2.1)*.04+sin(p.x*4.1+p.y*3.+uT*3.)*.03;wn.y=sin(p.y*.8+uT*1.1+sin(p.x*.22)*2.)*.08+sin(p.y*2.7+p.x*.9+uT*2.3)*.05;normal=normalize(normal+(viewMatrix*vec4(wn.x,0.,wn.y,0.)).xyz);}`).replace('#include <opaque_fragment>', `float sh=64.+sin(wp.x*.11+uT*.5)*1.6+sin(wp.x*.37-uT*.8)*.6;float f1=smoothstep(2.2,0.,abs(wp.z-sh-sin(uT*.55)*1.2-1.))*(.55+.45*sin(wp.x*3.+wp.z*5.+uT*2.));float f2=smoothstep(.9,0.,abs(wp.z-sh-9.-sin(uT*.4)*2.))*.5*smoothstep(-.2,.6,sin(wp.x*.19+uT*.3));outgoingLight=mix(outgoingLight,vec3(${this.night ? '.16,.2,.28' : '.9,.92,.9'}),clamp(f1+f2,0.,.9));\n#include <opaque_fragment>`); };
    const w = new THREE.Mesh(g, m); w.position.set(0, .06, 263); this.G.add(w); this.sea = 64;
    for (const [x, z] of [[-40, 110], [30, 140], [85, 120]]) this.at(x, z, R.i(4), () => { this.prof('wood', R.pick(['#2b6fb0', '#c8202a', '#2f8a5a']), [[5, 2], [4, .1], [-3.6, 0], [-4, 1.3], [3, 1.2]], 2.6, .2); this.box('plaster', '#eee', 0, 2, -1.6, 1.8, 1.8, 2.4); if (this.dark) this.sph('glow', this.glow('#8affc0', 5), 0, 4, -1, .2); });
  }
  backdrop() {
    const R = this.R, Z = this.zone; const hill = (rad, h, c, n, o) => { const g = new THREE.CylinderGeometry(rad, rad, 1, n, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) > 0 ? h * (.35 + .65 * Math.abs(Math.sin(a * 3 + o) * .6 + Math.sin(a * 7.3 + o * 2) * .28 + Math.sin(a * 17) * .09)) : -4); } const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide, fog: false })); this.G.add(m); };
    const hor = new THREE.Color(this.S.hor), top = new THREE.Color(this.S.top); if (Z < 3) { hill(520, Z === 2 ? 55 : 82, hor.clone().lerp(top, .35), 160, 1); hill(440, Z === 2 ? 34 : 48, hor.clone().lerp(top, .55).multiplyScalar(.75), 160, 3.2); }
    if (Z >= 3) { const n = Z === 4 ? 110 : 60; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R.r(190, 330), h = R.r(25, Z === 4 ? 150 : 90), w = R.r(12, 26); this.box('tower', R.pick(['#8fa3b5', '#a8a296', '#7a8898', '#b8bcc0']), Math.cos(a) * r, h / 2, Math.sin(a) * r, w, h, w * R.r(.7, 1.2), { s: 30 }); if (this.night && R() < .4) this.box('glow', this.glow(R.pick(['#ff3a3a', '#3aa0ff', '#ffb43a', '#ff5ad0']), 1.8), Math.cos(a) * r, h + .4, Math.sin(a) * r, w * .9, .8, w * .9); } }
    else for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = R.r(150, 230), x = Math.cos(a) * r, z = Math.sin(a) * r; if (this.beach && z > 20) continue; if (this.xs.some(q => Math.abs(q - x) < 9) || this.zs.some(q => Math.abs(q - z) < 9)) continue; this.trees[R() < .7 ? 'rain' : 'coco'].push([x, z, R.r(1, 1.7), R() * 6]); }
  }
  /* ---------- ประกอบฉาก ---------- */
  finish() {
    this.G.add(this.build()); this.makeTrees(); if (this.rice.length) this.makeRice(); this.makeGlow();
    // spatial hash
    this.hash = new Map(); for (const c of this.col) for (let i = Math.floor(c.x0 / 8); i <= Math.floor(c.x1 / 8); i++) for (let j = Math.floor(Math.max(c.z0, -300) / 8); j <= Math.floor(Math.min(c.z1, 300) / 8); j++) { const k = i * 4096 + j; let a = this.hash.get(k); if (!a) this.hash.set(k, a = []); a.push(c); }
    this.nav = new Nav(this);
    this.pl = []; const n = this.q ? 6 : 3; for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 22, 1.8); this.G.add(l); this.pl.push({ l, lamp: null }); }
  }
  makeTrees() {
    const { q } = this, V = THREE.Vector3; const proto = {};
    const cards = (k, mat, pts, s, tilt) => { const R = rng(9); for (const p of pts) { const g = new THREE.PlaneGeometry(s, s), n = g.attributes.normal; k.add(g, mat, '#fff', p[0], p[1], p[2], R() * 6.28, (R() - .5) * 1.6, R() * 6.28); const P = k.parts[mat], pos = P.p[P.p.length - 1], nn = P.n[P.n.length - 1]; for (let i = 0; i < pos.length; i += 3) { const v = new V(pos[i] - p[3], pos[i + 1] - p[4] + .6, pos[i + 2] - p[5]).normalize(); nn[i] = v.x; nn[i + 1] = v.y; nn[i + 2] = v.z; } } };
    { const k = new Kit(), R = rng(3), pts = []; k.tube('wood', '#8a7460', [[0, -.2, 0], [.1, 1.6, 0], [0, 3, .1]], .2, 5, 7); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, r = 1.7 + R() * .8, y = 4.3 + R() * 1.1, x = Math.cos(a) * r, z = Math.sin(a) * r; k.tube('wood', '#8a7460', [[0, 2.7, .1], [x * .5, 3.6, z * .5], [x, y, z]], .08, 5, 5); for (let j = 0; j < (q ? 15 : 9); j++) { const u = R() * 6.28, v = R.r(-.5, 1), w = Math.sqrt(1 - v * v); pts.push([x + Math.cos(u) * w * 1.35, y + v * .9, z + Math.sin(u) * w * 1.35, 0, 4.2, 0]); } } for (let j = 0; j < 14; j++) pts.push([R.r(-1.4, 1.4), 5.2 + R() * .9, R.r(-1.4, 1.4), 0, 4.2, 0]); cards(k, 'leaf', pts, 1.9); proto.rain = k; }
    const crown = (k, mat, y, n, s, drop) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + (i % 2) * .2, el = drop[i % drop.length]; const g = new THREE.PlaneGeometry(s * (mat === 'frond' ? .36 : .5), s, 2, 4); g.translate(0, s / 2, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / s; p.setZ(j, t * t * s * .3 + Math.abs(p.getX(j)) * .4); } g.rotateX(Math.PI / 2 - el); g.computeVertexNormals(); k.add(g, mat, '#fff', 0, y, 0, a); } };
    { const k = new Kit(); k.tube('wood', '#a89a84', [[0, -.2, 0], [.25, 2.6, 0], [.1, 5.4, .1], [0, 7.6, 0]], .15, 8, 7); crown(k, 'frond', 7.55, q ? 16 : 11, 3.5, [.75, .25, -.1, .5]); for (let i = 0; i < 5; i++) k.sph('leafsolid', '#8a8a3a', Math.cos(i * 1.3) * .25, 7.3, Math.sin(i * 1.3) * .25, .15); proto.coco = k; }
    { const k = new Kit(); k.cyl('wood', '#6a5a4c', 0, 4.6, 0, .26, .17, 9.4, 9); crown(k, 'fan', 9.1, q ? 20 : 13, 2.1, [1.2, .7, .2, -.3, .95]); proto.palm = k; }
    { const k = new Kit(); k.cyl('leafsolid', '#8a9a4a', 0, .9, 0, .13, .09, 1.9, 8); for (let i = 0; i < 8; i++) { const g = new THREE.PlaneGeometry(.62, 2.3, 2, 6); g.translate(0, 1.15, 0); const p = g.attributes.position; for (let j = 0; j < p.count; j++) { const t = p.getY(j) / 2.3; p.setX(j, p.getX(j) * Math.sin(Math.min(1, t * 1.25 + .12) * Math.PI * .86)); p.setZ(j, t * t * 1.0 - Math.abs(p.getX(j)) * .4); } g.rotateX(Math.PI / 2 - 1.05 + (i % 3) * .22); g.computeVertexNormals(); k.add(g, 'leafsolid', i % 3 ? '#6f9a34' : '#8ab040', 0, 1.8, 0, i / 8 * 6.28); } proto.banana = k; }
    { const k = new Kit(), R = rng(8), pts = []; for (let j = 0; j < 16; j++) pts.push([R.r(-.6, .6), .35 + R() * .5, R.r(-.6, .6), 0, 0, 0]); cards(k, 'leaf', pts, 1); proto.bush = k; }
    const m4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new V(0, 1, 0), c = new THREE.Color(); for (const t in proto) { const L = this.trees[t]; if (!L.length) continue; for (const m of proto[t].build().children) { const I = new THREE.InstancedMesh(m.geometry, m.material, L.length); L.forEach((a, i) => { I.setMatrixAt(i, m4.compose(new V(a[0], 0, a[1]), Q.setFromAxisAngle(U, a[3]), new V(a[2], a[2], a[2]))); const v = .82 + (i * 37 % 10) * .035; I.setColorAt(i, c.setRGB(v, v, v * .92)); }); I.castShadow = true; I.receiveShadow = m.name === 'wood'; I.frustumCulled = false; this.G.add(I); } }
  }
  makeRice() {
    const g = new THREE.BufferGeometry(), p = [], n = [], c = [], R = rng(4), a = new THREE.Color('#4f6a1e'), b = new THREE.Color('#a8c04a'), gold = new THREE.Color('#d8b84a');
    for (let i = 0; i < (this.q ? 5 : 3); i++) { const t = R() * 6.28, dx = Math.cos(t), dz = Math.sin(t), ox = R.r(-.16, .16), oz = R.r(-.16, .16), H = R.r(.55, .85), w = this.q ? .026 : .044, L = [[0, 0], [.07, H * .6], [.22, H]]; const P = L.map(([o, y], k) => [[ox + dx * o - dz * w * (1 - k * .45), y, oz + dz * o + dx * w * (1 - k * .45)], [ox + dx * o + dz * w * (1 - k * .45), y, oz + dz * o - dx * w * (1 - k * .45)]]); for (let k = 0; k < 2; k++) for (const [u, v] of [[k, 0], [k, 1], [k + 1, 0], [k + 1, 0], [k, 1], [k + 1, 1]]) { p.push(...P[u][v]); n.push(dx * .25, 1, dz * .25); const q = u === 0 ? a : u === 1 ? b : (i % 2 ? gold : b); c.push(q.r, q.g, q.b); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const mat = windy(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .75 }), .11), m4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), st = this.q ? .72 : 1.12;
    for (const [x, z, w, d, s] of this.rice) { const P = []; for (let i = -w / 2; i < w / 2; i += st) for (let j = -d / 2; j < d / 2; j += st) P.push([x + i + R.r(-.15, .15), z + j + R.r(-.15, .15)]); const I = new THREE.InstancedMesh(g, mat, P.length); P.forEach((a, i) => { const k = s * R.r(.95, 1.5) * (this.q ? 1 : 1.35); I.setMatrixAt(i, m4.compose(new THREE.Vector3(a[0], 0, a[1]), Q.setFromAxisAngle(U, R() * 6.28), new THREE.Vector3(k * 1.2, k, k * 1.2))); }); I.receiveShadow = true; I.computeBoundingSphere(); this.G.add(I); }
  }
  makeGlow() {
    if (!this.dark) return; const L = this.lamps, k = this.night ? 1 : .55; // ลำแสงบนพื้น + แสงฟุ้ง
    const p = [], u = [], c = []; for (const l of L) { if (!l.r) continue; const r = l.r, q = [[-r, -r, 0, 0], [-r, r, 0, 1], [r, -r, 1, 0], [r, -r, 1, 0], [-r, r, 0, 1], [r, r, 1, 1]]; for (const a of q) { p.push(l.x + a[0], .075, l.z + a[1]); u.push(a[2], a[3]); c.push(l.c.r * .42 * k, l.c.g * .42 * k, l.c.b * .42 * k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const o = { map: TEX.glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ ...o, polygonOffset: true, polygonOffsetFactor: -2 })); m.frustumCulled = false; this.G.add(m);
    const P = new THREE.BufferGeometry(); P.setAttribute('position', new THREE.Float32BufferAttribute(L.flatMap(l => [l.x, l.y + .25, l.z]), 3)); P.setAttribute('color', new THREE.Float32BufferAttribute(L.flatMap(l => [l.c.r * .5 * k * l.gl, l.c.g * .5 * k * l.gl, l.c.b * .5 * k * l.gl]), 3)); const pts = new THREE.Points(P, new THREE.PointsMaterial({ ...o, size: 3.6 })); pts.frustumCulled = false; this.G.add(pts);
  }
  update(dt, p, cam) {
    shared.time.value += dt; this.dome.position.set(cam.x, 0, cam.z); const t = this.sunL, s = 76 / t.shadow.mapSize.x * 4, x = Math.round(p.x / s) * s, z = Math.round(p.z / s) * s; t.target.position.set(x, 0, z); t.position.set(x + this.sunDir.x * 90, this.sunDir.y * 90, z + this.sunDir.z * 90);
    for (const m of this.movers) { m.g.position.z += m.v * dt; if (m.g.position.z > m.b) m.g.position.z = m.a; }
    if (!this.dark) return; this._lt = (this._lt || 0) - dt; if (this._lt < 0) { this._lt = .25; const near = this.lamps.map(l => [l, (l.x - p.x) ** 2 + (l.z - p.z) ** 2 - l.i * 3]).sort((a, b) => a[1] - b[1]).slice(0, this.pl.length).map(a => a[0]); const have = new Set(this.pl.map(o => o.want)); const add = near.filter(l => !have.has(l)); for (const o of this.pl) if (!near.includes(o.want)) o.want = add.pop() || null; }
    for (const o of this.pl) { if (o.lamp !== o.want) { o.l.intensity -= dt * 160; if (o.l.intensity <= 0) { o.l.intensity = 0; o.lamp = o.want; if (o.lamp) { o.l.position.set(o.lamp.x, o.lamp.y, o.lamp.z); o.l.color.copy(o.lamp.c); } } } else if (o.lamp) o.l.intensity = Math.min(o.lamp.i * (this.night ? 1 : .6), o.l.intensity + dt * 120); }
  }
  near(x, z) { return this.hash.get(Math.floor(x / 8) * 4096 + Math.floor(z / 8)) || []; }
  push_(p, r, hmin = .3) { // ดันออกจากสิ่งกีดขวาง; คืน true เมื่อชน
    let hit = false; for (let it = 0; it < 2; it++) for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j += 2) for (const c of this.near(p.x + i * r, p.z + j * r)) { if (c.cam || c.y0 > 1.5) continue; const cx = clamp(p.x, c.x0, c.x1), cz = clamp(p.z, c.z0, c.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz; if (d2 >= r * r) continue; hit = true; if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = cx + dx / d * r; p.z = cz + dz / d * r; } else { const a = p.x - c.x0, b = c.x1 - p.x, e = p.z - c.z0, f = c.z1 - p.z, m = Math.min(a, b, e, f); if (m === a) p.x = c.x0 - r; else if (m === b) p.x = c.x1 + r; else if (m === e) p.z = c.z0 - r; else p.z = c.z1 + r; } }
    const q = p.x, w = p.z; p.x = clamp(p.x, this.bx0, this.bx1); p.z = clamp(p.z, this.bz0, this.sea ? this.sea + 1 : this.bz1); return hit || q !== p.x || w !== p.z;
  }
  blocked(x, z, y) { for (const c of this.near(x, z)) if (x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1 && y < c.h && y > c.y0) return true; return false; }
  los(ax, az, bx, bz, y = 1.4) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .6); for (let i = 1; i < n; i++) if (this.blocked(ax + (bx - ax) * i / n, az + (bz - az) * i / n, y)) return false; return true; }
  dispose() { this.G.removeFromParent(); this.G.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); this.envRT?.dispose(); this.sunL.shadow.map?.dispose(); }
}

/* ---------- nav grid + สนามระยะทาง ---------- */
const CELL = 1.5;
class Nav {
  constructor(w) {
    this.w = w; this.ox = w.bx0 - 1; this.oz = w.bz0 - 1; this.nx = Math.ceil((w.bx1 - w.bx0 + 2) / CELL); this.nz = Math.ceil(((w.sea || w.bz1) - w.bz0 + 2) / CELL); this.b = new Uint8Array(this.nx * this.nz);
    for (const c of w.col) { if (c.cam || c.y0 > 1.5) continue; const r = .42; for (let i = Math.max(0, Math.ceil((c.x0 - r - this.ox) / CELL - .5)); i <= Math.min(this.nx - 1, Math.floor((c.x1 + r - this.ox) / CELL - .5)); i++) for (let j = Math.max(0, Math.ceil((c.z0 - r - this.oz) / CELL - .5)); j <= Math.min(this.nz - 1, Math.floor((c.z1 + r - this.oz) / CELL - .5)); j++) this.b[j * this.nx + i] = 1; }
    // ทางหนีออกนอกพื้นที่: ปลายถนนทุกเส้น
    this.exits = []; for (const x of w.xs) { this.exits.push([x, w.bz0 + 2]); if (!w.beach) this.exits.push([x, w.bz1 - 2]); } for (const z of w.zs) this.exits.push([w.bx0 + 2, z], [w.bx1 - 2, z]); this.ef = this.exits.map(e => this.field(e[0], e[1]));
  }
  idx(x, z) { const i = clamp(Math.floor((x - this.ox) / CELL), 0, this.nx - 1), j = clamp(Math.floor((z - this.oz) / CELL), 0, this.nz - 1); return j * this.nx + i; }
  field(x, z, max = 1e9) {
    const { nx, nz, b } = this, d = new Uint16Array(nx * nz).fill(65535), bk = []; let s = this.idx(x, z); d[s] = 0; (bk[0] = [s]); for (let c = 0; c < bk.length && c < max; c++) { const L = bk[c]; if (!L) continue; for (let q = 0; q < L.length; q++) { const k = L[q]; if (d[k] !== c) continue; const i = k % nx, j = (k / nx) | 0; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) { if (!a && !e) continue; const I = i + a, J = j + e; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const n = J * nx + I; if (b[n]) continue; if (a && e && (b[j * nx + I] || b[J * nx + i])) continue; const v = c + (a && e ? 7 : 5); if (v < d[n]) { d[n] = v; (bk[v] ||= []).push(n); } } } bk[c] = null; } return d;
  }
  step(f, x, z, out) { // ทิศลงเนินของ field (มองล่วงหน้า 2 ช่อง)
    const { nx, nz } = this; let k = this.idx(x, z); if (f[k] === 65535) { let m = 65535, bi = -1; const i = k % nx, j = (k / nx) | 0; for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) { const I = i + a, J = j + e; if (I >= 0 && J >= 0 && I < nx && J < nz && f[J * nx + I] < m) { m = f[J * nx + I]; bi = J * nx + I; } } if (bi < 0) return false; out.x = this.ox + (bi % nx + .5) * CELL - x; out.z = this.oz + (((bi / nx) | 0) + .5) * CELL - z; return true; }
    for (let s = 0; s < 2; s++) { const i = k % nx, j = (k / nx) | 0; let m = f[k], bi = k; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) { const I = i + a, J = j + e; if (I < 0 || J < 0 || I >= nx || J >= nz) continue; const n = J * nx + I; if (f[n] < m && !(a && e && (this.b[j * nx + I] || this.b[J * nx + i]))) { m = f[n]; bi = n; } } k = bi; }
    out.x = this.ox + (k % nx + .5) * CELL - x; out.z = this.oz + (((k / nx) | 0) + .5) * CELL - z; return true;
  }
}
