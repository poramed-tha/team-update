// ฉากต่อสู้: สร้างด้วยโค้ดทั้งหมด
const ARENAS = {
  market: { n: 'ตลาดน้ำราตรี', sky: ['#0d2b4f', '#1f6a7a', '#f08a4b'], fog: '#2a5d6e', key: '#ffd9a0', rim: '#ff7a3c', amb: '#7fa6c4' },
  temple: { n: 'ปรางค์ร้างยามเย็น', sky: ['#5a2a5c', '#e0603a', '#ffce6b'], fog: '#c9603f', key: '#ffe0b0', rim: '#ff5a6a', amb: '#c08a86' },
  naga: { n: 'ถ้ำผลึกนาคา', sky: ['#03232f', '#0a5f6b', '#36c2b0'], fog: '#0b525d', key: '#d6fff6', rim: '#4ffff0', amb: '#5fa9ad' },
  jungle: { n: 'พงไพรหน้าหิน', sky: ['#0d3a33', '#3f8a55', '#e6e58a'], fog: '#3c7a52', key: '#fff6c4', rim: '#b6ff7a', amb: '#86b08a' },
  festival: { n: 'ลานแห่หน้ากาก', sky: ['#35b6d6', '#9be3e0', '#ffe9a8'], fog: '#a6dcd2', key: '#fff8e0', rim: '#ff9ad0', amb: '#c2cfd0' },
  clock: { n: 'หอกลไกจักรวาล', sky: ['#1d1626', '#6b3b2a', '#f0a34a'], fog: '#5a3226', key: '#ffe3b0', rim: '#6fe8ff', amb: '#a08a80' },
  void: { n: 'หัวใจกลองปฐมกาล', sky: ['#0b0418', '#45196b', '#e0509a'], fog: '#3a1558', key: '#f3dcff', rim: '#d06bff', amb: '#8a76a8' },
};
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
let _seed = 1; const rnd = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
function buildArena(id) {
  const S = ARENAS[id], s = new T.Scene(); _seed = id.length * 977 + id.charCodeAt(0); s.userData.tick = [];
  s.background = canvasTex(8, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, S.sky[0]); q.addColorStop(.38, S.sky[1]); q.addColorStop(.62, S.sky[2]); q.addColorStop(1, S.sky[2]); g.fillStyle = q; g.fillRect(0, 0, w, h); });
  s.fog = new T.Fog(S.fog, 11, 46);
  s.add(new T.HemisphereLight(S.key, S.amb, id === 'festival' ? .42 : .52)); const L = new T.DirectionalLight(S.key, .75); L.position.set(-3, 7, 6); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 1, far: 20 }); L.shadow.bias = -.002; s.add(L);
  const R = new T.DirectionalLight(S.rim, .7); R.position.set(4, 4, -7); s.add(R);
  const mats = {}, M = (c, glow) => mats[c + glow] || (mats[c + glow] = glow ? new T.MeshBasicMaterial({ color: c }) : new T.MeshToonMaterial({ color: c, gradientMap: ramp }));
  const A = (g, c, p, sc = 1, r = [0, 0, 0], glow = 0, par = s) => { const m = new T.Mesh(typeof g === 'string' ? GEO[g] : g, M(c, glow)); m.position.set(...p); Array.isArray(sc) ? m.scale.set(...sc) : m.scale.setScalar(sc); m.rotation.set(...r.map(x => x * D2R)); par.add(m); return m; };
  const floor = (draw, rx = 6, ry = 3) => { const t = canvasTex(512, 512, draw); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(70, 24), new T.MeshToonMaterial({ map: t, gradientMap: ramp })); m.rotation.x = -Math.PI / 2; m.position.z = -4; m.receiveShadow = true; s.add(m); return m; };
  const tiles = (a, b, line, n = 4) => (g, w) => { const q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * q, j * q, q, q); g.strokeStyle = line; g.lineWidth = 5; g.strokeRect(i * q, j * q, q, q); if (rnd() < .35) { g.beginPath(); g.moveTo(i * q + rnd() * q, j * q); g.lineTo(i * q + rnd() * q, j * q + q * .6); g.lineWidth = 2; g.stroke(); } } };
  const blotch = (base, cols) => (g, w) => { g.fillStyle = base; g.fillRect(0, 0, w, w); for (let i = 0; i < 90; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); const x = rnd() * w, y = rnd() * w, a = 8 + rnd() * 34, b = 4 + rnd() * 12; for (const p of [-w, 0, w]) for (const q of [-w, 0, w]) { g.moveTo(x + p + a, y + q); g.ellipse(x + p, y + q, a, b, 0, 0, 7); } g.fill(); } };
  const glow = (c, p, r) => { const m = new T.Sprite(new T.SpriteMaterial({ map: FX.glowTex, color: c, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.position.set(...p); m.scale.setScalar(r); s.add(m); return m; };
  const prang = (x, z, k, c, c2) => { for (let i = 0; i < 9; i++) { const u = i / 9, r = (1.9 - 1.5 * u * u) * k; A('y', i % 2 ? c : c2, [x, (.5 + i * .95) * k, z], [r, .95 * k, r], [0, i * 11, 0]); } A('c', c2, [x, 10 * k, z], [.45 * k, 3 * k, .45 * k]); };
  if (id === 'market') {
    const w = floor(blotch('#17606c', ['#1c7480', '#124f5c', '#e8955a44'])); w.position.y = -.5; w.receiveShadow = false; s.userData.tick.push(t => { w.material.map.offset.x = t * .012; });
    const wood = floor((g, q) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8a5636' : '#7a4a2f'; g.fillRect(0, i * q / 8, q, q / 8); g.fillStyle = '#3d2218'; g.fillRect(0, i * q / 8, q, 6); g.fillRect((i * 137) % q, i * q / 8, 6, q / 8); } }, 10, 1); wood.geometry = new T.PlaneGeometry(70, 5.4); wood.position.z = .3;
    for (let i = -4; i <= 4; i++) { A('y', '#4a2a1c', [i * 3.1, .2, -2.3], [.1, 1.5, .1]); A('y', '#6b3f28', [i * 3.1 + 1.5, .8, -2.3], [.045, 3.1, .045], [0, 0, 90]); }
    for (let i = 0; i < 7; i++) { const x = -15 + i * 5, z = -7 - (i % 3) * 3; A('b', ['#7a3f2c', '#4f5a3c', '#88502f'][i % 3], [x, 1.1, z], [3.6, 2.6, 2]); A('b', '#ffcf7a', [x, 1.2, z + 1.01], [1.5, 1, .02], [0, 0, 0], 1); for (const q of [-1, 1]) A('b', ['#c4452f', '#1f7f7a', '#d98a2b'][i % 3], [x + q * 1.05, 3.05, z], [2.6, .12, 3], [0, 0, -q * 32]); for (const q of [-1.3, 1.3]) { A('s', '#ff8a3a', [x + q, 2.1, z + 1.4], [.24, .3, .24], [0, 0, 0], 1); glow('#ff8a3a', [x + q, 2.1, z + 1.5], 2); } }
    for (let i = 0; i < 4; i++) { const b = new T.Group(); b.position.set(-8 + i * 5.5, -.2, -4.6 - (i % 2)); s.add(b); A('s', '#5d3524', [0, 0, 0], [1.4, .3, .4], [0, 0, 0], 0, b); for (let k = 0; k < 6; k++) A('s', ['#f2b134', '#e8412a', '#7bb23a'][k % 3], [-.7 + k * .28, .32, 0], .17, [0, 0, 0], 0, b); s.userData.tick.push(t => { b.position.y = -.2 + Math.sin(t + i) * .06; b.rotation.z = Math.sin(t * .8 + i) * .04; }); }
    A('s', '#ffe9b8', [7, 11, -40], 3, [0, 0, 0], 1).material.fog = false; glow('#ffd58a', [7, 11, -39], 17);
  } else if (id === 'temple') {
    floor(tiles('#8a6a66', '#7b5b5c', '#4d3440')); A('s', '#fff0b0', [-5, 7, -42], 5, [0, 0, 0], 1).material.fog = false; glow('#ffb04a', [-5, 7, -41], 30);
    prang(-8, -13, .9, '#a3543a', '#8a4433'); prang(0, -19, 1.25, '#9a4c3c', '#823f36'); prang(9, -14, .95, '#a3543a', '#8a4433'); prang(17, -22, 1, '#9a4c3c', '#823f36');
    for (let i = -4; i <= 4; i++) { const h = 1.4 + rnd() * 2.6; A('y', '#b8684a', [i * 2.9 + .6, h / 2, -5.4 - (i & 1)], [.34, h, .34]); A('b', '#94503c', [i * 2.9 + .6, h, -5.4 - (i & 1)], [.95, .22, .95]); } for (let i = 0; i < 12; i++) A('d', '#8a4a38', [-10 + i * 1.8, .1, -3.6 - rnd() * 1.6], .15 + rnd() * .3, [rnd() * 90, 0, 0]);
  } else if (id === 'naga') {
    floor(blotch('#0e5a63', ['#127180', '#0b4a55', '#1d8f92']));
    for (let i = 0; i < 26; i++) { const x = -15 + rnd() * 30, z = -4.5 - rnd() * 13, h = 1 + rnd() * 3.6, r = (rnd() - .5) * 40; A('c', ['#4fe0d4', '#2aa9b8', '#9bf5dd'][i % 3], [x, h * .4, z], [.22 + h * .1, h, .22 + h * .1], [(rnd() - .5) * 20, 0, r]); if (i % 4 === 0) glow('#4ffff0', [x, h * .5, z + .6], 4); }
    for (let i = 0; i < 16; i++) { const h = 2 + rnd() * 5; A('c', '#0a4450', [-17 + i * 2.3, 11 - h / 2, -7 - rnd() * 8], [.7, h, .7], [180, 0, 0]); } for (let i = 0; i < 22; i++) { const a = i / 22 * 3.4; A('s', i % 2 ? '#127e7c' : '#0f6a70', [-9 + i * .85, 1.6 + Math.sin(a * 2.6) * 1.9, -12], [.75, .9, .75]); } A('s', '#127e7c', [10.6, 4.4, -11.6], [1.4, 1, 1.1]); A('s', '#fdf38a', [11.2, 4.7, -10.6], .2, [0, 0, 0], 1); for (let i = 0; i < 3; i++) A('c', '#e8c04a', [10 + i * .45, 5.8, -11.6], [.2, 1.6, .2], [0, 0, 20 - i * 20]);
  } else if (id === 'jungle') {
    floor(blotch('#4c6b35', ['#5d8040', '#3e5a2e', '#74904a', '#6b5a35']));
    for (let i = 0; i < 13; i++) { const x = -17 + i * 2.8, z = -8 - rnd() * 9; A(limbGeo(.4, .3, .55, 1), '#4a3524', [x, 9, z], [1, 9, 1], [0, 0, (rnd() - .5) * 8]); for (let k = 0; k < 4; k++) A('s', ['#2f7a45', '#3f9450', '#26653f'][k % 3], [x + (rnd() - .5) * 3, 7 + rnd() * 2.5, z + rnd()], [1.9, 1.1, 1.6]); }
    for (let i = 0; i < 34; i++) { const x = -13 + rnd() * 26, z = -3.6 - rnd() * 3; A('s', ['#4fa655', '#2f8a4c', '#86c25a'][i % 3], [x, .5, z], [.12, .8, .34], [(rnd() - .5) * 70, rnd() * 180, (rnd() - .5) * 90]); }
    const f = new T.Group(); f.position.set(4.6, 0, -8); f.rotation.y = -.25; s.add(f); A('s', '#8b8f78', [0, 2, 0], [2, 2.6, 1.6], [0, 0, 0], 0, f); A('b', '#7a7e69', [0, 2.6, 1.45], [2.6, .28, .5], [0, 0, 0], 0, f); for (const x of [-1, 1]) { A('s', '#6b6f5c', [x * .7, 2.2, 1.35], [.45, .2, .2], [0, 0, 0], 0, f); A('s', '#8b8f78', [x * 2, 1.9, 0], [.3, 1, .5], [0, 0, 0], 0, f); } A('c', '#8b8f78', [0, 1.9, 1.6], [.35, 1.1, .4], [0, 0, 0], 0, f); A('s', '#7a7e69', [0, 1.05, 1.4], [.8, .17, .25], [0, 0, 0], 0, f); for (let i = 0; i < 4; i++) A('y', '#7a7e69', [0, 4.5 + i * .45, 0], [1.3 - i * .3, .45, 1.1 - i * .25], [0, 0, 0], 0, f); A('s', '#4fa655', [-1, 4.3, .8], [1, .4, .7], [0, 0, 20], 0, f);
  } else if (id === 'festival') {
    floor(blotch('#b87f52', ['#ad7446', '#c48d60', '#a56c42'])); const c = ['#e8412a', '#ffb627', '#1d8fc4', '#4fb84a', '#e5349a'];
    for (let k = 0; k < 4; k++) for (let i = 0; i < 26; i++) { const u = i / 25, m = A('c', c[(i + k) % 5], [-13 + u * 26, 5.6 - Math.sin(u * Math.PI * 3) ** 2 * .9 + k * .7, -5 - k * 2.4], [.3, .55, .03], [180, 0, 0]); m.userData.live = 1; s.userData.tick.push(t => { m.rotation.x = Math.PI + Math.sin(t * 2 + i) * .3; }); }
    for (let i = 0; i < 8; i++) { const x = -12 + i * 3.4; A('y', '#f5e6c8', [x, 3, -5.2], [.07, 6, .07]); A('b', c[i % 5], [x + .4, 3.4, -5.2], [.75, 4, .03]); for (let k = 0; k < 4; k++) A('b', c[(i + k + 2) % 5], [x + .4, 1.9 + k, -5.17], [.75, .16, .03]); }
    for (let i = 0; i < 18; i++) { const x = -12 + i * 1.45, z = -6.6 - (i % 2) * 1.3; A('c', c[i % 5], [x, .7, z], [.5, 1.6, .5]); A('s', '#fff3da', [x, 1.65, z + .1], [.27, .4, .2]); for (const q of [-1, 1]) A('s', '#1a1020', [x + q * .1, 1.75, z + .29], .05, [0, 0, 0], 1); A('c', c[(i + 1) % 5], [x, 2.3, z], [.32, .7, .3]); }
    prang(-10, -22, .8, '#ffffff', '#ffd54a'); prang(11, -24, .9, '#ffffff', '#ffd54a');
  } else if (id === 'clock') {
    floor(tiles('#7a4a34', '#8c573b', '#c98b3c', 2)); const gear = (x, y, z, r, sp, c) => { const g = new T.Group(); g.position.set(x, y, z); s.add(g); A(new T.TorusGeometry(r, r * .13, 6, 36), c, [0, 0, 0], 1, [0, 0, 0], 0, g); A('y', c, [0, 0, 0], [r * .25, .3, r * .25], [90, 0, 0], 0, g); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; A('b', c, [Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16, 0], [r * .24, r * .2, .35], [0, 0, a / D2R], 0, g); if (i < 6) A('b', c, [Math.cos(i * 1.047) * r * .5, Math.sin(i * 1.047) * r * .5, 0], [r, r * .1, .16], [0, 0, i * 60], 0, g); } s.userData.tick.push(t => { g.rotation.z = t * sp; }); };
    gear(-7, 4, -9, 2.8, .25, '#b9772f'); gear(-2.2, 7, -11, 2.1, -.33, '#8a5c2a'); gear(8.6, 2.6, -8, 2, .35, '#8a5c2a'); gear(13, 6.6, -12, 3.4, -.2, '#b9772f'); gear(-14, 7, -13, 3.6, -.2, '#8a5c2a');
    A('y', '#fff3d0', [3, 5.4, -14], [3.6, .3, 3.6], [90, 0, 0], 1); A(new T.TorusGeometry(3.7, .3, 8, 48), '#c98b3c', [3, 5.4, -13.8]); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; A('b', '#3a1d18', [3 + Math.sin(a) * 3, 5.4 + Math.cos(a) * 3, -13.7], [.14, .6, .1], [0, 0, -a / D2R], 1); } const hand = A('b', '#e8412a', [3, 5.4, -13.6], [.14, 4.6, .08], [0, 0, 0], 1); hand.userData.live = 1; s.userData.tick.push(t => { hand.rotation.z = -Math.floor(t) * .1047; }); glow('#ffcf7a', [3, 5.4, -13], 16); for (let i = -4; i <= 4; i++) { A('y', '#6b3b2a', [i * 3.4, 4, -6.2], [.2, 9, .2]); A('y', '#c98b3c', [i * 3.4, .5, -6.2], [.36, .4, .36]); }
  } else {
    floor((g, w) => { tiles('#2e1646', '#381b55', '#7d3bb0', 2)(g, w); }); const drum = new T.Group(); drum.position.set(0, 4.2, -13); s.add(drum); A('y', '#7a2340', [0, 0, 0], [4, 3.2, 4], [90, 0, 0], 0, drum); A('y', '#f3d9b0', [0, 0, 1.62], [3.6, .1, 3.6], [90, 0, 0], 0, drum); A(new T.TorusGeometry(3.85, .34, 8, 48), '#c9b458', [0, 0, 1.6], 1, [0, 0, 0], 0, drum); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; A('s', '#ffe9a0', [Math.cos(a) * 3.85, Math.sin(a) * 3.85, 1.95], .13, [0, 0, 0], 1, drum); }
    [[0, .5, 20], [.5, -.4, -35], [-.6, -.6, 40], [.9, .9, 60], [-.9, 1.2, -20], [-.2, -1.8, -10], [1.5, -.9, 75]].forEach(([x, y, r]) => A('b', '#e08bff', [x, y, 1.72], [.09, 1.5, .03], [0, 0, r], 1, drum)); const gl = glow('#d06bff', [0, 4.2, -11], 13); s.userData.tick.push(t => { gl.material.opacity = .45 + .3 * Math.max(0, Math.sin(t * 3)) ** 6; });
    for (let i = 0; i < 26; i++) { const x = (rnd() - .5) * 34, y = 1 + rnd() * 10, k = .3 + rnd() * .9, m = A('d', i % 3 ? '#4a2470' : '#643090', [x, y, -8 - rnd() * 14], [k * 1.4, k, k], [rnd() * 90, rnd() * 90, 0]); m.userData.live = 1; s.userData.tick.push(t => { m.position.y = y + Math.sin(t * .6 + i) * .25; }); } for (let i = 0; i < 140; i++) A('s', i % 4 ? '#ffffff' : '#ffc4ee', [(rnd() - .5) * 70, 1 + rnd() * 30, -34], .05 + rnd() * .08, [0, 0, 0], 1).material.fog = false;
  }
  mergeStatic(s); return s;
}
// รวมชิ้นส่วนที่ไม่ขยับและใช้วัสดุเดียวกันเป็นก้อนเดียว ลด draw call สำหรับมือถือ
function mergeStatic(s) {
  const by = new Map(); for (const m of [...s.children]) if (m.isMesh && !m.userData.live && !m.material.map) { if (!by.has(m.material)) by.set(m.material, []); by.get(m.material).push(m); }
  for (const [mat, list] of by) {
    const P = [], N = []; for (const m of list) { m.updateMatrix(); const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); P.push(g.attributes.position.array); N.push(g.attributes.normal.array); s.remove(m); }
    const n = P.reduce((a, x) => a + x.length, 0), p = new Float32Array(n), q = new Float32Array(n); let o = 0; P.forEach((x, i) => { p.set(x, o); q.set(N[i], o); o += x.length; });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); s.add(new T.Mesh(g, mat));
  }
}
