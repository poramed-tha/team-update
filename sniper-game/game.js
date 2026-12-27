/* กติกา กระสุน คะแนน และหน้าจอ */
{
const $ = i => document.getElementById(i);
const fail = t => { $('b1').textContent = 'เปิดเกมไม่ได้'; $('best').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nd-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nd-' + k, JSON.stringify(v)); } catch {} } };

/* ---------- ภารกิจ ----------
   spots: k ตำแหน่ง (win/roof/street) b พฤติกรรม h ตัวประกัน (1 คุกเข่า, 2 ยืนบัง) */
const MIS = [
  { name: 'เช้าวันเงินเดือนออก', d: 90, wind: 0, time: 75, seed: 11, floors: 6, wall: 0xd9c7a5, sign: ['ธนาคารนครา', '#0f5a55'],
    info: 'คนร้าย 2 คนยึดธนาคาร ตัวประกันคุกเข่าอยู่ข้างคนร้าย ระยะใกล้และไม่มีลม เหมาะกับการตั้งจังหวะหายใจ',
    env: { top: 0x3f7fb8, hor: 0xe9dcc4, sun: 0xffe2b8, si: 3.4, dir: [.55, .5, .7], amb: .5, cl: .45, fog: .0016, night: 0, room: 14, exp: .95 },
    spots: [{ k: 'win', f: 3, c: 2, b: 'guard' }, { k: 'win', f: 4, c: 5, b: 'hold', h: 1 }] },
  { name: 'โรงแรมริมน้ำ', d: 130, wind: 2.5, time: 75, seed: 24, floors: 7, wall: 0xe8e2d6, sign: ['โรงแรมริมน้ำ', '#9b2f1e'],
    info: 'คนร้ายคนหนึ่งใช้ตัวประกันยืนบัง ต้องรอจังหวะที่โผล่ออกมาด้านข้าง อีกคนเดินตรวจไม่หยุด',
    env: { top: 0x2570b5, hor: 0xcfe2e6, sun: 0xfff4de, si: 3.8, dir: [-.5, .85, .6], amb: .55, cl: .55, fog: .0013, night: 0, room: 12, exp: .85 },
    spots: [{ k: 'win', f: 2, c: 5, b: 'patrol' }, { k: 'win', f: 4, c: 1, b: 'hold', h: 2 }, { k: 'roof', x: 6, b: 'hold', h: 1 }] },
  { name: 'ดาดฟ้าตะวันตกดิน', d: 180, wind: -4, time: 80, seed: 37, floors: 6, wall: 0xd8c3ae, sign: ['ศูนย์การค้าอรุณ', '#1d5670'],
    info: 'คนร้ายกระจายสามระดับ บนดาดฟ้า ในอาคาร และหลังรถบนถนน ลมพัดไปทางซ้าย',
    env: { top: 0x35568a, hor: 0xffa072, sun: 0xffbd86, si: 3.4, dir: [.75, .3, .55], amb: .6, cl: .62, fog: .0014, night: .35, room: 22, exp: .95 },
    spots: [{ k: 'roof', x: -3, b: 'hold', h: 2 }, { k: 'win', f: 3, c: 6, b: 'duck', h: 0 }, { k: 'street', x: 1, z: 13, b: 'duck' }, { k: 'win', f: 2, c: 1, b: 'hold', h: 1 }] },
  { name: 'ฝนกลางเมือง', d: 230, wind: 5.5, time: 85, seed: 52, floors: 7, wall: 0x9fa8a4, sign: ['อาคารสถานีขนส่ง', '#3b4a52'],
    info: 'ฝนตก ทัศนวิสัยต่ำ ลมแรงไปทางขวา ตัวประกัน 3 คนอยู่คนละห้อง',
    env: { top: 0x4d646e, hor: 0x9fb0b2, sun: 0xdfe9ea, si: 1.1, dir: [.3, .9, .6], amb: .9, cl: .95, fog: .0028, night: .7, wet: 1, rain: 1, room: 34, exp: .95 },
    spots: [{ k: 'win', f: 5, c: 1, b: 'hold', h: 2 }, { k: 'win', f: 3, c: 4, b: 'hold', h: 1 }, { k: 'win', f: 2, c: 6, b: 'patrol' }, { k: 'win', f: 4, c: 6, b: 'hold', h: 2 }] },
  { name: 'รอบชิง คืนเดือนมืด', d: 300, wind: -6.5, time: 95, seed: 68, floors: 7, wall: 0xb5a690, sign: ['ตลาดหลักทรัพย์นครา', '#7a1a12'],
    info: 'ระยะไกลที่สุดของการแข่ง ลมแรงไปทางซ้าย คนร้าย 5 คน ตัวประกัน 3 คน',
    env: { top: 0x0b1a2b, hor: 0x35506a, sun: 0xaecbff, si: 1, dir: [-.5, .6, .6], amb: .7, cl: .5, fog: .001, night: 1, wet: .5, room: 40, exp: 1.15 },
    spots: [{ k: 'win', f: 5, c: 3, b: 'hold', h: 2 }, { k: 'win', f: 3, c: 1, b: 'hold', h: 1 }, { k: 'win', f: 4, c: 6, b: 'hold', h: 2 }, { k: 'win', f: 2, c: 4, b: 'duck' }, { k: 'roof', x: -4, b: 'patrol' }] }
];
const RIV = [['เหยี่ยวดำ', .74], ['พยัคฆ์เหนือ', .62], ['อสรพิษ', .5]];
const V0 = 780, GR = 9.81, KW = .9, drop = d => .5 * GR * (d / V0) ** 2, ZERO = drop(100) / 100;
const hold = (d, w) => [(drop(d) / d - ZERO) * 1000, .5 * KW * w * (d / V0) ** 2 / d * 1000];

/* ---------- เสียงสังเคราะห์ ---------- */
let AC, master, noise;
const audio = () => { if (AC) { AC.resume?.(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); noise = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = .05; s.connect(f).connect(g).connect(master); s.start(); vol(); } catch { AC = null; } };
const vol = () => { if (master) master.gain.value = $('sV').checked ? .7 : 0; };
const nz = (v, fr, dur, at = 0, type = 'lowpass') => { if (!AC) return; const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(fr, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, fr * .15), t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur); };
const tone = (v, a, b, dur, at = 0, type = 'sine') => { if (!AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur); };
const S = {
  shot() { nz(1, 9000, .22); tone(.9, 140, 34, .3); for (let i = 1; i < 5; i++) nz(.3 / i, 1600 / i, .5, .16 * i); },
  bolt() { for (const [t, f] of [[.35, 2600], [.5, 1900], [.75, 2300], [.9, 3000]]) nz(.22, f, .05, t, 'bandpass'); },
  hit() { tone(.35, 1400, 900, .12); nz(.4, 500, .15); }, miss() { nz(.35, 3000, .12, 0, 'bandpass'); },
  bad() { tone(.4, 300, 90, .6, 0, 'sawtooth'); }, win() { [523, 659, 784].forEach((f, i) => tone(.22, f, f, .35, i * .12, 'triangle')); },
  beat() { tone(.35, 62, 40, .11); tone(.25, 56, 36, .11, .17); }, dry() { nz(.2, 3000, .04, 0, 'bandpass'); }
};

/* ---------- สถานะ ---------- */
let gl, scene, cam, gun, slugM, world, ms, state = 'menu', runs = [], cup = null, tScale = 1;
let yaw = 0, pitch = 0, scoped = false, mag = 8, holdB = false, breath = 1, winded = 0, swT = 0, sway = 0, rec = 0, recV = 0, ammo = 5, busy = 0, reloading = false, bul = null, cine = null, tLeft = 0, alarm = false, R = null, wind = 0, clock = 0, endT = 0, locked = false, lockOK = true, mx = -1, my = -1;
const keys = {}, puffs = []; const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fmt = n => Math.round(n).toLocaleString('th-TH'), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mil = v => (Math.abs(v) < .05 ? '0.0' : Math.abs(v).toFixed(1)) + ' mil';

/* ---------- ความละเอียดภาพ ---------- */
let auto = 1, fN = 0, fT = 0, fps = 0;
const AREA = { '4k': 3840 * 2160, '2k': 2560 * 1440, hd: 1920 * 1080, lo: 960 * 540 };
function size() {
  const w = innerWidth, h = innerHeight, q = $('sQ').value; let p = q === 'auto' ? Math.min(Math.min(devicePixelRatio, 2) * auto, Math.sqrt(AREA['4k'] / (w * h))) : Math.sqrt(AREA[q] / (w * h));
  p = Math.min(p, gl.capabilities.maxTextureSize / Math.max(w, h)); gl.setPixelRatio(p); gl.setSize(w, h, false); cam.aspect = w / h; lens(); 
  const c = gl.domElement; $('px').textContent = `กำลังเรนเดอร์จริง ${c.width} × ${c.height} พิกเซล`;
}
function lens() {
  const w = innerWidth, h = innerHeight, k = h / Math.min(w, h);
  cam.fov = scoped ? 2 * Math.atan(Math.tan(25 * Math.PI / 180) / mag * k) * 180 / Math.PI : Math.min(50 * Math.sqrt(k), 78);
  cam.near = scoped ? 5 : .2; cam.updateProjectionMatrix(); drawScope();
}
const ppm = () => innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)) * .001; // พิกเซลต่อ 1 mil

/* ---------- เส้นเล็ง (วาดเป็นเวกเตอร์ตามสเกล mil จริง) ---------- */
function drawScope() {
  const c = $('scope'), on = scoped && !cine && state === 'play'; c.hidden = !on; $('dot').hidden = !(on && $('sA').checked); if (!on) return;
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio * 1.5, 3), g = c.getContext('2d'); c.width = w * d; c.height = h * d; g.scale(d, d);
  const r = Math.min(w, h) * .47, x = w / 2, y = h / 2, m = ppm();
  g.fillStyle = '#060807'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
  let a = g.createRadialGradient(x, y, r * .8, x, y, r); a.addColorStop(0, '#0000'); a.addColorStop(.8, '#0005'); a.addColorStop(1, '#000e'); g.fillStyle = a; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#33403d'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.stroke();
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  const line = (x1, y1, x2, y2, t) => { for (const [s, e] of [['#fff6', t + 1.6], ['#050505', t]]) { g.strokeStyle = s; g.lineWidth = e; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); } };
  const gap = Math.max(5, m * .12);
  for (const s of [-1, 1]) { line(x + s * gap, y, x + s * r, y, 1.1); line(x, y + s * gap, x, y + s * r, 1.1); line(x + s * r * .72, y, x + s * r, y, 5); }
  line(x, y + r * .8, x, y + r, 5);
  const st = m * .5 > 13 ? .5 : m > 13 ? 1 : 5, lb = m > 30 ? 1 : m > 13 ? 2 : 5; g.font = '600 13px "Chakra Petch",sans-serif'; g.textBaseline = 'middle';
  for (let i = st; i * m < r * .7; i += st) { const L = i % 1 ? 4 : 8; for (const s of [-1, 1]) { line(x + s * i * m, y - L, x + s * i * m, y + L, 1.1); line(x - L, y + s * i * m, x + L, y + s * i * m, 1.1); }
    if (i % lb === 0) { g.lineWidth = 3; g.strokeStyle = '#fffa'; g.fillStyle = '#050505'; g.strokeText(i, x + 13, y + i * m); g.fillText(i, x + 13, y + i * m); } }
  g.fillStyle = '#ff2a12'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); g.restore();
}

/* ---------- วิถีกระสุน ---------- */
const wp = T && V(), rel = T && V();
function boxHit(o, d, L) { // ระยะถึงสิ่งกีดขวางแรกตามแนวรังสี
  let best = L; for (const b of world.cols) { let a = 0, z = best, ok = true; for (let i = 0; i < 3; i++) { const oi = i ? i > 1 ? o.z : o.y : o.x, di = i ? i > 1 ? d.z : d.y : d.x; if (Math.abs(di) < 1e-9) { if (oi < b[i] || oi > b[i + 3]) { ok = false; break; } continue; } let p = (b[i] - oi) / di, q = (b[i + 3] - oi) / di; if (p > q) [p, q] = [q, p]; if (p > a) a = p; if (q < z) z = q; if (a > z) { ok = false; break; } } if (ok && a < best) best = a; } return best;
}
function trace(o, d, L) {
  const wall = boxHit(o, d, L); let t = wall, hit = wall < L ? { t, wall: true } : null;
  for (const c of world.chars) { if (c.down) continue; for (const s of c.hits) { wp.set(s[0], s[1], s[2]).applyMatrix4(c.body.matrixWorld); rel.copy(wp).sub(o); const b = rel.dot(d), q = rel.lengthSq() - b * b; if (q > s[3] ** 2) continue; const k = b - Math.sqrt(s[3] ** 2 - q); if (k < 0 || k > L || k > t + .0001) continue;
    t = k; const hc = wp.clone().set(0, 1.64, 0).applyMatrix4(c.body.matrixWorld), hb = rel.copy(hc).sub(o).dot(d), pt = o.clone().addScaledVector(d, hb), head = !!s[4]; hit = { t, c, head, off: [(pt.x - hc.x) * 100, (pt.y - hc.y) * 100], dist: pt.distanceTo(hc) }; } }
  return hit;
}
function advance(b, dt, first) { // เดินกระสุน คืนค่าเมื่อชน
  const n = Math.max(1, Math.ceil(dt * 200)), h = dt / n, d = V();
  for (let i = 0; i < n; i++) {
    b.v.y -= GR * h; b.v.x += KW * b.w * h; const L = b.v.length() * h; d.copy(b.v).normalize(); const hit = trace(b.p, d, L);
    if (first) for (const c of world.chars) if (c.taker && !c.down) { wp.set(0, 1.64, 0).applyMatrix4(c.body.matrixWorld); rel.copy(wp).sub(b.p); const k = rel.dot(d); if (k >= 0 && k <= L) { const q = b.p.clone().addScaledVector(d, k), e = q.distanceTo(wp); if (!b.near || e < b.near.e) b.near = { e, off: [(q.x - wp.x) * 100, (q.y - wp.y) * 100] }; } }
    b.p.addScaledVector(d, hit ? hit.t : L); b.t += h; if (hit) return hit; if (b.p.y < -2 || b.t > 1.4) return { out: true };
  } return null;
}
function fire() {
  if (state !== 'play' || cine || bul || endT) return;
  if (!scoped) return setScope(true);
  if (busy > 0) return; if (!ammo) { S.dry(); return reload(); }
  S.shot(); S.bolt(); ammo--; busy = 1.25; R.shots++; if (!calm) { $('flash').style.opacity = .35; }
  const dir = V(0, 0, -1).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion); dir.addScaledVector(up, ZERO).normalize();
  const mk = () => ({ p: cam.position.clone().addScaledVector(dir, 1.5), v: dir.clone().multiplyScalar(V0), t: 0, w: wind });
  bul = mk(); recV = .03; const live = world.chars.filter(c => c.taker && !c.down).length;
  if ($('sC').checked && live === 1) { const g = mk(); let h = null; while (!h) h = advance(g, .01); if (h.head && h.c.taker) { cine = { t: 0, tail: 0 }; tScale = .1; slugM.visible = true; gun.visible = false; $('hud').hidden = true; $('marks').innerHTML = ''; cam.near = .1; cam.fov = 46; cam.updateProjectionMatrix(); drawScope(); } }
  if (!ammo) setTimeout(reload, 700);
}
function reload() { if (reloading || ammo === 5 || state !== 'play') return; reloading = true; busy = 2.3; nz(.25, 1800, .07, .3, 'bandpass'); nz(.3, 2400, .07, 1.4, 'bandpass'); }
function puff(p, c, n = 10, s = .1) { for (let i = 0; i < n; i++) { const m = new T.Mesh(PUFF, new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .8, roughness: 1 })); m.position.copy(p); m.scale.setScalar(s * (.4 + Math.random())); scene.add(m); puffs.push({ m, v: V((Math.random() - .5) * 2, Math.random() * 1.8, Math.random() * 2), l: 1 }); } }
let PUFF;
const shoutAt = { t: 0 }; const shout = (t, c = '') => { const e = $('call'); e.textContent = t; e.style.color = c; e.style.opacity = 1; shoutAt.t = 1.9; };
function impact(h, b) {
  if (h.c) {
    const c = h.c; c.down = true; puff(b.p, c.taker ? 0xcabfae : 0xf4f0e6, 8, .04); R.log.push({ off: h.off, k: c.taker ? h.head ? 'h' : 'b' : 'x' });
    if (c.taker) {
      S.hit(); let p; if (h.head) { const ring = Math.max(6, 10.9 - 4.9 * h.dist / .13); p = ring * 10; R.rings.push(ring); shout(`เข้าหัว ${ring.toFixed(1)}  คลาด ${(h.dist * 100).toFixed(1)} ซม.`); } else { p = 40; shout('เข้าลำตัว +40'); }
      R.aim += p; R.hits++; R.takers++; if (c.hostage && !c.hostage.down) { R.saved++; feed('ตัวประกันปลอดภัย'); }
    } else { S.bad(); R.lost++; R.pen += 200; shout('โดนตัวประกัน −200', '#ff8a75'); }
  } else { S.miss(); R.miss++; R.pen += 15; if (!h.out) puff(b.p, 0xb9ad99, 12, .09); if (b.near && b.near.e < 4) { R.log.push({ off: b.near.off, k: 'm' }); const [x, y] = b.near.off; shout(`พลาด ${Math.abs(x) > 5 ? (x > 0 ? 'ขวา ' : 'ซ้าย ') + Math.abs(x).toFixed(0) + ' ซม. ' : ''}${Math.abs(y) > 5 ? (y > 0 ? 'สูง ' : 'ต่ำ ') + Math.abs(y).toFixed(0) + ' ซม.' : ''}`); } else shout('พลาดเป้า'); }
  if (!alarm && world.chars.some(c => c.taker && !c.down)) { alarm = true; const cap = 24 + 6 * world.chars.filter(c => c.taker && !c.down).length; if (tLeft > cap) tLeft = cap; feed('คนร้ายรู้ตัวแล้ว เวลาเหลือน้อยลง'); }
  if (!world.chars.some(c => c.taker && !c.down)) { endT = 1.6; R.clear = true; R.left = tLeft; S.win(); }
}
const feed = t => { const l = document.createElement('li'); l.textContent = t; $('feed').append(l); while ($('feed').children.length > 5) $('feed').firstChild.remove(); setTimeout(() => l.remove(), 6000); };

/* ---------- พฤติกรรมคนร้าย ---------- */
function think(c, dt) {
  if (c.down) { c.fall = Math.min(1, c.fall + dt * 2.6); World.pose(c); c.root.updateMatrixWorld(true); return; }
  if (!c.taker) { if (c.captor.down) { c.body.position.y += ((-c.crouch - .0) - c.body.position.y) * .1; } else c.body.rotation.z = Math.sin(clock * 1.3 + c.home.x) * .025; c.root.updateMatrixWorld(true); return; }
  const f = alarm ? 1.45 : 1, s = c.spot; c.ph += dt * f; let x = c.ox, walk = 0;
  if (s.b === 'hold') { const seq = s.h === 2 ? [-.44, 0, .46, 0, -.4, .44] : [-.12, .1, -.05, .16], w = seq[Math.floor(c.ph / 1.9) % seq.length]; x += (w - x) * Math.min(1, dt * 4.5); c.root.rotation.y = -x * .4; }
  else if (s.b === 'patrol') { const P = 7, k = (c.ph % P) / P, tri = k < .42 ? k / .42 : k < .5 ? 1 : k < .92 ? 1 - (k - .5) / .42 : 0; const nx = -1.35 + 2.7 * tri; walk = Math.abs(nx - x) / Math.max(dt, .001); const ry = k < .42 ? 1.2 : k < .5 ? 0 : k < .92 ? -1.2 : 0; c.root.rotation.y += (ry - c.root.rotation.y) * Math.min(1, dt * 7); x = nx; }
  else if (s.b === 'duck') { const up = (c.ph % 4.4) < 2.5; c.crouch += ((up ? .05 : .72) - c.crouch) * Math.min(1, dt * 7); x = Math.sin(c.ph * .5) * .5; }
  else c.root.rotation.y = Math.sin(c.ph * .5) * .5;
  c.ox = x; c.root.position.x = c.home.x + x; World.pose(c); c.legs.forEach((l, i) => l.rotation.x = walk > .1 ? Math.sin(c.ph * 7 + i * Math.PI) * .45 : 0); c.root.updateMatrixWorld(true);
}

/* ---------- วงรอบเฟรม ---------- */
function setScope(v) { if (state !== 'play' || cine) return; scoped = v; gun.visible = !v; $('marks').innerHTML = ''; nz(.08, 1500, .06, 0, 'bandpass'); lens(); }
const zoom = k => { mag = Math.min(32, Math.max(4, mag * k)); if (scoped) lens(); };
function turn(dx, dy) { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight * +$('sS').value * (scoped ? .8 : 1.2); yaw = Math.max(-.5, Math.min(.5, yaw - dx * k)); pitch = Math.max(-.5, Math.min(.3, pitch - dy * k)); }
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = Math.min((t - last) / 1000, .25) || .016; last = t; const dt = Math.min(raw, .05);
  fN++; fT += raw; if (fT > 1.5) { fps = fN / fT; fN = fT = 0; if ($('sQ').value === 'auto' && !document.hidden) { const o = auto; if (fps < 38) auto = Math.max(.45, auto * .8); else if (fps > 57 && auto < 1) auto = Math.min(1, auto * 1.1); if (o !== auto) size(); } $('res').textContent = `${gl.domElement.width} × ${gl.domElement.height}  ${fps.toFixed(0)} fps`; }
  if (state === 'pause' || document.hidden) return;
  tick(dt); gl.render(scene, cam);
}
function tick(dt) {
  const g = dt * tScale; clock += g; const play = state === 'play';
  wind = ms.wind * (1 + .16 * Math.sin(clock * .37) + .07 * Math.sin(clock * 1.1));
  world.sock.rotation.set(0, wind < 0 ? Math.PI : 0, -(1.35 - Math.min(1.25, Math.abs(wind) * .24)) + Math.sin(clock * 5) * .04);
  if (world.rain) world.rain.position.y = -(clock * 26 % 45);
  const bl = Math.sin(clock * 9) > 0; World.M.red.emissiveIntensity = bl ? 5 : .6; World.M.blue.emissiveIntensity = bl ? .6 : 7;
  for (const c of world.chars) think(c, g);
  for (let i = puffs.length; i--;) { const p = puffs[i]; p.l -= g * 1.5; p.v.y -= g * 3; p.v.x += wind * g * .3; p.m.position.addScaledVector(p.v, g); p.m.scale.multiplyScalar(1 + g * 1.5); p.m.material.opacity = p.l * .7; if (p.l <= 0) { scene.remove(p.m); p.m.material.dispose(); puffs.splice(i, 1); } }
  $('flash').style.opacity = Math.max(0, $('flash').style.opacity - dt * 5); if (shoutAt.t > 0 && (shoutAt.t -= dt) <= 0) $('call').style.opacity = 0;
  if (!play) { const a = calm ? 0 : Math.sin(clock * .12); cam.position.set(a * 2.5, EYE + .3, 0); cam.rotation.set(-.055, a * .06, 0, 'YXZ'); return; }

  if (!cine) {
    let ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (!locked && mx >= 0) { const ex = mx / innerWidth, ey = my / innerHeight; ax += ex < .05 ? -1 : ex > .95 ? 1 : 0; ay += ey < .05 ? -1 : ey > .95 ? 1 : 0; }
    if (ax || ay) turn(ax * 330 * dt, ay * 330 * dt);
    const h = holdB && winded <= 0 && scoped; breath = Math.max(0, Math.min(1, breath + (h ? -dt / 4.5 : dt / 5))); if (h && breath === 0) winded = 2.5; winded -= dt;
    const amp = !scoped ? .3 : h ? .07 : winded > 0 ? 1.7 : alarm ? 1.15 : .85; sway += (amp - sway) * Math.min(1, dt * 5); swT += dt * (alarm ? 1.25 : 1);
    if (scoped && h && Math.floor(swT * 1.1) !== Math.floor((swT - dt) * 1.1)) S.beat();
    recV -= rec * 60 * dt; recV *= Math.exp(-dt * 11); rec += recV * dt * 14;
    const sx = (Math.sin(swT * .9) + .5 * Math.sin(swT * 2.3 + 1) + .2 * Math.sin(swT * 5.1)) * sway * .001, sy = (Math.sin(swT * 1.25 + 2) + .45 * Math.sin(swT * 2.9) + .2 * Math.sin(swT * 6)) * sway * .001;
    cam.position.set(0, EYE, 0); cam.rotation.set(pitch + sy + rec, yaw + sx, 0, 'YXZ'); cam.updateMatrixWorld();
    gun.position.set(.2 + Math.sin(swT) * .002, -.24 + Math.cos(swT * 1.3) * .003, -.62);
  }
  if (busy > 0 && (busy -= dt) <= 0 && reloading) { reloading = false; ammo = 5; }
  if (bul) {
    const h = advance(bul, g, true);
    if (cine) { cine.t += dt; const d = bul.v.clone().normalize(); slugM.position.copy(bul.p); slugM.lookAt(bul.p.clone().sub(d)); slugM.rotateZ(clock * 90);
      const a = .5 + cine.t * .35, k = 1.15; cam.position.copy(bul.p).addScaledVector(d, -k * Math.cos(a) * 1.1).add(V(Math.sin(a) * k * .75, .22, 0)); cam.lookAt(bul.p.clone().addScaledVector(d, .7)); }
    if (h) { const b = bul; bul = null; impact(h, b); if (cine) { slugM.visible = false; tScale = .3; cine.tail = 1.7; cine.at = b.p.clone(); } }
  } else if (cine) { cine.tail -= dt; const p = cine.at; cam.position.lerp(V(p.x + 1.7, p.y + .45, p.z + 3.6), Math.min(1, dt * 3)); cam.lookAt(p.x, p.y - .35, p.z); if (cine.tail <= 0) { cine = null; tScale = 1; finish(); return; } }
  if (!cine) { if (endT > 0) { if ((endT -= dt) <= 0) return finish(); } else if (!bul && (tLeft -= dt) <= 0) { tLeft = 0; R.left = 0; S.bad(); shout('หมดเวลา', '#ff8a75'); endT = 1.6; } }
  if (!cine) hud();
}
let hc = 0;
function hud() {
  while (R.ev.length && R.ev[0][0] < ms.time - tLeft && !alarm || R.ev.length && alarm && Math.random() < .004) feed(R.ev.shift()[1]);
  const m = Math.floor(tLeft / 60), s = Math.ceil(tLeft % 60); $('hTime').textContent = `${s === 60 ? m + 1 : m}:${String(s % 60).padStart(2, '0')}`; $('hTime').className = tLeft < 15 ? 'hot' : '';
  const tk = world.chars.filter(c => c.taker), hs = world.chars.filter(c => !c.taker);
  $('hTak').textContent = `คนร้ายเหลือ ${tk.filter(c => !c.down).length}/${tk.length}`; $('hHos').textContent = `ตัวประกันปลอดภัย ${R.saved}/${hs.length}`;
  $('hScore').textContent = fmt(total(R)); $('hAmmo').textContent = reloading ? 'กำลังบรรจุ' : `${ammo} / 5`; $('hZoom').textContent = scoped ? `ซูม ${mag.toFixed(0)}×` : 'คลิกเพื่อเข้าสโคป';
  $('breath').firstChild.style.width = breath * 100 + '%'; $('breath').firstChild.style.background = winded > 0 ? 'var(--red)' : '';
  if (hc++ % 4 === 0) { const d = V(0, 0, -1).applyQuaternion(cam.quaternion); let L = boxHit(cam.position, d, 900); R.rng = L < 900 ? L : 0; }
  const D = R.rng || ms.d, [el, wi] = hold(D, wind); $('hRng').textContent = R.rng ? Math.round(R.rng) + ' ม.' : '–'; $('hEl').textContent = (el > .05 ? '▲ ' : el < -.05 ? '▼ ' : '') + mil(el); $('hWi').textContent = Math.abs(wi) < .05 ? '0.0 mil' : (wi > 0 ? '◀ ' : '▶ ') + mil(wi);
  $('hWind').textContent = Math.abs(wind).toFixed(1) + ' ม./วิ'; $('hArr').style.transform = wind < 0 ? 'scaleX(-1)' : ''; $('hArr').style.opacity = ms.wind ? 1 : 0;
  if (scoped) { const k = ppm(); $('dot').style.transform = `translate(${wi * k}px,${el * k}px)`; }
  else { if ($('marks').children.length !== world.spots.length) $('marks').innerHTML = world.spots.map(() => '<i></i>').join(''); world.spots.forEach((p, i) => { const v = p.pos.clone().project(cam), e = $('marks').children[i]; e.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`; e.className = p.t.down ? 'done' : ''; e.style.opacity = v.z < 1 ? 1 : 0; }); }
}

/* ---------- คะแนนและการแข่ง ---------- */
const bonus = r => r.clear ? r.left * 2 : 0, total = r => Math.max(0, (r.aim + r.saved * 100 + bonus(r)) * r.mul - r.pen);
function load(i) { for (const p of puffs.splice(0)) scene.remove(p.m); world?.dispose(); ms = MIS[i]; world = World.build(scene, gl, ms); gl.toneMappingExposure = ms.env.exp; }
const gauss = r => (r() + r() + r() + r() - 2) * .9;
function newCup(n) {
  audio(); cup = { i: 0, p: 0, seed: Date.now() % 1e9, ent: [...Array.from({ length: n }, (_, k) => ({ n: n > 1 ? 'ผู้เล่น ' + (k + 1) : 'คุณ', me: 1, pts: [], runs: [] })), ...RIV.map(([a, s]) => ({ n: a, s, pts: [], runs: [] }))] }; brief();
}
function panel(h) { $('menu').hidden = true; $('panel').hidden = false; $('panel').innerHTML = `<div class="card">${h}</div>`; $('hud').hidden = $('touch').hidden = true; $('marks').innerHTML = ''; $('ui').hidden = false; $('ui').scrollTop = 0; $('panel').querySelector('button')?.focus({ preventScroll: true }); }
function toMenu() { state = 'menu'; cup = null; $('panel').hidden = true; $('menu').hidden = false; $('ui').hidden = false; $('hud').hidden = $('touch').hidden = true; load(2); reset(); best(); }
function reset() { scoped = false; cine = null; bul = null; tScale = 1; endT = 0; gun.visible = true; slugM.visible = false; lens(); }
const best = () => { const b = store.get('best', 0); $('best').textContent = b ? `สถิติสูงสุดของคุณ ${fmt(b)} คะแนน` : ''; };
function brief() {
  state = 'brief'; load(cup.i); reset(); const [el, wi] = hold(ms.d, ms.wind), who = cup.ent[cup.p], tk = ms.spots.length, hs = ms.spots.filter(s => s.h).length, two = cup.ent[1].me;
  panel(`<div><h2>ภารกิจ ${cup.i + 1} จาก 5: ${ms.name}</h2>${two ? `<p>ตาของ ${who.n}</p>` : ''}</div><p>${ms.info}</p>
  <dl class="facts"><div><dt>ระยะ</dt><dd>${ms.d} ม.</dd></div><div><dt>ลม</dt><dd>${ms.wind ? Math.abs(ms.wind) + ' ม./วิ ' + (ms.wind > 0 ? 'ไปขวา' : 'ไปซ้าย') : 'สงบ'}</dd></div><div><dt>คนร้าย / ตัวประกัน</dt><dd>${tk} / ${hs}</dd></div><div><dt>เวลา</dt><dd>${ms.time} วิ</dd></div></dl>
  <p>คนร้ายสวมหมวกไหมพรมแดง ตัวประกันยกมือไว้บนศีรษะ ${$('sA').checked ? 'จุดแดงในสโคปคือจุดที่กระสุนจะตก ให้วางจุดนั้นบนหัวเป้าหมาย' : `สโคปตั้งศูนย์ไว้ที่ 100 ม. ภารกิจนี้ต้องยกเผื่อราว ${mil(el)}${ms.wind ? ` และเล็งสวนลมไปทาง${wi > 0 ? 'ซ้าย' : 'ขวา'} ${mil(wi)}` : ''}`}</p>
  <div class="row"><button class="go" id="pGo" type="button">เข้าประจำจุด</button><button id="pX" type="button">เลิกแข่ง</button></div>`);
  $('pGo').onclick = begin; $('pX').onclick = toMenu;
}
function begin() {
  audio(); lock(); state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; $('feed').innerHTML = ''; $('call').style.opacity = 0; shoutAt.t = 0;
  yaw = 0; pitch = -.06; mag = Math.min(28, ms.d / 8); ammo = 5; busy = 0; reloading = false; breath = 1; winded = 0; rec = recV = 0; alarm = false; holdB = false; tLeft = ms.time; clock = cup.i * 3;
  R = { shots: 0, hits: 0, takers: 0, saved: 0, lost: 0, miss: 0, aim: 0, pen: 0, left: 0, clear: false, mul: $('sA').checked ? 1 : 1.2, log: [], rings: [], ev: [] };
  const r = rng(cup.seed + cup.i * 97); for (const e of cup.ent) if (!e.me && e.pts.length <= cup.i) { const H = ms.spots.filter(s => s.h).length, mx = ms.spots.length * 105 + H * 100 + ms.time * 1.1; e.pts[cup.i] = Math.round(mx * Math.max(.2, Math.min(.97, e.s + gauss(r) * .22 - cup.i * .015))); }
  for (const e of cup.ent) if (!e.me) for (const k of [1, 2]) R.ev.push([5 + r() * ms.time * .5, k === 1 ? `${e.n} เข้าเป้า ${(7 + e.s * 3 + r()).toFixed(1).slice(0, 4)}` : `${e.n} จบภารกิจ ${fmt(e.pts[cup.i])} คะแนน`]); R.ev.sort((a, b) => a[0] - b[0]);
  const seen = {}; for (const e of R.ev) { const n = cup.ent.find(x => e[1].startsWith(x.n)); if (e[1].includes('จบ')) seen[n.n] = 1; else if (seen[n.n]) e[1] = ''; } R.ev = R.ev.filter(e => e[1]);
  $('hMis').textContent = ms.name; $('hWho').textContent = cup.ent[cup.p].n; reset(); $('ui').blur?.(); document.activeElement?.blur();
}
const RK = { h: '#ff4a2e', b: '#e9b44a', m: '#c3c8c2', x: '#8fe0c4' };
const plot = l => `<svg viewBox="-60 -60 120 140" role="img" aria-label="ตำแหน่งกระสุนเทียบกับศีรษะเป้าหมาย"><rect x="-60" y="-60" width="120" height="140" fill="#26322f"/><path d="M-55 80C-55 38-20 30-8 24V8H8V24C20 30 55 38 55 80Z" fill="#45544f"/><ellipse rx="13" ry="17" fill="#5d6e68"/>${[4, 8, 13].map(r => `<circle r="${r}" fill="none" stroke="#f4f0e6" stroke-width=".5" opacity=".7"/>`).join('')}${l.map(s => `<circle cx="${Math.max(-57, Math.min(57, s.off[0])).toFixed(1)}" cy="${Math.max(-57, Math.min(77, -s.off[1])).toFixed(1)}" r="2.4" fill="${RK[s.k]}" stroke="#111" stroke-width=".6"/>`).join('')}</svg>`;
const sum = a => a.reduce((x, y) => x + (y || 0), 0);
const board = (f) => { const l = cup.ent.map(e => ({ n: e.n, me: e.me, v: f(e) })).sort((a, b) => b.v - a.v), mx = Math.max(1, l[0].v); return [l, `<ol class="rank">${l.map((e, i) => `<li class="${e.me ? 'me' : ''}"><span>${i + 1}</span><span>${e.n}</span><i style="width:${e.v / mx * 100}%"></i><b>${fmt(e.v)}</b></li>`).join('')}</ol>`]; };
const stat = runs => { const l = runs.flatMap(r => r.log), h = l.filter(x => x.k === 'h'), sh = sum(runs.map(r => r.shots)); return { acc: sh ? sum(runs.map(r => r.hits)) / sh * 100 : 0, head: h.length, err: h.length ? sum(h.map(x => Math.hypot(...x.off))) / h.length : null, l }; };
function finish() {
  state = 'result'; document.exitPointerLock?.(); const e = cup.ent[cup.p], pts = Math.round(total(R)); e.pts[cup.i] = pts; e.runs[cup.i] = R; delete R.ev; reset();
  const st = stat([R]), hs = ms.spots.filter(s => s.h).length, two = cup.ent[1].me, more = two && cup.p === 0; const [, bd] = board(x => sum(x.pts)); const last = cup.i === 4 && !more;
  panel(`<h2>${R.clear ? R.saved === hs ? 'ช่วยตัวประกันได้ครบ' : 'คนร้ายหมดแล้ว แต่ช่วยได้ไม่ครบ' : 'หมดเวลา ช่วยไม่ทัน'}</h2>
  <div class="two">${plot(R.log)}<table><tr><td>ความแม่น ${R.hits} จาก ${R.shots} นัด${st.err != null ? ` คลาดเฉลี่ย ${st.err.toFixed(1)} ซม.` : ''}</td><td>${fmt(R.aim)}</td></tr><tr><td>ตัวประกันปลอดภัย ${R.saved}/${hs}</td><td>${fmt(R.saved * 100)}</td></tr><tr><td>เวลาเหลือ ${Math.floor(R.left)} วิ</td><td>${fmt(bonus(R))}</td></tr>${R.mul > 1 ? '<tr><td>ปิดผู้ช่วยเล็ง</td><td>×1.2</td></tr>' : ''}<tr><td>หักคะแนน พลาด ${R.miss} โดนตัวประกัน ${R.lost}</td><td>${R.pen ? '−' + fmt(R.pen) : 0}</td></tr><tr class="sum"><td>คะแนนภารกิจ</td><td>${fmt(pts)}</td></tr></table></div>
  ${more ? '' : `<div><p>คะแนนสะสม</p>${bd}</div>`}
  <div class="row"><button class="go" id="pN" type="button">${more ? 'ส่งต่อให้ผู้เล่น 2' : last ? 'ดูผลการแข่ง' : 'ภารกิจต่อไป'}</button><button id="pX" type="button">เลิกแข่ง</button></div>`);
  $('pN').onclick = () => { if (more) cup.p = 1; else { cup.p = 0; cup.i++; } cup.i > 4 ? final() : brief(); }; $('pX').onclick = toMenu;
}
function final() {
  state = 'final'; cup.i = 4; cup.done = 1; const [l, bd] = board(x => sum(x.pts)), me = cup.ent.filter(e => e.me), rk = l.findIndex(e => e.me) + 1, b = Math.max(...me.map(e => sum(e.pts))), nb = b > store.get('best', 0); if (nb) store.set('best', b); S.win();
  panel(`<h2>${me.length > 1 ? `${l.find(e => e.me).n} ชนะการดวล` : rk === 1 ? 'คุณคือแชมป์' : `จบการแข่งที่อันดับ ${rk}`}</h2>${nb ? '<p>สถิติใหม่ของเครื่องนี้</p>' : ''}${bd}
  ${me.map(e => { const s = stat(e.runs); return `<div class="two">${plot(s.l)}<table><tr><td>${e.n} ความแม่น</td><td>${s.acc.toFixed(0)}%</td></tr><tr><td>เข้าหัว</td><td>${s.head}</td></tr><tr><td>คลาดจากกลางหัวเฉลี่ย</td><td>${s.err != null ? s.err.toFixed(1) + ' ซม.' : '–'}</td></tr><tr><td>ช่วยตัวประกัน</td><td>${sum(e.runs.map(r => r.saved))}/${sum(MIS.map(m => m.spots.filter(s => s.h).length))}</td></tr></table></div>`; }).join('')}
  <div class="row"><button class="go" id="pA" type="button">แข่งใหม่</button><button id="pX" type="button">หน้าแรก</button></div>`);
  $('pA').onclick = () => newCup(me.length); $('pX').onclick = toMenu;
}
function pause() { if (state !== 'play' || cine) return; holdB = false; panel(`<h2>พักการแข่ง</h2><p>เวลาหยุดนิ่ง</p><div class="row"><button class="go" id="pR" type="button">เล่นต่อ</button><button id="pX" type="button">เลิกแข่ง</button></div>`); state = 'pause'; $('pR').onclick = () => { state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; document.activeElement?.blur(); lens(); lock(); }; $('pX').onclick = toMenu; }

/* ---------- การควบคุม ---------- */
let touchy = matchMedia('(pointer:coarse)').matches;
function lock() { if (touchy || !lockOK) return; try { const p = $('gl').requestPointerLock?.(); p?.catch?.(() => { lockOK = false; }); } catch { lockOK = false; } }
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === $('gl'); if (was && !locked && state === 'play' && !cine) pause(); });
document.addEventListener('pointerlockerror', () => lockOK = false);
addEventListener('mousemove', e => { if (state === 'play' && !cine && !touchy) { mx = e.clientX; my = e.clientY; turn(e.movementX, e.movementY); } });
document.documentElement.addEventListener('mouseleave', () => mx = -1);
addEventListener('mousedown', e => { if (state !== 'play' || touchy) return; e.preventDefault(); if (!locked && lockOK) lock(); if (e.button === 0) fire(); if (e.button === 2) setScope(!scoped); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('wheel', e => { if (state === 'play') zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: true });
addEventListener('keydown', e => { if (state !== 'play') { if (state === 'pause' && e.code === 'Escape' && !e.repeat) $('pR').click(); return; } keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.key === 'Shift') holdB = true; if (e.code === 'KeyR') reload(); if (e.code === 'Space') fire(); if (e.code === 'KeyF') setScope(!scoped); if (e.code === 'KeyE') zoom(1.25); if (e.code === 'KeyQ') zoom(.8); if (e.code === 'Escape' || e.code === 'KeyP') { document.exitPointerLock?.(); pause(); } });
addEventListener('keyup', e => { keys[e.code] = 0; if (e.key === 'Shift') holdB = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; holdB = false; if (!endT) pause(); });
let tid = null, tx, ty;
$('gl').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { touchy = false; $('touch').hidden = true; return; } touchy = true; if (state === 'play') { $('touch').hidden = false; tid = e.pointerId; tx = e.clientX; ty = e.clientY; } });
addEventListener('pointermove', e => { if (e.pointerId !== tid) return; turn((e.clientX - tx) * 1.3, (e.clientY - ty) * 1.3); tx = e.clientX; ty = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === tid) tid = null; });
const tap = (i, f, u) => { $(i).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); if (u) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(i).addEventListener(n, u); };
tap('tFire', fire); tap('tScope', () => setScope(!scoped)); tap('tZi', () => zoom(1.25)); tap('tZo', () => zoom(.8)); tap('tHold', () => holdB = true, () => holdB = false); tap('tPause', pause);

/* ---------- เริ่มระบบ ---------- */
const OPT = ['sQ', 'sS', 'sA', 'sC', 'sV']; const sv = store.get('set', {}); if (calm) $('sC').checked = false;
for (const i of OPT) { const e = $(i), c = e.type === 'checkbox'; if (i in sv) c ? e.checked = sv[i] : e.value = sv[i]; e.addEventListener('change', () => { store.set('set', Object.fromEntries(OPT.map(k => [k, $(k).type === 'checkbox' ? $(k).checked : $(k).value]))); vol(); if (i === 'sQ' && gl) { auto = 1; size(); } }); }
async function boot(d) {
  if (!T) return fail('โหลดไลบรารีภาพสามมิติไม่สำเร็จ ลองรีเฟรชหน้านี้');
  try { gl = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); } catch { return fail('เบราว์เซอร์นี้เปิด WebGL ไม่ได้ ลองเปิดการเร่งด้วยฮาร์ดแวร์'); }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(50, 1, .2, 3000); scene.add(cam); gun = World.rifle(); gun.rotation.y = .035; gun.position.set(.2, -.24, -.62); cam.add(gun); slugM = World.slug(); scene.add(slugM); PUFF = new T.IcosahedronGeometry(1, 2);
  try { await Promise.race([document.fonts.load('700 40px "Chakra Petch"', 'ธนาคาร'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  load(2); size(); best(); addEventListener('resize', size); $('b1').textContent = 'เริ่มแข่ง'; $('b1').disabled = $('b2').disabled = false; $('b1').onclick = () => newCup(1); $('b2').onclick = () => newCup(2);
  if (d?.cup && !d.cup.done) { cup = d.cup; brief(); }
  requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => { if (!cup) return {}; const c = JSON.parse(JSON.stringify(cup)); if (state === 'result') { if (c.ent[1].me && c.p === 0) c.p = 1; else { c.p = 0; c.i++; } if (c.i > 4) return {}; } return { cup: c }; });
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});

/* จุดต่อสำหรับทดสอบอัตโนมัติ */
window.__game = { get s() { return { state, ms, world, R, cup, cam, wind, tLeft, cine, bul, scoped, mag, ammo }; }, aim(y, p) { yaw = y; pitch = p; }, still() { sway = 0; swT = 0; }, step(n, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); }, draw() { gl.render(scene, cam); }, fire, setScope, zoom, hold };
}
