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
// [ไฟวูบ, น้ำ, เมฆ, ใบไม้]
const LIVE = { river: [1, 1, .3, 1], ayut: [1, 0, .3, 1], sea: [0, 1, 1, 0], forest: [0, .7, 0, 1], garden: [0, .8, 0, 1], lanka: [.8, 0, 0, 0], battle: [0, 0, 1, 0], storm: [.4, 0, 1.6, 0] }, SHAFT = { forest: '#e8ffc0', garden: '#fff0d0', battle: '#ffb870', sea: '#ffe0b0' };
let _mt, _st; const mistT = () => _mt || (_mt = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 26; i++) { const x = 40 + Math.random() * (w - 80), y = h * .5 + (Math.random() - .5) * 14, r = 12 + Math.random() * 16, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }));
const shaftT = () => _st || (_st = canvasTex(64, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = Math.sin(x / (w - 1) * Math.PI) ** 2 * Math.sin(Math.min(1, y / h * 1.15) * Math.PI) ** .8; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255; d.data[i + 3] = a * 255; } c.putImageData(d, 0, 0); }));
function buildArena(id) {
  const S = ARENAS[id], s = new T.Scene(); s.userData.tick = []; s.userData.amb = '#' + new T.Color('#ffffff').lerp(new T.Color(S.tint), .16).getHexString(); s.background = new T.Color(S.sky); s.fog = new T.Fog(S.fog, 14, 34);
  s.add(new T.HemisphereLight(S.key, S.amb, .64)); const L = new T.DirectionalLight(S.key, .62); L.position.set(-3, 7, 6); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); Object.assign(L.shadow.camera, { left: -7, right: 7, top: 6, bottom: -3, near: 1, far: 20 }); L.shadow.bias = -.003; L.shadow.radius = 3; s.add(L);
  const R = new T.DirectionalLight(S.rim, .55); R.position.set(4, 4, -7); s.add(R);
  // ฉากหลังโค้งเล็กน้อย ให้มีมิติเวลากล้องเลื่อน
  // ฉากหลังมีความลึกจริง: ดันผิวตามแผนที่ความลึก (กล้องเลื่อนแล้วของใกล้ขยับมากกว่าของไกล) + ไฟวูบ น้ำกระเพื่อม เมฆลอย ใบไม้ไหว
  const w = 46, h = w * 576 / 1344, by = 1.3 + (S.hz - .5) * h, lv = LIVE[id], bu = { map: { value: artTex(id) }, dm: { value: artTex('d_' + id) }, t: { value: 0 }, k: { value: 1 }, c0: { value: new T.Vector3(0, 1.6 - by, 23) }, lv: { value: new T.Vector4(...lv) }, wy: { value: S.hz } };
  const b = new T.Mesh(new T.PlaneGeometry(w, h, 128, 54), new T.ShaderMaterial({ uniforms: bu, depthWrite: false, vertexShader: 'uniform sampler2D dm;uniform vec3 c0;varying vec2 u;void main(){u=uv;float d=texture2D(dm,uv).r;vec3 p=position;p.z+=p.x*p.x*.012;p+=(c0-p)*d*.42*smoothstep(0.,.04,uv.x)*smoothstep(1.,.96,uv.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: `uniform sampler2D map,dm;uniform float t,k,wy;uniform vec4 lv;varying vec2 u;
void main(){vec4 m=texture2D(dm,u);vec2 q=u;float wa=lv.y*smoothstep(1.-wy+.02,1.-wy-.1,u.y+.13);q.x+=wa*sin(u.y*260.+t*2.6)*.0016+wa*sin(u.y*90.-t*1.7)*.0012;q.y+=wa*sin(u.x*70.+t*2.)*.0012;
float sk=lv.z*smoothstep(.06,.0,m.r)*smoothstep(.45,.7,u.y);q+=sk*vec2(sin(t*.05+u.y*3.)*.012,sin(t*.07+u.x*5.)*.005);
float sw=lv.w*smoothstep(.08,.3,m.r)*smoothstep(.42,.75,u.y);q+=sw*vec2(sin(t*1.3+u.x*38.+u.y*21.),cos(t*1.1+u.x*27.))*.0011;
vec3 c=texture2D(map,q).rgb;float f=.5+.5*sin(t*7.+floor(u.x*14.)*2.1)*sin(t*4.3+floor(u.x*14.)*5.);c+=c*m.g*lv.x*(f*.75-.2)*vec3(1.1,.85,.6);c+=vec3(1.,.85,.6)*wa*pow(max(0.,sin(u.x*180.+t*1.5)*sin(u.y*420.-t*2.2)),14.)*.35;
gl_FragColor=vec4(c*k,1.);}` })); b.position.set(0, by, -15); b.renderOrder = -2; b.frustumCulled = false; s.add(b); s.userData.tick.push(t => { bu.t.value = t; });
  // หมอกบางลอยผ่าน + ลำแสง
  const mt = mistT(); for (let i = 0; i < 5; i++) { const m = new T.Mesh(new T.PlaneGeometry(11, 2.6), new T.MeshBasicMaterial({ map: mt, color: S.fog, transparent: true, opacity: .3 - i * .02, depthWrite: false, fog: false })), z = -2.6 - i * 1.5, v = .12 + i * .05, o = i * 5.3; m.position.set(0, .75 + i * .12, z); m.renderOrder = -1; s.add(m); s.userData.tick.push(t => { m.position.x = ((o + t * v) % 26) - 13; }); }
  if (SHAFT[id]) for (let i = 0; i < 4; i++) { const m = new T.Mesh(new T.PlaneGeometry(1.5 + i * .4, 11), new T.MeshBasicMaterial({ map: shaftT(), color: SHAFT[id], transparent: true, opacity: .1, depthWrite: false, fog: false, blending: T.AdditiveBlending })); m.position.set(-5 + i * 3.1, 3.4, -3.5 - i % 2); m.rotation.z = -.42; m.renderOrder = -1; s.add(m); s.userData.tick.push(t => { m.material.opacity = .085 + .05 * Math.sin(t * .5 + i * 1.9); }); }
  const fg = new T.PlaneGeometry(40, 32), f = new T.Mesh(fg, new T.MeshPhongMaterial({ map: artTex(S.fl, 9), color: S.tint, transparent: true, depthWrite: false, shininess: S.fl === 'f_marble' ? 60 : 12, specular: S.fl === 'f_marble' ? '#554a60' : '#221c18' })); f.material.onBeforeCompile = q => { // พื้นค่อย ๆ จางเข้าฉากหลัง
    q.vertexShader = 'varying float vFar;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFar=position.y;'); q.fragmentShader = 'varying float vFar;\n' + q.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.a*=1.-smoothstep(8.5,14.9,vFar);').replace('#include <normal_fragment_maps>','{float l=dot(texture2D(map,vUv).rgb,vec3(.33)),lx=dFdx(l),ly=dFdy(l);vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);vec3 gr=sign(dt)*(lx*r1+ly*r2);normal=normalize(abs(dt)*normal+gr*.03);}').replace('#include <specularmap_fragment>','float specularStrength=.35+.9*dot(texture2D(map,vUv).rgb,vec3(.33));'); }; f.material.extensions = { derivatives: true };
  f.rotation.x = -Math.PI / 2; f.position.set(0, 0, 4.5); f.receiveShadow = true; f.renderOrder = -1; s.add(f);
  const [mc, rate, vy] = S.mote; s.userData.tick.push(() => { if (Math.random() < rate) FX.p((Math.random() - .5) * 13, vy < 0 ? 4.5 : Math.random() * 2.5, -3 + Math.random() * 4, (Math.random() - .5) * .5, vy + Math.random() * .3, 0, mc, 3, .05 + Math.random() * .07); });
  // หรี่ฉากตอนปล่อยท่าพิเศษ ให้แสงอาคมเด่นเหมือนในชีต
  let D = 1, fl = 1; const tint = new T.Color(S.tint); s.userData.dim = (k, dt) => { D += (k - D) * Math.min(1, dt * 8); bu.k.value = D * fl; f.material.color.copy(tint).multiplyScalar(.25 + D * .75); }; s.userData.tick.push(() => s.userData.dim(D, 0));
  if (id === 'storm') s.userData.tick.push(t => { fl = Math.sin(t * 1.7) * Math.sin(t * 5.3) > .9 ? 1.6 : 1; }); else if (id === 'lanka') s.userData.tick.push(t => { fl = .94 + .06 * Math.sin(t * 7) * Math.sin(t * 3.1); });
  return s;
}
