// ตัวละครมนุษย์: โหลด GLB, ท่าทางคำนวณจากมุมข้อต่อ, สีหน้า, ตรึงเท้ากับพื้น
import * as THREE from 'three';
import { SEG, DIM, clip, sample } from './moc';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

export type Motion = 'idle' | 'walk' | 'run' | 'arms' | 'handout' | 'radio' | 'salute' | 'lunge' | 'sneak' | 'sit' | 'squat' | 'ride' | 'caught' | 'handsup' | 'table' | 'cheer' | 'phone' | 'think' | 'talk' | 'whistle' | 'inspect' | 'stun';
export type Face = 'normal' | 'serious' | 'command' | 'angry' | 'smile' | 'shock' | 'think' | 'hurt';
const D = Math.PI / 180;
const FACES: Record<Face, Record<string, number>> = {
  normal: {}, serious: { angry: .3, squint: .25 }, command: { angry: .45, jaw: .42 }, angry: { angry: .75, squint: .4 }, smile: { smile: .85, squint: .1 }, shock: { wide: .9, jaw: .34 }, think: { squint: .35, angry: .15 }, hurt: { angry: .5, squint: .9, jaw: .16 },
};
// มุมข้อต่อตามรอบก้าว (องศา) เริ่มที่ส้นเท้าแตะพื้น
const DOWN = new THREE.Vector3(0, -1, 0), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3(), M4 = new THREE.Matrix4();

type V3 = [number, number, number];
const v3 = (a: V3) => new THREE.Vector3(...a), AX = new THREE.Vector3(1, 0, 0);
/** หมุนจากแกน (a,b) ไปแกน (c,d) โดย a->c ตรงเป๊ะ b->d ใกล้สุด */
function map2(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) {
  const f = (p: THREE.Vector3, q: THREE.Vector3) => { const x = p.clone().normalize(), y = q.clone().addScaledVector(x, -q.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)); };
  return new THREE.Quaternion().setFromRotationMatrix(f(c, d).multiply(f(a, b).transpose()));
}
interface ArmRest { a: THREE.Vector3; b: THREE.Vector3; f: THREE.Vector3; n: THREE.Vector3; h: THREE.Vector3 }
/** วัสดุเส้นผม: เงาไล่จากโคน ไฮไลต์วิ่งตามเส้น (Kajiya-Kay) และปลายผมไหวตามลม+แรงเฉื่อยของหัว */
const hairTime = { value: 0 }; export const hairWind = { value: 1 };
function hairMaterial(src: THREE.MeshStandardMaterial, strand: boolean, inertia: { value: THREE.Vector3 }, head: { value: THREE.Vector3 }) {
  const m = src.clone(); m.roughness = .72; m.side = THREE.DoubleSide; m.alphaTest = strand ? .3 : .35; m.alphaToCoverage = true; m.transparent = false;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { uT: hairTime, uW: hairWind, uIn: inertia });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT,uW;uniform vec3 uIn;varying float vFlex;varying vec2 vHuv;varying float vRnd;')
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\nvHuv=uv;vRnd=fract(sin(floor(uv.x*8.)*12.98+floor(position.x*90.)*.0)*437.5);${strand ? `float fx=uv.y*uv.y;vFlex=uv.y;float ph=position.x*38.+position.z*26.;float len=1.+smoothstep(0.,.16,-position.z-.07)*2.2;
        vec3 gust=vec3(sin(uT*1.9+ph)+.6*sin(uT*3.7+ph*1.7),.35*sin(uT*2.6+ph*1.3),cos(uT*1.6+ph*.8)+.5*sin(uT*4.3+ph));transformed+=(gust*.0032*uW+uIn)*fx*len;` : 'vFlex=.25;'}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFlex;varying vec2 vHuv;varying float vRnd;')
      .replace('#include <map_fragment>', `#include <map_fragment>\ndiffuseColor.rgb*=${strand ? 'mix(.42,.95,smoothstep(0.,.6,vFlex))' : '.72'};`)
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS > 0
        { vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition);float ux=dFdx(vHuv.y),uy=dFdy(vHuv.y);vec3 T=normalize(dpx*ux+dpy*uy+vec3(1e-6));vec3 Vd=normalize(vViewPosition);
          float sh1=texture2D(map,vHuv).g*3.-.25;vec3 T1=normalize(T+normal*(.06+sh1*.12)),T2=normalize(T+normal*(-.16+sh1*.12));
          vec3 L0=directionalLights[0].direction;vec3 Hh=normalize(L0+Vd);float a=dot(T1,Hh),b=dot(T2,Hh);float s1=pow(sqrt(max(0.,1.-a*a)),90.),s2=pow(sqrt(max(0.,1.-b*b)),22.);float w=smoothstep(-.1,.45,dot(normal,L0));
          outgoingLight+=directionalLights[0].color*w*(s1*.009*vec3(.9,.95,1.)+s2*.009*vec3(1.,.78,.6))*${strand ? 'smoothstep(.05,.5,vFlex)' : '.35'}; }
        #endif
        #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'hair' + strand; return m;
}
const cache = new Map<string, Promise<THREE.Group>>();

export function hairTick(dt: number) { hairTime.value += dt; }

export class Character {
  root = new THREE.Group(); bones: Record<string, THREE.Bone> = {}; face: Face = 'normal';
  private since = 0; private mo: Motion = 'idle'; get motion() { return this.mo; } set motion(m: Motion) { if (m !== this.mo) { this.mo = m; this.since = this.t; } }
  private align: Record<string, THREE.Quaternion> = {}; private cur: Record<string, THREE.Quaternion> = {}; private tgt: Record<string, THREE.Quaternion> = {}; private rest: Record<string, ArmRest> = {};
  private curl: Record<string, THREE.Vector3> = {}; private morphs: THREE.SkinnedMesh[] = []; private fw: Record<string, number> = {}; private t = Math.random() * 20; private ph = Math.random(); private blinkAt = 2; private hop = 0; private feet: THREE.Object3D[] = []; private ry = 0; private fixY: number | null = null;
  mats: Record<string, THREE.MeshStandardMaterial> = {}; parts: Record<string, THREE.SkinnedMesh> = {};
  private sway = { value: new THREE.Vector3() }; private sv = new THREE.Vector3(); private hp = new THREE.Vector3(); private hq = new THREE.Quaternion(); private first = true;
  private restY: number[] = []; private jawParts: THREE.Object3D[] = []; radio = new THREE.Group(); private hipY = 1; k = 1; skirt = false; speed = 0; pace = 0; look = 0; talking = false; /** ระดับเสียงพากย์จริง 0–1 (-1 = ไม่มีเสียง) */ voice = -1; private vo = 0; scene!: THREE.Object3D;

  static file(url: string, onProgress?: (f: number) => void) {
    let c = cache.get(url); if (!c) { const gl = new GLTFLoader(); gl.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'img-textures' }; }); // โหลดพื้นผิวผ่าน <img> เพราะ CSP ของบางเว็บบล็อก fetch(blob:)
      c = gl.loadAsync(url, e => e.total && onProgress?.(e.loaded / e.total)).then(g => g.scene); cache.set(url, c); } return c;
  }
  static async load(url: string, onProgress?: (f: number) => void) { const g = await Character.file(url, onProgress), c = new Character(); c.setup(cloneSkinned(g) as THREE.Group); return c; }
  private setup(s: THREE.Group) {
    this.scene = s; this.root.add(s); s.traverse(o => {
      if ((o as THREE.Bone).isBone) this.bones[o.name] = o as THREE.Bone;
      const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh) return; const mt = m.material as THREE.MeshStandardMaterial, nm = mt.name; this.mats[nm] = mt; this.parts[nm] = m; m.castShadow = !/brow|lash|eye|teeth|tongue|mouth|tag|decal|st\d|crown|chev|button|metal|glass$/.test(nm); m.receiveShadow = true; m.frustumCulled = false; if (/teeth|tongue/.test(nm)) this.jawParts.push(m); if (m.morphTargetInfluences) this.morphs.push(m);
      if (mt.map) mt.map.anisotropy = 4; if (nm === 'brow' || nm === 'lash') { mt.depthWrite = false; mt.polygonOffset = true; mt.polygonOffsetFactor = -4; mt.polygonOffsetUnits = -400; m.renderOrder = 2; } if (nm === 'hair' || nm === 'lock') m.material = hairMaterial(mt, nm === 'lock', this.sway, this.sway); if (nm === 'eye') mt.alphaTest = .5; if (nm === 'mouth') mt.side = THREE.DoubleSide;
    });
    for (const n of ['chev', 'crown', 'st1', 'st2', 'st3', 'tag']) if (this.parts[n]) this.parts[n].visible = false;
    this.skirt = !!this.parts.glosscap;
    s.updateMatrixWorld(true); const wp = (n: string) => this.bones[n].getWorldPosition(new THREE.Vector3()); this.hipY = wp('pelvis').y; this.k = wp('upperarm_l').y / 1.475;
    for (const n in this.bones) { this.cur[n] = new THREE.Quaternion(); this.tgt[n] = new THREE.Quaternion(); }
    for (const k of ['l', 'r']) {
      for (const [a, b] of [['upperarm', 'lowerarm'], ['lowerarm', 'hand'], ['thigh', 'calf'], ['calf', 'foot']]) this.align[`${a}_${k}`] = new THREE.Quaternion().setFromUnitVectors(wp(`${b}_${k}`).sub(wp(`${a}_${k}`)).normalize(), DOWN);
      const A = this.align[`upperarm_${k}`], f = wp(`middle_01_${k}`).sub(wp(`hand_${k}`)).normalize(), n = wp(`index_01_${k}`).sub(wp(`pinky_01_${k}`)).cross(f).normalize(); // ตั้งฉากฝ่ามือ ชี้ออกจากฝ่ามือ
      if (n.clone().applyQuaternion(A).x * (k === 'l' ? -1 : 1) < 0) n.negate();
      this.rest[k] = { a: wp(`lowerarm_${k}`).sub(wp(`upperarm_${k}`)).normalize(), b: wp(`hand_${k}`).sub(wp(`lowerarm_${k}`)).normalize(), f, n, h: AX.clone().applyQuaternion(A.clone().invert()) };
      for (const g of ['index', 'middle', 'ring', 'pinky', 'thumb']) for (const i of [1, 2, 3]) { const a = `${g}_0${i}_${k}`, d = i < 3 ? wp(`${g}_0${i + 1}_${k}`).sub(wp(a)) : wp(a).sub(wp(`${g}_02_${k}`)); this.curl[a] = g === 'thumb' ? f.clone().multiplyScalar(k === 'l' ? 1 : -1).addScaledVector(d.clone().cross(n).normalize(), .8).normalize() : d.cross(n).normalize(); }
    }
    this.feet = ['foot_l', 'foot_r', 'ball_l', 'ball_r'].map(n => this.bones[n]); this.restY = this.feet.map(f => f.getWorldPosition(V).y);
    if (this.parts.teeth) this.buildRadio(); this.root.add(this.radio); this.radio.visible = false;
  }
  private buildRadio() {
    const rm = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: .5 }), add = (g: THREE.BufferGeometry, x: number, y: number, z: number, m = rm) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; this.radio.add(o); };
    add(new THREE.BoxGeometry(.055, .12, .032), 0, 0, 0); add(new THREE.CylinderGeometry(.005, .007, .12), .018, .12, 0); add(new THREE.CylinderGeometry(.007, .007, .016), -.016, .067, 0); add(new THREE.BoxGeometry(.038, .024, .002), 0, .036, .017, new THREE.MeshStandardMaterial({ color: '#31423a', roughness: .2, emissive: '#1d3a2a' })); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.036, .003, .002), 0, -.005 - i * .008, .017, new THREE.MeshStandardMaterial({ color: '#000' }));
  }
  /** เครื่องหมายยศ + ป้ายชื่อ ตามยศจริงในเกม (0 = ส.ต.ต.) */
  insignia(rank: number, short: string, name: string) {
    const P = this.parts; if (!P.tag) return; const off = rank - 5, grp = off < 0 ? -1 : Math.floor(off / 3), n = off < 0 ? 0 : off % 3; // -1 ประทวน, 0 ร้อยตำรวจ, 1 พันตำรวจ, 2 นายพล
    const stars = grp === 0 ? n + 1 : grp === 1 ? n : grp === 2 ? n + 1 : 0; for (const i of [1, 2, 3]) P['st' + i].visible = stars >= i; P.crown.visible = grp >= 1;
    const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; };
    const set = (m: THREE.SkinnedMesh, map: THREE.Texture) => { const o = (m.material as THREE.MeshStandardMaterial).clone(); o.map = map; o.needsUpdate = true; m.material = o; m.visible = true; };
    set(P.tag, tex(512, 110, g => { g.fillStyle = '#c2c4c8'; g.fillRect(0, 0, 512, 110); g.fillStyle = '#0c0c0f'; g.fillRect(7, 7, 498, 96); g.fillStyle = '#fff'; g.font = '600 62px Sarabun,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(short + ' ' + name, 256, 58); }));
    P.chev.visible = grp < 0; if (grp < 0) set(P.chev, tex(256, 256, g => { const c = Math.min(rank + 1, 3), ex = rank - 2; g.lineJoin = 'miter'; for (let i = 0; i < c; i++) { const y = 74 + i * 46; for (const [w, col] of [[30, '#3a1216'], [20, '#d9c27a']] as const) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(34, y); g.lineTo(128, y + 62); g.lineTo(222, y); g.stroke(); } } if (ex > 0) { g.strokeStyle = '#3a1216'; g.lineWidth = 26; g.beginPath(); g.arc(128, 62, 34, Math.PI, 0); g.stroke(); g.strokeStyle = '#d9c27a'; g.lineWidth = 16; g.stroke(); if (ex > 1) { g.fillStyle = '#d9c27a'; g.beginPath(); g.arc(128, 58, 15, 0, 7); g.fill(); } } }));
  }
  /** มุม (องศา) x=ก้ม/งอ y=บิด z=กาง ในแกนโลกเมื่อแขนขาห้อยตรง */
  private set(n: string, x = 0, y = 0, z = 0) { this.tgt[n].setFromEuler(E.set(x * D, y * D, z * D)); }
  /** วางแขนจากทิศต้นแขน u ทิศปลายแขน l แกนข้อศอก h แล้วหมุนปลายแขน+ข้อมือให้ฝ่ามือหัน palm นิ้วชี้ finger (ทุกทิศอยู่ในแกนของ base) */
  private place(k: 'l' | 'r', base: THREE.Quaternion, u: THREE.Vector3, l: THREE.Vector3, h: THREE.Vector3, palm: THREE.Vector3, finger: THREE.Vector3) {
    const R = this.rest[k], U = map2(R.a, R.h, u, h), F = map2(R.b, R.h, l, h), proj = (v: THREE.Vector3) => v.clone().addScaledVector(l, -v.dot(l));
    const n0 = proj(R.n.clone().applyQuaternion(F)).normalize(), n1 = proj(palm); if (n1.lengthSq() < 1e-3) n1.copy(n0); n1.normalize(); let a = Math.atan2(n0.clone().cross(n1).dot(l), n0.dot(n1)); a = Math.max(-2.3, Math.min(2.3, a));
    const tw = (f: number) => new THREE.Quaternion().setFromAxisAngle(l, a * f).multiply(F), L = tw(.3), T = tw(1), H = map2(R.f, R.n, finger, palm), loc = T.clone().invert().multiply(H), ang = 2 * Math.acos(Math.min(1, Math.abs(loc.w))), lim = 62 * D; if (ang > lim) loc.slerp(Q.identity(), 1 - lim / ang);
    this.tgt[`upperarm_${k}`].copy(base).invert().multiply(U); this.tgt[`lowerarm_${k}`].copy(U).invert().multiply(L); this.tgt[`forearm_${k}`].copy(L).invert().multiply(T); this.tgt[`hand_${k}`].copy(loc);
  }
  /** แขนห้อย/แกว่ง: fwd ยกไปหน้า, out กางออก, tw บิดต้นแขน, el งอศอก, pr คว่ำฝ่ามือ, bend งอข้อมือเข้าฝ่ามือ */
  private arm(k: 'l' | 'r', fwd: number, out: number, tw: number, el: number, pr = 20, bend = 6) {
    const s = k === 'l' ? 1 : -1, U = new THREE.Quaternion().setFromEuler(new THREE.Euler(-fwd * D, 0, out * s * D, 'ZXY')).multiply(new THREE.Quaternion().setFromAxisAngle(V.set(0, 1, 0), tw * s * D));
    const u = DOWN.clone().applyQuaternion(U), h = AX.clone().applyQuaternion(U), l = DOWN.clone().applyAxisAngle(AX, -el * D).applyQuaternion(U), p = new THREE.Vector3(-s, 0, 0); p.addScaledVector(l, -p.dot(l)).normalize().applyAxisAngle(l, -pr * s * D);
    const f = l.clone().multiplyScalar(Math.cos(bend * D)).addScaledVector(p, Math.sin(bend * D)); this.place(k, new THREE.Quaternion(), u, l, h, p.addScaledVector(l, -Math.sin(bend * D)).normalize(), f);
  }
  /** IK: ข้อมือไปที่ w (เมตร แกนตัวละคร สัดส่วนคนสูง 1.80) ศอกชี้ pole ฝ่ามือหัน palm นิ้วชี้ finger */
  private reach(k: 'l' | 'r', w: V3, pole: V3, palm: V3, finger: V3, raw = false) {
    const chain: string[] = []; for (let o: THREE.Object3D | null = this.bones[`upperarm_${k}`].parent; o && this.tgt[o.name]; o = o.parent) chain.unshift(o.name);
    const q = new THREE.Quaternion(), sh = new THREE.Vector3(); for (const n of chain) { sh.add(V.copy(this.bones[n].position).applyQuaternion(q)); q.multiply(this.tgt[n]); } sh.add(V.copy(this.bones[`upperarm_${k}`].position).applyQuaternion(q));
    const a = this.bones[`lowerarm_${k}`].position.length(), b = this.bones[`forearm_${k}`].position.length() + this.bones[`hand_${k}`].position.length(), d = v3(w); if (!raw) d.multiplyScalar(this.k); d.sub(sh); const L = Math.min(d.length(), (a + b) * .995); d.normalize();
    const x = (a * a - b * b + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, a * a - x * x)), pv = v3(pole); pv.addScaledVector(d, -pv.dot(d)).normalize(); const u = d.clone().multiplyScalar(x).addScaledVector(pv, hh).normalize(), l = d.clone().multiplyScalar(L).addScaledVector(u, -a).normalize();
    this.place(k, q, u, l, u.clone().cross(l).normalize().negate(), v3(palm).normalize(), v3(finger).normalize());
  }
  private leg(k: 'l' | 'r', hip: number, out: number, yaw: number, knee: number, foot: number) {
    const s = k === 'l' ? 1 : -1, A = this.align[`thigh_${k}`], B = this.align[`calf_${k}`]; const U = new THREE.Quaternion().setFromEuler(new THREE.Euler(-hip * D, yaw * s * D, out * s * D, 'YZX'));
    this.tgt[`thigh_${k}`].copy(U).multiply(A); this.tgt[`calf_${k}`].copy(A).invert().multiply(Q.setFromAxisAngle(V.set(1, 0, 0), knee * D)).multiply(B); const F = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -foot * D); this.tgt[`foot_${k}`].copy(B).invert().multiply(F);
  }
  /* ---- ท่าจาก mocap ---- */
  private mq = new Float32Array(DIM); private sq: Record<string, THREE.Quaternion> = Object.fromEntries(SEG.map(k => [k, new THREE.Quaternion()])); private sway2 = new THREE.Vector2(); private phL = 0;
  /** นิสัยการเคลื่อนไหวเฉพาะตัว: ท่าวิ่ง ท่าเดิน ท่าพูด และความกว้างของการก้าว */
  gait = { run: 'run', walk: 'walk', talk: 'talkA', idle: 'idle', amp: 1 }; cuffed = false;
  private begin() { this.mq.fill(0); }
  /** แปลงท่อนกระดูกในแกนโลกให้เป็นมุมของโครงกระดูกเรา; amp ขยาย/ลดช่วงก้าว, arms=false ใช้เฉพาะลำตัวกับขา */
  private apply(amp = 1, arms = true, torso = 1, palm = 20) {
    const m = this.mq, S = this.sq, T = this.tgt; SEG.forEach((k, i) => S[k].set(m[i * 4], m[i * 4 + 1], m[i * 4 + 2], m[i * 4 + 3]).normalize());
    const I = new THREE.Quaternion(), inv = (q: THREE.Quaternion) => q.clone().invert(); if (torso < 1) for (const k of ['P', 'S1', 'S2', 'S3', 'N', 'H']) S[k].slerp(I, 1 - torso);
    T.pelvis.copy(S.P); T.spine_01.copy(inv(S.P)).multiply(S.S1); T.spine_02.copy(inv(S.S1)).multiply(S.S2); T.spine_03.copy(inv(S.S2)).multiply(S.S3); T.neck_01.copy(inv(S.S3)).multiply(S.N);
    T.head.copy(inv(S.N)).multiply(new THREE.Quaternion().setFromEuler(E.set(0, this.look * D, 0))).multiply(S.H.slerp(I, .55)); const iP = inv(S.P);
    for (const k of ['l', 'r'] as const) {
      const K = k === 'l' ? 'L' : 'R', s = k === 'l' ? 1 : -1, A = this.align[`thigh_${k}`], B = this.align[`calf_${k}`], U = S[K + 'T'], C = S[K + 'C'], F = S[K + 'F'], rel = inv(U).multiply(C), foot = inv(C).multiply(F);
      if (amp !== 1) { const q = U.w < 0 ? new THREE.Quaternion(-U.x, -U.y, -U.z, -U.w) : U.clone(), h = Math.acos(Math.min(1, q.w)), sn = Math.sin(h); if (sn > 1e-4) { const f = Math.sin(h * amp) / sn; U.set(q.x * f, q.y * f, q.z * f, Math.cos(h * amp)); } C.copy(U).multiply(rel); F.copy(C).multiply(foot); }
      if (this.skirt) { const e = E.setFromQuaternion(U, 'YXZ'); U.setFromEuler(new THREE.Euler(e.x, e.y * .5, e.z * .35, 'YXZ')); C.copy(U).multiply(rel); F.copy(C).multiply(foot); }
      const WA = U.clone().multiply(A), WB = C.clone().multiply(B); T[`thigh_${k}`].copy(iP).multiply(WA); T[`calf_${k}`].copy(inv(WA)).multiply(WB); T[`foot_${k}`].copy(inv(WB)).multiply(F);
      if (T[`ball_${k}`]) T[`ball_${k}`].setFromAxisAngle(V.set(1, 0, 0), -Math.max(-.1, Math.min(.75, m[SEG.length * 4 + (k === 'l' ? 1 : 2)])));
      if (!arms) continue; const u = DOWN.clone().applyQuaternion(S[K + 'U']), h = AX.clone().applyQuaternion(S[K + 'U']), l = DOWN.clone().applyQuaternion(S[K + 'A']);
      const p = new THREE.Vector3(-s, 0, 0).applyQuaternion(S.S3); p.addScaledVector(l, -p.dot(l)).normalize().applyAxisAngle(l, -palm * s * D); const f = l.clone().multiplyScalar(Math.cos(.14)).addScaledVector(p, Math.sin(.14)); this.place(k, this.chain(k), u, l, h, p.addScaledVector(l, -Math.sin(.14)).normalize(), f);
    }
    const o = SEG.length * 4; this.hop = m[o] * this.hipY; this.sway2.set(m[o + 3] * this.hipY, m[o + 4] * this.hipY);
  }
  private chain(k: 'l' | 'r') { const q = new THREE.Quaternion(), c: string[] = []; for (let o: THREE.Object3D | null = this.bones[`upperarm_${k}`].parent; o && this.tgt[o.name]; o = o.parent) c.unshift(o.name); for (const n of c) q.multiply(this.tgt[n]); return q; }
  private still(k: string, arms = true, torso = 1) { this.begin(); const c = clip(k); sample(k, this.t / c.d, 1, this.mq); this.apply(1, arms, torso); }
  /** เดิน–วิ่งเหยาะ–วิ่งเต็มที่ ผสมกันตามความเร็วจริง ก้าวยาวขึ้นและถี่ขึ้นเหมือนคน เท้าจึงไม่ลื่น */
  private move(dt: number, v: number) {
    const leg = this.hipY * .97, u = v / leg, W = clip(this.gait.walk), J = clip('jog'), R = clip(this.gait.run), vw = W.L / W.d, vj = J.L / J.d, vr = R.L / R.d; this.speed = v; this.begin(); let L: number, amp: number;
    if (u < vw) { const a = Math.pow(Math.max(.15, u / vw), .5); L = W.L * a; amp = a; sample(this.gait.walk, this.ph, 1, this.mq); }
    else if (u < vj) { const f0 = (u - vw) / (vj - vw), f = Math.max(0, Math.min(1, (f0 - .3) / .3)), g = f * f * (3 - 2 * f); L = W.L * (1 - g) + J.L * g; amp = Math.pow(u / (vw * (1 - g) + vj * g), .45); L *= amp; sample(this.gait.walk, this.ph, 1 - g, this.mq); if (g > 0) sample('jog', this.ph, g, this.mq); }
    else { const f = Math.min(1, (u - vj) / Math.max(.1, vr - vj)); L = J.L * (1 - f) + R.L * f; amp = Math.max(1, Math.pow(u / (vj * (1 - f) + vr * f), .5)); L *= amp; sample('jog', this.ph, 1 - f, this.mq); sample(this.gait.run, this.ph, f, this.mq); }
    amp = Math.min(1.18, amp * this.gait.amp) * (this.skirt ? .86 : 1); this.ph += dt * u / L / (this.skirt ? .9 : 1); this.apply(amp); return u > (vw + vj) / 2;
  }
  private pose(dt: number) {
    const t = this.t, e = t - this.since, br = Math.sin(t * 1.7), sw = Math.sin(t * .6), sk = this.skirt; for (const n in this.tgt) this.tgt[n].identity(); this.hop = 0; this.speed = 0; this.fixY = null; this.sway2.set(0, 0); let fl = .3, fr = .3;
    this.set('spine_02', br * .5); this.set('spine_03', -1 + br * 1.1); this.set('clavicle_l', 0, 0, br * .8); this.set('clavicle_r', 0, 0, -br * .8); const gaze = (a = 1) => this.look + (Math.sin(t * .45) * 9 + Math.sin(t * .17) * 8) * a; this.set('head', 0, gaze(), 0);
    const stand = (_w = 5) => this.still(this.gait.idle, false, .8), stiff = (w = 5) => { if (sk) w *= .35; this.leg('l', 2 + sw * .6, w, 9, 3, 1); this.leg('r', -1 - sw * .6, w, 11, 3, -1); this.set('pelvis', 0, 0, sw * .8); }, hang = (k: 'l' | 'r') => this.arm(k, -1 + br, sk ? 10 : 12, -6, 14, 26, 10);
    switch (this.mo) {
      case 'idle': stand(); hang('l'); hang('r'); break;
      case 'handout': stand(9); this.set('spine_02', 5, -12); this.reach('l', [.14, 1.34 + Math.sin(t * 2.3) * .025, .5], [.9, -.6, -.2], [0, .1, 1], [-.1, 1, .1]); this.reach('r', [-.2, .93, -.1], [-1, 0, -.5], [.6, 0, .6], [.3, -.9, -.2]); this.set('head', 2, Math.sin(t * 1.1) * 22); fl = .1; fr = .9; break;
      case 'arms': stand(9); this.set('clavicle_l', 0, -7, 2); this.set('clavicle_r', 0, 7, -2); this.reach('l', [-.06, 1.215, .185], [.8, -.75, -.1], [.1, -.15, -1], [-1, .2, -.6]); this.reach('r', [.085, 1.262, .25], [-.8, -.75, -.1], [-.35, -.1, -1], [1, .25, -.75]); this.set('spine_03', -3 + br); this.set('head', -2, gaze(.8)); fl = .2; fr = .3; break;
      case 'salute': stiff(1); this.leg('l', 0, -1, 10, 0, 0); this.leg('r', 0, -1, 10, 0, 0); this.arm('l', 0, 5, -4, 5, 5, 2); this.reach('r', [-.235, 1.69, .11], [-1, -.5, .05], [.3, -.85, .35], [.88, .36, .1]); this.set('spine_03', -3); this.set('head', -1); fl = .25; fr = .02; break;
      case 'radio': if (sk) { stand(); hang('l'); this.reach('r', [-.13, 1.42, .2], [-.8, -.8, .1], [.75, .1, .5], [.3, .8, .4]); this.set('head', 4, -8 + Math.sin(t * .8) * 8); fr = .85; break; } if (sk) { this.leg('l', 92, 0, 3, 124, 14); this.leg('r', 80, 0, 3, 136, -30); } else { this.leg('l', 92, 8, 6, 96, 4); this.leg('r', 4, 4, 0, 98, -42); } this.set('spine_01', 8); this.set('spine_02', 6); this.reach('l', [.14, .66, .36], [.9, .2, -.4], [0, -1, .15], [-.1, -.35, .9]); this.reach('r', [-.15, 1.0, .2], [-.7, -.7, .1], [.75, .1, .5], [.35, .75, .5]); this.set('head', 4, Math.sin(t * .8) * 16); fr = .85; fl = .3; break;
      case 'talk': this.still(this.gait.talk); fl = fr = .24; break;
      case 'think': stand(); this.set('clavicle_l', 0, -5, 0); this.reach('l', [-.06, 1.17, .22], [.8, -.7, .1], [-.2, .9, -.4], [-1, .1, .1]); this.reach('r', [-.035, 1.465, .2], [-.5, -1, .25], [.3, .1, -.9], [.18, .95, -.05]); fr = .75; fl = .45; this.set('head', 7, -6 + sw * 5); break;
      case 'phone': stand(); hang('l'); this.reach('r', [-.1, 1.24, .32], [-.6, -1, 0], [.1, .55, -.8], [.3, .8, .35]); fr = .5; this.set('head', 20, -8); break;
      case 'whistle': stand(); hang('l'); this.reach('r', [-.07, 1.5, .18], [-.9, -.5, .2], [.6, 0, -.7], [.5, .7, .2]); fr = .7; this.set('head', -3); break;
      case 'handsup': stand(); this.reach('l', [.36, 1.74, .1], [1, -.4, 0], [0, 0, 1], [.1, 1, .05]); this.reach('r', [-.36, 1.74, .1], [-1, -.4, 0], [0, 0, 1], [-.1, 1, .05]); fl = fr = .12; this.set('head', 8, gaze(.3)); break;
      case 'caught': stand(3); this.set('clavicle_l', 0, 8, 0); this.set('clavicle_r', 0, -8, 0); this.reach('l', [.05, .98, -.17], [.9, 0, -.6], [0, .1, -1], [-.75, -.65, 0]); this.reach('r', [-.05, .96, -.17], [-.9, 0, -.6], [0, .1, -1], [.75, -.65, 0]); this.set('spine_03', 9); this.set('head', 22, gaze(.4)); break;
      case 'stun': { const w = Math.sin(e * 9) * Math.exp(-e * 1.2); this.leg('l', 24, 10, 8, 40, 4); this.leg('r', -6, 10, 8, 34, -10); this.set('pelvis', 14, w * 10, w * 4); this.set('head', 14); this.arm('l', 30, 34, 0, 50); this.arm('r', 20, 40, 0, 45); break; }
      case 'sit': this.fixY = .11; this.leg('l', 80, -76, 44, 126, 10); this.leg('r', 76, -80, 46, 134, 10); this.set('pelvis', 6); this.set('spine_01', 8); this.set('spine_02', 8); this.reach('l', [.15, .33 + br * .004, .42], [.9, -.3, -.3], [-.4, -.1, -.9], [-.5, .55, .5], false); { const d = Math.max(0, Math.sin(t * 1.9 + this.hipY * 9)) ** 6; this.reach('r', [-.14 + d * .05, .31 - d * .14, .42 + d * .16], [-.9, -.3, -.3], [.3, -.6, -.5], [.3, .2, .9]); } fl = .5; fr = .35; this.set('head', 16, gaze(.9)); break;
      case 'squat': this.leg('l', 104, 16, 12, 128, 22); this.leg('r', 100, 16, 12, 124, 22); this.set('pelvis', 16); this.set('spine_01', 14); this.set('spine_02', 10); this.reach('l', [.2, .56, .42], [.9, -.1, 0], [-.2, -.9, 0], [-.3, -.6, .6]); this.reach('r', [-.2, .58, .42], [-.9, -.1, 0], [.2, -.9, 0], [.2, -.6, .6]); this.set('head', -20, gaze()); break;
      case 'table': stand(8); this.set('pelvis', 14); this.set('spine_02', 10); { const d = Math.max(0, Math.sin(t * 1.5 + this.hipY * 20)) ** 4; this.reach('l', [.2, 1.02, .4], [.8, -.3, -.5], [0, -1, .1], [-.2, -.1, 1]); this.reach('r', [-.16, 1.02 + d * .2, .42 + d * .1], [-.8, -.4, -.4], [.1, -1, 0], [.1, -.1, 1]); } this.set('head', 4, gaze()); break;
      case 'cheer': { const d = Math.abs(Math.sin(t * 5 + this.hipY * 9)); stand(8); this.leg('l', 8 + d * 8, 7, 8, 14 + d * 14, 4); this.leg('r', 8 + d * 8, 7, 8, 14 + d * 14, 4); this.reach('r', [-.3, 1.6 + d * .2, .22], [-1, -.3, .1], [.3, 0, 1], [0, 1, .1]); this.arm('l', 30, 16, 0, 80); fr = .95; fl = .8; this.set('head', -4, gaze()); break; }
      case 'inspect': if (sk) { this.leg('l', 98, 0, 3, 128, 16); this.leg('r', 86, 0, 3, 140, -28); } else { this.leg('l', 96, 10, 8, 118, 10); this.leg('r', 40, 4, 0, 132, -50); } this.set('pelvis', 12); this.set('spine_01', 14); this.set('spine_02', 12); this.reach('l', [.16, .62, .3], [.9, .1, -.3], [0, -1, 0], [-.2, -.4, .9]); this.reach('r', [-.05 + Math.sin(t * 2) * .05, .32, .5], [-.8, .2, -.2], [0, -.9, -.2], [.1, -.5, .8]); fr = .3; this.set('head', 22); break;
      case 'ride': { const s = this.rideScale; this.fixY = .87 * s; this.leg('l', 74, 12, 4, 82, 4); this.leg('r', 74, 12, 4, 82, 4); this.set('pelvis', 16); this.set('spine_01', 8); this.set('spine_02', 6); this.reach('l', [.34 * s, 1.05 * s, .47 * s], [.7, -.2, -.5], [0, -.75, -.5], [.1, -.35, .9], true); this.reach('r', [-.34 * s, 1.05 * s, .47 * s], [-.7, -.2, -.5], [0, -.75, -.5], [-.1, -.35, .9], true); fl = fr = .8; this.set('neck_01', -8); this.set('head', -12, this.look); break; }
      case 'lunge': { const q = Math.min(1, e / .42), k = Math.sin(q * Math.PI); this.leg('l', 30 + k * 30, 4, 0, 30 + k * 25, 0); this.leg('r', 6 - k * 26, 4, 0, 24, -18 * k); this.set('pelvis', 10 + k * 14); this.set('spine_02', 6 + k * 8); this.set('head', -12 - k * 14); this.arm('l', 30 + k * 55, 12, 0, 64 - k * 44, 45, -10); this.arm('r', 24 + k * 64, 12, 0, 70 - k * 50, 45, -10); fl = fr = .35 - k * .25; break; }
      case 'sneak': { const v = this.pace, L = clip('sneak'), u = v / this.hipY, a = Math.max(.3, Math.min(1.25, Math.pow(u / (L.L / L.d), .5))); this.speed = v; if (v > .15) this.ph += dt * u / (L.L * a); this.begin(); sample('sneak', this.ph, 1, this.mq); this.apply(v > .15 ? a : .75); fl = fr = .4; break; }
      case 'walk': case 'run': { const r = this.move(dt, this.pace || (this.mo === 'run' ? 4.6 : 1.45)); fl = fr = r ? .6 : .32;
      }
    }
    if (this.cuffed && this.mo !== 'squat') { this.reach('l', [.05, .97, -.2], [.9, 0, -.6], [0, .1, -1], [-.75, -.65, 0]); this.reach('r', [-.05, .95, -.2], [-.9, 0, -.6], [0, .1, -1], [.75, -.65, 0]); fl = fr = .45; }
    const fm: Record<string, number> = { index: .78, middle: .92, ring: 1.06, pinky: 1.16 }; // นิ้วก้อยงอมากกว่านิ้วชี้ตามธรรมชาติ
    for (const n in this.curl) { const g = n.endsWith('_l') ? fl : fr, i = +n[n.length - 3], f = n.slice(0, -5), th = f === 'thumb'; this.tgt[n].setFromAxisAngle(this.curl[n], (th ? (i === 1 ? 14 : 30) * Math.min(g, 1) : (i === 1 ? 62 : i === 2 ? 88 : 55) * g * fm[f]) * D); }
  }
  rideScale = 1;
  update(dt: number) {
    this.t += dt; this.pose(dt); const e = Math.min(1, (this.t - this.since) / .35), k = 1 - Math.exp(-dt * (9 + e * e * (this.mo === 'run' || this.mo === 'walk' || this.mo === 'sneak' ? 70 : 8)));
    for (const n in this.bones) { if (n === 'jaw' || n.startsWith('eye')) continue; this.cur[n].slerp(this.tgt[n], k); this.bones[n].quaternion.copy(this.cur[n]); }
    // สีหน้า + กะพริบตา
    if (this.morphs.length) {
      this.blinkAt -= dt; if (this.blinkAt < -.16) this.blinkAt = 1.8 + Math.random() * 3.4; const F = FACES[this.face], bl = this.blinkAt < 0 ? Math.sin(-this.blinkAt / .16 * Math.PI) : 0;
      for (const n of ['squint', 'wide', 'angry', 'smile', 'jaw']) this.fw[n] = (this.fw[n] || 0) + ((F[n] || 0) - (this.fw[n] || 0)) * k;
      for (const m of this.morphs) { const d = m.morphTargetDictionary!; for (const n in d) m.morphTargetInfluences![d[n]] = n === 'blink' ? bl : this.fw[n] || 0; }
    }
    this.vo += ((this.voice > 0 ? this.voice : 0) - this.vo) * (1 - Math.exp(-dt * 22)); const say = this.voice >= 0 || this.vo > .02 ? this.vo * 8 * D : this.talking || this.face === 'command' ? Math.max(0, Math.sin(this.t * 11) * .6 + Math.sin(this.t * 7.3) * .4) * 3.2 * D : 0; this.bones.jaw.rotation.x = (this.fw.jaw || 0) * 17 * D + say; for (const p of this.jawParts) p.visible = this.bones.jaw.rotation.x > .015; this.bones.eye_l.rotation.y = this.bones.eye_r.rotation.y = Math.sin(this.t * .9) * 4 * D;
    // เท้าต้องแตะพื้นเสมอ (หรือนั่งตามระดับที่กำหนด)
    const b = this.bones.Root; let want: number;
    if (this.fixY != null) want = this.fixY - this.hipY; else { b.position.y = 0; b.updateMatrixWorld(true); this.root.updateWorldMatrix(true, false); const inv = M4.copy(this.root.matrixWorld).invert(); let low = 9; this.feet.forEach((f, i) => { low = Math.min(low, V.setFromMatrixPosition(f.matrixWorld).applyMatrix4(inv).y - this.restY[i]); }); want = -low + this.hop; if (this.mo === 'radio' || this.mo === 'inspect') want = Math.max(want, this.kneeLift()); }
    this.ry = want; b.position.y = want; const ks = 1 - Math.exp(-dt * 12); b.position.x += (this.sway2.x - b.position.x) * ks; b.position.z += (this.sway2.y - b.position.z) * ks; b.updateMatrixWorld(true);
    if (this.parts.lock && dt > 0) { // สปริงแรงเฉื่อยของผมจากการเคลื่อนที่ของหัว
      const h = this.bones.head, p = V.set(0, .12, .05).applyMatrix4(h.matrixWorld), d = this.first ? new THREE.Vector3() : p.clone().sub(this.hp).divideScalar(dt); this.hp.copy(p); this.first = false; if (d.lengthSq() > 900) d.set(0, 0, 0);
      this.scene.getWorldQuaternion(this.hq).invert(); d.applyQuaternion(this.hq).multiplyScalar(-.0085).clampLength(0, .05); const s = this.sway.value, st = Math.min(dt, .033); this.sv.addScaledVector(d.sub(s), 130 * st).multiplyScalar(Math.exp(-7 * st)); s.addScaledVector(this.sv, st);
    }
    this.radio.visible = this.mo === 'radio' && !!this.parts.teeth && this.t - this.since > .25; if (this.radio.visible) { const a = this.bones.middle_01_r.getWorldPosition(new THREE.Vector3()), c = this.bones.thumb_03_r.getWorldPosition(new THREE.Vector3()), d = this.bones.middle_03_r.getWorldPosition(new THREE.Vector3()); this.radio.position.copy(this.root.worldToLocal(a.add(c).add(d).multiplyScalar(1 / 3))); this.radio.rotation.set(-.1, Math.PI * .9, .12); }
  }
  private kneeLift() { const inv = M4; let low = 9; for (const n of ['calf_l', 'calf_r']) low = Math.min(low, V.setFromMatrixPosition(this.bones[n].matrixWorld).applyMatrix4(inv).y); return .065 - low; }
}
