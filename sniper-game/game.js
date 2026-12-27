/* กติกา กระสุน คะแนน และหน้าจอ */
{
const $ = i => document.getElementById(i);
const fail = t => { $('b0').textContent = 'เปิดเกมไม่ได้'; $('best').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nd-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nd-' + k, JSON.stringify(v)); } catch {} } };

const RIV = [['เหยี่ยวดำ', .74], ['พยัคฆ์เหนือ', .62], ['อสรพิษ', .5]];
let G = GUNS.find(g => g.id === store.get('gun', 'garuda')) || GUNS[0];
const GR = 9.81, drop = d => .5 * GR * (d / G.v0) ** 2, ZERO = () => drop(100) / 100;
const hold = (d, w) => [(drop(d) / d - ZERO()) * 1000, .5 * G.kw * w * (d / G.v0) ** 2 / d * 1000];

/* ---------- เสียงสังเคราะห์ ---------- */
let AC, master, noise;
const audio = () => { if (AC) { AC.resume?.(); return; } try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.connect(AC.destination); noise = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = .05; s.connect(f).connect(g).connect(master); s.start(); vol(); } catch { AC = null; } };
const vol = () => { if (master) master.gain.value = $('sV').checked ? .7 : 0; };
const nz = (v, fr, dur, at = 0, type = 'lowpass') => { if (!AC) return; const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = type; f.frequency.setValueAtTime(fr, t); f.frequency.exponentialRampToValueAtTime(Math.max(60, fr * .15), t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur); };
const tone = (v, a, b, dur, at = 0, type = 'sine') => { if (!AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(master); o.start(t); o.stop(t + dur); };
const S = {
  shot() { if (G.quiet) { nz(.35, 1400, .16); tone(.4, 110, 40, .12); return; } nz(1, 9000, .22); tone(.9, 140, 34, .3); for (let i = 1; i < 5; i++) nz(.3 / i, 1600 / i, .5, .16 * i); },
  bolt() { if (G.bolt < .6) return nz(.15, 2600, .05, .08, 'bandpass'); for (const [t, f] of [[.35, 2600], [.5, 1900], [.75, 2300], [.9, 3000]]) nz(.22, f, .05, t, 'bandpass'); },
  hit() { tone(.35, 1400, 900, .12); nz(.4, 500, .15); }, miss() { nz(.35, 3000, .12, 0, 'bandpass'); },
  bad() { tone(.4, 300, 90, .6, 0, 'sawtooth'); }, win() { [523, 659, 784].forEach((f, i) => tone(.22, f, f, .35, i * .12, 'triangle')); },
  beat() { tone(.35, 62, 40, .11); tone(.25, 56, 36, .11, .17); }, radio() { nz(.12, 2400, .07, 0, 'bandpass'); tone(.05, 1150, 1150, .05); }, boom() { nz(1, 700, 1.6); tone(1, 70, 24, 1.2); }, heli() { nz(.1, 220, .09); }, dry() { nz(.2, 3000, .04, 0, 'bandpass'); }
};

/* ---------- สถานะ ---------- */
let armL, gl, scene, cam, fx, gun, slugM, world, ms, state = 'menu', runs = [], cup = null, tScale = 1;
let yaw = 0, pitch = 0, scoped = false, mag = 8, holdB = false, breath = 1, winded = 0, swT = 0, sway = 0, rec = 0, recV = 0, ammo = 5, busy = 0, reloading = false, bul = null, cine = null, tLeft = 0, alarm = false, R = null, wind = 0, clock = 0, endT = 0, locked = false, lockOK = true, mx = -1, my = -1;
let detT = 0, truckT = 0, blackout = 0, cutS = null, talk = 0, lines = [];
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
  cam.near = scoped ? 5 : state === 'arm' ? .1 : .2; cam.updateProjectionMatrix(); drawScope();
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
  for (const q of world.objs) { if (q.done) continue; rel.copy(q.pos).sub(o); const b = rel.dot(d), e = rel.lengthSq() - b * b; if (e > q.r ** 2) continue; const k = b - Math.sqrt(q.r ** 2 - e); if (k < 0 || k > L || k > t + 1.2) continue; t = k; hit = { t: Math.min(k, L), q }; }
  return hit;
}
function advance(b, dt, first) { // เดินกระสุน คืนค่าเมื่อชน
  const n = Math.max(1, Math.ceil(dt * 200)), h = dt / n, d = V();
  for (let i = 0; i < n; i++) {
    b.v.y -= GR * h; b.v.x += G.kw * b.w * h; const L = b.v.length() * h; d.copy(b.v).normalize(); const hit = trace(b.p, d, L);
    if (first) for (const c of world.chars) if (c.taker && !c.down) { wp.set(0, 1.64, 0).applyMatrix4(c.body.matrixWorld); rel.copy(wp).sub(b.p); const k = rel.dot(d); if (k >= 0 && k <= L) { const q = b.p.clone().addScaledVector(d, k), e = q.distanceTo(wp); if (!b.near || e < b.near.e) b.near = { e, off: [(q.x - wp.x) * 100, (q.y - wp.y) * 100] }; } }
    b.p.addScaledVector(d, hit ? hit.t : L); b.t += h; if (hit) return hit; if (b.p.y < -2 || b.t > 1.4) return { out: true };
  } return null;
}
function fire() {
  if (state !== 'play' || cine || bul || endT) return;
  if (!scoped) return setScope(true); if (detT < 0) return;
  if (busy > 0) return; if (!ammo) { S.dry(); return reload(); }
  S.shot(); S.bolt(); ammo--; busy = G.bolt; R.shots++; if (!calm) { $('flash').style.opacity = .35; }
  const spr = G.spread * .001, dir = V(0, 0, -1).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion); dir.addScaledVector(up, ZERO()).addScaledVector(up, (Math.random() - .5) * 2 * spr).addScaledVector(V(1, 0, 0).applyQuaternion(cam.quaternion), (Math.random() - .5) * 2 * spr).normalize();
  const mk = () => ({ p: cam.position.clone().addScaledVector(dir, 1.5), v: dir.clone().multiplyScalar(G.v0), t: 0, w: wind });
  bul = mk(); recV = .03 * G.rec; const live = world.chars.filter(c => c.taker && !c.down).length;
  if ($('sC').checked && live === 1 && world.objs.every(q => q.done || q.id !== 'truck')) { const g = mk(); let h = null; while (!h) h = advance(g, .01); if (h.c && h.head && h.c.taker) { cine = { t: 0, tail: 0 }; tScale = .1; slugM.visible = true; gun.visible = false; $('hud').hidden = true; $('sub').hidden = true; $('marks').innerHTML = ''; cam.near = .1; cam.fov = 46; cam.updateProjectionMatrix(); drawScope(); } }
  if (!ammo) setTimeout(reload, 700);
}
function reload() { if (reloading || ammo === G.mag || state !== 'play') return; reloading = true; busy = G.reload; nz(.25, 1800, .07, .3, 'bandpass'); nz(.3, 2400, .07, 1.4, 'bandpass'); }
function puff(p, c, n = 10, s = .1) { for (let i = 0; i < n; i++) { const m = new T.Mesh(PUFF, new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .8, roughness: 1 })); m.position.copy(p); m.scale.setScalar(s * (.4 + Math.random())); scene.add(m); puffs.push({ m, v: V((Math.random() - .5) * 2, Math.random() * 1.8, Math.random() * 2), l: 1 }); } }
let PUFF;
const shoutAt = { t: 0 }; const shout = (t, c = '') => { const e = $('call'); e.textContent = t; e.style.color = c; e.style.opacity = 1; shoutAt.t = 1.9; };
const alive = () => world.chars.filter(c => c.taker && !c.down), truck = () => world.objs.find(q => q.id === 'truck');
function impact(h, b) {
  let loud = !G.quiet;
  if (h.q) {
    const q = h.q; q.done = true; S.hit(); puff(b.p, 0x9a9a92, 16, .22); R.hits++; R.bonus += q.id === 'truck' ? 150 : 50;
    if (q.id === 'truck') { shout('รถบรรทุกหยุดแล้ว +150'); say('khem', 'หม้อน้ำแตก รถจอดสนิท เยี่ยมมาก'); } else { shout('ไฟดับ +50'); blackout = 9; say('khem', 'ไฟดับแล้ว พวกมันชะงัก ยิงตอนนี้เลย'); }
  } else if (h.c) {
    const c = h.c;
    if (c.kind === 'boss' && !h.head && !G.pierce) { S.miss(); puff(b.p, 0xcfcabd, 8, .05); R.log.push({ off: h.off, k: 'b' }); R.pen += 15; loud = true; shout('ติดเกราะ เล็งหัว', '#ff8a75'); }
    else {
      c.down = true; puff(b.p, c.taker ? 0xcabfae : 0xf4f0e6, 8, .04); R.log.push({ off: h.off, k: c.taker ? h.head ? 'h' : 'b' : 'x' });
      if (c.taker) {
        S.hit(); let p; if (h.head) { const ring = Math.max(6, 10.9 - 4.9 * h.dist / .13); p = ring * 10; R.rings.push(ring); shout(`เข้าหัว ${ring.toFixed(1)}  คลาด ${(h.dist * 100).toFixed(1)} ซม.`); } else { p = 40; shout('เข้าลำตัว +40'); }
        R.aim += p; R.hits++; R.takers++; if (c.hostage && !c.hostage.down) { R.saved++; feed('ตัวประกันปลอดภัย'); }
        if (c.spot.det) say('rin', 'รีโมตหลุดมือแล้ว ลุยต่อได้');
      } else { S.bad(); R.lost++; R.pen += 200; loud = true; shout(c.kind === 'friend' ? 'ยิงโดนคนของเรา −200' : 'โดนตัวประกัน −200', '#ff8a75'); if (cup.story) return lose(c.kind === 'friend' ? 'เมฆถูกยิงโดยพวกเดียวกัน' : 'ตัวประกันถูกยิง'); }
    }
  } else { loud = true; S.miss(); R.miss++; R.pen += 15; if (!h.out) puff(b.p, 0xb9ad99, 12, .09); if (b.near && b.near.e < 4) { R.log.push({ off: b.near.off, k: 'm' }); const [x, y] = b.near.off; shout(`พลาด ${Math.abs(x) > 5 ? (x > 0 ? 'ขวา ' : 'ซ้าย ') + Math.abs(x).toFixed(0) + ' ซม. ' : ''}${Math.abs(y) > 5 ? (y > 0 ? 'สูง ' : 'ต่ำ ') + Math.abs(y).toFixed(0) + ' ซม.' : ''}`); } else shout('พลาดเป้า'); }
  if (loud && !alarm && alive().length) { alarm = true; const cap = 24 + 6 * alive().length; if (tLeft > cap && !(truck() && !truck().done)) tLeft = cap; feed('คนร้ายรู้ตัวแล้ว'); if (alive().some(c => c.spot.det)) { detT = 5; say('rin', 'มันรู้ตัวแล้ว รีบยิงคนถือรีโมต เดี๋ยวนี้'); } }
  if (!endT && !alive().length && (!truck() || truck().done)) { endT = 1.6; R.clear = true; R.left = tLeft; S.win(); }
}
function lose(why) { if (endT) return; R.fail = why; R.left = 0; endT = 1.8; S.bad(); shout(why, '#ff8a75'); }
/* วิทยุและซับไตเติล */
function say(who, t, d) { $('sub').innerHTML = `${who ? `<b>${CAST[who]}</b>` : ''}<span></span>`; $('sub').lastChild.textContent = t; $('sub').hidden = false; talk = d || 2 + t.length * .055; if (AC) S.radio(); }
const feed = t => { const l = document.createElement('li'); l.textContent = t; $('feed').append(l); while ($('feed').children.length > 5) $('feed').firstChild.remove(); setTimeout(() => l.remove(), 6000); };

/* ---------- พฤติกรรมคนร้าย ---------- */
function think(c, dt) {
  if (c.down) { c.fall = Math.min(1, c.fall + dt * 2.6); World.pose(c); c.root.updateMatrixWorld(true); return; }
  if (c.host) { if (c.captor.down) { c.body.position.y += ((-c.crouch - .0) - c.body.position.y) * .1; } else c.body.rotation.z = Math.sin(clock * 1.3 + c.home.x) * .025; c.root.updateMatrixWorld(true); return; }
  const f = blackout > 0 ? .12 : alarm ? 1.45 : 1, s = c.spot; c.ph += dt * f; let x = c.ox, walk = 0;
  if (s.b === 'hold') { const seq = s.h === 2 ? [-.44, 0, .46, 0, -.4, .44] : [-.12, .1, -.05, .16], w = blackout > 0 && s.h === 2 ? .46 : seq[Math.floor(c.ph / 1.9) % seq.length]; x += (w - x) * Math.min(1, dt * 4.5); c.root.rotation.y = -x * .4; }
  else if (s.b === 'patrol') { const P = 7, k = (c.ph % P) / P, tri = k < .42 ? k / .42 : k < .5 ? 1 : k < .92 ? 1 - (k - .5) / .42 : 0; const nx = -1.35 + 2.7 * tri; walk = Math.abs(nx - x) / Math.max(dt, .001); const ry = k < .42 ? 1.2 : k < .5 ? 0 : k < .92 ? -1.2 : 0; c.root.rotation.y += (ry - c.root.rotation.y) * Math.min(1, dt * 7); x = nx; }
  else if (s.b === 'duck') { const up = (c.ph % 4.4) < 2.5; c.crouch += ((up ? .05 : .72) - c.crouch) * Math.min(1, dt * 7); x = Math.sin(c.ph * .5) * .5; }
  else c.root.rotation.y = Math.sin(c.ph * .5) * .5;
  c.ox = x; c.root.position.x = c.home.x + x; World.pose(c); c.legs.forEach((l, i) => l.rotation.x = walk > .1 ? Math.sin(c.ph * 7 + i * Math.PI) * .45 : 0); c.root.updateMatrixWorld(true);
}

/* ---------- วงรอบเฟรม ---------- */
function setScope(v) { if (state !== 'play' || cine) return; scoped = v; gun.visible = !v; $('marks').innerHTML = ''; nz(.08, 1500, .06, 0, 'bandpass'); lens(); }
const zoom = k => { mag = Math.min(G.zmax, Math.max(4, mag * k)); if (scoped) lens(); };
function turn(dx, dy) { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight * +$('sS').value * (scoped ? .8 : 1.2); yaw = Math.max(-.5, Math.min(.5, yaw - dx * k)); pitch = Math.max(-.5, Math.min(.3, pitch - dy * k)); }
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = Math.min((t - last) / 1000, .25) || .016; last = t; const dt = Math.min(raw, .05);
  fN++; fT += raw; if (fT > 1.5) { fps = fN / fT; fN = fT = 0; if ($('sQ').value === 'auto' && !document.hidden) { const o = auto; if (fps < 38) auto = Math.max(.45, auto * .8); else if (fps > 57 && auto < 1) auto = Math.min(1, auto * 1.1); if (o !== auto) size(); } $('res').textContent = `${gl.domElement.width} × ${gl.domElement.height}  ${fps.toFixed(0)} fps`; }
  if (state === 'pause' || document.hidden) return;
  tick(dt); draw();
}
function draw() { const q = $('sQ').value; if (q === 'lo') { gl.setRenderTarget(null); gl.render(scene, cam); } else fx(gl, scene, cam, { scope: scoped && !cine && state === 'play' }); }
function tick(dt) {
  const g = dt * tScale; clock += g; const play = state === 'play';
  wind = ms.wind * (1 + .16 * Math.sin(clock * .37) + .07 * Math.sin(clock * 1.1));
  world.sock.rotation.set(0, wind < 0 ? Math.PI : 0, -(1.35 - Math.min(1.25, Math.abs(wind) * .24)) + Math.sin(clock * 5) * .04);
  World.U.time.value = clock; if (world.W.rotor) { world.W.rotor.rotation.y = clock * 22; if (play && Math.floor(clock * 9) !== Math.floor((clock - g) * 9)) S.heli(); }
  if (blackout > 0) blackout -= g; for (const L of world.lights) L.intensity = L.base * (blackout > 0 ? .22 : 1);
  if (talk > 0 && state !== 'cut' && (talk -= dt) <= 0) $('sub').hidden = true;
  for (const q of world.objs) { if (q.id === 'truck' && !q.done && !endT) { if (play && !cine) truckT += g; const u = play ? Math.max(0, (truckT - 6) / 52) : .3; q.g.position.x = -58 + 116 * u; if (play && u >= 1) { q.gone = true; if (cup.story) lose('รถบรรทุกขึ้นเรือไปแล้ว'); else { q.done = true; R.pen += 150; shout('รถบรรทุกหนีไปได้ −150', '#ff8a75'); if (!alive().length) { endT = 1.6; R.clear = true; R.left = tLeft; } } } } q.pos.copy(q.o).add(q.g.position); if (q.done && q.id === 'truck' && !q.gone && Math.random() < g * 9) puff(q.pos, 0xd8d8d2, 1, .4); }
  if (world.rain) world.rain.position.y = -(clock * 26 % 45);
  const bl = Math.sin(clock * 9) > 0; World.M.red.emissiveIntensity = bl ? 5 : .6; World.M.blue.emissiveIntensity = bl ? .6 : 7;
  for (const c of world.chars) think(c, g);
  for (let i = puffs.length; i--;) { const p = puffs[i]; p.l -= g * 1.5; p.v.y -= g * 3; p.v.x += wind * g * .3; p.m.position.addScaledVector(p.v, g); p.m.scale.multiplyScalar(1 + g * 1.5); p.m.material.opacity = p.l * .7; if (p.l <= 0) { scene.remove(p.m); p.m.material.dispose(); puffs.splice(i, 1); } }
  $('flash').style.opacity = Math.max(0, $('flash').style.opacity - dt * 5); if (shoutAt.t > 0 && (shoutAt.t -= dt) <= 0) $('call').style.opacity = 0;
  armL.intensity = state === 'arm' ? 7 : 0;
  if (state === 'cut') return cutTick(dt);
  if (state === 'arm') { cam.position.set(0, EYE + .3, 0); cam.rotation.set(0, 0, 0, 'YXZ'); const w = innerWidth > 760; gun.position.set(w ? .52 : 0, w ? .02 : 1.42, w ? -1.75 : -2.9); gun.rotation.set(.12, clock * .5 + 1.2, 0); return; }
  if (!play) { const a = calm ? 0 : Math.sin(clock * .12); cam.position.set(a * 2.5, EYE + .3, 0); cam.rotation.set(-.055, a * .06, 0, 'YXZ'); return; }

  if (!cine) {
    let ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (!locked && mx >= 0) { const ex = mx / innerWidth, ey = my / innerHeight; ax += ex < .05 ? -1 : ex > .95 ? 1 : 0; ay += ey < .05 ? -1 : ey > .95 ? 1 : 0; }
    if (ax || ay) turn(ax * 330 * dt, ay * 330 * dt);
    const h = holdB && winded <= 0 && scoped; breath = Math.max(0, Math.min(1, breath + (h ? -dt / 4.5 : dt / 5))); if (h && breath === 0) winded = 2.5; winded -= dt;
    if (detT > 0) { const n = Math.ceil(detT); detT -= g; shout(`ระเบิดใน ${n}`, '#ff8a75'); if (!alive().some(c => c.spot.det)) { detT = 0; $('call').style.opacity = 0; } else if (detT <= 0) { detT = 0; $('flash').style.opacity = 1; S.boom(); lose('รีโมตถูกกด ระเบิดทำงาน'); } }
    const amp = (!scoped ? .3 : h ? .07 : winded > 0 ? 1.7 : alarm ? 1.15 : .85) * G.sway * (gyro.on ? .45 : 1); sway += (amp - sway) * Math.min(1, dt * 5); swT += dt * (alarm ? 1.25 : 1);
    if (scoped && h && Math.floor(swT * 1.1) !== Math.floor((swT - dt) * 1.1)) S.beat();
    recV -= rec * 60 * dt; recV *= Math.exp(-dt * 11); rec += recV * dt * 14;
    const sx = (Math.sin(swT * .9) + .5 * Math.sin(swT * 2.3 + 1) + .2 * Math.sin(swT * 5.1)) * sway * .001, sy = (Math.sin(swT * 1.25 + 2) + .45 * Math.sin(swT * 2.9) + .2 * Math.sin(swT * 6)) * sway * .001;
    cam.position.set(0, EYE, 0); cam.rotation.set(pitch + sy + rec, yaw + sx, 0, 'YXZ'); cam.updateMatrixWorld();
    gun.rotation.set(0, .035, 0); gun.position.set(.2 + Math.sin(swT) * .002, -.24 + Math.cos(swT * 1.3) * .003, -.62);
  }
  if (busy > 0 && (busy -= dt) <= 0 && reloading) { reloading = false; ammo = G.mag; }
  if (bul) {
    const h = advance(bul, g, true);
    if (cine) { cine.t += dt; const d = bul.v.clone().normalize(); slugM.position.copy(bul.p); slugM.lookAt(bul.p.clone().sub(d)); slugM.rotateZ(clock * 90);
      const a = .5 + cine.t * .35, k = 1.15; cam.position.copy(bul.p).addScaledVector(d, -k * Math.cos(a) * 1.1).add(V(Math.sin(a) * k * .75, .22, 0)); cam.lookAt(bul.p.clone().addScaledVector(d, .7)); }
    if (h) { const b = bul; bul = null; impact(h, b); if (cine) { slugM.visible = false; tScale = .3; cine.tail = 1.7; cine.at = b.p.clone(); } }
  } else if (cine) { cine.tail -= dt; const p = cine.at; cam.position.lerp(V(p.x + 1.7, p.y + .45, p.z + 3.6), Math.min(1, dt * 3)); cam.lookAt(p.x, p.y - .35, p.z); if (cine.tail <= 0) { cine = null; tScale = 1; finish(); return; } }
  if (!cine) { if (endT > 0) { if ((endT -= dt) <= 0) return finish(); } else if (!bul && (tLeft -= dt) <= 0) { tLeft = 0; lose('หมดเวลา'); } }
  if (!cine) hud();
}
let hc = 0;
function hud() {
  while (R.ev.length && R.ev[0][0] < ms.time - tLeft && !alarm || R.ev.length && alarm && Math.random() < .004) feed(R.ev.shift()[1]);
  const m = Math.floor(tLeft / 60), s = Math.ceil(tLeft % 60); $('hTime').textContent = `${s === 60 ? m + 1 : m}:${String(s % 60).padStart(2, '0')}`; $('hTime').className = tLeft < 15 ? 'hot' : '';
  const tk = world.chars.filter(c => c.taker), hs = world.chars.filter(c => c.host);
  $('hTak').textContent = `คนร้ายเหลือ ${tk.filter(c => !c.down).length}/${tk.length}`; $('hHos').textContent = `ตัวประกันปลอดภัย ${R.saved}/${hs.length}`; const tr = truck(); $('hObj').textContent = tr ? tr.done ? 'รถบรรทุกหยุดแล้ว' : `รถบรรทุกถึงเรือใน ${Math.max(0, Math.ceil(58 - truckT))} วิ` : blackout > 0 ? `คนร้ายชะงัก ${Math.ceil(blackout)} วิ` : '';
  $('hScore').textContent = fmt(total(R)); $('hAmmo').textContent = reloading ? 'กำลังบรรจุ' : `${ammo} / ${G.mag}`; $('hZoom').textContent = scoped ? `ซูม ${mag.toFixed(0)}×` : 'คลิกเพื่อเข้าสโคป';
  $('breath').firstChild.style.width = breath * 100 + '%'; $('breath').firstChild.style.background = winded > 0 ? 'var(--red)' : '';
  if (hc++ % 4 === 0) { const d = V(0, 0, -1).applyQuaternion(cam.quaternion); let L = boxHit(cam.position, d, 900); R.rng = L < 900 ? L : 0; }
  const D = R.rng || ms.d, [el, wi] = hold(D, wind); $('hRng').textContent = R.rng ? Math.round(R.rng) + ' ม.' : '–'; $('hEl').textContent = (el > .05 ? '▲ ' : el < -.05 ? '▼ ' : '') + mil(el); $('hWi').textContent = Math.abs(wi) < .05 ? '0.0 mil' : (wi > 0 ? '◀ ' : '▶ ') + mil(wi);
  $('hWind').textContent = Math.abs(wind).toFixed(1) + ' ม./วิ'; $('hArr').style.transform = wind < 0 ? 'scaleX(-1)' : ''; $('hArr').style.opacity = ms.wind ? 1 : 0;
  if (scoped) { const k = ppm(); $('dot').style.transform = `translate(${wi * k}px,${el * k}px)`; }
  else { const l = [...world.spots.map(p => ({ p: p.pos, c: p.t.kind === 'friend' ? 'friend' : p.t.down ? 'done' : '' })), ...world.objs.map(q => ({ p: q.pos, c: q.done ? 'done' : 'obj' }))]; if ($('marks').children.length !== l.length) $('marks').innerHTML = l.map(() => '<i></i>').join(''); l.forEach((p, i) => { const v = p.p.clone().project(cam), e = $('marks').children[i]; e.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`; e.className = p.c; e.style.opacity = v.z < 1 ? 1 : 0; }); }
}

/* ---------- คะแนนและการแข่ง ---------- */
const bonus = r => r.clear ? r.left * 2 : 0, total = r => Math.max(0, (r.aim + r.saved * 100 + r.bonus + bonus(r)) * r.mul - r.pen);
function load(i) { for (const p of puffs.splice(0)) scene.remove(p.m); world?.dispose(); ms = MIS[i]; world = World.build(scene, gl, ms); gl.toneMappingExposure = ms.env.exp; }
const gauss = r => (r() + r() + r() + r() - 2) * .9;
function newCup(n) {
  audio(); cup = { i: 0, p: 0, seed: Date.now() % 1e9, ent: [...Array.from({ length: n }, (_, k) => ({ n: n > 1 ? 'ผู้เล่น ' + (k + 1) : 'คุณ', me: 1, pts: [], runs: [] })), ...RIV.map(([a, s]) => ({ n: a, s, pts: [], runs: [] }))] }; brief();
}
function panel(h) { $('menu').hidden = true; $('panel').hidden = false; $('panel').innerHTML = `<div class="card">${h}</div>`; $('panel').className = 'scr'; $('hud').hidden = $('touch').hidden = $('sub').hidden = true; $('marks').innerHTML = ''; $('ui').hidden = false; $('ui').scrollTop = 0; $('panel').querySelector('button')?.focus({ preventScroll: true }); }
function toMenu() { state = 'menu'; cup = null; $('panel').hidden = true; $('menu').hidden = false; $('ui').hidden = false; $('hud').hidden = $('touch').hidden = true; load(2); reset(); best(); }
function reset() { scoped = false; detT = truckT = blackout = 0; gun.rotation.set(0, .035, 0); gun.position.set(.2, -.24, -.62); world.nest.visible = false; cine = null; bul = null; tScale = 1; endT = 0; gun.visible = true; slugM.visible = false; lens(); }
const best = () => { const b = store.get('best', 0); $('best').textContent = b ? `สถิติสูงสุดโหมดแข่ง ${fmt(b)} คะแนน` : ''; const n = Math.min(prog().length, 4); $('b0').textContent = prog().length > 4 ? 'เลือกบท' : n ? `เล่นต่อ บทที่ ${n + 1}` : 'เริ่มเนื้อเรื่อง'; };
const prog = () => store.get('prog', []);
const STAR = (n, m = 3) => `<span class="star" role="img" aria-label="${n} จาก ${m} ดาว">${'★'.repeat(n)}<i>${'★'.repeat(m - n)}</i></span>`;
/* ---------- โหมดเนื้อเรื่อง ---------- */
function chapters() {
  audio(); const g = prog(); state = 'brief';
  panel(`<div><h2>บัญชีดำ</h2><p>ธาม พลซุ่มยิงของตำรวจ ต้องช่วยผู้สอบบัญชีที่รู้ความจริงเรื่องงบปลอมของศิลาพัฒนา</p></div><ol class="chap">${MIS.map((m, i) => `<li><button type="button" data-i="${i}" ${i > g.length ? 'disabled' : ''}><b>บทที่ ${i + 1}</b><span>${m.name}</span><em>${i > g.length ? 'ผ่านบทก่อนหน้าเพื่อเปิด' : g[i] ? STAR(g[i]) : 'พร้อมเล่น'}</em></button></li>`).join('')}</ol><div class="row"><button id="pX" type="button">หน้าแรก</button></div>`);
  for (const b of $('panel').querySelectorAll('[data-i]')) b.onclick = () => story(+b.dataset.i); $('pX').onclick = toMenu;
}
function story(i) { audio(); cup = { story: 1, i, p: 0, seed: 1, ent: [{ n: 'ธาม', me: 1, pts: [], runs: [] }] }; load(i); reset(); scene1(MIS[i].open, `บทที่ ${i + 1}`, MIS[i].name, brief); }
/* คัตซีน: กล้องเคลื่อนตามบทพูด */
function scene1(l, a, b, next) { state = 'cut'; cutS = { l, i: -1, t: 0, d: 0, next }; $('ui').hidden = true; $('hud').hidden = $('touch').hidden = true; $('marks').innerHTML = ''; $('call').style.opacity = 0; $('cut').hidden = false; $('cT').innerHTML = `<small></small><strong></strong>`; $('cT').children[0].textContent = a; $('cT').children[1].textContent = b; $('cT').hidden = !a; gun.visible = false; world.nest.visible = true; nextLine(); }
function nextLine() { const c = cutS; if (++c.i >= c.l.length) return endCut(); if (c.i) $('cT').hidden = true; const [, w, t] = c.l[c.i]; c.t = 0; c.d = Math.max(3.2, 1.8 + t.length * .062); say(w, t); if (!w) $('sub').hidden = false; }
function endCut() { const n = cutS.next; cutS = null; $('cut').hidden = true; $('sub').hidden = true; talk = 0; world.nest.visible = false; gun.visible = true; state = 'brief'; n(); }
const ez = u => u * u * (3 - 2 * u);
function cutTick(dt) {
  const c = cutS; if (!c) return; c.t += dt; if (c.t > c.d) { nextLine(); if (!cutS) return; } const u = calm ? .5 : Math.min(1, c.t / c.d), [k] = c.l[c.i], D = ms.d, P = cam.position, z = -D;
  const near = (p, h = 1.5, s = 1) => { P.set(p.x + s * (1.5 - .6 * u), p.y + h + .2, p.z + 3 - .4 * u); cam.lookAt(p.x - s * .25, p.y + h - .22, p.z); };
  const by = f => world.chars.filter(f); let q = 34;
  if (k === 'wide') { q = 46; P.set(-30 + 34 * u, 58 - 10 * u, z + 92 - 14 * u); cam.lookAt(0, 13, z); }
  else if (k === 'front') { q = 42; P.set(7 - 5 * u, 7 + 4 * u, z + 47 - 9 * u); cam.lookAt(0, 13, z); }
  else if (k === 'nest') { q = 40; P.set(1.75 - .5 * u, EYE + .75 - .1 * u, 1.9 - .5 * u); cam.lookAt(-.3, EYE - .35, -4); }
  else if (k === 'truck' || k === 'power') { const o = world.objs[0]; P.set(o.pos.x + 7 - 2 * u, o.pos.y + 1.6, o.pos.z + (k === 'truck' ? 11 : 6) - u); cam.lookAt(o.pos.x - (k === 'truck' ? 4 : 0), o.pos.y + .6, o.pos.z); }
  else { const o = by(k[0] === 'h' ? x => x.host : k[0] === 'f' ? x => x.kind === 'friend' : x => x.taker)[+k[1]]; near(o.root.position, o.kneel ? 1.15 : 1.6, k[0] === 'h' ? 1 : -1); }
  cam.fov = q * (innerHeight > innerWidth ? 1.35 : 1); cam.near = .15; cam.updateProjectionMatrix();
}
function brief() {
  state = 'brief'; if (!cup.story) load(cup.i); reset(); const who = cup.ent[cup.p], tk = ms.spots.filter(s => !s.friend).length, hs = ms.spots.filter(s => s.h).length, two = cup.ent[1]?.me;
  panel(`<div><h2>${cup.story ? 'บทที่' : 'ภารกิจ'} ${cup.i + 1}: ${ms.name}</h2>${two ? `<p>ตาของ ${who.n}</p>` : ''}</div><p>${ms.info}</p>
  <ul class="goal">${ms.goals.map(g => `<li>${g}</li>`).join('')}</ul>
  <dl class="facts"><div><dt>ระยะ</dt><dd>${ms.d} ม.</dd></div><div><dt>ลม</dt><dd>${ms.wind ? Math.abs(ms.wind) + ' ม./วิ ' + (ms.wind > 0 ? 'ไปขวา' : 'ไปซ้าย') : 'สงบ'}</dd></div><div><dt>คนร้าย / ตัวประกัน</dt><dd>${tk} / ${hs}</dd></div><div><dt>เวลา</dt><dd>${ms.time} วิ</dd></div></dl>
  <div class="row"><button class="go" id="pGo" type="button">เลือกปืน</button><button id="pX" type="button">${cup.story ? 'กลับหน้าแรก' : 'เลิกแข่ง'}</button></div>`);
  $('pGo').onclick = armory; $('pX').onclick = toMenu;
}
/* ---------- คลังปืน ---------- */
function swap(g) { G = g; store.set('gun', g.id); cam.remove(gun); gun = World.rifle(g.look); cam.add(gun); }
const BAR = [['ความเร็วกระสุน', g => (g.v0 - 450) / 480], ['ความแม่น', g => 1 - g.spread / .15], ['ความนิ่ง', g => 1.75 - g.sway], ['ยิงซ้ำ', g => 1.12 - g.bolt / 1.9], ['ต้านลม', g => 1.35 - g.kw]];
function armory() {
  state = 'arm'; clock = 0; lens(); const [el, wi] = [...hold(ms.d, ms.wind)];
  panel(`<h2>เลือกปืน</h2><div class="guns" role="radiogroup" aria-label="ปืน">${GUNS.map(g => `<button type="button" role="radio" aria-checked="${g === G}" data-g="${g.id}"><b>${g.name}</b><span>${g.kind}</span></button>`).join('')}</div>
  <div><p>${G.info}</p><dl class="bars">${BAR.map(([n, f]) => `<dt>${n}</dt><dd><i style="width:${Math.max(6, Math.min(1, f(G)) * 100).toFixed(0)}%"></i></dd>`).join('')}</dl></div>
  <p>จุ ${G.mag} นัด ซูมสูงสุด ${G.zmax}× ที่ ${ms.d} ม. ต้องยกเผื่อ ${mil(el)}${ms.wind ? ` และเผื่อลมไปทาง${wi > 0 ? 'ซ้าย' : 'ขวา'} ${mil(wi)}` : ''}${$('sA').checked ? ' จุดแดงในสโคปคำนวณให้แล้ว' : ''}</p>
  <div class="row"><button class="go" id="pGo" type="button">เข้าประจำจุด</button><button id="pX" type="button">ย้อนกลับ</button></div>`);
  $('panel').className = 'scr arm'; $('pGo').focus({ preventScroll: true }); for (const b of $('panel').querySelectorAll('[data-g]')) b.onclick = () => { const c = clock; swap(GUNS.find(g => g.id === b.dataset.g)); nz(.2, 2200, .06, 0, 'bandpass'); armory(); clock = c; $('panel').querySelector(`[data-g=${G.id}]`).focus({ preventScroll: true }); };
  $('pGo').onclick = begin; $('pX').onclick = brief;
}
function begin() {
  audio(); lock(); state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; $('feed').innerHTML = ''; $('call').style.opacity = 0; shoutAt.t = 0;
  yaw = 0; pitch = -.06; mag = Math.min(G.zmax, ms.d / 8); ammo = G.mag; busy = 0; reloading = false; breath = 1; winded = 0; rec = recV = 0; alarm = false; holdB = false; tLeft = ms.time; clock = cup.i * 3;
  R = { shots: 0, hits: 0, takers: 0, saved: 0, lost: 0, miss: 0, aim: 0, pen: 0, bonus: 0, left: 0, clear: false, mul: $('sA').checked ? 1 : 1.2, log: [], rings: [], ev: [] };
  const r = rng(cup.seed + cup.i * 97); for (const e of cup.ent) if (!e.me && e.pts.length <= cup.i) { const H = ms.spots.filter(s => s.h).length, mx = ms.spots.filter(s => !s.friend).length * 105 + H * 100 + (ms.obj === 'truck' ? 150 : 0) + ms.time * 1.1; e.pts[cup.i] = Math.round(mx * Math.max(.2, Math.min(.97, e.s + gauss(r) * .22 - cup.i * .015))); }
  for (const e of cup.ent) if (!e.me) for (const k of [1, 2]) R.ev.push([5 + r() * ms.time * .5, k === 1 ? `${e.n} เข้าเป้า ${(7 + e.s * 3 + r()).toFixed(1).slice(0, 4)}` : `${e.n} จบภารกิจ ${fmt(e.pts[cup.i])} คะแนน`]); R.ev.sort((a, b) => a[0] - b[0]);
  const seen = {}; for (const e of R.ev) { const n = cup.ent.find(x => e[1].startsWith(x.n)); if (e[1].includes('จบ')) seen[n.n] = 1; else if (seen[n.n]) e[1] = ''; } R.ev = R.ev.filter(e => e[1]);
  $('hMis').textContent = ms.name; $('hWho').textContent = cup.ent[cup.p].n; reset(); document.activeElement?.blur(); if (cup.story) say('khem', ms.start); gyro.last = null;
}
const RK = { h: '#ff4a2e', b: '#e9b44a', m: '#c3c8c2', x: '#8fe0c4' };
const plot = l => `<svg viewBox="-60 -60 120 140" role="img" aria-label="ตำแหน่งกระสุนเทียบกับศีรษะเป้าหมาย"><rect x="-60" y="-60" width="120" height="140" fill="#26322f"/><path d="M-55 80C-55 38-20 30-8 24V8H8V24C20 30 55 38 55 80Z" fill="#45544f"/><ellipse rx="13" ry="17" fill="#5d6e68"/>${[4, 8, 13].map(r => `<circle r="${r}" fill="none" stroke="#f4f0e6" stroke-width=".5" opacity=".7"/>`).join('')}${l.map(s => `<circle cx="${Math.max(-57, Math.min(57, s.off[0])).toFixed(1)}" cy="${Math.max(-57, Math.min(77, -s.off[1])).toFixed(1)}" r="2.4" fill="${RK[s.k]}" stroke="#111" stroke-width=".6"/>`).join('')}</svg>`;
const sum = a => a.reduce((x, y) => x + (y || 0), 0);
const board = (f) => { const l = cup.ent.map(e => ({ n: e.n, me: e.me, v: f(e) })).sort((a, b) => b.v - a.v), mx = Math.max(1, l[0].v); return [l, `<ol class="rank">${l.map((e, i) => `<li class="${e.me ? 'me' : ''}"><span>${i + 1}</span><span>${e.n}</span><i style="width:${e.v / mx * 100}%"></i><b>${fmt(e.v)}</b></li>`).join('')}</ol>`]; };
const stat = runs => { const l = runs.flatMap(r => r.log), h = l.filter(x => x.k === 'h'), sh = sum(runs.map(r => r.shots)); return { acc: sh ? sum(runs.map(r => r.hits)) / sh * 100 : 0, head: h.length, err: h.length ? sum(h.map(x => Math.hypot(...x.off))) / h.length : null, l }; };
const sheet = (st, hs, pts) => `<div class="two">${plot(R.log)}<table><tr><td>ความแม่น ${R.hits} จาก ${R.shots} นัด${st.err != null ? ` คลาดเฉลี่ย ${st.err.toFixed(1)} ซม.` : ''}</td><td>${fmt(R.aim)}</td></tr><tr><td>ตัวประกันปลอดภัย ${R.saved}/${hs}</td><td>${fmt(R.saved * 100)}</td></tr>${R.bonus ? `<tr><td>เป้าหมายพิเศษ</td><td>${fmt(R.bonus)}</td></tr>` : ''}<tr><td>เวลาเหลือ ${Math.floor(R.left)} วิ</td><td>${fmt(bonus(R))}</td></tr>${R.mul > 1 ? '<tr><td>ปิดผู้ช่วยเล็ง</td><td>×1.2</td></tr>' : ''}<tr><td>หักคะแนน พลาด ${R.miss} โดนตัวประกัน ${R.lost}</td><td>${R.pen ? '−' + fmt(R.pen) : 0}</td></tr><tr class="sum"><td>คะแนนภารกิจ</td><td>${fmt(pts)}</td></tr></table></div>`;
function storyEnd() {
  document.exitPointerLock?.(); const i = cup.i, hs = ms.spots.filter(s => s.h).length, ok = R.clear && !R.lost, st = stat([R]), pts = Math.round(total(R)); reset();
  if (!ok) { state = 'result'; panel(`<h2>ภารกิจล้มเหลว</h2><p>${R.fail}</p>${sheet(st, hs, pts)}<div class="row"><button class="go" id="pN" type="button">ลองใหม่</button><button id="pX" type="button">เลือกบท</button></div>`); $('pN').onclick = () => { load(i); brief(); }; $('pX').onclick = chapters; return; }
  const star = 1 + (R.miss === 0) + (st.head >= Math.ceil(ms.spots.filter(s => !s.friend).length * .75)), g = prog(); g[i] = Math.max(g[i] || 0, star); store.set('prog', g); const log = R; load(i);
  scene1(ms.close, '', '', () => { R = log; state = 'result'; panel(`<h2>${i === 4 ? 'จบบริบูรณ์' : `ผ่านบทที่ ${i + 1}`} ${STAR(star)}</h2><p>ดาวที่ 1 ผ่านภารกิจ ดาวที่ 2 ไม่ยิงพลาดเลย ดาวที่ 3 เข้าหัวอย่างน้อย 75%</p>${sheet(st, hs, pts)}<div class="row"><button class="go" id="pN" type="button">${i === 4 ? 'เลือกบท' : 'บทต่อไป'}</button><button id="pR2" type="button">เล่นบทนี้อีกครั้ง</button><button id="pX" type="button">หน้าแรก</button></div>`); $('pN').onclick = () => i === 4 ? chapters() : story(i + 1); $('pR2').onclick = () => { load(i); brief(); }; $('pX').onclick = toMenu; });
}
function finish() {
  if (cup.story) return storyEnd();
  state = 'result'; document.exitPointerLock?.(); const e = cup.ent[cup.p], pts = Math.round(total(R)); e.pts[cup.i] = pts; e.runs[cup.i] = R; delete R.ev; reset();
  const st = stat([R]), hs = ms.spots.filter(s => s.h).length, two = cup.ent[1]?.me, more = two && cup.p === 0; const [, bd] = board(x => sum(x.pts)); const last = cup.i === 4 && !more;
  panel(`<h2>${R.clear ? R.saved === hs ? 'ช่วยตัวประกันได้ครบ' : 'คนร้ายหมดแล้ว แต่ช่วยได้ไม่ครบ' : R.fail}</h2>
  ${sheet(st, hs, pts)}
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
function pause() { if (state !== 'play' || cine) return; holdB = false; panel(`<h2>พักการแข่ง</h2><p>เวลาหยุดนิ่ง</p><div class="row"><button class="go" id="pR" type="button">เล่นต่อ</button><button id="pX" type="button">เลิกแข่ง</button></div>`); state = 'pause'; $('pR').onclick = () => { state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; document.activeElement?.blur(); lens(); lock(); gyro.last = null; }; $('pX').onclick = toMenu; }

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
addEventListener('keydown', e => { if (state === 'cut') { if (!e.repeat) { if (e.code === 'Escape') endCut(); else if (/Space|Enter/.test(e.code)) { e.preventDefault(); nextLine(); } } return; } if (state !== 'play') { if (state === 'pause' && e.code === 'Escape' && !e.repeat) $('pR').click(); return; } keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.key === 'Shift') holdB = true; if (e.code === 'KeyR') reload(); if (e.code === 'Space') fire(); if (e.code === 'KeyF') setScope(!scoped); if (e.code === 'KeyE') zoom(1.25); if (e.code === 'KeyQ') zoom(.8); if (e.code === 'Escape' || e.code === 'KeyP') { document.exitPointerLock?.(); pause(); } });
addEventListener('keyup', e => { keys[e.code] = 0; if (e.key === 'Shift') holdB = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; holdB = false; if (!endT) pause(); });
let tid = null, tx, ty;
$('gl').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { touchy = false; $('touch').hidden = true; return; } touchy = true; if (state === 'play') { $('touch').hidden = false; tid = e.pointerId; tx = e.clientX; ty = e.clientY; } });
addEventListener('pointermove', e => { if (e.pointerId !== tid) return; turn((e.clientX - tx) * 1.3, (e.clientY - ty) * 1.3); tx = e.clientX; ty = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === tid) tid = null; });
const tap = (i, f, u) => { $(i).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); if (u) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(i).addEventListener(n, u); };
tap('tFire', fire); tap('tScope', () => setScope(!scoped)); tap('tZi', () => zoom(1.25)); tap('tZo', () => zoom(.8)); tap('tHold', () => holdB = true, () => holdB = false); tap('tPause', pause);

$('cut').addEventListener('click', e => { if (e.target.id === 'cS') endCut(); else nextLine(); });

/* ---------- ไจโรสโคป ----------
   ใช้มุมหมุนที่เปลี่ยนไปของเครื่องเทียบกับเฟรมก่อน จึงไม่ต้องตั้งศูนย์และไม่ลอย */
const gyro = { on: false, last: null, seen: 0 }, gq = T && new T.Quaternion(), gy = m => { $('gyS').textContent = m; };
function onGyro(e) {
  if (e.alpha == null && e.beta == null) return; gyro.seen++; const r = Math.PI / 180, o = -(screen.orientation?.angle ?? window.orientation ?? 0) * r;
  const q = new T.Quaternion().setFromEuler(new T.Euler((e.beta || 0) * r, (e.alpha || 0) * r, -(e.gamma || 0) * r, 'YXZ')).multiply(new T.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2)).multiply(new T.Quaternion().setFromAxisAngle(V(0, 0, 1), o));
  if (gyro.last && gyro.on && state === 'play' && !cine) { gq.copy(gyro.last).invert().multiply(q); const s = gq.w < 0 ? -2 : 2, dx = gq.x * s, dy = gq.y * s; if (Math.hypot(dx, dy) < .5) { const k = (scoped ? Math.min(1, cam.fov / 50 * 3.2) : 1) * +$('sG').value; yaw = Math.max(-.5, Math.min(.5, yaw + dy * k)); pitch = Math.max(-.5, Math.min(.3, pitch + dx * k)); } }
  gyro.last = q;
}
async function gyroOn() {
  if (gyro.on) { gyro.on = false; removeEventListener('deviceorientation', onGyro); gyUI(); gy('ปิดอยู่'); return; }
  gy('กำลังขออนุญาต…');
  try { // iOS ต้องเรียกจากการแตะโดยตรง จึงขอสิทธิ์เบราว์เซอร์ก่อน
    const ask = window.DeviceOrientationEvent?.requestPermission || window.DeviceMotionEvent?.requestPermission, own = ask ? ask.call(window.DeviceOrientationEvent?.requestPermission ? DeviceOrientationEvent : DeviceMotionEvent).catch(() => 'no') : null;
    const pm = window.claude?.use ? await Promise.race([window.claude.use('permissions'), new Promise(r => setTimeout(r, 4000, null))]) : null; if (pm) { const st = await pm.state?.('motion'); if (st === 'unavailable') return gy('ที่นี่ใช้ไม่ได้ ให้เปิดลิงก์นี้ในเบราว์เซอร์บนมือถือ'); if (st !== 'granted') await pm.request(['motion']); }
    if (own && await own === 'no') return gy('ยังไม่ได้รับอนุญาต แตะอีกครั้งเพื่อขอใหม่');
  } catch { return gy('ยังไม่ได้รับอนุญาตใช้เซนเซอร์'); }
  gyro.seen = 0; gyro.last = null; gyro.on = true; addEventListener('deviceorientation', onGyro); gyUI(); gy('กำลังหาเซนเซอร์…');
  setTimeout(() => { if (!gyro.on) return; if (gyro.seen) gy('ใช้งานอยู่ ขยับเครื่องเพื่อเล็ง'); else { gyro.on = false; removeEventListener('deviceorientation', onGyro); gyUI(); gy('ไม่พบสัญญาณไจโรบนอุปกรณ์นี้'); } }, 1500);
}
function gyUI() { for (const i of ['bG', 'tGy']) $(i).setAttribute('aria-pressed', gyro.on); $('bG').textContent = gyro.on ? 'ปิดไจโร' : 'เปิดไจโร'; }
$('bG').onclick = gyroOn; tap('tGy', () => { }); $('tGy').addEventListener('click', gyroOn);

/* ---------- เริ่มระบบ ---------- */
const OPT = ['sQ', 'sS', 'sG', 'sA', 'sC', 'sV']; const sv = store.get('set', {}); if (calm) $('sC').checked = false;
for (const i of OPT) { const e = $(i), c = e.type === 'checkbox'; if (i in sv) c ? e.checked = sv[i] : e.value = sv[i]; e.addEventListener('change', () => { store.set('set', Object.fromEntries(OPT.map(k => [k, $(k).type === 'checkbox' ? $(k).checked : $(k).value]))); vol(); if (i === 'sQ' && gl) { auto = 1; size(); } }); }
async function boot(d) {
  if (!T) return fail('โหลดไลบรารีภาพสามมิติไม่สำเร็จ ลองรีเฟรชหน้านี้');
  try { gl = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); } catch { return fail('เบราว์เซอร์นี้เปิด WebGL ไม่ได้ ลองเปิดการเร่งด้วยฮาร์ดแวร์'); }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(50, 1, .2, 3000); scene.add(cam); fx = FX(T); gun = World.rifle(G.look); gun.rotation.y = .035; gun.position.set(.2, -.24, -.62); cam.add(gun); armL = new T.PointLight(0xfff0dd, 0, 6, 1.5); armL.position.set(-.3, .8, -.6); cam.add(armL); slugM = World.slug(); scene.add(slugM); PUFF = new T.IcosahedronGeometry(1, 2);
  try { await Promise.race([document.fonts.load('700 40px "Chakra Petch"', 'ธนาคาร'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  load(2); size(); best(); addEventListener('resize', size); $('b0').disabled = $('b1').disabled = $('b2').disabled = false; $('b0').onclick = () => { const n = prog().length; n > 4 ? chapters() : story(n); }; $('bC').onclick = chapters; $('b1').onclick = () => newCup(1); $('b2').onclick = () => newCup(2);
  if (d?.cup && !d.cup.done) { cup = d.cup; if (cup.story) load(cup.i); brief(); }
  requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => { if (!cup) return {}; const c = JSON.parse(JSON.stringify(cup)); if (c.story) return state === 'play' || state === 'brief' || state === 'arm' ? { cup: c } : {}; if (state === 'result') { if (c.ent[1]?.me && c.p === 0) c.p = 1; else { c.p = 0; c.i++; } if (c.i > 4) return {}; } return { cup: c }; });
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});

/* จุดต่อสำหรับทดสอบอัตโนมัติ */
window.__game = { get s() { return { state, ms, world, R, cup, cam, wind, tLeft, cine, bul, scoped, mag, ammo, yaw, pitch, gyro, G }; }, aim(y, p) { yaw = y; pitch = p; }, still() { sway = 0; swT = 0; }, step(n, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); }, draw, fire, setScope, zoom, hold, GUNS, swap, story, load, seek(n, t = 1.6) { while (cutS.i < n) nextLine(); cutS.t = t; } };
}
