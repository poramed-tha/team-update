// มินิเกมกลางการต่อสู้: ต้านท่าไม้ตาย (จับจังหวะ) และปะทะพลัง (รัวปุ่ม / กดตราให้ครบ)
// ส่วนกติกาอยู่ใน Fight ส่วนหน้าจออยู่ใน DuelUI
const DUEL_LV = { res: [1.05, .86, .74, .62], ease: [1, .55, 2.4, 1.6], ok: .095, perf: .04, tug: 3.4, seq: 6 };
Object.assign(Fight.prototype, {
  human(f) { return !this.opt.auto && (!!this.opt.two || f === this.a); },
  skill(f) { const a = this.ai.find(a => a.f === f); return a ? a.x != null ? .8 + a.x * .2 : a.k : .4; },
  openDuel(k, f, lead) {
    const d = f.foe, D = this.duel = { k, f, d, t: -lead, p: .5, i: 0, hit: 0, perf: 0, log: [], n: [0, 0], lock: [0, 0], last: [-9, -9], gap: 0, end: 0 };
    for (const x of [f, d]) { x.mv = 0; x.face(); x.blk = false; x.buf = null; x.v = 0; } this.focus = null; this.slow = 1; this.stop = 0; this.q = this.q.filter(() => false);
    const c = [this.a, this.b].map(x => x === f || k !== 'res' ? (x.s && x.s.c) || x.h.fx : '#8fe9ff'); D.fx = FX.link(c[0], c[1], k !== 'res'); this.emit('duel', D); return D;
  },
  // ---------- ต้านท่าไม้ตาย ----------
  startRes(f) {
    // ยังไม่แสดงท่า: ฝ่ายรับต้องต้านก่อน ต้านไม่ครบจึงปล่อยท่า (fire) พร้อมฉากท่าไม้ตาย
    const d = f.foe; d.rs = 1; if (d.dead || f.dead || this.over) return f.fire();
    if (!this.human(d)) { const r = this.rng(), k = this.opt.train ? 0 : this.skill(d); if (r < k * .22) return this.reflect(f); if (r < k * .6) { d.rs = .7; this.emit('word', { f: d, w: 'ต้านได้บางส่วน', c: '#8fe9ff' }); d.sfx('block'); } return f.fire(); }
    const D = this.openDuel('res', f, .8), h = this.human(f) ? .35 : this.skill(f); D.T = DUEL_LV.res.map(t => t * (1.08 - h * .24) * (.86 + this.rng() * .3)); D.ez = DUEL_LV.ease.slice().sort(() => this.rng() - .5); D.ok = DUEL_LV.ok * (1.08 - h * .2); D.bt = 0; D.u = .62; D.p = d === this.b ? D.u : 1 - D.u;
  },
  resStep(raw) {
    const D = this.duel; if (D.end) { D.end -= raw; if (D.end <= 0) this.endRes(); return; }
    if (D.t < 0) return; if (D.gap > 0) { D.gap -= raw; return; } D.bt += raw; if (D.bt > D.T[D.i] + D.ok) this.resHit(0);
  },
  resHit(q) { // q: 0 พลาด 1 ได้ 2 เป๊ะ
    const D = this.duel; D.log.push(q); if (q) { D.hit++; if (q === 2) D.perf++; } D.u += q ? -.15 : .09; D.i++; D.bt = 0; D.gap = .18 + this.rng() * .3; this.shake = q ? .25 : .6; Snd.play(q ? 'parry' : 'heavy', { x: D.d.x }); if (q) { this.emit('voice', { f: D.d, k: 'a' }); D.d.m.glow.set('#6ad8ff').multiplyScalar(.5); } else D.d.m.flash = .5; this.emit('duelHit', q); if (D.i >= D.T.length) { D.end = .55; D.u = D.hit === D.T.length ? .02 : D.hit > 1 ? D.u : .97; }
  },
  endRes() {
    const { f, d, hit, T } = this.duel; this.closeDuel(); if (hit === T.length) return this.reflect(f, 1);
    d.rs = [1, 1, .85, .65][hit]; this.emit('word', { f: d, w: hit === 3 ? 'เกือบต้านได้!' : 'ต้านไม่อยู่!', c: hit === 3 ? '#8fe9ff' : '#ff9a7a' }); f.fire();
  },
  // ต้านสำเร็จ: ท่าไม้ตายถูกยกเลิก ไม่มีฉากแสดงท่า พลังสะท้อนกลับไปหาผู้ใช้
  reflect(f, me) {
    const d = f.foe; if (me) this.cnt.res = (this.cnt.res || 0) + 1; f.set('idle'); d.power(60); d.inv = .4; this.slow = .35; const a = d.m.world('ch'), b = f.m.world('ch'); FX.beam(a, b, '#8fe9ff', .4, .24); FX.ring(V().set(f.x, .05, 0), '#8fe9ff', 5); this.shake = 1; this.flash = '#8fe9ff'; Snd.play('boom'); f.hitBy(d, 3, { kind: 'sp', end: 1, sure: 1 }); this.emit('word', { f: d, w: 'สะท้อนกลับ!', c: '#8fe9ff' });
  },
  // ---------- ปะทะพลัง ----------
  startClash(f, g) { // f ใช้สกิลก่อน g สวน
    this.pend = null; const D = this.openDuel(this.nextClash || (this.lastClash ? (this.lastClash === 'tug' ? 'seq' : 'tug') : this.rng() < .5 ? 'tug' : 'seq'), f, .95); this.lastClash = D.k; this.nextClash = 0; this.cnt.clash = (this.cnt.clash || 0) + 1; Snd.play('boom'); this.shake = 1; this.flash = '#ffffff';
    D.seq = Array.from({ length: 6 }, () => this.rng() * 3 | 0); D.seq.forEach((s, i, A) => { if (i > 1 && s === A[i - 1] && s === A[i - 2]) A[i] = (s + 1) % 3; });
    D.rt = [this.a, this.b].map(x => { const k = this.skill(x); return this.human(x) ? 0 : D.k === 'tug' ? (3.3 + k * 5.6 + (x.n - x.foe.n) * .4) * (.88 + this.rng() * .24) : 1 / ((.8 - k * .4 - (x.n - x.foe.n) * .03) * (.9 + this.rng() * .2)); });
  },
  clashStep(raw) {
    const D = this.duel; if (D.end) { D.end -= raw; if (D.end <= 0) this.endClash(); return; } if (D.t < 0) return;
    [this.a, this.b].forEach((x, i) => { D.lock[i] = Math.max(0, D.lock[i] - raw); if (D.rt[i]) { D.n[i] += D.rt[i] * raw * (.75 + .5 * this.rng()); } });
    const [x, y] = D.n; if (D.k === 'tug') { D.p = .5 + (x - y) * .042; const T = D.t >= DUEL_LV.tug; if (D.p >= .94 || D.p <= .06 || T) this.clashWin(D.p === .5 ? this.rng() < .5 : D.p > .5); }
    else { D.p = .5 + (Math.min(6, x) - Math.min(6, y)) * .07; if (x >= 6 || y >= 6 || D.t >= DUEL_LV.seq) this.clashWin(x === y ? this.rng() < .5 : x > y); }
  },
  clashWin(a) { const D = this.duel; D.w = a ? this.a : this.b; D.end = .6; D.p = a ? .97 : .03; Snd.play('cineBoom', { el: D.w.h.el, id: D.w.h.id, w: D.w.h.wp }); this.shake = .9; this.emit('duelWin', D.w); },
  endClash() {
    const { w } = this.duel, l = w.foe; this.closeDuel(); if (this.human(w) || this.opt.two) this.cnt.cwin = (this.cnt.cwin || 0) + (w === this.a ? 1 : 0); l.set('idle'); l.power(l.n * 50); l.set('stun', { dur: w.n === 3 ? 3 : 1.6 }); l.rs = 1; w.won = 1; this.flash = w.h.fx; this.slow = .5;
    if (!w.fired) { w.fire(); } else { w.t = w.cast; } this.emit('word', { f: w, w: 'ชนะปะทะ!', c: '#ffd76a' });
  },
  closeDuel() { const D = this.duel; if (!D) return; D.fx.end(); this.duel = null; for (const f of [this.a, this.b]) { f.y = 0; f.vy = 0; f.m.glow.set(0, 0, 0); if (f.st !== 'sp') f.set('idle', { v: 0 }); } this.emit('duelEnd'); },
  // ลานฝึก: เรียกมินิเกมมาซ้อมได้ทันที
  demo(k) { const { a, b } = this; if (this.duel || this.cine || this.pend || this.over || a.st === 'sp' || b.st === 'sp') return; for (const f of [a, b]) { f.set('idle', { v: 0 }); f.y = 0; f.vy = 0; f.pow = 300; } if (k === 'res') return b.special(3); this.nextClash = k; b.special(2); this.ev = this.ev.filter(e => e[0] !== 'special'); a.special(2); },
  // who: 0/1, c: ปุ่มที่กด
  tap(who, c) {
    const D = this.duel; if (!D || D.t < 0 || D.end) return; const f = who ? this.b : this.a; if (!this.human(f)) return;
    if (D.k === 'res') { if (f !== D.d || D.gap > 0) return; const e = Math.abs(D.bt - D.T[D.i]); if (D.bt < .12) return; this.resHit(e <= DUEL_LV.perf ? 2 : e <= D.ok ? 1 : 0); return; }
    if (D.k === 'tug') { if (D.t - D.last[who] < .04) return; D.last[who] = D.t; D.n[who]++; Snd.play('swing', { x: f.x }); f.m.glow.set(f.h.fx).multiplyScalar(.6); this.shake = Math.max(this.shake, .12); this.emit('duelTap', who); return; }
    const b = { light: 0, heavy: 1, sp: 2, sp1: 2, sp2: 2, sp3: 2, low: 0, launch: 1 }[c]; if (b === undefined || D.lock[who]) return; if (b === D.seq[D.n[who]]) { D.n[who]++; Snd.play('chime', { x: f.x }); } else { D.lock[who] = .45; Snd.play('block', { x: f.x }); } this.emit('duelTap', who);
  },
  duelStep(raw) {
    const D = this.duel; D.t += raw; if (D.k === 'res') { this.resStep(raw); if (this.duel) { const P = D.d === this.b ? D.u : 1 - D.u; D.p += (P - D.p) * Math.min(1, raw * 9); } } else this.clashStep(raw); if (!this.duel) return;
    const A = this.a, B = this.b, sg = B.x < A.x ? -1 : 1, need = 3.3 - Math.abs(B.x - A.x); A.z *= Math.exp(-raw * 8); B.z *= Math.exp(-raw * 8); this.pdt = raw; if (need > .01) { const s = Math.min(need, raw * 9) / 2 * sg; A.x -= s; B.x += s; } // ถอยให้มีที่ปะทะพลัง
    for (const f of [A, B]) { f.y = Math.max(0, f.y - raw * 6); f.m.lift = f.y / f.m.B.h; f.m.gv = 0; for (const k of 'rgb') f.m.glow[k] *= Math.exp(-raw * 6); const w = f.h.wp, atk = D.k !== 'res' || f === D.f; f.m.update(raw, D.k === 'res' && !atk ? POSES.block : f.h.id === 'chang' ? POSES.cast : w === 'flute' ? POSES.flute : w === 'bow' ? POSES.draw : POSES.cast); }
    this.place(); const a = A.m.world('ch'), b = B.m.world('ch'); a.x += .35 * sg; b.x -= .35 * sg; a.z = b.z = .1; a.y = b.y = (a.y + b.y) / 2; D.pv = (D.pv === undefined ? D.p : D.pv + (D.p - D.pv) * Math.min(1, raw * 14)); D.fx.set(a, b, Math.min(.98, Math.max(.02, D.pv)), this.clock);
  },
});
// ---------- หน้าจอมินิเกม ----------
const DuelUI = (() => {
  const SY = ['<path d="M32 6 58 54H6z"/>', '<circle cx="32" cy="32" r="25"/>', '<path d="M32 3 61 32 32 61 3 32z"/>'], CO = ['#ff7a6a', '#ffd04a', '#6ad8ff'], sv = d => `<svg viewBox="0 0 64 64" aria-hidden="true">${d}</svg>`; let el = null, F = null, D = null, Z = [];
  const TX = { res: ['ต้านท่าไม้ตาย!', 'แตะตอนวงทับกันให้ครบ 4 ครั้ง'], tug: ['ปะทะพลัง!', 'รัวปุ่มให้เร็วกว่าคู่ต่อสู้'], seq: ['ปะทะพลัง!', 'กดตราตามลำดับให้ครบก่อน'] }, KB = [['J', 'K', 'L'], ['F', 'G', 'H'], [',', '.', '/']];
  const near = (a, b) => [1, 3, 5].reduce((n, i) => n + Math.abs(parseInt(a.substr(i, 2), 16) - parseInt(b.substr(i, 2), 16)), 0) < 130; // สีใกล้กันเกินไป แถบจะแยกฝั่งไม่ออก
  function open(fight, d, seen) {
    close(); F = fight; D = d; const two = F.opt.two, hu = [F.a, F.b].map(f => F.human(f)), who = d.k === 'res' ? [d.d === F.b ? 1 : 0] : [0, 1].filter(i => hu[i]); if (!seen) d.t -= 1.1; // ครั้งแรกให้เวลาอ่าน
    el = document.createElement('div'); el.className = 'duel ' + d.k; el.innerHTML = `<div class="dt"><b class="i">${TX[d.k][0]}</b><span>${TX[d.k][1]}</span></div>` + (d.k === 'res' ? '' : `<div class="db" style="--a:${F.a.h.fx};--b:${near(F.a.h.fx, F.b.h.fx) ? '#ff6a5a' : F.b.h.fx}"><i></i><em></em></div>`) + who.map(w => {
      const kb = KB[two ? w + 1 : 0], cls = two ? (w ? ' r' : ' l') : ''; return `<div class="dz${cls}" data-w="${w}">` + (d.k === 'res' ? `<div class="rg"><i class="tg"></i><i class="rn"></i><b>${sv(GLB)}</b></div><div class="pp">${'<i></i>'.repeat(d.T.length)}</div><small>${two ? `แตะฝั่ง ${w + 1}P` : 'แตะตรงไหนก็ได้'}<kbd>${kb[0]}</kbd></small>` : d.k === 'tug' ? `<button class="tb" aria-label="รัว">รัว!<kbd>${kb[0]}</kbd></button>` : `<div class="sq2">${d.seq.map(s => `<i style="--c:${CO[s]}">${sv(SY[s])}</i>`).join('')}</div><div class="sb">${[0, 1, 2].map(s => `<button data-s="${s}" style="--c:${CO[s]}" aria-label="ตรา ${s + 1}">${sv(SY[s])}<kbd>${kb[s]}</kbd></button>`).join('')}</div>`) + '</div>'; }).join('');
    Z = [...el.querySelectorAll('.dz')]; for (const z of Z) { const w = +z.dataset.w; z.addEventListener('pointerdown', e => { e.preventDefault(); const b = e.target.closest('[data-s]'); if (d.k === 'seq' && !b) return; if (window.__paused && window.__paused()) return; F.tap(w, b ? ['light', 'heavy', 'sp'][b.dataset.s] : 'light'); }); }
    el.addEventListener('contextmenu', e => e.preventDefault()); document.querySelector('#ui').append(el); document.body.classList.add('induel');
  }
  function close() { if (el) el.remove(); el = F = D = null; Z = []; document.body.classList.remove('induel'); }
  function draw() {
    if (!el || !D) return; el.classList.toggle('go', D.t >= 0);
    if (D.k === 'res') { const z = Z[0], i = Math.min(D.i, D.T.length - 1), run = D.t >= 0 && !(D.gap > 0) && !D.end, q = run ? D.bt / D.T[i] : 0, e = Math.abs(D.bt - D.T[i]), rn = z.querySelector('.rn'); rn.style.transform = `scale(${Math.max(.6, 2.6 - 1.6 * (q < 1 ? Math.pow(q, D.ez[i]) : q))})`; rn.style.opacity = run ? Math.min(1, .25 + q) : D.t < 0 ? .5 : 0; z.firstChild.classList.toggle('hot', run && e <= DUEL_LV.perf); z.querySelectorAll('.pp i').forEach((p, n) => { p.className = D.log[n] === undefined ? '' : 'q' + D.log[n]; }); return; }
    const b = el.querySelector('.db'); b.firstChild.style.transform = `scaleX(${D.pv === undefined ? .5 : D.pv})`; b.lastChild.style.left = (D.pv === undefined ? 50 : D.pv * 100) + '%'; if (D.k === 'seq') for (const z of Z) { const w = +z.dataset.w; z.classList.toggle('lk', D.lock[w] > 0); z.querySelectorAll('.sq2 i').forEach((s, n) => { s.className = n < D.n[w] ? 'ok' : n === D.n[w] ? 'nx' : ''; }); }
  }
  function pop(t, c) { if (!el) return; const p = document.createElement('p'); p.className = 'dp i'; p.style.color = c; p.textContent = t; el.append(p); setTimeout(() => p.remove(), 620); }
  function tapped(w) { const z = Z.find(z => +z.dataset.w === w), b = z && z.querySelector('.tb'); if (b && b.animate) b.animate([{ transform: 'scale(.86)' }, { transform: 'scale(1)' }], 110); }
  const GLB = '<path d="M32 5 53 12v19c0 13-9 22-21 28C20 53 11 44 11 31V12zM32 13v37c8-5 13-11 13-20V18z"/>';
  return { open, close, draw, pop, tapped, get on() { return !!el; } };
})();
