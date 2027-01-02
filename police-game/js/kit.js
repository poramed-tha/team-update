// พื้นผิว (procedural PBR), วัสดุ และตัวรวมเรขาคณิต (Kit) ที่ทั้งเกมใช้ร่วมกัน
import * as THREE from 'three';

/* ---------- สุ่มแบบมี seed ---------- */
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.r = (a, b) => a + f() * (b - a);
  f.i = n => Math.floor(f() * n);
  f.pick = arr => arr[Math.floor(f() * arr.length)];
  return f;
}
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let ANISO = 4;
function asTex(c, srgb = true, rep = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ANISO; return t;
}
export const MAT = {};
export const TEX = {};
export const shared = { time: { value: 0 } };

// ใบไม้/ต้นข้าวไหวตามลม
export function windy(mat, amt, h0 = 0) {
  mat.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    s.uniforms.uT = shared.time;
    s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec3 iw = instanceMatrix[3].xyz;
    #else
      vec3 iw = vec3(0.);
    #endif
      float wv = max(0., position.y - ${h0.toFixed(2)});
      transformed.x += sin(uT*1.7 + iw.x*.16 + iw.z*.11 + position.y*.4)*wv*${amt.toFixed(3)};
      transformed.z += cos(uT*1.3 + iw.z*.19 + position.x*.5)*wv*${(amt * .6).toFixed(3)};`);
  };
  mat.customProgramCacheKey = () => 'w' + amt + '_' + h0;
  return mat;
}

const SIGNS_H = ['ร้านป้าสมใจ', 'ก๋วยเตี๋ยวเรือ', 'ข้าวมันไก่เฮียตง', 'ร้านทองเยาวลักษณ์', 'ซ่อมมอเตอร์ไซค์', 'เสริมสวยเจ๊นก', 'ขายยา', 'คาราโอเกะ', 'มินิมาร์ท 24 ชม.', 'กาแฟโบราณ', 'ส้มตำแซ่บนัว', 'หมูกระทะ 199', 'อาหารทะเลสด', 'นวดแผนไทย', 'โรงแรมแสนสุข', 'ร้านตัดผมชาย', 'มือถือมือสอง', 'โรงรับจำนำ', 'ผ้าไหมบ้านเรา', 'วัสดุก่อสร้าง', 'ซักอบรีด', 'ชาบูบุฟเฟต์', 'ลาบเป็ดอุดร', 'ร้านเกมออนไลน์'];
const SIGNS_V = ['โรงแรม', 'คลินิก', 'ร้านยา', 'หมูกระทะ', 'บาร์เบียร์', 'อาหาร', 'ทองคำ', 'นวดไทย'];
const SIGN_BG = ['#b3121d', '#0c5aa6', '#f4c20d', '#0e7a46', '#e8e3d4', '#d2447e', '#1d1d22', '#e96a12'];
export function signUV(i) { // แนวนอน
  const c = i % 3, r = Math.floor(i / 3) % 8; return [c * 512 / 2048, 1 - (r + 1) / 8, (c + 1) * 512 / 2048, 1 - r / 8];
}
export function signUVv(i) { const c = i % 4, r = (i >> 2) % 2; return [(1536 + c * 128) / 2048, 1 - (r + 1) / 2, (1536 + (c + 1) * 128) / 2048, 1 - r / 2]; }
export const SIGN_N = SIGNS_H.length;

const TXL = new THREE.TextureLoader(), jobs = [];
const photo = (f, srgb = true) => { let t; jobs.push(new Promise(r => { t = TXL.load('./tex/' + f, r, undefined, () => r()); })); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; return t; };
/* พื้นกว้าง: ผสมภาพเดิมอีกสเกลหนึ่งเพื่อลบลายซ้ำ */
const macro = (m, k = .13) => { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec4 tx=texture2D(map,vMapUv);vec3 av=texture2D(map,vMapUv,12.).rgb+.004,mc=texture2D(map,vMapUv.yx*${k}+.37).rgb/av,mm=texture2D(map,vMapUv*${(k * .27).toFixed(4)}+.11).rgb/av;tx.rgb*=mix(vec3(1.),clamp(vec3(dot(mc,vec3(.33))),.55,1.3),.45)*mix(vec3(1.),clamp(mm,.6,1.3),.5);diffuseColor*=tx;`); }; m.customProgramCacheKey = () => 'mac' + k; return m; };
export async function buildMaterials(aniso, q = 1) {
  ANISO = aniso;
  const S = (k, t, o = {}) => MAT[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...t, ...o });
  const P = (k, rough, o = {}, f = k) => { const nm = q ? { normalMap: photo(f + '_n.jpg', false) } : {}; S(k, { map: photo(f + '.jpg'), ...nm, roughness: rough }, o); if (q && o.ns) MAT[k].normalScale.setScalar(o.ns); delete MAT[k].ns; };
  P('asphalt', .86); P('dirt', .96); P('grass', .97); P('sand', .95); P('pave', .84); P('plaster', .9); P('concrete', .88); P('wood', .84); P('bark', .95); P('zinc', .55, { metalness: .3 }); P('tile', .7); P('shutter', .55, { metalness: .3 }); P('brick', .9);
  S('mud', { map: photo('mud.jpg'), roughness: .4 }); for (const k of ['asphalt', 'dirt', 'grass', 'sand', 'mud']) macro(MAT[k]);
  { const c = cv(64), g = c.getContext('2d'), im = g.createImageData(64, 64), R = rng(3); for (let i = 0; i < 4096; i++) { const v = 214 + ((i >> 1) + (i >> 7)) % 2 * 18 + R() * 18; im.data.set([v, v, v, 255], i * 4); } g.putImageData(im, 0, 0); S('cloth', { map: asTex(c), roughness: .95 }, { side: THREE.DoubleSide }); }
  { const k = cv(128), g = k.getContext('2d'), gr = g.createRadialGradient(64, 64, 20, 64, 64, 63); gr.addColorStop(0, '#fff'); gr.addColorStop(.65, '#bbb'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); MAT.patch = new THREE.MeshStandardMaterial({ vertexColors: true, map: photo('dirt.jpg'), alphaMap: asTex(k, false, false), transparent: true, depthWrite: false, roughness: .96 }); MAT.patch.map.repeat.set(5, 5); }
  S('paint', {}, { roughness: .28, metalness: .25 });
  S('chrome', {}, { roughness: .2, metalness: 1 });
  S('dark', {}, { roughness: .82 });
  S('glass', {}, { roughness: .06, metalness: .75 });
  S('gold', {}, { roughness: .28, metalness: .95 });
  S('leafsolid', {}, { roughness: .7, side: THREE.DoubleSide });
  S('water', {}, { roughness: .07, metalness: .3, normalMap: null });
  MAT.glow = new THREE.MeshBasicMaterial({ vertexColors: true });

  // ป้ายร้าน
  const c = cv(2048, 1024), x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle';
  SIGNS_H.forEach((s, i) => {
    const X = (i % 3) * 512, Y = Math.floor(i / 3) * 128, bg = SIGN_BG[(i * 5 + 2) % 8], li = bg === '#f4c20d' || bg === '#e8e3d4';
    x.fillStyle = bg; x.fillRect(X, Y, 512, 128); x.strokeStyle = li ? '#8c1a1a' : '#ffe9a8'; x.lineWidth = 6; x.strokeRect(X + 9, Y + 9, 494, 110);
    x.fillStyle = li ? '#9b0f18' : '#fff'; x.font = '700 62px Kanit,"Noto Sans Thai",sans-serif'; x.fillText(s, X + 256, Y + 70, 460);
  });
  SIGNS_V.forEach((s, i) => {
    const X = 1536 + (i % 4) * 128, Y = (i >> 2) * 512, bg = SIGN_BG[(i * 3) % 8], li = bg === '#f4c20d' || bg === '#e8e3d4';
    x.fillStyle = bg; x.fillRect(X, Y, 128, 512); x.save(); x.translate(X + 64, Y + 256); x.rotate(Math.PI / 2); x.fillStyle = li ? '#9b0f18' : '#fff'; x.font = '700 92px Kanit,"Noto Sans Thai",sans-serif'; x.fillText(s, 0, 8, 470); x.restore();
  });
  TEX.sign = asTex(c, true, false);
  MAT.sign = new THREE.MeshStandardMaterial({ map: TEX.sign, emissiveMap: TEX.sign, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 });

  // หน้าต่างตึกสูง
  const fc = cv(512), fx = fc.getContext('2d'), fe = cv(512), ex = fe.getContext('2d'), R = rng(5);
  fx.fillStyle = '#c9ccd0'; fx.fillRect(0, 0, 512, 512); ex.fillStyle = '#000'; ex.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) { const fl = R() < .5; for (let q = 0; q < 16; q++) { const X = q * 32, Y = r * 32; const v = 38 + R() * 30; fx.fillStyle = `rgb(${v},${v + 12},${v + 26})`; fx.fillRect(X + 3, Y + 7, 27, 21); if (R() < (fl ? .62 : .2)) { const w = R(); ex.fillStyle = w < .55 ? '#ffd596' : w < .85 ? '#dfeaff' : '#ffb45e'; ex.globalAlpha = .35 + R() * .65; ex.fillRect(X + 3, Y + 7, 27, 21); ex.globalAlpha = 1; } } }
  MAT.tower = new THREE.MeshStandardMaterial({ vertexColors: true, map: asTex(fc), emissiveMap: asTex(fe), emissive: 0xffffff, emissiveIntensity: 0, roughness: .35, metalness: .3 });

  // ใบไม้
  const leafTex = (draw, w = 256) => { const k = cv(w), q = k.getContext('2d'); draw(q, w, rng(w + 3)); const t = asTex(k, true, false); return t; };
  const cluster = photo('leaf.webp'); cluster.wrapS = cluster.wrapT = THREE.ClampToEdgeWrapping; const tuft = photo('tuft.webp'); tuft.wrapS = tuft.wrapT = THREE.ClampToEdgeWrapping;
  const frond = leafTex((q, w, R) => { q.strokeStyle = '#8b9a4a'; q.lineWidth = 5; q.beginPath(); q.moveTo(w / 2, w); q.lineTo(w / 2, 6); q.stroke(); for (let i = 0; i < 46; i++) { const y = w - 14 - i * 5.1, L = w * .46 * Math.sin((i + 5) / 52 * Math.PI); for (const s of [-1, 1]) { const l = 80 + R() * 80; q.strokeStyle = `rgb(${l * .7},${l},${l * .36})`; q.lineWidth = 3.6; q.beginPath(); q.moveTo(w / 2, y); q.quadraticCurveTo(w / 2 + s * L * .6, y - 10, w / 2 + s * L, y + 20); q.stroke(); } } });
  const fan = leafTex((q, w, R) => { for (let i = 0; i < 34; i++) { const a = -Math.PI * 1.12 + i / 33 * Math.PI * 1.24, l = 66 + R() * 60; q.fillStyle = `rgb(${l * .72},${l},${l * .42})`; q.beginPath(); const c = Math.cos(a), s = Math.sin(a), cx = w / 2, cy = w * .6, L = w * .5; q.moveTo(cx, cy); q.lineTo(cx + c * L * .6 - s * 8, cy + s * L * .6 + c * 8); q.lineTo(cx + c * L, cy + s * L); q.lineTo(cx + c * L * .6 + s * 8, cy + s * L * .6 - c * 8); q.fill(); } });
  const lm = (t, a) => windy(new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .8 }), a, 1);
  MAT.leaf = lm(cluster, .012); MAT.frond = lm(frond, .016); MAT.fan = lm(fan, .008); MAT.tuft = windy(new THREE.MeshStandardMaterial({ map: tuft, alphaTest: .42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .9 }), .09);
  TEX.sky = photo('sky_dusk.jpg'); TEX.sky.wrapT = THREE.ClampToEdgeWrapping;

  const glowC = cv(128), gg = glowC.getContext('2d'), gr = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,255,255,.5)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128); TEX.glow = asTex(glowC, true, false);
  await Promise.all(jobs);
}

/* ---------- Kit: รวมเรขาคณิตตามวัสดุให้เหลือ draw call น้อยที่สุด ---------- */
const _c = new THREE.Color(), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
export function boxGeo(w, h, d, s = 4) {
  const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, D = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; u.setXY(k, u.getX(k) * D[f][0] / s, u.getY(k) * D[f][1] / s); }
  return g;
}
export class Kit {
  constructor() { this.parts = {}; this.M = new THREE.Matrix4(); this.k = 0; }
  at(x, z, k, fn) { const M = this.M, K = this.k; this.M = M.clone().multiply(new THREE.Matrix4().makeRotationY(k * Math.PI / 2).setPosition(x, 0, z)); this.k = (K + k) % 4; fn(); this.M = M; this.k = K; }
  add(geo, mat, color, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, sc) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), sc ? _s.set(...sc) : _s.set(1, 1, 1)).premultiply(this.M);
    g.applyMatrix4(_m);
    const n = g.attributes.position.count, P = this.parts[mat] ||= { p: [], n: [], u: [], c: [], count: 0 };
    if (Array.isArray(color)) _c.setRGB(...color); else _c.set(color ?? '#fff');
    const col = new Float32Array(n * 3); for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    P.p.push(g.attributes.position.array); P.n.push(g.attributes.normal.array); P.u.push(g.attributes.uv ? g.attributes.uv.array : new Float32Array(n * 2)); P.c.push(col); P.count += n;
    return this;
  }
  box(mat, color, x, y, z, w, h, d, o = {}) { if (h > 1.2 && y - h / 2 < .12 && mat !== 'glow') { this.add(boxGeo(w, h, d, o.s), mat, color, x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); const P = this.parts[mat], c = P.c[P.c.length - 1], p = P.p[P.p.length - 1]; for (let i = 1; i < p.length; i += 3) if (p[i] < y) { c[i - 1] *= .66; c[i] *= .63; c[i + 1] *= .6; } return this; } return this.add(boxGeo(w, h, d, o.s), mat, color, x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); }
  cyl(mat, color, x, y, z, r0, r1, h, seg = 10, o = {}) { return this.add(new THREE.CylinderGeometry(r1, r0, h, seg), mat, color, x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); }
  sph(mat, color, x, y, z, rx, ry = rx, rz = rx, seg = 12) { return this.add(new THREE.SphereGeometry(1, seg, Math.ceil(seg * .7)), mat, color, x, y, z, 0, 0, 0, [rx, ry, rz]); }
  plane(mat, color, x, y, z, w, d, s = 4) { const g = new THREE.PlaneGeometry(w, d); const u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * w / s, u.getY(i) * d / s); g.rotateX(-Math.PI / 2); return this.add(g, mat, color, x, y, z); }
  quad(mat, color, x, y, z, w, h, uv, ry = 0) { const g = new THREE.PlaneGeometry(w, h); if (uv) { const [a, b, c, d] = uv, u = g.attributes.uv; u.setXY(0, a, d); u.setXY(1, c, d); u.setXY(2, a, b); u.setXY(3, c, b); } return this.add(g, mat, color, x, y, z, ry); }
  tube(mat, color, pts, r, seg = 8, rad = 4) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, rad), mat, color); }
  // รูปด้านข้าง [[z,y],...] ยืดตามแกน x
  prof(mat, color, pts, w, bev = .04, x = 0, y = 0, z = 0) {
    const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 4 });
    g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-Math.PI / 2); return this.add(g, mat, color, x, y, z);
  }
  build(o = {}) { // o.cell: แบ่งก้อนตามพื้นที่ ให้ตัดส่วนนอกจอทิ้งได้
    const G = new THREE.Group(), cell = o.cell;
    for (const k in this.parts) {
      const P = this.parts[k], B = new Map();
      P.p.forEach((a, i) => { let id = 0; if (cell) { let x = 0, z = 0, n = Math.min(a.length, 72); for (let j = 0; j < n; j += 3) { x += a[j]; z += a[j + 2]; } n /= 3; id = Math.floor(x / n / cell) * 1000 + Math.floor(z / n / cell); } let b = B.get(id); if (!b) B.set(id, b = []); b.push(i); });
      for (const ids of B.values()) {
        const g = new THREE.BufferGeometry(), cat = L => { let n = 0; for (const i of ids) n += L[i].length; const f = new Float32Array(n); n = 0; for (const i of ids) { f.set(L[i], n); n += L[i].length; } return f; };
        g.setAttribute('position', new THREE.BufferAttribute(cat(P.p), 3)); const N = cat(P.n), n8 = new Int8Array(N.length); for (let i = 0; i < N.length; i++) n8[i] = Math.round(N[i] * 127); g.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true));
        g.setAttribute('uv', new THREE.BufferAttribute(cat(P.u), 2)); g.setAttribute('color', new THREE.BufferAttribute(cat(P.c), 3)); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, MAT[k]); m.name = k; m.castShadow = o.cast !== false && k !== 'glow' && !(o.noCast || []).includes(k); m.receiveShadow = k !== 'glow'; if (cell) { m.matrixAutoUpdate = false; m.updateMatrix(); } G.add(m);
      }
    }
    this.parts = {}; return G;
  }
}
