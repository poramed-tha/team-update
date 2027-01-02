// สถาปัตยกรรมไทย: อุโบสถ เจดีย์ ปรางค์ ยักษ์ เสาชิงช้า
import { THREE, M, V, at, put, box, cyl, sph, cone, lathe, tube, ubox, side, wall, post, rnd } from './lib.js';
const GOLD = undefined;

const prof = (t, h) => h * ((1 - t) * .55 + (1 - t) ** 2 * .45);
function strip(mat, x0, x1, t0, t1, w, h, s) {
  const n = 6, p = [], u = [], ix = [];
  for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; for (const x of [x0, x1]) { p.push(x, prof(t, h), s * w / 2 * t); u.push(x / 2.6, (1 - t) * Math.hypot(w / 2, h) / 2.6); } }
  for (let i = 0; i < n; i++) { const a = i * 2; s > 0 ? ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); put(mat, g);
}
// หลังคาจั่วซ้อน สันตามแกน x
function gable(len, w, h, { chofa = true, ped = true } = {}) {
  const L = len / 2;
  for (const s of [-1, 1]) {
    strip(M.roofRed, -L + 1, L - 1, 0, .84, w, h, s); strip(M.roofGreen, -L, -L + 1, 0, 1, w, h, s); strip(M.roofGreen, L - 1, L, 0, 1, w, h, s); strip(M.roofGreen, -L + 1, L - 1, .84, 1, w, h, s);
    put(M.goldwork, box(len, .22, .2), 0, 0, s * w / 2);
  }
  put(M.goldwork, box(len, .35, .3), 0, h + .05, 0);
  for (const e of [-1, 1]) {
    for (const s of [-1, 1]) {
      const pts = []; for (let i = 0; i <= 8; i++) pts.push(V(e * (L + .05), prof(i / 8, h) + .1, s * w / 2 * i / 8));
      put(M.gold, tube(pts, .2, 14, 6));
      const k = Math.round(w * .85); for (let i = 1; i < k; i++) { const t = i / k; put(M.gold, cone(.17, .6, 5), e * (L + .05), prof(t, h) + .45, s * w / 2 * t, GOLD, [s * .55, 0, 0]); }
      // หางหงส์
      put(M.gold, tube([V(e * (L + .05), .1, s * w / 2), V(e * (L + .1), .15, s * (w / 2 + .5)), V(e * (L + .1), .8, s * (w / 2 + .75)), V(e * (L + .1), 1.3, s * (w / 2 + .45))], .13, 10, 5));
    }
    if (chofa) put(M.gold, tube([V(e * L, h, 0), V(e * (L + .55), h + .55, 0), V(e * (L + .25), h + 1.4, 0), V(e * (L + .75), h + 2.3, 0), V(e * (L + .55), h + 3.3, 0)], .15, 16, 6)), put(M.gold, cone(.14, .8, 6), e * (L + .5), h + 3.55, 0);
    if (ped) {
      const sp = new THREE.Shape(); sp.moveTo(0, h); for (let i = 1; i <= 8; i++) sp.lineTo(w / 2 * i / 8, prof(i / 8, h)); for (let i = 8; i >= 0; i--) sp.lineTo(-w / 2 * i / 8, prof(i / 8, h));
      const g = new THREE.ShapeGeometry(sp), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, p.getY(i) / h);
      put(M.pediment, g, e * (L - .35), 0, 0, 0xffffff, e * Math.PI / 2);
    }
  }
}

export function ubosot() {
  // ฐาน
  put(M.stone, ubox(46, 1, 27, 4, 4), 0, .5, 0); put(M.stone, ubox(43, 1, 24, 4, 4), 0, 1.5, 0); put(M.goldwork, box(43.2, .18, 24.2), 0, 1.95, 0);
  for (let i = 0; i < 5; i++) put(M.stone, ubox(1.2, 2 - i * .4, 7, 4, 4), -22 - i * .9, 1 - i * .2, 0);
  // ตัวอาคาร
  put(M.mosaic, ubox(32, 9.5, 12, 3, 3), 0, 6.7, 0); put(M.goldwork, ubox(32.5, .9, 12.5, 2, 2), 0, 2.5, 0); put(M.goldwork, ubox(32.6, .8, 12.6, 2, 2), 0, 11, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) at(-12.5 + i * 5, 2, s * 6.1, 0, () => {
    put(M.goldwork, box(2.4, 5.4, .4), 0, 2.9, 0); put(M.dark, box(1.5, 4.2, .5), 0, 2.7, 0, 0x6b2a12); put(M.goldwork, cone(1.6, 2.6, 4), 0, 6.7, 0, GOLD, Math.PI / 4, [1, 1, .3]); put(M.gold, cone(.2, 1.4, 6), 0, 8.4, 0);
  });
  for (const z of [-3.6, 0, 3.6]) at(-16.1, 2, z, 0, () => { const k = z ? 1 : 1.25; put(M.goldwork, box(.4, 5.6 * k, 2.5), 0, 2.8 * k, 0); put(M.dark, box(.5, 4.4 * k, 1.5), 0, 2.5 * k, 0, 0x7a2412); put(M.goldwork, cone(1.5, 2.6, 4), 0, 6.6 * k, 0, GOLD, Math.PI / 4, [.3, 1, 1]); });
  // เสาพาไล
  const col = (x, z) => { put(M.smooth, box(1.05, 9.2, 1.05), x, 6.6, z, 0xfaf6ee); put(M.goldwork, box(1.35, .6, 1.35), x, 2.4, z); put(M.goldwork, cyl(1, .6, 1.3, 4), x, 10.8, z, GOLD, Math.PI / 4); };
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) col(-19 + i * 4.75, s * 9.6);
  for (const z of [-5.6, -1.9, 1.9, 5.6]) for (const s of [-1, 1]) col(s * 19, z);
  // หลังคา: ชายคารอบ + จั่วซ้อน 3 ตับ
  at(0, 11.4, 0, 0, () => { gable(43, 24, 5.4, { chofa: false, ped: false }); });
  at(0, 13.4, 0, 0, () => gable(41.5, 16.5, 8));
  at(0, 15, 0, 0, () => gable(33, 15.4, 8.3));
  at(0, 16.6, 0, 0, () => gable(23, 14.2, 8.6));
}

export function chedi(h = 38) {
  const k = h / 38; at(0, 0, 0, 0, k, () => {
    put(M.stone, ubox(22, 1.6, 22, 4, 4), 0, .8, 0); put(M.smooth, cyl(9.8, 10.4, 1.4, 8), 0, 2.3, 0, 0xf6efe0);
    for (let i = 0; i < 3; i++) put(M.gold, cyl(9 - i * .7, 9.4 - i * .7, 1.1, 40), 0, 3.5 + i * 1.1, 0);
    put(M.goldwork, lathe([[7.6, 6.2], [7.9, 6.6], [7.4, 7.2], [7.5, 7.6], [6.9, 8], [6.5, 9.4], [6, 11.4], [5.4, 13.4], [4.4, 15.2], [3.3, 16.3], [2.9, 16.6]], 56));
    put(M.gold, box(4.6, 2, 4.6), 0, 17.4, 0); put(M.gold, box(5.2, .4, 5.2), 0, 18.5, 0); put(M.gold, cyl(1.5, 1.5, 1.6, 16), 0, 19.4, 0);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; put(M.gold, cyl(.16, .16, 1.6, 6), Math.cos(a) * 1.95, 19.4, Math.sin(a) * 1.95); }
    const r = []; for (let i = 0; i < 18; i++) { const t = i / 18, y = 20.2 + t * 9, a = 2.3 * (1 - t) + .5 * t; r.push([a * .78, y], [a, y + .17], [a * .98, y + .33], [a * .76, y + .48]); }
    put(M.gold, lathe(r, 28)); put(M.gold, lathe([[.5, 29.2], [.62, 30], [.34, 32], [.14, 36], [.03, 38]], 16)); put(M.gold, sph(.32), 0, 35.4, 0);
  });
}

// ปรางค์ย่อมุม: ผิวลายกระเบื้องสี
export function prang(h, r, base = 0xe3d6bc) {
  const A = 72, H = 90, p = [], n = [], c = [], ix = [], col = new THREE.Color(), pal = [0xd8806a, 0x6fa58c, 0xe2b456, 0x7f9cc4].map(x => new THREE.Color(x)), b = new THREE.Color(base);
  for (let j = 0; j <= H; j++) {
    const t = j / H; let R = t < .42 ? r * (1 - t / .42 * .58) : r * .42 * (1 - ((t - .42) / .58) ** 2.4 * .92);
    const st = t < .42 ? Math.floor(t / .42 * 5) / 5 : 0; if (t < .42) R = r * (1 - st * .58) * (1.03 - ((t / .42 * 5) % 1) * .1); R *= 1 + .022 * (j % 3 === 0 ? 1 : j % 3 === 1 ? .3 : -.6);
    for (let i = 0; i <= A; i++) {
      const a = i / A * Math.PI * 2, q = Math.abs(((a / (Math.PI / 2)) % 1) - .5) * 2, sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), k = Math.min(sq, 1.1 + .1 * Math.round(Math.cos(q * 12))) * (1 + .014 * (i % 3 ? 1 : -1));
      p.push(Math.cos(a) * R * k, t * h, Math.sin(a) * R * k); n.push(0, 0);
      col.copy(b); if (j % 3 !== 2 && i % 4) col.lerp(pal[(i + j) % 4], .85); if (j % 3 === 2) col.multiplyScalar(.55); c.push(col.r, col.g, col.b);
    }
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, d = a + A + 1; ix.push(a, d, a + 1, a + 1, d, d + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(n, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals();
  put(M.smooth, g); put(M.gold, cone(r * .05, h * .1, 6), 0, h * 1.04, 0); for (const a of [0, 1, 2, 3]) put(M.gold, cone(r * .03, h * .06, 5), Math.cos(a * 1.57) * r * .06, h * 1.02, Math.sin(a * 1.57) * r * .06, GOLD, [Math.sin(a * 1.57) * .5, 0, -Math.cos(a * 1.57) * .5]);
}
export function watArun() {
  put(M.smooth, box(64, 3, 50), 0, 1.5, 0, 0xe9e0d0); put(M.smooth, box(50, 3, 42), 0, 4, 0, 0xf1e8d8);
  at(0, 5, 0, 0, () => prang(66, 15)); for (const x of [-1, 1]) for (const z of [-1, 1]) at(x * 20, 5, z * 16, 0, () => prang(27, 5.4));
  for (const s of [-1, 1]) at(s * 42, 2, 14, Math.PI / 2, .55, ubosot);
}

// ยักษ์ทวารบาล
export function yak(skin, cloth) {
  put(M.stone, ubox(3.2, 1.3, 3.2, 4, 4), 0, .65, 0); put(M.goldwork, box(2.8, .25, 2.8), 0, 1.4, 0);
  at(0, 1.5, 0, 0, () => {
    for (const s of [-1, 1]) {
      put(M.smooth, rb(.62, .35, 1), s * .55, .17, .15, 0xd9452e); put(M.gold, cone(.16, .5, 6), s * .55, .35, .75, GOLD, [1, 0, 0]);
      put(M.smooth, cyl(.42, .3, 1.5, 12), s * .52, 1.05, 0, cloth); for (const y of [.5, .9]) put(M.gold, cyl(.38, .38, .12, 12), s * .52, y, 0);
      // ไหล่ แขน
      put(M.goldwork, sph(.48, 14, 10), s * 1.02, 3.75, 0); put(M.gold, cone(.26, .7, 6), s * 1.35, 4.15, 0, GOLD, [0, 0, -s * .8]);
      put(M.smooth, tube([V(s * 1.05, 3.6, 0), V(s * 1.3, 2.9, .2), V(s * .75, 2.55, .85), V(s * .2, 2.6, 1.1)], .26, 12, 8), 0, 0, 0, cloth);
      put(M.smooth, sph(.27, 10, 8), s * .16, 2.62, 1.12, skin); put(M.gold, cyl(.32, .32, .2, 10), s * .8, 2.58, .8, GOLD, [1.2, 0, .8]);
    }
    put(M.goldwork, lathe([[1.25, 1.35], [1.1, 1.9], [.82, 2.3], [.8, 2.45]], 20)); put(M.smooth, box(.6, 1.5, .12), 0, 1.5, 1.02, 0xc9302c, [-.12, 0, 0]); put(M.goldwork, box(.35, 1.4, .16), 0, 1.5, 1.05, GOLD, [-.12, 0, 0]);
    put(M.smooth, lathe([[.78, 2.3], [.95, 2.9], [1.08, 3.5], [.9, 3.95], [.35, 4.15]], 20), 0, 0, 0, cloth, 0, [1, 1, .8]); put(M.goldwork, sph(.5, 14, 10), 0, 3.3, .42, GOLD, 0, [1.1, 1.2, .7]); put(M.goldwork, lathe([[1, 3.6], [.75, 3.98], [.4, 4.15]], 20), 0, .04, 0);
    // กระบอง
    put(M.gold, cyl(.13, .24, 3.6, 8), 0, 1.5, 1.2); put(M.gold, sph(.25), 0, 3.35, 1.2);
    // หัว
    at(0, 4.15, .05, 0, () => {
      put(M.smooth, sph(.78, 22, 16), 0, .7, 0, skin, 0, [1, .95, .95]);
      for (const s of [-1, 1]) {
        put(M.smooth, sph(.2, 12, 10), s * .3, .85, .62, 0xffffff); put(M.smooth, sph(.1, 10, 8), s * .3, .84, .78, 0x1a1010); put(M.gold, tube([V(s * .08, 1, .76), V(s * .3, 1.16, .7), V(s * .56, 1, .58)], .06, 8, 5));
        put(M.smooth, cone(.06, .24, 6), s * .28, .46, .76, 0xffffff); put(M.smooth, sph(.2, 10, 8), s * .42, .58, .55, skin); put(M.goldwork, cone(.24, .8, 5), s * .82, .85, 0, GOLD, [0, 0, -s * .35], [1, 1, .5]);
      }
      put(M.smooth, sph(.17, 10, 8), 0, .7, .78, skin, 0, [1.3, .8, .8]); put(M.smooth, tube([V(-.42, .46, .64), V(0, .34, .78), V(.42, .46, .64)], .075, 10, 6), 0, 0, 0, 0xc42420); for (let i = -2; i <= 2; i++) put(M.smooth, box(.09, .1, .05), i * .12, .42, .8, 0xffffff);
      put(M.goldwork, cyl(.8, .84, .28, 20), 0, 1.2, 0); const r = []; for (let i = 0; i < 6; i++) { const a = .74 - i * .11; r.push([a, 1.3 + i * .24], [a + .05, 1.4 + i * .24], [a - .05, 1.52 + i * .24]); } put(M.gold, lathe(r, 18)); put(M.gold, cone(.16, 1.2, 8), 0, 3.25, 0);
      for (let i = 0; i < 9; i++) { const a = (i - 4) * .32; put(M.gold, cone(.12, .42, 5), Math.sin(a) * .78, 1.52, Math.cos(a) * .78); }
    });
  });
}
const rb = (w, h, d) => box(w, h, d);

export function giantSwing() {
  const R = 0xb3271e;
  put(M.stone, cyl(6.6, 7, .5, 48), 0, .25, 0); put(M.stone, cyl(5.4, 5.8, .5, 48), 0, .7, 0);
  for (const s of [-1, 1]) {
    put(M.stone, box(3, .8, 4.4), s * 3.6, 1.2, 0);
    put(M.smooth, cyl(.42, .62, 19, 16), s * 2.9, 10.6, 0, R, [0, 0, s * .045]); for (const z of [-1, 1]) put(M.smooth, cyl(.26, .36, 12, 12), s * 3.35, 7, z * 1.05, R, [-z * .1, 0, s * .09]);
    put(M.goldwork, cyl(.66, .72, .5, 16), s * 3.3, 2, 0); put(M.gold, cone(.35, 1.4, 8), s * 2.5, 20.6, 0);
  }
  for (const [y, w] of [[17.6, 7], [18.9, 7.6]]) { put(M.smooth, box(w, .55, .55), 0, y, 0, R); }
  const sp = new THREE.Shape(); sp.moveTo(-4.4, 0); sp.quadraticCurveTo(-4.1, .8, -2.4, 1); sp.quadraticCurveTo(-1, 1.2, 0, 2.5); sp.quadraticCurveTo(1, 1.2, 2.4, 1); sp.quadraticCurveTo(4.1, .8, 4.4, 0); sp.closePath();
  const g = new THREE.ExtrudeGeometry(sp, { depth: .35, bevelSize: .06, bevelThickness: .06, curveSegments: 10 }); put(M.smooth, g, 0, 19.1, -.17, R); put(M.gold, cone(.2, 1.3, 8), 0, 22, 0);
  for (const s of [-1, 1]) put(M.gold, tube([V(s * 4.2, 19.1, 0), V(s * 4.9, 19.5, 0), V(s * 5, 20.3, 0)], .12, 8, 5));
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; put(M.leaf, sph(.45, 8, 6), Math.cos(a) * 6.1, .75, Math.sin(a) * 6.1, [0xf0b429, 0xe8792b, 0x3f8d46][i % 3]); }
}
