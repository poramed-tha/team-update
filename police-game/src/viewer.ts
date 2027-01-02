// หน้าแนะนำตัวละคร: หมุนดู เปลี่ยนท่า เปลี่ยนสีหน้า
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Character, hairTick, type Motion, type Face } from './character';
import './viewer.css';

const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const box = $('#stage'), r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; box.append(r.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#17181d'); scene.fog = new THREE.Fog('#17181d', 7, 16);
const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .42;
const key = new THREE.DirectionalLight('#fff4e8', 2.9); key.position.set(2.4, 4.2, 3.6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -1.6, right: 1.6, top: 2.2, bottom: -1.2, near: 1, far: 11 }); key.shadow.bias = -.0003; key.shadow.normalBias = .012; key.shadow.radius = 5; scene.add(key, key.target); key.target.position.y = .9;
const rim = (c: string, x: number, i: number) => { const l = new THREE.SpotLight(c, i, 12, .7, .8); l.position.set(x, 2.9, -3.2); l.target.position.set(0, 1.1, 0); scene.add(l, l.target); }; rim('#ff7a62', -3, 20); rim('#a9c0ff', 3, 18);
const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d1f25', roughness: .9, envMapIntensity: .3 })); floor.receiveShadow = true; scene.add(floor);
const grid = new THREE.GridHelper(28, 56, '#30333b', '#30333b'); grid.position.y = .002; scene.add(grid);
const cam = new THREE.PerspectiveCamera(30, 1, .05, 60), ctl = new OrbitControls(cam, r.domElement); ctl.enableDamping = true; ctl.minDistance = .5; ctl.maxDistance = 7; ctl.maxPolarAngle = 1.62; ctl.enablePan = false; ctl.autoRotateSpeed = 2.4;
let want: { p: THREE.Vector3; t: THREE.Vector3 } | null = null;
const SHOT = { full: [[.8, 1.3, 4.7], [0, .86, 0]], half: [[.55, 1.45, 2.5], [0, 1.28, 0]], face: [[.32, 1.68, 1.12], [0, 1.64, .03]] } as const;
function shot(k: keyof typeof SHOT, now = false) { document.querySelectorAll<HTMLElement>('#shot button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); const f = k === 'full' && cam.aspect < .8 ? Math.min(1.5, .8 / cam.aspect) : 1, p = new THREE.Vector3(...SHOT[k][0]), t = new THREE.Vector3(...SHOT[k][1]); p.sub(t).multiplyScalar(f).add(t); if (now) { cam.position.copy(p); ctl.target.copy(t); } else want = { p, t }; }
ctl.addEventListener('start', () => { want = null; });
function size() { const w = box.clientWidth, h = box.clientHeight; r.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); } size(); new ResizeObserver(size).observe(box); shot('full', true);

function group(id: string, items: [string, string][], on: (k: string) => void, first: string) { const el = $(id); el.innerHTML = items.map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === first}">${l}</button>`).join(''); el.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(b.dataset.k!); }); }
(async () => {
  const CAST: Record<string, [string, string, boolean]> = { ton: ['ต้น', 'ต้น', true], praew: ['แพรว', 'แพรว', true], headman: ['ผู้ใหญ่บ้าน', '', false], waen: ['เด็กแว๊น', '', false], w2: ['เบียร์ หัวทอง', '', false], w3: ['ฝน เจ็ดโค้ง', '', false], w4: ['ตี๋ ถังแตก', '', false], w5: ['โอ๊ต มิดไนท์', '', false], v1: ['ชาวบ้าน 1', '', false], v2: ['ชาวบ้าน 2', '', false], f1: ['ชาวบ้าน 3', '', false] };
  const who = new URLSearchParams(location.search).get('c') || 'ton', c = await Character.load(`./models/${who}.glb`, f => { $('#bar').style.width = f * 100 + '%'; }); scene.add(c.root); $('#load').remove(); if (CAST[who][2]) c.insignia(+(new URLSearchParams(location.search).get('r') || 0), 'ส.ต.ต.', CAST[who][1]);
  group('#motion', [['idle', 'ยืนพร้อม'], ['walk', 'เดิน'], ['run', 'วิ่ง'], ['arms', 'กอดอก'], ['radio', 'วิทยุ'], ['salute', 'ทำความเคารพ'], ['lunge', 'พุ่งจับ']], k => { c.motion = k as Motion; if (k !== 'idle') shot('full'); }, 'idle');
  group('#face', [['normal', 'ปกติ'], ['serious', 'จริงจัง'], ['command', 'สั่งการ'], ['angry', 'โกรธ'], ['smile', 'ยิ้ม'], ['shock', 'ตกใจ']], k => { c.face = k as Face; shot('face'); }, 'normal');
  group('#shot', [['full', 'เต็มตัว'], ['half', 'ครึ่งตัว'], ['face', 'ใบหน้า']], k => shot(k as 'full'), 'full');
  $('#spin').addEventListener('click', e => { ctl.autoRotate = !ctl.autoRotate; (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(ctl.autoRotate)); });
  const ck = new THREE.Clock(); const tick = (dt: number) => { hairTick(dt); c.update(dt); grid.position.z = (grid.position.z - c.speed * dt) % .5; if (want) { const k = 1 - Math.exp(-dt * 5); cam.position.lerp(want.p, k); ctl.target.lerp(want.t, k); if (cam.position.distanceTo(want.p) < .01) want = null; } ctl.update(); r.render(scene, cam); };
  Object.assign(window, { __v: { c, cam, ctl, tick, shot, scene } }); r.setAnimationLoop(() => tick(Math.min(.05, ck.getDelta())));
})().catch(e => { $('#load').textContent = 'โหลดตัวละครไม่สำเร็จ: ' + e.message; });
