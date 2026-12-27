/* กติกา กระสุน คะแนน และหน้าจอ */
{
const $ = i => document.getElementById(i);
const fail = t => { $('b0').textContent = 'เปิดเกมไม่ได้'; $('best').textContent = t; };
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('nd-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('nd-' + k, JSON.stringify(v)); } catch {} } };

const RIV = [['เหยี่ยวดำ', .74], ['พยัคฆ์เหนือ', .62], ['อสรพิษ', .5]];
let G = GUNS.find(g => g.id === store.get('gun', 'garuda')) || GUNS[0];
const GR = 9.81, drop = d => .5 * GR * (d / G.v0) ** 2, ZERO = () => drop(100) / 100;
const hold = (d, w) => [(drop(d) / d - ZERO()) * 1000, .5 * G.kw * w * (d / G.v0) ** 2 / d * 1000];

/* ---------- เสียง (ดู audio.js) และการพัฒนาตัวละคร ---------- */
const S = Sound.F, vol = () => Sound.vol($('sV').checked, +$('sM').value, $('sN').checked), audio = () => { vol(); Sound.boot(); vol(); };
const buzz = p => { try { navigator.vibrate?.(p); } catch { } };
const bank = Object.assign({ xp: 0, cash: 0, up: {}, med: [] }, store.get('bank', {})), up = k => bank.up[k] || 0, saveBank = () => store.set('bank', bank), rank = () => RANK.filter(x => x[0] <= bank.xp).pop();
const cap = () => G.mag + up('mag'), reloadT = () => G.reload * (1 - .15 * up('fast')), diff = () => DIFF[$('sD').value] || DIFF.mid;
const medal = k => { if (bank.med.includes(k)) return; bank.med.push(k); bank.cash += 150; saveBank(); feed(`ได้เหรียญ "${MED[k][0]}" +150 บาท`); S.buy(); };

/* ---------- สถานะ ---------- */
let armL, gl, scene, cam, fx, gun, slugM, world, ms, state = 'menu', runs = [], cup = null, tScale = 1;
let yaw = 0, pitch = 0, scoped = false, mag = 8, holdB = false, breath = 1, winded = 0, swT = 0, sway = 0, rec = 0, recV = 0, ammo = 5, busy = 0, reloading = false, bul = null, cine = null, tLeft = 0, alarm = false, R = null, wind = 0, clock = 0, endT = 0, locked = false, lockOK = true, mx = -1, my = -1;
let detT = 0, truckT = 0, blackout = 0, cutS = null, talk = 0, lines = [];
let hp = 100, regen = 0, shake = 0, duckB = false, duckK = 0, wasSc = false, heat = false, batt = 1, volley = 0, ex = null, exT = 0, fxs = {}, flashT = 0, bolt = 0, hmT = 0; const inc = [];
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
  let best = L; boxHit.c = null; for (const b of world.cols) { let a = 0, z = best, ok = true; for (let i = 0; i < 3; i++) { const oi = i ? i > 1 ? o.z : o.y : o.x, di = i ? i > 1 ? d.z : d.y : d.x; if (Math.abs(di) < 1e-9) { if (oi < b[i] || oi > b[i + 3]) { ok = false; break; } continue; } let p = (b[i] - oi) / di, q = (b[i + 3] - oi) / di; if (p > q) [p, q] = [q, p]; if (p > a) a = p; if (q < z) z = q; if (a > z) { ok = false; break; } } if (ok && a < best) { best = a; boxHit.c = b; } } return best;
}
function trace(o, d, L) {
  const wall = boxHit(o, d, L); let t = wall, hit = wall < L ? { t, wall: true, glass: boxHit.c?.[6] } : null;
  for (const c of world.chars) { if (c.down) continue; for (const s of c.hits) { wp.copy(s.o).applyMatrix4(s.b.matrixWorld); rel.copy(wp).sub(o); const b = rel.dot(d), q = rel.lengthSq() - b * b; if (q > s.r ** 2) continue; const k = b - Math.sqrt(s.r ** 2 - q); if (k < 0 || k > L || k > t + .0001) continue;
    t = k; const hc = People.headPos(c, V()), hb = rel.copy(hc).sub(o).dot(d), pt = o.clone().addScaledVector(d, hb), head = !!s.h; hit = { t, c, head, limb: s.l, off: [(pt.x - hc.x) * 100, (pt.y - hc.y) * 100], dist: pt.distanceTo(hc) }; } }
  for (const q of world.objs) { if (q.done) continue; rel.copy(q.pos).sub(o); const b = rel.dot(d), e = rel.lengthSq() - b * b; if (e > q.r ** 2) continue; const k = b - Math.sqrt(q.r ** 2 - e); if (k < 0 || k > L || k > t + 1.2) continue; t = k; hit = { t: Math.min(k, L), q }; }
  return hit;
}
function advance(b, dt, first) { // เดินกระสุน คืนค่าเมื่อชน
  const n = Math.max(1, Math.ceil(dt * 200)), h = dt / n, d = V();
  for (let i = 0; i < n; i++) {
    b.v.y -= GR * h; b.v.x += G.kw * b.w * h; const L = b.v.length() * h; d.copy(b.v).normalize(); const hit = trace(b.p, d, L);
    if (first) for (const c of world.chars) if (c.taker && !c.down) { People.headPos(c, wp); rel.copy(wp).sub(b.p); const k = rel.dot(d); if (k >= 0 && k <= L) { const q = b.p.clone().addScaledVector(d, k), e = q.distanceTo(wp); if (!b.near || e < b.near.e) b.near = { e, off: [(q.x - wp.x) * 100, (q.y - wp.y) * 100] }; } }
    b.p.addScaledVector(d, hit ? hit.t : L); b.t += h; if (hit) return hit; if (b.p.y < -2 || b.t > 1.4) return { out: true };
  } return null;
}
function fire() {
  if (state !== 'play' || cine || bul || endT || duckB || duckK > .3) return;
  if (!scoped) return setScope(true); if (detT < 0) return;
  if (busy > 0) return; if (!ammo) { S.dry(); return reload(); }
  S.shot(G); S.cycle(G); buzz(35); shake = Math.max(shake, .25); ammo--; busy = G.bolt; R.shots++; if (!calm) { $('flash').style.opacity = .35; }
  const spr = G.spread * .001, dir = V(0, 0, -1).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion); dir.addScaledVector(up, ZERO()).addScaledVector(up, (Math.random() - .5) * 2 * spr).addScaledVector(V(1, 0, 0).applyQuaternion(cam.quaternion), (Math.random() - .5) * 2 * spr).normalize();
  const mk = () => ({ p: cam.position.clone().addScaledVector(dir, 1.5), v: dir.clone().multiplyScalar(G.v0), t: 0, w: wind });
  bul = mk(); recV = .03 * G.rec; const live = world.chars.filter(c => c.taker && !c.down).length;
  if ($('sC').checked && live === 1 && world.objs.every(q => q.done || q.id !== 'truck')) { const g = mk(); let h = null; while (!h) h = advance(g, .01); if (h.c && h.head && h.c.taker && !inc.length) { cine = { t: 0, tail: 0 }; tScale = .1; slugM.visible = true; gun.visible = false; $('hud').hidden = true; $('sub').hidden = true; $('marks').innerHTML = ''; cam.near = .1; cam.fov = 46; cam.updateProjectionMatrix(); drawScope(); } }
  if (!ammo) setTimeout(reload, 700);
}
function reload() { if (reloading || ammo === cap() || state !== 'play') return; reloading = true; busy = reloadT(); S.reload({ reload: busy }); }
function puff(p, c, n = 10, s = .1) { const k = 1 - .65 * ms.env.night; for (let i = 0; i < n; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: SMOKE, color: c, transparent: true, opacity: .8, depthWrite: false, rotation: Math.random() * 6 })); m.material.color.multiplyScalar(k); m.position.copy(p); m.scale.setScalar(s * (1.4 + Math.random() * 3)); scene.add(m); puffs.push({ m, v: V((Math.random() - .5) * 2, Math.random() * 1.8, Math.random() * 2), l: 1 }); } }
let SMOKE;
const shoutAt = { t: 0 }; const shout = (t, c = '') => { const e = $('call'); e.textContent = t; e.style.color = c; e.style.opacity = 1; shoutAt.t = 1.9; };
const alive = () => world.chars.filter(c => c.taker && !c.down), truck = () => world.objs.find(q => q.id === 'truck');
function mark(k) { const e = $('hm'); e.className = k; hmT = .3; e.style.opacity = 1; }
function kill(c, way) { c.down = true; c.att = null; c.way = way ?? Math.random() * 3 | 0; if (ex?.c === c) { ex = null; $('call').style.opacity = 0; medal('save'); shout('ช่วยไว้ได้ทันเวลา'); } R.takers++; if (c.spot.snp) medal('duel'); if (c.hostage && !c.hostage.down) { R.saved++; feed('ตัวประกันปลอดภัย'); } if (c.spot.det) say('rin', 'รีโมตหลุดมือแล้ว ลุยต่อได้'); }
function blast(p) {
  S.boom(); shake = 1; buzz([60, 40, 120]); puff(p, 0xff8a2a, 26, .5); puff(p, 0x2a2624, 30, .7); flashAt(p, 9000, .35); for (let i = 0; i < 18; i++) shard(p, 0x3a3532, 7);
  let n = 0; for (const c of world.chars) if (!c.down && c.root.position.distanceTo(p) < 3.6) { if (c.taker) { kill(c, 2); R.aim += 60; R.hits++; n++; } else { c.down = true; R.lost++; R.pen += 200; if (cup.story) return lose('ตัวประกันโดนแรงระเบิด'); } }
  if (n) { medal('gas'); shout(`แรงระเบิดล้มคนร้าย +${n * 60}`); } else shout('ถังแก๊สระเบิด');
}
function impact(h, b) {
  let loud = !G.quiet;
  if (h.q) {
    const q = h.q; q.done = true; mark('b'); S.ping(); puff(b.p, 0x9a9a92, 16, .22); R.hits++;
    if (q.id === 'gas') { q.g.visible = false; loud = true; blast(q.pos); } else { R.bonus += q.id === 'truck' ? 150 : 50;
      if (q.id === 'truck') { S.steam(); shout('รถบรรทุกหยุดแล้ว +150'); say('khem', 'หม้อน้ำแตก รถจอดสนิท เยี่ยมมาก'); } else { shout('ไฟดับ +50'); blackout = 9; for (const c of world.chars) c.att = null; say('khem', 'ไฟดับแล้ว พวกมันชะงัก ยิงตอนนี้เลย'); } }
  } else if (h.c) {
    const c = h.c, D = c.root.position.length();
    if (c.kind === 'boss' && !h.head && !G.pierce) { S.ping(); mark('a'); puff(b.p, 0xcfcabd, 8, .05); c.flinch = 1; if (ex?.c === c) ex = null; R.log.push({ off: h.off, k: 'b' }); R.pen += 15; loud = true; R.streak = 0; shout('ติดเกราะ เล็งหัว', '#ff8a75'); }
    else if (c.taker && h.limb && !c.hurt) { c.hurt = true; c.flinch = 1.6; c.att = null; c.cool = 3.5; if (ex?.c === c) { ex = null; exT = 9; } S.body(D); S.mark(0); mark('b'); puff(b.p, 0x8a7a6c, 6, .03); R.hits++; R.aim += 20; R.streak = 0; R.log.push({ off: h.off, k: 'b' }); shout('โดนแขนขา บาดเจ็บ +20'); loud = true; bark(c, 'โอ๊ย ข้าโดนยิง'); }
    else {
      puff(b.p, c.taker ? 0x7c5f55 : 0xf4f0e6, 9, .035); R.log.push({ off: h.off, k: c.taker ? h.head ? 'h' : 'b' : 'x' }); S.body(D);
      if (c.taker) {
        let p; S.mark(h.head); mark(h.head ? 'h' : 'b'); buzz(h.head ? [20, 30, 20] : 20);
        if (h.head) { const ring = Math.max(6, 10.9 - 4.9 * h.dist / .13); p = ring * 10; R.rings.push(ring); R.streak++; const cb = R.streak > 1 ? 10 * R.streak : 0; p += cb; if (R.streak > 2) medal('combo'); if (D > 280) medal('long'); shout(`เข้าหัว ${ring.toFixed(1)}  คลาด ${(h.dist * 100).toFixed(1)} ซม.${cb ? `  คอมโบ ×${R.streak} +${cb}` : ''}`); } else { p = 40; R.streak = 0; shout('เข้าลำตัว +40'); }
        R.aim += p; R.hits++; kill(c, h.head ? 0 : undefined);
        if (loud) { const w = alive()[0]; if (w) setTimeout(() => state === 'play' && !w.down && bark(w, ['มีพลซุ่มยิง อยู่บนตึกตรงข้าม', 'พวกเราโดนไปคนแล้ว ยิงสวนมัน', 'หาที่กำบัง มันอยู่ข้างบน'][R.takers % 3]), 900); }
      } else { c.down = true; S.lose(); R.lost++; R.pen += 200; loud = true; shout(c.kind === 'friend' ? 'ยิงโดนคนของเรา −200' : 'โดนตัวประกัน −200', '#ff8a75'); if (cup.story) return lose(c.kind === 'friend' ? 'เมฆถูกยิงโดยพวกเดียวกัน' : 'ตัวประกันถูกยิง'); }
    }
  } else { loud = true; R.streak = 0; R.miss++; R.pen += 15; if (!h.out) { if (h.glass) { S.glass(); for (let i = 0; i < 22; i++) shard(b.p, 0xcfe6ea, 3.5, 1); } else S.wall(); puff(b.p, 0xb9ad99, 12, .09); } for (const c of alive()) if (c.root.position.distanceTo(b.p) < 3.5) { c.flinch = Math.max(c.flinch, .7); if (c.att) c.att.t = Math.min(c.att.t, .2); } if (b.near && b.near.e < 4) { R.log.push({ off: b.near.off, k: 'm' }); const [x, y] = b.near.off; shout(`พลาด ${Math.abs(x) > 5 ? (x > 0 ? 'ขวา ' : 'ซ้าย ') + Math.abs(x).toFixed(0) + ' ซม. ' : ''}${Math.abs(y) > 5 ? (y > 0 ? 'สูง ' : 'ต่ำ ') + Math.abs(y).toFixed(0) + ' ซม.' : ''}`); } else shout('พลาดเป้า'); }
  if (loud && !alarm && alive().length && !endT) { alarm = true; S.alarm(); volley = 1.6; exT = 11; const lim = 45 + 9 * alive().length; if (tLeft > lim && !(truck() && !truck().done)) tLeft = lim; feed('คนร้ายรู้ตัวแล้ว'); for (const c of world.chars) if (!c.down) c.flinch = Math.max(c.flinch, .5); if (alive().some(c => c.spot.det)) { detT = 5 + (fxs.det || 0); say('rin', 'มันรู้ตัวแล้ว รีบยิงคนถือรีโมต เดี๋ยวนี้'); } }
  if (!endT && !alive().length && (!truck() || truck().done)) { endT = 1.6; R.clear = true; R.left = tLeft; inc.length = 0; S.win(); }
}
function lose(why) { if (endT) return; R.fail = why; R.left = 0; endT = 1.8; ex = null; S.lose(); shout(why, '#ff8a75'); }
/* วิทยุและซับไตเติล */
function say(who, t, d) { $('sub').innerHTML = `${who ? `<b>${CAST[who]}</b>` : ''}<span></span>`; $('sub').lastChild.textContent = t; $('sub').hidden = false; talk = d || 2 + t.length * .055; S.radio(); voiced = false; const p = Sound.speak(who, t); if (p) { const k = voiced = {}; p.then(() => { if (voiced === k) { voiced = false; if (state === 'cut' && cutS) cutS.d = Math.max(cutS.t + .35, 1.2); else if (state === 'play') talk = Math.min(talk, .5); } }); talk = 16; } }
let voiced = false; const bark = (c, t) => say(c.kind === 'boss' ? 'sila' : 'foe', t);
const feed = t => { const l = document.createElement('li'); l.textContent = t; $('feed').append(l); while ($('feed').children.length > 5) $('feed').firstChild.remove(); setTimeout(() => l.remove(), 6000); };

/* ---------- พฤติกรรมคนร้าย ---------- */
function think(c, dt) {
  c.talk = state === 'cut' && cutS?.sp === c;
  if (c.down) { c.walk = 0; People.update(c, dt); return; }
  if (c.host) { c.act = c.captor.down ? 'free' : c.kneel ? 'kneel' : 'front'; People.update(c, dt); return; }
  const f = blackout > 0 ? .12 : alarm ? 1.35 : 1, s = c.spot, E = Math.min(1, dt * 7), busyC = c.att || ex?.c === c; if (!busyC) c.ph += dt * f; let x = c.ox, walk = 0, ry = 0, cr = 0; if (c.cool > 0) c.cool -= dt;
  if (s.b === 'hold') { const seq = s.h === 2 ? [-.46, 0, .48, 0, -.42, .46] : [-.12, .1, -.05, .16], w = blackout > 0 && s.h === 2 ? .48 : seq[Math.floor(c.ph / 1.9) % seq.length]; x += (w - x) * Math.min(1, dt * 4.5); ry = -x * .4; }
  else if (s.b === 'patrol') { const P = 7, k = (c.ph % P) / P, tri = k < .42 ? k / .42 : k < .5 ? 1 : k < .92 ? 1 - (k - .5) / .42 : 0; if (!busyC) { const nx = -1.35 + 2.7 * tri; walk = Math.abs(nx - x) / Math.max(dt, .001); x = nx; ry = k < .42 ? 1.2 : k < .5 ? 0 : k < .92 ? -1.2 : 0; } }
  else if (s.b === 'duck') { const up = busyC || !alarm && (c.ph % 4.4) < 2.5 || alarm && (c.ph % 5.4) < 1.9 && c.flinch <= 0; cr = up ? .05 : .72; if (!busyC) x = Math.sin(c.ph * .5) * .5; }
  else ry = Math.sin(c.ph * .5) * .5;
  if (c.hurt) cr = Math.max(cr, .16); if (busyC) { ry = 0; cr = s.b === 'duck' ? .05 : cr; }
  c.crouch += (cr - c.crouch) * E; c.walk += ((dt ? Math.min(walk, 1.3) : 0) - c.walk) * E; c.root.rotation.y += (ry - c.root.rotation.y) * E; c.look = busyC ? 0 : Math.sin(c.ph * .8) * .35; c.lookX = 0;
  c.aim += ((busyC && blackout <= 0 ? 1 : 0) - c.aim) * Math.min(1, dt * 5);
  if (busyC) { const tgt = ex?.c === c ? People.headPos(c.hostage) : V(0, EYE, 0), dx = tgt.x - c.root.position.x, dz = tgt.z - c.root.position.z, h = Math.hypot(dx, dz); if (ex?.c === c) c.root.rotation.y += (Math.atan2(dx, dz) - c.root.rotation.y) * E; c.aimY = ex?.c === c ? 0 : Math.atan2(dx, dz) - c.root.rotation.y; c.aimP = Math.atan2(tgt.y - c.root.position.y - 1.4, h); }
  c.ox = x; c.root.position.x = c.home.x + x; People.update(c, dt);
}

/* ---------- การยิงสวน ----------
   เล็ง (แสงวาบโตขึ้น) -> ยิงเป็นชุด -> พัก ผู้เล่นหมอบเพื่อหลบได้ */
let GLOW, SHARD, flashL; const spr = [];
function setupWar() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), a = g.createRadialGradient(64, 64, 0, 64, 64, 64); a.addColorStop(0, '#fff'); a.addColorStop(.12, '#fffc'); a.addColorStop(.4, '#fff3'); a.addColorStop(1, '#fff0'); g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff8'; g.fillRect(0, 63, 128, 2); g.fillRect(63, 24, 2, 80); GLOW = new T.CanvasTexture(c);
  const c2 = document.createElement('canvas'); c2.width = c2.height = 128; const q = c2.getContext('2d'); for (let i = 0; i < 26; i++) { const t = i * 2.4, d = 4 + i * 1.15, x = 64 + Math.cos(t) * d, y = 64 + Math.sin(t) * d, z = 14 + (i * 7) % 13, h = q.createRadialGradient(x, y, 0, x, y, z); h.addColorStop(0, '#ffffff38'); h.addColorStop(1, '#fff0'); q.fillStyle = h; q.fillRect(0, 0, 128, 128); } SMOKE = new T.CanvasTexture(c2);
  for (let i = 0; i < 6; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: GLOW, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); m.visible = false; scene.add(m); spr.push(m); }
  flashL = new T.PointLight(0xffb060, 0, 22, 1.8); scene.add(flashL); SHARD = new T.TetrahedronGeometry(.05); TRC = new T.CylinderGeometry(.03, .03, 1, 6); TRC.rotateX(Math.PI / 2); TRM = new T.MeshBasicMaterial({ color: new T.Color(6, 3.4, 1.2), fog: false });
}
let TRC, TRM;
function flashAt(p, i, t) { flashL.position.copy(p); flashL.intensity = i; flashT = t; }
function shard(p, c, v, gl) { const m = new T.Mesh(SHARD, new T.MeshStandardMaterial({ color: c, transparent: true, opacity: .8, roughness: gl ? .1 : .9, metalness: gl ? .3 : 0 })); m.position.copy(p); m.scale.setScalar(.4 + Math.random() * 1.6); m.rotation.set(Math.random() * 6, Math.random() * 6, 0); scene.add(m); puffs.push({ m, v: V((Math.random() - .5) * v, Math.random() * v * .7, Math.random() * v * .8), l: 1.4, hard: 1 }); }
const panOf = p => Math.max(-1, Math.min(1, (Math.atan2(p.x, -p.z) + yaw) * 1.6));
function hurt(d) { hp -= d * (1 - .15 * up('vest')) * diff().dmg; R.dmg += d; regen = 4; shake = 1; S.hurt(); buzz([80, 40, 80]); if (hp <= 0) { hp = 0; lose('คุณถูกยิงล้ม'); } else if (hp < 40) say('khem', 'ธาม หมอบก่อน ห้ามเลือดให้อยู่'); }
function war(g) {
  const D = diff();
  for (let i = inc.length; i--;) { const b = inc[i]; b.t += g; const u = Math.min(1, b.t / b.T); b.m.position.lerpVectors(b.a, b.b, u); if (u < 1) continue; scene.remove(b.m); inc.splice(i, 1); if (endT || state !== 'play') continue;
    if (duckK > .55) { S.chip(); shake = Math.max(shake, .35); puff(V(b.b.x, EYE - .3, -1.7), 0xb9b0a0, 5, .05); if (Math.random() < .5) R.dodge++; continue; }
    if (Math.random() < (b.snp ? .8 : .3) * D.acc * (fxs.acc || 1)) hurt(b.snp ? 46 : 13); else { S.snap(panOf(b.a) || (Math.random() - .5)); shake = Math.max(shake, .3); } }
  if (hp < 100 && (regen -= g) < 0 && !endT) hp = Math.min(100, hp + g * (duckK > .5 ? 24 : 10));
  if (!alarm || endT) return;
  for (const c of world.chars) { const a = c.att; if (!a) continue; a.t += g; if (a.t < a.T) continue; if (a.t > a.T + a.k * .14) { a.k++; const p = People.muzzle(c), d = p.distanceTo(cam.position); c.recoil = 1; flashAt(p, 260, .06); a.fl = .07; S.foe(d, panOf(p), a.snp); const m = new T.Mesh(TRC, TRM), to = V((Math.random() - .5) * 1.6, EYE + (Math.random() - .3) * .8, .5); m.position.copy(p); m.lookAt(to); m.scale.set(1, 1, 5); scene.add(m); inc.push({ a: p, b: to, t: 0, T: Math.max(.16, d / 620), m, snp: a.snp }); R.fired++; if (a.k >= a.n) { c.att = null; c.cool = 1.5; } } }
  const on = world.chars.filter(c => c.att).length;
  if ((volley -= g) <= 0 && on < D.max) { const l = alive().filter(c => c.spot.h !== 2 && !c.spot.det && c.kind !== 'boss' && !(c.cool > 0) && !c.att && c !== ex?.c && c.flinch <= 0); volley = D.gap * (.7 + Math.random() * .7); if (l.length && blackout <= 0) { const c = l[Math.random() * l.length | 0], snp = c.spot.snp; c.att = { t: 0, T: (D.aim + (snp ? .7 : 0)) * (fxs.slow || 1), n: snp ? 1 : 3 + (Math.random() * 3 | 0), k: 0, snp }; if (snp) { S.glint(); if (!R.warned) { R.warned = 1; say('khem', 'แสงวาบ มีพลซุ่มยิง หมอบ หรือยิงก่อนมัน'); } } else if (!R.warn2) { R.warn2 = 1; say('khem', touchy ? 'มันเล็งมาทางนี้ กดปุ่มหมอบค้างไว้' : 'มันเล็งมาทางนี้ กด C ค้างไว้เพื่อหมอบ'); } } }
  if (ex) { ex.t -= g; const n = Math.ceil(ex.t); if (n !== ex.n) { ex.n = n; S.tick(n < 4); } shout(`จะยิงตัวประกันใน ${n}`, '#ff8a75'); if (ex.t <= 0) { const c = ex.c, h = c.hostage; ex = null; exT = 16; c.recoil = 1; const p = People.muzzle(c); flashAt(p, 260, .1); S.foe(p.distanceTo(cam.position), panOf(p), 1); h.down = true; R.lost++; R.pen += 200; shout('ตัวประกันถูกยิง −200', '#ff8a75'); if (cup.story) lose('คนร้ายยิงตัวประกัน'); } }
  else if ((exT -= g) <= 0) { const l = alive().filter(c => c.spot.h && !c.hostage.down && !c.att && c.flinch <= 0); if (l.length && blackout <= 0 && !(detT > 0)) { const c = l[Math.random() * l.length | 0]; ex = { c, t: D.ex * (fxs.mercy || 1), n: 0 }; exT = 15; bark(c, c.kind === 'boss' ? 'วางปืน ไม่อย่างนั้นผู้สอบบัญชีคนนี้จบตรงนี้' : 'วางปืนลง ไม่งั้นข้ายิงมันแน่'); S.alarm(); } else exT = 3; }
}
/* แสงวาบ ลูกศรบอกทิศ และผลบนจอ */
function warFx(dt) {
  let k = 0, top = null; for (const m of spr) m.visible = false;
  if (state === 'play') for (const c of world.chars) { const a = c.att, d = c.root.position.length(), z = scoped ? 1.6 / mag : 1; if (!a || k >= spr.length || c.down) continue; const m = spr[k++], u = Math.min(1, a.t / a.T); m.visible = true; m.position.copy(People.muzzle(c)); if (a.snp && c.gun.lens) m.position.copy(V(...c.gun.lens).applyMatrix4(c.gun.matrixWorld)); if (a.fl > 0) { a.fl -= dt; m.material.color.setRGB(9, 5, 2); m.scale.setScalar(d * .03 * z); } else { a.snp ? m.material.color.setRGB(3 + u * 5, 4 + u * 5, 5 + u * 5) : m.material.color.setRGB(3 + u * 3, .5, .25); m.scale.setScalar(d * (a.snp ? .05 : .014) * z * (.25 + u) * (.85 + .15 * Math.sin(clock * 40))); } if (!top || u > top.u) top = { u, p: m.position, snp: a.snp }; }
  if (!top && ex && state === 'play') top = { u: 1 - ex.t / 12, p: People.headPos(ex.c), ex: 1 };
  const e = $('thr'); e.hidden = !top || !!cine; if (top) { const v = top.p.clone().project(cam), w = innerWidth, h = innerHeight; let x = v.x * w / 2, y = -v.y * h / 2; if (v.z > 1) { x = -x; y = -y; } const R0 = Math.min(w, h) * (scoped ? .4 : .42), l = Math.hypot(x, y), inn = l < R0 && v.z < 1; if (!inn) { x *= R0 / l; y *= R0 / l; } e.className = (inn ? 'in ' : '') + (top.ex ? 'ex' : top.snp ? 'sn' : ''); e.style.transform = `translate(${w / 2 + x}px,${h / 2 + y}px) rotate(${inn ? 0 : Math.atan2(y, x)}rad) scale(${inn ? 1.7 - top.u * .8 : 1})`; }
  if (flashT > 0 && (flashT -= dt) <= 0) flashL.intensity = 0; if (hmT > 0 && (hmT -= dt) <= 0) $('hm').style.opacity = 0;
  $('hurt').style.opacity = state === 'play' ? Math.max(0, (100 - hp) / 100 * .85 + (hp < 40 ? .12 * Math.sin(clock * 7) : 0)) : 0; shake = Math.max(0, shake - dt * 2.2);
  if (Sound.flash) { Sound.flash = 0; bolt = .35; } if (bolt > 0) { bolt -= dt; gl.toneMappingExposure = ms.env.exp * (1 + Math.max(0, bolt) * 5 * (Math.sin(clock * 60) > 0 ? 1 : .4)); }
  if (heat && (batt -= dt / (9 * (1 + .5 * up('heat')))) <= 0) { batt = 0; heat = false; } if (!heat) batt = Math.min(1, batt + dt / 16); const hot = heat && state === 'play' && !cine; People.HEAT.value = hot ? 1 : 0; $('tTh').setAttribute('aria-pressed', heat);
  Sound.music(state === 'play' ? endT ? 1 : tLeft < 15 || ex || detT > 0 ? 4 : alarm ? 3 : 2 : state === 'cut' ? cutS?.i && cup?.i > 2 ? 2 : 1 : state === 'arm' || state === 'brief' ? 2 : 1);
}
function thermal() { if (state !== 'play') return; heat = !heat && batt > .15; S.th(); }
function duck(v) { if (state !== 'play' || cine || v === duckB) return; duckB = v; S.duck(); if (v) { wasSc = scoped; if (scoped) setScope(false); } else if (wasSc) { wasSc = false; setScope(true); } }

/* ---------- วงรอบเฟรม ---------- */
function setScope(v) { if (state !== 'play' || cine || v && duckB) return; scoped = v; gun.visible = !v; $('marks').innerHTML = ''; S.scope(); lens(); }
const zoom = k => { mag = Math.min(G.zmax, Math.max(4, mag * k)); if (scoped) lens(); };
function turn(dx, dy) { const k = 2 * Math.tan(cam.fov * Math.PI / 360) / innerHeight * +$('sS').value * (scoped ? .8 : 1.2); yaw = Math.max(-.5, Math.min(.5, yaw - dx * k)); pitch = Math.max(-.5, Math.min(.3, pitch - dy * k)); }
let last = 0;
function loop(t) {
  requestAnimationFrame(loop); const raw = Math.min((t - last) / 1000, .25) || .016; last = t; const dt = Math.min(raw, .05);
  fN++; fT += raw; if (fT > 1.5) { fps = fN / fT; fN = fT = 0; if ($('sQ').value === 'auto' && !document.hidden) { const o = auto; if (fps < 38) auto = Math.max(.45, auto * .8); else if (fps > 57 && auto < 1) auto = Math.min(1, auto * 1.1); if (o !== auto) size(); } $('res').textContent = `${gl.domElement.width} × ${gl.domElement.height}  ${fps.toFixed(0)} fps`; }
  if (state === 'pause' || document.hidden) return;
  tick(dt); draw();
}
function draw() { const q = $('sQ').value; if (q === 'lo') { gl.setRenderTarget(null); gl.render(scene, cam); } else fx(gl, scene, cam, { scope: scoped && !cine && state === 'play', th: heat && state === 'play' && !cine }); }
function tick(dt) {
  const g = dt * tScale; clock += g; const play = state === 'play';
  wind = ms.wind * (1 + .16 * Math.sin(clock * .37) + .07 * Math.sin(clock * 1.1));
  world.sock.rotation.set(0, wind < 0 ? Math.PI : 0, -(1.35 - Math.min(1.25, Math.abs(wind) * .24)) + Math.sin(clock * 5) * .04);
  World.U.time.value = clock; if (world.W.rotor) { world.W.rotor.rotation.y = clock * 22; }
  if (blackout > 0) blackout -= g; for (const L of world.lights) L.intensity = L.base * (blackout > 0 ? .22 : 1);
  if (talk > 0 && state !== 'cut' && (talk -= dt) <= 0) $('sub').hidden = true;
  for (const q of world.objs) { if (q.id === 'truck' && !q.done && !endT) { if (play && !cine) truckT += g * (fxs.truck || 1); const u = play ? Math.max(0, (truckT - 6) / 52) : .3; q.g.position.x = -58 + 116 * u; if (play && u >= 1) { q.gone = true; if (cup.story) lose('รถบรรทุกขึ้นเรือไปแล้ว'); else { q.done = true; R.pen += 150; shout('รถบรรทุกหนีไปได้ −150', '#ff8a75'); if (!alive().length) { endT = 1.6; R.clear = true; R.left = tLeft; } } } } q.pos.copy(q.o).add(q.g.position); if (q.done && q.id === 'truck' && !q.gone && Math.random() < g * 9) puff(q.pos, 0xd8d8d2, 1, .4); }
  if (world.rain) world.rain.position.y = -(clock * 26 % 45);
  const bl = Math.sin(clock * 9) > 0; World.M.red.emissiveIntensity = bl ? 5 : .6; World.M.blue.emissiveIntensity = bl ? .6 : 7;
  for (const c of world.chars) think(c, g); warFx(dt);
  for (let i = puffs.length; i--;) { const p = puffs[i]; p.l -= g * 1.5; p.v.y -= g * 3; p.v.x += wind * g * .3; p.m.position.addScaledVector(p.v, g); if (p.hard) { p.v.y -= g * 6; p.m.rotation.x += g * 9; } else p.m.scale.multiplyScalar(1 + g * 1.5); p.m.material.opacity = p.l * .7; if (p.l <= 0) { scene.remove(p.m); p.m.material.dispose(); puffs.splice(i, 1); } }
  $('flash').style.opacity = Math.max(0, $('flash').style.opacity - dt * 5); if (shoutAt.t > 0 && (shoutAt.t -= dt) <= 0) $('call').style.opacity = 0;
  armL.intensity = state === 'arm' ? 7 : 0;
  if (state === 'cut') return cutTick(dt);
  if (state === 'arm') { cam.position.set(0, EYE + .3, 0); cam.rotation.set(0, 0, 0, 'YXZ'); const w = innerWidth > 760; gun.position.set(w ? .52 : 0, w ? .02 : 1.42, w ? -1.75 : -2.9); gun.rotation.set(.12, clock * .5 + 1.2, 0); return; }
  if (!play) { const a = calm ? 0 : Math.sin(clock * .12); cam.position.set(a * 2.5, EYE + .3, 0); cam.rotation.set(-.055, a * .06, 0, 'YXZ'); return; }

  war(g); duckK += ((duckB ? 1 : 0) - duckK) * Math.min(1, dt * 9);
  if (!cine) {
    let ax = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), ay = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (!locked && mx >= 0) { const ex = mx / innerWidth, ey = my / innerHeight; ax += ex < .05 ? -1 : ex > .95 ? 1 : 0; ay += ey < .05 ? -1 : ey > .95 ? 1 : 0; }
    if (ax || ay) turn(ax * 330 * dt, ay * 330 * dt);
    const h = holdB && winded <= 0 && scoped; breath = Math.max(0, Math.min(1, breath + (h ? -dt / (4.5 * (1 + .3 * up('lung'))) : dt / 5))); if (h && breath === 0) winded = 2.5; winded -= dt;
    if (detT > 0) { const n = Math.ceil(detT); detT -= g; if (Math.ceil(detT) !== n) S.tick(1); shout(`ระเบิดใน ${n}`, '#ff8a75'); if (!alive().some(c => c.spot.det)) { detT = 0; $('call').style.opacity = 0; } else if (detT <= 0) { detT = 0; $('flash').style.opacity = 1; shake = 1; S.boom(); lose('รีโมตถูกกด ระเบิดทำงาน'); } }
    const amp = (!scoped ? .3 : h ? .07 : winded > 0 ? 1.7 : alarm ? 1.15 : .85) * G.sway * (1 - .12 * up('pod')) * (gyro.on ? .45 : 1) * (hp < 50 ? 1.35 : 1); sway += (amp - sway) * Math.min(1, dt * 5); swT += dt * (alarm ? 1.25 : 1);
    const hb = hp < 45 ? 1.9 : 1.1; if ((scoped && h || hp < 45) && Math.floor(clock * hb) !== Math.floor((clock - dt) * hb)) S.beat(hp < 45 ? 1.2 : 1);
    recV -= rec * 60 * dt; recV *= Math.exp(-dt * 11); rec += recV * dt * 14;
    const sx = (Math.sin(swT * .9) + .5 * Math.sin(swT * 2.3 + 1) + .2 * Math.sin(swT * 5.1)) * sway * .001, sy = (Math.sin(swT * 1.25 + 2) + .45 * Math.sin(swT * 2.9) + .2 * Math.sin(swT * 6)) * sway * .001;
    const sk = calm ? 0 : shake * shake * (scoped ? .0045 : .02), sn = f => Math.sin(clock * f + f) * sk; cam.position.set(sn(61), EYE - duckK * .8, duckK * .5); cam.rotation.set(pitch + sy + rec + sn(83) + duckK * .1, yaw + sx + sn(71), sn(57) * 1.5, 'YXZ'); cam.updateMatrixWorld();
    gun.rotation.set(0, .035, 0); gun.position.set(.2 + Math.sin(swT) * .002, -.24 + Math.cos(swT * 1.3) * .003, -.62);
  }
  if (busy > 0 && (busy -= dt) <= 0 && reloading) { reloading = false; ammo = cap(); }
  if (bul) {
    const h = advance(bul, g, true);
    if (cine) { cine.t += dt; const d = bul.v.clone().normalize(); slugM.position.copy(bul.p); slugM.lookAt(bul.p.clone().sub(d)); slugM.rotateZ(clock * 90);
      const a = .5 + cine.t * .35, k = 1.15; cam.position.copy(bul.p).addScaledVector(d, -k * Math.cos(a) * 1.1).add(V(Math.sin(a) * k * .75, .22, 0)); cam.lookAt(bul.p.clone().addScaledVector(d, .7)); }
    if (h) { const b = bul; bul = null; impact(h, b); if (cine) { slugM.visible = false; tScale = .3; cine.tail = 1.7; cine.at = b.p.clone(); } }
  } else if (cine) { cine.tail -= dt; const p = cine.at; cam.position.lerp(V(p.x + 1.7, p.y + .45, p.z + 3.6), Math.min(1, dt * 3)); cam.lookAt(p.x, p.y - .35, p.z); if (cine.tail <= 0) { cine = null; tScale = 1; finish(); return; } }
  if (!cine) { if (endT > 0) { if ((endT -= dt) <= 0) return finish(); } else if (!bul && (tLeft -= dt) <= 0) { tLeft = 0; lose('หมดเวลา'); } }
  if (!cine) hud();
  if (state === 'play' && !calm && cine) { cam.rotation.z += Math.sin(clock * 50) * shake * .01; }
}
let hc = 0;
function hud() {
  while (R.ev.length && R.ev[0][0] < ms.time + (fxs.time || 0) - tLeft && !alarm || R.ev.length && alarm && Math.random() < .004) feed(R.ev.shift()[1]);
  const m = Math.floor(tLeft / 60), s = Math.ceil(tLeft % 60); $('hTime').textContent = `${s === 60 ? m + 1 : m}:${String(s % 60).padStart(2, '0')}`; $('hTime').className = tLeft < 15 ? 'hot' : '';
  const tk = world.chars.filter(c => c.taker), hs = world.chars.filter(c => c.host);
  $('hTak').textContent = `คนร้ายเหลือ ${tk.filter(c => !c.down).length}/${tk.length}`; $('hHos').textContent = `ตัวประกันปลอดภัย ${R.saved}/${hs.length}`; const tr = truck(); $('hObj').textContent = tr ? tr.done ? 'รถบรรทุกหยุดแล้ว' : `รถบรรทุกถึงเรือใน ${Math.max(0, Math.ceil(58 - truckT))} วิ` : blackout > 0 ? `คนร้ายชะงัก ${Math.ceil(blackout)} วิ` : '';
  $('hScore').textContent = fmt(total(R)); $('hAmmo').textContent = reloading ? 'กำลังบรรจุ' : `${ammo} / ${cap()}`; $('hZoom').textContent = scoped ? `ซูม ${mag.toFixed(0)}×` : 'คลิกเพื่อเข้าสโคป';
  $('breath').firstChild.style.width = breath * 100 + '%'; $('breath').firstChild.style.background = winded > 0 ? 'var(--red)' : '';
  if (hc++ % 4 === 0) { const d = V(0, 0, -1).applyQuaternion(cam.quaternion); let L = boxHit(cam.position, d, 900); R.rng = L < 900 ? L : 0; }
  const D = R.rng || ms.d, [el, wi] = hold(D, wind); $('hRng').textContent = R.rng ? Math.round(R.rng) + ' ม.' : '–'; $('hEl').textContent = (el > .05 ? '▲ ' : el < -.05 ? '▼ ' : '') + mil(el); $('hWi').textContent = Math.abs(wi) < .05 ? '0.0 mil' : (wi > 0 ? '◀ ' : '▶ ') + mil(wi);
  $('hWind').textContent = Math.abs(wind).toFixed(1) + ' ม./วิ'; $('hArr').style.transform = wind < 0 ? 'scaleX(-1)' : ''; $('hArr').style.opacity = ms.wind ? 1 : 0;
  $('hpb').firstChild.style.width = hp + '%'; $('hpb').className = hp < 45 ? 'low' : ''; $('hTh').textContent = heat ? `ความร้อน ${Math.round(batt * 100)}%` : ''; $('thb').hidden = !heat;
  if (fxs.intel) { const l = alive(), w = $('intel'); while (w.children.length < l.length) w.append(document.createElement('i')); while (w.children.length > l.length) w.lastChild.remove(); l.forEach((c, i) => { const v = People.headPos(c).project(cam), e = w.children[i]; e.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight - 24}px)`; e.style.opacity = v.z < 1 && scoped ? 1 : 0; }); }
  if (scoped) { const k = ppm(); $('dot').style.transform = `translate(${wi * k}px,${el * k}px)`; }
  else { const l = [...world.spots.map(p => ({ p: p.pos, c: p.t.kind === 'friend' ? 'friend' : p.t.down ? 'done' : '' })), ...world.objs.map(q => ({ p: q.pos, c: q.done ? 'done' : 'obj' }))]; if ($('marks').children.length !== l.length) $('marks').innerHTML = l.map(() => '<i></i>').join(''); l.forEach((p, i) => { const v = p.p.clone().project(cam), e = $('marks').children[i]; e.style.transform = `translate(${(v.x + 1) / 2 * innerWidth}px,${(1 - v.y) / 2 * innerHeight}px)`; e.className = p.c; e.style.opacity = v.z < 1 && duckK < .4 ? 1 : 0; }); }
}

/* ---------- คะแนนและการแข่ง ---------- */
const bonus = r => r.clear ? r.left * 2 : 0, total = r => Math.max(0, (r.aim + r.saved * 100 + r.bonus + bonus(r) + r.dodge * 5) * r.mul - r.pen);
function load(i) { for (const p of puffs.splice(0)) scene.remove(p.m); world?.dispose(); ms = MIS[i]; world = World.build(scene, gl, ms); gl.toneMappingExposure = ms.env.exp; }
const gauss = r => (r() + r() + r() + r() - 2) * .9;
function newCup(n) {
  audio(); cup = { i: 0, p: 0, seed: Date.now() % 1e9, ent: [...Array.from({ length: n }, (_, k) => ({ n: n > 1 ? 'ผู้เล่น ' + (k + 1) : 'คุณ', me: 1, pts: [], runs: [] })), ...RIV.map(([a, s]) => ({ n: a, s, pts: [], runs: [] }))] }; brief();
}
function panel(h) { $('menu').hidden = true; $('panel').hidden = false; $('panel').innerHTML = `<div class="card">${h}</div>`; $('panel').className = 'scr'; $('hud').hidden = $('touch').hidden = $('sub').hidden = true; $('marks').innerHTML = ''; $('ui').hidden = false; $('ui').scrollTop = 0; $('panel').querySelector('button')?.focus({ preventScroll: true }); }
function toMenu() { state = 'menu'; cup = null; $('panel').hidden = true; $('menu').hidden = false; $('ui').hidden = false; $('hud').hidden = $('touch').hidden = true; load(2); reset(); best(); Sound.place(null); }
function reset() { scoped = false; for (const b of inc.splice(0)) scene.remove(b.m); duckB = heat = false; duckK = 0; wasSc = false; ex = null; hp = 100; shake = 0; $('intel').innerHTML = ''; $('thb').hidden = $('thr').hidden = true; $('hm').style.opacity = $('hurt').style.opacity = 0; detT = truckT = blackout = 0; gun.rotation.set(0, .035, 0); gun.position.set(.2, -.24, -.62); world.nest.visible = false; cine = null; bul = null; tScale = 1; endT = 0; gun.visible = true; slugM.visible = false; lens(); }
const best = () => { const b = store.get('best', 0); const k = rank(), nx = RANK[RANK.indexOf(k) + 1]; $('best').textContent = `ยศ ${k[1]}${nx ? ` อีก ${fmt(nx[0] - bank.xp)} แต้มเลื่อนยศ` : ''} เงิน ${fmt(bank.cash)} บาท${b ? ` สถิติโหมดแข่ง ${fmt(b)}` : ''}`; const n = Math.min(prog().length, 4); $('b0').textContent = prog().length > 4 ? 'เลือกบท' : n ? `เล่นต่อ บทที่ ${n + 1}` : 'เริ่มเนื้อเรื่อง'; };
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
function scene1(l, a, b, next) { state = 'cut'; Sound.place(ms.place); cutS = { l, i: -1, t: 0, d: 0, next }; $('ui').hidden = true; $('hud').hidden = $('touch').hidden = true; $('marks').innerHTML = ''; $('call').style.opacity = 0; $('cut').hidden = false; $('cT').innerHTML = `<small></small><strong></strong>`; $('cT').children[0].textContent = a; $('cT').children[1].textContent = b; $('cT').hidden = !a; gun.visible = false; world.nest.visible = true; nextLine(); }
function nextLine() { const c = cutS; if (++c.i >= c.l.length) return endCut(); if (c.i) $('cT').hidden = true; const [, w, t] = c.l[c.i]; c.t = 0; c.d = Math.max(3.2, 1.8 + t.length * .062); const ch = f => world.chars.find(f); c.sp = w === 'sila' ? ch(x => x.kind === 'boss') : w === 'mek' ? ch(x => x.kind === 'friend') : w === 'napha' || w === 'tel' ? ch(x => x.host && x.captor.spot.w) : null; if (!c.i) S.title(); say(w, t); if (voiced) c.d = 14; if (!w) $('sub').hidden = false; }
function endCut() { const n = cutS.next; Sound.hush(); voiced = false; cutS = null; $('cut').hidden = true; $('sub').hidden = true; talk = 0; world.nest.visible = false; gun.visible = true; state = 'brief'; n(); }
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
  $('pGo').onclick = () => cup.story && ms.talk ? nego() : armory(); $('pX').onclick = toMenu; fxs = {};
}
/* ---------- เจรจา: เลือกหนึ่งข้อก่อนหมดเวลา ---------- */
let negoT = 0;
function nego() {
  const k = ms.talk; state = 'brief'; fxs = {}; clearInterval(negoT);
  panel(`<h2>สายจากคนร้าย</h2><p class="say"><b>${CAST[k.who]}</b>${k.t}</p><div class="tm"><i></i></div><div class="choice">${k.o.map((o, i) => `<button type="button" data-o="${i}">${o.t}</button>`).join('')}</div>`); S.radio(); Sound.speak(k.who, k.t);
  const t0 = performance.now(), N = 18; let n = N; negoT = setInterval(() => { const l = N - (performance.now() - t0) / 1000, b = $('panel').querySelector('.tm i'); if (!b) return clearInterval(negoT); b.style.width = l / N * 100 + '%'; if (Math.ceil(l) !== n) { n = Math.ceil(l); if (n < 6) S.tick(n < 3); } if (l <= 0) pick(null); }, 100);
  const pick = o => { clearInterval(negoT); fxs = o ? { ...o.fx } : {}; const r = o ? o.r : 'ไม่ตอบเหรอ งั้นก็ไม่ต้องคุยกันแล้ว'; panel(`<h2>สายจากคนร้าย</h2><p class="say"><b>${CAST[k.who]}</b>${r}</p><p class="ef">${o ? 'ผล: ' + o.e : 'ผล: ไม่มีอะไรเปลี่ยน'}</p><div class="row"><button class="go" id="pGo" type="button">เลือกปืน</button></div>`); S.radio(); Sound.speak(k.who, r); $('pGo').onclick = armory; };
  for (const b of $('panel').querySelectorAll('[data-o]')) b.onclick = () => pick(k.o[+b.dataset.o]);
}
/* ---------- คลังอัปเกรดและเหรียญ ---------- */
function shop(back = toMenu) {
  audio(); if (state === 'menu') state = 'brief'; const k = rank(), nx = RANK[RANK.indexOf(k) + 1];
  panel(`<div><h2>ยศและอัปเกรด</h2><p>${k[1]} ${fmt(bank.xp)} แต้ม${nx ? ` อีก ${fmt(nx[0] - bank.xp)} แต้มเป็น${nx[1]}` : ''}</p></div><p class="cash">เงิน <b>${fmt(bank.cash)}</b> บาท</p><ul class="shop">${UPG.map(u => { const l = up(u.id), c = u.c[l]; return `<li><div><b>${u.n}</b><span>${u.d}</span></div><em role="img" aria-label="ระดับ ${l} จาก 3">${'■'.repeat(l)}<i>${'■'.repeat(3 - l)}</i></em><button type="button" data-u="${u.id}" ${!c || c > bank.cash ? 'disabled' : ''}>${c ? fmt(c) + ' บาท' : 'เต็มแล้ว'}</button></li>`; }).join('')}</ul>
  <h3>เหรียญ ${bank.med.length}/${Object.keys(MED).length}</h3><ul class="med">${Object.entries(MED).map(([i, [n, d]]) => `<li class="${bank.med.includes(i) ? 'on' : ''}"><b>${n}</b><span>${d}</span></li>`).join('')}</ul><div class="row"><button class="go" id="pX" type="button">เสร็จแล้ว</button></div>`);
  for (const b of $('panel').querySelectorAll('[data-u]')) b.onclick = () => { const u = UPG.find(u => u.id === b.dataset.u), c = u.c[up(u.id)]; if (!c || c > bank.cash) return; bank.cash -= c; bank.up[u.id] = up(u.id) + 1; saveBank(); S.buy(); const y = $('ui').scrollTop; shop(back); $('ui').scrollTop = y; }; $('pX').onclick = back;
}
function award(pts, ok) {
  const a = rank(), c = Math.round(pts / 2); bank.xp += pts; bank.cash += c; saveBank();
  if (ok) { if (!R.miss) medal('clean'); if (!alarm) medal('ghost'); if (R.fired > 5 && !R.dmg) medal('iron'); if (diff() === DIFF.hard) medal('hard'); if (cup.story && cup.i === 4) medal('end'); }
  const b = rank(); return `<p class="ef">ได้ ${fmt(c)} บาท และ ${fmt(pts)} แต้มยศ${a !== b ? ` เลื่อนยศเป็น${b[1]}` : ''}${bank.med.length > R.med0 ? ` เหรียญใหม่: ${bank.med.slice(R.med0).map(k => MED[k][0]).join(', ')}` : ''}</p>`;
}
/* ---------- คลังปืน ---------- */
function swap(g) { G = g; store.set('gun', g.id); cam.remove(gun); gun = World.rifle(g.look); cam.add(gun); }
const BAR = [['ความเร็วกระสุน', g => (g.v0 - 450) / 480], ['ความแม่น', g => 1 - g.spread / .15], ['ความนิ่ง', g => 1.75 - g.sway], ['ยิงซ้ำ', g => 1.12 - g.bolt / 1.9], ['ต้านลม', g => 1.35 - g.kw]];
function armory() {
  state = 'arm'; clock = 0; lens(); const [el, wi] = [...hold(ms.d, ms.wind)];
  panel(`<h2>เลือกปืน</h2><div class="guns" role="radiogroup" aria-label="ปืน">${GUNS.map(g => `<button type="button" role="radio" aria-checked="${g === G}" data-g="${g.id}"><b>${g.name}</b><span>${g.kind}</span></button>`).join('')}</div>
  <div><p>${G.info}</p><dl class="bars">${BAR.map(([n, f]) => `<dt>${n}</dt><dd><i style="width:${Math.max(6, Math.min(1, f(G)) * 100).toFixed(0)}%"></i></dd>`).join('')}</dl></div>
  <p>จุ ${cap()} นัด ซูมสูงสุด ${G.zmax}× ที่ ${ms.d} ม. ต้องยกเผื่อ ${mil(el)}${ms.wind ? ` และเผื่อลมไปทาง${wi > 0 ? 'ซ้าย' : 'ขวา'} ${mil(wi)}` : ''}${$('sA').checked ? ' จุดแดงในสโคปคำนวณให้แล้ว' : ''}</p>
  <div class="row"><button class="go" id="pGo" type="button">เข้าประจำจุด</button><button id="pX" type="button">ย้อนกลับ</button></div>`);
  $('panel').className = 'scr arm'; $('pGo').focus({ preventScroll: true }); for (const b of $('panel').querySelectorAll('[data-g]')) b.onclick = () => { const c = clock; swap(GUNS.find(g => g.id === b.dataset.g)); S.scope(); armory(); clock = c; $('panel').querySelector(`[data-g=${G.id}]`).focus({ preventScroll: true }); };
  $('pGo').onclick = begin; $('pX').onclick = brief;
}
function begin() {
  audio(); Sound.hush(); Sound.place(ms.place); clearInterval(negoT); if (!cup.story) fxs = {}; lock(); state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; $('feed').innerHTML = ''; $('call').style.opacity = 0; shoutAt.t = 0;
  yaw = 0; pitch = -.06; mag = Math.min(G.zmax, ms.d / 8); ammo = cap(); busy = 0; reloading = false; breath = 1; winded = 0; rec = recV = 0; alarm = false; holdB = false; tLeft = ms.time + (fxs.time || 0); volley = exT = 0; regen = 0; batt = 1; clock = cup.i * 3;
  R = { shots: 0, hits: 0, takers: 0, saved: 0, lost: 0, miss: 0, aim: 0, pen: 0, bonus: 0, left: 0, clear: false, mul: ($('sA').checked ? 1 : 1.2) * diff().mul * (fxs.mul || 1), streak: 0, dmg: 0, dodge: 0, fired: 0, med0: bank.med.length, log: [], rings: [], ev: [] };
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
const sheet = (st, hs, pts) => `<div class="two">${plot(R.log)}<table><tr><td>ความแม่น ${R.hits} จาก ${R.shots} นัด${st.err != null ? ` คลาดเฉลี่ย ${st.err.toFixed(1)} ซม.` : ''}</td><td>${fmt(R.aim)}</td></tr><tr><td>ตัวประกันปลอดภัย ${R.saved}/${hs}</td><td>${fmt(R.saved * 100)}</td></tr>${R.bonus ? `<tr><td>เป้าหมายพิเศษ</td><td>${fmt(R.bonus)}</td></tr>` : ''}<tr><td>เวลาเหลือ ${Math.floor(R.left)} วิ</td><td>${fmt(bonus(R))}</td></tr>${Math.abs(R.mul - 1) > .01 ? `<tr><td>ตัวคูณความยาก</td><td>×${R.mul.toFixed(2)}</td></tr>` : ''}<tr><td>หักคะแนน พลาด ${R.miss} โดนตัวประกัน ${R.lost}</td><td>${R.pen ? '−' + fmt(R.pen) : 0}</td></tr><tr class="sum"><td>คะแนนภารกิจ</td><td>${fmt(pts)}</td></tr></table></div>`;
function storyEnd() {
  document.exitPointerLock?.(); const i = cup.i, hs = ms.spots.filter(s => s.h).length, ok = R.clear && !R.lost, st = stat([R]), pts = Math.round(total(R)), aw = award(pts, ok); reset();
  if (!ok) { state = 'result'; panel(`<h2>ภารกิจล้มเหลว</h2><p>${R.fail || 'ช่วยตัวประกันได้ไม่ครบ'}</p>${sheet(st, hs, pts)}${aw}<div class="row"><button class="go" id="pN" type="button">ลองใหม่</button><button id="pU" type="button">อัปเกรด</button><button id="pX" type="button">เลือกบท</button></div>`); $('pN').onclick = () => { load(i); brief(); }; $('pU').onclick = () => shop(() => { load(i); brief(); }); $('pX').onclick = chapters; return; }
  const star = 1 + (R.miss === 0) + (st.head >= Math.ceil(ms.spots.filter(s => !s.friend).length * .75)), g = prog(); g[i] = Math.max(g[i] || 0, star); store.set('prog', g); const log = R; load(i);
  scene1(ms.close, '', '', () => { R = log; state = 'result'; panel(`<h2>${i === 4 ? 'จบบริบูรณ์' : `ผ่านบทที่ ${i + 1}`} ${STAR(star)}</h2><p>ดาวที่ 1 ผ่านภารกิจ ดาวที่ 2 ไม่ยิงพลาดเลย ดาวที่ 3 เข้าหัวอย่างน้อย 75%</p>${sheet(st, hs, pts)}${aw}<div class="row"><button class="go" id="pN" type="button">${i === 4 ? 'เลือกบท' : 'บทต่อไป'}</button><button id="pU" type="button">อัปเกรด</button><button id="pR2" type="button">เล่นบทนี้อีกครั้ง</button><button id="pX" type="button">หน้าแรก</button></div>`); $('pN').onclick = () => i === 4 ? chapters() : story(i + 1); $('pU').onclick = () => shop(chapters); $('pR2').onclick = () => { load(i); brief(); }; $('pX').onclick = toMenu; });
}
function finish() {
  if (cup.story) return storyEnd();
  state = 'result'; document.exitPointerLock?.(); const e = cup.ent[cup.p], pts = Math.round(total(R)); e.pts[cup.i] = pts; e.runs[cup.i] = R; delete R.ev; const aw = award(pts, R.clear && !R.lost); reset();
  const st = stat([R]), hs = ms.spots.filter(s => s.h).length, two = cup.ent[1]?.me, more = two && cup.p === 0; const [, bd] = board(x => sum(x.pts)); const last = cup.i === 4 && !more;
  panel(`<h2>${R.clear ? R.saved === hs ? 'ช่วยตัวประกันได้ครบ' : 'คนร้ายหมดแล้ว แต่ช่วยได้ไม่ครบ' : R.fail}</h2>
  ${sheet(st, hs, pts)}${aw}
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
function pause() { if (state !== 'play' || cine) return; holdB = false; duck(false); Sound.hush(); panel(`<h2>พักการแข่ง</h2><p>เวลาหยุดนิ่ง</p><div class="row"><button class="go" id="pR" type="button">เล่นต่อ</button><button id="pX" type="button">เลิกแข่ง</button></div>`); state = 'pause'; $('pR').onclick = () => { state = 'play'; $('ui').hidden = true; $('hud').hidden = false; $('touch').hidden = !touchy; document.activeElement?.blur(); lens(); lock(); gyro.last = null; }; $('pX').onclick = toMenu; }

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
addEventListener('keydown', e => { if (state === 'cut') { if (!e.repeat) { if (e.code === 'Escape') endCut(); else if (/Space|Enter/.test(e.code)) { e.preventDefault(); nextLine(); } } return; } if (state !== 'play') { if (state === 'pause' && e.code === 'Escape' && !e.repeat) $('pR').click(); return; } keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) e.preventDefault(); if (e.repeat) return; if (e.key === 'Shift') { holdB = true; if (scoped) S.inhale(); } if (e.code === 'KeyC') duck(true); if (e.code === 'KeyT') thermal(); if (e.code === 'KeyR') reload(); if (e.code === 'Space') fire(); if (e.code === 'KeyF') setScope(!scoped); if (e.code === 'KeyE') zoom(1.25); if (e.code === 'KeyQ') zoom(.8); if (e.code === 'Escape' || e.code === 'KeyP') { document.exitPointerLock?.(); pause(); } });
addEventListener('keyup', e => { keys[e.code] = 0; if (e.key === 'Shift' && holdB) { holdB = false; if (scoped) S.exhale(); } if (e.code === 'KeyC') duck(false); });
addEventListener('blur', () => { for (const k in keys) keys[k] = 0; holdB = false; duck(false); if (!endT) pause(); });
let tid = null, tx, ty;
$('gl').addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { touchy = false; $('touch').hidden = true; return; } touchy = true; if (state === 'play') { $('touch').hidden = false; tid = e.pointerId; tx = e.clientX; ty = e.clientY; } });
addEventListener('pointermove', e => { if (e.pointerId !== tid) return; turn((e.clientX - tx) * 1.3, (e.clientY - ty) * 1.3); tx = e.clientX; ty = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === tid) tid = null; });
const tap = (i, f, u) => { $(i).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); if (u) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) $(i).addEventListener(n, u); };
tap('tFire', fire); tap('tScope', () => setScope(!scoped)); tap('tZi', () => zoom(1.25)); tap('tZo', () => zoom(.8)); tap('tHold', () => holdB = true, () => holdB = false); tap('tPause', pause); tap('tDuck', () => duck(true), () => duck(false)); tap('tTh', thermal);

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
const OPT = ['sQ', 'sS', 'sG', 'sA', 'sC', 'sV', 'sD', 'sM', 'sN']; const sv = store.get('set', {}); if (calm) $('sC').checked = false;
for (const i of OPT) { const e = $(i), c = e.type === 'checkbox'; if (i in sv) c ? e.checked = sv[i] : e.value = sv[i]; e.addEventListener('change', () => { store.set('set', Object.fromEntries(OPT.map(k => [k, $(k).type === 'checkbox' ? $(k).checked : $(k).value]))); vol(); if (i === 'sQ' && gl) { auto = 1; size(); } }); }
async function boot(d) {
  if (!T) return fail('โหลดไลบรารีภาพสามมิติไม่สำเร็จ ลองรีเฟรชหน้านี้');
  try { gl = new T.WebGLRenderer({ canvas: $('gl'), antialias: true, powerPreference: 'high-performance' }); } catch { return fail('เบราว์เซอร์นี้เปิด WebGL ไม่ได้ ลองเปิดการเร่งด้วยฮาร์ดแวร์'); }
  gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.toneMapping = T.ACESFilmicToneMapping;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(50, 1, .2, 3000); scene.add(cam); fx = FX(T); gun = World.rifle(G.look); gun.rotation.y = .035; gun.position.set(.2, -.24, -.62); cam.add(gun); armL = new T.PointLight(0xfff0dd, 0, 6, 1.5); armL.position.set(-.3, .8, -.6); cam.add(armL); slugM = World.slug(); scene.add(slugM); setupWar();
  try { await Promise.race([document.fonts.load('700 40px "Chakra Petch"', 'ธนาคาร'), new Promise(r => setTimeout(r, 1500))]); } catch {}
  await People.warm(window.__Q || (touchy ? 1.55 : 1.1), k => $('b0').textContent = `กำลังปั้นตัวละคร ${Math.round(k * 100)}%`);
  load(2); size(); best(); addEventListener('resize', size); $('b0').disabled = $('b1').disabled = $('b2').disabled = false; $('b0').onclick = () => { const n = prog().length; n > 4 ? chapters() : story(n); }; $('bC').onclick = chapters; $('bU').onclick = () => shop(); $('b1').onclick = () => newCup(1); $('b2').onclick = () => newCup(2);
  if (d?.cup && !d.cup.done) { cup = d.cup; if (cup.story) load(cup.i); brief(); }
  requestAnimationFrame(loop);
}
const hot = window.claude?.hot; hot?.snapshot?.(() => { if (!cup) return {}; const c = JSON.parse(JSON.stringify(cup)); if (c.story) return state === 'play' || state === 'brief' || state === 'arm' ? { cup: c } : {}; if (state === 'result') { if (c.ent[1]?.me && c.p === 0) c.p = 1; else { c.p = 0; c.i++; } if (c.i > 4) return {}; } return { cup: c }; });
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});

/* จุดต่อสำหรับทดสอบอัตโนมัติ */
window.__game = { duck, thermal, shop, nego, head: c => People.headPos(c), hurt, bank, get s() { return { hp, alarm, inc, ex, fxs, detT, duckK, state, ms, world, R, cup, cam, wind, tLeft, cine, bul, scoped, mag, ammo, yaw, pitch, gyro, G }; }, aim(y, p) { yaw = y; pitch = p; }, still() { sway = 0; swT = 0; }, step(n, dt = 1 / 60) { for (let i = 0; i < n; i++) tick(dt); }, draw, fire, setScope, zoom, hold, GUNS, swap, story, load, seek(n, t = 1.6) { while (cutS.i < n) nextLine(); cutS.t = t; } };
}
