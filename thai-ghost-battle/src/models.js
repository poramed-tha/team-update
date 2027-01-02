// หน้าตาและเครื่องแต่งกายของผีแต่ละตน
import * as T from 'three';
import { Rig, handPrims, headPrims } from './body.js';
import { cap, ell, field, mesh, shade } from './sdf.js';
import { Hair, Skirt, Drape, longHair } from './cloth.js';
import { sinTex, weave, tex, cv, drawFace, FW, FH, rng, hairTex } from './tex.js';
import { Anim, mk } from './pose.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export function sdfMesh(prims, mn, mx, h, mat, ao = .02) { const f = field(prims), m = mesh(f, mn, mx, h), { n, a } = shade(f, m.pos, h * .6, ao), g = new T.BufferGeometry(), c = []; for (const q of a) c.push(.3 + .7 * q, q, q); g.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(m.pos.flatMap((_, i) => i % 3 ? [] : [m.pos[i] * 5, m.pos[i + 1] * 5]), 2)); g.setIndex(m.idx); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = true; return o; }
const gold = r => r.mat({ color: '#c8912e', metalness: .95, roughness: .32, emissive: '#3a2205', emissiveIntensity: .5 }, .5);
function earrings(r, s = 1) { const m = gold(r); for (const k of [-1, 1]) { const g = new T.Group(); g.position.set(k * .0775, .052, .004); const a = new T.Mesh(new T.SphereGeometry(.0042, 10, 8), m), t = new T.Mesh(new T.TorusGeometry(.005, .0012, 6, 16), m), b = new T.Mesh(new T.SphereGeometry(.0085, 8, 7), m), c = new T.Mesh(new T.ConeGeometry(.0045, .016, 8), m); t.position.y = -.008; b.position.y = -.022; b.scale.set(1, 1.15, .6); c.position.y = -.037; c.rotation.x = Math.PI; g.add(a, t, b, c); g.scale.setScalar(s); r.hg.add(g); } }
function buckle(r, y = .075, z = .118) { const m = gold(r), g = new T.Group(); g.position.set(0, y, z); g.add(new T.Mesh(new T.CylinderGeometry(.036, .04, .012, 28).rotateX(Math.PI / 2), m)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, s = new T.Mesh(new T.SphereGeometry(.0062, 8, 6), m); s.position.set(Math.cos(a) * .035, Math.sin(a) * .035, .007); g.add(s); } const t = new T.Mesh(new T.TorusGeometry(.022, .0035, 8, 24), m); t.position.z = .008; const c = new T.Mesh(new T.SphereGeometry(.011, 12, 8), m); c.scale.z = .6; c.position.z = .009; g.add(t, c); r.B.hips.add(g); return g; }
const slab = (y0, y1) => (x, y) => Math.max(y0 - y, y - y1);
const frontLine = (x, y, z) => Math.max(z - .012 - Math.max(0, (y - .172) * 1.5), .07 - y + Math.max(0, z + .03) * .3) ;   // แนวไรผม
const scalp = (top = .17) => (x, y, z) => Math.max(z * .9 - .028 - Math.max(0, (y - top) * 2.4) + Math.abs(x) * .05, .055 - y - Math.max(0, -z) * .4 + Math.max(0, z + .035) * 1.5);

function baby(r) {
  const g = new T.Group(), cloth = weave('#4a2a1e', { vine: '#9a5a30', rep: [1, 1], seed: 8 }), cm = r.mat({ map: cloth, vertexColors: true, roughness: .9 }, .5), sk = r.mat({ color: '#fff', vertexColors: true, roughness: .5 }, .7);
  g.add(sdfMesh([cap('head', [-.15, -.03, 0], [.06, .015, 0], .046, .066, { k: .03 }), cap('head', [-.1, .02, .05], [.07, -.03, .05], .018, .02, { k: .02 }), cap('head', [-.14, -.06, .035], [.02, -.05, .05], .016, .02, { k: .015 }), cap('head', [.05, .06, .02], [.1, -.03, .05], .022, .018, { k: .02 })], [-.23, -.12, -.09], [.16, .11, .11], .008, cm, .03));
  const h = new T.Group(); h.position.set(.07, .05, .012); h.rotation.set(-.3, .1, -.62); h.scale.setScalar(.92); g.add(h);
  const hp = [ell('head', [0, .07, -.004], [.058, .056, .062]), ell('head', [0, .045, .014], [.05, .042, .046]), ell('head', [0, .026, .05], [.012, .01, .012], { k: .02 }), ell('head', [0, .048, .062], [.0075, .006, .0075], { k: .012 }), ell('head', [-.03, .035, .035], [.022, .02, .02]), ell('head', [.03, .035, .035], [.022, .02, .02]), ell('head', [.056, .05, -.002], [.006, .016, .011], { k: .006 }), ell('head', [-.056, .05, -.002], [.006, .016, .011], { k: .006 })];
  const f = field(hp), m = mesh(f, [-.07, 0, -.075], [.07, .135, .08], .004), { n, a } = shade(f, m.pos, .002, .015), geo = new T.BufferGeometry(), uv = [], col = []; for (let i = 0; i < a.length; i++) { const z = m.pos[i * 3 + 2]; uv.push(z > .01 ? m.pos[i * 3] / .14 + .5 : .01, z > .01 ? m.pos[i * 3 + 1] / .14 : .01); col.push(.4 + .6 * a[i], a[i], a[i]); }
  geo.setAttribute('position', new T.Float32BufferAttribute(m.pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(n, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setAttribute('color', new T.Float32BufferAttribute(col, 3)); geo.setIndex(m.idx);
  const [c, q] = cv(256); q.fillStyle = '#e8b9a2'; q.fillRect(0, 0, 256, 256); const X = x => (x / .14 + .5) * 256, Y = y => 256 - y / .14 * 256; q.filter = 'blur(5px)'; q.fillStyle = 'rgba(215,90,80,.28)'; for (const s of [-1, 1]) { q.beginPath(); q.arc(X(s * .03), Y(.038), 20, 0, 7); q.fill(); } q.filter = 'none'; q.lineCap = 'round'; for (const s of [-1, 1]) { q.strokeStyle = '#3a1c18'; q.lineWidth = 4; q.beginPath(); q.moveTo(X(s * .011), Y(.055)); q.quadraticCurveTo(X(s * .022), Y(.049), X(s * .033), Y(.056)); q.stroke(); q.strokeStyle = 'rgba(60,30,25,.5)'; q.lineWidth = 4; q.beginPath(); q.moveTo(X(s * .012), Y(.07)); q.quadraticCurveTo(X(s * .022), Y(.075), X(s * .034), Y(.069)); q.stroke(); } q.fillStyle = '#c05a58'; q.beginPath(); q.ellipse(X(0), Y(.032), 13, 5, 0, 0, 7); q.fill(); q.strokeStyle = '#7a2a2c'; q.lineWidth = 2; q.beginPath(); q.moveTo(X(-.007), Y(.0325)); q.quadraticCurveTo(X(0), Y(.031), X(.007), Y(.0325)); q.stroke();
  const t = tex(c); h.add(new T.Mesh(geo, r.mat({ map: t, vertexColors: true, roughness: .5 }, .7))); const hc = field(hp), hf = (x, y, z) => Math.max(hc(x, y, z) - .003, z * .8 - .012 - Math.max(0, (y - .098) * 2), .035 - y), hm = mesh(hf, [-.07, .02, -.08], [.07, .14, .08], .0045), hn = shade(hc, hm.pos, .004).n, hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hm.pos, 3)); hg.setAttribute('normal', new T.BufferAttribute(hn, 3)); hg.setIndex(hm.idx); h.add(new T.Mesh(hg, r.mat({ color: '#15100f', roughness: .6 }, .35)));
  g.traverse(o => o.castShadow = o.receiveShadow = true); return g;
}
// เครื่องในกระสือ
function entrails(r) {
  const g = new T.Group(), gut = r.mat({ color: '#a33247', roughness: .22, emissive: '#3c0712', emissiveIntensity: .8 }, 1), cord = r.mat({ color: '#8f7a3e', roughness: .35, emissive: '#3d6a10', emissiveIntensity: .7 }, 1);
  const tube = (p, R, m, n = 60) => { const q = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a => V(...a))), n, R, 9), m); q.castShadow = true; return q; };
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28; g.add(tube([[Math.cos(a) * .018, 0, Math.sin(a) * .018 - .016], [Math.cos(a) * .012, -.06, Math.sin(a) * .012 - .012], [Math.cos(a + .6) * .02, -.13, Math.sin(a + .6) * .02], [Math.cos(a) * .018, -.19, Math.sin(a) * .02]], .006 + (i % 2) * .003, cord, 18)); }
  const hm = r.heartMat = r.mat({ color: '#e2451a', vertexColors: true, roughness: .25, emissive: '#ff5a10', emissiveIntensity: 1.6 }, 1.5), heart = r.heart = sdfMesh([ell('head', [-.018, .012, 0], [.032, .034, .028]), ell('head', [.02, .008, .004], [.03, .034, .028]), cap('head', [0, 0, .004], [.014, -.045, .01], .03, .01, { k: .03 }), cap('head', [-.012, .035, 0], [-.03, .07, -.004], .011, .009, { k: .012 }), cap('head', [.01, .035, 0], [.014, .075, 0], .012, .01, { k: .012 }), cap('head', [.03, .03, 0], [.05, .052, 0], .008, .006, { k: .01 })], [-.06, -.065, -.04], [.07, .095, .045], .005, hm, .012); heart.position.y = -.21; heart.scale.setScalar(1.25); g.add(heart);
  const light = r.heartLight = new T.PointLight('#7dff3a', 0, 3.5, 1.6); light.position.y = -.24; g.add(light); const fl = new T.PointLight('#cfffb0', .5, 1.6, 1.5); fl.position.set(0, .12, .42); g.add(fl);
  const sw = r.gut = new T.Group(); sw.position.y = -.27; g.add(sw); const pts = []; for (let i = 0; i <= 46; i++) { const t = i / 46, y = -.02 - t * .17, w = .062 * Math.sin(Math.PI * Math.min(1, t * 1.05 + .08)) + .012, s = Math.sin(i * 1.32); pts.push([s * w, y + Math.cos(i * 2.1) * .012, Math.cos(i * 1.32 * .5) * .042]); } sw.add(tube(pts, .0165, gut, 260)); const p2 = pts.map(([x, y, z], i) => [x * .7 + Math.sin(i) * .01, y * .9 - .012, -z * .9]); sw.add(tube(p2, .0155, gut, 220));
  // ไส้ปลายห้อยแกว่ง
  r.tails = []; for (let k = 0; k < 2; k++) { const n = 14, geo = new T.TubeGeometry(new T.CatmullRomCurve3([V(), V(0, -.1, 0)]), n - 1, .012, 8), m = new T.Mesh(geo, gut); m.frustumCulled = false; r.world.add(m); r.tails.push({ m, n, p: Array.from({ length: n }, () => V()), q: Array.from({ length: n }, () => V()), l: k ? .022 : .032, k }); }
  g.visible = false; r.hg.add(g); return g;
}
function updTails(r, dt, reset) { const s = r.root.scale.x; for (const t of r.tails) { t.m.visible = !!r.detached; if (!r.detached) continue; const a = r.gut.localToWorld(V(t.k ? -.02 : .015, -.17, 0)); if (reset || t.p[0].distanceTo(a) > 1.2) t.p.forEach((p, i) => { p.copy(a); p.y -= i * t.l * s; t.q[i].copy(p); });
    t.p[0].copy(a); for (let i = 1; i < t.n; i++) { const p = t.p[i], q = t.q[i], x = p.x, y = p.y, z = p.z; p.x += (x - q.x) * .95; p.y += (y - q.y) * .95 - 6 * dt * dt; p.z += (z - q.z) * .95 + Math.sin(performance.now() * .004 + i * .6 + t.k * 2) * dt * dt * 3; q.set(x, y, z); } for (let n = 0; n < 4; n++) for (let i = 1; i < t.n; i++) { const d = t.p[i].clone().sub(t.p[i - 1]), l = d.length() || 1e-5; t.p[i].addScaledVector(d, -(l - t.l * s) / l); if (t.p[i].y < .02) t.p[i].y = .02; }
    skinTube(t.m.geometry, t.p, i => .0135 * s * (1 - (i / t.n) ** 3 * .8), 8); } }
const tg = V(), nn = V(), bb = V(), up = V(0, 0, 1);
export function skinTube(g, p, R, seg) { const P = g.attributes.position, N = g.attributes.normal, n = p.length; for (let i = 0; i < n; i++) { tg.copy(p[Math.min(n - 1, i + 1)]).sub(p[Math.max(0, i - 1)]).normalize(); nn.crossVectors(tg, up).normalize(); bb.crossVectors(nn, tg); const r = R(i); for (let j = 0; j <= seg; j++) { const a = j / seg * 6.28319, c = Math.cos(a), s = Math.sin(a), k = i * (seg + 1) + j, x = nn.x * c + bb.x * s, y = nn.y * c + bb.y * s, z = nn.z * c + bb.z * s; P.setXYZ(k, p[i].x + x * r, p[i].y + y * r, p[i].z + z * r); N.setXYZ(k, x, y, z); } } P.needsUpdate = N.needsUpdate = true; }
function bananaLeaf(len, w) { const g = new T.PlaneGeometry(w, len, 8, 14); g.translate(0, len / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / len, k = Math.sin(Math.PI * Math.min(1, y * .93 + .05)) ** .6; p.setX(i, x * k); p.setZ(i, -Math.abs(x) * .35 * k - y * y * len * .45); } g.computeVertexNormals(); return g; }
let leafT; export function leafTex() { if (leafT) return leafT; const [c, g] = cv(256, 512), r = rng(2); g.fillStyle = '#2f6b2a'; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(${120 + r() * 60 | 0},${170 + r() * 40 | 0},80,.35)`; g.lineWidth = 1 + r() * 2; const y = i * 6; g.beginPath(); g.moveTo(128, y); g.lineTo(0, y - 50); g.moveTo(128, y); g.lineTo(256, y - 50); g.stroke(); } g.fillStyle = '#a5bf62'; g.fillRect(122, 0, 12, 512); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 9; i++) { const y = 60 + r() * 420, s = i & 1, l = 50 + r() * 50; g.beginPath(); g.moveTo(s ? 256 : 0, y - 10); g.lineTo(s ? 256 - l : l, y + 22); g.lineTo(s ? 256 : 0, y + 2 + r() * 8); g.fill(); } return leafT = tex(c); }
export { bananaLeaf };

const SPEC = {
  nak: {
    skin: '#f0c4ab', rough: .44, scale: 1.08, dim: { bust: .95, waist: .96 }, style: 'one', head: { jaw: .86, nose: .7, wide: 1.06, chin: -.004, eye: 1.25 }, eye: ['#1d0f0c', '#6b3a26', '#1a0b08'],
    faceO: { eyeW: .0232, eyeH: .0155, eyeX: .0335, shadowA: .22, blushA: .34, lip: '#c05a58', brow0: .6, browT: 1.7, iris: .0135, mouthW: .0185, open: .016, sclera: '#f2ebe8', teeth: 0 }, rim: '#8fa4ff', handO: { curl: .5 },
    stance: { hL: [-.03, -.065, .25], eL: [.75, -.66, -.05], wL: [5, 70], holdL: 1, hR: [-.045, .0, .285], eR: [-.85, -.5, 0], wR: [48, -25], holdR: 1, sp: [1, 0, 0], ch: [2, 0, 0], hd: [3, 0, 0], fL: [.085, 0, .05], fR: [.09, 0, -.05], pR: 4 },
    extra: { guard: [[0, { hp: [0, -.09, -.05], hr: [0, -36, 0], sp: [14, -12, 0], ch: [16, -12, 0], hd: [24, 20, 0], fL: [.12, 0, .1], fR: [.13, 0, -.16] }]] },
    dress(r) {
      const c0 = r.P.chest.y, cream = weave('#eadfc6', { rep: [2, 2] }), wrap = weave('#b9812f', { vine: '#f3d489', rep: [2, 2] });
      r.shell(.008, (x, y, z) => Math.max(y - (c0 + .1 + Math.max(0, x + .03) * .62), r.P.hips.y + .03 - y, Math.abs(x) - .175), [-.19, r.P.hips.y, -.14], [.19, c0 + .24, .17], wrap);
      r.sims.push(new Skirt(r, { map: sinTex({ base: '#74201f', line: '#b0503c', gold: '#ecb64c' }), len: .9, flare: .03, fold: .045 }));
      const bt = tex((() => { const [c, g] = cv(128); g.fillStyle = '#9a6a24'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#e8c068'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(i * 16 + 8, j * 16 + 8, 4.5, 0, 7); g.fill(); } return c; })()); bt.repeat.set(4, 4);
      r.shell(.021, slab(r.P.hips.y + .055, r.P.hips.y + .095), [-.19, r.P.hips.y + .03, -.15], [.19, r.P.hips.y + .12, .16], bt, { metal: .75, rough: .38 }); buckle(r, .075, .128); earrings(r, 1.1);
      r.sims.push(new Drape(r, { map: cream, w: .26, len: 1.02, rows: 17, gather: 1, pins: [['chest', .075, .235, .035], ['chest', .1, .238, .01], ['chest', .125, .235, -.015], ['chest', .14, .228, -.04], ['chest', .145, .215, -.06], ['chest', .135, .2, -.08]] }));
      const b = r.baby = baby(r); b.position.set(.01, .035, .165); b.rotation.set(.12, -.1, .32); b.scale.setScalar(.93); r.B.chest.add(b);
      r.hairCap(scalp(.15), '#0d0a10', .0055); r.sims.push(new Hair(r, longHair({ vol: .003, n: 104, len: .9, w: .062, frame: 1.3, wisp: 5 }), { color: '#33243a', wave: .012 }));
    }
  },
  krasue: {
    skin: '#dcae8e', rough: .5, scale: 1.05, dim: { headS: 1.62, bust: .6, waist: .88, armR: .82, legR: .85, rib: .92, neckR: .9 }, style: 'two', head: { jaw: 1, nose: 1.15, cheek: .7, wide: .99, chin: .003, brow: 1.2, eye: 1.05 }, eye: ['#1a100c', '#5d4030', '#1a0e0a'], handO: { nail: .012, curl: .5 },
    wild: { eye: ['#3c5a00', '#e6ff3a', '#5c8a00'], faceO: { shadowA: .75, shadow: 'rgba(110,16,24,1)', sclera: '#f4ffb0', lash: '#2a0508', brow0: .9, fang: 1, teeth: 1, iris: .0085, pupil: '#1a2600', lip: '#8a2a2c', open: .026, mouthW: .0235 } },
    faceO: { wrinkle: .9, rough: 1.2, eyeW: .019, eyeH: .0102, eyeX: .0325, iris: .009, blushA: .25, shadowA: .3, shadow: 'rgba(110,40,40,1)', lip: '#a45650', browC: '#77707a', browT: 1.5, browA: .85, toothC: '#f1e6bd', open: .016, mouthW: .019, sclera: '#efe6da' }, rim: '#8fb0a0',
    stance: { sp: [10, 0, 0], ch: [8, 0, 0], hd: [-8, 0, 0], hL: [.13, -.1, .36], hR: [-.16, -.06, .33], eL: [.7, -.6, -.2], eR: [-.7, -.6, -.2], wL: [10, -50], wR: [10, -50], holdL: 1, holdR: 1, fL: [.1, 0, .12], fR: [.11, 0, -.12], hp: [0, -.05, 0], pR: 10 },
    dress(r) {
      const c0 = r.P.chest.y, mauve = weave('#8a4f78', { rep: [2, 2], stain: 'rgba(40,16,34,.3)' });
      r.shell(.011, (x, y, z) => Math.max(y - (c0 + .085 - Math.abs(x) * .05), r.P.hips.y + .0 - y, Math.abs(x) - .165), [-.18, r.P.hips.y - .03, -.14], [.18, c0 + .13, .16], mauve);
      const w = sinTex({ base: '#54304e', line: '#85547a', gold: '#b98f4c', front: false }); r.sims.push(new Skirt(r, { map: w, len: .93, flare: .05, fold: .07 }));
      r.hairCap(scalp(.172), '#4d4a54', .006); const bun = r.bun = new T.Group(), hm = r.mat({ map: hairTex(), color: '#8d8a96', roughness: .5 }, 1.3); for (let i = 0; i < 9; i++) { const t = new T.Mesh(new T.TorusGeometry(.021 + (i % 3) * .004, .013, 8, 22), hm); t.rotation.set(i * .7, i * 1.1, i); bun.add(t); } bun.position.set(0, .16, -.115); r.hg.add(bun);
      const h = r.wild = new Hair(r, longHair({ n: 120, len: .72, w: .05, curl: 1.5, frame: .7, wisp: 14, seed: 5 }), { color: '#9a94a8', wave: .02, lift: 3.2, grav: 5, rough: .5 }); r.sims.push(h); h.mesh.visible = false;
      r.short = new Hair(r, longHair({ n: 46, len: .1, w: .03, curl: 2, frame: .8, wisp: 10, seed: 9 }), { color: '#6b6873', nodes: 4, rough: .5 }); r.sims.push(r.short);
      const st = new T.Mesh(new T.CircleGeometry(.036, 20).rotateX(-Math.PI / 2), r.mat({ color: '#5a0d14', emissive: '#4cff20', emissiveIntensity: .5, roughness: .3 })); st.position.set(0, .05, -.002); st.visible = false; r.B.head.add(st); r.stump = st;
      r.ent = entrails(r); r.ent.position.y = -.03; r.ent.scale.setScalar(.68);
    }
  },
  tani: {
    skin: '#eab48c', rough: .44, scale: 1.05, dim: { headS: 1.7, bust: .92, waist: .93 }, style: 'two', head: { jaw: .9, nose: .68, wide: 1.09, chin: -.005, eye: 1.28 }, eye: ['#1c0e06', '#7a4420', '#241006'],
    faceO: { eyeW: .0236, eyeH: .0158, eyeX: .0338, iris: .0138, shadowA: .1, shadow: 'rgba(90,40,20,1)', blush: 'rgba(235,110,80,1)', blushA: .36, lip: '#c8605a', brow0: .55, browT: 1.8, browC: '#1a0f0c', mouthW: .0195, open: .018, sclera: '#f6f0ea' }, rim: '#8dffa0',
    stance: { hL: [.2, -.12, .3], hR: [-.22, -.24, .2], eL: [.8, -.5, -.2], eR: [-.8, -.3, -.4], wL: [-30, -40], wR: [-35, 10], holdL: 1, fL: [.07, 0, .09], fR: [.09, 0, -.08], pR: 10, ch: [-2, 0, 0], hd: [2, 0, 0] },
    dress(r) {
      const c0 = r.P.chest.y, gr = weave('#5f9a35', { vine: '#9ccc58', rep: [2, 2] }), lt = weave('#a9d860', { rep: [2, 2] }), G = gold(r);
      r.shell(.008, (x, y, z) => Math.max(y - (c0 + .1 + Math.max(0, x + .03) * .62), r.P.hips.y + .03 - y, Math.abs(x) - .175), [-.19, r.P.hips.y, -.14], [.19, c0 + .24, .17], gr);
      r.sims.push(new Skirt(r, { map: sinTex({ base: '#2f6b24', line: '#6ca03e', gold: '#f0c04e' }), len: .88, flare: .05, fold: .06 })); r.shell(.02, slab(r.P.hips.y + .055, r.P.hips.y + .09), [-.19, r.P.hips.y + .03, -.15], [.19, r.P.hips.y + .12, .16], weave('#b87828', { rep: [4, 4] }), { metal: .6, rough: .4 }); buckle(r, .073, .126); earrings(r, 1.5);
      r.sims.push(new Drape(r, { map: lt, w: .24, len: .95, rows: 16, gather: 1, pins: [['chest', .09, .237, .03], ['chest', .11, .238, 0], ['chest', .13, .232, -.03], ['chest', .14, .22, -.055], ['chest', .135, .205, -.075]] }));
      r.hairCap(scalp(.152), '#120b0c', .0055); r.sims.push(new Hair(r, longHair({ vol: .0065, n: 110, len: .78, w: .066, frame: 1.3, wisp: 5, seed: 31, curl: 1 }), { color: '#33201f', wave: .026 }));
      for (const [bn, o, k] of [['arm', 'fore', .45], ['fore', 'hand', .88]]) for (const q of ['L', 'R']) for (const e of [0, 1]) { const d = r.P[o + q].clone().sub(r.P[bn + q]), t = new T.Mesh(new T.TorusGeometry(bn === 'arm' ? .042 : .027, .0055, 8, 26), G); t.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().normalize()); t.position.copy(d.multiplyScalar(k + e * .05)); r.B[bn + q].add(t); }
      // ดอกลีลาวดีทัดหู
      const fl = new T.Group(), [pc, pg] = cv(128), gd = pg.createLinearGradient(0, 128, 0, 0); gd.addColorStop(0, '#ffc21e'); gd.addColorStop(.35, '#fff3b8'); gd.addColorStop(.6, '#fffdf4'); pg.fillStyle = gd; pg.fillRect(0, 0, 128, 128); const pm = r.mat({ map: tex(pc), side: T.DoubleSide, roughness: .5, emissive: '#55502f' }, .4); for (let i = 0; i < 5; i++) { const q = new T.PlaneGeometry(.034, .044, 6, 8).translate(0, .022, 0), a = q.attributes.position; for (let j = 0; j < a.count; j++) { const y = a.getY(j) / .044, x = a.getX(j); a.setX(j, x * Math.sin(Math.PI * Math.min(1, y * .86 + .1)) ** .55); a.setZ(j, .012 * y * y + Math.abs(x) * .3 + x * .25); } q.computeVertexNormals(); const m = new T.Mesh(q, pm); m.rotation.set(0, 0, i * 1.2566, 'ZXY'); m.castShadow = true; fl.add(m); } fl.position.set(-.1, .14, .058); fl.rotation.set(-.15, -1.0, 0); fl.scale.setScalar(1.15); r.hg.add(fl);
    }
  },
  pop: {
    skin: '#b89a80', rough: .55, dim: { headS: 1.62, bust: .5, waist: .9, armR: .84, legR: .84, rib: .95, hand: 1.45, neckR: .88 }, style: 'two', scale: 1.04, head: { eye: 1.1, jaw: 1.06, nose: 1.15, cheek: .9, chin: .006, chinZ: .004, brow: 1.3 }, eye: ['#3a0000', '#e0a010', '#500'], handO: { nail: .035, curl: .55 },
    faceO: { wrinkle: 1.2, rough: 2, shadow: 'rgba(25,8,14,1)', shadowA: .95, blushA: 0, eyeW: .0205, eyeH: .0118, browT: 1.6, brow0: .7, lip: '#5a161a', browC: '#6b6268', browA: .8, fang: 1, teeth: 1, toothC: '#a89a6a', blood: 1, veins: '#3a2030', open: .024, mouthW: .0235, sclera: '#f4dd7a', iris: .0078, slit: .25 }, rim: '#ff9a7a',
    stance: { hp: [0, -.13, -.03], hr: [12, 0, 0], sp: [26, 0, 0], ch: [20, 0, 0], hd: [-42, 0, 0], hL: [.17, .0, .36], hR: [-.2, .04, .32], eL: [.9, -.2, -.3], eR: [-.9, -.2, -.3], wL: [30, -50], wR: [30, -50], holdL: 1, holdR: 1, fL: [.13, 0, .17], fR: [.14, 0, -.16], pR: 14 },
    dress(r) {
      const c0 = r.P.chest.y, bl = weave('#1c2436', { rep: [2, 2], stain: 'rgba(70,4,8,.55)' }), aL = Math.abs(r.P.foreL.x);
      r.shell(.011, (x, y, z) => Math.max(y - (c0 + .225 - Math.max(0, z) * .55), r.P.hips.y - .03 - y, Math.abs(x) - aL - .01), [-aL - .05, r.P.hips.y - .05, -.16], [aL + .05, c0 + .26, .17], bl);
      r.sims.push(new Skirt(r, { map: sinTex({ base: '#2a1214', line: '#4d2826', gold: '#6a4a22', front: false }), len: .78, flare: .07, fold: .08, rag: .035 })); r.hairCap(scalp(.172), '#55505a', .006); r.sims.push(new Hair(r, longHair({ n: 84, len: .5, w: .046, curl: 2.4, frame: 1.0, wisp: 12, seed: 44 }), { color: '#85808c', wave: .02, rough: .55, nodes: 9 }));
    }
  },
  krahang: {
    skin: '#b87748', rough: .42, male: 1, dim: { shX: .2, armR: 1.42, legR: 1.18, rib: 1.28, shoulder: 1.5, waist: 1.14, hipW: 1.02, neckR: 1.45, hand: 1.42, foot: 1.25, ua: .28, fa: .25, headS: 1.5 }, style: 'two', scale: 1.14, head: { eye: 1.08, jaw: 1.2, nose: 1.05, wide: 1.05, chin: .005, brow: 1.4 }, eye: ['#1a0500', '#d0581a', '#2a0800'],
    faceO: { eyeW: .0195, eyeH: .0108, iris: .0092, brow0: .7, browT: 2, open: .018, blushA: .15, shadow: 'rgba(50,14,10,1)', shadowA: .6, lip: '#8f4c3c', browC: '#120a08', browA: 1, fang: 1, toothC: '#f2e8cc', mouthW: .023, tilt: .001, sclera: '#f0e6d8' }, rim: '#ffc27a',
    stance: { hp: [0, -.07, 0], hL: [.34, .0, .18], hR: [-.36, -.02, .14], eL: [.5, -.8, -.3], eR: [-.5, -.8, -.3], wL: [0, 20], wR: [0, 20], holdL: 1, holdR: 1, fL: [.15, 0, .16], fR: [.16, 0, -.14], pR: 6, sp: [6, 0, 0], ch: [4, 0, 0] },
    dress(r) {
      const ck = weave('#8a2018', { check: '#3a1030', line: '#e0c080', rep: [1.6, 1.6] }); const hy = r.P.hips.y;
      r.shell(.013, (x, y, z) => Math.max(y - (hy + .1), hy - .19 - y - Math.abs(x) * .15), [-.24, hy - .22, -.17], [.24, hy + .12, .18], ck, { h: .01 }); r.sims.push(new Drape(r, { map: ck, w: .13, len: .42, rows: 9, pins: [['hips', -.055, .09, .135], ['hips', -.018, .09, .142], ['hips', .018, .09, .142], ['hips', .055, .09, .135]], uv: [.3, .9] }));
      const [c, g] = cv(512); g.fillStyle = '#9a7238'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 32; i++) for (let j = 0; j < 32; j++) { g.fillStyle = (i + j) & 1 ? '#c39a58' : '#7d5826'; g.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); g.fillStyle = 'rgba(0,0,0,.3)'; (i + j) & 1 ? g.fillRect(i * 16, j * 16 + 7, 16, 1.5) : g.fillRect(i * 16 + 7, j * 16, 1.5, 16); }
      const tr = tex(c), tm = r.mat({ map: tr, roughness: .8, side: T.DoubleSide }, .8), rm = r.mat({ color: '#6b4518', roughness: .7 }, .8); r.trays = []; for (const [s, m] of [['L', 1], ['R', -1]]) { const t = new T.Group(), R = .36, pts = [[0, 0], [R * .7, .008], [R * .93, .028], [R, .06]].map(p => new T.Vector2(...p)), b = new T.Mesh(new T.LatheGeometry(pts, 44), tm), uv = b.geometry.attributes.uv, p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / R * .5 + .5, p.getZ(i) / R * .5 + .5); const e = new T.Mesh(new T.TorusGeometry(R, .013, 8, 48).rotateX(Math.PI / 2), rm); e.position.y = .06; t.add(b, e); const d = r.P['hand' + s].clone().sub(r.P['fore' + s]); t.position.copy(d.multiplyScalar(.55)).add(V(0, 0, -.07)); t.rotation.set(-Math.PI / 2, 0, 0); t.traverse(o => o.castShadow = o.receiveShadow = true); r.B['fore' + s].add(t); r.trays.push(t); }
      const wood = r.mat({ color: '#6e4420', roughness: .65 }, .8), pe = r.pestle = new T.Mesh(new T.LatheGeometry([[0, -.62], [.05, -.61], [.058, -.5], [.05, -.3], [.026, -.12], [.024, .12], [.05, .3], [.058, .5], [.05, .61], [0, .62]].map(p => new T.Vector2(...p)), 18), wood); pe.position.set(0, -.11, -.28); pe.rotation.set(Math.PI / 2 + .22, 0, 0); pe.castShadow = true; r.B.hips.add(pe);
      r.hairCap((x, y, z) => Math.max(z * .9 - .022 - Math.max(0, (y - .166) * 2.6), .085 - y - Math.max(0, -z) * .35), '#120c0a', .008); const am = gold(r); for (const s of ['L', 'R']) { const t = new T.Mesh(new T.TorusGeometry(.058, .008, 8, 26), rm), d = r.P['fore' + s].clone().sub(r.P['arm' + s]); t.quaternion.setFromUnitVectors(V(0, 0, 1), d.clone().normalize()); t.position.copy(d.multiplyScalar(.42)); r.B['arm' + s].add(t); }
      for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, b = new T.Mesh(new T.SphereGeometry(.0115, 10, 8), rm); b.position.set(Math.sin(a) * .092, .2 - Math.cos(a) * .06 - .02, Math.cos(a) * .075 + .035); r.B.chest.add(b); }
    }
  },
  pret: {
    skin: '#75665a', rough: .62, res: .013, dim: { hipY: 1.33, hipX: .078, spine: .16, chest: .24, neck: .25, head: .16, shX: .165, shY: .2, ua: .47, fa: .47, th: .62, sh: .605, legR: .74, armR: .74, rib: .96, waist: .66, hipW: .78, shoulder: .8, neckR: .72, hand: 2.2, foot: 1.6, headS: 1.62, bones: 1 }, style: 'two', scale: 1.12, head: { jaw: .8, nose: 1, cheek: 1.5, wide: .96, chin: -.002, eye: 1.15, brow: 1.5, earPt: 1 }, eye: ['#fff', '#ffdf7a', '#e07010'], handO: { nail: .012, curl: .38, thick: .85 },
    faceO: { wrinkle: .9, rough: 2, eyeH: .0145, eyeW: .0205, shadow: 'rgba(8,4,4,1)', shadowA: 1, blushA: 0, lip: '#2c1a18', mouthW: .0055, open: .003, browA: 0, sclera: '#1a0c06', iris: .0074, pupil: '#fff6d0', lash: '#050303' }, rim: '#b9a07a',
    stance: { hp: [0, -.07, 0], hr: [4, 0, 0], sp: [16, 0, 0], ch: [16, 0, 0], hd: [-20, 0, 0], hL: [.24, -.2, .24], hR: [-.25, -.26, .16], eL: [.6, -.2, -.8], eR: [-.6, -.2, -.8], wL: [10, 0], wR: [10, 0], fL: [.11, 0, .15], fR: [.12, 0, -.13], pR: 8 },
    dress(r) {
      const rag = weave('#2a221c', { rep: [2, 2], stain: 'rgba(0,0,0,.7)' }); r.sims.push(new Skirt(r, { map: rag, len: .46, flare: .03, fold: .14, rag: .07, top: .07 })); r.hairCap(scalp(.172), '#15110f', .004); r.sims.push(new Hair(r, longHair({ n: 46, len: .55, w: .03, curl: 1.4, frame: .9, wisp: 7, seed: 77 }), { color: '#2a2422', nodes: 8 }));
      const eg = new T.PointLight('#ffb040', .25, 1.2); eg.position.set(0, .09, .14); r.hg.add(eg);
    }
  }
};
const EX = {};
export class Ghost {
  constructor(id) {
    const s = this.spec = SPEC[id]; this.id = id; const r = this.rig = new Rig(s); s.dress(r); this.anim = new Anim(s.stance, s.style, { ...s.extra, ...EX }); this.obj = new T.Group(); this.obj.add(r.root, r.world); this.yaw = 1; this.acc = 0; this.hv = V(); this.hp = V(); this.hq = new T.Quaternion(); this.headT = null; this.k = 0; this.rim = new T.Color(s.rim); this.blink = 2;
  }
  place(x, y, face, dt, z = 0) { const r = this.rig.root, tg = face > 0 ? 1.2 : -1.2; this.yaw = dt ? this.yaw + (tg - this.yaw) * (1 - Math.exp(-14 * dt)) : tg; r.position.set(x, y, z); r.rotation.y = this.yawO ?? this.yaw; }
  // ถอดหัว/ต่อหัว (กระสือ)
  detach(on) {
    const r = this.rig; if (!r.ent || !!r.detached === on) return; r.detached = on; r.ent.visible = on; r.stump.visible = on; r.bun.visible = !on; r.wild.mesh.visible = on; r.short.mesh.visible = !on; const h = r.hg; r.root.updateMatrixWorld(true);
    if (on) { h.getWorldPosition(this.hp); h.getWorldQuaternion(this.hq); const s = h.getWorldScale(V()).x; r.world.add(h); h.position.copy(this.hp); h.quaternion.copy(this.hq); h.scale.setScalar(s * 1.28); h.updateMatrixWorld(true); r.wild.reset(); updTails(r, .016, 1); }
    else { r.B.head.add(h); h.position.set(0, 0, 0); h.quaternion.identity(); h.scale.setScalar(r.d.headS); h.updateMatrixWorld(true); r.short.reset(); this.headT = null; }
  }
  neck(o = V()) { return this.rig.wpos('head', o); }
  update(dt, tm, mv = 0) {
    const r = this.rig; r.solve(this.anim.update(dt, mv / (r.root.scale.x * r.d.hipY / .93), tm)); r.root.updateMatrixWorld(true);
    if (r.detached) {
      const h = r.hg, t = this.headT || { p: this.neck(), yaw: this.yaw, pitch: 0 }, o = V().copy(this.hp); this.hp.lerp(t.p, 1 - Math.exp(-(t.k || 14) * dt)); h.position.copy(this.hp); h.rotation.set(t.pitch || 0, t.yaw, t.roll || 0, 'YXZ'); this.hv.copy(this.hp).sub(o).divideScalar(Math.max(dt, .004)); r.gut.rotation.z = T.MathUtils.lerp(r.gut.rotation.z, 0, .1); h.updateMatrixWorld(true);
      const lv = V(-this.hv.x, 0, -this.hv.z).applyQuaternion(h.quaternion.clone().invert()); r.ent.rotation.x = T.MathUtils.lerp(r.ent.rotation.x, T.MathUtils.clamp(lv.z * .14, -1.1, 1.25) * -1 + Math.sin(tm * 3) * .08, .15); r.ent.rotation.z = Math.sin(tm * 2.3) * .08;
      const bt = Math.pow(Math.max(0, Math.sin(tm * 7)), 6) + .6 * Math.pow(Math.max(0, Math.sin(tm * 7 - .9)), 8); r.heart.scale.setScalar(1.25 * (1 + bt * .1)); r.heartMat.emissiveIntensity = (this.heartOn ? 4 : 1.5) + bt * 1.6; r.heartLight.intensity = (this.heartOn ? 3 : .55) + bt * .8;
    } else if (r.heartLight) r.heartLight.intensity = 0;
    this.acc = Math.min(this.acc + dt, .05); const H = 1 / 60; while (this.acc >= H * .99) { for (const s of r.sims) if (s.mesh.visible) s.step(H); if (r.tails) updTails(r, H); this.acc -= H; }
    for (const s of r.sims) if (s.mesh.visible) s.draw(dt);
        this.blink -= dt; if (this.blink < 0) this.blink = 2 + Math.random() * 4; r.setFace(this.faceN === 'normal' && this.blink < .11 ? 'shut' : this.faceN || 'normal');
    r.u.flash.value.w = Math.max(0, r.u.flash.value.w - dt * 6);
  }
  settle() { const r = this.rig; for (let i = 0; i < 20; i++) r.solve(this.anim.update(.1, 0, 0)); r.root.updateMatrixWorld(true); for (const s of r.sims) s.reset(); }
  flash(c, a = .8) { this.rig.u.flash.value.set(...c, a); }
}
export const handGeo = (() => { let c; return () => c ||= (() => { const hp = handPrims('head', V(0, 0, .0), V(0, 0, 1), V(0, -1, 0), V(1, 0, 0), 1, { curl: .42, nail: .012 }); hp.push(cap('head', [0, 0, -.05], [0, 0, .01], .0215, .02, { k: .02 })); return sdfMesh(hp, [-.07, -.08, -.08], [.08, .05, .2], .0052, undefined).geometry; })(); })();
