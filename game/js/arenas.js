// ฉากต่อสู้: ภาพพื้นหลังวาด (art/arenas.js) + พื้นสามมิติรับเงา + ละอองบรรยากาศ
const ARENAS = {
  river: { n: 'ลุ่มน้ำพิจิตร', fl: 'f_wood', hz: .62, sky: '#0a1c33', fog: '#163a52', key: '#cfe4ff', amb: '#4a6078', rim: '#ffb45a', tint: '#a9b9cc', mote: ['#ffd27a', .12, .15] },
  ayut: { n: 'กรุงเก่ายามราตรี', fl: 'f_stone', hz: .64, sky: '#2a1a3c', fog: '#4a3048', key: '#ffe2c0', amb: '#7a6078', rim: '#ff9a4a', tint: '#d0b8b0', mote: ['#ffb45a', .1, .25] },
  sea: { n: 'เกาะแก้วกลางสมุทร', fl: 'f_sand', hz: .6, sky: '#23506e', fog: '#c08a5a', key: '#ffe9c4', amb: '#7894a4', rim: '#ffb070', tint: '#d8c8b0', mote: ['#bff0ff', .1, .3] },
  forest: { n: 'ป่าหินหิมพานต์', fl: 'f_moss', hz: .64, sky: '#12301f', fog: '#2c4c34', key: '#fff2c8', amb: '#6a8a70', rim: '#d0ff8a', tint: '#c0d0b0', mote: ['#d8ff8a', .14, .2] },
  garden: { n: 'สวนขวัญกรุงลงกา', fl: 'f_stone', hz: .62, sky: '#6a4a5c', fog: '#c08a80', key: '#fff0d8', amb: '#9a8088', rim: '#ffb0d8', tint: '#e8d0c8', mote: ['#ffb0d8', .16, -.3] },
  lanka: { n: 'ท้องพระโรงลงกา', fl: 'f_marble', hz: .66, sky: '#140a1c', fog: '#2c1430', key: '#ffe0b8', amb: '#6a5078', rim: '#c05cff', tint: '#c8b0b8', mote: ['#c05cff', .18, .7] },
  battle: { n: 'สนามรบหน้าลงกา', fl: 'f_dirt', hz: .62, sky: '#5a2c1c', fog: '#8a5030', key: '#ffe0b0', amb: '#8a6a60', rim: '#ff8a3a', tint: '#d8b8a0', mote: ['#ff8a3a', .2, .8] },
  storm: { n: 'ประตูเมฆลงกา', fl: 'f_marble', hz: .64, sky: '#1a1030', fog: '#3a2860', key: '#e8dcff', amb: '#6a5c90', rim: '#a878ff', tint: '#b0a8d0', mote: ['#c8a8ff', .14, .4] },
};
const ART = {}, artImg = {}; function artData(k, src) { ART[k] = src; const i = artImg[k] = new Image(); i.src = src; }
const artT = {}, artTex = (k, rep) => { if (artT[k]) return artT[k]; const t = artT[k] = new T.Texture(artImg[k]); t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(rep, rep * .8); } const i = artImg[k]; if (i) { if (i.complete) t.needsUpdate = true; else i.addEventListener('load', () => { t.needsUpdate = true; }); } return t; };
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return new T.CanvasTexture(c); }
function buildArena(id) {
  const S = ARENAS[id], s = new T.Scene(); s.userData.tick = []; s.userData.amb = '#' + new T.Color('#ffffff').lerp(new T.Color(S.tint), .16).getHexString(); s.background = new T.Color(S.sky); s.fog = new T.Fog(S.fog, 14, 34);
  s.add(new T.HemisphereLight(S.key, S.amb, .64)); const L = new T.DirectionalLight(S.key, .62); L.position.set(-3, 7, 6); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 1, far: 20 }); L.shadow.bias = -.003; L.shadow.radius = 3; s.add(L);
  const R = new T.DirectionalLight(S.rim, .55); R.position.set(4, 4, -7); s.add(R);
  // ฉากหลังโค้งเล็กน้อย ให้มีมิติเวลากล้องเลื่อน
  const w = 46, h = w * 576 / 1344, g = new T.PlaneGeometry(w, h, 24, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, x * x * .012); }
  const b = new T.Mesh(g, new T.MeshBasicMaterial({ map: artTex(id), fog: false, depthWrite: false })); b.position.set(0, 1.3 + (S.hz - .5) * h, -15); b.renderOrder = -2; s.add(b);
  const fg = new T.PlaneGeometry(40, 32), f = new T.Mesh(fg, new T.MeshPhongMaterial({ map: artTex(S.fl, 9), color: S.tint, transparent: true, depthWrite: false, shininess: S.fl === 'f_marble' ? 60 : 12, specular: S.fl === 'f_marble' ? '#554a60' : '#221c18' })); f.material.onBeforeCompile = q => { // พื้นค่อย ๆ จางเข้าฉากหลัง
    q.vertexShader = 'varying float vFar;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFar=position.y;'); q.fragmentShader = 'varying float vFar;\n' + q.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.a*=1.-smoothstep(8.5,14.9,vFar);'); };
  f.rotation.x = -Math.PI / 2; f.position.set(0, 0, 4.5); f.receiveShadow = true; f.renderOrder = -1; s.add(f);
  const [mc, rate, vy] = S.mote; s.userData.tick.push(() => { if (Math.random() < rate) FX.p((Math.random() - .5) * 13, vy < 0 ? 4.5 : Math.random() * 2.5, -3 + Math.random() * 4, (Math.random() - .5) * .5, vy + Math.random() * .3, 0, mc, 3, .05 + Math.random() * .07); });
  // หรี่ฉากตอนปล่อยท่าพิเศษ ให้แสงอาคมเด่นเหมือนในชีต
  let D = 1, fl = 1; const tint = new T.Color(S.tint); s.userData.dim = (k, dt) => { D += (k - D) * Math.min(1, dt * 8); b.material.color.setScalar(D * fl); f.material.color.copy(tint).multiplyScalar(.25 + D * .75); }; s.userData.tick.push(() => s.userData.dim(D, 0));
  if (id === 'storm') s.userData.tick.push(t => { fl = Math.sin(t * 1.7) * Math.sin(t * 5.3) > .9 ? 1.6 : 1; }); else if (id === 'lanka') s.userData.tick.push(t => { fl = .94 + .06 * Math.sin(t * 7) * Math.sin(t * 3.1); });
  return s;
}
