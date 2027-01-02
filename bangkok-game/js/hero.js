// ตัวเอก: ท่าสเก็ตด้วยฟิสิกส์สปริง + สีหน้า + ผม/ผ้าปลิว
import { THREE, M, V, put, capture, rbox, cyl, sph, lathe, tube, cv, tex } from './lib.js';
import { loadPerson } from './people.js';
import { makeRig, rot, spring, spring3, curl } from './rig.js';
const { lerp, clamp, damp, smoothstep } = THREE.MathUtils, mixV = (a, b, t) => a.clone().lerp(b, t);
const DECK = .108;

function makeBoard() {
  return capture(() => {
    const s = new THREE.Shape(); s.absarc(0, .3, .105, 0, Math.PI); s.absarc(0, -.3, .105, Math.PI, Math.PI * 2); const mk = (d, y, mat, col, k) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .004, bevelThickness: .003, curveSegments: 14, steps: 1 }); g.rotateX(Math.PI / 2); g.scale(k, 1, k); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.max(0, Math.abs(p.getZ(i)) - .24) ** 2 * 1.9 + p.getX(i) ** 2 * 1.2); g.computeVertexNormals(); put(mat, g, 0, y, 0, col); };
    mk(.007, DECK - .008, M.smooth, 0xe2432f, 1); mk(.003, DECK - .004, M.flat, 0x24262b, .985);
    for (const z of [-.215, .215]) { put(M.metal, rbox(.06, .016, .09, .006), 0, .086, z); put(M.metal, cyl(.011, .011, .17, 10), 0, .032, z, undefined, [0, 0, Math.PI / 2]); put(M.metal, rbox(.09, .042, .034, .01), 0, .058, z); for (const x of [-.085, .085]) { put(M.smooth, cyl(.032, .032, .036, 22), x, .032, z, 0xffcf3a, [0, 0, Math.PI / 2]); put(M.metal, cyl(.011, .011, .04, 10), x, .032, z, undefined, [0, 0, Math.PI / 2]); } }
  });
}
// กระติ๊บข้าวเหนียวสะพายหลัง สายพาดตามรูปเสื้อจริง
function makeBasket(per) {
  const g = per.meshes.find(m => m.name === 'outfit').geometry.attributes.position, R = per.rest, c = V(0, R.spine01.y - .06, R.spine01.z), surf = (x, a) => { let r = .05; for (let i = 0; i < g.count; i++) { if (Math.abs(g.getX(i) - x) > .016) continue; const y = g.getY(i) - c.y, z = g.getZ(i) - c.z, k = y * Math.cos(a) + z * Math.sin(a), o = Math.abs(-y * Math.sin(a) + z * Math.cos(a)); if (k > r && o < .035) r = k; } return r + .001; };
  let back = 0; for (let i = 0; i < g.count; i++) if (Math.abs(g.getY(i) - c.y + .08) < .14 && Math.abs(g.getX(i)) < .1) back = Math.min(back, g.getZ(i) - c.z); const bz = back - .1;
  const grp = capture(() => {
    const n = [], rows = 15; for (let i = 0; i <= rows; i++) { const t = i / rows; n.push([.098 + .018 * Math.sin(t * 2.6) + (i % 2) * .0035, t * .2]); } const weave = lathe([[0, 0], [.07, 0], ...n, [0, .2]], 40), p = weave.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = 1 + .016 * Math.sin(a * 26 + Math.round(p.getY(i) * 75) * Math.PI); p.setX(i, p.getX(i) * r); p.setZ(i, p.getZ(i) * r); } weave.computeVertexNormals();
    put(M.flat, weave, 0, c.y - .2, c.z + bz, 0xc98f45); put(M.flat, lathe([[.122, 0], [.127, .012], [.124, .05], [.1, .068], [.05, .076], [0, .078]], 40), 0, c.y - .008, c.z + bz, 0xe0ac5c); for (const y of [-.005, .045]) put(M.flat, new THREE.TorusGeometry(.125, .0045, 6, 40), 0, c.y + y, c.z + bz, 0x8a5622, [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) { const x = s * .1, pts = []; for (let i = 0; i <= 11; i++) { const a = -1.75 + i / 11 * 3.3, r = surf(x, a); pts.push(V(x * (1 + .1 * Math.max(0, a - .6)), c.y + Math.cos(a) * r, c.z + Math.sin(a) * r)); } pts[0].set(x * .8, c.y - .1, c.z + back - .004); const fr = pts[11]; pts.push(V(fr.x * 1.12, fr.y - .05, fr.z - .02), V(s * R['upperarm01.L'].x * .8, fr.y - .1, c.z + .05), V(s * .12, c.y - .16, c.z + back * .8)); const cu = new THREE.CatmullRomCurve3(pts); const tg = new THREE.TubeGeometry(cu, 44, .0095, 6); put(M.flat, tg, 0, 0, 0, 0x7a3524); }
  });
  const pivot = new THREE.Group(); grp.position.copy(R.spine01).negate(); pivot.add(grp); per.B.spine01.add(pivot); const a = new THREE.Object3D(); a.position.set(.06, c.y + .0 - R.spine01.y, c.z + bz - .125 - R.spine01.z); per.B.spine01.add(a); return a;
}
// ผ้าขาวม้า: เชือก Verlet กว้าง 1 ผืน
function makeCloth(scene, n = 10, len = .62, wid = .15) {
  const t = tex(cv(128, 128, g => { g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 128, 128); g.fillStyle = 'rgba(190,30,40,.72)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 32, 0, 15, 128); g.fillRect(0, i * 32, 128, 15); } g.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 128; i += 2) { g.fillRect(i, 0, 1, 128); g.fillRect(0, i, 128, 1); } })); t.repeat.set(1, 4);
  const g = new THREE.PlaneGeometry(wid, len, 4, n - 1), me = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, side: 2, roughness: .92 })); me.castShadow = true; me.receiveShadow = true; me.frustumCulled = false; scene.add(me); const p = [...Array(n)].map(() => V()), o = p.map(() => V()); let init = false;
  return { me, step(dt, a, right, wind, T, gy) {
    if (!init || p[0].distanceTo(a) > 2) { init = true; p.forEach((v, i) => { v.copy(a); v.y -= i * len / (n - 1); o[i].copy(v); }); } const h = Math.min(dt, .033), w = V();
    for (let i = 1; i < n; i++) { const k = i / n, v = V().subVectors(p[i], o[i]).multiplyScalar(.965); o[i].copy(p[i]); w.copy(wind).multiplyScalar(1 + .5 * Math.sin(T * 9 - i * .9)); w.y += Math.sin(T * 11 - i * 1.1) * wind.length() * .45; w.x += Math.sin(T * 7.3 - i * .8) * wind.length() * .3 * k; p[i].add(v).addScaledVector(w, h * h); p[i].y -= 9.8 * h * h; if (p[i].y < gy + .03) p[i].y = gy + .03; }
    for (let q = 0; q < 6; q++) { p[0].copy(a); for (let i = 1; i < n; i++) { const d = V().subVectors(p[i], p[i - 1]), l = d.length() || 1e-4, e = (l - len / (n - 1)) / l; if (i > 1) { p[i - 1].addScaledVector(d, e * .5); p[i].addScaledVector(d, -e * .5); } else p[i].addScaledVector(d, -e); } }
    const A = g.attributes.position; for (let i = 0; i < n; i++) { const tw = Math.sin(T * 5 - i * .7) * .35 * i / n, r = right.clone().applyAxisAngle(V(0, 1, 0), tw), t2 = V().subVectors(p[Math.min(n - 1, i + 1)], p[Math.max(0, i - 1)]).normalize(), nn = V().crossVectors(t2, r); for (let j = 0; j < 5; j++) { const u = (j / 4 - .5) * wid * lerp(.35, 1, Math.min(1, i / 3)), f = Math.cos(j * 2.4 + i * .5) * .012; A.setXYZ(i * 5 + j, p[i].x + r.x * u + nn.x * f, p[i].y + r.y * u + nn.y * f, p[i].z + r.z * u + nn.z * f); } } A.needsUpdate = true; g.computeVertexNormals();
  } };
}

export async function makeHero(name, scene) {
  const per = await loadPerson('people', name), rig = makeRig(per), R = rig.R, root = new THREE.Group(), lean = new THREE.Group(), board = makeBoard(); root.add(lean); lean.add(per.root, board); scene.add(root);
  const tie = makeBasket(per), cloth = makeCloth(scene), K = per.h / 1.74, hipR = R.root.y, ank = R['foot.L'].y + .012, LEG = hipR - ank;
  per.B.head.scale.setScalar(1.07);
  const S = { t: 0, push: 0, ride: 0, pose: 0, wave: 0, air: 0, ph: 0, blink: 1.5, sac: 0, ex: 0, ey: 0, joy: 0, hv: V(), yawP: null, v: 0 }, hip = spring(0, 130, 13), hx = spring(0, 60, 10), tw = spring(0, 70, 11), sd = spring(0, 70, 9), bd = spring(.05, 80, 11), hL = spring3(95, 13), hR = spring3(95, 13), hairX = spring(0, 55, 5), hairY = spring(0, 60, 5), hairZ = spring(0, 55, 5.5), lookY = spring(0, 60, 13), lookP = spring(0, 60, 13), F = {}; let wasAir = false, vyPrev = 0;
  const face = (k, v, dt, r = 14) => { F[k] = damp(F[k] || 0, v, r, dt); per.morph(k, F[k]); };
  // s: speed, pushing, air, lean, pose, wave, vy, dt, happy, look(world V3|null), turn
  function update(dt, s) {
    S.t += dt; const t = S.t, D = (k, to, r) => S[k] = damp(S[k], to, r, dt); const moving = s.speed > 1.1 && !s.pose; D('push', s.pushing && moving && !s.air ? 1 : 0, 6); D('ride', moving || s.air ? 1 : 0, 6); D('pose', s.pose ? 1 : 0, 7); D('wave', s.wave ? 1 : 0, 6); D('air', s.air ? 1 : 0, 14); D('joy', s.happy || s.pose ? 1 : 0, 5);
    const rd = S.ride * (1 - S.push), ps = S.ride * S.push, id = 1 - S.ride; S.ph = (S.ph + dt * (1.0 + Math.min(s.speed, 9) * .03)) % 1; const a = S.ph;
    if (wasAir && !s.air) { hip.v -= 1.5 + Math.min(2.2, Math.abs(vyPrev) * .28); bd.v += 3; } wasAir = s.air; vyPrev = s.vy || 0;
    // --- เท้า ---
    const br = Math.sin(t * 1.9), shf = Math.sin(t * .55), foot = {}, sl = s.lean; // ride: เท้าขวางบอร์ด
    const rideL = { p: V(-.005, DECK + ank, .2), yaw: -1.02, pitch: 0, toe: 0 }, rideR = { p: V(.0, DECK + ank, -.235), yaw: -1.5, pitch: 0, toe: 0 };
    // push: เท้าซ้ายบนบอร์ด เท้าขวาถีบพื้น
    const pushL = { p: V(.012, DECK + ank, .13), yaw: -.22, pitch: 0, toe: 0 }; let z, y, pit = 0, toe = 0; if (a < .42) { const u = a / .42; z = lerp(.24, -.6, u ** .85); y = 0; pit = u > .45 ? (u - .45) / .55 * .95 : -.12 * (1 - u / .45); toe = Math.max(0, pit) * .8; y = Math.max(0, pit) * .12; } else { const u = (a - .42) / .58, e = u * u * (3 - 2 * u); z = lerp(-.6, .24, e); y = Math.sin(Math.min(1, u * 1.12) * Math.PI) * .2 + .11 * (1 - u) ** 2; pit = lerp(1.05, -.12, Math.min(1, u * 1.35)); } const pushR = { p: V(-.2, ank + Math.max(0, y), z), yaw: -.1, pitch: pit, toe };
    const idL = { p: V(.1, ank, .03), yaw: .16, pitch: 0, toe: 0 }, idR = { p: V(-.13, ank, -.05), yaw: -.3, pitch: 0, toe: 0 };
    const bl = (i, r, p) => { const q = { p: V().addScaledVector(i.p, id).addScaledVector(r.p, rd).addScaledVector(p.p, ps) }; for (const k of ['yaw', 'pitch', 'toe']) q[k] = i[k] * id + r[k] * rd + p[k] * ps; return q; }; foot.L = bl(idL, rideL, pushL); foot.R = bl(idR, rideR, pushR);
    if (S.air > .01) { foot.L.p.y += .1 * S.air; foot.R.p.y += .03 * S.air; foot.L.pitch -= .22 * S.air; foot.R.pitch -= .1 * S.air; }
    for (const k of ['L', 'R']) { const f = foot[k], y = f.yaw + (k === 'L' ? .12 : -.06) * S.ride; f.pole = V(Math.sin(y), .18, Math.cos(y)); }
    // --- สะโพก/ลำตัว (สปริง = มีน้ำหนัก) ---
    const stand = -.012 + br * .002, drop = id * stand - rd * (.15 + Math.min(.05, s.speed * .005) + Math.abs(sl) * .07) - ps * (.075 + .04 * Math.sin(a * Math.PI * 2 + .6)) - S.air * .1; const H = hipR + S.ride * DECK * (1 - .0 * ps) + hip.to(drop * K, dt);
    const px = hx.to(id * shf * .022 + rd * (.045 + sl * .05) + ps * (-.03 + .025 * Math.cos(a * 6.283)), dt), pz = rd * -.02 + ps * (.02 + .03 * Math.sin(a * 6.283)) + R.root.z * id; const hipYaw = id * .06 * shf + rd * -1.08 + ps * (-.22 + .2 * Math.cos(a * 6.283)), twist = tw.to(id * -.05 * shf + rd * (.5 - sl * .25) + ps * (.1 - .34 * Math.cos(a * 6.283)), dt), side = sd.to(id * -shf * .035 + rd * sl * .1 + ps * .05 * Math.sin(a * 6.283) + S.pose * .07, dt), bend = bd.to(id * (.03 + br * .008) + rd * (.3 + S.air * .1) + ps * (.34 + .06 * Math.sin(a * 6.283)) - S.pose * .05, dt);
    const hipQ = rot(id * .02 + rd * .2 + ps * .22, hipYaw, id * shf * .03 + ps * .05 * Math.sin(a * 6.283));
    // --- หัวและสายตา ---
    let ly = 0, lp = 0; if (s.look) { const l = lean.worldToLocal(s.look.clone()).sub(V(0, 1.55 * K, 0)); ly = Math.atan2(l.x, l.z); lp = Math.atan2(l.y, Math.hypot(l.x, l.z)); if (Math.abs(ly) > 1.5) { ly = 0; lp = 0; } } if ((S.sac -= dt) < 0) { S.sac = .6 + Math.random() * 2.2; S.ex = (Math.random() - .5) * .3; S.ey = (Math.random() - .5) * .12; }
    const wanderY = id * (1 - S.pose) * (1 - S.wave) * Math.sin(t * .43) * .3, hy = lookY.to(clamp(ly * .75, -1, 1) + wanderY + clamp((s.turn || 0) * .14, -.4, .4), dt), hp = lookP.to(clamp(-lp * .6, -.4, .35) + .02 + S.wave * .0, dt); const head = rot(hp + br * .006 + ps * .05, hy, S.pose * .13 + S.wave * (-.07 + Math.sin(t * 2) * .03) - sl * .1);
    const eye = [clamp(ly - hy, -.4, .4) * .8 + S.ex * (s.look ? .25 : 1), clamp(lp + hp, -.25, .25) * .7 + S.ey * (s.look ? .2 : 1)];
    // --- แขน: เป้าหมายแล้วหน่วงด้วยสปริง ---
    const sh = R['upperarm01.L'].y - hipR, sx = R['upperarm01.L'].x; const hang = sh - .5 * K, torso = k => rot(0, k, 0); const mk = (x, y, z, yaw) => V(x, y, z).applyQuaternion(torso(yaw)).add(V(px, H, pz));
    const ty = hipYaw + twist, idh = g => mk(g * (sx + .085 + br * .004), hang, .05 + g * shf * .015, ty), rideh = g => mk(g * (sx + .27 + S.air * .1), sh - .27 + S.air * .28 + g * sl * .14 + Math.sin(t * 2.3 + g) * .015, .16 - Math.abs(sl) * .04, ty), sw = Math.cos(a * 6.283), pushh = g => mk(g * (sx + .1), sh - .36 + Math.abs(sw) * .07, .14 - g * sw * .32, ty);
    const tgt = g => V().addScaledVector(idh(g), id).addScaledVector(rideh(g), rd).addScaledVector(pushh(g), ps); let tl = tgt(1), tr = tgt(-1); const wy = Math.sin(t * 7.5); tr = mixV(tr, mk(-(sx + .26 + wy * .035), sh + .2, .2, ty), S.wave); const ph = mk(-(sx + .17), sh + .1, .27, ty); tr = mixV(tr, ph, S.pose); tl = mixV(tl, mk(sx + .1, .0, .0, ty), S.pose);
    const el = (g) => V(g * (.75 + .2 * rd), -.25 * rd, -1).applyQuaternion(torso(ty)), up = Math.max(S.wave, S.pose), handR = { p: hR(tr, dt), pole: mixV(el(-1), V(-.55, -1, -.25).applyQuaternion(torso(ty)), up), w: up, fing: V(-.1 - wy * .32 * S.wave + .12 * S.pose, 1, .08), palm: V(.12, 0, 1), tw: .1 }, handL = { p: hL(tl, dt), pole: mixV(el(1), V(1, 0, -.55), S.pose), w: S.pose * .8, fing: V(-.75, -.6, .25), palm: V(-.6, .2, -.8), tw: .1 };
    const rl = .28 + .05 * br, c0 = curl(rl, rl + .08, rl + .16, rl + .22, .25), cr = curl(.16, .2, .28, .34, .1), cw = curl(.05, .04, .06, .1, 0), cp = curl(.03, .03, 1.45, 1.5, 1.0), mx = (...l) => c0.map((_, i) => l.reduce((v, [c, w]) => lerp(v, c[i], w), c0[i]));
    rig.solve({ hip: V(px, H, pz), hipQ, bend, twist, side, head, eye, foot, hand: { L: handL, R: handR }, curl: { L: mx([cr, S.ride]), R: mx([cr, S.ride], [cw, S.wave], [cp, S.pose]) }, clav: { L: .04 * S.ride + br * .006, R: .04 * S.ride + .16 * up + br * .006 } });
    // --- บอร์ด ---
    board.position.set(lerp(.34, 0, S.ride), S.air * .0, lerp(.1, 0, S.ride)); board.rotation.set(-.2 * S.air, lerp(.5, 0, S.ride), -sl * .22 * S.ride); lean.rotation.z = -sl * .2 * S.ride; lean.position.y = S.air * .02;
    // --- สีหน้า ---
    S.blink -= dt; const bk = S.blink < 0 ? Math.sin(clamp(-S.blink / .15, 0, 1) * Math.PI) : 0; if (S.blink < -.15) S.blink = Math.random() < .15 ? .12 : 1.6 + Math.random() * 3.2; const J = S.joy, A = S.air, talk = s.wave ? Math.max(0, Math.sin(t * 9) * Math.sin(t * 2.3)) * .2 : 0;
    per.morph('blinkL', Math.max(bk, .05 + J * .16)); per.morph('blinkR', Math.max(bk, .05 + J * .16)); face('smile', .16 + J * .46 + rd * .1, dt); face('open', J * .05 + A * .36 + talk + ps * .08 * (1 + Math.sin(a * 6.283)), dt, 18); face('up', J * .42, dt); face('part', J * .05 + ps * .2, dt); face('browUpL', A * .8 + J * .3 + S.ey * 1.2, dt); face('browUpR', A * .8 + J * .22, dt); face('browDown', ps * .35 + Math.abs(sl) * .3 * (1 - J), dt); face('squintL', ps * .25 + rd * .15, dt); face('squintR', ps * .25 + rd * .15, dt); face('wideL', A * .5, dt); face('wideR', A * .5, dt); face('nose', J * .15, dt); face('purse', 0, dt);
    // --- ลม: แรงเฉื่อยในพิกัดตัวละคร ---
    const acc = (s.speed - S.v) / Math.max(dt, .004); S.v = s.speed; const hq = rig.W.head, dn = V(0, -1, 0).sub(V(0, -1, 0).applyQuaternion(hq)); const U = per.U; U.uT.value = t; U.uGust.value = .14 + Math.min(1, s.speed / 9) * .75 + S.air * .3;
    U.uWind.value.set(hairX.to(dn.x * 1.1 - (s.turn || 0) * s.speed * .045, dt), hairY.to(dn.y * .6 + clamp(-(s.vy || 0) * .2, -.8, 1.4) * S.air + s.speed * .035, dt), hairZ.to(dn.z * 1.1 - s.speed * .125 - clamp(acc, -8, 8) * .03, dt));
    root.updateMatrixWorld(true); const w = V(); tie.getWorldPosition(w); const f = V(Math.sin(root.rotation.y), 0, Math.cos(root.rotation.y)), rg = V(f.z, 0, -f.x); cloth.step(dt, w, rg, f.multiplyScalar(-s.speed * 3.2).add(V(Math.sin(t * 1.3) * .8, 0, Math.cos(t) * .6)), t, s.gy || 0);
  }
  return { root, update, per, rig, name, dispose() { scene.remove(root, cloth.me); }, show(v) { root.visible = cloth.me.visible = v; } };
}
