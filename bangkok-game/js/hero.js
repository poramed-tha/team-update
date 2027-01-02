// "น้องไถ" ตัวเอก: กระติ๊บข้าวเหนียวเป็นเป้ + ผ้าขาวม้า
import { THREE, M, V, put, capture, rbox, cyl, sph, lathe, tube, cv, tex } from './lib.js';
const UP = V(0, 1, 0), SKIN = 0xf3b88d, JK = 0x17a398, JK2 = 0xfff3dd, PANT = 0x2b2f52, HAIR = 0x2a1c2c, TIP = 0xff6a4d;

function spike(len, w, bend, tip) {
  const g = new THREE.ConeGeometry(w, len, 9, 7), p = g.attributes.position, c = [], a = new THREE.Color(HAIR), b = new THREE.Color(tip ? TIP : 0x4a3048), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const t = p.getY(i) / len + .5; p.setXYZ(i, p.getX(i) * (1 + .55 * Math.sin(t * 3)), p.getY(i) + len / 2, p.getZ(i) * .6 - bend * t * t); k.copy(a).lerp(b, tip ? Math.max(0, t * 1.7 - .5) : t * .7); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
function limbMesh(r0, r1, len, col, parts) { return capture(() => { put(M.flat, cyl(r1, r0, len, 14), 0, 0, 0, col); put(M.flat, sph(r0, 14, 10), 0, -len / 2, 0, col); put(M.flat, sph(r1, 14, 10), 0, len / 2, 0, col); parts && parts(len); }); }

export function makeHero() {
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(), board = new THREE.Group(); root.add(body, board); body.add(head);
  // บอร์ด
  board.add(capture(() => {
    const s = new THREE.Shape(); s.absellipse(0, .58, .2, .22, 0, Math.PI); s.absellipse(0, -.58, .2, .22, Math.PI, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: .03, bevelSize: .01, bevelThickness: .01, curveSegments: 12, steps: 1 }); g.rotateX(Math.PI / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = Math.abs(p.getZ(i)); p.setY(i, p.getY(i) + Math.max(0, z - .5) ** 2 * 1.1); } g.computeVertexNormals(); put(M.smooth, g, 0, .19, 0, 0xff6a4d);
    put(M.flat, rbox(.34, .012, 1.1, .005), 0, .205, 0, 0x26282e); for (const z of [-.42, .42]) { put(M.metal, cyl(.03, .03, .36, 8), 0, .1, z, undefined, [0, 0, Math.PI / 2]); for (const x of [-.16, .16]) put(M.smooth, cyl(.07, .07, .08, 14), x, .07, z, 0xffd23e, [0, 0, Math.PI / 2]); }
  }));
  // ลำตัว (จุดหมุนที่สะโพก)
  body.add(capture(() => {
    put(M.flat, lathe([[0, -.1], [.19, -.1], [.235, 0], [.23, .1]], 20), 0, 0, 0, PANT, 0, [1, 1, .82]);
    put(M.flat, lathe([[.25, .03], [.275, .06], [.27, .14], [.262, .3], [.235, .42], [.16, .5], [.1, .53]], 24), 0, 0, 0, JK, 0, [1, 1, .82]);
    put(M.flat, lathe([[.28, .03], [.29, .06], [.28, .1]], 24), 0, 0, 0, JK2, 0, [1, 1, .82]); put(M.flat, rbox(.15, .42, .05, .02), 0, .27, .2, JK2, [-.06, 0, 0]); for (const s of [-1, 1]) put(M.smooth, rbox(.028, .42, .02, .008), s * .085, .27, .228, 0xffc23e, [-.06, 0, 0]);
    put(M.flat, new THREE.TorusGeometry(.135, .055, 8, 20), 0, .52, 0, JK2, [Math.PI / 2, 0, 0]);
    // กระติ๊บ
    const c = []; for (let i = 0; i < 9; i++) c.push([.165 + .018 * Math.sin(i / 8 * Math.PI) + (i % 2) * .008, i * .042]); put(M.flat, lathe([[0, 0], ...c, [0, .34]], 20), 0, .08, -.33, 0xd79a4b); put(M.flat, lathe([[.195, .32], [.2, .36], [.19, .4], [.12, .44], [0, .45]], 20), 0, .08, -.33, 0xe8b466); for (let i = 0; i < 4; i++) put(M.flat, new THREE.TorusGeometry(.188, .008, 5, 22), 0, .15 + i * .07, -.33, 0x9a6224, [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) put(M.flat, tube([V(s * .13, .2, -.2), V(s * .17, .5, -.1), V(s * .175, .48, .1), V(s * .17, .24, .2), V(s * .16, .12, .1)], .024, 16, 6), 0, 0, 0, 0x9c3b2c);
  }));
  // ผ้าขาวม้า
  const pk = tex(cv(64, 64, g => { g.fillStyle = '#fff4e2'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(207,38,44,.75)'; for (let i = 0; i < 4; i++) { g.fillRect(i * 16, 0, 8, 64); g.fillRect(0, i * 16, 64, 8); } })); pk.repeat.set(1, 3);
  const sg = new THREE.PlaneGeometry(.2, .75, 2, 9); sg.translate(0, -.375, 0); const scarf = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: pk, side: 2, roughness: .9 })); scarf.position.set(.2, .06, -.17); scarf.castShadow = true; body.add(scarf); const base = sg.attributes.position.array.slice();
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.262, .05, 8, 28), new THREE.MeshStandardMaterial({ map: pk.clone(), roughness: .9 })); belt.material.map.repeat.set(7, 1); belt.rotation.x = Math.PI / 2; belt.scale.set(1, .84, 1); belt.position.y = .03; body.add(belt);
  // หัว
  head.position.y = .52; const hb = capture(() => {
    put(M.smooth, sph(.39, 32, 24), 0, .36, 0, SKIN, 0, [1.03, .95, .97]); put(M.smooth, sph(.035, 10, 8), 0, .27, .395, 0xeaa379);
    for (const s of [-1, 1]) { put(M.smooth, sph(.085, 14, 10), s * .395, .3, 0, SKIN, 0, [.55, 1, .85]); put(M.smooth, sph(.05, 10, 8), s * .42, .3, .012, 0xe39a73, 0, [.5, 1, .8]); }
    put(M.smooth, cyl(.1, .1, .1, 10), 0, 0, 0, SKIN); put(M.smooth, sph(.415, 30, 20), 0, .43, -.055, HAIR, 0, [1.03, .95, .96]);
    const S = (x, y, z, rx, rz, l, w, b, t) => put(M.smooth, spike(l, w, b, t), x, y, z, undefined, [rx, 0, rz]);
    for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) { const a = (i - 3) * .42 + (r % 2) * .2, el = .1 + r * .42; const x = Math.sin(a) * Math.cos(el) * .33, y = .42 + Math.sin(el) * .33, z = -Math.cos(a) * Math.cos(el) * .33 - .03; S(x, y, z, -(1.75 - r * .42), -a * .85, .36 + (r % 2) * .05, .15, .06, (i + r) % 3 === 0); }
    [[-.3, .66, .1, .5, .9], [-.14, .76, .12, .35, .35], [.05, .78, .12, .3, -.2], [.22, .72, .1, .45, -.7], [0, .82, -.08, -.35, 0]].forEach(([x, y, z, rx, rz], i) => S(x, y, z, rx, rz, .34, .14, -.08, i % 2));
    // หน้าม้า
    [[-.3, .63, .25, 2.8, -.3], [-.17, .68, .32, 2.72, -.22], [-.02, .7, .345, 2.7, -.12], [.13, .69, .33, 2.72, .12], [.27, .65, .27, 2.8, .28]].forEach(([x, y, z, rx, rz], i) => S(x, y, z, rx, rz, [.25, .25, .21, .24, .25][i], .12, -.05, i === 1 || i === 3));
    for (const s of [-1, 1]) S(s * .36, .5, .08, 2.95, s * .12, .3, .09, .02, false);
  });
  const fc = cv(512, 512, () => { }), ft = tex(fc, true, false), fg = new THREE.SphereGeometry(.397, 32, 24, Math.PI / 2 - .95, 1.9, Math.PI / 2 - .78, 1.45); fg.scale(1.03, .95, .97);
  const face = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, transparent: true, roughness: .3, polygonOffset: true, polygonOffsetFactor: -2 })); face.position.y = .36; head.add(hb, face);
  let fs = ''; const drawFace = (mode) => {
    if (mode === fs) return; fs = mode; const g = fc.getContext('2d'); g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = 256 + s * 104, y = 268;
      const r = g.createRadialGradient(x + s * 36, y + 78, 4, x + s * 36, y + 78, 44); r.addColorStop(0, 'rgba(255,92,80,.5)'); r.addColorStop(1, 'rgba(255,92,80,0)'); g.fillStyle = r; g.fillRect(x + s * 36 - 50, y + 28, 100, 100);
      g.strokeStyle = '#3a2230'; if (mode === 'blink' || mode === 'happy') { g.lineWidth = 13; g.beginPath(); mode === 'happy' ? g.arc(x, y + 22, 40, Math.PI * 1.15, Math.PI * 1.85) : g.arc(x, y - 20, 40, Math.PI * .2, Math.PI * .8); g.stroke(); }
      else {
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, 43, 56, 0, 0, 7); g.fill(); const e = g.createLinearGradient(0, y - 48, 0, y + 50); e.addColorStop(0, '#2b1420'); e.addColorStop(.5, '#8a3a1e'); e.addColorStop(1, '#ffae4f'); g.fillStyle = e; g.beginPath(); g.ellipse(x - s * 4, y + 3, 34, 48, 0, 0, 7); g.fill();
        g.fillStyle = '#1c0c14'; g.beginPath(); g.ellipse(x - s * 4, y + 3, 16, 25, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + 9, y - 19, 11, 14, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x - 14, y + 24, 6, 0, 7); g.fill();
        g.lineWidth = 14; g.beginPath(); g.ellipse(x, y, 45, 57, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(x + s * 40, y - 24); g.lineTo(x + s * 60, y - 36); g.stroke();
      }
      g.lineWidth = 14; g.strokeStyle = '#3a2230'; g.beginPath(); g.moveTo(x - s * 34, y - 82); g.quadraticCurveTo(x + s * 8, y - 104, x + s * 42, y - 82); g.stroke();
    }
    if (mode === 'happy') { g.fillStyle = '#8c2430'; g.beginPath(); g.moveTo(206, 372); g.quadraticCurveTo(256, 384, 306, 372); g.quadraticCurveTo(298, 432, 256, 434); g.quadraticCurveTo(214, 432, 206, 372); g.fill(); g.fillStyle = '#ff8c86'; g.beginPath(); g.ellipse(256, 420, 26, 12, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(222, 378, 68, 9); }
    else { g.strokeStyle = '#8c3a34'; g.lineWidth = 9; g.beginPath(); g.moveTo(222, 380); g.quadraticCurveTo(262, 404, 300, 372); g.stroke(); } ft.needsUpdate = true;
  }; drawFace('open');
  // แขนขา
  const L = { thigh: .25, shin: .27, up: .23, fore: .22 }, parts = [];
  for (const s of [-1, 1]) {
    const thigh = limbMesh(.125, .145, L.thigh, PANT), shin = limbMesh(.07, .1, L.shin, SKIN, l => { put(M.flat, cyl(.09, .082, .11, 14), 0, -l * .3, 0, 0xffffff); put(M.flat, cyl(.092, .09, .025, 14), 0, -l * .2, 0, TIP); });
    const shoe = capture(() => { put(M.smooth, rbox(.19, .07, .36, .03), 0, .035, .05, 0xffffff); put(M.flat, sph(.11, 14, 10), 0, .09, .12, TIP, 0, [.88, .75, 1.15]); put(M.flat, rbox(.17, .15, .2, .05), 0, .12, -.03, TIP); put(M.flat, rbox(.1, .03, .14, .01), 0, .165, .09, 0xffffff, [.5, 0, 0]); });
    const up = limbMesh(.088, .1, L.up, JK), fore = limbMesh(.082, .09, L.fore, JK, l => put(M.flat, cyl(.088, .088, .05, 14), 0, -l * .45, 0, JK2));
    const hand = capture(() => { put(M.smooth, sph(.082, 14, 10), 0, 0, 0, SKIN, 0, [.8, 1, 1]); put(M.smooth, sph(.035, 8, 6), 0, .01, .075, SKIN); }); root.add(thigh, shin, shoe, up, fore, hand); parts.push({ s, thigh, shin, shoe, up, fore, hand });
  }
  const place = (m, a, b) => { m.position.addVectors(a, b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, V().subVectors(a, b).normalize()); };
  const ik = (a, b, l1, l2, poleV, m1, m2) => { const d = V().subVectors(b, a); let n = d.length(); const mx = (l1 + l2) * .999; if (n > mx) { d.multiplyScalar(mx / n); n = mx; b = a.clone().add(d); } d.normalize(); const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const p = poleV.clone().addScaledVector(d, -poleV.dot(d)).normalize(); const k = a.clone().addScaledVector(d, x).addScaledVector(p, h); place(m1, a, k); place(m2, k, b); return b; };
  const st = { stance: 0, crouch: 0, t: 0, blink: 2, push: 0, pose: 0 };
  const lerp = THREE.MathUtils.lerp, damp = THREE.MathUtils.damp;
  // s: {speed, pushing, air, lean, pose(0/1), wave}
  function update(dt, s) {
    st.t += dt; const t = st.t; st.push = damp(st.push, s.pushing && !s.air && !s.pose ? 1 : 0, 9, dt); st.stance = damp(st.stance, s.speed > 1.5 && !s.pose ? 1 - st.push * .75 : .0, 7, dt); st.crouch = damp(st.crouch, s.air ? .5 : s.speed > 1.5 ? .35 : 0, 9, dt); st.pose = damp(st.pose, s.pose ? 1 : 0, 9, dt);
    const ph = t * 6.2, sw = st.push, yaw = -st.stance * 1.05, c = st.crouch; const hipY = .2 + .58 - c * .16 + Math.sin(t * 2.4) * .006 - sw * .05 + Math.abs(Math.sin(ph)) * .02 * sw;
    body.position.set(0, hipY, 0); body.rotation.set(.08 + c * .5 + sw * .12 - st.pose * .08, yaw, s.lean * .25, 'YXZ'); if (st.pose > .01) body.rotation.z += st.pose * .09;
    head.rotation.set(-c * .42 - sw * .1, -yaw * .88 + Math.sin(t * .8) * .06 * (1 - st.stance), st.pose * -.16, 'YXZ');
    board.rotation.set(s.air ? -.22 : 0, 0, s.lean * .18); board.position.y = 0; root.updateMatrixWorld(true);
    const inv = root.matrixWorld.clone().invert(), loc = (x, y, z) => V(x, y, z).applyMatrix4(body.matrixWorld).applyMatrix4(inv); const wide = lerp(.12, .36, st.stance * (1 - sw)), cs = Math.cos(yaw), sn = Math.sin(yaw);
    for (const p of parts) {
      const q = p.s, h = loc(q * .115, -.02, 0); let f = V(q * .1, .21, .04); const side = V(0, .21, q * -.36 * -1); f.lerp(side, st.stance * (1 - sw)); let fy = lerp(0, -1.15 * 1, st.stance * (1 - sw)), tilt = 0;
      if (sw > .02) { if (q > 0) f.lerp(V(.02, .21, .2), sw); else { const a = ph % (Math.PI * 2), b = V(-.26, .01 + Math.max(0, Math.sin(a)) * .24, .06 + Math.cos(a) * .42); f.lerp(b, sw); tilt = sw * Math.max(0, -Math.cos(a)) * .6; fy *= 1 - sw; } }
      if (s.air) f.y += .02; const ank = f.clone().add(V(0, .13, 0)); const e = ik(h, ank, L.thigh, L.shin, V(sn * .8 + q * .15, 0, cs), p.thigh, p.shin); p.shoe.position.copy(e).add(V(0, -.13, 0)); p.shoe.rotation.set(tilt, fy, 0, 'YXZ');
      const sh = loc(q * .25, .42, 0), g = Math.sin(t * 2.4) * .01, air = s.air ? 1 : 0; let hd = [q * lerp(.34, .52, st.stance), lerp(.02, .16, st.stance) + g + air * .3, lerp(.1, .1, st.stance)]; if (sw > .05) hd = [q * .36, lerp(hd[1], .12, sw), lerp(hd[2], -Math.cos(ph) * q * .3, sw)];
      if (s.wave && q > 0) { hd = [.42 + Math.sin(t * 9) * .07, .78, .12]; } if (st.pose > .02) { const P = q > 0 ? [.34, .86, .2] : [-.42, .1, .05]; hd = hd.map((v, i) => lerp(v, P[i], st.pose)); }
      const pe = ik(sh, loc(...hd), L.up, L.fore, loc(q * .7, .05, -.35).sub(sh), p.up, p.fore); p.hand.position.copy(pe); p.hand.quaternion.copy(p.fore.quaternion);
    }
    const a = sg.attributes.position, sp = Math.min(1, s.speed / 9); for (let i = 0; i < a.count; i++) { const y = -base[i * 3 + 1], k = y / .75; a.setXYZ(i, base[i * 3] + Math.sin(t * 7 - y * 6) * .05 * k * (sp + .2), -y * (1 - sp * .55), -y * sp * .85 + Math.sin(t * 9 - y * 8) * .07 * k * (sp + .15)); } a.needsUpdate = true;
    st.blink -= dt; if (st.blink < -.13) st.blink = 1.5 + Math.random() * 3; drawFace(s.pose || s.happy ? 'happy' : st.blink < 0 ? 'blink' : 'open');
  }
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return { root, update };
}
