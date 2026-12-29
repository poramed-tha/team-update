// ฉาก 3 มิติ: ถนน ตึก ห้อง ตัวละคร กล้อง
const W = 4.4, H = 2.9, DP = 3.6, LX = W * 1.5 + .75;
let R, SC, CAM, SUN, HEMI, bld, chars = {}, catM, clock = 0, cars = [], amb = [], stars, moonG;
const cam = { yaw: .22, pitch: .1, dist: 17, y: 2.6, x: .4, ty: 2.6, td: 17, tyaw: .22, tx: .4 };
const world = {};
function signTex(t, bg, fg, w = 1024, h = 160) { return canvTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); let z = h * .52; do { g.font = `500 ${z}px ${F}`; z -= 4; } while (g.measureText(t).width > w - 90); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, h / 2 + 4); }); }
function initWorld(cv) {
  R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  SC = new T.Scene(); SC.background = new T.Color('#8fd6ee'); SC.fog = new T.Fog('#bfe8f0', 58, 120); CAM = new T.PerspectiveCamera(32, 1, .5, 160);
  HEMI = new T.HemisphereLight('#fffaf0', '#d9a98a', 1.9); SC.add(HEMI);
  SUN = new T.DirectionalLight('#fff0d6', 2.5); SUN.position.set(-7, 14, 17); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048); SUN.shadow.bias = -.0006; SUN.shadow.normalBias = .03; SC.add(SUN, SUN.target);
  street(); bld = new T.Group(); SC.add(bld); catM = makeCat(); SC.add(catM); catM.userData = { x: -1, f: 0, tx: 2, wait: 0 };
  const fit = () => { const r = cv.parentElement.getBoundingClientRect(); R.setSize(r.width, r.height, false); CAM.aspect = r.width / r.height; CAM.updateProjectionMatrix(); }; new ResizeObserver(fit).observe(cv.parentElement); fit(); controls(cv);
}
function street() {
  const b = new B();
  b.box(120, .1, 7, '#56606b', 0, -.24, 8.6).box(120, .2, 3.2, '#d8c9b4', 0, -.12, 3.55).box(120, .24, .25, '#f7ead0', 0, -.1, 5.1).box(120, .1, 40, '#9cc47c', 0, -.3, 30).box(120, .1, 40, '#b9ab94', 0, -.2, -17);
  for (let i = -20; i < 20; i++) { b.box(1.4, .01, .14, '#fff', i * 3, -.18, 8.6); b.box(.03, .01, 3.1, '#bfae97', i * 1.5, -.015, 3.55); if (i % 2) b.box(1.5, .245, .26, i % 4 > 0 ? '#e5383b' : '#fff', i * 3, -.1, 5.1); }
  // ตึกแถวเพื่อนบ้าน
  const shop = (x, f, c, w = 5) => { b.box(w, f * 2.7, 5, c, x, f * 1.35, -1.1).box(w + .15, .25, 5.2, shade(c, -.25), x, f * 2.7, -1.1); for (let i = 0; i < f; i++) { if (i) for (const u of [-1.2, 1.2]) b.box(1.3, 1.4, .1, '#fff', x + u, i * 2.7 + 1.45, 1.42).box(1.1, 1.2, .1, '#5b8ba8', x + u, i * 2.7 + 1.45, 1.46).box(.05, 1.2, .1, '#fff', x + u, i * 2.7 + 1.45, 1.5).box(1.4, .5, .3, '#e3d6c0', x + u, i * 2.7 + .45, 1.55); else b.box(w - .7, 1.9, .1, '#8a98a5', x, 1, 1.42).box(w - .2, .12, 1, i % 2 ? '#2a9d8f' : '#e5383b', x, 2.25, 1.9, .25); } };
  shop(13.4, 3, '#f2c9a0', 5.4); shop(18.6, 4, '#a9d6c9'); shop(23.8, 2, '#f3dc8c'); shop(29, 5, '#e3a7a0'); shop(-11, 5, '#6b3f8f', 5.6); shop(-16.6, 3, '#f0e2c6'); shop(-21.8, 4, '#f2b38f'); shop(-27, 2, '#9fc6df');
  for (let i = 0; i < 9; i++) { b.box(4 + i % 3, 14 + (i * 7) % 11, 4, ['#b9d3dc', '#c9dde2', '#a9c8d4'][i % 3], -40 + i * 10, 6, -24); }
  // ต้นไม้ เสาไฟ สายไฟพันกัน
  for (const x of [-7.4, 8.6, 21, -19]) { b.cyl(.13, 2, '#7a5636', x, 1, 4.6); for (let i = 0; i < 7; i++) b.sph(.62, i % 2 ? '#3f9b55' : '#57b567', x + Math.cos(i * 2.1) * .5, 2.4 + (i % 3) * .4, 4.6 + Math.sin(i * 2.1) * .45); b.box(1, .3, 1, '#c98a5b', x, .08, 4.6); }
  for (const x of [-9.4, 10.6, 30, -29]) { b.cyl(.14, 8, '#a8a295', x, 4, 4.9, 0, 0, 0, .8).box(1.9, .14, .14, '#8a857a', x, 7.4, 4.9).box(1.5, .14, .14, '#8a857a', x, 6.8, 4.9).cyl(.3, .8, '#8f979f', x + .5, 6.2, 4.9); }
  const wires = new T.Group(); for (let i = 0; i < 7; i++) for (const [a, c] of [[-29, -9.4], [-9.4, 10.6], [10.6, 30]]) { const y = 6.5 + i * .16, z = 4.9 + (i % 3 - 1) * .3, q = new T.QuadraticBezierCurve3(V(a, y, z), V((a + c) / 2, y - 1 - i % 4 * .3, z), V(c, y, z)); wires.add(new T.Line(new T.BufferGeometry().setFromPoints(q.getPoints(16)), new T.LineBasicMaterial({ color: '#2b2f36' }))); } wires.visible = false; world.wires = wires; SC.add(wires);
  // รถเข็นลูกชิ้น
  b.box(1.6, .9, .8, '#e5383b', 9.2, .6, 3.4).box(1.5, .5, .7, '#d8eef5', 9.2, 1.3, 3.4).box(2, .1, 1.3, '#f4c542', 9.2, 2.1, 3.4).cyl(.03, .7, '#888', 8.5, 1.8, 3.4).cyl(.03, .7, '#888', 9.9, 1.8, 3.4); for (const x of [8.7, 9.7]) b.cyl(.28, .1, '#222', x, .2, 3.85, 1.57);
  // ม้านั่ง กระถาง
  b.box(1.5, .1, .45, '#a5673f', -5.6, .45, 3.1).box(1.5, .4, .08, '#a5673f', -5.6, .8, 2.9).box(.1, .45, .4, '#555', -6.1, .2, 3.1).box(.1, .45, .4, '#555', -5.1, .2, 3.1);
  SC.add(b.mesh());
  const s = plate(5, .95, signTex('ไวไวการบัญชี ปิดงบใน 3 วัน', '#2a0f47', '#ffcf4d'), 1); s.position.set(-11, 3.0, 1.65); SC.add(s); world.rival = s;
  const s2 = plate(4.4, .6, signTex('ก๋วยเตี๋ยวเรือสรุปงบ', '#c1121f', '#ffffff')); s2.position.set(13.4, 2.8, 1.5); SC.add(s2);
  // เมฆ
  world.cl = []; for (let i = 0; i < 6; i++) { const c = new B(); for (let j = 0; j < 5; j++) c.sph(1.6 - Math.abs(j - 2) * .35, '#ffffff', j * 1.5, Math.sin(j) * .3, 0, 1.2, .7, .8); const m = c.mesh(new T.MeshBasicMaterial({ color: '#fff', fog: false }), 0); m.position.set(-40 + i * 16, 17 + i % 3 * 4, -34); SC.add(m); world.cl.push(m); }
  // รถ
  const car = (c, kind) => { const k = new B(); if (kind) { k.box(1.7, .3, 1.1, c, 0, .5, 0).box(1.9, .1, 1.2, '#1d3a8a', 0, 1.55, 0).box(.5, .5, .9, c, .8, .75, 0).box(.7, .35, 1, '#f4c542', -.4, .8, 0).box(.05, .8, .05, '#ddd', .7, 1.2, .5).box(.05, .8, .05, '#ddd', -.8, 1.2, .5).box(.05, .8, .05, '#ddd', -.8, 1.2, -.5); } else k.box(3, .6, 1.4, c, 0, .6, 0).box(1.7, .55, 1.25, '#223', -.1, 1.15, 0).box(1.6, .1, 1.3, shade(c, .2), -.1, 1.45, 0).box(.4, .18, .3, '#f4c542', -.1, 1.58, 0).box(.05, .2, 1.1, '#fff3b0', 1.5, .65, 0); for (const x of [-.9, .9]) for (const z of [-.6, .6]) k.cyl(.28, .2, '#1b1b20', x * (kind ? .75 : 1), .28, z, 1.57); return k.mesh(); };
  [['#ff5fa2', 0, 7.3, 1], ['#38b06b', 1, 7.3, 1], ['#ffd12e', 0, 9.9, -1], ['#3f8efc', 0, 9.9, -1]].forEach(([c, k, z, d], i) => { const m = car(c, k); m.position.set(-30 + i * 19, -.19, z); m.rotation.y = d < 0 ? Math.PI : 0; SC.add(m); cars.push({ m, d, v: 3 + i * .7 }); });
}
const cellX = c => (c - 1) * W;
let cellPick = [];
function disposeG(g) { g.traverse(o => { if (o.geometry && !Object.values(GC).includes(o.geometry)) o.geometry.dispose(); }); }
function buildBld() {
  disposeG(bld); SC.remove(bld); bld = new T.Group(); SC.add(bld);
  const ex = S.ext.c, b = new B(), dk = shade(ex, -.25), hw = W * 1.5, n = S.floors, zc = -.1;
  b.box(W * 3 + 2.4, .3, DP + .9, '#b8a48c', .6, -.12, 0);
  for (let f = 0; f < n; f++) {
    const y = f * H;
    for (let c = 0; c < 3; c++) {
      const r = S.rooms[f + '-' + c], x = cellX(c), raw = !r, wl = raw ? '#b9b2a8' : r.w, fl = raw ? '#8f8a82' : r.f;
      b.box(W - .1, .08, DP - .1, fl, x, y + .02, zc);
      if (!raw) for (let i = 0; i < 5; i++) b.box(W - .1, .012, .025, shade(fl, -.16), x, y + .065, -1.4 + i * .68);
      b.box(W - .1, H - .2, .1, wl, x, y + H / 2, -DP / 2 - .05).box(.06, H - .2, DP - .2, shade(wl, -.1), x - W / 2 + .1, y + H / 2, zc).box(.06, H - .2, DP - .2, shade(wl, -.1), x + W / 2 - .1, y + H / 2, zc);
      if (raw) { for (let i = 0; i < 5; i++) b.box(.5 + i % 2 * .3, .02, .02, '#a39b90', x - 1.4 + i * .7, y + .7 + i % 3 * .6, -DP / 2 + .01); b.box(.7, .5, .5, '#c99a5f', x - 1.3, y + .3, -1).cyl(.2, .4, '#8ecae6', x + 1.2, y + .25, -1); }
      else {
        b.box(W - .15, .12, .04, shade(wl, -.3), x, y + .12, -DP / 2 + .02);
        if (!['arch', 'train', 'serv'].includes(r.t)) b.box(1.3, 1.05, .06, '#fff', x - 1.25, y + 1.75, -DP / 2 + .02).box(1.15, .9, .05, '#a8e0f2', x - 1.25, y + 1.75, -DP / 2 + .04).box(.05, .9, .06, '#fff', x - 1.25, y + 1.75, -DP / 2 + .05).box(1.4, .06, .14, '#fff', x - 1.25, y + 1.2, -DP / 2 + .07);
        b.box(1.1, .05, .3, '#fff6d8', x, y + H - .16, .2);
        const q = new B(); RM[r.t](q); const m = q.mesh(); m.position.set(x, y + .06, 0); bld.add(m);
        const lv = r.lv || 1; for (let i = 0; i < lv; i++) b.sph(.07, '#f4c542', x - 1.95 + i * .2, y + H - .32, 1.6);
        (r.d || []).forEach((id, i) => { if (!id) return; const g = makeDeco(id); if (i === 0) g.position.set(x + (r.t === 'train' ? 1.55 : .55), y + 2.05, -DP / 2 + .06); else { const back = { sofa: .2 }[id] || 0; g.position.set(x + (i === 1 ? -1.72 : 1.72), y + .06, (['arch', 'serv', 'pantry'].includes(r.t) ? .55 : -1.2) + back); g.scale.setScalar(.88); } bld.add(g); });
      }
    }
    // พื้นชั้น เสา ช่องลิฟต์
    b.box(W * 3 + .3, .16, DP + .25, dk, 0, y + H - .06, zc); for (let c = 0; c < 4; c++) b.box(.16, H, .2, ex, -hw + c * W, y + H / 2, DP / 2 - .12);
    b.box(1.4, .08, DP - .6, '#5d6670', LX, y + .02, -.3).box(1.4, H, .1, '#cfd8df', LX, y + H / 2, -1.6).box(.1, H, .1, ex, LX + .72, y + H / 2, 1.2).box(1.4, .12, .12, ex, LX, y + H - .06, 1.2).box(.03, H, .03, '#e5383b', LX - .3, y + H / 2, -1.5).box(.03, H, .03, '#e5383b', LX + .3, y + H / 2, -1.5);
  }
  const top = n * H; b.box(W * 3 + 2.4, .22, DP + .5, ex, .6, top + .06, zc).box(W * 3 + 2.4, .45, .12, ex, .6, top + .32, DP / 2 + .1).box(1.5, 1.1, 1.6, dk, LX, top + .6, -.7);
  b.box(.1, n * H, DP, ex, -hw - .08, top / 2, zc).box(.1, n * H, DP - .3, ex, LX + .75, top / 2, zc - .1);
  const rf = S.ext.r; if (rf === 'garden') { for (let i = 0; i < 7; i++) { b.box(1.3, .4, .7, '#a5673f', -5.4 + i * 1.7, top + .35, -.6 + i % 2 * .5).sph(.45, i % 2 ? '#3f9b55' : '#57b567', -5.4 + i * 1.7, top + .85, -.6 + i % 2 * .5, 1.2, .9, .8); for (let j = 0; j < 3; j++) b.sph(.09, ['#ff5fa2', '#ffd12e', '#fff'][j], -5.7 + i * 1.7 + j * .3, top + 1.1, -.25 + i % 2 * .5); } }
  if (rf === 'tank') { b.cyl(1, 1.8, '#f29a3f', -3, top + 1.3, -.4).add(geo('cone', () => new T.ConeGeometry(1, 1, 18)), '#c96d1c', -3, top + 2.45, -.4, 1.05, .5, 1.05); for (const s of [-1, 1]) b.add(geo('ear', () => new T.ConeGeometry(1, 1, 4)), '#c96d1c', -3 + s * .6, top + 2.6, -.1, .28, .6, .2).sph(.13, '#1d1410', -3 + s * .35, top + 1.55, .55); b.sph(.09, '#e5596a', -3, top + 1.3, .6); }
  if (rf === 'calc') { b.box(3.2, 3.6, .7, '#1d3a8a', -2.6, top + 2, -.4, -.12).box(2.7, .8, .1, '#bfe6c8', -2.6, top + 3.1, -.12, -.12); for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) b.box(.5, .4, .16, c === 3 ? '#e5383b' : '#fff', -3.63 + c * .68, top + 2.3 - r * .52, .0 + r * .06, -.12); }
  bld.add(b.mesh());
  const sg = plate(W * 2.1, 1.05, signTex(S.office, '#1d3a8a', '#ffffff', 1024, 128), 1); sg.position.set(0, top + .62, DP / 2 + .2); bld.add(sg);
  SUN.target.position.set(0, top / 2, 0); SUN.position.set(-7, top / 2 + 11, 17); const sc = SUN.shadow.camera, z = Math.max(9, top * .75); sc.left = -11; sc.right = 11; sc.top = z; sc.bottom = -z; sc.near = 1; sc.far = 50; sc.updateProjectionMatrix();
}
// ---------- ตัวละครในตึก ----------
function spot(s) { // จุดประจำของพนักงานตามสถานะ
  if (s.rest) { const p = Object.keys(S.rooms).find(k => S.rooms[k].t === 'pantry'); if (p) { const [f, c] = p.split('-').map(Number); return { f, x: cellX(c) + (hash(s.id) % 3 - 1) * .85, z: .85, m: 'rest' }; } return { f: 0, x: -5.6 + hash(s.id) % 3 * .8, z: 3.5, m: 'rest', out: 1 }; }
  if (!s.room || !S.rooms[s.room]) return { f: 0, x: -2.2 + hash(s.id) % 7 * .85, z: 2.8, m: 'idle', out: 1 };
  const [f, c] = s.room.split('-').map(Number), t = S.rooms[s.room].t, i = S.staff.filter(q => q.room === s.room).indexOf(s);
  if (t === 'recep') return { f, x: cellX(c) + .2, z: -.45, m: 'idle' };
  return { f, x: cellX(c) + (i ? 1 : -1), z: -.3, m: s.job ? 'type' : 'idle', sit: 1 };
}
const hash = s => [...s].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7);
function syncChars() {
  for (const id in chars) if (!S.staff.some(s => s.id === id)) { SC.remove(chars[id].g); delete chars[id]; }
  for (const s of S.staff) if (!chars[s.id]) { const g = makeChar(lookOf(s.id)); const p = spot(s); g.position.set(8.8, 0, 2.9); SC.add(g); chars[s.id] = { g, f: 0, y: 0, x: 8.8, z: 2.9, ph: Math.random() * 9 }; }
}
function moveChar(o, p, dt) {
  const v = 2.6 * dt, go = (k, t) => { const d = t - o[k]; if (Math.abs(d) <= v) { o[k] = t; return true; } o[k] += Math.sign(d) * v; o.dir = k === 'x' ? Math.sign(d) * 1.57 : k === 'z' ? (d > 0 ? 0 : 3.14) : 0; return false; };
  const ty = p.f * H + .06, lane = 1.15; let there = false;
  if (Math.abs(o.y - ty) > .01) { if (o.x !== LX && o.z !== lane && !o.lift) { go('z', lane); } else if (o.x !== LX) go('x', LX); else { o.lift = 1; if (o.z !== .1) go('z', .1); else { go('y', ty); o.still = 1; } } }
  else { o.lift = 0; o.still = 0; if (o.x !== p.x) { if (o.z !== lane && Math.abs(o.x - p.x) > .05) go('z', lane); else go('x', p.x); } else there = go('z', p.z); }
  return there;
}
function tickWorld(dt) {
  clock += dt; const L = lerpF(dt * 6);
  for (const s of S.staff) { const o = chars[s.id]; if (!o) continue; const p = spot(s), there = moveChar(o, p, dt * Math.min(2.2, 1 + spd * .3)); let m = there ? p.m : o.still ? 'idle' : 'walk'; if (o.cheer > 0) { o.cheer -= dt; if (there) m = 'cheer'; }
    o.g.position.set(o.x, o.y + (there && p.sit && m === 'type' ? .1 : 0), o.z); const tr = there ? 0 : o.dir || 0; let d = tr - o.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.g.rotation.y += d * L; pose(o.g, m, clock + o.ph);
    setFace(o.g, o.cheer > 0 ? 'happy' : s.rest ? 'sad' : s.mood > 75 ? 'happy' : s.mood < 35 ? 'angry' : 'smile'); }
  // แมวเดินเล่น
  const c = catM.userData; if (c.wait > 0) c.wait -= dt; else { const d = c.tx - c.x; if (Math.abs(d) < .05) { c.wait = 3 + Math.random() * 6; c.tx = -5 + Math.random() * 11; if (Math.random() < .3) c.f = Math.random() * S.floors | 0; } else { c.x += Math.sign(d) * dt * .9; catM.rotation.y = Math.sign(d) * 1.57; } }
  if (c.wait > 0) catM.rotation.y *= .93; if (c.f >= S.floors) c.f = 0; catM.position.set(c.x, c.f * H + .06 + (c.wait > 0 ? 0 : Math.abs(Math.sin(clock * 9)) * .04), 1.35);
  for (const k of cars) { k.m.position.x += k.d * k.v * dt; if (k.m.position.x * k.d > 38) k.m.position.x = -38 * k.d; }
  for (const k of world.cl) { k.position.x += dt * .35; if (k.position.x > 50) k.position.x = -50; }
  // กลางวันยาว เย็นสั้น
  const q = (clock / 150) % 1, ev = Math.max(0, Math.min(1, (q > .72 ? (q - .72) / .1 : 0) - (q > .93 ? (q - .93) / .07 : 0)));
  SC.background.set('#8fd6ee').lerp(tmpC.set('#3b3f7a'), ev); SC.fog.color.set('#c8ecf2').lerp(tmpC.set('#e08a6b'), ev * .8); SUN.intensity = 2.5 - ev * 1.5; SUN.color.set('#fff0d6').lerp(tmpC.set('#ffa86b'), ev); HEMI.intensity = 1.9 - ev * .35;
  camUp(dt); R.render(SC, CAM);
}
const tmpC = new T.Color(), lerpF = k => 1 - Math.exp(-k);
function camUp(dt) { const k = lerpF(dt * 7); for (const [a, b] of [['y', 'ty'], ['dist', 'td'], ['yaw', 'tyaw'], ['x', 'tx']]) cam[a] += (cam[b] - cam[a]) * k; const hw = CAM.aspect < .75 ? 1.45 : 1, d = cam.dist * hw; CAM.position.set(cam.x + Math.sin(cam.yaw) * d, cam.y + d * .13, Math.cos(cam.yaw) * d); CAM.lookAt(cam.x, cam.y, 0); }
function focus(f, c, d = 9) { cam.ty = f * H + (CAM.aspect < 1 ? .6 : 1.2); cam.tx = cellX(c); cam.td = d; cam.tyaw = .12; }
function home() { cam.tx = .5; const pt = CAM.aspect < .75; cam.td = pt ? Math.max(23, S.floors * H * 1.3 + 10) : Math.max(15, S.floors * H * 1.6 + 9); cam.ty = Math.max(2.1, S.floors * H / 2 + (pt ? .2 : .1)); cam.tyaw = .2; }
function proj(x, y, z) { const v = V(x, y, z).project(CAM), r = R.domElement.getBoundingClientRect(); return [(v.x + 1) / 2 * r.width, (1 - v.y) / 2 * r.height, v.z < 1]; }
function controls(cv) {
  const P = new Map(); let mv = 0, pd = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); mv = P.size > 1 ? 99 : 0; pd = 0; });
  cv.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; mv += Math.abs(dx) + Math.abs(dy);
    if (P.size === 1 && mv > 6) { const k = cam.dist / 700; cam.tx = Math.max(-7, Math.min(8, cam.tx - dx * k * .8)); cam.tyaw = Math.max(-.55, Math.min(.6, cam.tyaw - dx * .0012)); cam.ty = Math.max(1, Math.min(S.floors * H + 1.5, cam.ty + dy * k)); }
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) cam.td = Math.max(6, Math.min(44, cam.td * pd / d)); pd = d; } });
  const up = e => { if (P.delete(e.pointerId) && mv < 8 && e.type === 'pointerup') tap(e); pd = 0; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.td = Math.max(6, Math.min(44, cam.td * (1 + e.deltaY * .001))); }, { passive: false });
}
function tap(e) {
  const r = R.domElement.getBoundingClientRect(), X = e.clientX - r.left, Y = e.clientY - r.top; let best = 34, hit = null;
  for (const s of S.staff) { const o = chars[s.id]; if (!o) continue; const [x, y] = proj(o.x, o.y + 1.15, o.z), d = Math.hypot(x - X, y - Y); if (d < best) { best = d; hit = s; } }
  { const [x, y] = proj(catM.position.x, catM.position.y + .4, 1.35); if (Math.hypot(x - X, y - Y) < best) return UI.cat(); }
  if (hit) return UI.staff(hit.id);
  const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(X / r.width * 2 - 1, 1 - Y / r.height * 2), CAM); const q = V(); if (!ray.ray.intersectPlane(new T.Plane(V(0, 0, 1), -.5), q)) return; const c = Math.floor((q.x + W * 1.5) / W), f = Math.floor(q.y / H); if (c >= 0 && c < 3 && f >= 0 && f < S.floors) UI.cell(f, c); else if (f >= S.floors && f < S.floors + 1.2 && c >= 0 && c < 3) UI.build();
}
// ---------- ภาพย่อ ----------
let TR, TS, TC; const TH = {};
function thumb(key, mk, fr) { if (TH[key]) return TH[key]; if (!TR) { TR = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }); TR.toneMapping = T.ACESFilmicToneMapping; TS = new T.Scene(); TS.add(new T.HemisphereLight('#fff', '#d9a98a', 2.1)); const d = new T.DirectionalLight('#fff0d6', 2.4); d.position.set(-3, 4, 6); TS.add(d); TC = new T.PerspectiveCamera(24, 1, .1, 50); }
  const m = mk(); TS.add(m); TR.setSize(fr.s || 256, fr.s || 256, false); TC.position.set(...fr.p); TC.lookAt(...fr.l); TR.render(TS, TC); const u = TR.domElement.toDataURL('image/webp', .92); TS.remove(m); disposeG(m); return TH[key] = u; }
const lookOf = id => id === 'hero' ? LOOK['hero_' + S.g] : LOOK[id] || CL.find(c => c.id === id)?.look;
function face(id, ex = 'smile', big) { if (id === 'cat') return thumb('cat', () => { const m = makeCat(); m.rotation.y = .4; return m; }, { p: [0, .6, 2.6], l: [0, .36, 0], s: 320 }); const L = lookOf(id); return thumb((id === 'hero' ? id + S.g : id) + ex + (big ? 'B' : ''), () => { const g = makeChar(L, ex); pose(g, big ? (ex === 'happy' ? 'cheer' : 'hip') : 'none', 0); g.rotation.y = big ? .25 : .18; return g; }, big ? { p: [0, 1.15, 4.2], l: [0, .98, 0], s: 640 } : { p: [0, 1.3, 3.1], l: [0, 1.2, 0] }); }
const decoT = id => thumb('d' + id, () => { const m = makeDeco(id); m.rotation.y = DECO[id].w ? 0 : -.35; return m; }, DECO[id].w ? { p: [0, 0, 3.2], l: [0, 0, 0] } : { p: [0, 1.6, 5.2], l: [0, .85, 0] });
const roomT = t => thumb('r' + t, () => { const b = new B(); b.box(W, .1, DP, ROOMS[t].fl, 0, -.05, 0).box(W, 2.6, .1, ROOMS[t].wall, 0, 1.3, -DP / 2).box(.1, 2.6, DP, shade(ROOMS[t].wall, -.1), -W / 2, 1.3, 0); RM[t](b); const m = b.mesh(); m.rotation.y = .5; return m; }, { p: [0, 4.2, 12.6], l: [0, 1.05, 0] });
