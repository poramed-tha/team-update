// ผังกรุงเทพย่อส่วน: แกน -z = ทิศเหนือของด่าน  สยาม -> วัด -> เสาชิงช้า -> เยาวราช -> เจ้าพระยา
import { THREE, M, V, at, put, flush, capture, box, rbox, cyl, sph, cone, lathe, tube, ubox, side, signGeo, textSign, FONT, sealAtlas, mergeVertices, rnd, pick, wall, post, cv, tex } from './lib.js';
import { ubosot, chedi, prang, yak, giantSwing, watArun } from './temple.js';

export const ramps = [];
export const rails = new THREE.CatmullRomCurve3([V(-17, 0, 150), V(-17, 0, 90), V(-17, 0, 20), V(-17, 0, -22), V(-24, 0, -48), V(-44, 0, -66), V(-80, 0, -75), V(-170, 0, -78)], false, 'centripetal');
const dummyUp = Math.PI / 2;

/* ---- ต้นไม้ ---- */
const blob = [0, 1, 2].map(() => { let g = new THREE.IcosahedronGeometry(1, 4); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, c = []; const k = [rnd(9), rnd(9), rnd(9)]; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); const n = Math.sin(v.x * 5 + k[0]) * Math.sin(v.y * 6 + k[1]) * Math.sin(v.z * 5 + k[2]) * .16 + Math.sin(v.x * 17 + k[1]) * Math.sin(v.y * 15) * Math.sin(v.z * 16 + k[0]) * .17; v.multiplyScalar(1 + n); p.setXYZ(i, v.x, v.y * .8, v.z); const s = .58 + .42 * (v.y * .5 + .5) + n * .9; c.push(s, s, s); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.count * 2).fill(0), 2)); g.computeVertexNormals(); return g; });
function tree(x, z, h, cols, solid = true) {
  at(x, 0, z, rnd(6), () => {
    put(M.flat, tube([V(0, 0, 0), V(.1, h * .35, 0), V(-.1, h * .7, .1)], .17 + h * .012, 6, 7), 0, 0, 0, 0x6e5643);
    for (let i = 0; i < 6; i++) { const a = i * 1.1, r = i ? h * .2 : 0, s = h * rnd(.17, .25); const y = h * (i ? rnd(.66, .84) : .95); put(M.leaf, pick(blob), Math.cos(a) * r, y, Math.sin(a) * r, pick(cols), a, s); if (i) put(M.flat, tube([V(0, h * .5, 0), V(Math.cos(a) * r * .9, y - .2, Math.sin(a) * r * .9)], .07, 2, 5), 0, 0, 0, 0x6e5643); }
  }); if (solid) post(x, z, .45);
}
const PINK = [0xf7a8c4, 0xf58fb4, 0xfcc4d6], GREEN = [0x4f9b3e, 0x62ad48, 0x3f8a3a], GOLDT = [0xf6c531, 0xf9d65a, 0xe9b21f];
const frond = (() => { const n = 7, p = [], c = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, y = Math.sin(t * 2.3) * .55 - t * t * 1.25, w = .34 * Math.sin(Math.PI * Math.min(1, t * .9 + .08)); p.push(t * 2.7, y - .12, -w, t * 2.7, y, 0, t * 2.7, y - .12, w); for (let k = 0; k < 3; k++) { const s = k === 1 ? 1 : .72; c.push(s, s, s); } } for (let i = 0; i < n; i++) for (const k of [0, 1]) { const a = i * 3 + k; ix.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; })();
function palm(x, z, h) { at(x, 0, z, rnd(6), () => { put(M.flat, tube([V(0, 0, 0), V(.25, h * .5, 0), V(.1, h, 0)], .15, 8, 7), 0, 0, 0, 0x8b7355); for (let i = 0; i < 13; i++) put(M.cloth, frond, .1, h, 0, pick([0x4f9a3c, 0x5fae46, 0x78b552]), [0, i * 2.4, i % 2 ? .25 : -.1], rnd(.9, 1.15)); for (let i = 0; i < 4; i++) put(M.smooth, sph(.17, 8, 6), .1 + Math.cos(i * 1.6) * .25, h - .25, Math.sin(i * 1.6) * .25, 0x7f9a3a); }); post(x, z, .35); }

/* ---- ของริมถนน ---- */
function lamp(x, z, dir) {
  at(x, 0, z, dir > 0 ? 0 : Math.PI, () => {
    put(M.paint, cyl(.22, .3, .8, 10), 0, .4, 0, 0x1f4a3c); put(M.paint, cyl(.08, .11, 6.4, 8), 0, 3.6, 0, 0x1f4a3c); put(M.gold, sph(.16), 0, 6.8, 0); put(M.gold, cone(.12, .8, 6), 0, 7.2, 0);
    put(M.gold, tube([V(0, 5.9, 0), V(.6, 6.6, 0), V(1.3, 6.4, 0)], .05, 10, 5)); put(M.gold, cone(.34, .3, 8), 1.3, 6.3, 0); put(M.glow, sph(.24, 12, 8), 1.3, 6.05, 0, 0xffe6b0);
    put(M.sign, bannerGeo(), .62, 4.5, .02, 0xffffff); put(M.sign, bannerGeo(), .62, 4.5, -.02, 0xffffff, Math.PI); put(M.metal, box(1, .05, .05), .55, 5.5, 0);
  }); post(x, z, .35);
}
let _ban; const bannerGeo = () => _ban || (_ban = signGeo(.95, 1.95, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#f5b921'); r.addColorStop(1, '#e58a12'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = '#8c2415'; g.beginPath(); g.moveTo(w / 2, 14); g.quadraticCurveTo(w / 2 + 3, 50, w / 2 + 16, 66); g.lineTo(w - 12, 92); g.lineTo(12, 92); g.lineTo(w / 2 - 16, 66); g.quadraticCurveTo(w / 2 - 3, 50, w / 2, 14); g.fill(); g.textAlign = 'center'; g.font = `600 15px ${FONT}`; g.fillText('กรุงเทพ', w / 2, 114); }));
function flag(x, y, z, ry, s = 1) { at(x, y, z, ry, s, () => { [0xc8202f, 0xffffff, 0x24356f, 0xffffff, 0xc8202f].forEach((c, i) => { const h = [.2, .2, .4, .2, .2][i], yy = [.5, .3, 0, -.3, -.5][i]; put(M.cloth, box(1.8, h, .03), .9, yy, 0, c); }); put(M.metal, cyl(.03, .03, 1.9, 6), 0, -.2, 0); }); }
function pole(x, z) { put(M.flat, cyl(.13, .19, 9, 8), x, 4.5, z, 0xa8a59c); for (const y of [7.2, 8.2]) put(M.flat, box(1.8, .12, .12), x, y, z, 0x8d8a82); put(M.metal, cyl(.3, .3, .8, 10), x + .4, 6.4, z, 0x8f9598); post(x, z, .3); }
function wires(x, z0, z1) { for (let i = 0; i < 9; i++) { const y = 6.5 + i * .2 + rnd(.2), dx = (i % 5 - 2) * .35, d = rnd(.5, 1.3); put(M.flat, tube([V(x + dx, y, z0), V(x + dx, y - d, (z0 + z1) / 2), V(x + dx, y, z1)], rnd(.018, .04), 10, 4), 0, 0, 0, 0x17181a); } }

/* ---- ร้านรถเข็น ---- */
function cart(x, z, ry, label, col) {
  at(x, 0, z, ry, () => {
    put(M.metal, rbox(2.2, .8, 1, .05), 0, .85, 0, 0xd7dde0); put(M.sign, signGeo(2.1, .6, textSign([[label]], col, '#fff7dc', '#fff7dc')), 0, .85, .54);
    for (const s of [-1, 1]) { put(M.flat, cyl(.3, .3, .1, 14), s * .8, .32, .45, 0x222222, [Math.PI / 2, 0, 0]); put(M.metal, cyl(.03, .03, 1.5, 6), s * 1, 1.9, -.4); }
    put(M.metal, cyl(.35, .28, .4, 16), -.6, 1.45, 0); put(M.metal, cyl(.3, .3, .3, 16), .1, 1.4, 0); for (let i = 0; i < 8; i++) put(M.smooth, sph(.11, 8, 6), .5 + (i % 4) * .15, 1.32 + (i > 3 ? .12 : 0), (i % 2) * .2 - .1, pick([0xf0a32c, 0xd9482b, 0xf7d257, 0x7fb241]));
    put(M.metal, cyl(.04, .04, 2.6, 6), 0, 2, -.3);
    for (let i = 0; i < 8; i++) { const g = new THREE.ConeGeometry(1.7, .75, 1, 1, true, i * Math.PI / 4, Math.PI / 4); put(M.cloth, g, 0, 3.2, 0, i % 2 ? 0xfff4de : new THREE.Color(col)); }
    for (const [a, c] of [[1.9, 0xd63b30], [2.6, 0x2c6fb7]]) { put(M.smooth, cyl(.18, .22, .45, 8), a, .22, .7, c); put(M.smooth, cyl(.2, .2, .05, 10), a, .46, .7, c); }
  }); wall(x - 1.2, x + 1.2, z - 1.2, z + 1.2, 2);
}

/* ---- ตึก ---- */
const T = ['tBlue', 'tTeal', 'tDeep', 'tConc', 'tCream'];
function tower(x, z, w, d, h, k, crown) {
  const m = M[k]; put(m, ubox(w, h, d, 18, 20, rnd() * 3 | 0), x, h / 2, z, pick([0xffffff, 0xf0f4f8, 0xfff6ea])); put(M.flat, box(w + .6, 1, d + .6), x, h + .3, z, 0xdfe3e6);
  if (crown === 1) { put(m, ubox(w * .7, h * .16, d * .7, 18, 20), x, h * 1.08, z); put(M.metal, cyl(.15, .5, h * .2, 8), x, h * 1.24, z); }
  else if (crown === 2) { for (let i = 0; i < 4; i++) put(M.flat, box(w * (.9 - i * .18), 2.4, d * (.9 - i * .18)), x, h + 1.6 + i * 2.4, z, 0xf0e2c8); put(M.gold, cone(1.6, 11, 8), x, h + 15, z); }
  else if (crown === 3) { put(M.flat, box(w * .4, 3, d * .4), x, h + 1.8, z, 0xb9c0c5); put(M.flat, cyl(1.6, 1.6, 3, 12), x + w * .25, h + 2, z - d * .2, 0xc9ced2); }
}
// ตึกพิกเซล: แผ่นกระจกถูกกัดเป็นเกลียว
function pixelTower(x, z, w, h) { const n = 26, fh = h / n; put(M.tDeep, ubox(w * .78, h, w * .78, 14, 14), x, h / 2, z); for (let j = 0; j < n; j++) for (let s = 0; s < 4; s++) for (let i = 0; i < 4; i++) { const k = (j * .55 + s * 4 + i) % 16; if (k < 5 && j > 3 && rnd() > .25) continue; const o = (i - 1.5) * w / 4, e = w / 2 - w * .06, a = s * Math.PI / 2; put(j % 2 ? M.tBlue : M.tDeep, ubox(w / 4, fh, w * .12, 14, 14), x + Math.cos(a) * o + Math.sin(a) * e, (j + .5) * fh, z - Math.sin(a) * o + Math.cos(a) * e, 0xffffff, a); } }

const goods = []; let gi = 0;
function shopFront(g, W, H, k) { // หน้าร้าน 4 แบบ: ชั้นของ ร้านทอง ร้านอาหาร เสื้อผ้า
  const t = k % 4, r = g.createLinearGradient(0, 0, 0, H); r.addColorStop(0, ['#ffe2ad', '#d8261f', '#ffdca0', '#fbeee2'][t]); r.addColorStop(1, ['#a97a48', '#7d0f12', '#8d5a34', '#c9a58c'][t]); g.fillStyle = '#3d2f28'; g.fillRect(0, 0, W, H); g.fillStyle = r; g.fillRect(8, 8, W - 16, H - 16);
  const C = ['#d9372b', '#f2b32c', '#3f8f5b', '#2f6db0', '#f4efe3', '#d86f9a', '#8a4b2b'];
  if (t === 0) for (let j = 0; j < 4; j++) { g.fillStyle = '#7d5a3c'; g.fillRect(8, 48 + j * 34, W - 16, 4); for (let x = 14; x < W - 30;) { const w = rnd(7, 22), h = rnd(10, 24); g.fillStyle = pick(C); rnd() > .5 ? g.fillRect(x, 48 + j * 34 - h, w, h) : (g.beginPath(), g.ellipse(x + w / 2, 48 + j * 34 - h / 2, w / 2, h / 2, 0, 0, 7), g.fill()); x += w + rnd(2, 9); } }
  else if (t === 1) { g.strokeStyle = '#ffd24a'; for (let i = 0; i < 11; i++) for (let j = 0; j < 3; j++) { g.lineWidth = 2 + j % 2 * 2; g.beginPath(); g.ellipse(24 + i * 23, 26 + j * 30, 7, 20, 0, 0, Math.PI); g.stroke(); } g.fillStyle = '#ffeab0'; g.fillRect(8, H - 52, W - 16, 26); g.fillStyle = '#b3151a'; g.fillRect(8, H - 26, W - 16, 18); g.fillStyle = '#e0a21c'; for (let i = 0; i < 20; i++) g.fillRect(14 + i * 13, H - 46, 8, 12); }
  else if (t === 2) { for (let i = 0; i < 6; i++) { g.fillStyle = '#fff4d8'; g.fillRect(18 + i * 43, 16, 34, 24); g.fillStyle = pick(C); g.beginPath(); g.ellipse(35 + i * 43, 28, 11, 7, 0, 0, 7); g.fill(); } g.fillStyle = 'rgba(70,30,10,.35)'; g.fillRect(8, 50, W - 16, 6); for (let i = 0; i < 3; i++) { const x = 50 + i * 88; g.fillStyle = '#e9edf0'; g.fillRect(x - 28, 108, 56, 7); g.fillRect(x - 3, 112, 6, 40); for (const s of [-1, 1]) { g.fillStyle = pick(C); g.fillRect(x + s * 38 - 9, 126, 18, 24); g.fillStyle = pick(C); g.beginPath(); g.roundRect(x + s * 36 - 10, 84, 20, 34, 7); g.fill(); g.fillStyle = '#6b3d26'; g.beginPath(); g.arc(x + s * 36, 77, 8, 0, 7); g.fill(); } } }
  else { g.fillStyle = '#5a4a44'; g.fillRect(20, 30, W - 40, 3); g.fillRect(20, 96, W - 40, 3); for (let j = 0; j < 2; j++) for (let i = 0; i < 10; i++) { const x = 26 + i * 23, y = 33 + j * 66; g.fillStyle = pick(C); g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 15, y); g.lineTo(x + 22, y + 10); g.lineTo(x + 16, y + 14); g.lineTo(x + 17, y + 46); g.lineTo(x + 3, y + 46); g.lineTo(x + 4, y + 14); g.lineTo(x - 2, y + 10); g.fill(); } }
  g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(W * .55, 8); g.lineTo(W * .8, 8); g.lineTo(W * .5, H - 8); g.lineTo(W * .25, H - 8); g.fill(); g.fillStyle = '#3d2f28'; g.fillRect(W / 2 - 3, 8, 6, H - 16);
}
function shopGround(x, z, w, dir, label, col) { // ร้านชั้นล่าง + กันสาด
  const k = dir * .06;
  const gk = gi++ % 8; if (!goods[gk]) goods[gk] = signGeo(5, 3, (g, W, H) => shopFront(g, W, H, gk), 56); put(M.sign, goods[gk], x + k, 1.68, z, 0xffffff, dir > 0 ? dummyUp : -dummyUp, [(w - .3) / 5, 1, 1]);
  put(M.cloth, box(2, .08, w - .2), x + dir * .95, 3.35, z, col, [0, 0, -dir * .25]); for (let i = 0; i < 6; i++) if (i % 2) put(M.cloth, box(2.02, .09, (w - .2) / 6), x + dir * .95, 3.355, z - w / 2 + (i + .5) * w / 6, 0xfff6e6, [0, 0, -dir * .25]);
  if (label) put(M.sign, signGeo(w - .6, 1, textSign([[label]], pick(['#b3201c', '#17603f', '#1d4687', '#7b1f4b']), '#ffdf7a', '#ffdf7a')), x + dir * .1, 4.3, z, 0xffffff, dir > 0 ? dummyUp : -dummyUp);
}
function hangSign(x, y, z, dir, w, h, lines, bg, fg) { // ป้ายยื่นแนวตั้ง
  const g = signGeo(w, h, textSign(lines, bg, fg, fg), 72), cx = x + dir * (w / 2 + .35); put(M.flat, box(w + .16, h + .16, .22), cx, y, z, 0x2a1c18); put(M.sign, g, cx, y, z + .125); put(M.sign, g, cx, y, z - .125, 0xffffff, Math.PI);
  put(M.metal, box(w + .5, .07, .07), cx - dir * .2, y + h / 2 + .15, z); const c = new THREE.Color(fg); for (const s of [-1, 1]) put(M.glow, box(.05, h + .1, .05), cx + s * (w / 2 + .1), y, z + .1, c);
}

export const screens = [];
function led(x, y, z, ry, w, h, i) { // จอ LED เคลื่อนไหว
  const c = cv(256, Math.round(256 * h / w), () => { }), t = tex(c, true, false), m = new THREE.MeshBasicMaterial({ map: t }); const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.rotation.y = ry; screens.push({ c, t, i, m }); put(M.flat, box(w + .6, h + .6, .5), x - Math.sin(ry) * .3, y, z - Math.cos(ry) * .3, 0x15181c, ry); return me;
}
export function drawScreens(time) {
  for (const s of screens) {
    const g = s.c.getContext('2d'), w = s.c.width, h = s.c.height, t = time + s.i * 3, k = Math.floor(t / 4 + s.i) % 3;
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ['#ff5d73', '#19a7b8', '#ffb02e'][k]); gr.addColorStop(1, ['#7a2bd0', '#1448a8', '#e2432f'][k]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((i * 61 + t * 26) % (w + 80) - 40, h * (.2 + .13 * i), 18 + i * 7, 0, 7); g.fill(); }
    g.save(); g.translate(w / 2, h * .46); g.scale(Math.min(w, h) / 200, Math.min(w, h) / 200);
    if (k === 0) { g.rotate(Math.sin(t * 2) * .1); g.fillStyle = '#ffc44d'; g.beginPath(); g.ellipse(0, 18, 52, 30, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(-8, -6, 46, 24, -.1, 0, 7); g.fill(); g.fillStyle = '#5b9c38'; g.beginPath(); g.ellipse(34, -26, 20, 8, -.6, 0, 7); g.fill(); }
    else if (k === 1) { g.fillStyle = '#eaf6ff'; g.beginPath(); g.ellipse(0, 0, 44, 36, 0, 0, 7); g.fill(); for (const q of [-1, 1]) { g.beginPath(); g.ellipse(q * 42, -8, 22, 28 + Math.sin(t * 4) * 3, q * .2, 0, 7); g.fill(); g.fillStyle = '#123'; g.beginPath(); g.arc(q * 15, -6, 5, 0, 7); g.fill(); g.fillStyle = '#eaf6ff'; } g.strokeStyle = '#eaf6ff'; g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 14); g.quadraticCurveTo(0, 56, 26, 46 + Math.sin(t * 3) * 8); g.stroke(); }
    else { g.fillStyle = '#e8622d'; g.beginPath(); g.moveTo(-46, -20); g.lineTo(46, -20); g.lineTo(32, 50); g.lineTo(-32, 50); g.fill(); g.fillStyle = '#fff2dc'; g.beginPath(); g.ellipse(0, -20, 48, 14, 0, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.moveTo(12, -24); g.lineTo(30, -66); g.stroke(); }
    g.restore(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `600 ${h * .13}px ${FONT}`; g.fillText(['มะม่วงน้ำปลาหวาน', 'ช้างน้อยพาเที่ยว', 'ชาไทยเย็นชื่นใจ'][k], w / 2, h * .93, w * .9); s.t.needsUpdate = true;
  }
}

/* ---- รถ ---- */
function wheel(x, y, z, r, w = .24) { put(M.flat, cyl(r, r, w, 18), x, y, z, 0x1b1c1f, [0, 0, Math.PI / 2]); put(M.metal, cyl(r * .6, r * .6, w + .03, 12), x, y, z, 0xdfe3e6, [0, 0, Math.PI / 2]); }
export const tuktuk = (body, trim) => capture(() => { // หันหน้า +z
  put(M.paint, side([[-1.5, .42], [1, .42], [1.1, .62], [.55, .68], [.5, .95], [-.35, .95], [-.45, .68], [-.6, 1.25], [-1.5, 1.25]], 1.45), 0, 0, 0, body);
  put(M.paint, side([[.75, .5], [1.5, .55], [1.62, .9], [1.3, 1.45], [1.1, 1.45], [1, .7]], .95, .1), 0, 0, 0, body); put(M.paint, rbox(1.52, .1, 2.2, .03), 0, .6, -.35, trim); put(M.paint, rbox(.98, .12, .14, .03), 0, 1.02, 1.5, trim);
  put(M.dark, box(1.2, .75, .05), 0, 1.88, 1.16, 0xbcd6e6, [-.28, 0, 0]); for (const s of [-1, 1]) { put(M.paint, cyl(.035, .035, .95, 6), s * .62, 1.88, 1.17, trim, [-.28, 0, 0]); for (const z of [-1.4, -.45]) put(M.metal, cyl(.035, .035, 1.1, 6), s * .68, 1.75, z); put(M.metal, cyl(.17, .14, .16, 14), s * .33, 1.12, 1.56, 0xffffff, [Math.PI / 2, 0, 0]); put(M.glow, cyl(.13, .13, .03, 14), s * .33, 1.12, 1.66, 0xfff3c8, [Math.PI / 2, 0, 0]); put(M.glow, box(.14, .2, .04), s * .6, 1, -1.56, 0xd8231c); wheel(s * .68, .3, -.95, .3); }
  put(M.smooth, side([[-1.72, 2.24], [1.15, 2.24], [1.3, 2.3], [1, 2.42], [-1.5, 2.46], [-1.72, 2.36]], 1.7, .06), 0, 0, 0, trim); put(M.smooth, rbox(1.62, .16, .05, .03), 0, 2.16, -1.66, body); put(M.smooth, rbox(1.25, .18, .55, .05), 0, 1.02, -.85, 0xb7232a); put(M.smooth, rbox(1.25, .6, .16, .05), 0, 1.4, -1.25, 0xb7232a); wheel(0, .3, 1.3, .3, .2); put(M.paint, rbox(.36, .14, .6, .05), 0, .66, 1.3, trim);
  put(M.sign, signGeo(.7, .24, textSign([['TUK TUK']], '#ffd23e', '#1b2c66'), 110), 0, 2.56, 1.02); put(M.flat, box(.74, .28, .05), 0, 2.56, .98, 0x222222); put(M.sign, signGeo(.62, .26, textSign([['กทม ๒๕๖๙']], '#ffd23e', '#111111', '#111111'), 110), 0, .78, -1.58, 0xffffff, Math.PI);
  driver(0, .95, .25);
});
function driver(x, y, z) { put(M.flat, rbox(.5, .55, .32, .1), x, y + .32, z, 0x4b86c5); put(M.smooth, sph(.2, 12, 10), x, y + .8, z, 0xc98d63); put(M.smooth, sph(.215, 12, 8), x, y + .85, z - .03, 0x1d1713); for (const s of [-1, 1]) put(M.flat, tube([V(s * .24, y + .45, z), V(s * .3, y + .2, z + .3), V(s * .2, y + .28, z + .62)], .06, 6, 5), x, 0, 0, 0x4b86c5); }
const smooth = p => new THREE.SplineCurve([...p, p[0]].map(a => new THREE.Vector2(...a))).getPoints(56).slice(0, -1).map(v => [v.x, v.y]);
export const taxi = (low, up) => capture(() => {
  put(M.paint, side(smooth([[-2.1, .36], [-.8, .32], [.8, .32], [2.1, .36], [2.3, .6], [2.14, .84], [1.15, 1], [0, 1.03], [-1.5, 1.04], [-2.16, .97], [-2.3, .62]]), 1.8, .12), 0, 0, 0, low);
  put(M.dark, side(smooth([[-1.75, .95], [-.3, .95], [1.3, .93], [.95, 1.18], [.42, 1.45], [-.3, 1.52], [-1, 1.48], [-1.45, 1.22]]), 1.6, .12), 0, 0, 0, 0xffffff); put(M.paint, side(smooth([[-1.12, 1.44], [-.3, 1.45], [.5, 1.41], [.3, 1.52], [-.3, 1.57], [-.95, 1.53]]), 1.46, .08), 0, 0, 0, up);
  for (const z of [-1.35, 1.4]) put(M.flat, cyl(.42, .42, 1.84, 20), 0, .36, z, 0x111214, [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { put(M.paint, box(.05, .5, .09), s * .8, 1.22, -.25, up); for (const z of [-1.35, 1.4]) wheel(s * .86, .34, z, .34); put(M.glow, rbox(.38, .14, .06, .03), s * .6, .68, 2.3, 0xfff6dc); put(M.glow, rbox(.36, .15, .06, .03), s * .62, .74, -2.3, 0xe02418); }
  put(M.flat, box(.9, .16, .06), 0, .6, 2.3, 0x24282c); put(M.sign, signGeo(.72, .24, textSign([['TAXI-METER']], '#ffe14a', '#c02020'), 110), 0, 1.72, .02); put(M.sign, signGeo(.72, .24, textSign([['แท็กซี่']], '#ffe14a', '#c02020'), 110), 0, 1.72, -.3, 0xffffff, Math.PI); put(M.flat, box(.74, .26, .26), 0, 1.72, -.14, 0xffe14a);
});
export const trainCar = head => capture(() => {
  put(M.paint, rbox(3, 3.1, 16.4, .35), 0, 2, 0, 0xf4f6f8); put(M.dark, rbox(3.06, 1.1, 14.6, .1), 0, 2.45, 0, 0xffffff); put(M.paint, rbox(3.08, .34, 16.2, .08), 0, 1.25, 0, 0xd42535); put(M.paint, rbox(3.08, .2, 16.2, .06), 0, .95, 0, 0x1d3f94); put(M.flat, box(2.4, .6, 14), 0, .3, 0, 0x3b4046);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) put(M.paint, box(.06, 2, 1.5), s * 1.54, 2, -6 + i * 4, i % 2 ? 0xd42535 : 0xe9edf0); put(M.flat, box(1.8, .3, 5), 0, 3.7, 0, 0xc6ccd1);
  if (head) { put(M.dark, rbox(2.4, 1.3, .3, .2), 0, 2.45, head * 8.15, 0xffffff); for (const s of [-1, 1]) put(M.glow, sph(.17, 10, 8), s * 1, 1.25, head * 8.3, head > 0 ? 0xfff2cc : 0xff3a2a); }
});
export const longtail = () => capture(() => {
  const h = []; const n = 12; const p = [], ix = []; for (let i = 0; i <= n; i++) { const t = i / n, z = -5 + t * 11, w = 1 * Math.sin(Math.PI * (.12 + t * .86)) + .06, y = .5 + Math.max(0, t - .6) ** 2 * 13 + Math.max(0, .2 - t) * 1.5; p.push(-w, y, z, -w * .6, y - .75 + Math.max(0, t - .7), z, w * .6, y - .75 + Math.max(0, t - .7), z, w, y, z); } for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4, a, a + 4, a + 1, a + 1, a + 4, a + 5); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setIndex(ix); const ng = g.toNonIndexed(); ng.computeVertexNormals(); put(M.smooth, ng, 0, 0, 0, 0xa8612c);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) put(M.metal, cyl(.03, .03, 1.5, 5), s * .85, 1.2, -3 + i * 1.3); put(M.cloth, box(2, .08, 6), 0, 1.98, -.4, 0x2f7bc0); put(M.cloth, box(2.02, .09, .8), 0, 1.99, -.4, 0xfff3dc); for (let i = 0; i < 3; i++) put(M.cloth, new THREE.TorusGeometry(.24 + i * .03, .06, 6, 14), 0, 2.35 - i * .22, 5.55 - i * .1, [0xe83d6f, 0xffd23a, 0x3fae5a][i], [Math.PI / 2, 0, 0]); driver(0, .5, -4);
});
export const person = (sh, pt, hair, skin, hat) => capture(() => { for (const s of [-1, 1]) put(M.flat, cyl(.09, .08, .6, 8), s * .12, .33, 0, pt), put(M.smooth, rbox(.15, .1, .28, .04), s * .12, .06, .05, 0xf3f3f3), put(M.flat, tube([V(s * .24, 1.05, 0), V(s * .33, .8, .04), V(s * .28, .6, .14)], .055, 6, 6), 0, 0, 0, sh); put(M.flat, lathe([[0, .56], [.22, .58], [.25, .8], [.22, 1.08], [.08, 1.16]], 14), 0, 0, 0, sh, 0, [1, 1, .75]); put(M.smooth, sph(.27, 18, 14), 0, 1.4, 0, skin); put(M.smooth, sph(.29, 16, 12), 0, 1.45, -.045, hair); for (const s of [-1, 1]) put(M.smooth, sph(.035, 8, 6), s * .1, 1.4, .26, 0x1a1210); if (hat) { put(M.flat, cone(.5, .28, 16), 0, 1.74, 0, 0xe6c98c); } });

/* ================= สร้างเมือง ================= */
export function buildCity(scene) {
  const G = new THREE.Group(); scene.add(G);
  // พื้น
  put(M.asphalt, ubox(260, .1, 440, 9, 9), 0, -.05, 20);
  const walk = (x0, x1, z0, z1, curb) => { put(M.paver, ubox(x1 - x0, .2, z1 - z0, 2.4, 2.4), (x0 + x1) / 2, .06, (z0 + z1) / 2); if (curb !== undefined) for (let z = z0, i = 0; z < z1 - .1; z += 1.5, i++) put(M.flat, box(.24, .2, 1.5), curb, .075, z + .75, i % 2 ? 0xf6f3ec : 0xcf2e2b); };
  walk(-34, -8, -49, 130, -8); walk(8, 20, -49, 130, 8); walk(-15, -8, -176, -101, -8); walk(8, 15, -176, -101, 8);
  put(M.stone, ubox(120, .2, 24, 4, 4), 0, .06, -188);
  // ลานเสาชิงช้า
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(8, 26); s.lineTo(60, 26); s.lineTo(60, 8); s.lineTo(24.5, 8); s.absarc(0, 0, 25.5, .318, 1.26, false); const g = new THREE.ExtrudeGeometry(s, { depth: .16, bevelEnabled: false, curveSegments: 16 }); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / 2.4, u.getY(i) / 2.4); at(0, 0, -75, 0, V(sx, 1, sz), () => put(sx * sz > 0 ? M.paver : M.paver, sx * sz > 0 ? g : flip(g), 0, .16, 0, undefined, [Math.PI / 2, 0, 0])); }
  // เส้นจราจร
  const W = 0xf4f2ea, Y = 0xf2b822; for (let z = 126; z > -174; z -= 5) { if (z < -44 && z > -104) continue; put(M.flat, box(.14, .02, 2.4), 0, .012, z, Y); for (const s of [-1, 1]) put(M.flat, box(.1, .02, 300 / 120), s * 7.4, .012, z, W); }
  const zebra = z => { for (let x = -7; x <= 7; x += 1.25) put(M.flat, box(.65, .02, 3.4), x, .014, z, W); }; [22, -44, -106, -172].forEach(zebra);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; if (i % 2) put(M.flat, box(.14, .02, 1.3), Math.cos(a) * 16, .013, -75 + Math.sin(a) * 16, W, -a); }

  /* สยาม (ซ้าย) */
  const meshes = [];
  const pod = (z, d, h, k, x = -34, w = 24) => { put(M[k], ubox(w, h, d, 18, 20), x - w / 2 + 8, h / 2, z, 0xffffff); put(M.flat, box(w + .8, 1.2, d + .8), x - w / 2 + 8, h, z, 0xf3f1ec); };
  pod(34, 34, 17, 'tTeal'); put(M.flat, box(1.2, 5, 34), -25.6, 2.6, 34, 0x2a3540); for (let i = 0; i < 6; i++) shopGround(-24.95, 20 + i * 5.6, 5.4, 1, ['คาเฟ่ลำพู', 'สตูดิโอสีน้ำ', 'ร้านหนังสือ', 'ชานมไข่มุก', 'เสื้อวินเทจ', 'แผ่นเสียง'][i], [0xe86a4a, 0x2f8f86, 0xe9b038, 0x8f5bb5, 0x3c77c2, 0xd9486e][i]);
  meshes.push(led(-25.6, 11, 40, Math.PI / 2, 13, 8, 0), led(-29, 12.5, 16.6, 0, 7, 7, 1));
  pod(-2, 30, 22, 'tConc'); for (let i = 0; i < 5; i++) shopGround(-25.95, -14.6 + i * 5.8, 5.6, 1, ['ข้าวมันไก่', 'สุกี้หม้อไฟ', 'รองเท้าผ้าใบ', 'กล้องฟิล์ม', 'ขนมปังสังขยา'][i], [0x3c9a63, 0xd9482f, 0x3c77c2, 0xe9b038, 0xe06a9a][i]);
  meshes.push(led(-25.7, 14, -3, Math.PI / 2, 17, 10, 2));
  put(M.sign, signGeo(13, 3.2, textSign([['สยามสแควร์']], '#1b3f9c', '#ffffff', '#ff4b8b'), 40), -25.6, 19.4, 34, 0xffffff, Math.PI / 2);
  pod(-34, 24, 15, 'tCream'); for (let i = 0; i < 4; i++) shopGround(-25.95, -43 + i * 5.8, 5.6, 1, ['ผัดไทยกุ้งสด', 'นวดแผนไทย', 'ผ้าไหมไทย', 'น้ำเต้าหู้'][i], [0xe9a038, 0x2f8f86, 0xa04a9a, 0x6aa84f][i]);
  pod(68, 28, 20, 'tBlue'); pod(104, 36, 16, 'tConc');
  wall(-60, -25.4, -48, 130, 16);
  [[-52, 40, 20, 22, 62, 'tBlue', 1], [-58, 4, 20, 20, 84, 'tDeep', 1], [-52, -30, 18, 18, 52, 'tCream', 2], [-60, 84, 24, 24, 74, 'tTeal', 3], [-86, -24, 22, 22, 66, 'tConc', 3], [-88, 24, 22, 24, 90, 'tBlue', 1]].forEach(a => tower(...a)); pixelTower(-84, -50, 22, 104);
  // ป้ายหัวมุมแบบในเมือง
  at(-10.2, 0, 7.5, 0, () => { put(M.paint, cyl(.17, .22, 7.6, 10), 0, 3.8, 0, 0x22303c); put(M.paint, rbox(2.9, 3.9, .3, .2), 0, 7, 0, 0xffffff); const g = signGeo(2.6, 3.6, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#1d57c4'); r.addColorStop(1, '#0f2f86'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd35c'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#ffd35c'; g.beginPath(); g.moveTo(w / 2, 24); g.quadraticCurveTo(w / 2 + 4, 62, w / 2 + 22, 80); g.quadraticCurveTo(w / 2 + 50, 104, w / 2 + 54, 122); g.lineTo(w / 2 - 54, 122); g.quadraticCurveTo(w / 2 - 50, 104, w / 2 - 22, 80); g.quadraticCurveTo(w / 2 - 4, 62, w / 2, 24); g.fill(); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `600 54px ${FONT}`; g.fillText('สยาม', w / 2, h * .74, w * .84); g.font = `600 21px ${FONT}`; g.fillStyle = '#ffd35c'; g.fillText('กรุงเทพมหานคร', w / 2, h * .89, w * .84); }, 72); put(M.sign, g, 0, 7, .22); put(M.sign, g, 0, 7, -.22, 0xffffff, Math.PI); }); post(-10.2, 7.5, .4);

  /* รถไฟฟ้า */
  const RL = rails.getLength(), n = Math.floor(RL / 5); for (let i = 0; i < n; i++) { const p = rails.getPointAt((i + .5) / n), t = rails.getTangentAt((i + .5) / n), a = Math.atan2(t.x, t.z); at(p.x, 11, p.z, a, () => { put(M.flat, box(7.2, .7, 5.35), 0, 0, 0, 0xd5d2ca); put(M.flat, side([[-1.9, -1.3], [1.9, -1.3], [3.2, -.3], [-3.2, -.3]], 5.3, 0), 0, 0, 0, 0xbdbab2, Math.PI / 2); for (const s of [-1, 1]) { put(M.flat, box(.25, 1.1, 5.4), s * 3.5, .7, 0, 0xe3e0d8); put(M.metal, box(.12, .16, 5.3), s * .75, .43, 0, 0x8a8f94); } }); if (i % 5 === 2) { put(M.flat, cyl(.95, 1.05, 10, 14), p.x, 4.9, p.z, 0xc9c5bc); put(M.flat, box(4.6, 1.3, 2), p.x, 9.2, p.z, 0xc2beb5, a); put(M.leaf, cyl(1.5, 1.6, .7, 14), p.x, .4, p.z, 0x5d9b45); post(p.x, p.z, 1.6); } }

  /* วัด (ขวา) */
  put(M.stone, ubox(74, .2, 84, 4, 4), 57, .07, -7);
  const W0 = 20.5; const seg = (x0, x1, z0, z1) => { const w = Math.max(.9, x1 - x0), d = Math.max(.9, z1 - z0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; put(M.smooth, box(w, 2.3, d), x, 1.15, z, 0xfbf7ee); put(M.smooth, box(w + .25, .3, d + .25), x, .35, z, 0xe9dfcb); put(M.smooth, box(w + .3, .22, d + .3), x, 2.35, z, 0xf1e7d2); const L = Math.max(w, d); for (let i = .7; i < L; i += 1.4) put(M.smooth, side([[-.42, 0], [.42, 0], [.42, .5], [0, .95], [-.42, .5]], .5, .04), w > d ? x0 + i : x, 2.42, w > d ? z : z0 + i, 0xfffaf0, w > d ? Math.PI / 2 : 0); };
  seg(W0, W0, 2, 34); seg(W0, W0, -48, -14.4 - 5.2); seg(W0, W0, -12 + 1.6, 2); seg(W0, 92, 34, 34); seg(W0, 92, -48, -48); wall(W0 - .6, 95, -48.6, 34.6, 2.6);
  // ซุ้มประตู
  at(W0, 0, -15, 0, () => { for (const s of [-1, 1]) { put(M.smooth, box(1.9, 5.6, 1.7), 0, 2.8, s * 3.4, 0xfbf7ee); put(M.goldwork, box(2.1, .5, 1.9), 0, 5.4, s * 3.4); } put(M.smooth, box(1.9, 1.2, 8.4), 0, 6.1, 0, 0xfbf7ee); put(M.goldwork, box(2.2, .35, 8.8), 0, 6.8, 0); for (let i = 0; i < 4; i++) put(i % 2 ? M.goldwork : M.smooth, box(1.9 - i * .32, .9, 6.4 - i * 1.5), 0, 7.4 + i * .9, 0, i % 2 ? undefined : 0xf6e8d8); put(M.gold, lathe([[.8, 0], [.9, .5], [.5, 1.4], [.24, 2.4], [.05, 4.6]], 14), 0, 10.9, 0); put(M.smooth, box(.4, 5.4, 5), .2, 2.7, 0, 0x9c2a1a); for (const z of [-1.3, 1.3]) for (const y of [1.3, 3, 4.5]) put(M.goldwork, box(.45, 1.1, 1.7), .17, y, z); });
  at(17.2, .1, -9.2, -Math.PI / 2, 1.05, () => yak(0x3f9f66, 0x2b5aa8)); at(17.2, .1, -20.8, -Math.PI / 2, 1.05, () => yak(0xd24a3a, 0x2c8c77)); post(17.2, -9.2, 2); post(17.2, -20.8, 2);
  at(47, .1, -15, 0, ubosot); at(38, .1, -38, 0, .95, () => chedi(38)); at(74, .1, 16, 0, () => chedi(26)); at(31, .1, 12, 0, () => prang(17, 3.1)); at(31, .1, 24, 0, () => prang(14, 2.6, 0xe8ddf0)); at(82, .1, -34, 0, () => prang(30, 5.5)); at(64, .1, 27, Math.PI / 2, .5, ubosot);
  for (const [x, z] of [[24.5, 4], [25, 29], [44, 10], [52, 20], [24.5, -42], [60, -41], [40, 27]]) tree(x, z, rnd(5, 7), GREEN, false);
  // สวนขวาต้นทาง + ตึกไกล
  for (let i = 0; i < 7; i++) tree(26 + i * 7, 42 + rnd(10), rnd(7, 10), i % 3 ? GREEN : GOLDT, false); wall(20, 95, 35, 130);
  for (const [x, z, h, k] of [[40, 78, 34, 'tCream'], [66, 76, 46, 'tConc'], [38, 112, 30, 'tBlue']]) tower(x, z, 20, 20, h, k, 3);
  [[120, 10, 26, 26, 72, 'tBlue', 1], [130, -40, 24, 24, 96, 'tDeep', 1], [128, 60, 26, 26, 60, 'tTeal', 3], [112, -84, 22, 22, 58, 'tCream', 2], [155, -10, 30, 30, 110, 'tConc', 1]].forEach(a => tower(...a));

  /* เสาชิงช้า */
  at(0, 0, -75, 0, giantSwing); post(0, -75, 7.2);
  for (const s of [-1, 1]) { for (const z of [-54, -96]) { const x = s * 42; put(M.tCream, ubox(30, 14, 11, 18, 20), x, 7, z, 0xfff0dc); put(M.roofRed, side([[-6.6, 0], [6.6, 0], [0, 4]], 31, .05), x, 14, z, 0xffffff, Math.PI / 2); for (let i = 0; i < 8; i++) put(M.smooth, cyl(.3, .34, 4.4, 10), x - 12.5 + i * 3.6, 2.3, z + (z > -75 ? -6.2 : 6.2), 0xfff8ea); put(M.smooth, box(30, .5, 2.2), x, 4.6, z + (z > -75 ? -6.2 : 6.2), 0xf2dfc0); wall(x - 15.5, x + 15.5, z - 7, z + 7, 14); } for (const z of [-62.5, -87.5]) { palm(s * 20.5, z, 7.5); palm(s * 27, z, 9); } }
  wall(-62, -58, -110, -40); wall(58, 62, -110, -40);
  for (const [x, z] of [[-19, -57], [19, -57], [-19, -93], [19, -93]]) flag(x, 5.3, z, .4, 1.1), put(M.metal, cyl(.06, .08, 6.2, 8), x, 3.1, z), post(x, z, .2);

  /* เยาวราช */
  const names = ['ทองคำเยาวราช', 'ใบชาตรามังกร', 'บะหมี่เกี๊ยวกุ้ง', 'ยาจีนตงเฮง', 'ขนมเปี๊ยะ', 'เกาลัดคั่ว', 'ข้าวต้มปลา', 'ร้านโคมแดง', 'เป็ดย่าง', 'น้ำแข็งไส', 'ของแห้ง', 'หยกมงคล', 'กระเพาะปลา', 'ซาลาเปา', 'ร้านนาฬิกา', 'โรงแรมไชน่า'];
  const V1 = [[['金', 1], ['ทอง', 1], ['行', 1]], [['茶', 1], ['ชา', 1], ['莊', 1]], [['麵', 1], ['หมี่', 1]], [['藥', 1], ['ยา', 1], ['行', 1]], [['餅', 1], ['ขนม', 1]], [['福', 1], ['ฮก', 1]], [['粥', 1], ['ข้าว', 1], ['ต้ม', 1]], [['囍', 1], ['มงคล', 1]]], BG = [['#b3151a', '#ffe066'], ['#0e5b3a', '#ffe9a8'], ['#1a2f7a', '#7ff0ff'], ['#7a1060', '#ffb3e6'], ['#c9470f', '#fff1b8'], ['#151515', '#ff5a4a']], PA = [0xf6d6a8, 0xf4b8a4, 0xbfe0d2, 0xf7e7b0, 0xc9d9ee, 0xf0c7cf, 0xffeedd, 0xdcc9e6];
  let q = 0; for (const s of [-1, 1]) for (let i = 0; i < 15; i++) { const z = -103.5 - i * 4.8, h = [12.5, 14.5, 11, 16][(i * 3 + (s > 0 ? 1 : 0)) % 4], x = s * 14; const dir = -s;
    const g = new THREE.BoxGeometry(12, h - 3.6, 4.7), u = g.attributes.uv; put(M.shop[(i + q) % 3], g, x + s * 6, 3.6 + (h - 3.6) / 2, z, PA[(i * 3 + q) % 8]); put(M.flat, box(12, 3.6, 4.75), x + s * 6, 1.8, z, 0x8d7a68); put(M.flat, box(12.5, .5, 4.8), x + s * 6, h + .1, z, 0xfff3df); put(M.flat, box(.4, 1.1, 4.6), x + s * .2, h + .8, z, PA[(i * 3 + q) % 8]); if (i % 3 === 1) put(M.metal, cyl(.8, .8, 1.8, 14), x + s * 5, h + 1.3, z);
    shopGround(x - s * .02, z, 4.7, dir, names[(i * 7 + q * 5) % 16], pick([0xd23b2f, 0x2f7d5d, 0x2f66ad, 0xe59a2c]));
    if (i % 4 !== 3) { const [b, f] = BG[(i + q * 2) % 6], k = V1[(i + q * 3) % 8], w = rnd(1.5, 2), hh = k.length * w * .98; hangSign(x, 6.2 + hh / 2 + (i % 3) * 1.1, z + 1.6, dir, w, hh, k, b, f); } if (i === 14) q++;
  }
  wall(-30, -14, -176, -101, 12); wall(14, 30, -176, -101, 12);
  hangSign(-14, 9.5, -109, 1, 5, 2.4, [['เยาวราช', 1.3], ['耀華力路', .8]], '#a50f14', '#ffe066'); 
  for (const z of [-112, -124, -136, -148, -160]) { const pts = [V(-13.8, 9, z), V(0, 7.2, z), V(13.8, 9, z)]; put(M.flat, tube(pts, .025, 14, 4), 0, 0, 0, 0x221111); for (let i = 1; i < 12; i++) { const t = i / 12, x = -13.8 + 27.6 * t, y = 9 - 1.8 * (1 - (2 * t - 1) ** 2) - .5; put(M.glow, sph(.36, 12, 8), x, y, z, i % 2 ? 0xe8291c : 0xf5761e, 0, [1, .85, 1]); put(M.gold, cyl(.16, .16, .08, 8), x, y + .32, z); put(M.cloth, cyl(.03, .06, .4, 5), x, y - .48, z, 0xffc93a); } }
  for (let z = -104; z > -176; z -= 18) { pole(-9, z); if (z - 18 > -176) wires(-9, z, z - 18); }
  [['ก๋วยจั๊บ', 11.2, -113, '#c8331f'], ['หมูสะเต๊ะ', 11.2, -129, '#d98417'], ['ลูกชิ้นปิ้ง', -11.4, -120, '#2b7a4b'], ['ทุเรียน', 11.2, -146, '#4f8a22'], ['ชาเย็น', -11.4, -142, '#d8651c'], ['ข้าวเหนียวมะม่วง', -11.4, -160, '#d99a10'], ['น้ำส้มคั้น', 11.2, -163, '#e0781a']].forEach(([a, x, z, c]) => cart(x, z, x > 0 ? -dummyUp : dummyUp, a, c)); cart(-11, -26, dummyUp, 'โรตี', '#c0392b'); cart(-11, 24, dummyUp, 'มะพร้าวเย็น', '#2f8a5a');
  [[-46, -130, 22, 24, 34, 'tConc', 3], [48, -128, 24, 24, 40, 'tCream', 3], [-52, -162, 20, 20, 48, 'tTeal', 3], [56, -160, 20, 22, 30, 'tConc', 3], [-90, -120, 26, 26, 70, 'tDeep', 1], [92, -130, 26, 26, 82, 'tBlue', 1]].forEach(a => tower(...a));

  /* ริมเจ้าพระยา */
  wall(-62, 62, -260, -198.6, .9); wall(-64, -58, -200, -170); wall(58, 64, -200, -170); wall(-60, -30, -176, -170); wall(30, 60, -176, -170);
  for (let x = -58; x <= 58; x += 2) { put(M.smooth, lathe([[.16, 0], [.18, .1], [.08, .25], [.16, .55], [.08, .8], [.16, .9]], 10), x, .15, -198.4, 0xfaf4e6); if (x % 8 === 0) { put(M.smooth, box(.5, 1.3, .5), x, .75, -198.4, 0xfaf4e6); put(M.gold, sph(.24), x, 1.55, -198.4); } } put(M.smooth, box(118, .16, .42), 0, 1.1, -198.4, 0xfaf4e6); put(M.flat, box(200, 4, 1), 0, -2.1, -200, 0xa59c8d);
  for (const s of [-1, 1]) { for (const x of [18, 28, 38, 50]) tree(s * x, -184 - (x % 3), rnd(6, 8), x % 4 ? PINK : GREEN); for (const x of [14, 34]) lamp(s * x, -195, -s); }
  // ศาลาริมน้ำ
  at(27, .15, -192.5, 0, () => { put(M.stone, ubox(8, .4, 7, 4, 4), 0, .2, 0); for (const x of [-3, 3]) for (const z of [-2.5, 2.5]) put(M.goldwork, cyl(.2, .22, 3.6, 10), x, 2.2, z); at(0, 4, 0, 0, .42, () => { }); for (let i = 0; i < 3; i++) put(M.roofRed, side([[-4.6 + i * .9, 0], [4.6 - i * .9, 0], [1, 1.6], [0, 2.8], [-1, 1.6]], 9 - i * 2.4, .05), 0, 4 + i * .6, 0, 0xffffff, Math.PI / 2); for (const s of [-1, 1]) put(M.gold, tube([V(s * 2.2, 7.6, 0), V(s * 2.7, 8, 0), V(s * 2.5, 9, 0)], .09, 8, 5)); }); wall(23, 31, -196, -189, 3);
  // ฝั่งธน
  put(M.leaf, ubox(420, 4, 90, 9, 9), 0, -1.2, -345, 0x6c9a52); put(M.flat, box(420, 3, 2), 0, -1, -299, 0xb7ad9c);
  at(10, .8, -326, 0, watArun); for (let i = 0; i < 60; i++) { const x = rnd(-190, 190); if (Math.abs(x - 10) < 52) continue; tree(x, -302 - rnd(14), rnd(8, 14), GREEN, false); if (i % 3 === 0) { const h = rnd(6, 12); put(M.flat, box(12, h, 9), x, h / 2, -326, pick(PA)); put(M.roofRed, side([[-5.5, 0], [5.5, 0], [0, 3.4]], 13, .05), x, h, -326, 0xffffff, Math.PI / 2); } }
  for (let i = 0; i < 34; i++) { const a = rnd(Math.PI * 2), r = rnd(330, 420), x = Math.cos(a) * r, z = -90 + Math.sin(a) * r; if (Math.abs(x - 10) < 110 && z < -200) continue; tower(x, z, rnd(20, 34), rnd(20, 34), rnd(50, 150), pick(T), 3); }
  // สะพานขึง
  at(-150, 0, -250, 1.25, () => { put(M.flat, box(13, 1.6, 180), 0, 13, 0, 0xd9d4c8); put(M.flat, side([[-3, 0], [3, 0], [1, 78], [-1, 78]], 4, .2), 0, 0, 0, 0xf1e6c8); for (let i = 1; i < 13; i++) for (const s of [-1, 1]) put(M.gold, tube([V(0, 76 - i * 2.4, 0), V(0, 14, s * i * 7)], .16, 1, 4)); });

  /* ต้นไม้ ไฟ ธง ตลอดทาง */
  for (let z = 52, i = 0; z > -46; z -= 11, i++) { if (Math.abs(z + 15) > 9 && z !== 19) tree(10.3, z, rnd(6, 7.5), i % 3 === 1 ? GOLDT : PINK); lamp(-9.3, z - 5, 1); if (Math.abs(z - 5 + 15) > 8) lamp(9.3, z - 5, -1); }
  for (let z = -112; z > -174; z -= 15) lamp(9, z - 5, -1); for (let i = 0; i < 6; i++) flag(-9.4, 5.2, 38 - i * 14, Math.PI, .8);
  // ทางลาดกระโดด
  const ramp = (x, z, w = 3.4, l = 4.6, h = 1.35) => { ramps.push({ x, z, w, l, h }); put(M.smooth, side([[l / 2, 0], [-l / 2, 0], [-l / 2, h]], w, .01), x, .01, z, 0xe08a3c); for (let i = 0; i < 3; i++) put(M.flat, box(w * .7, .03, .3), x, h * (.25 + i * .25) + .05, z + l / 2 - l * (.25 + i * .25), 0xfff1c0, [Math.atan(h / l), 0, 0]); for (const s of [-1, 1]) put(M.paint, side([[l / 2, 0], [-l / 2, 0], [-l / 2, h + .1], [l / 2, .1]], .12, .02), x + s * w / 2, .01, z, 0x1e6f78); };
  ramp(3.4, 2); ramp(-3.4, -32); ramp(3.4, -118); ramp(-3.2, -152); ramp(-16, -75);
  // ท้ายถนน
  for (let i = 0; i < 9; i++) { put(M.smooth, box(1.7, .9, .3), -7.2 + i * 1.8, .5, 60, i % 2 ? 0xffffff : 0xe2532b); } wall(-26, 20, 59.5, 62, 1);

  flush(G); for (const m of meshes) G.add(m); sealAtlas(); G.traverse(o => { o.matrixAutoUpdate = false; if (o.isMesh) o.updateMatrix(); }); return G;
}
function flip(g) { const i = g.index; if (i) return g; const c = g.clone(); for (const k in c.attributes) { const a = c.attributes[k], s = a.itemSize; for (let f = 0; f < a.count; f += 3) for (let j = 0; j < s; j++) { const t = a.array[(f + 1) * s + j]; a.array[(f + 1) * s + j] = a.array[(f + 2) * s + j]; a.array[(f + 2) * s + j] = t; } } return c; }

/* ---- แม่น้ำ ---- */
export function buildRiver(scene) {
  const S = 256, H = new Float32Array(S * S); for (let k = 0; k < 26; k++) { const fx = Math.round(rnd(-9, 9)), fy = Math.round(rnd(2, 16)), ph = rnd(6.28), a = 1 / (2 + Math.hypot(fx, fy)); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) H[y * S + x] += a * Math.sin((x * fx + y * fy) / S * 6.2832 + ph); }
  const t = tex(cv(S, S, g => { const d = g.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], b = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], i = (y * S + x) * 4; d.data[i] = 128 - a * 260; d.data[i + 1] = 128 - b * 260; d.data[i + 2] = 255; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }), false); t.repeat.set(26, 8);
  const m = new THREE.MeshStandardMaterial({ color: 0x3d6a66, roughness: .12, metalness: .35, normalMap: t, normalScale: new THREE.Vector2(.55, .55), envMapIntensity: 1.1 }); const r = new THREE.Mesh(new THREE.PlaneGeometry(700, 102), m); r.rotation.x = -Math.PI / 2; r.position.set(0, -1.5, -249.5); scene.add(r); return t;
}
