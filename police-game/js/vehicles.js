// ยานพาหนะทั้งหมด หันหน้าไปทาง +z
import * as THREE from 'three';
import { Kit, rng } from './kit.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

const wheel = (r, w, big) => { const k = new Kit(); k.add(new THREE.TorusGeometry(r - w * .5, w * .55, 8, 24), 'dark', '#15151a', 0, 0, 0, Math.PI / 2); k.add(new THREE.TorusGeometry(r - w * 1.15, .014, 6, 24), 'chrome', '#d8dbe0', 0, 0, 0, Math.PI / 2); const n = big ? 5 : 9; for (let i = 0; i < n; i++) k.box('chrome', '#c0c4ca', 0, 0, 0, big ? .05 : .012, (r - w) * 2, big ? .03 : .008, { rx: i / n * Math.PI }); k.cyl('chrome', '#9a9da3', 0, 0, 0, .045, .045, .1, 10, { rz: Math.PI / 2 }); k.cyl('chrome', '#777', .03, 0, 0, .1, .1, .012, 16, { rz: Math.PI / 2 }); return k.build(); };

export class Bike {
  constructor(type = 'racer', color = '#d92b4b', seed = 1) {
    this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt); this.type = type;
    const k = new Kit(), big = type === 'big', pol = type === 'police' || big, s = big ? 1.16 : 1, R = rng(seed), dk = '#17171a', c = pol ? '#f4f4f2' : color, c2 = pol ? '#8c1024' : R.pick(['#f2f2f2', '#15151a', '#ffd23a']);
    // โครง/เครื่อง
    k.box('dark', dk, 0, .36, .02, .2, .24, .34); k.cyl('chrome', '#a8abb0', 0, .34, .2, .09, .09, .24, 12, { rx: Math.PI / 2 }); k.box('chrome', '#8d9096', 0, .28, .0, .26, .05, .3);
    k.tube('dark', dk, [[0, .78, .46], [0, .6, .36], [0, .52, .05], [0, .6, -.3], [0, .72, -.62]], .032);
    // แฟริ่ง
    k.prof('paint', c, [[.52, .86], [.6, .74], [.46, .34], [.34, .3], [.26, .52], [.2, .64], [.34, .84]], big ? .4 : .32, .035);
    k.prof('paint', c2, [[.25, .6], [.32, .44], [-.1, .4], [-.34, .56], [-.2, .64]], .2, .03);
    k.prof('paint', c, [[-.18, .7], [-.1, .6], [-.5, .56], [-.84, .74], [-.86, .82], [-.5, .76]], big ? .3 : .23, .035);
    if (big) { k.sph('paint', c, 0, .8, .16, .15, .12, .25, 16); k.add(new THREE.SphereGeometry(1, 14, 8, 0, 6.28, 0, 1.2), 'glass', '#223', 0, .92, .5, 0, .6, 0, [.17, .26, .09]); }
    k.prof('dark', dk, [[.1, .78], [.06, .72], [-.5, .74], [-.8, .82], [-.78, .88], [-.4, .82], [-.1, .8]], .26, .04);
    // ล้อหน้า/โช้ก/บังโคลน
    for (const x of [.085, -.085]) { k.cyl('chrome', '#c9ccd2', x, .55, .55, .02, .024, .62, 8, { rx: -.3 }); k.box('dark', '#2a2a2e', x, .36, -.48, .03, .05, .5, { rx: -.12 }); k.cyl('chrome', '#d92b2b', x * 1.1, .52, -.55, .03, .03, .34, 8, { rx: .28 }); }
    k.add(new THREE.TorusGeometry(.33, .05, 6, 12, 1.7), 'paint', c, 0, .3, .64, Math.PI / 2, 0, -.9 + .2, [1, 1, 1.3]);
    k.tube('dark', dk, [[.34, .98, .3], [.2, .98, .4], [0, .95, .44], [-.2, .98, .4], [-.34, .98, .3]], .016, 10, 6);
    for (const x of [.33, -.33]) { k.cyl('dark', '#050505', x, .98, .29, .024, .024, .12, 8, { rz: Math.PI / 2, ry: x * .6 }); k.tube('dark', dk, [[x * .7, .98, .38], [x * .9, 1.1, .38], [x * 1.05, 1.16, .36]], .006, 4); k.sph('chrome', '#cfd6dd', x * 1.1, 1.18, .36, .055, .035, .012); }
    k.cyl('chrome', '#b9bcc2', -.14, .32, -.52, .05, .035, .55, 12, { rx: Math.PI / 2 + .12 }); k.cyl('dark', '#050505', -.14, .36, -.8, .03, .03, .02, 10, { rx: Math.PI / 2 });
    k.sph('chrome', '#fff', 0, .88, .55, .085, .075, .05); k.sph('glow', [3.2, 3, 2.5], 0, .88, .575, .07, .06, .035); k.box('glow', [2.6, .08, .05], 0, .8, -.89, .15, .05, .03);
    k.box('paint', '#f2f2ee', 0, .62, -.9, .17, .15, .01, { rx: .25 });
    if (pol) {
      k.box('paint', c, 0, 1.0, -.74, .34, .26, .3); k.box('paint', c2, 0, .98, -.74, .345, .07, .305); if (big) for (const x of [.25, -.25]) { k.box('paint', c, x, .62, -.62, .17, .3, .42); k.box('paint', c2, x, .62, -.62, .175, .07, .425); }
      k.cyl('chrome', '#888', .11, 1.17, -.84, .009, .009, .12, 6); k.cyl('chrome', '#888', -.11, 1.17, -.84, .009, .009, .12, 6); for (const x of [.11, -.11]) k.cyl('paint', '#1b1c20', x, 1.235, -.84, .036, .036, .02, 12);
    }
    this.body = k.build(); this.tilt.add(this.body);
    this.wf = wheel(.3, big ? .11 : .075, big); this.wr = wheel(.3, big ? .13 : .08, big); this.wf.position.set(0, .3, .66); this.wr.position.set(0, .3, -.6); this.tilt.add(this.wf, this.wr); this.tilt.scale.setScalar(s);
    if (pol) { const mk = (c, x) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .035, 5, 12), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, 1.275, -.84); this.tilt.add(m); return m; }; this.red = mk(0xff2030, .11); this.blue = mk(0x2050ff, -.11); }
    this.pos = this.root.position; this.yaw = 0; this.speed = 0; this.lean = 0; this.wheelie = 0; this.scale = s; this.siren = false; this.t = 0;
  }
  seat(h) { h.root.removeFromParent(); this.tilt.add(h.root); h.root.position.set(0, (.83 - .95 * h.scale * .98) / 1, -.24); h.root.rotation.set(0, 0, 0); h.yaw = 0; h.pose = 'ride'; h.seated = this; if (h.helmet) { h.helmet.visible = true; h.cap.visible = false; } }
  unseat(h, scene, side = 1) { h.root.removeFromParent(); scene.add(h.root); h.yaw = this.yaw; h.pos.set(this.pos.x + Math.cos(this.yaw) * .8 * side, this.pos.y, this.pos.z - Math.sin(this.yaw) * .8 * side); h.pose = 'idle'; h.seated = null; if (h.helmet) { h.helmet.visible = false; h.cap.visible = true; } }
  update(dt) {
    this.t += dt; const a = this.speed * dt / .3; this.wf.rotation.x += a; this.wr.rotation.x += a;
    this.root.rotation.y = this.yaw; this.tilt.rotation.z = this.lean; this.tilt.rotation.x = -this.wheelie; this.tilt.position.y = Math.sin(this.wheelie) * .6 ; this.tilt.position.z = 0;
    if (this.red) { const on = this.siren, f = (this.t * 5 | 0) % 2; this.red.material.color.setRGB(on && f ? 9 : .25, .02, .05); this.blue.material.color.setRGB(.02, on && !f ? .8 : .05, on && !f ? 10 : .3); }
  }
}

/* ---------- รถ 4 ล้อ: วาดลงใน Kit ใดก็ได้ (รถจอดรวมเข้าฉาก / รถวิ่งเป็นก้อนแยก) ---------- */
function wheels(k, x, zs, r = .34) { // ยาง + ล้ออัลลอย 5 ก้าน
  for (const z of zs) for (const s of [1, -1]) {
    k.add(new THREE.LatheGeometry([[r * .66, -.11], [r * .9, -.12], [r * .985, -.085], [r, 0], [r * .985, .085], [r * .9, .12], [r * .66, .11]].map(p => new THREE.Vector2(...p)), 26), 'dark', '#17171a', x * s, r, z, 0, 0, Math.PI / 2);
    k.cyl('dark', '#0c0c0e', x * s, r, z, r * .68, r * .68, .17, 20, { rz: Math.PI / 2 }); k.add(new THREE.TorusGeometry(r * .64, .018, 6, 26), 'chrome', '#b4b8bf', x * s + .1 * s, r, z, Math.PI / 2);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; k.box('chrome', '#9ea3ab', x * s + .092 * s, r + Math.cos(a) * r * .34, z + Math.sin(a) * r * .34, .03, r * .62, .07, { rx: a }); } k.cyl('chrome', '#8a8f97', x * s + .1 * s, r, z, .06, .06, .03, 12, { rz: Math.PI / 2 });
  }
}
/* ตัวถังจากเส้นข้างจริง: เจาะซุ้มล้อ ลบมุม แล้วสอบด้านบน/ด้านหน้า */
function shell(k, mat, color, pts, w, bev, tap, arches = []) {
  const sh = new THREE.Shape(); pts.forEach((p, i) => p[0] === 'arch' ? sh.absarc(p[1], p[2], p[3], Math.PI - .05, .05, true) : p[0] === 'c' ? sh.quadraticCurveTo(p[1], p[2], p[3], p[4]) : i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
  let g = new THREE.ExtrudeGeometry(sh, { depth: w - bev * 2, steps: 4, bevelEnabled: bev > 0, bevelSize: bev, bevelOffset: -bev, bevelThickness: bev, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -(w - bev * 2) / 2); g.rotateY(-Math.PI / 2); const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * tap(P.getY(i), P.getZ(i))); g = toCreasedNormals(g, .62); return k.add(g, mat, color, 0, 0, 0);
}
function sedanlike(k, o) { // รถ 4 ล้อสมัยใหม่ ใช้ร่วมกันทั้งกระบะและเก๋ง
  const { c, roof = c, L, belt, top, wz, r, w, cab, pick, on } = o, R = r + .085, F = L, B = -L, nose = (y, z) => (z > F - .75 ? 1 - .13 * ((z - F + .75) / .75) ** 2 : z < B + .5 ? 1 - .06 * ((B + .5 - z) / .5) ** 2 : 1) * (y < .5 ? .97 : y > belt - .12 ? .985 : 1), house = y => 1 - .24 * Math.max(0, (y - belt) / (top - belt)) ** 1.25;
  // เส้นขอบ: ไล่จากท้ายล่าง -> ซุ้มหลัง -> ชายประตู -> ซุ้มหน้า -> กันชน -> ฝากระโปรง -> ขอบกระจก -> ท้าย
  shell(k, 'paint', c, [[B + .12, .44], ['arch', wz[1], r, R], [wz[1] + R + .02, .3], [wz[0] - R - .02, .3], ['arch', wz[0], r, R], [F - .2, .36], ['c', F, .38, F, .56], ['c', F, belt - .28, F - .14, belt - .18], ['c', F - .5, belt - .05, cab[0][0], belt], [cab[3][0], belt], ...(pick ? [[B + .05, belt]] : [['c', B + .3, belt + .02, B + .08, belt - .06]]), ['c', B - .02, belt - .05, B, .7], ['c', B, .46, B + .12, .44]], w, .065, nose);
  k.box('dark', '#0b0b0d', 0, .52, 0, w - .3, .34, L * 1.86);
  shell(k, 'paint', roof, [[cab[0][0] + .02, belt - .05], [cab[1][0], cab[1][1] - .05], ['c', cab[1][0] - .1, top, cab[1][0] - .36, top], [cab[2][0] + .3, top], ['c', cab[2][0] + .06, top, cab[2][0], top - .09], [cab[3][0] - .02, belt - .05]], w - .16, .05, house);
  const gl = (p, W) => shell(k, 'glass', '#10161d', p, W, 0, house), y0 = belt + .05, y1 = top - .11, at = (a, b, y) => a[0] + (b[0] - a[0]) * (y - belt) / (top - belt), f0 = at(cab[0], cab[1], y0) - .17, f1 = at(cab[0], cab[1], y1) - .17, b0 = at(cab[3], cab[2], y0) + .13, b1 = at(cab[3], cab[2], y1) + .13, mid = o.mid ?? 0;
  gl([[mid + .045, y0], [f0, y0], [f1, y1], [mid + .045, y1]], w - .142); gl([[b0, y0], [mid - .045, y0], [mid - .045, y1], [b1, y1]], w - .142);
  const sl = (a, b, n) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / d * n, ny = -(b[0] - a[0]) / d * n, q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], p = q(.08), e = q(.86); return [[p[0] + nx * .055, p[1] + ny * .055], [e[0] + nx * .055, e[1] + ny * .055], [e[0], e[1]], [p[0], p[1]]]; };
  gl(sl([cab[0][0], belt], [cab[1][0], top - .03], 1), w - .36); gl(sl([cab[3][0], belt], [cab[2][0], top - .03], -1), w - .4);
  for (const s of [1, -1]) {
    const x = s * (w / 2 + .002); for (const z of [cab[0][0] - .16, mid, cab[3][0] + .1]) k.box('dark', '#33343a', x, belt - .32, z, .006, .56, .012); k.box('dark', '#33343a', x, belt - .04, (cab[0][0] + cab[3][0]) / 2, .008, .018, cab[0][0] - cab[3][0]); k.box('dark', '#1a1a1e', x * .985, .34, (wz[0] + wz[1]) / 2, .05, .09, wz[0] - wz[1] - R * 2); for (const z of [mid + .16, cab[3][0] + .3]) k.box('chrome', '#d5d8dc', x + s * .012, belt - .13, z, .025, .03, .17);
    for (const z of wz) k.add(new THREE.TorusGeometry(R + .01, .022, 6, 22, Math.PI), pick ? 'dark' : 'paint', pick ? '#202024' : c, x - s * .008, r, z, Math.PI / 2);
    k.box('paint', c, s * (w / 2 + .1), belt + .1, cab[0][0] - .2, .2, .15, .1); k.box('chrome', '#cfd4da', s * (w / 2 + .1), belt + .1, cab[0][0] - .255, .16, .11, .01);
    const hx = s * (w / 2 - .27), hz = F - .125; k.box('chrome', '#3a3d44', hx, belt - .33, hz - .02, .4, .17, .16, { ry: s * .38 }); k.sph(on ? 'glow' : 'glass', on ? [3.2, 3, 2.6] : '#e8edf2', hx - s * .04, belt - .33, hz + .05, .085, .06, .05); k.box(on ? 'glow' : 'chrome', on ? [1.6, 1.5, 1.3] : '#dfe4ea', hx, belt - .41, hz + .055, .32, .02, .03, { ry: s * .38 });
    k.box(on ? 'glow' : 'paint', on ? [1.7, .05, .04] : '#a3121a', s * (w / 2 - .115), belt - .27, B + .03, .15, pick ? .36 : .18, .1); k.box('plaster', '#e9e4da', s * (w / 2 - .115), belt - (pick ? .36 : .27), B - .024, .12, .06, .01); if (!pick) k.box(on ? 'glow' : 'paint', on ? [1.7, .05, .04] : '#a3121a', s * (w / 2 - .33), belt - .25, B - .005, .3, .1, .04);
  }
  k.box('dark', '#0d0d10', 0, belt - .37, F - .02, w * .46, .2, .05); for (let i = 0; i < 3; i++) k.box('chrome', '#a9adb4', 0, belt - .31 - i * .06, F + .008, w * .44, .014, .02); k.box('chrome', '#dadde2', 0, belt - .36, F + .02, .17, .09, .015); k.box('dark', '#151518', 0, .47, F - .02, w * .7, .13, .08); k.box('plaster', '#f4f4ee', 0, .56, F + .012, .36, .13, .012); k.box('plaster', '#f4f4ee', 0, pick ? .72 : .78, B - .008, .36, .13, .012); k.box('dark', '#1c1c20', 0, .46, B + .02, w * .86, .16, .14);
  wheels(k, w / 2 - .13, wz, r);
}
function lights(k, w, y, zf, zb, on) { for (const s of [1, -1]) { k.box(on ? 'glow' : 'glass', on ? [3, 2.8, 2.3] : '#dde', w * s, y, zf, .3, .13, .06); k.box(on ? 'glow' : 'paint', on ? [2, .05, .04] : '#9b1218', w * s, y + .06, zb, .22, .18, .05); } }
export function car(k, type, color, on) {
  if (type === 'pickup' || type === 'police') {
    const pol = type === 'police', c = pol ? '#f4f4f2' : color, B = 1.13; sedanlike(k, { c, L: 2.63, belt: B, top: 1.8, wz: [1.7, -1.52], r: .385, w: 1.86, cab: [[1.22, B], [.42, 1.8], [-.78, 1.8], [-1.0, B]], pick: 1, on, mid: .02 });
    k.box('dark', '#1b1b1f', 0, B + .004, -1.84, 1.56, .012, 1.42); k.box('dark', '#08080a', 0, B + .008, -1.84, 1.44, .012, 1.3); for (const s of [1, -1]) k.box('dark', '#2a2a2e', s * .84, B + .02, -1.84, .1, .05, 1.52); k.box('dark', '#2a2a2e', 0, B + .02, -2.55, 1.7, .05, .08);
    if (pol) { for (const s of [1, -1]) { k.box('paint', '#8c1024', s * .934, .66, .09, .006, .07, 2.2); k.box('paint', '#1d2c66', s * .934, .57, .09, .006, .045, 2.2); } k.box('dark', '#22242a', 0, 1.835, -.15, 1.16, .05, .3); k.tube('chrome', '#8d9096', [[.78, 1.15, -1.1], [.66, 1.84, -1.14], [-.66, 1.84, -1.14], [-.78, 1.15, -1.1]], .03, 12, 6); k.box('glow', on ? [3, .1, .1] : [.9, .04, .04], .32, 1.91, -.15, .44, .1, .22); k.box('glow', on ? [.1, .3, 4] : [.04, .12, .9], -.32, 1.91, -.15, .44, .1, .22); }
  } else if (type === 'tuktuk') {
    k.prof('paint', color, [[1.3, .4], [1.35, .8], [1.05, 1.0], [.8, .62], [-.2, .5], [-.3, .85], [-1.3, .9], [-1.35, .4]], 1.25, .05); k.box('cloth', '#d8b13a', 0, 1.86, -.15, 1.36, .07, 2.5); k.box('cloth', '#7a1224', 0, 1.1, -1.1, 1.1, .5, .12); k.box('cloth', '#7a1224', 0, .88, -.75, 1.1, .12, .6);
    for (const s of [1, -1]) { k.cyl('chrome', '#ccc', .6 * s, 1.35, .95, .02, .02, 1.05, 6, { rx: -.15 }); k.cyl('chrome', '#ccc', .6 * s, 1.35, -1.25, .02, .02, 1.05, 6); } k.prof('glass', '#223', [[1.1, 1.05], [.95, 1.78], [.92, 1.78], [1.07, 1.05]], 1.15, .005); wheels(k, .56, [-.85], .28); k.cyl('dark', '#131316', 0, .28, 1.05, .28, .28, .14, 16, { rz: Math.PI / 2 }); lights(k, .32, .8, 1.36, -1.37, on);
  } else if (type === 'songthaew') {
    k.prof('paint', color, [[2.6, .42], [2.62, .85], [2.4, 1.02], [1.5, 1.1], [1.0, 1.72], [.1, 1.76], [0, 1.1], [-2.6, 1.0], [-2.62, .45]], 1.76, .06); k.prof('glass', '#1a222b', [[1.48, 1.12], [1.03, 1.68], [.2, 1.7], [.15, 1.12]], 1.79, .01); k.box('paint', color, 0, 2.15, -1.25, 1.8, .1, 2.9); k.box('paint', '#f3c62c', 0, 1.0, -1.3, 1.8, .1, 2.55);
    for (const s of [1, -1]) for (const z of [0, -.85, -1.7, -2.55]) k.cyl('chrome', '#ccc', .85 * s, 1.6, z, .022, .022, 1.15, 6); for (const s of [1, -1]) k.box('wood', '#8c5a3a', .6 * s, 1.15, -1.3, .4, .08, 2.4); wheels(k, .8, [1.7, -1.6], .36); lights(k, .66, .82, 2.62, -2.63, on);
  } else { // เก๋ง / แท็กซี่
    const two = type === 'taxi' ? color.split('/') : [color, color], B = .95; sedanlike(k, { c: two[0], roof: two[1], L: 2.28, belt: B, top: 1.47, wz: [1.38, -1.36], r: .32, w: 1.76, cab: [[1.02, B], [.28, 1.47], [-.92, 1.47], [-1.72, B]], on, mid: -.18 });
    if (type === 'taxi') k.box(on ? 'glow' : 'paint', on ? [1.8, .5, .12] : '#e9c33a', 0, 1.54, -.2, .5, .13, .16);
  }
}
const COL = ['#e9e9e6', '#20242b', '#8d1a22', '#2b5a9b', '#9aa0a8', '#d9d2c0', '#3b5c46'];
export function randomCar(R, zone) { const q = R(); if (zone === 0) return [q < .8 ? 'pickup' : 'songthaew', R.pick(COL)]; if (zone < 3) return q < .35 ? ['pickup', R.pick(COL)] : q < .55 ? ['songthaew', R.pick(['#b3121d', '#1b4fa0', '#1c7a4a'])] : q < .7 ? ['tuktuk', R.pick(['#1b6fb0', '#1c7a4a', '#b3121d'])] : ['sedan', R.pick(COL)]; return q < .38 ? ['taxi', R.pick(['#e0408a/#e0408a', '#1f8a4a/#f2c21c', '#1f66c0/#1f66c0', '#f07818/#f07818'])] : q < .5 ? ['tuktuk', '#1b6fb0'] : q < .65 ? ['pickup', R.pick(COL)] : ['sedan', R.pick(COL)]; }
