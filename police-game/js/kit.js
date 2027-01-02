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

/* ---------- noise ที่ต่อขอบได้ ---------- */
const N = 512;
function field(freq, oct, seed) {
  const out = new Float32Array(N * N), R = rng(seed);
  let amp = 1, tot = 0;
  for (let o = 0; o < oct; o++) {
    const p = freq << o, L = new Float32Array(p * p);
    for (let i = 0; i < L.length; i++) L[i] = R();
    for (let y = 0; y < N; y++) {
      const fy = y / N * p, y0 = fy | 0, y1 = (y0 + 1) % p; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < N; x++) {
        const fx = x / N * p, x0 = fx | 0, x1 = (x0 + 1) % p; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
        const a = L[y0 * p + x0], b = L[y0 * p + x1], c = L[y1 * p + x0], d = L[y1 * p + x1];
        out[y * N + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
    tot += amp; amp *= .5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= tot;
  return out;
}
let F1, F2, F3;
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let ANISO = 4;
function asTex(c, srgb = true, rep = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = ANISO; return t;
}
// fn(x,y,big,mid,fine) -> [r,g,b, height, rough]
function pbr(fn, strength = 2) {
  const c = cv(N), g = c.getContext('2d'), im = g.createImageData(N, N), H = new Float32Array(N * N);
  const cr = cv(N), gr = cr.getContext('2d'), ir = gr.createImageData(N, N);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const p = fn(x, y, F1[i], F2[i], F3[i]), k = i * 4;
    im.data[k] = p[0]; im.data[k + 1] = p[1]; im.data[k + 2] = p[2]; im.data[k + 3] = 255;
    H[i] = p[3]; ir.data[k] = ir.data[k + 2] = 0; ir.data[k + 1] = clamp(p[4], 0, 1) * 255; ir.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0); gr.putImageData(ir, 0, 0);
  const cn = cv(N), gn = cn.getContext('2d'), inn = gn.createImageData(N, N);
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) {
    const l = H[y * N + (x + N - 1) % N], r = H[y * N + (x + 1) % N], u = H[((y + N - 1) % N) * N + x], d = H[((y + 1) % N) * N + x];
    const nx = (l - r) * strength, ny = (d - u) * strength, q = 1 / Math.hypot(nx, ny, 1), k = i * 4;
    inn.data[k] = (nx * q * .5 + .5) * 255; inn.data[k + 1] = (ny * q * .5 + .5) * 255; inn.data[k + 2] = (q * .5 + .5) * 255; inn.data[k + 3] = 255;
  }
  gn.putImageData(inn, 0, 0);
  return { map: asTex(c), normalMap: asTex(cn, false), roughnessMap: asTex(cr, false) };
}

export const MAT = {};
export const TEX = {};
export const shared = { time: { value: 0 } };

// ใบไม้/ต้นข้าวไหวตามลม
export function windy(mat, amt, h0 = 0) {
  mat.onBeforeCompile = s => {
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

export function buildMaterials(aniso) {
  ANISO = aniso;
  F1 = field(3, 5, 11); F2 = field(12, 4, 22); F3 = field(64, 3, 33);
  const S = (k, t, o = {}) => MAT[k] = new THREE.MeshStandardMaterial({ vertexColors: true, ...t, ...o });
  const g3 = v => [v, v, v];

  S('asphalt', pbr((x, y, a, b, c) => { const crack = Math.abs(a - .5) < .004 ? .5 : 1; const v = (62 + (c - .5) * 70 + (a - .5) * 46) * crack; return [v, v * .99, v * 1.02, c * .9 * crack, .58 + (a - .45) * 1.5 + c * .2]; }, 2.4));
  S('dirt', pbr((x, y, a, b, c) => { const t = clamp((a - .35) * 2.2, 0, 1); const p = mix3([138, 92, 64], [188, 142, 104], t); const k = .78 + c * .45; return [p[0] * k, p[1] * k, p[2] * k, b * 1.4 + c * .6, .95]; }, 3));
  S('grass', pbr((x, y, a, b, c) => { const t = clamp((b - .3) * 2, 0, 1); let p = mix3([54, 78, 30], [112, 128, 52], t); if (a > .6) p = mix3(p, [142, 112, 66], clamp((a - .6) * 6, 0, .8)); const k = .6 + c * .85; return [p[0] * k, p[1] * k, p[2] * k, c * 1.6 + b, .97]; }, 2.5));
  S('mud', pbr((x, y, a, b, c) => { const p = mix3([62, 52, 36], [88, 78, 50], b); return [p[0], p[1], p[2], a * .4, .12 + clamp((b - .5) * 3, 0, .7)]; }, 1));
  S('sand', pbr((x, y, a, b, c) => { const r = Math.sin(y * .1 + b * 14) * .5 + .5, k = .88 + c * .2; return [226 * k, 200 * k, 154 * k, r * .7 + c * .5, .95]; }, 1.4));
  S('pave', pbr((x, y, a, b, c) => { const q = 64, gx = x % q, gy = (y + ((x / q | 0) % 2) * 32) % q, j = gx < 3 || gy < 3; const v = j ? 84 : 158 + (a - .5) * 70 + (c - .5) * 30 + (((x / q | 0) * 7 + (((y + ((x / q | 0) % 2) * 32) % N) / q | 0) * 13) % 5 - 2) * 7; return [v, v * .96, v * .9, j ? 0 : 1.2 + c * .2, .78]; }, 2));
  S('plaster', pbr((x, y, a, b, c) => { const st = clamp((a - .55) * 1.1, 0, .13); const v = 236 * (1 - st) + (c - .5) * 16; return [v, v * .985, v * .96, b * .6 + c * .3, .9]; }, 1));
  S('concrete', pbr((x, y, a, b, c) => { const v = 158 + (a - .5) * 90 + (c - .5) * 34; return [v, v * .985, v * .95, b * .7 + c * .7, .88]; }, 1.5));
  S('wood', pbr((x, y, a, b, c) => { const q = 64, n = x / q | 0, e = x % q < 3; const gr = F2[((y >> 3) % N) * N + (x * 4) % N]; const v = (e ? .35 : .74 + (n * 37 % 7) * .045) * (.75 + gr * .55); return [228 * v, 200 * v, 170 * v, e ? 0 : 1 + gr * .7, .82]; }, 2));
  S('zinc', pbr((x, y, a, b, c) => { const w = Math.sin(x / N * Math.PI * 2 * 16) * .5 + .5; const ru = clamp((a - .5) * 4 + (c - .5), 0, 1); const p = mix3(g3(176), [142, 78, 48], ru); const k = .72 + w * .36; return [p[0] * k, p[1] * k, p[2] * k, w * 4, .42 + ru * .5]; }, 1.1), { metalness: .35 });
  S('tile', pbr((x, y, a, b, c) => { const q = 32, row = y / q | 0, fx = ((x + (row % 2) * 16) % q) / q - .5, fy = (y % q) / q; const hh = 1 - fx * fx * 2.4 - fy * .5; const v = .6 + hh * .42 + (a - .5) * .35; return [235 * v, 232 * v, 225 * v, hh * 4, .45 + b * .3]; }, 1.4));
  S('shutter', pbr((x, y, a, b, c) => { const w = (y % 24) / 24, h = Math.sin(w * Math.PI); const st = clamp((a - .55) * 2, 0, .4); const v = (150 + h * 70) * (1 - st); return [v, v, v * 1.02, h * 3, .5 + st]; }, 1.2), { metalness: .3 });
  S('brick', pbr((x, y, a, b, c) => { const row = y / 32 | 0, gx = (x + (row % 2) * 32) % 64, j = gx < 3 || y % 32 < 3; const k = .75 + c * .4 + (a - .5) * .5; return j ? [150 * k, 142 * k, 130 * k, 0, .95] : [176 * k, 92 * k, 66 * k, 1.5 + c * .5, .88]; }, 1.6));
  S('cloth', pbr((x, y, a, b, c) => { const w = ((x >> 1) + (y >> 1)) % 2; const v = 218 + w * 20 + (b - .5) * 30; return [v, v, v, w * .6 + b, .95]; }, .8), { side: THREE.DoubleSide });
  { const k = cv(128), q = k.getContext('2d'), gr = q.createRadialGradient(64, 64, 20, 64, 64, 63); gr.addColorStop(0, '#fff'); gr.addColorStop(.65, '#bbb'); gr.addColorStop(1, '#000'); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); const al = asTex(k, false, false); MAT.patch = MAT.dirt.clone(); Object.assign(MAT.patch, { alphaMap: al, transparent: true, depthWrite: false }); MAT.patch.map = MAT.dirt.map.clone(); MAT.patch.map.repeat.set(3, 3); MAT.patch.normalMap = MAT.dirt.normalMap.clone(); MAT.patch.normalMap.repeat.set(3, 3); MAT.patch.roughnessMap = null; }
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
  const cluster = leafTex((q, w, R) => { for (let i = 0; i < 260; i++) { const a = R() * 6.28, d = Math.sqrt(R()) * w * .42; q.save(); q.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); q.rotate(R() * 6.28); const l = 60 + R() * 110; q.fillStyle = `rgb(${l * .72},${l},${l * .38})`; q.beginPath(); q.ellipse(0, 0, 13, 5.5, 0, 0, 6.28); q.fill(); q.restore(); } });
  const frond = leafTex((q, w, R) => { q.strokeStyle = '#8b9a4a'; q.lineWidth = 5; q.beginPath(); q.moveTo(w / 2, w); q.lineTo(w / 2, 6); q.stroke(); for (let i = 0; i < 46; i++) { const y = w - 14 - i * 5.1, L = w * .46 * Math.sin((i + 5) / 52 * Math.PI); for (const s of [-1, 1]) { const l = 80 + R() * 80; q.strokeStyle = `rgb(${l * .7},${l},${l * .36})`; q.lineWidth = 3.6; q.beginPath(); q.moveTo(w / 2, y); q.quadraticCurveTo(w / 2 + s * L * .6, y - 10, w / 2 + s * L, y + 20); q.stroke(); } } });
  const fan = leafTex((q, w, R) => { for (let i = 0; i < 34; i++) { const a = -Math.PI * 1.12 + i / 33 * Math.PI * 1.24, l = 66 + R() * 60; q.fillStyle = `rgb(${l * .72},${l},${l * .42})`; q.beginPath(); const c = Math.cos(a), s = Math.sin(a), cx = w / 2, cy = w * .6, L = w * .5; q.moveTo(cx, cy); q.lineTo(cx + c * L * .6 - s * 8, cy + s * L * .6 + c * 8); q.lineTo(cx + c * L, cy + s * L); q.lineTo(cx + c * L * .6 + s * 8, cy + s * L * .6 - c * 8); q.fill(); } });
  const lm = (t, a) => windy(new THREE.MeshStandardMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, roughness: .8 }), a, 1);
  MAT.leaf = lm(cluster, .012); MAT.frond = lm(frond, .016); MAT.fan = lm(fan, .008);

  const glowC = cv(128), gg = glowC.getContext('2d'), gr = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.18, 'rgba(255,255,255,.5)'); gr.addColorStop(.5, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  gg.fillStyle = gr; gg.fillRect(0, 0, 128, 128); TEX.glow = asTex(glowC, true, false);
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
  box(mat, color, x, y, z, w, h, d, o = {}) { return this.add(boxGeo(w, h, d, o.s), mat, color, x, y, z, o.ry || 0, o.rx || 0, o.rz || 0); }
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
  build(o = {}) {
    const G = new THREE.Group();
    for (const k in this.parts) {
      const P = this.parts[k], g = new THREE.BufferGeometry();
      const cat = (arrs, n) => { const f = new Float32Array(n); let i = 0; for (const a of arrs) { f.set(a, i); i += a.length; } return f; };
      g.setAttribute('position', new THREE.BufferAttribute(cat(P.p, P.count * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(cat(P.n, P.count * 3), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(cat(P.u, P.count * 2), 2)); g.setAttribute('color', new THREE.BufferAttribute(cat(P.c, P.count * 3), 3));
      const m = new THREE.Mesh(g, MAT[k]); m.name = k; m.castShadow = o.cast !== false && k !== 'glow' && !(o.noCast || []).includes(k); m.receiveShadow = k !== 'glow'; G.add(m);
    }
    this.parts = {}; return G;
  }
}
