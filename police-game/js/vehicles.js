// ยานพาหนะทั้งหมด หันหน้าไปทาง +z
import * as THREE from 'three';
import { Kit, rng } from './kit.js';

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
      k.cyl('chrome', '#aaa', .13, 1.25, -.84, .012, .012, .35, 6); k.cyl('chrome', '#aaa', -.13, 1.25, -.84, .012, .012, .35, 6);
    }
    this.body = k.build(); this.tilt.add(this.body);
    this.wf = wheel(.3, big ? .11 : .075, big); this.wr = wheel(.3, big ? .13 : .08, big); this.wf.position.set(0, .3, .66); this.wr.position.set(0, .3, -.6); this.tilt.add(this.wf, this.wr); this.tilt.scale.setScalar(s);
    if (pol) { const mk = (c, x) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, 1.45, -.84); this.tilt.add(m); return m; }; this.red = mk(0xff2030, .13); this.blue = mk(0x2050ff, -.13); }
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
function wheels(k, x, zs, r = .34) { for (const z of zs) for (const s of [1, -1]) { k.cyl('dark', '#131316', x * s, r, z, r, r, .22, 18, { rz: Math.PI / 2 }); k.cyl('chrome', '#b9bdc4', x * s + .07 * s, r, z, r * .62, r * .55, .1, 12, { rz: Math.PI / 2 }); } }
function lights(k, w, y, zf, zb, on) { for (const s of [1, -1]) { k.box(on ? 'glow' : 'glass', on ? [3, 2.8, 2.3] : '#dde', w * s, y, zf, .3, .13, .06); k.box(on ? 'glow' : 'paint', on ? [2, .05, .04] : '#9b1218', w * s, y + .06, zb, .22, .18, .05); } }
export function car(k, type, color, on) {
  if (type === 'pickup' || type === 'police') {
    const c = type === 'police' ? '#f3f3f0' : color;
    k.prof('paint', c, [[2.55, .42], [2.6, .8], [2.45, .98], [1.25, 1.08], [-2.55, 1.06], [-2.6, .5], [-2.2, .38], [2.2, .36]], 1.78, .07);
    k.prof('glass', '#1a222b', [[1.3, 1.05], [.55, 1.66], [-.75, 1.7], [-.95, 1.05]], 1.6, .06); k.prof('paint', c, [[.56, 1.66], [.5, 1.74], [-.7, 1.77], [-.8, 1.68]], 1.5, .05);
    for (const s of [1, -1]) { k.box('paint', c, .8 * s, 1.36, -.14, .03, .62, .08); k.box('paint', c, .84 * s, 1.14, -1.75, .08, .24, 1.55); } k.box('paint', c, 0, 1.14, -2.5, 1.7, .24, .08); k.box('dark', '#222', 0, 1.07, -1.72, 1.6, .03, 1.5);
    k.box('dark', '#1b1b1f', 0, .66, 2.6, 1.1, .2, .05); wheels(k, .82, [1.65, -1.6], .38); lights(k, .68, .82, 2.58, -2.6, on);
    if (type === 'police') { k.box('paint', '#8c1024', 0, .78, .0, 1.84, .2, 4.9); k.box('paint', '#22242a', 0, 1.82, -.1, 1.1, .06, .28); k.box('glow', on ? [5, .1, .1] : [1, .05, .05], .32, 1.89, -.1, .42, .1, .22); k.box('glow', on ? [.1, .4, 6] : [.05, .15, 1], -.32, 1.89, -.1, .42, .1, .22); k.tube('chrome', '#bbb', [[.75, 1.25, -.95], [.72, 1.85, -1.0], [-.72, 1.85, -1.0], [-.75, 1.25, -.95]], .03, 12, 6); }
  } else if (type === 'tuktuk') {
    k.prof('paint', color, [[1.3, .4], [1.35, .8], [1.05, 1.0], [.8, .62], [-.2, .5], [-.3, .85], [-1.3, .9], [-1.35, .4]], 1.25, .05); k.box('cloth', '#d8b13a', 0, 1.86, -.15, 1.36, .07, 2.5); k.box('cloth', '#7a1224', 0, 1.1, -1.1, 1.1, .5, .12); k.box('cloth', '#7a1224', 0, .88, -.75, 1.1, .12, .6);
    for (const s of [1, -1]) { k.cyl('chrome', '#ccc', .6 * s, 1.35, .95, .02, .02, 1.05, 6, { rx: -.15 }); k.cyl('chrome', '#ccc', .6 * s, 1.35, -1.25, .02, .02, 1.05, 6); } k.prof('glass', '#223', [[1.1, 1.05], [.95, 1.78], [.92, 1.78], [1.07, 1.05]], 1.15, .005); wheels(k, .56, [-.85], .28); k.cyl('dark', '#131316', 0, .28, 1.05, .28, .28, .14, 16, { rz: Math.PI / 2 }); lights(k, .32, .8, 1.36, -1.37, on);
  } else if (type === 'songthaew') {
    k.prof('paint', color, [[2.6, .42], [2.62, .85], [2.4, 1.02], [1.5, 1.1], [1.0, 1.72], [.1, 1.76], [0, 1.1], [-2.6, 1.0], [-2.62, .45]], 1.76, .06); k.prof('glass', '#1a222b', [[1.48, 1.12], [1.03, 1.68], [.2, 1.7], [.15, 1.12]], 1.79, .01); k.box('paint', color, 0, 2.15, -1.25, 1.8, .1, 2.9); k.box('paint', '#f3c62c', 0, 1.0, -1.3, 1.8, .1, 2.55);
    for (const s of [1, -1]) for (const z of [0, -.85, -1.7, -2.55]) k.cyl('chrome', '#ccc', .85 * s, 1.6, z, .022, .022, 1.15, 6); for (const s of [1, -1]) k.box('wood', '#8c5a3a', .6 * s, 1.15, -1.3, .4, .08, 2.4); wheels(k, .8, [1.7, -1.6], .36); lights(k, .66, .82, 2.62, -2.63, on);
  } else { // เก๋ง / แท็กซี่
    const two = type === 'taxi' ? color.split('/') : [color, color];
    k.prof('paint', two[0], [[2.2, .36], [2.24, .68], [2.0, .84], [1.0, .95], [-1.55, .98], [-2.2, .94], [-2.24, .5], [-2.0, .32]], 1.72, .08); k.prof('glass', '#161d26', [[1.15, .92], [.35, 1.4], [-.9, 1.43], [-1.7, .94]], 1.5, .07); k.prof('paint', two[1], [[.38, 1.4], [.25, 1.47], [-.8, 1.49], [-.98, 1.42]], 1.36, .05);
    for (const s of [1, -1]) k.box('paint', two[1], .74 * s, 1.17, -.3, .05, .5, .07); k.box('dark', '#18181c', 0, .55, 2.23, 1.1, .16, .05); wheels(k, .78, [1.38, -1.35], .33); lights(k, .64, .72, 2.2, -2.23, on); if (type === 'taxi') k.box(on ? 'glow' : 'paint', on ? [1.8, .5, .12] : '#e9c33a', 0, 1.56, -.2, .5, .13, .16);
  }
}
const COL = ['#e9e9e6', '#20242b', '#8d1a22', '#2b5a9b', '#9aa0a8', '#d9d2c0', '#3b5c46'];
export function randomCar(R, zone) { const q = R(); if (zone === 0) return [q < .8 ? 'pickup' : 'songthaew', R.pick(COL)]; if (zone < 3) return q < .35 ? ['pickup', R.pick(COL)] : q < .55 ? ['songthaew', R.pick(['#b3121d', '#1b4fa0', '#1c7a4a'])] : q < .7 ? ['tuktuk', R.pick(['#1b6fb0', '#1c7a4a', '#b3121d'])] : ['sedan', R.pick(COL)]; return q < .38 ? ['taxi', R.pick(['#e0408a/#e0408a', '#1f8a4a/#f2c21c', '#1f66c0/#1f66c0', '#f07818/#f07818'])] : q < .5 ? ['tuktuk', '#1b6fb0'] : q < .65 ? ['pickup', R.pick(COL)] : ['sedan', R.pick(COL)]; }
