// ตัวช่วยสร้างฉาก: รวม geometry ตามวัสดุ (ลด draw call), texture วาดด้วย canvas, atlas ป้าย
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE, mergeVertices };

let seed = 7;
export const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
export const pick = a => a[Math.floor(rnd() * a.length)];
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ---------- textures ---------- */
export function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; }
export function tex(c, srgb = true, rep = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; return t;
}
const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},${rnd(a)})`; const s = rnd(1, 3); g.fillRect(rnd(w), rnd(h), s, s); } };

/* ---------- materials ---------- */
export const M = {};
const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, ...o });
export const windowMats = [];

function tower({ frame, glass, bays = 6, floors = 6, gap = .1, band = .22, metal = .6, rough = .16, px = 384 }) {
  const lit = [];
  const c = cv(px, px, (g, w, h) => {
    g.fillStyle = frame; g.fillRect(0, 0, w, h);
    const bw = w / bays, fh = h / floors;
    for (let i = 0; i < bays; i++) for (let j = 0; j < floors; j++) {
      const x = i * bw + bw * gap / 2, y = j * fh + fh * band, ww = bw * (1 - gap), hh = fh * (1 - band);
      const gr = g.createLinearGradient(x, y, x, y + hh); gr.addColorStop(0, glass[0]); gr.addColorStop(1, glass[1]);
      g.fillStyle = gr; g.fillRect(x, y, ww, hh);
      g.fillStyle = `rgba(255,255,255,${rnd(.13)})`; g.fillRect(x, y, ww, hh);
      if (rnd() > .72) { g.fillStyle = 'rgba(240,235,220,.35)'; g.fillRect(x, y, ww, hh * rnd(.2, .6)); }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, y, ww, 2);
      if (rnd() > .45) lit.push([x, y, ww, hh]);
    }
  });
  const e = cv(px, px, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const [x, y, a, b] of lit) { g.fillStyle = pick(['#ffd9a0', '#ffe9c8', '#cfe4ff', '#ffc47a']); g.globalAlpha = rnd(.25, 1); g.fillRect(x, y, a, b); } });
  const m = std({ map: tex(c), emissiveMap: tex(e), emissive: 0xffffff, emissiveIntensity: 0, metalness: metal, roughness: rough, envMapIntensity: 1.1 });
  windowMats.push(m); return m;
}

export function buildMaterials() {
  M.flat = std({ roughness: .82 });
  M.smooth = std({ roughness: .38, metalness: .05 });
  M.paint = std({ roughness: .22, metalness: .1, envMapIntensity: 1.2 });
  M.metal = std({ roughness: .35, metalness: .9 });
  M.dark = std({ roughness: .08, metalness: .5, color: 0x26323e });
  M.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  // ทอง: ลายกระจังเล็กๆ ผ่าน bump
  const gb = tex(cv(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 32 + 16, y = j * 32 + 16; g.fillStyle = '#c8c8c8'; g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + 14, y, x, y + 14); g.quadraticCurveTo(x - 14, y, x, y - 14); g.fill(); g.fillStyle = '#505050'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }), false);
  M.gold = std({ color: 0xffb42e, metalness: .82, roughness: .3, emissive: 0x6b3a00, emissiveIntensity: .35, envMapIntensity: 1.35 });
  M.goldwork = std({ color: 0xffb42e, metalness: .78, roughness: .34, bumpMap: gb, bumpScale: 3, emissive: 0x6b3a00, emissiveIntensity: .35, envMapIntensity: 1.35 });
  // กระเบื้องหลังคาวัด
  const tile = (a, b) => tex(cv(256, 256, (g, w, h) => {
    g.fillStyle = b; g.fillRect(0, 0, w, h);
    for (let j = 8; j >= 0; j--) for (let i = -1; i < 9; i++) {
      const x = i * 32 + (j % 2 ? 16 : 0), y = j * 32; g.fillStyle = a; g.beginPath(); g.moveTo(x + 1, y - 8); g.lineTo(x + 31, y - 8); g.lineTo(x + 31, y + 18); g.lineTo(x + 16, y + 30); g.lineTo(x + 1, y + 18); g.fill();
      g.fillStyle = `rgba(255,220,170,${rnd(.16)})`; g.fill(); g.strokeStyle = 'rgba(40,0,0,.35)'; g.lineWidth = 2; g.stroke();
    }
  }));
  M.roofRed = std({ map: tile('#c8431c', '#7d1f0c'), roughness: .3, metalness: .05, side: 2 });
  M.roofGreen = std({ map: tile('#1f7a4a', '#0b3d24'), roughness: .3, metalness: .05, side: 2 });
  // ผนังโบสถ์ลายทองบนน้ำเงิน
  M.mosaic = std({ roughness: .3, metalness: .35, map: tex(cv(256, 256, (g, w, h) => {
    g.fillStyle = '#1d3f8f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 64; g.fillStyle = '#f2b53c'; g.beginPath(); g.moveTo(x, y - 27); g.quadraticCurveTo(x + 22, y, x, y + 27); g.quadraticCurveTo(x - 22, y, x, y - 27); g.fill(); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
  })) });
  M.pediment = std({ roughness: .32, metalness: .55, color: 0xffffff, map: tex(cv(512, 512, (g, w, h) => {
    g.fillStyle = '#123a86'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffc650'; g.lineWidth = 7; g.lineCap = 'round';
    for (let s of [-1, 1]) for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) { const x = 256 + s * (28 + i * 54), y = 500 - j * 66 - i * 9; g.beginPath(); g.arc(x, y, 17, 0, 4.6); g.stroke(); g.beginPath(); g.moveTo(x + 17 * s, y); g.quadraticCurveTo(x + 32 * s, y - 24, x + 6 * s, y - 46); g.stroke(); }
    g.fillStyle = '#ffd268'; g.beginPath(); g.moveTo(256, 130); g.quadraticCurveTo(340, 300, 256, 430); g.quadraticCurveTo(172, 300, 256, 130); g.fill(); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(256, 310, 30, 0, 7); g.fill();
  }), true, false) });
  // ตึก
  M.tBlue = tower({ frame: '#9fb3c4', glass: ['#3d78a8', '#6aa6cf'] });
  M.tTeal = tower({ frame: '#dfe7ea', glass: ['#2f6f86', '#6fb4c0'], bays: 5, gap: .16, band: .3 });
  M.tDeep = tower({ frame: '#42566b', glass: ['#1f4a75', '#3f7bb0'], bays: 8, gap: .06, band: .1 });
  M.tConc = tower({ frame: '#e9e2d6', glass: ['#52748c', '#88a9bb'], bays: 5, gap: .38, band: .42, metal: .1, rough: .6 });
  M.tCream = tower({ frame: '#f0d9b8', glass: ['#4d6a80', '#7f9db0'], bays: 4, gap: .5, band: .36, metal: .05, rough: .7 });
  // ตึกแถวเยาวราช 1 คูหา x 3 ชั้น
  const shop = k => {
    const wins = [];
    const c = cv(256, 512, (g, w, h) => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speck(g, w, h, 500, .05);
      for (let j = 0; j < 3; j++) {
        const y = j * 170; g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(0, y + 160, w, 5); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(0, y + 150, w, 9);
        for (let i = 0; i < (k ? 2 : 3); i++) {
          const n = k ? 2 : 3, ww = k ? 74 : 50, x = (i + .5) * w / n - ww / 2, yy = y + 34, hh = 104;
          g.fillStyle = '#f7efe0'; g.fillRect(x - 7, yy - 7, ww + 14, hh + 14);
          g.fillStyle = '#2f3f4b'; g.beginPath(); if (k === 2) { g.arc(x + ww / 2, yy + ww / 2, ww / 2, Math.PI, 0); g.rect(x, yy + ww / 2, ww, hh - ww / 2); } else g.rect(x, yy, ww, hh); g.fill();
          wins.push([x, yy + 20, ww, hh - 20]);
          const sh = ['#3b7a68', '#7a4630', '#33648a'][k];
          for (const s of [0, 1]) { const sx = s ? x + ww * .68 : x; g.fillStyle = sh; g.fillRect(sx, yy + (k === 2 ? 30 : 0), ww * .32, hh - (k === 2 ? 30 : 0)); g.fillStyle = 'rgba(0,0,0,.28)'; for (let q = yy + 34; q < yy + hh; q += 7) g.fillRect(sx + 2, q, ww * .32 - 4, 2); }
        }
        if (rnd() > .3) { const ax = rnd(10, 190); g.fillStyle = '#dcdcd6'; g.fillRect(ax, y + 122, 44, 28); g.fillStyle = '#8a8f90'; g.beginPath(); g.arc(ax + 15, y + 136, 10, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(70,50,30,.07)'; for (let q = 0; q < 8; q++) g.fillRect(rnd(w), y, rnd(3, 9), rnd(40, 150));
      }
    });
    const e = cv(256, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const [x, y, a, b] of wins) if (rnd() > .4) { g.fillStyle = pick(['#ffcf8a', '#ffe2b0', '#ffb765']); g.fillRect(x + a * .3, y, a * .4, b); } });
    const m = std({ map: tex(c), emissiveMap: tex(e), emissive: 0xffffff, emissiveIntensity: 0, roughness: .85 }); windowMats.push(m); return m;
  };
  M.shop = [shop(0), shop(1), shop(2)];
  // พื้น
  M.asphalt = std({ roughness: .9, map: tex(cv(512, 512, (g, w, h) => { g.fillStyle = '#62666c'; g.fillRect(0, 0, w, h); speck(g, w, h, 14000, .11); g.strokeStyle = 'rgba(25,25,30,.35)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = rnd(w), y = rnd(h); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x += rnd(-30, 30), y += rnd(-30, 30)); g.stroke(); } })) });
  M.paver = std({ roughness: .85, map: tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#a69a8c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { g.fillStyle = pick(['#d4c6b4', '#cdbcaa', '#dacfbf', '#c9b5a3', '#d8b9a2']); g.fillRect(i * 64 + (j % 2 ? 32 : 0) + 1, j * 32 + 1, 62, 30); if (j % 2) g.fillRect(-31, j * 32 + 1, 62, 30); } speck(g, w, h, 1500, .07); })) });
  M.stone = std({ roughness: .5, map: tex(cv(256, 256, (g, w, h) => { g.fillStyle = '#b9b2a8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = pick(['#ece5d9', '#e4dccf', '#e9e0d6']); g.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); } speck(g, w, h, 900, .05); })) });
  M.leaf = std({ roughness: .85 });
  M.cloth = std({ roughness: .9, side: 2 });
}

/* ---------- sign atlas ---------- */
const AS = 2048, AH = 4096, atlas = cv(AS, AH, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); }), ag = atlas.getContext('2d');
let sx = 0, sy = 0, sh = 0;
export const signMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: .2 });
M.sign = signMat;
export function sealAtlas() { const t = tex(atlas, true, false); t.generateMipmaps = true; signMat.map = t; signMat.emissiveMap = t; signMat.needsUpdate = true; }
export function signGeo(w, h, draw, ppm = 64) {
  const pw = Math.round(w * ppm), ph = Math.round(h * ppm);
  if (sx + pw + 4 > AS) { sx = 0; sy += sh + 4; sh = 0; }
  if (sy + ph > AH) console.warn('atlas full');
  ag.save(); ag.translate(sx, sy); ag.beginPath(); ag.rect(0, 0, pw, ph); ag.clip(); draw(ag, pw, ph); ag.restore();
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, x0 = sx, y0 = sy;
  for (let i = 0; i < 4; i++) uv.setXY(i, (x0 + 1 + uv.getX(i) * (pw - 2)) / AS, 1 - (y0 + 1 + (1 - uv.getY(i)) * (ph - 2)) / AH);
  sx += pw + 4; sh = Math.max(sh, ph); return g;
}
export const FONT = '"Mitr","Noto Sans Thai","Thonburi","PingFang SC","Noto Sans CJK SC",sans-serif';
export const textSign = (lines, bg, fg, border) => (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = Math.max(3, w * .03); g.strokeRect(g.lineWidth, g.lineWidth, w - 2 * g.lineWidth, h - 2 * g.lineWidth); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg;
  const tot = lines.reduce((s, l) => s + (l[1] || 1), 0); let y = h * .08;
  for (const [t, k = 1, c] of lines) {
    const lh = h * .84 * k / tot; let fs = lh * .78; g.font = `600 ${fs}px ${FONT}`;
    const m = g.measureText(t).width; if (m > w * .84) { fs *= w * .84 / m; g.font = `600 ${fs}px ${FONT}`; }
    g.fillStyle = c || fg; g.fillText(t, w / 2, y + lh / 2 + fs * .04); y += lh;
  }
};

/* ---------- builder ---------- */
let bucket = new Map(), stack = [new THREE.Matrix4()];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
let zoned = true;
export function at(x, y, z, ry, s, fn) {
  if (typeof s === 'function') { fn = s; s = 1; } const sc = typeof s === 'number' ? V(s, s, s) : s;
  const m = new THREE.Matrix4().compose(V(x, y, z), _q.setFromEuler(_e.set(0, ry || 0, 0)), sc);
  stack.push(m.premultiply(stack[stack.length - 1])); fn(); stack.pop();
}
export function put(mat, geo, x = 0, y = 0, z = 0, color, r, s) {
  const g = geo.clone();
  _m.compose(V(x, y, z), _q.setFromEuler(Array.isArray(r) ? _e.set(r[0], r[1], r[2]) : _e.set(0, r || 0, 0)), s ? (Array.isArray(s) ? V(...s) : V(s, s, s)) : V(1, 1, 1));
  _m.premultiply(stack[stack.length - 1]); g.applyMatrix4(_m);
  const n = g.attributes.position.count;
  if (!g.attributes.color || color !== undefined) {
    _c.set(color === undefined ? 0xffffff : color); const a = new Float32Array(n * 3), old = g.attributes.color;
    for (let i = 0; i < n; i++) { a[i * 3] = _c.r * (old ? old.getX(i) : 1); a[i * 3 + 1] = _c.g * (old ? old.getY(i) : 1); a[i * 3 + 2] = _c.b * (old ? old.getZ(i) : 1); }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  }
  if (!g.index) g.setIndex([...Array(n).keys()]);
  for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
  const key = mat.uuid + (zoned ? '|' + Math.round(_m.elements[14] / 55) : '');
  if (!bucket.has(key)) bucket.set(key, { mat, list: [] }); bucket.get(key).list.push(g);
}
export function flush(parent, shadow = true) {
  for (const { mat, list } of bucket.values()) {
    const me = new THREE.Mesh(mergeGeometries(list), mat);
    me.castShadow = shadow && mat !== M.glow && mat !== M.asphalt && mat !== M.paver; me.receiveShadow = true; parent.add(me);
  }
  bucket = new Map();
}
export function capture(fn) { const b = bucket, s = stack, z = zoned; bucket = new Map(); stack = [new THREE.Matrix4()]; zoned = false; fn(); const g = new THREE.Group(); flush(g); bucket = b; stack = s; zoned = z; return g; }

/* ---------- geometry ---------- */
const cache = {};
const memo = (k, f) => cache[k] || (cache[k] = f());
export const box = (w, h, d) => memo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
export const cyl = (a, b, h, n = 12) => memo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
export const sph = (r, a = 16, b = 12) => memo(`s${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b));
export const cone = (r, h, n = 10) => memo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
export const lathe = (pts, n = 32) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
export const rbox = (w, h, d, r = .08) => memo(`r${w},${h},${d},${r}`, () => {
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.absarc(a, b, r, 0, Math.PI / 2); s.absarc(-a, b, r, Math.PI / 2, Math.PI); s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r * 1.2, bevelSize: r * .6, bevelThickness: r * .6, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -(d - r * 1.2) / 2); return g;
});
// กล่องที่ uv เป็นเมตร (tu x tv ต่อ 1 texture)
export function ubox(w, h, d, tu, tv, off = 0) {
  const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < u.count; i++) { const ax = Math.abs(n.getX(i)) > .5, top = Math.abs(n.getY(i)) > .5; u.setXY(i, u.getX(i) * (ax ? d : w) / tu + off, top ? u.getY(i) * d / tv : u.getY(i) * h / tv); }
  return g;
}
export function side(pts, depth, bevel = .05) { // เงาด้านข้าง (z,y) -> extrude ตามแกน x
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }); g.translate(0, 0, -(depth - bevel * 2) / 2); g.rotateY(-Math.PI / 2); return g;
}
export const tube = (pts, r, seg = 12, rad = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), seg, r, rad);

export const boxes = [], circles = [];
export const wall = (x0, x1, z0, z1, h = 9) => boxes.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), h });
export const post = (x, z, r) => circles.push({ x, z, r });
