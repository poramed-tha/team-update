// ตัวละครมนุษย์: โหลด GLB, ท่าทางคำนวณจากมุมข้อต่อ, สีหน้า, ตรึงเท้ากับพื้น
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export type Motion = 'idle' | 'walk' | 'run' | 'arms' | 'radio' | 'salute' | 'lunge';
export type Face = 'normal' | 'serious' | 'command' | 'angry' | 'smile' | 'shock';
const D = Math.PI / 180;
const FACES: Record<Face, Record<string, number>> = {
  normal: {}, serious: { angry: .3, squint: .25 }, command: { angry: .5, jaw: .62 }, angry: { angry: .75, squint: .4, jaw: .12 }, smile: { smile: 1 }, shock: { wide: 1, jaw: .5 },
};
// มุมข้อต่อตามรอบก้าว (องศา) เริ่มที่ส้นเท้าแตะพื้น
const GAIT = {
  walk: { hip: [27, 22, 10, -3, -12, -4, 17, 29], knee: [4, 17, 12, 5, 11, 40, 60, 24], foot: [2, -6, 4, 9, 6, -20, -4, 3] },
  run: { hip: [36, 26, 6, -14, -20, 6, 46, 52], knee: [20, 42, 32, 18, 34, 88, 112, 62], foot: [4, 14, 10, -14, -32, -20, 0, 6] },
};
function cyc(a: number[], t: number) { const n = a.length, x = ((t % 1) + 1) % 1 * n, i = Math.floor(x), f = x - i, p = (k: number) => a[(i + k + n) % n]; return p(0) + .5 * f * (p(1) - p(-1) + f * (2 * p(-1) - 5 * p(0) + 4 * p(1) - p(2) + f * (3 * (p(0) - p(1)) + p(2) - p(-1)))); }
const DOWN = new THREE.Vector3(0, -1, 0), E = new THREE.Euler(0, 0, 0, 'YXZ'), Q = new THREE.Quaternion(), V = new THREE.Vector3();

export class Character {
  root = new THREE.Group(); bones: Record<string, THREE.Bone> = {}; private since = 0; private mo: Motion = 'idle'; get motion() { return this.mo; } set motion(m: Motion) { this.mo = m; this.since = this.t; } face: Face = 'normal';
  private align: Record<string, THREE.Quaternion> = {}; private cur: Record<string, THREE.Quaternion> = {}; private tgt: Record<string, THREE.Quaternion> = {};
  private curl: Record<string, THREE.Vector3> = {}; private morphs: THREE.SkinnedMesh[] = []; private fw: Record<string, number> = {}; private t = 0; private ph = 0; private blinkAt = 2; private footRest = 0; private hop = 0; private feet: THREE.Object3D[] = []; private ry = 0; mats: Record<string, THREE.MeshStandardMaterial> = {};
  speed = 0; fist = .35;

  static async load(url: string, onProgress?: (f: number) => void) {
    const gl = new GLTFLoader(); gl.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'img-textures' }; }); // โหลดพื้นผิวผ่าน <img> เพราะ CSP ของบางเว็บบล็อก fetch(blob:)
    const g = await gl.loadAsync(url, e => e.total && onProgress?.(e.loaded / e.total)); const c = new Character(); c.setup(g.scene); return c;
  }
  private setup(s: THREE.Group) {
    this.root.add(s); s.traverse(o => {
      if ((o as THREE.Bone).isBone) this.bones[o.name] = o as THREE.Bone;
      const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh) return; m.castShadow = !/brow|lash|eye|teeth/.test(m.name); m.receiveShadow = true; m.frustumCulled = false; const mt = m.material as THREE.MeshStandardMaterial; this.mats[mt.name] = mt; if (mt.name === 'teeth') this.teeth = m; if (m.morphTargetInfluences) this.morphs.push(m);
      if (mt.map) mt.map.anisotropy = 8; if (mt.name === 'brow' || mt.name === 'lash') { mt.depthWrite = false; mt.polygonOffset = true; mt.polygonOffsetFactor = -4; mt.polygonOffsetUnits = -400; m.renderOrder = 2; } if (mt.name === 'hair' || mt.name === 'lock') { mt.alphaTest = .35; mt.alphaToCoverage = true; } if (mt.name === 'eye') mt.alphaTest = .5;
    });
    s.updateMatrixWorld(true); const wp = (n: string) => this.bones[n].getWorldPosition(new THREE.Vector3());
    for (const n in this.bones) { this.cur[n] = new THREE.Quaternion(); this.tgt[n] = new THREE.Quaternion(); }
    for (const k of ['l', 'r']) {
      for (const [a, b] of [['upperarm', 'lowerarm'], ['lowerarm', 'hand'], ['thigh', 'calf'], ['calf', 'foot']]) this.align[`${a}_${k}`] = new THREE.Quaternion().setFromUnitVectors(wp(`${b}_${k}`).sub(wp(`${a}_${k}`)).normalize(), DOWN);
      const palmU = wp(`index_01_${k}`).sub(wp(`pinky_01_${k}`)), palmF = wp(`middle_01_${k}`).sub(wp(`hand_${k}`)), n = palmU.clone().cross(palmF).normalize(); if (k === 'r') n.negate(); // ตั้งฉากฝ่ามือ
      for (const f of ['index', 'middle', 'ring', 'pinky', 'thumb']) for (const i of [1, 2, 3]) { const a = `${f}_0${i}_${k}`, d = i < 3 ? wp(`${f}_0${i + 1}_${k}`).sub(wp(a)) : wp(a).sub(wp(`${f}_02_${k}`)); this.curl[a] = f === 'thumb' ? palmF.clone().normalize().multiplyScalar(k === 'l' ? 1 : -1) : d.normalize().cross(n).normalize().multiplyScalar(-1); }
    }
    const rm = new THREE.MeshStandardMaterial({ color: '#15161a', roughness: .5 }), add = (g: THREE.BufferGeometry, x: number, y: number, z: number, m = rm) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; this.radio.add(o); };
    add(new THREE.BoxGeometry(.058, .125, .034), 0, 0, 0); add(new THREE.CylinderGeometry(.006, .008, .13), .018, .125, 0); add(new THREE.CylinderGeometry(.008, .008, .018), -.016, .07, 0); add(new THREE.BoxGeometry(.04, .026, .002), 0, .038, .018, new THREE.MeshStandardMaterial({ color: '#31423a', roughness: .2, emissive: '#1d3a2a' })); for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(.038, .003, .002), 0, -.005 - i * .008, .018, new THREE.MeshStandardMaterial({ color: '#000' }));
    this.radio.visible = false; this.root.add(this.radio);
    this.feet = ['foot_l', 'foot_r', 'ball_l', 'ball_r'].map(n => this.bones[n]); this.footRest = 0; this.restY = this.feet.map(f => f.getWorldPosition(V).y);
  }
  private radio = new THREE.Group(); private restY: number[] = []; private teeth?: THREE.Object3D;
  /** มุม (องศา) x=ก้ม/งอ y=บิด z=กาง ในแกนโลกเมื่อแขนขาห้อยตรง */
  private set(n: string, x = 0, y = 0, z = 0) { this.tgt[n].setFromEuler(E.set(x * D, y * D, z * D)); }
  /** แขน: fwd ยกไปหน้า, out กางออก, tw บิดต้นแขน, el งอศอก, pr บิดปลายแขน */
  private arm(k: 'l' | 'r', fwd: number, out: number, tw: number, el: number, pr = 0, hx = 0, hz = 0) {
    const s = k === 'l' ? 1 : -1, U = new THREE.Quaternion().setFromEuler(new THREE.Euler(-fwd * D, 0, out * s * D, 'ZXY')).multiply(Q.setFromAxisAngle(V.set(0, 1, 0), tw * s * D)), A = this.align[`upperarm_${k}`], B = this.align[`lowerarm_${k}`];
    this.tgt[`upperarm_${k}`].copy(U).multiply(A);
    const L = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -el * D).multiply(Q.setFromAxisAngle(V.set(0, 1, 0), pr * s * D)); this.tgt[`lowerarm_${k}`].copy(A).invert().multiply(L).multiply(B);
    const H = new THREE.Quaternion().setFromEuler(new THREE.Euler(hx * D, 0, hz * s * D)); this.tgt[`hand_${k}`].copy(B).invert().multiply(H).multiply(B);
  }
  /** ท่อนแขน 2 ข้อแบบ IK: ข้อมือไปที่จุด w (เมตร ในแกนตัวละคร) ศอกชี้ไปทาง pole */
  private reach(k: 'l' | 'r', w: number[], pole: number[], pr = 0, hx = 0, hz = 0) {
    const chain: string[] = []; for (let o: THREE.Object3D | null = this.bones[`upperarm_${k}`].parent; o && this.tgt[o.name]; o = o.parent) chain.unshift(o.name);
    const q = new THREE.Quaternion(), p = new THREE.Vector3(); for (const n of chain) { p.add(V.copy(this.bones[n].position).applyQuaternion(q)); q.multiply(this.tgt[n]); } const sh = p.add(V.copy(this.bones[`upperarm_${k}`].position).applyQuaternion(q));
    const a = this.bones[`lowerarm_${k}`].position.length(), b = this.bones[`hand_${k}`].position.length(), d = new THREE.Vector3(w[0], w[1], w[2]).sub(sh), L = Math.min(d.length(), (a + b) * .995); d.normalize();
    const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x)), pv = new THREE.Vector3(...(pole as [number, number, number])); pv.addScaledVector(d, -pv.dot(d)).normalize();
    const u = d.clone().multiplyScalar(x).addScaledVector(pv, h).normalize(), l = d.clone().multiplyScalar(L).addScaledVector(u, -a).normalize(), n = u.clone().cross(l).normalize().negate(), A = this.align[`upperarm_${k}`], B = this.align[`lowerarm_${k}`], M = new THREE.Matrix4();
    const mk = (dir: THREE.Vector3) => { const Y = dir.clone().negate(); return new THREE.Quaternion().setFromRotationMatrix(M.makeBasis(n, Y, n.clone().cross(Y))); };
    const U = mk(u).multiply(A), F = mk(l).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), pr * (k === 'l' ? 1 : -1) * D)).multiply(B);
    this.tgt[`upperarm_${k}`].copy(q.invert()).multiply(U); this.tgt[`lowerarm_${k}`].copy(U).invert().multiply(F); const H = new THREE.Quaternion().setFromEuler(new THREE.Euler(hx * D, 0, hz * (k === 'l' ? 1 : -1) * D)); this.tgt[`hand_${k}`].copy(B).invert().multiply(H).multiply(B);
  }
  private leg(k: 'l' | 'r', hip: number, out: number, yaw: number, knee: number, foot: number) {
    const s = k === 'l' ? 1 : -1, A = this.align[`thigh_${k}`], B = this.align[`calf_${k}`]; const U = new THREE.Quaternion().setFromEuler(new THREE.Euler(-hip * D, yaw * s * D, out * s * D, 'YZX'));
    this.tgt[`thigh_${k}`].copy(U).multiply(A); this.tgt[`calf_${k}`].copy(A).invert().multiply(Q.setFromAxisAngle(V.set(1, 0, 0), knee * D)).multiply(B); const F = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -foot * D); this.tgt[`foot_${k}`].copy(B).invert().multiply(F);
  }
  private pose(dt: number) {
    const t = this.t, br = Math.sin(t * 1.7), sw = Math.sin(t * .6); for (const n in this.tgt) this.tgt[n].identity(); this.hop = 0; this.speed = 0; let fl = .35, fr = .35;
    this.set('spine_02', br * .5); this.set('spine_03', -1 + br * 1.1); this.set('clavicle_l', 0, 0, br * .8); this.set('clavicle_r', 0, 0, -br * .8); this.set('head', 0, Math.sin(t * .45) * 9 + Math.sin(t * .17) * 8, 0);
    const stand = (w = 5) => { this.leg('l', 2 + sw * .6, w, 9, 3, 1); this.leg('r', -1 - sw * .6, w, 11, 3, -1); this.set('pelvis', 0, 0, sw * .8); };
    switch (this.motion) {
      case 'idle': stand(); this.arm('l', -3 + br, 11, -12, 17, -32); this.arm('r', -2 - br, 11, -12, 19, -32); fl = fr = .75; break;
      case 'arms': stand(10); this.reach('l', [-.1, 1.235, .175], [.8, -.7, .05], -40, 0, 0); this.reach('r', [.1, 1.25, .245], [-.8, -.7, .1], -60, 0, 0); this.set('spine_03', -4 + br); this.set('head', -4, Math.sin(t * .4) * 12); fl = .8; fr = .8; break;
      case 'salute': stand(1); this.leg('l', 0, -1, 10, 0, 0); this.leg('r', 0, -1, 10, 0, 0); this.arm('l', 0, 4, -8, 6, -30); this.reach('r', [-.235, 1.67, .12], [-1, -.5, -.05], 75, 0, 0); this.set('spine_03', -3); this.set('head', -1); fl = .55; fr = .0; break;
      case 'radio': this.leg('l', 92, 8, 6, 96, 4); this.leg('r', 4, 4, 0, 98, -42); this.set('spine_01', 8); this.set('spine_02', 6); this.reach('l', [.13, .62 , .42], [.8, .1, -.4], -20); this.reach('r', [-.16, 1.0, .24], [-.7, -.7, .1], 20, 0, 0); this.set('head', 4, Math.sin(t * .8) * 22); fr = .85; fl = .45; break;
      case 'lunge': { const q = (t * .55) % 1, k = Math.sin(Math.min(1, q * 1.6) * Math.PI); this.leg('l', 30 + k * 38, 4, 0, 30 + k * 25, 0); this.leg('r', 6 - k * 34, 4, 0, 24, -18 * k); this.set('pelvis', 10 + k * 16); this.set('spine_02', 6 + k * 8); this.set('head', -14 - k * 18); this.arm('l', 30 + k * 62, 12, 0, 70 - k * 48, -20); this.arm('r', 20 + k * 70, 12, 0, 80 - k * 55, -20); fl = fr = .6 - k * .45; break; }
      case 'walk': case 'run': {
        const r = this.motion === 'run', G = GAIT[r ? 'run' : 'walk']; this.ph += dt * (r ? 1.45 : .92); this.speed = r ? 4.6 : 1.45; const a = this.ph, b = this.ph + .5, s = Math.cos(a * Math.PI * 2);
        this.leg('l', cyc(G.hip, a), r ? 1 : 1.5, 3, cyc(G.knee, a), cyc(G.foot, a)); this.leg('r', cyc(G.hip, b), r ? 1 : 1.5, 3, cyc(G.knee, b), cyc(G.foot, b));
        const A = r ? 42 : 23; this.arm('l', -s * A + (r ? 4 : 2), r ? 14 : 9, r ? 14 : -6, r ? 92 - s * 12 : 20 - s * 9, -25); this.arm('r', s * A + (r ? 4 : 2), r ? 14 : 9, r ? 14 : -6, r ? 92 + s * 12 : 20 + s * 9, -25);
        this.set('pelvis', r ? 7 : 1.5, s * (r ? 8 : 5), Math.sin(a * Math.PI * 2) * (r ? 3 : 2.4)); this.set('spine_01', r ? 4 : 0, -s * (r ? 6 : 3)); this.set('spine_03', r ? 4 : 0, -s * (r ? 9 : 5)); this.set('neck_01', r ? -6 : 0, s * 3); this.set('head', r ? -7 : 0, s * (r ? 4 : 1)); fl = fr = r ? .85 : .5; this.hop = r ? Math.max(0, Math.sin((a * 2 - .32) * Math.PI * 2)) * .055 : 0;
      }
    }
    for (const n in this.curl) { const th = n.startsWith('thumb'), g = n.endsWith('_l') ? fl : fr, i = +n[n.length - 3]; this.tgt[n].setFromAxisAngle(this.curl[n], (th ? (i === 1 ? 18 : 30) : (i === 1 ? 62 : i === 2 ? 88 : 55)) * g * D); }
  }
  update(dt: number) {
    this.t += dt; this.pose(dt); const k = 1 - Math.exp(-dt * 11);
    for (const n in this.bones) { if (n === 'jaw' || n.startsWith('eye')) continue; this.cur[n].slerp(this.tgt[n], k); this.bones[n].quaternion.copy(this.cur[n]); }
    // สีหน้า + กะพริบตา
    this.blinkAt -= dt; if (this.blinkAt < -.16) this.blinkAt = 1.8 + Math.random() * 3.4; const F = FACES[this.face], bl = this.blinkAt < 0 ? Math.sin(-this.blinkAt / .16 * Math.PI) : 0;
    for (const n of ['squint', 'wide', 'angry', 'smile', 'jaw']) this.fw[n] = (this.fw[n] || 0) + ((F[n] || 0) - (this.fw[n] || 0)) * k;
    for (const m of this.morphs) { const d = m.morphTargetDictionary!; for (const n in d) m.morphTargetInfluences![d[n]] = n === 'blink' ? bl : this.fw[n] || 0; }
    this.bones.jaw.rotation.x = (this.fw.jaw || 0) * 17 * D + (this.face === 'command' ? Math.sin(this.t * 9) * 3 * D : 0); if (this.teeth) this.teeth.visible = this.bones.jaw.rotation.x > .02; const ex = Math.sin(this.t * .9) * 4 * D; this.bones.eye_l.rotation.y = this.bones.eye_r.rotation.y = ex;
    // เท้าต้องแตะพื้นเสมอ
    const b = this.bones.Root; b.position.y = 0; b.updateMatrixWorld(true); const base = this.root.getWorldPosition(V).y; let low = 9; this.feet.forEach((f, i) => { low = Math.min(low, f.getWorldPosition(V).y - base - this.restY[i]); }); this.ry = -low + this.hop; b.position.y = this.ry; b.updateMatrixWorld(true);
    this.radio.visible = this.motion === 'radio' && this.t - this.since > .25; if (this.radio.visible) { const a = this.bones.middle_01_r.getWorldPosition(new THREE.Vector3()), c = this.bones.middle_03_r.getWorldPosition(new THREE.Vector3()); this.radio.position.copy(this.root.worldToLocal(a.add(c).multiplyScalar(.5))); this.radio.rotation.set(-.12, Math.PI * .95, .1); }
  }
}
