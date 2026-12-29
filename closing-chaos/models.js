// ตัวสร้างโมเดล: รวมชิ้นส่วนหลายชิ้นเป็น mesh เดียวด้วยสีต่อจุด เพื่อให้มือถือลื่น
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: 0 });
const MATG = new T.MeshStandardMaterial({ vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: 0 });
const GC = {};
const geo = (k, f) => GC[k] || (GC[k] = f().toNonIndexed());
class B {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, col, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));
    const nm = new T.Matrix3().getNormalMatrix(m), P = g.attributes.position, N = g.attributes.normal, v = V(), k = new T.Color(col);
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(k.r, k.g, k.b);
    }
    return this;
  }
  box(w, h, d, col, x, y, z, rx, ry, rz) { return this.add(geo('b', () => new T.BoxGeometry(1, 1, 1)), col, x, y, z, w, h, d, rx, ry, rz); }
  cyl(r, h, col, x, y, z, rx, ry, rz, top = 1) { return this.add(geo('c' + top, () => new T.CylinderGeometry(top, 1, 1, 18)), col, x, y, z, r, h, r, rx, ry, rz); }
  sph(r, col, x, y, z, sx = 1, sy = 1, sz = 1, rx, ry, rz) { return this.add(geo('s', () => new T.SphereGeometry(1, 18, 14)), col, x, y, z, r * sx, r * sy, r * sz, rx, ry, rz); }
  tor(r, t, col, x, y, z, rx, ry, rz, arc = 6.283) { return this.add(geo('t' + t / r + arc, () => new T.TorusGeometry(1, t / r, 8, 22, arc)), col, x, y, z, r, r, r, rx, ry, rz); }
  // ท่อเรียวตามเส้นโค้ง ใช้ทำปอยผม แขน ขา
  tube(a, b, c, r0, col, prof = t => 1 - t ** 1.7, flat = 1, seg = 8) {
    const cv = new T.QuadraticBezierCurve3(a, b, c), rad = 8, fr = cv.computeFrenetFrames(seg), pos = [], idx = [];
    for (let i = 0; i <= seg; i++) { const t = i / seg, p = cv.getPoint(t), r = Math.max(r0 * prof(t), .001);
      const out = p.clone().setY(p.y - .02).normalize(), tan = fr.tangents[i], side = V().crossVectors(tan, out).normalize(), up = V().crossVectors(side, tan).normalize();
      for (let j = 0; j < rad; j++) { const q = j / rad * 6.2832; const u = p.clone().addScaledVector(side, Math.cos(q) * r).addScaledVector(up, Math.sin(q) * r * flat); pos.push(u.x, u.y, u.z); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a0 = i * rad + j, a1 = i * rad + (j + 1) % rad; idx.push(a0, a1, a0 + rad, a1, a1 + rad, a0 + rad); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // กลับด้านถ้าผิวหันเข้าใน
    const c0 = cv.getPoint(0), p0 = V(pos[0], pos[1], pos[2]).sub(c0), n0 = V().fromBufferAttribute(g.attributes.normal, 0);
    if (n0.dot(p0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    return this.add(g.toNonIndexed(), col);
  }
  mesh(mat = MAT, sh = 1) {
    const g = new T.BufferGeometry();
    for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3));
    const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = !!sh; return m;
  }
}
const shade = (c, k) => { const q = new T.Color(c); k < 0 ? q.multiplyScalar(1 + k) : q.lerp(new T.Color('#fff'), k); return '#' + q.getHexString(); };

// ---------- ใบหน้า ----------
const FT = {};
function faceTex(L, ex) {
  const key = JSON.stringify([L.eye, L.hc, L.brow, L.glasses, L.skin, L.mous, L.beard, ex]); if (FT[key]) return FT[key];
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const brow = L.brow || shade(L.hc, -.35), E = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); };
  g.lineCap = g.lineJoin = 'round';
  // แก้มแดง
  for (const x of [112, 400]) { const q = g.createRadialGradient(x, 318, 4, x, 318, 52); q.addColorStop(0, 'rgba(240,96,80,.38)'); q.addColorStop(1, 'rgba(240,96,80,0)'); g.fillStyle = q; g.fillRect(x - 60, 258, 120, 120); }
  for (const s of [-1, 1]) {
    const x = 256 + s * 92, y = 222;
    if (ex === 'happy') { g.strokeStyle = '#2a1712'; g.lineWidth = 15; g.beginPath(); g.arc(x, y + 24, 40, 3.55, 5.87); g.stroke(); }
    else {
      const h = ex === 'shock' ? 82 : ex === 'sad' ? 64 : 78, w = 53;
      E(x, y, w, h); g.fillStyle = '#fff'; g.fill();
      g.save(); E(x, y, w, h); g.clip(); g.fillStyle = 'rgba(120,150,190,.45)'; g.fillRect(x - 60, y - h, 120, 26);
      const k = ex === 'shock' ? .72 : 1; const q = g.createLinearGradient(0, y - 46, 0, y + 52); q.addColorStop(0, '#120a08'); q.addColorStop(.5, L.eye); q.addColorStop(1, shade(L.eye, .35));
      E(x - s * 7, y + 6, 37 * k, 60 * k); g.fillStyle = q; g.fill(); E(x - s * 7, y + 2, 18 * k, 30 * k); g.fillStyle = '#0c0605'; g.fill();
      g.fillStyle = '#fff'; E(x - s * 7 - 9, y - 23, 16, 23); g.fill(); g.globalAlpha = .75; E(x - s * 7 + 13, y + 30, 6, 9); g.fill(); g.restore();
      g.strokeStyle = '#1c0f0c'; g.lineWidth = 12; g.beginPath(); g.ellipse(x, y, w, h, 0, 3.4, 6.02); g.stroke();
    }
    // คิ้ว
    const t = { angry: 24, sad: -22, shock: -6 }[ex] || 7, up = ex === 'shock' ? -20 : 0;
    g.strokeStyle = brow; g.lineWidth = 19; g.beginPath(); g.moveTo(x - s * 46, y - 98 + t + up); g.quadraticCurveTo(x + s * 6, y - 128 + up, x + s * 52, y - 98 - t * .3 + up); g.stroke();
  }
  // จมูก
  g.fillStyle = shade(L.skin, -.16); E(256, 304, 13, 7); g.fill(); g.fillStyle = shade(L.skin, .4); E(256, 292, 7, 7); g.fill();
  // ปาก
  const mouth = (w, h, y) => { g.beginPath(); g.moveTo(256 - w, y); g.quadraticCurveTo(256, y + 14, 256 + w, y); g.quadraticCurveTo(256 + w * .75, y + h, 256, y + h); g.quadraticCurveTo(256 - w * .75, y + h, 256 - w, y); g.closePath(); g.save(); g.clip(); g.fillStyle = '#6d1420'; g.fill(); g.fillStyle = '#e4606a'; E(256, y + h, w * .7, h * .45); g.fill(); g.fillStyle = '#fff'; g.fillRect(256 - w, y - 2, w * 2, 17 + h * .06); g.restore(); g.strokeStyle = '#3a1512'; g.lineWidth = 7; g.stroke(); };
  if (ex === 'happy') mouth(62, 74, 336); else if (ex === 'shock') { E(256, 378, 24, 32); g.fillStyle = '#6d1420'; g.fill(); g.strokeStyle = '#3a1512'; g.lineWidth = 7; g.stroke(); }
  else if (ex === 'sad' || ex === 'angry') { g.strokeStyle = '#3a1512'; g.lineWidth = 10; g.beginPath(); g.moveTo(218, 378); g.quadraticCurveTo(256, 348, 294, 378); g.stroke(); }
  else mouth(46, 42, 346);
  if (L.mous) { g.fillStyle = shade(L.hc, -.1); g.beginPath(); g.moveTo(256, 322); g.bezierCurveTo(300, 312, 330, 338, 340, 356); g.quadraticCurveTo(296, 346, 256, 344); g.quadraticCurveTo(216, 346, 172, 356); g.bezierCurveTo(182, 338, 212, 312, 256, 322); g.fill(); }
  if (L.glasses) { g.strokeStyle = '#23262e'; g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(256 + s * 92 - 66, 138, 132, 166, 54); g.fillStyle = 'rgba(210,235,255,.16)'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(256 + s * 158, 210); g.lineTo(256 + s * 250, 196); g.stroke(); } g.beginPath(); g.moveTo(230, 212); g.quadraticCurveTo(256, 200, 282, 212); g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return FT[key] = t;
}
// ทรงหัว: กรามเรียว แก้มป่องเล็กน้อย
const HR = .4;
function headShape(g) { const P = g.attributes.position; for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const t = Math.max(0, -y / HR); x *= 1 - .22 * t * t; z *= (z > 0 ? .95 - .06 * t : .96); y *= y < 0 ? 1.02 : .96; P.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; }
let HG, FG;
const lockDir = (az, el, r = HR) => V(Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r);

function hair(b, L) {
  const c = L.hc, d = shade(c, -.22), l = '#' + new T.Color(c).multiplyScalar(1.45).getHexString(), pick = i => [c, d, c, l][i % 4], h = L.hair;
  // หมวกผมคลุมกะโหลก
  const cap = geo('cap', () => { const g = new T.SphereGeometry(HR * 1.06, 26, 16, 0, 6.2832, 0, 1.75); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), z = P.getZ(i); if (z > .05 && y < .2) { P.setZ(i, z * .74); P.setX(i, P.getX(i) * .93); P.setY(i, Math.max(y, .17)); } } g.computeVertexNormals(); return g; });
  b.add(cap, d, 0, .015, -.012);
  const L1 = (az, el, len, w, lift, droop, i, fl = .5) => { const a = lockDir(az, el, HR * .98), o = lockDir(az, el, 1); const m = a.clone().addScaledVector(o, len * .55).add(V(0, lift, 0)), e = a.clone().addScaledVector(o, len * .8).add(V(Math.sin(az) * droop * .3, lift * 1.2 - droop, -Math.abs(droop) * .2)); b.tube(a, m, e, w, pick(i), t => (.75 + t * .6) * (1 - t ** 2.2), fl); };
  // ปอยผมหน้า ชี้ลงมาที่หน้าผาก
  const bangs = (n, len, side = 0, w = .078) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, az = u * 1.12; const a = lockDir(az * .82, .98, HR * 1.03), m = lockDir(az, .72, HR * 1.27), e = lockDir(az + side * .3 + (i % 2 ? .05 : -.05), .36 - len * (1 - Math.abs(u) * -.15) * (i % 2 ? 1 : .78), HR * 1.1); b.tube(a, m, e, w, pick(i), t => (.8 + t * .7) * (1 - t ** 2.6), .42); } };
  const sides = len => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const a = lockDir(s * (1.25 + i * .32), .5, HR * 1.02), e = lockDir(s * (1.3 + i * .36), .1, HR * 1.09).add(V(0, -len, .02)); b.tube(a, a.clone().add(e).multiplyScalar(.56), e, .07, pick(i), t => (.9 + t * .3) * (1 - t ** 2.6), .5); } };
  const back = (rows, len, lift, droop) => { let k = 0; for (const [el, n, off] of rows) for (let i = 0; i < n; i++) L1(off + (i / n) * 6.2832, el, len * (.9 + (i % 3) * .1), .1, lift, droop, k++); };
  if (h === 'spiky' || h === 'messy') {
    const m = h === 'messy' ? .7 : 1;
    for (const [z, n, y] of [[.26, 5, 0], [.1, 6, .02], [-.08, 6, 0], [-.24, 5, -.05]]) for (let i = 0; i < n; i++) { const u = i / (n - 1) * 2 - 1, x = u * .33, a = V(x, .36 - .16 * u * u + y - (z < 0 ? .04 : 0), z); const k = i + n; const e = a.clone().add(V(u * .24 * m + .04, .27 * m - Math.abs(u) * .08, -.27 * m)); b.tube(a, a.clone().add(V(u * .1, .17 * m, .02)), e, .1, pick(k), t => (.95 + t * .25) * (1 - t ** 1.45), .6); }
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) L1(2 + i / 5 * 2.28, .42 - r * .3, .2 * m, .1, .03, .07 * r, i + r);
    bangs(7, .2, h === 'messy' ? .5 : .15); sides(.04);
  } else if (h === 'bob' || h === 'long') {
    const n = 13, len = h === 'long' ? .62 : .2; for (let i = 0; i < n; i++) { const az = 1.28 + i / (n - 1) * 3.72, a = lockDir(az, .75, HR * .96), m = lockDir(az, .1, HR * 1.42), e = lockDir(az, 0, HR * (h === 'long' ? 1.0 : .98)).add(V(0, -.26 - len, h === 'long' ? -.05 : 0)); b.tube(a, m, e, .115, pick(i), t => .8 + .35 * Math.sin(t * 3) - t ** 5 * .7, .5); }
    bangs(h === 'long' ? 6 : 8, h === 'long' ? .16 : .12, h === 'long' ? .55 : 0); sides(.1);
  } else if (h === 'pony') { bangs(6, .16, .4); sides(.16); b.sph(.075, L.ac, 0, .22, -.42); for (let i = 0; i < 5; i++) b.tube(V(0, .22, -.42), V((i - 2) * .1, .34, -.74), V((i - 2) * .09, -.3 + Math.abs(i - 2) * .06, -.62), .11, pick(i), t => .5 + 1 * Math.sin(t * 2.6) - t ** 6 * .6, .8); }
  else if (h === 'bun') { bangs(5, .1, .7, .09); sides(.08); b.sph(.17, c, 0, .47, -.1, 1, .85, 1).tor(.12, .03, d, 0, .38, -.1, 1.57); }
  else if (h === 'twin') { bangs(7, .14); sides(.14); for (const s of [-1, 1]) { b.sph(.07, L.ac, s * .33, .25, -.13); for (let i = 0; i < 3; i++) b.tube(V(s * .34, .25, -.13), V(s * (.66 + i * .05), .34 - i * .05, -.18), V(s * (.52 + i * .07), -.3 + i * .08, -.08), .1, pick(i), t => .5 + Math.sin(t * 2.6) - t ** 6 * .6, .8); } }
  else if (h === 'curly') { for (let i = 0; i < 46; i++) { const el = 1.45 - Math.sqrt(i / 46) * 1.55, az = i * 2.4; if (Math.cos(az) > .35 && el < .5) continue; const p = lockDir(az, el, HR * 1.12); b.sph(.115, pick(i), p.x, p.y + .03, p.z - .03); } for (let i = 0; i < 6; i++) { const p = lockDir((i / 5 * 2 - 1) * 1.05, .62, HR * 1.08); b.sph(.09, pick(i), p.x, p.y, p.z); } }
  else if (h === 'slick') { for (let i = 0; i < 9; i++) { const u = i / 4 - 1, a = V(u * .3, .27 - .08 * u * u, .3 - .12 * u * u); b.tube(a, V(u * .4, .54 - .13 * u * u, .1), V(u * .3, .16, -.42), .085, pick(i), t => .9 - t ** 4 * .8, .5); } sides(.02); back([[.05, 0, 0]], 0, 0, 0); for (let i = 0; i < 5; i++) L1(2.2 + i * .47, -.05, .06, .1, 0, .16, i); }
  else if (h === 'capped') { sides(.02); for (let i = 0; i < 6; i++) L1(1.9 + i * .49, 0, .06, .1, 0, .14, i); }
  else { for (let i = 0; i < 7; i++) { const u = i / 6, a = V(-.17, .38, .2 - u * .3); b.tube(a, V(.18, .56, .26 - u * .34), V(.4, .16 - u * .02, .16 - u * .34), .1, pick(i), t => (.8 + t * .4) * (1 - t ** 3), .5); } for (let i = 0; i < 4; i++) { const a = V(-.17, .38, .22 - i * .12); b.tube(a, V(-.36, .4, .22 - i * .14), V(-.4, .1, .13 - i * .14), .08, pick(i), t => (.9 + t * .3) * (1 - t ** 3), .5); } sides(0); for (let i = 0; i < 6; i++) L1(1.9 + i * .49, 0, .06, .1, 0, .14, i); }
}
function makeChar(L, ex = 'smile') {
  const G = new T.Group(), s = L.size || 1, sk = L.skin, part = {}, dk = shade(L.tc, -.14);
  HG = HG || headShape(new T.SphereGeometry(HR, 34, 26)).toNonIndexed();
  FG = FG || headShape(new T.SphereGeometry(HR * 1.006, 26, 26, 1.5708 - .98, 1.96, .72, 1.75));
  let b = new B().add(HG, sk);
  for (const x of [-1, 1]) b.sph(.085, sk, x * .385, -.03, -.03, .55, 1, .85).sph(.05, shade(sk, -.18), x * .418, -.03, -.015, .4, 1, .7);
  hair(b, L.hat ? { ...L, hair: 'capped' } : L);
  if (L.hat) b.add(geo('hat', () => new T.SphereGeometry(HR * 1.2, 22, 10, 0, 6.2832, 0, 1.25)), L.hat, 0, .06, -.02, .98, 1, .98).sph(.3, shade(L.hat, -.2), 0, .19, .4, .95, .09, .75, .15).sph(.03, '#fff', 0, .54, -.02);
  if (L.band) b.tor(HR * 1.07, .035, L.band, 0, .13, 0, 1.45);
  if (L.phones) { b.tor(HR * 1.18, .035, '#f7f7ff', 0, .02, -.02, 0, 0, 0, 3.1416); for (const x of [-1, 1]) b.cyl(.12, .1, '#27c4d9', x * .45, -.02, -.02, 0, 0, 1.57); }
  if (L.beard) for (let i = 0; i < 7; i++) { const u = i / 3 - 1; b.sph(.085, shade(L.hc, .15), u * .2, -.33 + u * u * .1, .235 - u * u * .06, 1, 1, .7); }
  const head = new T.Group(); head.add(b.mesh());
  const face = new T.Mesh(FG, new T.MeshStandardMaterial({ map: faceTex(L, ex), transparent: true, roughness: .35, polygonOffset: true, polygonOffsetFactor: -2 })); face.receiveShadow = false; head.add(face);
  head.position.y = 1.2; part.head = head; part.face = face;
  // ลำตัว
  const body = geo('body', () => new T.LatheGeometry([[.0, .4], [.17, .4], [.215, .44], [.22, .56], [.2, .72], [.17, .83], [.1, .89], [0, .9]].map(p => new T.Vector2(...p)), 20));
  b = new B().add(body, L.tc, 0, 0, 0, 1, 1, .82).cyl(.085, .1, sk, 0, .89, 0).cyl(.212, .06, L.bc, 0, .43, 0);
  const collar = (c, w = .07) => { for (const x of [-1, 1]) b.box(w, .14, .025, c, x * .055, .81, .145, -.35, 0, x * .55); };
  if (L.top === 'tie') { collar('#fff'); b.box(.05, .07, .035, L.ac, .0, .78, .165, -.2).box(.075, .22, .025, L.ac, .015, .62, .182, -.05, 0, .08).box(.075, .085, .008, '#1d3a8a', -.11, .67, .168, 0, -.4); }
  if (L.top === 'suit') { b.box(.12, .26, .03, '#fff', 0, .73, .15, -.12).box(.045, .2, .03, L.ac, 0, .7, .17, -.1); for (const x of [-1, 1]) b.box(.07, .3, .03, dk, x * .085, .7, .163, -.1, 0, x * .32); b.sph(.016, '#e9d9a0', 0, .52, .183); }
  if (L.top === 'hoodie') { b.tor(.14, .05, dk, 0, .86, -.02, 1.3).box(.22, .11, .03, dk, 0, .53, .175); for (const x of [-1, 1]) b.cyl(.008, .14, L.ac, x * .04, .74, .172, .15); }
  if (L.top === 'cardigan') { b.box(.13, .36, .025, L.ac, 0, .66, .172); for (const y of [.52, .62, .72]) b.sph(.015, dk, .075, y, .183); collar(L.ac, .06); }
  if (L.top === 'vest') { b.box(.1, .32, .025, L.ac, 0, .7, .17); for (const x of [-1, 1]) b.box(.04, .36, .02, '#ffe066', x * .11, .66, .162, 0, x * .3); }
  if (L.top === 'apron') { b.box(.27, .38, .03, L.ac, 0, .6, .165).box(.12, .07, .02, L.tc, 0, .56, .185); }
  if (L.top === 'polo') { collar(shade(L.tc, .5)); b.box(.03, .12, .02, '#fff', 0, .74, .18); }
  if (L.top === 'jersey') { b.tor(.1, .02, L.ac, 0, .875, 0, 1.57).box(.045, .13, .015, L.ac, -.02, .66, .19).box(.09, .035, .015, L.ac, .012, .69, .19); }
  part.torso = b.mesh(); G.add(part.torso);
  const longS = !['jersey', 'polo', 'apron', 'vest'].includes(L.top);
  for (const x of [-1, 1]) {
    b = new B(); const lim = t => .92 - .12 * t;
    if (longS) { b.tube(V(0, 0, 0), V(x * .07, -.13, 0), V(x * .06, -.27, .07), .073, L.tc, lim).sph(.075, L.tc, 0, 0, 0).tor(.05, .022, L.top === 'tie' ? L.ac === '#1d3a8a' ? L.ac : '#1d3a8a' : dk, x * .06, -.275, .075, 1.3); }
    else { b.tube(V(0, 0, 0), V(x * .07, -.13, 0), V(x * .06, -.27, .07), .06, sk, lim).tube(V(0, .02, 0), V(x * .04, -.05, 0), V(x * .06, -.13, .015), .088, L.top === 'apron' ? '#fdfdfd' : L.top === 'vest' ? '#e8e8ee' : L.tc, () => 1).sph(.09, L.top === 'apron' ? '#fdfdfd' : L.top === 'vest' ? '#e8e8ee' : L.tc, 0, 0, 0); }
    b.sph(.068, sk, x * .062, -.34, .1, .95, 1.05, 1).sph(.026, sk, x * .015, -.32, .15).sph(.03, shade(sk, -.05), x * .08, -.37, .145);
    const a = b.mesh(); a.position.set(x * .2, .79, 0); part[x < 0 ? 'aL' : 'aR'] = a; G.add(a);
    b = new B(); const sho = L.top === 'jersey';
    if (sho) b.cyl(.095, .17, L.bc, 0, -.06, 0).cyl(.06, .2, sk, 0, -.2, 0).cyl(.066, .1, '#fff', 0, -.31, 0); else b.cyl(.095, .36, L.bc, 0, -.17, 0, 0, 0, 0, 1.05);
    b.sph(.095, sho ? '#e5383b' : L.top === 'hoodie' ? '#f4f4f4' : '#33241e', 0, -.36, .04, .85, .58, 1.4);
    const l = b.mesh(); l.position.set(x * .105, .42, 0); part[x < 0 ? 'lL' : 'lR'] = l; G.add(l);
  }
  G.add(head); G.scale.setScalar(s); G.userData = { part, L, ex }; return G;
}
function setFace(G, ex) { if (G.userData.ex !== ex) { G.userData.ex = ex; G.userData.part.face.material.map = faceTex(G.userData.L, ex); } }
function pose(G, mode, t) {
  const p = G.userData.part, w = Math.sin(t * 9); for (const k of ['aL', 'aR', 'lL', 'lR']) p[k].rotation.set(0, 0, 0); p.head.rotation.set(0, 0, 0); p.torso.rotation.x = 0; p.head.position.set(0, 1.2, 0);
  if (mode === 'walk') { p.lL.rotation.x = w * .75; p.lR.rotation.x = -w * .75; p.aL.rotation.x = -w * .8; p.aR.rotation.x = w * .8; p.head.rotation.z = w * .04; p.head.position.y = 1.2 + Math.abs(w) * .025; }
  else if (mode === 'type') { const q = Math.sin(t * 17); p.aL.rotation.set(-1.05 + q * .1, 0, .12); p.aR.rotation.set(-1.05 - q * .1, 0, -.12); p.lL.rotation.x = p.lR.rotation.x = -1.4; p.head.rotation.x = .1 + Math.sin(t * 1.3) * .04; p.head.rotation.y = Math.sin(t * .7) * .14; }
  else if (mode === 'cheer') { p.aL.rotation.set(-2.7 + w * .2, 0, -.3); p.aR.rotation.set(-2.7 - w * .2, 0, .3); p.head.rotation.x = -.12; }
  else if (mode === 'rest') { p.aR.rotation.x = -1.3; p.aL.rotation.x = -.1; p.head.rotation.z = Math.sin(t * 1.2) * .1; }
  else if (mode === 'hip') { p.aL.rotation.z = -.25; p.aR.rotation.set(-1.15, 0, -.55); p.head.rotation.set(-.03, .12, .06); }
  else { p.aL.rotation.x = Math.sin(t * 2) * .06; p.aR.rotation.x = -Math.sin(t * 2) * .06; p.head.position.y = 1.2 + Math.sin(t * 2.2) * .009; p.head.rotation.y = Math.sin(t * .6) * .22; }
}
// แมวเดบิต
function makeCat(flatTail) {
  const o = '#f29a3f', d = '#c96d1c', b = new B();
  b.sph(.2, o, 0, .22, -.05, .85, .85, 1.35).sph(.13, '#fff3e0', 0, .19, .12, .8, .9, .7).sph(.19, o, 0, .47, .16, 1.05, .92, .95).sph(.075, '#fff3e0', 0, .41, .315, 1.25, .8, .6);
  for (const s of [-1, 1]) { b.add(geo('ear', () => new T.ConeGeometry(1, 1, 4)), o, s * .11, .67, .14, .075, .16, .05, 0, 0, -s * .2).sph(.034, '#1d1410', s * .075, .49, .325, .8, 1.2, .5).sph(.012, '#fff', s * .075 - .01, .505, .343); b.cyl(.045, .16, o, s * .09, .08, .13).cyl(.045, .16, o, s * .09, .08, -.2).sph(.05, '#fff3e0', s * .09, .03, .155, 1, .7, 1.2); }
  b.sph(.02, '#e5596a', 0, .44, .36); for (let i = 0; i < 3; i++) b.box(.2, .015, .05, d, 0, .4 - .005 * i, -.02 - i * .11).box(.03, .015, .1, d, (i - 1) * .06, .64, .16);
  b.tube(V(0, .28, -.28), V(0, .3, -.55), V(.08, .66, -.42), .05, o, t => 1 - t * .3).tor(.15, .022, '#1d3a8a', 0, .33, .13, 1.35).sph(.035, '#f4c542', 0, .3, .28);
  return b.mesh();
}

// ---------- ของแต่ง ----------
const canvTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
const plate = (w, h, tex, em) => new T.Mesh(new T.PlaneGeometry(w, h), em ? new T.MeshBasicMaterial({ map: tex, transparent: true }) : new T.MeshStandardMaterial({ map: tex, roughness: .7 }));
const F = '"Mitr",sans-serif';
const DM = {
  plant: b => { b.cyl(.2, .34, '#d9694a', 0, .17, 0, 0, 0, 0, 1.25).cyl(.23, .03, '#4a2f22', 0, .345, 0).cyl(.03, .7, '#7a5636', 0, .65, 0); for (let i = 0; i < 11; i++) { const a = i * 2.4, y = .6 + i * .075; b.sph(.17, i % 2 ? '#2f8f4e' : '#46ad5c', Math.cos(a) * .22, y, Math.sin(a) * .22, 1, .25, .7, .5, -a, .35); } },
  book: b => { b.box(.95, 1.8, .32, '#8a5a34', 0, .9, 0).box(.86, 1.7, .1, '#5c3a20', 0, .9, .13); const C = ['#1d3a8a', '#e5383b', '#2f8f4e', '#f4c542', '#7b4fa3', '#f7ead0']; for (let r = 0; r < 4; r++) { b.box(.88, .04, .3, '#8a5a34', 0, .1 + r * .43, .04); for (let i = 0; i < 9; i++) b.box(.075, .26 + (i * 7 + r) % 4 * .025, .2, C[(i * 3 + r) % 6], -.37 + i * .092, .27 + r * .43, .08); } },
  coffee: b => { b.box(.75, .85, .45, '#f7ead0', 0, .42, 0).box(.8, .05, .5, '#8a5a34', 0, .87, 0).box(.4, .42, .32, '#e5383b', -.1, 1.1, -.02).box(.28, .16, .05, '#2b2b33', -.1, 1.06, .15).cyl(.05, .09, '#fff', -.1, 1.0, .19).cyl(.05, .1, '#fff', .25, .95, .08).cyl(.05, .1, '#8ecae6', .25, .95, -.08).box(.2, .02, .02, '#fff', -.1, 1.24, .15); },
  sofa: b => { b.box(1.25, .28, .6, '#d62839', 0, .26, 0).box(1.25, .5, .18, '#b91d2e', 0, .6, -.25).box(.18, .45, .62, '#b91d2e', -.6, .4, 0).box(.18, .45, .62, '#b91d2e', .6, .4, 0).box(.5, .1, .5, '#ef5260', -.26, .44, .03).box(.5, .1, .5, '#ef5260', .26, .44, .03).box(.28, .28, .1, '#f4c542', -.3, .6, -.05, -.3, 0, .2); },
  cat: b => { b.box(.45, .7, .4, '#a4161a', 0, .35, 0).sph(.2, '#fffaf0', 0, .9, 0, 1, 1.05, .9).sph(.18, '#fffaf0', 0, 1.2, .02, 1.1, .95, .95).tor(.14, .025, '#e5383b', 0, 1.06, .02, 1.57).sph(.05, '#f4c542', 0, 1.0, .19).cyl(.06, .02, '#f4c542', .06, .85, .19, 1.57).cyl(.05, .26, '#fffaf0', -.2, 1.22, .06, 0, 0, .15).sph(.06, '#fffaf0', -.22, 1.38, .08); for (const s of [-1, 1]) b.add(geo('ear', () => new T.ConeGeometry(1, 1, 4)), '#fffaf0', s * .11, 1.39, .02, .07, .13, .05).sph(.022, '#1d1410', s * .07, 1.22, .18); },
  lamp: b => b.cyl(.17, .04, '#33363f', 0, .02, 0).cyl(.02, 1.4, '#33363f', 0, .7, 0).cyl(.24, .32, '#ffe9a8', 0, 1.48, 0, 0, 0, 0, .6),
  fan: b => { b.cyl(.2, .05, '#fff', 0, .03, 0).cyl(.03, .9, '#ddd', 0, .5, 0).sph(.09, '#2a9d8f', 0, 1.05, 0).tor(.33, .02, '#fff', 0, 1.05, .1).tor(.2, .012, '#fff', 0, 1.05, .15); for (let i = 0; i < 3; i++) b.box(.13, .28, .02, '#4dc3d6', Math.sin(i * 2.09) * .15, 1.05 + Math.cos(i * 2.09) * .15, .1, 0, .3, -i * 2.09); },
  trophy: b => { b.box(.85, 1.5, .35, '#5a3324', 0, .75, 0).box(.75, 1.35, .1, '#ffeecb', 0, .78, .14); for (let r = 0; r < 3; r++) { b.box(.78, .04, .3, '#5a3324', 0, .3 + r * .45, .06); for (const x of [-.2, .2]) b.cyl(.05, .1, '#d99a1c', x, .38 + r * .45, .13).cyl(.05, .13, '#f4c542', x, .49 + r * .45, .13, 0, 0, 0, 1.6); } },
  fish: b => { b.box(1, .7, .42, '#2b3566', 0, .35, 0).box(.98, .55, .4, '#6fd0ea', 0, .98, 0).box(1.02, .06, .44, '#1f264d', 0, 1.28, 0).box(.99, .06, .41, '#f1d59a', 0, .74, 0); for (const [x, y, c] of [[-.25, 1, '#ff7a1a'], [.2, 1.1, '#f4c542'], [.05, .88, '#e5383b']]) b.sph(.06, c, x, y, .2, 1.3, .9, .4).box(.05, .08, .02, c, x - .09, y, .2, 0, 0, .78); for (let i = 0; i < 4; i++) b.cyl(.015, .25, '#2f8f4e', .3 + i * .04, .87, .2, 0, 0, .1 * i); },
  tree: b => { b.cyl(.32, .08, '#d9b48a', 0, .04, 0).cyl(.07, 1.5, '#e8cfa6', 0, .78, 0).cyl(.25, .07, '#8ecae6', .1, .65, 0).cyl(.25, .07, '#f4a261', -.1, 1.1, 0).cyl(.28, .09, '#8ecae6', 0, 1.55, 0).sph(.16, '#5b5b66', 0, 1.7, 0, 1.25, .7, 1).sph(.1, '#5b5b66', .15, 1.76, .1); for (const s of [-1, 1]) b.add(geo('ear', () => new T.ConeGeometry(1, 1, 4)), '#5b5b66', .15 + s * .055, 1.86, .1, .04, .08, .03); },
  clock: b => { b.cyl(.27, .06, '#e5383b', 0, 0, 0, 1.57).cyl(.23, .07, '#fff', 0, 0, .005, 1.57).box(.025, .17, .02, '#222', 0, .06, .05).box(.12, .025, .02, '#222', .05, 0, .05); },
  poster: b => { b.box(.55, .75, .02, '#f4c542', 0, 0, 0).box(.4, .1, .01, '#e5383b', 0, .22, .015).box(.4, .05, .01, '#1d3a8a', 0, .06, .015).box(.4, .05, .01, '#1d3a8a', 0, -.05, .015).cyl(.09, .01, '#e5383b', .1, -.23, .015, 1.57); },
  cert: b => { b.box(.7, .52, .04, '#c9962e', 0, 0, 0).box(.6, .42, .02, '#fffaf0', 0, 0, .02).box(.36, .04, .01, '#1d3a8a', 0, .1, .035); for (let i = 0; i < 3; i++) b.box(.44, .015, .01, '#999', 0, .02 - i * .05, .035); b.cyl(.05, .01, '#e5383b', .18, -.13, .035, 1.57); },
  board: b => { b.box(1.25, .75, .04, '#b8bcc4', 0, 0, 0).box(1.17, .67, .02, '#fff', 0, 0, .02).box(.02, .5, .01, '#222', 0, -.05, .035).box(.9, .02, .01, '#222', 0, .2, .035); for (let i = 0; i < 3; i++) b.box(.3, .03, .01, '#1d3a8a', -.27, .1 - i * .12, .035).box(.3 - i * .06, .03, .01, '#e5383b', .27, .1 - i * .12, .035); },
  neon: b => b.box(1.2, .5, .04, '#1c1a2b', 0, 0, 0),
  paint: b => { b.box(.95, .65, .05, '#8a5a34', 0, 0, 0).box(.85, .28, .02, '#8ecae6', 0, .13, .025).box(.85, .27, .02, '#2a7fb8', 0, -.14, .025).cyl(.08, .01, '#fff3b0', .22, .14, .04, 1.57).add(geo('ear', () => new T.ConeGeometry(1, 1, 4)), '#fff', -.15, .04, .05, .1, .22, .01); }
};
let neonT;
function makeDeco(id) { const b = new B(); DM[id](b); const m = b.mesh(); if (id === 'neon') { neonT = neonT || canvTex(256, 96, (g, w, h) => { g.font = '500 58px ' + F; g.textAlign = 'center'; g.shadowColor = '#ff4d8d'; g.shadowBlur = 18; g.fillStyle = '#ffd3e4'; g.fillText('งบลงตัว', w / 2, 68); }); const p = plate(1.1, .41, neonT, 1); p.position.z = .03; m.add(p); } return m; }

// ---------- เฟอร์นิเจอร์ประจำห้อง ----------
function desk(b, x, top = '#d9a066', acc = '#1d3a8a') {
  b.box(1.35, .07, .62, top, x, .72, .35).box(1.25, .5, .05, shade(top, -.18), x, .45, .6).box(.07, .7, .55, shade(top, -.3), x - .6, .35, .35).box(.07, .7, .55, shade(top, -.3), x + .6, .35, .35);
  b.box(.42, .03, .28, '#cfd4dc', x, .77, .36).box(.42, .3, .025, '#aeb5c0', x, .91, .5, .22).sph(.03, acc, x, .92, .535, 1, 1, .3);
  for (let i = 0; i < 5; i++) b.box(.24, .035, .3, ['#fff', '#ffe8a3', '#fff', '#cfe8ff', '#fff'][i], x + .46, .775 + i * .035, .33, 0, i * .13 - .2);
  b.cyl(.04, .1, acc, x - .46, .8, .4).cyl(.012, .14, '#e5383b', x - .47, .88, .4, 0, 0, .2).cyl(.012, .14, '#f4c542', x - .45, .88, .41, 0, 0, -.2);
  b.box(.5, .08, .45, '#3d4250', x, .46, -.32).box(.5, .6, .07, '#3d4250', x, .82, -.56).cyl(.03, .42, '#222', x, .24, -.32).cyl(.22, .04, '#222', x, .04, -.32);
}
const RM = {
  recep: b => { b.box(1.9, .95, .5, '#fff', .2, .48, .2).box(2, .07, .6, '#8a5a34', .2, .98, .2).box(1.7, .5, .02, '#e5383b', .2, .5, .46).cyl(.09, .05, '#f4c542', .85, 1.04, .25).sph(.07, '#f4c542', .85, 1.07, .25, 1, .7, 1).box(.36, .28, .03, '#2b2b33', -.2, 1.2, .3, .15); b.box(.7, .4, .5, '#2a9d8f', -1.55, .3, .55).box(.7, .45, .12, '#21867a', -1.55, .65, .33); },
  acc: b => { desk(b, -1); desk(b, 1); b.box(.5, 1.15, .4, '#6d7a86', 0, .58, -1.35); for (let i = 0; i < 3; i++) b.box(.42, .3, .02, '#8896a3', 0, .25 + i * .36, -1.14).box(.14, .03, .03, '#fff', 0, .3 + i * .36, -1.12); },
  tax: b => { desk(b, -1, '#b86b4b', '#e5383b'); desk(b, 1, '#b86b4b', '#e5383b'); b.box(.8, .8, .35, '#fff', 0, .4, -1.35).box(.5, .3, .3, '#d3d8df', 0, .95, -1.35).box(.3, .02, .25, '#fff', 0, 1.02, -1.1, .3); },
  aud: b => { desk(b, -1, '#5a3a4a', '#a4161a'); desk(b, 1, '#5a3a4a', '#a4161a'); b.box(.7, .75, .6, '#4a5058', 0, .38, -1.25).cyl(.17, .05, '#d0d5db', 0, .42, -.94, 1.57).box(.03, .28, .03, '#fff', 0, .42, -.9).box(.28, .03, .03, '#fff', 0, .42, -.9); },
  pantry: b => { b.box(2.1, .9, .5, '#fff', -.6, .45, -1.3).box(2.15, .06, .55, '#e8a15c', -.6, .92, -1.3).box(.6, 1.7, .55, '#8ecae6', .95, .85, -1.3).box(.03, .5, .04, '#fff', .75, 1.1, -1.01).box(.5, .35, .35, '#2b2b33', -1.2, 1.13, -1.3).cyl(.12, .16, '#e5383b', -.5, 1.03, -1.3).cyl(.55, .06, '#fff', .35, .74, .2).cyl(.05, .7, '#888', .35, .37, .2); for (const x of [-.45, 1.15]) b.cyl(.2, .06, '#f4a261', x, .46, .2).cyl(.03, .44, '#888', x, .22, .2); b.cyl(.13, .07, '#e5383b', .3, .8, .2, 0, 0, 0, 1.4).cyl(.13, .02, '#ffe8a3', .3, .84, .2); },
  arch: b => { for (const x of [-1.45, -.5, .5, 1.45]) { b.box(.85, 2.1, .4, '#a9825a', x, 1.05, -1.3); for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) b.box(.1, .3, .06, ['#1d3a8a', '#e5383b', '#2f8f4e', '#f4c542'][(r + i + Math.abs(x | 0)) % 4], x - .31 + i * .125, .25 + r * .41, -1.09).box(.05, .08, .01, '#fff', x - .31 + i * .125, .3 + r * .41, -1.055); } b.box(.6, .4, .45, '#c99a5f', -.9, .2, .1).box(.5, .35, .4, '#d9ac73', -.85, .58, .1, 0, .3).box(.6, .4, .45, '#c99a5f', .9, .2, .3, 0, -.3); },
  meet: b => { b.box(2.5, .08, 1, '#6b3f2c', 0, .74, .05).box(.25, .7, .5, '#4b2a1c', -.7, .36, .05).box(.25, .7, .5, '#4b2a1c', .7, .36, .05); for (const x of [-.85, 0, .85]) b.box(.45, .07, .4, '#2a9d8f', x, .46, -.75).box(.45, .6, .07, '#2a9d8f', x, .82, -.95).box(.3, .01, .22, '#fff', x, .785, -.15).cyl(.04, .09, '#fff', x + .22, .82, -.05); },
  serv: b => { for (const x of [-1.2, -.4, .4]) { b.box(.7, 1.9, .5, '#1a1f3d', x, .95, -1.25); for (let i = 0; i < 7; i++) b.box(.58, .16, .02, '#2f3a72', x, .3 + i * .23, -.99).box(.05, .05, .02, ['#4df0b0', '#4dc3ff', '#ffcf4d'][(i + (x * 5 | 0) + 9) % 3], x + .2, .3 + i * .23, -.97).box(.05, .05, .02, '#4df0b0', x + .1, .3 + i * .23, -.97); } b.box(1, .07, .55, '#e7ecff', .9, .74, .3).box(.06, .7, .5, '#aab', .45, .36, .3).box(.06, .7, .5, '#aab', 1.35, .36, .3).box(.6, .4, .04, '#1a1f3d', .9, 1.08, .25).box(.54, .34, .02, '#4dc3ff', .9, 1.08, .275); b.box(.4, .45, .35, '#f7f7ff', -.9, .55, .3).sph(.24, '#f7f7ff', -.9, .98, .3, 1.15, .85, 1).box(.36, .18, .04, '#1a1f3d', -.9, .99, .52).sph(.03, '#4df0b0', -.98, .99, .545).sph(.03, '#4df0b0', -.82, .99, .545).cyl(.1, .3, '#aab', -.9, .18, .3); },
  train: b => { b.box(2, 1.05, .05, '#2f6f4f', 0, 1.55, -1.62).box(2.1, 1.15, .03, '#8a5a34', 0, 1.55, -1.65); for (let i = 0; i < 4; i++) b.box(.6 - i * .08, .035, .01, '#fff', -.55, 1.85 - i * .16, -1.59).box(.4 + i * .06, .035, .01, '#ffe8a3', .5, 1.85 - i * .16, -1.59); for (const x of [-1.1, 0, 1.1]) b.box(.75, .05, .42, '#e8c08a', x, .62, .1).box(.05, .6, .35, '#8a8f98', x - .3, .3, .1).box(.05, .6, .35, '#8a8f98', x + .3, .3, .1).box(.25, .03, .18, '#1d3a8a', x, .66, .1).box(.36, .05, .34, '#f4a261', x, .4, .62).cyl(.03, .38, '#8a8f98', x, .2, .62); },
  boss: b => { b.box(2, .1, .8, '#3f2015', 0, .78, .25).box(1.8, .72, .08, '#542c1d', 0, .38, .6).box(.1, .72, .7, '#542c1d', -.9, .38, .25).box(.1, .72, .7, '#542c1d', .9, .38, .25).box(1.2, .06, .02, '#f2b632', 0, .6, .65).box(.7, .1, .55, '#8f1d2c', 0, .5, -.45).box(.75, 1.1, .14, '#8f1d2c', 0, 1, -.72).cyl(.02, .3, '#f2b632', -.65, .98, .25).sph(.13, '#2f8f4e', -.65, 1.12, .25, 1.3, .6, .8).box(.4, .06, .1, '#f2b632', .4, .86, .45); }
};
