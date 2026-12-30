// ตัวสร้างโมเดล: รวมชิ้นส่วนหลายชิ้นเป็น mesh เดียวด้วยสีต่อจุด เพื่อให้มือถือลื่น
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
const MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, metalness: 0, envMapIntensity: .55 });
const GLOSS = new T.MeshStandardMaterial({ vertexColors: true, roughness: .26, metalness: .08, envMapIntensity: .9 }); // สีรถ ผิวเคลือบเงา
const GC = {};
const geo = (k, f) => GC[k] || (GC[k] = f().toNonIndexed());
// กล่องขอบมน: แต่ละด้านแบ่ง 3x3 ช่องขอบโค้งตามรัศมี แสงจึงไล่นุ่มตามขอบ
const RB = (() => { const o = [], q = [[-1, -1], [-1, 0], [1, 0], [1, 1]]; for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) { const u = (ax + 1) % 3, v = (ax + 2) % 3, pt = (i, j) => { const c = [0, 0, 0], n = [0, 0, 0]; c[ax] = s; n[ax] = s; c[u] = q[i][0]; n[u] = q[i][1]; c[v] = q[j][0]; n[v] = q[j][1]; const l = Math.hypot(...n); return [...c, ...n.map(a => a / l)]; }; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1); o.push(...(s > 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c])); } } return o; })();
// เฉลี่ยทิศผิวของหน้าที่ต่อกันไม่เกินมุมที่กำหนด ให้ผิวโค้งต่อเนื่อง
function smoothN(g, deg = 48) { const P = g.attributes.position, n = P.count, F = [], K = {}, cs = Math.cos(deg * Math.PI / 180), a = V(), b = V(), c = V(); for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1).sub(a); c.fromBufferAttribute(P, i + 2).sub(a); F.push(V().crossVectors(b, c)); for (let k = 0; k < 3; k++) (K[key(i + k)] ??= []).push(i / 3); } function key(i) { return (P.getX(i) * 500 | 0) + ',' + (P.getY(i) * 500 | 0) + ',' + (P.getZ(i) * 500 | 0); } const U = F.map(f => f.clone().normalize()), N = new Float32Array(n * 3), s = V(); for (let i = 0; i < n; i++) { const f = i / 3 | 0; s.set(0, 0, 0); for (const j of K[key(i)]) if (U[j].dot(U[f]) > cs) s.add(F[j]); s.normalize(); N.set([s.x, s.y, s.z], i * 3); } g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; }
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
  // รูปตัดด้านข้างแบบมนขอบ ใช้ทำรถ
  ext(pts, d, col, x, y, z, bv = .06, rd = .13) { const s = new T.Shape(), n = pts.length, at = (a, b, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(k, l * .46) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }; for (let i = 0; i < n; i++) { const p = pts[i], q = at(p, pts[(i + n - 1) % n], p[2] ?? rd), r = at(p, pts[(i + 1) % n], p[2] ?? rd); i ? s.lineTo(...q) : s.moveTo(...q); s.quadraticCurveTo(p[0], p[1], ...r); } s.closePath(); let g = new T.ExtrudeGeometry(s, { depth: d - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelOffset: -bv, bevelSegments: 4, curveSegments: 6 }); g.translate(0, 0, -d / 2 + bv); if (g.index) g = g.toNonIndexed(); return this.add(smoothN(g), col, x, y, z); }
  box(w, h, d, col, x, y, z, rx = 0, ry = 0, rz = 0, rr) { const mn = Math.min(w, h, d); if (rr === 0 || mn < .045 || w * h + h * d + w * d < .05) return this.add(geo('b', () => new T.BoxGeometry(1, 1, 1)), col, x, y, z, w, h, d, rx, ry, rz); const r = rr || Math.min(.055, mn * .32), Q = new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), v = V(), k = new T.Color(col), a = w / 2 - r, b = h / 2 - r, c = d / 2 - r; for (const t of RB) { v.set(t[0] * a + t[3] * r, t[1] * b + t[4] * r, t[2] * c + t[5] * r).applyQuaternion(Q); this.p.push(v.x + x, v.y + y, v.z + z); v.set(t[3], t[4], t[5]).applyQuaternion(Q); this.n.push(v.x, v.y, v.z); this.c.push(k.r, k.g, k.b); } return this; }
  // แคปซูล: แขนจับ ปลอกท่อ เบาะ
  cap(r, l, col, x, y, z, rx, ry, rz, sx = 1, sy = 1, sz = 1) { return this.add(geo('cp' + (l / r).toFixed(2), () => new T.CapsuleGeometry(1, l / r, 6, 14)), col, x, y, z, r * sx, r * sy, r * sz, rx, ry, rz); }
  cyl(r, h, col, x, y, z, rx, ry, rz, top = 1) { return this.add(geo('c' + top, () => new T.CylinderGeometry(top, 1, 1, 24)), col, x, y, z, r, h, r, rx, ry, rz); }
  sph(r, col, x, y, z, sx = 1, sy = 1, sz = 1, rx, ry, rz) { return this.add(geo('s', () => new T.SphereGeometry(1, 20, 14)), col, x, y, z, r * sx, r * sy, r * sz, rx, ry, rz); }
  tor(r, t, col, x, y, z, rx, ry, rz, arc = 6.283) { return this.add(geo('t' + t / r + arc, () => new T.TorusGeometry(1, t / r, 8, 22, arc)), col, x, y, z, r, r, r, rx, ry, rz); }
  // ท่อเรียวตามเส้นโค้ง ใช้ทำปอยผม แขน ขา
  pipe(p, r, col) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a => V(...a))), p.length * 4, r, 8).toNonIndexed(), col, 0, 0, 0); }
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

// ---------- ของแต่ง ----------
const canvTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const plate = (w, h, tex, em) => new T.Mesh(new T.PlaneGeometry(w, h), em ? new T.MeshBasicMaterial({ map: tex, transparent: true }) : new T.MeshStandardMaterial({ map: tex, roughness: .8 }));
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
