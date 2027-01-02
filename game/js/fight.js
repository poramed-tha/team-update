// กติกาการต่อสู้: ไม่ยุ่งกับ UI โดยตรง ส่งเหตุการณ์ออกทาง onEvent
const BASE_HP = 1150, BASE_ATK = 34, MAXP = 300, HALF = 6.2, GAP = 1.05, RANGE = 1.75, G = 17;
// เดินได้รอบทิศ: x = ซ้ายขวา z = ลึกตื้น (ZR = ขอบ) เอฟเฟกต์ที่วางบนเส้นกลางเลื่อนตามความลึกของคู่ต่อสู้ (PV.z)
const ZR = .85, BODYZ = .72;
class PV extends T.Vector3 { set(x, y, z) { return super.set(x, y, z + PV.z); } } PV.z = 0;
const V = () => new PV();
// ค่าพลังจริงของฮีโร่ตามเลเวล (ตัวเลขเดียวกับที่ใช้คำนวณในสนาม) pw = พลังรวม
const LVK = lv => 1 + .11 * (lv - 1), GUARD = id => 100 / (100 + ((DEFS[id] || 50) - 50) * .5);
const statOf = (id, lv = 1, o = {}) => { const h = H[id], k = LVK(lv), hp = Math.round(BASE_HP * h.hp * k * (o.hpK || 1)), a = BASE_ATK * h.atk * k * (o.atkK || 1), df = DEFS[id] || 50, sk = Math.round(a * h.sp.reduce((t, s) => t + s.d, 0)); return { hp, atk: Math.round(a), df, spd: Math.round(h.spd * 100), sk, pw: Math.round(hp / GUARD(id) * .6 + a * h.spd * 22 + sk * .9) }; };
class Fighter {
  constructor(F, spec, side) {
    const h = this.h = H[spec.id]; this.F = F; this.side = side; this.lv = spec.lv || 1; this.shadow = spec.shadow; this.nm = spec.nm || (spec.shadow ? 'เงา' : '') + h.n; const k = LVK(this.lv); this.pw = statOf(spec.id, this.lv, spec).pw;
    this.max = Math.round(BASE_HP * h.hp * k * (spec.hpK || 1)); this.hp = spec.hp ? Math.min(this.max, spec.hp) : this.max; this.atk = BASE_ATK * h.atk * k * (spec.atkK || 1);
    this.x = side * -1.9; this.z = 0; this.wx = 0; this.wz = 0; this.vz = 0; this.tw = 0; this.au = null; this.yaw = null; this.dir = side; this.pow = spec.pow || 0; this.st = 'idle'; this.t = 0; this.v = 0; this.stat = {}; this.shield = 0; this.shT = 4; this.combo = 0; this.best = 0; this.cT = 0; this.hits = 0; this.inv = 0; this.blk = false; this.blkT = 9; this.safe = 0; this.chain = 0; this.buf = null; this.crit = 0; this.taken = 0; this.y = 0; this.vy = 0; this.jug = 0;
    this.m = new Model(spec.id, { shadow: spec.shadow, alt: spec.alt }); this.m.mirror = side < 0; this.m.root.rotation.y = side * Math.PI / 2; this.m.root.position.x = this.x; this.tr = FX.trail(h.fx); this.t0 = V(); this.t1 = V(); this.aw = 0;
    // เกราะเพชรเจ็ดสี: เตรียมร่างเกราะไว้ล่วงหน้า สลับได้ทันทีไม่สะดุด
    const X = ARMOR[h.id]; if (X) { this.A = X; this.hb = h; this.hx = { ...h, wp: null, fx: H[X.id].fx, spd: h.spd * X.spd, chain: X.chain, heavy: X.heavy, mv: X.mv, sp: [X.sp1, X.sp2, h.sp[2]] }; this.mb = this.m; this.mx = new Model(X.id, { shadow: spec.shadow, alt: spec.alt }); this.gm = FX.gems7(); F.gems = F.gems || []; F.gems.push(this.gm); }
  }
  // สวม / ถอดเกราะ
  don() { if (!this.A) return; const n = this.aw > 0; this.aw = this.A.dur; if (n) return; this.wear(this.mx, this.hx); this.F.emit('word', { f: this, w: 'เกราะเพชรเจ็ดสี!', c: '#ffe08a' }); }
  doff() { this.aw = 0; const c = this.m.world('ch'); for (let i = 0; i < 7; i++) FX.burst(c, GEM7[i][0], 6, 3.4); FX.ring(V().set(this.x, .1, 0), '#ffe08a', 2.2); this.sfx('chime'); this.wear(this.mb, this.hb); }
  wear(m, h) { const o = this.m; if (o === m) return; m.root.position.copy(o.root.position); m.root.rotation.copy(o.root.rotation); m.mirror = o.mirror; m.lift = o.lift; m.spk = o.spk; o.spk = null; this.F.scene.remove(o.root); this.F.scene.add(m.root); m.snap(this.lp || POSES.idle); m.flash = 1; this.m = m; this.h = h; this.tr.cut(); }
  gems(dt) {
    const S = this.st, d = S === 'sp' && this.s.k === 'don', g = this.gm, on = (this.aw > 0 || d) && !this.dead; g.visible = on; if (!on) return; const left = this.aw > 0 ? Math.ceil(this.aw / this.A.dur * 7) : 7, u = d ? (this.phase === 'cast' ? 0 : Math.min(1, this.t / .5)) : 1, k = this.m.B.h, c = this.m.world('ch'), r = d && u < 1 ? (2.3 - 2.1 * u * u) : .86, t = this.ga = (this.ga || 0) + dt * (d ? 4 + u * 9 : 1.7); if (this.gn != null && left < this.gn && this.aw > 0) FX.burst(g.children[left].position, GEM7[left][0], 12, 2.6); this.gn = left;
    g.children.forEach((m, i) => { const a = t + i * .8976; m.visible = i < left; m.position.set(c.x + Math.cos(a) * r * k, c.y + .06 + Math.sin(a * 2 + i) * .10 + (d ? (1 - u) * .5 : 0), c.z + Math.sin(a) * r * k * .8); m.rotation.set(0, t * 1.9 + i, Math.sin(t * 1.4 + i) * .3); m.scale.setScalar(d && u < 1 ? 1.25 : 1); if (d && this.F.rng() < .5) FX.p(m.position.x, m.position.y, m.position.z, 0, 0, 0, GEM7[i][0], .35, .3); });
  }
  get foe() { return this.side > 0 ? this.F.b : this.F.a; }
  get cl() { return this.h.chain.length; }
  get gap() { return Math.hypot(this.foe.x - this.x, this.foe.z - this.z); }
  // mv = เดินเข้าหา (+) / ถอย (-) เทียบกับทิศที่หันอยู่ ส่วน wx, wz คือทิศจริงบนจอ
  get mv() { return this.wx * this.dir; }
  set mv(v) { this.wx = v * this.dir; if (!v) this.wz = 0; }
  get behind() { return (this.foe.x - this.x) * this.dir < -.12; }
  face() { const d = this.foe.x - this.x; if (Math.abs(d) > .02) this.dir = d > 0 ? 1 : -1; this.tw = 0; }
  // ทิศหน้าตรงไปหาคู่ต่อสู้ [x, z] ถ้าเขาอ้อมไปข้างหลังแล้ว = ทิศที่หันอยู่
  aim() { const f = this.foe, x = f.x - this.x, z = f.z - this.z, l = Math.hypot(x, z); return l < .05 || this.behind ? [this.dir, 0] : [x / l, z / l]; }
  get free() { return this.y <= 0 && (this.st === 'idle' || this.st === 'block'); }
  get up() { return this.y > .4; }
  get spd() { return this.h.spd * (this.stat.chill ? .72 : 1); }
  get dead() { return this.hp <= 0; }
  set(st, o = {}) { this.st = st; this.t = 0; this.an = null; Object.assign(this, o); }
  // คำสั่งจากผู้เล่นหรือ AI
  cmd(c) { this.buf = c; this.bufT = .32; }
  act(c) {
    const canChain = this.st === 'atk' && this.landed && this.t > this.an.at / this.spd + .07 && this.chain < this.cl;
    // กลางอากาศ: เบา = เตะพุ่งลง, หนัก = ฟาดลงพื้น
    if (this.st === 'jump' && this.t > .1) { if (c === 'light' || c === 'heavy') this.face(); if (c === 'light') { this.start('dive', 'air'); this.v = this.dir * 6; this.vy = Math.min(this.vy, 1); return true; } if (c === 'heavy') { this.start('slam', 'smash'); this.v = this.dir * 4; return true; } return false; }
    if (c === 'light') {
      if (!(this.free || canChain)) return false;
      if (this.free) this.chain = 0;
      this.face(); if (this.gap > RANGE) { this.set('lunge', { landed: false }); this.sfx('dash'); FX.dust(this.x, this.dir, 5); return true; }
      this.start(this.h.chain[this.chain % this.cl], 'light'); this.chain++; return true;
    }
    // หนักต่อท้ายคอมโบ: 1 = กวาดขา, 2 = งัดลอย, 3 = ฟาดปิดท้าย
    if (c === 'heavy') { if (canChain) { const n = this.chain; this.start(['sweep', 'sweep', 'uppercut', 'slam'][n] || 'slam', ['low', 'low', 'launch', 'ender'][n] || 'ender'); this.chain = n === 2 ? 1 : 9; return true; } if (!this.free) return false; this.set('charge', { cd: .34 / this.spd }); return true; }
    if (c === 'low') { if (!(this.free || canChain)) return false; this.start('sweep', 'low'); this.chain = 9; return true; }
    if (c === 'launch') { if (!(this.free || canChain)) return false; this.start('uppercut', 'launch'); this.chain = 1; return true; }
    if (c === 'jump') { if (!(this.free || this.st === 'fwd' || (this.st === 'atk' && this.landed && this.y <= 0))) return false; const v = this.jx ? this.jx : this.wx ? this.wx * (this.st === 'fwd' ? 6 : 4.4) : this.wz ? 0 : this.st === 'fwd' ? this.dir * 6 : this.st === 'atk' || this.gap < 2.6 ? 0 : this.dir * 2.2; this.set("jump"); this.vz = this.wz * 2.4; this.spj = 0; this.v = v; this.vy = 6.6; this.y = .01; this.sfx('jump'); FX.dust(this.x, 0, 6); FX.ring(V().set(this.x, .05, 0), '#ffffff', 1.1); return true; }
    if (c === 'back') { if (!(this.free || (this.st === 'atk' && this.landed && this.y <= 0))) return false; this.set('back'); this.inv = .26; this.sfx('dash'); FX.dust(this.x, -this.dir, 5); return true; }
    // พุ่งตอนประชิด = จับทุ่ม (ทะลุการ์ด)
    if (c === 'fwd') { if (!this.free) return false; this.face(); if (this.gap < 1.45) { this.set('grab', { landed: false, done: false }); this.sfx('swing'); return true; } this.set('fwd'); this.sfx('dash'); FX.dust(this.x, this.dir, 5); return true; }
    // ปุ่มสกิลแยก 1-3: ใช้เกจเท่าลำดับสกิล
    const cs = this.canClash, sk = { sp1: 1, sp2: 2, sp3: 3 }[c]; if (sk) { if (!(cs || this.free || this.st === 'fwd' || canChain) || this.pow < sk * 100) return false; this.special(sk); return true; }
    if (c === 'sp') { if (!(cs || this.free || canChain) || this.pow < 100) return false; this.special(Math.min(3, Math.floor(this.pow / 100))); return true; }
    return true;
  }
  start(name, kind) { this.face(); this.au = this.aim(); if (kind !== 'light' || this.F.rng() < .3) this.F.emit('voice', { f: this, k: this.F.rng() < .5 ? 'a' : 'b' }); this.set('atk', { kind, landed: false, done: false }); this.an = ANIMS[name]; this.name = name; this.sfx('swing', { big: kind === 'heavy' || kind === 'ender' || kind === 'smash', foot: ANIMS[name].lim === 'kN' }); }
  sfx(n, o) { Snd.play(n, { w: this.h.wp, el: this.h.el, id: this.h.id, x: this.x, ...o }); }
  // คู่ต่อสู้กำลังร่ายสกิลอยู่ กดสกิลสวนได้
  get canClash() { const o = this.foe; return !this.F.opt.live && o.st === 'sp' && o.phase === 'cast' && !o.won && !this.F.cine && !this.F.duel && this.F.on && !this.dead && this.y <= .3 && ['idle', 'block', 'fwd', 'back', 'atk', 'charge', 'lunge', 'bstun'].includes(this.st); }
  special(n) {
    const s = this.h.sp[n - 1], F = this.F, cs = this.canClash; this.face(); this.pow -= n * 100; this.set('sp', { s, n, i: 0, phase: 'cast', cast: n === 3 ? CINE : .42, nx: 0, fired: 0, won: 0, rp: 0 }); this.inv = 0; this.foe.rs = 1;
    if (cs) return F.startClash(this.foe, this);
    // ท่าไม้ตาย: มีจังหวะรวมพลังสั้น ๆ ให้อีกฝ่ายกดสวน
    if (n === 3) { F.pend = { f: this, t: .4 }; F.slow = .3; this.sfx('cast'); FX.ring(V().set(this.x, .1, 0), this.h.fx, 3.4); FX.star(this.m.world('ch'), this.h.fx, 2.2); return; } this.fire();
  }
  fire() {
    const s = this.s, n = this.n; this.fired = 1; this.t = 0; this.phase = 'cast';
    this.F.emit('special', { f: this, s, n }); this.sfx(n === 3 ? 'ult' : 'cast'); if (this.h.id === 'kaew') { this.sfx('neigh', { n }); if (n !== 2) this.sfx('hoof', { n }); } if (n === 3) { const k = this.F.seen = this.F.seen || {}; this.F.cine = { f: this, t: CINE, sp: k[this.h.id] ? 1.5 : 1 }; k[this.h.id] = 1; } else { this.F.slow = .06; this.F.focus = { f: this, t: .95 }; } this.F.emit('voice', { f: this, k: this.aw > 0 && n < 3 ? n + 4 : n - 1 });
    if (s.self) this.give(s.self); if (s.heal) this.heal(this.max * s.heal / 100); if (s.drain) { const d = Math.min(this.foe.pow, s.drain); this.foe.pow -= d; }
    const c = s.c || this.h.fx; FX.ring(V().set(this.x, .1, 0), c, 2.4); if (s.sig) { FX.sigil(V().set(this.x, 0, 0), s.sig, c, n === 3 ? 2.1 : 1.4, n === 3 ? CINE + .4 : 1.2); if (n > 1) FX.sigil(V().set(this.x - this.dir * .35, 1.25, -.6), s.sig, c, n === 3 ? 1.7 : 1.2, n === 3 ? CINE + .8 : 1.3, 1, -.9); }
    FX.spark(this.m.world('ch'), this.h.el, c, 8, 1.2);
  }
  give(k) { this.stat[k] = STATUS[k].d; if (STATUS[k].dot) this.dotT = this.dotT || .5; this.F.emit('status', { f: this, k }); }
  heal(n) { if (this.dead) return; const b = this.hp; this.hp = Math.min(this.max, this.hp + n); if (this.hp - b > 3) this.F.emit('num', { f: this, n: Math.round(this.hp - b), heal: 1 }); }
  power(n) { this.pow = Math.min(MAXP, this.pow + n); }
  // โดนงัดให้ลอย ต่อคอมโบกลางอากาศได้
  pop(vy, v) { this.set('air'); this.vy = vy; this.y = Math.max(this.y, .05); this.v = v; }
  // คืน true ถ้าโดน
  hitBy(a, mul, o = {}) {
    const F = this.F, p = this.m.world(o.low ? 'sp' : 'hd'); p.x -= this.dir * -.12; p.y -= .08;
    if (this.dead) return false; if (o.low && this.up) { F.emit('word', { f: this, w: 'กระโดดหลบ!', c: '#fff' }); return false; }
    if (this.h.id === 'inda' && o.kind !== 'sp' && this.inv <= 0 && this.st !== 'stun' && F.rng() < .15) { this.inv = .3; F.emit('word', { f: this, w: 'ร่างเงา!', c: '#d9b3ff' }); FX.burst(p, '#b27bff', 24, 4); FX.zig(p, '#e6ccff', 1.2); FX.zig(p, '#e6ccff', 1.2); this.sfx('zap'); return false; }
    if (this.inv > 0 && !o.sure) { if (!this.evT && this.st !== 'fall') { this.evT = .5; F.emit('word', { f: this, w: 'หลบได้!', c: '#fff' }); this.power(12); if (this.h.id === 'sud') this.crit = 1; } return false; }
    let d = a.atk * mul * (.94 + F.rng() * .12); const A = CLASSES[a.h.cls], B = CLASSES[this.h.cls];
    if (A.beats === this.h.cls) d *= 1.15; else if (B.beats === a.h.cls) d *= .9;
    if (a.stat.fury) d *= 1.25; if (a.aw > 0) d *= a.A.atk; if (this.aw > 0) d *= this.A.def; if (a.h.id === 'phaen' && a.hp < a.max * .3) d *= 1.3; if (a.h.id === 'hanu') d *= 1 + Math.min(.5, a.combo * .05); if (a.h.id === 'chuchok') d *= 1 + .25 * (1 - a.hp / a.max); if (this.h.id === 'rama') d *= .88; if (this.h.id === 'narai') d *= .9; if (a.h.id === 'sukrip' && a.hp < a.max * .4) d *= 1.2; if (this.stat.armor) d *= .7; if (o.kind === 'sp' && a.n === 3 && a.st === 'sp' && this.rs < 1) d *= this.rs;
    d *= GUARD(this.h.id); if (this.h.id === 'khao' && this.hp < this.max * .5) d *= .88;
    let crit = false; if (a.crit) { d *= 2; a.crit = 0; crit = true; } else if (F.rng() < (a.h.id === 'lak' ? .25 : .08)) { d *= 1.5; crit = true; }
    const back = a === this.foe && this.behind && this.st !== 'sp'; if (back) { this.face(); if (!this.dead) { d *= 1.12; if (this.blk || this.st === 'idle') F.emit('word', { f: this, w: 'ตีหลัง!', c: '#ffb0e0' }); } }
    const guard = !back && this.blk && (this.st === 'block' || this.st === 'idle' || this.st === 'bstun') && !o.sure;
    if (guard && o.kind === 'light' && this.blkT < .2) { a.set('stun', { dur: 1.15 }); a.chain = 0; this.power(25); if (this.h.id === 'sud') this.crit = 1; F.emit('word', { f: this, w: 'ปัดป้อง!', c: '#7ff4ff' }); FX.star(p, '#7ff4ff', 1.6); FX.ring(p, '#7ff4ff', 1.6, 0, .3); this.sfx('parry'); F.stop = .12; return false; }
    if (guard && o.kind === 'heavy') { this.damage(d * .5, a); this.set('stun', { dur: .95 }); this.blk = false; F.emit('word', { f: this, w: 'การ์ดแตก!', c: '#ffb627' }); FX.star(p, '#ffb627', 2); F.stop = .12; F.shake = .5; this.sfx('heavy'); return true; }
    if (guard) { this.damage(d * .22, a, 1); this.set('bstun', { dur: .2 }); this.v = -this.dir * 2.2; FX.star(p, '#a9c4ff', .7); this.sfx('block'); a.power(4); F.stop = .035; F.emit('blk', { f: this }); return true; }
    if (this.st === 'air') d *= Math.max(.5, .9 - this.jug * .1); d = Math.round(d); a.hits++; a.combo++; a.cT = 1.5; a.best = Math.max(a.best, a.combo); this.combo = 0; this.damage(d, a); this.safe = 0; F.emit('num', { f: this, n: d, crit, combo: a.combo, by: a });
    a.power(o.kind === 'sp' ? 0 : o.kind === 'heavy' ? 20 : 11); this.power(o.kind === 'sp' ? 4 : 8); this.m.flash = .62; this.hv = a.an && (a.an.lim === 'kN' || o.low) ? 'hit2' : a.hits % 2 ? 'hit' : 'hit3'; if (this.dead || o.end || o.kind === 'heavy' || o.kind === 'launch') F.emit('voice', { f: this, k: this.dead ? 'k' : 'h' }); const big = o.end || o.kind === 'heavy' || o.kind === 'launch';
    FX.star(p, a.h.fx, big ? 1.9 : 1.1); FX.impact(p, a.h.fx, a.dir, big); FX.burst(p, a.h.fx, big ? 26 : 12, big ? 7 : 4.5); FX.spark(p, a.h.el, a.h.fx, big ? 9 : 4, big ? 1.4 : 1); a.sfx(big ? 'heavy' : 'hit', { foot: a.st === 'atk' && a.an && a.an.lim === 'kN' }); F.stop = big ? .11 : .06; F.punch = big ? 1 : Math.max(F.punch || 0, .3); F.shake = Math.max(F.shake, big ? .55 : .18);
    const r = F.rng(); if (a.h.id === 'aphai' && r < .28) this.give('chill'); if (a.h.id === 'phaen' && r < .18) this.give('bleed'); if (a.h.id === 'wan') { const s = Math.min(9, this.pow); this.pow -= s; a.power(s); } if (a.h.id === 'thot') a.heal(d * .08); if (a.h.id === 'suea') a.heal(d * .06); if (a.h.id === 'ngo' && r < .2) this.give('bleed'); if (a.h.id === 'chuchok' && o.kind === 'sp') { FX.float(p, 'coin', '#ffd04a', 7, 3, .24, .9, 2.2); a.m.jig = 1; } if (this.h.id === 'chuchok') this.m.jig = big ? 1 : .55; if (a.h.id === 'kaew' && a.combo % 5 === 0) { a.power(14); F.emit('word', { f: a, w: 'ฮ่า ๆ ๆ!', c: '#c8ff7a' }); FX.float(a.m.world('hd'), 'star', '#c8ff7a', 8, 2, .22, .9, .4); } if (a.h.id === 'khao' && a.combo % 5 === 0) { a.heal(a.max * .025); a.power(6); F.emit('word', { f: a, w: 'กินข้าวเหนียว!', c: '#fff0b8' }); FX.float(a.m.world('hd'), 'rice', '#ffffff', 12, 2, .16, .8, 1.6); a.sfx('chime'); } if (a.h.id === 'chang' && a.combo % 6 === 0) { a.heal(a.max * .04); FX.float(a.m.world('ch'), 'star', '#ffd04a', 14, 2.4, .26, 1, 1.4); a.sfx('chime'); }
    if (a.h.id === 'krai' && a.hits % 5 === 0 && !this.dead) { FX.wave(this.x, a.dir, '#5cc8ff', 4, 1.5); this.damage(a.atk * .55, a); F.emit('num', { f: this, n: Math.round(a.atk * .55) }); this.sfx('splash'); }
    if (this.dead) return true;
    if (this.h.id === 'thot' && (this.st === 'charge' || (this.st === 'atk' && this.kind === 'heavy')) && o.kind !== 'sp') return true;
    if (this.st === 'sp') return true;
    if (o.kind === 'launch' || (this.st === 'air' && o.kind !== 'sp' && !o.end && o.kind !== 'heavy' && this.jug < 5)) { this.jug = this.st === 'air' ? this.jug + 1 : 1; this.pop(o.kind === 'launch' ? 6.9 : 4.2, -this.dir * (o.kind === 'launch' ? .5 : 1)); if (o.kind === 'launch') F.emit('word', { f: this, w: 'งัดลอย!', c: '#7ff4ff' }); return true; }
    if (o.end || o.kind === 'heavy' || o.kind === 'low' || (this.up && o.kind !== 'sp')) { this.set('fall'); this.v = -this.dir * (o.kind === 'sp' ? 6 : 5); this.inv = 9; } else { this.set('hit', { dur: .44 }); this.v = -this.dir * (o.kind === 'sp' ? .8 : 1.9); }
    return true;
  }
  damage(d, by, soft) {
    if (this.shield > 0) { const s = Math.min(this.shield, d); this.shield -= s; d -= s; } if (this.F.tut && this.side > 0) d = Math.min(d, this.hp - 1);
    this.hp = Math.max(this.F.opt.train ? 1 : 0, this.hp - d); this.taken += d; this.wd = (this.wd || 0) + d; if (!soft && this.wd > this.max * .075) { this.m.hurt(Math.random() < .34 ? 0 : 1 + (Math.random() * 3 | 0), this.wd / this.max); this.wd = 0; } if (!this.dead && !this.lowSaid && this.hp < this.max * .3) { this.lowSaid = 1; this.F.emit('line', { f: this, k: 'l' }); } if (this.dead) { this.blk = false; if (this.h.id === 'chuchok') this.burst(); this.set('ko'); this.v = -this.dir * 5; this.vy = 4.5; this.y = Math.max(this.y, .02); this.F.ko(this); }
  }
  // ท้องแตก: พองสุดแล้วระเบิดเป็นเหรียญ ของกิน และดาว
  burst() {
    const m = this.m, F = this.F; if (m.pop != null) return; m.pop = 0; this.sfx('swell'); m.onPop = () => { const p = m.world('sp').setZ(.35), g = V().set(p.x, .05, 0); this.sfx('pop'); F.shake = 1; F.flash = '#ffe9a0'; F.emit('word', { f: this, w: 'ท้องแตก!', c: '#ffd04a' });
      FX.star(p, '#fff2b0', 3.4); FX.ring(g, '#ffd04a', 5, 0, .6); FX.burst(p, '#ffb040', 40, 7); FX.float(p, 'coin', '#ffd04a', 34, 4.6, .3, 1.7, 3); FX.float(p, 'star', '#ffffff', 14, 4, .3, 1.2, 1); if (FX.food) FX.food(p, 22); FX.dust(p.x, 1, 10); FX.dust(p.x, -1, 10); };
  }
  // ฉากปิดท่าพิเศษ
  finish() {
    const s = this.s, f = this.foe, c = s.c || this.h.fx, d = this.dir, g = V().set(f.x, 0, 0), m = V().set(f.x, 1.2, .2), id = this.h.id, flip = d > 0 ? 0 : 1, F = this.F;
    if (this.n === 3) { FX.vision(this.m, V().set(f.x, 1.7, .55), 5.2, 1.1, { flip, over: 1, a: .6 }); F.shake = 1; F.flash = c; F.slow = .22; F.focus = { f, t: .8, k: 1 }; FX.ring(g, c, 6, 1, .7); FX.rocks(f.x, 12); Snd.play('boom'); }
    if (id === 'khao') { const L = this.m.D.props && this.m.D.props.rice; FX.float(m, 'rice', '#ffffff', this.n === 3 ? 40 : 18, 3.6, .2, 1.3, 2); if (L && this.n === 3) { FX.sticky(L, f.m, 3, 12); F.emit('word', { f, w: 'ติดหนึบ!', c: '#fff0b8' }); } }
    const e = s.end; if (!e) return; if (e === 'wave' || e === 'croc' || e === 'horse' || e === 'dragon') { FX.wave(f.x, d, c, this.n === 3 ? 10 : 6, this.n === 3 ? 3.2 : 1.9); this.sfx('splash'); }
    if (e === 'croc' || e === 'horse') FX.vision(this.m, V().set(f.x - d * 2.2, 1.6, .5), 5.2, .8, { flip, over: 1, move: d * 3.4 }); if (e === 'pillar') { FX.pillar(g, c, 1.1, .9); FX.spark(m, this.h.el, c, 16, 2); } if (e === 'lotus') { FX.sigil(g, 'lotus', c, 2.8, 1.4, 0, .5); FX.pillar(g, c, .8, .8); FX.float(m, 'petal', c, 26, 3.4, .3, 1.6, .7); FX.float(m, 'heart', '#ff7ac2', id === 'wan' ? 12 : 0, 2.8, .3, 1.3, .2); }
    if (e === 'naga') { FX.vision(this.m, V().set(f.x, 1.3, .5), 4.2, 1, { flip, over: 1 }); FX.pillar(g, c, .9, .8); } if (e === 'wind') { FX.sigil(g, 'wave', '#e8f7ff', 3.2, 1.1, 0, -7); FX.float(m, 'leaf', '#dff4ff', 20, 4.4, .2, 1.1, .4); } if (e === 'dragon') FX.float(m, 'note', c, 18, 3.4, .34, 1.4, .2);
  }
  spStep(dt) {
    const s = this.s, f = this.foe, F = this.F, c = s.c || this.h.fx, n3 = this.n === 3; if (this.phase === 'cast') {
      if (F.rng() < .8) { const a = F.rng() * 6.283; FX.p(this.x + Math.cos(a) * 1.1, .2 + F.rng() * 1.8, Math.sin(a) * 1.1, -Math.cos(a) * 2.2, 1, -Math.sin(a) * 2.2, c, .45, .24); }
      if (F.rng() < .16) FX.spark(V().set(this.x + (F.rng() - .5) * 1.6, .4 + F.rng(), .2), this.h.el, c, 1, .8);
      if (this.t < this.cast) return; this.phase = 'go'; this.t = 0; this.nx = 0; if (n3) this.don(); const id = this.h.id, fw = this.dir > 0 ? 0 : 1; if (n3) { FX.vision(this.m, V().set((this.x + f.x) / 2, 2, -1.6), 7.5, 1.1, { flip: fw, a: .6 }); if (s.k !== 'rush') FX.vision(this.m, V().set(f.x, 1.5, -.9), 4.6, 1.5, { flip: fw, a: .55 }); } else if (this.n === 2) FX.vision(this.m, V().set((this.x + f.x) / 2, 1.8, -1.4), 5.2, .95, { flip: fw, a: .75 }); if (s.k === 'beam') { Snd.play('boom'); const a = this.m.world('hN').setZ(PV.z).setY(1.35), far = V().set(f.x + this.dir * 5, 1.3, 0); a.x += this.dir * .35; FX.beam(a, far, c, .13 * s.h + .25, this.n === 3 ? .5 : .32); }
    }
    if (s.k === 'don') { // อัญมณีเจ็ดเม็ดหมุนรวมเข้าร่าง แล้วระเบิดแสงเป็นเกราะ
      this.inv = .25; this.nx = .72; const go = this.i > 0; this.an = ANIMS[go ? 'command' : 'heaven']; this.anT = go ? Math.min(this.an.at * 1.05, (this.t - .5) * 2.2) : Math.min(this.an.at, this.t * .8);
      if (!go && this.t >= .5) { this.i = 1; this.don(); const g = V().set(this.x, .05, 0), q = this.m.world('ch'); F.flash = '#fff4c8'; F.shake = .9; Snd.play('boom'); this.sfx('chime'); FX.pillar(g, '#ffe08a', 1.1, .9); GEM7.forEach(([k], i) => { FX.ring(g, k, 2 + i * .55, 1, .45 + i * .06); FX.burst(q, k, 9, 6); }); FX.star(q, '#fff6d0', 3.2); if (this.gap < 3 && f.hitBy(this, s.d, { kind: 'sp', end: true }) && !f.blk && !f.dead) f.v = this.dir * 9; }
      if (this.i && this.t > this.nx + .1) this.set('idle'); return;
    }
    const each = s.d / s.h, sure = this.n === 3; const land = (x = {}) => { const end = this.i >= s.h; if (end) this.finish(); if (f.hitBy(this, each, { kind: 'sp', end, sure, low: s.k === 'quake', ...x }) && s.st && !(f.blk && !sure) && !(n3 && f.rs < .5)) f.give(s.st); };
    if (s.k === 'rush') { if (this.gap > 1.35) { this.x += this.dir * Math.min(17 * dt, this.gap - 1.3); FX.p(this.x, .6 + F.rng() * .9, 0, 0, 0, 0, c, .35, .7); }
      if (this.t >= this.nx && this.i < s.h) { const M = (this.h.mv || MOVES[this.h.id])[this.n - 1]; this.nx = this.t + (s.h > 8 ? .15 : .24); this.an = ANIMS[this.i === s.h - 1 ? M[M.length - 1] : M[this.i % M.length]]; this.anT = this.an.at * .55; this.i++; this.sfx('swing', { big: this.i % 3 === 0 }); if (this.gap < 2.1) { FX.arc(V().set(this.x + this.dir * .7, 1.35, .35), c, this.dir, 1.2); if (this.h.id === 'khao') FX.float(f.m.world('ch'), 'rice', '#ffffff', 7, 2.8, .16, .8, 2); land(); } } }
    else if (s.k === 'proj') { const gap = s.h > 6 ? .14 : .3, M = (this.h.mv || MOVES[this.h.id])[this.n - 1]; if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + gap; this.i++; this.an = ANIMS[M[(this.i - 1) % M.length]]; this.anT = this.an.at * (this.h.wp === 'bow' ? .92 : .7); const last = this.i >= s.h, gi = s.shot === 'gem' ? (this.i - 1) % 7 : -1, a = gi >= 0 && this.gm ? this.gm.children[gi].position.clone() : this.h.wp === 'bow' ? this.m.world('hF') : this.m.tip(), b = f.m.world('ch'); b.y += (F.rng() - .5) * .5; this.sfx('swing'); FX.shotAs(s.shot, a, b, gi >= 0 && this.i <= 7 ? GEM7[gi][0] : c, .24, this.n === 3 ? 1.35 : 1); F.later(.24, () => { if (f.hitBy(this, each, { kind: 'sp', end: last, sure }) && s.st && !(f.blk && !sure) && !(n3 && f.rs < .5)) f.give(s.st); }); } }
    else if (s.k === 'beam') { if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + .13; this.i++; F.shake = Math.max(F.shake, .25); land(); FX.burst(V().set(f.x, 1.3, 0), c, 8, 5); FX.spark(V().set(f.x, 1.3, .1), this.h.wp === 'flute' ? 'x' : this.h.el, c, 3, 1.2); if (this.h.wp === 'flute') FX.float(V().set(this.x + this.dir, 1.5, .2), 'note', c, 3, 2.4, .32, 1, .1); } }
    else if (s.k === 'sky') { if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + (s.h > 6 ? .11 : .2); this.i++; const e = this.h.el, w = V().set(f.x + (F.rng() - .5) * .6, 1 + F.rng() * .8, .2); if (s.sig === 'lotus' || s.st === 'charm') { FX.float(w, s.st === 'charm' ? 'heart' : 'petal', c, 7, 2.6, .3, 1, .4); FX.pillar(V().set(w.x, 0, 0), c, .3, .3); this.sfx('chime'); } else if (this.h.id === 'khao') { const L = this.m.D.props && this.m.D.props.rice; if (L) FX.riceFall(L, w, this.dir, 4); FX.float(w, 'rice', '#fff6d8', 5, 2.6, .15, .8, 1.8); FX.ring(V().set(w.x, .8 + F.rng() * .8, 0), c, 1.7, 1, .4); this.sfx('swing'); } else if (e === 'water') { FX.wave(w.x, this.dir, c, 4, 1.8); this.sfx('splash'); } else if (e === 'star' || e === 'gold') { FX.pillar(V().set(w.x, 0, 0), c, .42, .35); this.sfx('zap'); } else { FX.bolt(w.x, c); this.sfx('zap'); } if (this.i === 1 && s.sig) FX.sigil(V().set(f.x, 0, 0), s.sig, c, 1.9, 1.3, 0, -1.4); land(); } }
    else if (s.k === 'quake') { const per = s.h > 1 ? .52 : .66, loc = this.t % per; if (this.gap > 1.8 && loc < .24) this.x += this.dir * Math.min(12 * dt, this.gap - 1.7); const M = (this.h.mv || MOVES[this.h.id])[this.n - 1]; this.an = ANIMS[M[this.i % M.length]]; this.anT = Math.min(1, loc / (per * .52)) * this.an.at + Math.max(0, loc - per * .52) * .8; if (this.i < s.h && this.t > this.i * per + per * .52) { this.i++; Snd.play('boom'); F.shake = 1; const g = V().set(this.x + this.dir * 1.2, .05, 0); FX.ring(g, c, 5); FX.ring(g, '#ffffff', 3); FX.rocks(g.x, 14); land(); } }
    else if (s.k === 'ram') { // ก้มหัว ถอยตั้งหลัก แล้วพุ่งชน เด้งกลับ วนจนครบ
      this.rt = (this.rt || 0) + dt; const big = n3 && this.i === s.h - 1; if (!this.rp) { this.rp = 1; this.rt = 0; } const hd = () => { const h = this.m.world('hd'); h.y += .12; h.z += .25; return h; };
      if (this.rp === 1) { const T = big ? .5 : this.i ? .1 : .3; if (this.gap < 3.1) this.x -= this.dir * 5.5 * dt; if (this.rt > T) { this.rp = 2; this.rt = 0; FX.star(hd(), '#fffbe0', big ? 1.3 : .7); FX.dust(this.x, -this.dir, 8); this.sfx('dash'); this.sfx('chime'); } else if (big && F.rng() < .6) FX.spark(hd(), 'gold', c, 2, 1.2); }
      else if (this.rp === 2) { this.x += this.dir * Math.min((big ? 19 : 16) * dt, Math.max(0, this.gap - 1.12)); const h = hd(); FX.p(h.x, h.y, h.z, -this.dir * 1.5, 0, 0, '#fff2b0', .3, .5); if (F.rng() < .4) FX.dust(this.x, -this.dir, 2); if (this.gap < 1.22 || this.rt > .8) { this.i++; this.rp = 3; this.rt = 0; this.nx = this.t; if (this.gap < 1.5) { Snd.play('boom'); this.sfx('parry'); h.x += this.dir * .35; FX.star(h, '#ffffff', big ? 2.4 : 1.4); FX.ring(h, '#ffe9a0', big ? 4.5 : 2.4, 1, .35); FX.float(h, 'star', '#ffd04a', big ? 22 : 7, 3, .24, 1, 1.4); F.shake = 1; land(sure ? {} : { low: 1 }); } } }
      else if (this.rt < .16) this.x -= this.dir * 6 * dt; else if (this.i < s.h) { this.rp = 1; this.rt = 0; }
    }
    if (this.i >= s.h && this.t > this.nx + .32 && (s.k !== 'quake' || this.t > s.h * .52 + .14)) { this.set('idle'); }
  }
  update(dt) {
    const F = this.F, f = this.foe; this.t += dt; if (this.y > 0 || this.vy > 0) { this.vy -= G * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = 0; this.vy = 0; this.land = 1; } } this.inv = Math.max(0, this.inv - dt); this.evT = Math.max(0, (this.evT || 0) - dt); this.blkT += dt; this.safe += dt; if (this.cT > 0 && (this.cT -= dt) <= 0) this.combo = 0; if (this.buf && (this.bufT -= dt) <= 0) this.buf = null;
    if (!this.dead && F.on) {
      let dot = 0; for (const k in this.stat) { if ((this.stat[k] -= dt) <= 0) delete this.stat[k]; else if (STATUS[k].dot) dot += STATUS[k].dot * (1 + .08 * (f.lv - 1)); }
      if (dot) { this.dotT -= dt; if (this.dotT <= 0) { this.dotT = .5; const d = Math.round(dot / 2); this.damage(d, f); F.emit('num', { f: this, n: d, dot: 1 }); const k = Object.keys(this.stat).find(k => STATUS[k].dot); if (k) FX.burst(this.m.world('ch'), STATUS[k].c, 7, 2.4, .2, 2); } }
      if (this.h.id === 'phip' && (this.shT -= dt) <= 0) { this.shT = 12; this.shield = 90 * (1 + .11 * (this.lv - 1)); F.emit('word', { f: this, w: 'ยันต์ลงดวง', c: '#6dff9a' }); FX.sigil(this.m.world('ch').setZ(.45), 'zodiac', '#6dff9a', .8, .8, 1); }
      if (this.h.id === 'ruesi') this.power(2.2 * dt); if (this.h.id === 'sida' && this.safe > 3) this.hp = Math.min(this.max, this.hp + this.max * .012 * dt); if (this.dead) return;
    }
    if (this.A) { if (F.on && this.aw > 0) { this.aw = Math.max(0, this.aw - dt); if (!this.dead) this.hp = Math.min(this.max, this.hp + this.max * this.A.heal / 100 * dt); } if (this.m === this.mx && this.aw <= 0 && this.st !== 'sp' && !this.dead && F.on) this.doff(); else if (!this.dead && F.on && this.hp < this.max * .5) this.hp += this.max * .0035 * dt; this.gems(dt); }
    if (this.h.id === 'chuchok') this.m.fat = 1 - Math.max(0, this.hp) / this.max;
    if (F.on && !this.dead && this.behind) { if (this.st === 'idle' || this.st === 'block') { if ((this.tw += dt) > .2) this.face(); } else if (['sp', 'fwd', 'lunge'].includes(this.st)) this.face(); } else this.tw = 0;
    if (this.buf && F.on && !this.dead && this.act(this.buf)) this.buf = null; const x0 = this.x; let free = 0;
    let P = POSES.idle, k = 16; const S = this.st; if (this.tnt > 0) this.tnt -= dt;
    if (S === 'idle' || S === 'block') { this.st = this.blk ? 'block' : 'idle'; const on = F.on && !this.blk && !this.dead, wx = on ? this.wx : 0, wz = on ? this.wz : 0, w = Math.min(1, Math.hypot(wx, wz)); this.m.wk = w ? w * 2 : 1; P = this.blk ? POSES.block : w || (F.ent > 0 && !F.on) ? POSES.walk : POSES.idle; k = 22; if (w) { const s = (this.stat.chill ? .7 : 1) * (this.A ? this.aw > 0 ? 1.15 : .88 : 1); this.v = wx * s * (wx * this.dir > 0 ? 2.5 : 2.1); this.z += wz * s * 1.9 * dt; this.m.gz = wz * s * 1.9; free = 1; } if (F.tk && F.tk.f === this && F.tk.g) { const a = ANIMS[F.tk.g], q = F.tk.t / 1.7; if (q < 1) { P = sampleAnim(a, Math.min(q * 1.5, a.at / a.d + .14)); k = 14; } else P = POSES.stand; } else if (this.tnt > 0 && !this.blk) { P = sampleAnim(ANIMS[this.h.id === 'thot' || this.h.id === 'hanu' ? 'roar' : 'beckon'], 1 - this.tnt / 1.1); } }
    else if (S === 'fwd') { P = POSES.dashF; k = 24; this.v = this.dir * 9; if (this.t > .22 || this.gap < 1.3) this.set('idle', { v: 0 }); }
    else if (S === 'back') { P = POSES.dashB; k = 24; this.v = -this.dir * 8 * (1 - this.t / .34); if (this.t > .32) this.set('idle', { v: 0 }); }
    else if (S === 'lunge') { P = POSES.dashF; k = 26; this.v = this.dir * 11; if (this.gap < 1.55 || this.t > .5) { this.v = 0; this.start('lunge', 'light'); this.chain = 1; } }
    else if (S === 'charge') { P = POSES[this.h.heavy + '.0']; k = 20; if (F.rng() < .5) { const w = this.m.world('hN'); FX.p(w.x, w.y, w.z, 0, 1, 0, this.h.fx, .3, .35); } if (this.t > this.cd) this.start(this.h.heavy, 'heavy'); }
    else if (S === 'jump') { free = 1; this.z += this.vz * dt; P = this.v * this.dir > 4 && !['thot', 'phip'].includes(this.h.id) || this.spj ? (this.spj = 1, POSES.spinjump) : POSES.jump; k = 24; if (this.y <= 0 && this.t > .1) { this.spj = 0; this.jx = 0; this.face(); this.set('idle', { v: 0 }); FX.ring(V().set(this.x, .05, 0), '#ffffff', .8); } }
    else if (S === 'air') { P = POSES.air; k = 22; if (this.y <= 0 && this.t > .06) { this.jug = 0; this.set('fall'); this.t = .4; this.inv = 9; FX.rocks(this.x, 3); } }
    else if (S === 'grab') { P = this.t < .13 ? POSES.dashF : this.landed ? POSES['slam.0'] : POSES.cast; k = 26; if (!this.done && this.t > .13) { this.done = true; const ok = this.gap < 1.6 && !f.up && !f.dead && f.inv <= 0 && !['sp', 'fall', 'back', 'air', 'jump'].includes(f.st); if (ok) { this.landed = true; f.blk = false; f.set('held'); F.stop = .06; this.sfx('grab'); } }
      if (this.landed && f.st === 'held') { const u = Math.min(1, (this.t - .13) / .28); f.x = this.x + this.dir * (1.1 - u * .5); f.z += (this.z - f.z) * u; f.y = u * 1.1; f.vy = 0; if (u >= 1) { this.start('slam', 'throw'); this.t = ANIMS.slam.at / this.spd * .8; this.done = true; this.landed = true; this.chain = 9; f.st = 'idle'; f.y = .9; F.emit('word', { f, w: 'จับทุ่ม!', c: '#ffb627' }); f.hitBy(this, 2.1, { kind: 'heavy', end: 1, sure: 1 }); if (!f.dead) { f.vy = 1; f.v = this.dir * 5.5; } FX.ring(V().set(f.x, .05, 0), this.h.fx, 2.6); FX.rocks(f.x, 7); Snd.play('boom'); F.shake = .6; } } else if (this.t > .5) this.set('idle'); }
    else if (S === 'held') { P = POSES.hit; k = 24; if (this.t > .7) this.set('idle'); }
    else if (S === 'atk') {
      const an = this.an, T1 = an.d / this.spd, at = an.at / this.spd; if (!this.done && !this.behind) { const u = this.aim(), q = 1 - Math.exp(-dt * 5); this.au = [this.au[0] + (u[0] - this.au[0]) * q, this.au[1] + (u[1] - this.au[1]) * q]; } P = sampleAnim(an, this.y > .15 || (this.kind === 'smash' && !this.done) ? Math.min(this.kind === 'smash' && !this.done ? .3 : .6, this.t / T1) : Math.min(1, this.t / T1)); k = 46; if (this.t < at) this.x += this.dir * Math.max(0, Math.min(this.gap - 1.2, 4 * dt));
      if (this.t > at * .5 && this.t < at * 1.5) { const j = an.lim === 'kN' ? 'fN' : an.lim === 'eF' ? 'hF' : 'hN', w = j === 'hN' && this.h.wp && this.h.wp !== 'bow' ? this.m.tip() : this.m.world(j); FX.p(w.x, w.y, w.z, 0, 0, 0, this.h.fx, .22, this.kind === 'heavy' ? .55 : .36); if (this.kind === 'air' && this.y > .1) this.v = this.dir * 6; }
      if (!this.done && this.t >= at && (this.kind !== 'smash' || this.y < .35)) { this.done = true; const K = this.kind, heavy = K === 'heavy' || K === 'smash' || K === 'ender'; if (this.name === 'shoot') { const w = this.m.world('hF'), far = this.gap > RANGE + .35, to = f.m.world('ch'); this.sfx('bow'); FX.shotAs('arrow', w, to, this.h.fx, far ? .16 : .08, .9); if (far) F.later(.16, () => f.hitBy(this, 1.7, { kind: 'heavy' })); } if (/^(swipe|slash|spin)/.test(this.name)) FX.arc(V().set(this.x + this.dir * .7, 1.35 * this.m.B.h, .3), this.h.fx, this.dir, heavy ? 1.5 : 1.1); if (this.name === 'slam') { FX.ring(V().set(this.x + this.dir, 0, 0), this.h.fx, 2.4); FX.rocks(this.x + this.dir, 6); }
        if (K === 'low') FX.arc(V().set(this.x + this.dir * .7, .3, .3), this.h.fx, this.dir, 1.2); if (K === 'launch') { FX.pillar(V().set(this.x + this.dir * 1.1, 0, 0), this.h.fx, .35, .3); this.chain = 1; }
        const high = f.y - this.y > 1.7, off = Math.abs((f.x - this.x) * this.au[1] - (f.z - this.z) * this.au[0]), wide = off > .62 || this.behind && Math.abs(f.x - this.x) > .35; if (wide && this.gap < RANGE && !f.dead) { F.emit('word', { f, w: 'เบี่ยงหลบ!', c: '#fff' }); f.power(8); } if (!wide && this.gap < RANGE + (heavy || K === 'air' ? .35 : .15) && !high) this.landed = f.hitBy(this, { heavy: 2.3, smash: 1.9, ender: 1.7, low: 1.1, launch: 1.25, air: 1.25 }[K] || (this.chain >= this.cl ? 1.5 : 1), { kind: K === 'smash' ? 'heavy' : K === 'ender' || K === 'air' ? 'light' : K, low: K === 'low', end: K === 'ender' || K === 'smash' || (K === 'light' && this.chain >= this.cl) }); }
      if (this.st === 'atk' && this.t > T1 + (this.landed ? .02 : .1) && this.y <= 0) this.set('idle');
    } else if (S === 'sp') { this.spStep(dt); if (this.st === 'sp') { if (this.h.wp === 'flute' && (this.phase === 'cast' || this.s.k === 'beam' || this.s.k === 'sky')) P = POSES.flute; else if (this.h.wp === 'bow' && (this.phase === 'cast' ? this.s.k !== 'rush' : this.s.k === 'beam' || this.s.k === 'sky')) P = POSES.draw; else if (this.s.k === 'ram' && this.n && (this.phase !== 'cast' || this.t > .12)) P = this.phase !== 'cast' && this.rp === 3 && this.i >= this.s.h ? POSES.power : POSES.ram; else if (this.phase === 'cast') P = this.n === 3 ? POSES.power : this.s.k === 'sky' ? POSES.raise : this.s.k === 'beam' || this.s.k === 'proj' ? POSES.cast : POSES.power; else if (this.s.k === 'sky' && (this.h.mv || MOVES[this.h.id])[this.n - 1]) { const M = (this.h.mv || MOVES[this.h.id])[this.n - 1], q = this.t / .62; P = sampleAnim(ANIMS[M[Math.floor(q) % M.length]], Math.min(1, .2 + (q % 1) * .7)); if (this.h.id === 'thot' && F.rng() < .1) FX.dust(this.x, 0, 2); } else if (this.s.k === 'sky') P = POSES.raise; else if (this.s.k === 'beam') P = POSES.cast; else if (this.an) { this.anT += dt; P = sampleAnim(this.an, Math.min(1, this.anT / this.an.d)); if (P.spin) P.spin = 0; } k = 34; } }
    else if (S === 'hit') { P = POSES[this.hv]; k = this.t < .16 ? 44 : 14; if (this.t > this.dur) this.set('idle'); }
    else if (S === 'bstun') { P = POSES.block; k = 30; if (this.t > this.dur) this.set('idle'); }
    else if (S === 'stun') { P = POSES.stun; k = 14; if (F.rng() < .25) { const w = this.m.world('hd'), a = this.t * 9; FX.p(w.x + Math.cos(a) * .3, w.y + .4, Math.sin(a) * .3, 0, 0, 0, '#ffe45c', .4, .22); } if (this.t > this.dur) this.set('idle'); }
    else if (S === 'fall') { if (this.t < .4 || this.y > .1) { P = POSES.fall; k = 20; } else if (this.t < .8) { P = POSES.down; k = 24; if (!this.thud) { this.thud = 1; this.sfx('thud'); if (!this.dead && F.on && f.free && (F.tntT || 0) < F.clock) { F.tntT = F.clock + 11; f.tnt = 1.1; F.emit('line', { f, k: 't' }); } FX.dust(this.x, 0, 9, 1.4); F.shake = Math.max(F.shake, .25); } } else { P = POSES.getup; k = 12; if (this.t > 1.45) { this.thud = 0; this.jug = 0; this.set('idle'); this.inv = .25; } } }
    else if (S === 'ko') { P = this.t < .4 || this.y > .12 ? POSES.fall : POSES.down; k = 15; }
    else if (S === 'win') { P = POSES.win; k = 7; }
    if (!['fwd', 'back', 'lunge', 'jump'].includes(this.st)) this.v *= Math.exp(-6 * dt); this.x += this.v * dt; if (!free) { this.m.gz = 0; const d = (this.x - x0) * this.dir; if (d) { const u = this.st === 'atk' && this.au ? this.au : this.aim(); this.x = x0 + u[0] * d; this.z += u[1] * d; } } /* การเคลื่อนที่ทุกท่าวิ่งไปตามทิศที่เล็ง */ this.m.lift = this.y / this.m.B.h; this.m.vy = this.vy; { const en = F.on ? 0 : Math.max(0, F.ent) * 1.7; this.m.fix = 1; this.m.root.position.x = this.x - this.side * en; this.m.gv = F.ent > 0 && !F.on ? this.side * 1.36 : this.v; if (this.land) { this.land = 0; this.m.land = 1; } } this.lp = P; this.m.update(dt, P, k); { const l = S === 'atk' && this.an ? this.an.lim : 'eN', wpn = l === 'eN' && this.h.wp && this.h.wp !== 'bow', on = (S === 'atk' && this.an && this.t < this.an.d * .62 && this.t > this.an.at * .35) || (S === 'sp' && this.phase === 'go'); if (l !== this.tl) { this.tl = l; this.tr.cut(); } this.m.world(l === 'kN' ? 'kN' : l === 'eF' ? 'eF' : wpn ? 'hN' : 'eN', this.t0); if (wpn) this.m.tip(this.t1); else this.m.world(l === 'kN' ? 'fN' : l === 'eF' ? 'hF' : 'hN', this.t1); this.tr.push(this.t0, this.t1, on); }
    { const go = S === 'sp' && this.phase === 'go', q = go && ['rush', 'quake', 'ram'].includes(this.s.k) || S === 'lunge' || S === 'fwd' || (S === 'atk' && this.an && ['heavy', 'smash', 'ender', 'launch'].includes(this.kind) && this.t < this.an.at / this.spd * 1.1); if (q && (this.gT = (this.gT || 0) - dt) <= 0) { this.gT = go ? .045 : .055; FX.ghost(this.m, go ? this.s.c || this.h.fx : this.h.fx, go ? .3 : .2, go ? .55 : .32); } }
    if (this.shadow && F.rng() < .35) { const w = this.m.world(['hd', 'ch', 'hN', 'kF'][F.rng() * 4 | 0]); FX.p(w.x + (F.rng() - .5) * .3, w.y, w.z, 0, .8, 0, '#a03bff', .6, .38); }
    if (this.stat.fury && F.rng() < .5) { const w = this.m.world('hips'); FX.p(w.x + (F.rng() - .5) * .6, w.y, w.z, 0, 2, 0, '#ff6a3c', .5, .3); }
  }
}
class AI {
  constructor(f, skill) { this.f = f; this.k = skill; this.x = skill > 1 ? Math.min(1, skill - 1) : null; this.wait = .9; this.plan = 0; this.hold = 0; this.save = f.F.opt.ult || f.F.rng() < .6; }
  // เก็บเกจไว้ปล่อยท่าไม้ตายเป็นช่วง ๆ ไม่รีบใช้สกิลเล็กทุกครั้ง
  get rdy() { const f = this.f; return f.pow >= (f.A && f.aw <= 0 ? 200 : this.save ? 300 : 100); } // มีเกราะให้สวม: สวมทันทีที่เกจถึง
  update(dt) {
    const f = this.f, o = f.foe, k = this.k, R = f.F.rng; if (f.dead || o.dead) return; this.wait -= dt; this.hold -= dt; if (this.hold <= 0) f.blk = false;
    if (f.canClash && o.cid !== this.cid) { this.cid = o.cid = (o.cid || 0) + 1; if (f.pow >= 100 && R() < (this.x != null ? .62 + this.x * .33 : .3 + k * .5)) f.cmd(o.n === 3 && f.pow >= 300 ? 'sp3' : f.pow >= 200 && o.n > 1 ? 'sp2' : 'sp1'); } if (o.st !== 'sp') { o.cid = 0; this.cid = -1; }
    if (f.st === 'sp' && f.n !== this.un) { this.un = f.n; this.save = f.F.opt.ult || R() < .6; } if (f.st !== 'sp') this.un = 0;
    this.roam(dt); const threat = (o.st === 'atk' && !o.done) || o.st === 'lunge' || (o.st === 'sp');
    if (this.x != null) return this.pro(dt, f, o, R);
    if (threat && o !== this.seen) { this.seen = o; if (f.free && R() < .1 + k * .62) { if (o.st === 'atk' && o.kind === 'heavy' || R() < .16 * k) f.cmd('back'); else { f.blk = true; f.blkT = R() < k * .16 ? 0 : 1; this.hold = .35 + R() * .3; } } } if (!threat) this.seen = null;
    if (f.st === 'jump' && f.t > .22 && !(f.jx && !f.behind) && !f.buf && f.gap < 2.6) f.cmd(R() < .6 ? 'light' : 'heavy');
    if (o.st === 'charge' && f.free && o.t > .12 && R() < k * dt * 7) f.cmd(R() < .5 ? 'back' : 'light');
    if (f.st === 'atk' && f.landed && this.plan > 0 && !f.buf) { f.cmd(o.st === 'air' && this.plan > 0 ? 'light' : this.rdy && R() < .25 + k * .4 ? 'sp' : f.kind === 'light' && f.chain > 0 && R() < .3 ? 'heavy' : 'light'); this.plan--; }
    if (this.wait > 0 || !f.free || f.blk) return;
    const open = o.st === 'stun' || o.st === 'charge'; this.wait = open ? .1 : (.95 - k * .62) * (.5 + R());
    if (this.rdy && R() < (f.pow >= 300 ? .55 : .2) + k * .4 && (o.free || open)) { if (!this.save && f.pow < 200 && k > .55 && R() < .5) return; f.cmd('sp'); return; }
    if (f.gap > 2.4 && f.h.wp === 'bow' && R() < .4) { f.cmd('heavy'); return; } if (f.gap > 2.6 && R() < .3 && !open) { f.cmd('fwd'); return; }
    if (o.blk && R() < .25 + k * .35) { f.cmd(f.gap < 1.45 && R() < .55 ? 'fwd' : 'heavy'); return; } if (f.gap < RANGE && R() < .22) { this.plan = 2 + (R() * 2 | 0); f.cmd(R() < .5 ? 'low' : 'launch'); return; } if (f.gap > 1.8 && f.gap < 3.6 && R() < .16) { f.cmd('jump'); return; } if (f.gap < 2 && R() < .16) { f.cmd('back'); return; }
    this.plan = 1 + (R() * (1.4 + k * 2.4) | 0); f.cmd('light');
  }
  // เดินวนรอบคู่ต่อสู้เป็นช่วง ๆ และกระโดดข้ามไปตีอีกด้าน
  roam(dt) {
    const f = this.f, o = f.foe, R = f.F.rng; this.rt = (this.rt === undefined ? 1 + R() * 1.5 : this.rt) - dt; if (this.rm > 0) { this.rm -= dt; if (this.rm <= 0 || o.st === 'atk' && R() < dt * 6) { this.rm = 0; f.wx = f.wz = 0; } return; }
    if (this.rt > 0 || !f.free || f.blk || f.gap > 4) return; this.rt = 1.4 + R() * 2.2; const r = R();
    if (r < .3 && f.gap < 2.3 && Math.abs(f.x) < HALF - 1.6) { f.jx = f.dir * 5; f.cmd('jump'); return; }
    this.rm = .35 + R() * .45; f.wz = Math.abs(f.z) > .5 ? -Math.sign(f.z) : R() < .5 ? 1 : -1; if (r < .62) { this.rm = 1.1 + R() * .5; f.wx = f.dir; } else f.wx = r < .8 ? 0 : -f.dir * .6;
  }
  // ระดับโหด: อ่านท่าแล้วเลือกรับให้ถูก (การ์ด/ปัดป้อง/หลบ/แก้จับทุ่ม) สวนทันทีที่พลาด และต่อคอมโบงัดลอยจนจบด้วยสกิล x = 0→1 ตามเลเวล
  pro(dt, f, o, R) {
    const x = this.x, near = f.gap < RANGE + .45, key = o.st === 'atk' ? o.an : o.st === 'charge' || o.st === 'lunge' || o.st === 'grab' || (o.st === 'sp' && o.phase === 'go') ? o.st : o.st === 'jump' && near ? 'jump' : null;
    if (key && (key !== this.key || o.t < this.kt)) { this.re = R() * .045 + .075 * (1 - x); this.ans = null; const r = R(), ok = .82 + .15 * x; // ตัดสินใจครั้งเดียวต่อหนึ่งท่า
      this.pick = r > ok ? 'miss' : key === 'charge' ? (near && R() < .55 ? 'poke' : 'wait') : key === 'grab' ? 'back' : o.st === 'atk' && o.kind === 'heavy' ? 'dodge' : o.st === 'atk' && o.kind === 'light' && R() < .10 + .24 * x ? 'parry' : 'guard'; }
    this.key = key; this.kt = o.t;
    if (key && this.pick !== 'miss' && !this.ans && o.t >= this.re) { const at = o.st === 'atk' ? o.an.at / o.spd : .2, left = at - o.t, P = this.pick;
      if (P === 'poke') { if (f.free) { f.blk = false; f.cmd('light'); this.ans = 1; } }
      else if (P === 'back') { if (f.free || (f.st === 'atk' && f.landed)) { f.blk = false; f.cmd(R() < .5 ? 'back' : 'jump'); this.ans = 1; } }
      else if (P === 'dodge') { if (left < .17 && !o.done) { f.blk = false; f.cmd('back'); this.ans = 1; this.pun = .5; } }
      else if (P === 'parry') { if (left < .13 && f.free && !o.done) { f.blk = true; f.blkT = 0; this.hold = .22; this.ans = 1; } }
      else if (P === 'guard' && !o.done && (f.free || f.st === 'bstun')) { f.blk = true; f.blkT = Math.max(f.blkT, .21); this.hold = Math.max(.12, left + .1); this.ans = o.st === 'atk' ? 1 : null; } }
    // จังหวะสวน: อีกฝ่ายฟาดลม จบท่า หรือมึน
    this.pun = Math.max(0, (this.pun || 0) - dt); const spent = o.st === 'atk' && o.done && (!o.landed || o.chain >= o.cl) && o.t > o.an.at / o.spd + .05, open = o.st === 'stun' || spent || this.pun > 0 && !key;
    if (open && f.st === 'block' && o.st !== 'atk') { f.blk = false; } if (spent && f.blk && o.chain >= o.cl) { f.blk = false; }
    if (f.st === 'jump' && f.t > .2 && !(f.jx && !f.behind) && !f.buf && f.gap < 2.6) f.cmd(R() < .45 ? 'light' : 'heavy');
    const arm = f.A && f.aw <= 0, kill = f.pow >= 100 && o.hp < f.atk * (f.pow >= 300 ? 8 : f.pow >= 200 ? 3.4 : 2.4), bank = arm ? 200 : this.save ? 300 : 200, sp = arm && f.pow >= 200 && f.pow < 300 ? 'sp2' : 'sp';
    if (f.st === 'atk' && f.landed && !f.buf) { const hurt = o.st === 'hit' || o.st === 'air' || o.st === 'stun', q = f.t > f.an.at / f.spd + .02; if (q && hurt && R() < dt * (16 + 20 * x)) {
      if ((f.pow >= bank || kill) && (o.st !== 'air' || o.jug > 1) && R() < .45 + .4 * x) { f.cmd(sp); return; }
      f.cmd(o.st === 'air' ? 'light' : f.chain === 2 && R() < .45 + .45 * x ? 'heavy' : 'light'); return; }
      if (q && o.blk && R() < dt * 5) { if (R() < .4) f.cmd('low'); return; } }
    if (!f.free || f.blk || (this.wait > 0 && !open)) return; this.wait = (.34 - .24 * x) * (.45 + R());
    if ((f.pow >= bank || kill) && (open || o.free && R() < .22 + .2 * x) && f.gap < 4) { f.cmd(sp); this.save = R() < .6; return; }
    if (open) { f.cmd(f.gap > 2.6 ? 'fwd' : 'light'); return; }
    if (key && this.pick !== 'miss') return;
    if (f.gap > 2.4 && f.h.wp === 'bow' && R() < .45) { f.cmd('heavy'); return; } if (f.gap > 2.7) { f.cmd(R() < .8 ? 'fwd' : 'jump'); return; }
    if (o.blk) { const r = R(); f.cmd(r < .55 ? (f.gap < 1.45 ? 'fwd' : 'light') : r < .85 ? 'heavy' : 'back'); return; }
    if (f.gap < RANGE + .3 && o.free && R() < .34 + .22 * x) { f.blk = true; f.blkT = 1; this.hold = .16 + R() * .3; this.wait = this.hold; return; } // ตั้งการ์ดรอจังหวะสวน
    const r = R(); if (r < .10 && f.gap < 2) { f.cmd('back'); this.wait = .12; return; } if (r < .18 && f.gap > 1.7) { f.cmd('jump'); return; } if (f.gap < RANGE && r < .34) { f.cmd(r < .25 ? 'low' : 'launch'); return; } if (r < .42 && f.gap < 1.45) { f.cmd('fwd'); return; } f.cmd('light');
  }
}
class Fight {
  constructor(o) { // {arena, a, b, ai, auto}
    this.opt = o; this.rng = Math.random; this.scene = o.scene || buildArena(o.arena); FX.attach(this.scene); this.ev = []; this.q = []; this.time = this.T0 = o.sv || (o.live ? 180 : 99); this.cnt = { sp: 0, ult: 0, parry: 0, launch: 0, grab: 0, fin: 0 }; this.stop = 0; this.shake = 0; this.on = false; this.slow = 1; this.cine = null; this.clock = 0; this.ent = 1; this.over = null; this.overT = 0;
    this.a = new Fighter(this, o.a, 1); this.b = new Fighter(this, o.b, -1); this.scene.add(this.a.m.root, this.b.m.root, this.a.tr.m, this.b.tr.m, ...(this.gems || [])); this.ai = o.two || o.train ? [] : [new AI(this.b, o.ai)]; if (o.auto) this.ai.push(new AI(this.a, o.auto));
  }
  emit(k, d) { this.ev.push([k, d]); const c = this.cnt; if (k === 'special' && d.f === this.a) { c.sp++; if (d.n === 3) c.ult++; } else if (k === 'word') { if (d.w === 'ปัดป้อง!' && d.f === this.a) c.parry++; else if (d.w === 'งัดลอย!' && d.f === this.b) c.launch++; else if (d.w === 'จับทุ่ม!' && d.f === this.b) c.grab++; } }
  later(t, fn) { this.q.push({ t, fn }); }
  ko(f) { if (this.over) return; if (f === this.b && (this.hold > 0 || this.a.st === 'sp' && this.a.n === 3)) this.cnt.fin = 1; this.over = f === this.a ? 'lose' : 'win'; this.on = false; this.q = []; this.slow = .22; this.shake = 1; this.emit('ko', { win: this.over === 'win' }); Snd.play('ko'); }
  update(raw) {
    this.hold = Math.max(0, (this.hold || 0) - raw); const n = Math.max(...[this.a, this.b].map(f => f.st === 'sp' ? f.n : 0)); if (n === 3) this.hold = .7; if (this.scene.userData.dim) this.scene.userData.dim(this.hold > 0 ? .3 : n === 2 ? .34 : n ? .46 : 1, raw);
    if (this.ent > 0) this.ent -= raw / 1.25;
    this.clock += raw; this.shake = Math.max(0, this.shake - raw * 2.6); this.punch = Math.max(0, (this.punch || 0) - raw * 3.2); if (this.stop > 0) { this.stop -= raw; return FX.update(raw * .4); }
    if (this.over) { this.overT += raw; if (this.overT > .9) this.slow = Math.min(1, this.slow + raw * 2); const w = this.over === 'win' ? this.a : this.b; if (this.overT > 1.7 && w.st !== 'win') w.set('win'); }
    const dt = Math.min(.05, raw) * this.slow; this.pdt = dt;
    if (this.duel && !this.over) { this.duelStep(raw); return FX.update(raw); }
    if (this.pend && (this.over || (this.pend.t -= raw) <= 0)) { const f = this.pend.f; this.pend = null; if (!this.over && f.st === 'sp') this.opt.live ? f.fire() : this.startRes(f); }
    if (this.cine) { const c = this.cine, h = raw * c.sp; c.t -= h; c.f.update(Math.min(h, .05)); if (c.t <= 0) this.endCine(); this.place(); return FX.update(dt); }
    if (this.focus && (this.focus.t -= raw) <= 0) this.focus = null; if (!this.over && this.slow < 1) this.slow = Math.min(1, this.slow + raw * (this.focus && this.slow < .3 ? .32 : 1.25));
    if (this.on && this.opt.train) { this.time = 99; this.a.pow = Math.max(this.a.pow, this.a.st === 'sp' ? 0 : 300); this.a.hp = this.a.max; if (this.b.combo === 0 && this.a.cT <= 0) this.b.hp = Math.min(this.b.max, this.b.hp + this.b.max * dt); }
    if (this.on) { this.time -= dt; if (this.time <= 0 && this.opt.two && Math.abs(this.a.hp / this.a.max - this.b.hp / this.b.max) < .001) { this.time = 10; for (const f of [this.a, this.b]) this.emit('word', { f, w: 'ต่อเวลา!', c: '#ffc21a' }); }
      if (this.time <= 0) { this.time = 0; const l = this.opt.sv || this.a.hp / this.a.max >= this.b.hp / this.b.max ? this.b : this.a; l.hp = 0; if (l.h.id === 'chuchok') l.burst(); l.set('ko'); this.ko(l); } if (!this.gift) for (const a of this.ai) a.update(dt); }
    this.q = this.q.filter(e => (e.t -= dt) > 0 || (this.on && e.fn(), false));
    this.a.update(dt); this.b.update(dt); this.place(); FX.update(dt);
  }
  // จบฉากท่าไม้ตาย (หรือกดข้าม): กลับเข้าฉากสู้แบบสโลว์แล้วค่อย ๆ เร่ง
  endCine() { const c = this.cine; if (!c) return; this.cine = null; const f = c.f; if (f.st === 'sp' && f.phase === 'cast') f.t = f.cast; this.slow = .3; this.flash = f.h.fx; this.shake = .8; this.emit('cineEnd', { f }); }
  place() {
    const { a, b } = this, held = a.st === 'held' || b.st === 'held', live = !a.dead && !b.dead && !held;
    // ตัวชนกันเป็นวงรี: เดินอ้อมทางลึกได้ กระโดดสูงพอข้ามได้ ซ้อนกันอยู่จะค่อย ๆ ดันออก
    if (live && Math.abs(a.y - b.y) < .7) { let dx = b.x - a.x, dz = b.z - a.z; if (Math.abs(dx) < .01) dx = .01 * (a.dir || 1); const e = Math.hypot(dx / GAP, dz / BODYZ); if (e < 1) { const q = Math.hypot(dx, dz), m = Math.min(.17, q * (1 / e - 1)) / 2 / q; a.x -= dx * m; b.x += dx * m; a.z -= dz * m; b.z += dz * m; } }
    { const o = Math.abs(b.x - a.x) - 6; if (o > 0) { const s = Math.sign(b.x - a.x) * o / 2; a.x += s; b.x -= s; } }
    for (const f of [a, b]) { f.x = Math.max(-HALF, Math.min(HALF, f.x)); f.z = Math.max(-ZR, Math.min(ZR, f.z)); }
    // ไม่มีใครเดินอยู่: ค่อย ๆ กลับมาเส้นกลาง คนดูจะเห็นทั้งสองตัวชัด
    if (!a.wz && !b.wz && !this.cine) { const k = Math.exp(-(this.pdt || 0) * .7); a.z *= k; b.z *= k; } PV.z = (a.z + b.z) / 2;
    const en = this.on ? 0 : Math.max(0, this.ent) * 1.7, q = 1 - Math.exp(-(this.pdt || .016) * 13);
    for (const f of [a, b]) { f.m.root.position.x = f.x - f.side * en; f.m.root.position.z = f.z; const win = f.st === 'win', u = f.st === 'atk' && f.au ? f.au : f.aim(), t = win ? f.dir * Math.PI / 2 * .45 : Math.atan2(u[0], u[1] + .25); if (f.yaw === null) f.yaw = t; let d = t - f.yaw; d -= Math.round(d / 6.28319) * 6.28319; f.yaw += d * q; f.m.root.rotation.y = f.yaw; }
  }
  dispose() { this.duel = null; FX.clear(); for (const f of [this.a, this.b]) { this.scene.remove(f.m.root, f.tr.m); f.m.dispose(); if (f.mx) (f.m === f.mx ? f.mb : f.mx).dispose(); f.tr.dispose(); } this.scene.traverse(o => { if (o.geometry && !o.isSprite && !Object.values(GEO).includes(o.geometry)) o.geometry.dispose(); }); }
}
