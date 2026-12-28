// กติกาการต่อสู้: ไม่ยุ่งกับ UI โดยตรง ส่งเหตุการณ์ออกทาง onEvent
const BASE_HP = 1150, BASE_ATK = 34, MAXP = 300, HALF = 6.2, GAP = 1.05, RANGE = 1.75;
const V = () => new T.Vector3();
class Fighter {
  constructor(F, spec, side) {
    const h = this.h = H[spec.id]; this.F = F; this.side = side; this.lv = spec.lv || 1; this.shadow = spec.shadow; const k = 1 + .11 * (this.lv - 1);
    this.max = Math.round(BASE_HP * h.hp * k * (spec.hpK || 1)); this.hp = spec.hp ? Math.min(this.max, spec.hp) : this.max; this.atk = BASE_ATK * h.atk * k * (spec.atkK || 1);
    this.x = side * -1.9; this.dir = side; this.pow = spec.pow || 0; this.st = 'idle'; this.t = 0; this.v = 0; this.stat = {}; this.shield = 0; this.shT = 4; this.combo = 0; this.best = 0; this.cT = 0; this.hits = 0; this.inv = 0; this.blk = false; this.blkT = 9; this.safe = 0; this.chain = 0; this.buf = null; this.crit = 0; this.taken = 0;
    this.m = new Model(spec.id, { shadow: spec.shadow, alt: spec.alt }); this.m.mirror = side < 0; this.m.root.rotation.y = side * Math.PI / 2; this.m.root.position.x = this.x;
  }
  get foe() { return this.side > 0 ? this.F.b : this.F.a; }
  get gap() { return Math.abs(this.foe.x - this.x); }
  get free() { return this.st === 'idle' || this.st === 'block'; }
  get spd() { return this.h.spd * (this.stat.chill ? .72 : 1); }
  get dead() { return this.hp <= 0; }
  set(st, o = {}) { this.st = st; this.t = 0; this.an = null; Object.assign(this, o); }
  // คำสั่งจากผู้เล่นหรือ AI
  cmd(c) { this.buf = c; this.bufT = .32; }
  act(c) {
    const canChain = this.st === 'atk' && this.landed && this.t > this.an.at / this.spd + .07 && this.chain < 4;
    if (c === 'light') {
      if (!(this.free || canChain)) return false;
      if (this.free) this.chain = 0;
      if (this.gap > RANGE) { this.set('lunge', { landed: false }); Snd.play('dash'); return true; }
      this.start(this.h.chain[this.chain % 4], 'light'); this.chain++; return true;
    }
    if (c === 'heavy') { if (!(this.free || canChain)) return false; this.set('charge', { cd: .34 / this.spd }); return true; }
    if (c === 'back') { if (!(this.free || (this.st === 'atk' && this.landed))) return false; this.set('back'); this.inv = .26; Snd.play('dash'); return true; }
    if (c === 'fwd') { if (!this.free) return false; this.set('fwd'); Snd.play('dash'); return true; }
    if (c === 'sp') { if (!(this.free || canChain) || this.pow < 100) return false; this.special(Math.min(3, Math.floor(this.pow / 100))); return true; }
    return true;
  }
  start(name, kind) { this.set('atk', { kind, landed: false, done: false }); this.an = ANIMS[name]; this.name = name; Snd.play('swing'); }
  special(n) {
    const s = this.h.sp[n - 1]; this.pow -= n * 100; this.set('sp', { s, n, i: 0, phase: 'cast', cast: n === 3 ? 1.35 : .5, nx: 0 }); this.inv = 0;
    this.F.emit('special', { f: this, s, n }); Snd.play(n === 3 ? 'ult' : 'cast'); if (n === 3) this.F.cine = { f: this, t: 1.35 };
    if (s.self) this.give(s.self); if (s.heal) this.heal(this.max * s.heal / 100); if (s.drain) { const d = Math.min(this.foe.pow, s.drain); this.foe.pow -= d; }
    FX.ring(V().set(this.x, .1, 0), this.h.fx, 2.4);
  }
  give(k) { this.stat[k] = STATUS[k].d; if (STATUS[k].dot) this.dotT = this.dotT || .5; this.F.emit('status', { f: this, k }); }
  heal(n) { if (this.dead) return; const b = this.hp; this.hp = Math.min(this.max, this.hp + n); if (this.hp - b > 3) this.F.emit('num', { f: this, n: Math.round(this.hp - b), heal: 1 }); }
  power(n) { this.pow = Math.min(MAXP, this.pow + n); }
  // คืน true ถ้าโดน
  hitBy(a, mul, o = {}) {
    const F = this.F, p = this.m.world(o.low ? 'sp' : 'hd'); p.x -= this.dir * -.12; p.y -= .08;
    if (this.dead) return false;
    if (this.inv > 0 && !o.sure) { if (!this.evT) { this.evT = .5; F.emit('word', { f: this, w: 'หลบได้!', c: '#fff' }); this.power(12); if (this.h.id === 'kin') this.crit = 1; } return false; }
    let d = a.atk * mul * (.94 + F.rng() * .12); const A = CLASSES[a.h.cls], B = CLASSES[this.h.cls];
    if (A.beats === this.h.cls) d *= 1.15; else if (B.beats === a.h.cls) d *= .9;
    if (a.stat.fury) d *= 1.25; if (a.h.id === 'smi' && a.hp < a.max * .3) d *= 1.3; if (a.h.id === 'van') d *= 1 + Math.min(.6, a.combo * .06); if (this.h.id === 'yak') d *= .85; if (this.stat.armor) d *= .7;
    let crit = false; if (a.crit) { d *= 2; a.crit = 0; crit = true; } else if (F.rng() < .08) { d *= 1.5; crit = true; }
    const guard = this.blk && (this.st === 'block' || this.st === 'idle' || this.st === 'bstun') && !o.sure;
    if (guard && o.kind === 'light' && this.blkT < .2) { a.set('stun', { dur: 1.15 }); a.chain = 0; this.power(25); if (this.h.id === 'kin') this.crit = 1; F.emit('word', { f: this, w: 'ปัดป้อง!', c: '#7ff4ff' }); FX.star(p, '#7ff4ff', 1.6); FX.ring(p, '#7ff4ff', 1.6, 0, .3); Snd.play('parry'); F.stop = .12; return false; }
    if (guard && o.kind === 'heavy') { this.damage(d * .5, a); this.set('stun', { dur: .95 }); this.blk = false; F.emit('word', { f: this, w: 'การ์ดแตก!', c: '#ffb627' }); FX.star(p, '#ffb627', 2); F.stop = .12; F.shake = .5; Snd.play('heavy'); return true; }
    if (guard) { this.damage(d * .22, a, 1); this.set('bstun', { dur: .2 }); this.v = -this.dir * 2.2; FX.star(p, '#a9c4ff', .7); Snd.play('block'); a.power(4); F.stop = .035; return true; }
    d = Math.round(d); a.hits++; a.combo++; a.cT = 1.5; a.best = Math.max(a.best, a.combo); this.combo = 0; this.damage(d, a); this.safe = 0; F.emit('num', { f: this, n: d, crit, combo: a.combo, by: a });
    a.power(o.kind === 'sp' ? 0 : o.kind === 'heavy' ? 20 : 11); this.power(o.kind === 'sp' ? 4 : 8); this.m.flash = 1; const big = o.end || o.kind === 'heavy';
    FX.star(p, a.h.fx, big ? 1.9 : 1.1); FX.burst(p, a.h.fx, big ? 26 : 12, big ? 7 : 4.5); Snd.play(big ? 'heavy' : 'hit'); F.stop = big ? .1 : .055; F.shake = Math.max(F.shake, big ? .55 : .18);
    const r = F.rng(); if (a.h.id === 'nak' && r < .28) this.give('chill'); if (a.h.id === 'smi' && r < .18) this.give('bleed'); if (a.h.id === 'kho') { const s = Math.min(9, this.pow); this.pow -= s; a.power(s); } if (a.h.id === 'kal') a.heal(d * .1);
    if (a.h.id === 'mek' && a.hits % 5 === 0 && !this.dead) { FX.bolt(this.x, '#ffe45c'); this.damage(a.atk * .55, a); F.emit('num', { f: this, n: Math.round(a.atk * .55) }); Snd.play('zap'); }
    if (this.dead) return true;
    if (this.h.id === 'yak' && (this.st === 'charge' || (this.st === 'atk' && this.kind === 'heavy')) && o.kind !== 'sp') return true;
    if (this.st === 'sp') return true;
    if (o.end || o.kind === 'heavy') { this.set('fall'); this.v = -this.dir * (o.kind === 'sp' ? 6 : 5); this.inv = 9; } else { this.set('hit', { dur: .44 }); this.v = -this.dir * (o.kind === 'sp' ? .8 : 1.5); }
    return true;
  }
  damage(d, by, soft) {
    if (this.shield > 0) { const s = Math.min(this.shield, d); this.shield -= s; d -= s; } if (this.F.tut && this.side > 0) d = Math.min(d, this.hp - 1);
    this.hp = Math.max(0, this.hp - d); this.taken += d; if (this.dead) { this.blk = false; this.set('ko'); this.v = -this.dir * 5; this.F.ko(this); }
  }
  spStep(dt) {
    const s = this.s, f = this.foe, F = this.F, c = this.h.fx; if (this.phase === 'cast') {
      if (F.rng() < .8) { const a = F.rng() * 6.283; FX.p(this.x + Math.cos(a) * 1.1, .2 + F.rng() * 1.8, Math.sin(a) * 1.1, -Math.cos(a) * 2.2, 1, -Math.sin(a) * 2.2, c, .45, .24); }
      if (this.t < this.cast) return; this.phase = 'go'; this.t = 0; this.nx = 0; if (s.k === 'beam') { Snd.play('boom'); const a = this.m.world('hN').setZ(0).setY(1.35), far = V().set(f.x + this.dir * 5, 1.3, 0); a.x += this.dir * .35; FX.beam(a, far, c, .13 * s.h + .25, this.n === 3 ? .5 : .32); }
    }
    const each = s.d / s.h, sure = this.n === 3; const land = (x = {}) => { const end = this.i >= s.h; if (f.hitBy(this, each, { kind: 'sp', end, sure, low: s.k === 'quake', ...x }) && s.st && !(f.blk && !sure)) f.give(s.st); };
    if (s.k === 'rush') { if (this.gap > 1.35) { this.x += this.dir * Math.min(17 * dt, this.gap - 1.3); FX.p(this.x, .6 + F.rng() * .9, 0, 0, 0, 0, c, .35, .7); }
      if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + (s.h > 8 ? .1 : .16); this.an = ANIMS[this.h.chain[this.i % 4]]; this.anT = this.an.at * .5; this.i++; if (this.gap < 2.1) { FX.arc(V().set(this.x + this.dir * .7, 1.35, .35), c, this.dir, 1.2); land(); } } }
    else if (s.k === 'proj') { const gap = s.h > 6 ? .1 : .17; if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + gap; this.i++; this.an = ANIMS[this.i % 2 ? 'jab' : 'cross']; this.anT = .05; const last = this.i >= s.h, a = this.m.world(this.i % 2 ? 'hF' : 'hN'), b = f.m.world('ch'); b.y += (F.rng() - .5) * .5; Snd.play('swing'); FX.shot(a, b, c, .24, this.n === 3 ? 1.3 : 1); F.later(.24, () => { if (f.hitBy(this, each, { kind: 'sp', end: last, sure }) && s.st && !(f.blk && !sure)) f.give(s.st); }); } }
    else if (s.k === 'beam') { if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + .13; this.i++; F.shake = Math.max(F.shake, .25); land(); FX.burst(V().set(f.x, 1.3, 0), c, 8, 5); } }
    else if (s.k === 'sky') { if (this.t >= this.nx && this.i < s.h) { this.nx = this.t + (s.h > 6 ? .11 : .2); this.i++; Snd.play('zap'); FX.bolt(f.x + (F.rng() - .5) * .3, c); land(); } }
    else if (s.k === 'quake') { const per = s.h > 1 ? .42 : .5, loc = this.t % per; if (this.gap > 1.8 && loc < .24) this.x += this.dir * Math.min(12 * dt, this.gap - 1.7); this.an = ANIMS.slam; this.anT = loc / per * this.an.d; if (this.i < s.h && this.t > this.i * per + per * .52) { this.i++; Snd.play('boom'); F.shake = 1; const g = V().set(this.x + this.dir * 1.2, .05, 0); FX.ring(g, c, 5); FX.ring(g, '#ffffff', 3); FX.rocks(g.x, 14); land(); } }
    if (this.i >= s.h && this.t > this.nx + .32 && (s.k !== 'quake' || this.t > s.h * .45 + .1)) { this.set('idle'); }
  }
  update(dt) {
    const F = this.F, f = this.foe; this.t += dt; this.inv = Math.max(0, this.inv - dt); this.evT = Math.max(0, (this.evT || 0) - dt); this.blkT += dt; this.safe += dt; if (this.cT > 0 && (this.cT -= dt) <= 0) this.combo = 0; if (this.buf && (this.bufT -= dt) <= 0) this.buf = null;
    if (!this.dead && F.on) {
      let dot = 0; for (const k in this.stat) { if ((this.stat[k] -= dt) <= 0) delete this.stat[k]; else if (STATUS[k].dot) dot += STATUS[k].dot * (1 + .08 * (f.lv - 1)); }
      if (dot) { this.dotT -= dt; if (this.dotT <= 0) { this.dotT = .5; const d = Math.round(dot / 2); this.damage(d, f); F.emit('num', { f: this, n: d, dot: 1 }); const k = Object.keys(this.stat).find(k => STATUS[k].dot); if (k) FX.burst(this.m.world('ch'), STATUS[k].c, 7, 2.4, .2, 2); } }
      if (this.h.id === 'kol' && (this.shT -= dt) <= 0) { this.shT = 12; this.shield = 90 * (1 + .11 * (this.lv - 1)); F.emit('word', { f: this, w: 'โล่ไขลาน', c: '#6fe8ff' }); FX.ring(this.m.world('ch'), '#6fe8ff', 1.4, 0, .5); }
      if (this.h.id === 'jan' && this.safe > 3) this.hp = Math.min(this.max, this.hp + this.max * .012 * dt); if (this.dead) return;
    }
    if (this.buf && F.on && !this.dead && this.act(this.buf)) this.buf = null;
    let P = POSES.idle, k = 16; const S = this.st;
    if (S === 'idle' || S === 'block') { this.st = this.blk ? 'block' : 'idle'; P = this.blk ? POSES.block : POSES.idle; k = 22; }
    else if (S === 'fwd') { P = POSES.dashF; k = 24; this.v = this.dir * 9; if (this.t > .22 || this.gap < 1.3) this.set('idle', { v: 0 }); }
    else if (S === 'back') { P = POSES.dashB; k = 24; this.v = -this.dir * 8 * (1 - this.t / .34); if (this.t > .32) this.set('idle', { v: 0 }); }
    else if (S === 'lunge') { P = POSES.dashF; k = 26; this.v = this.dir * 11; if (this.gap < 1.55 || this.t > .5) { this.v = 0; this.start('lunge', 'light'); this.chain = 1; } }
    else if (S === 'charge') { P = ANIMS[this.h.heavy].k[0][1]; k = 20; if (F.rng() < .5) { const w = this.m.world('hN'); FX.p(w.x, w.y, w.z, 0, 1, 0, this.h.fx, .3, .35); } if (this.t > this.cd) this.start(this.h.heavy, 'heavy'); }
    else if (S === 'atk') {
      const an = this.an, T1 = an.d / this.spd, at = an.at / this.spd; P = sampleAnim(an, Math.min(1, this.t / T1)); k = 46; if (this.t < at) this.x += this.dir * Math.max(0, Math.min(this.gap - 1.2, 4 * dt));
      if (this.t > at * .5 && this.t < at * 1.5) { const j = an.lim === 'kN' ? 'fN' : an.lim === 'eF' ? 'hF' : 'hN', w = this.m.world(j); FX.p(w.x, w.y, w.z, 0, 0, 0, this.h.fx, .22, this.kind === 'heavy' ? .55 : .36); }
      if (!this.done && this.t >= at) { this.done = true; const heavy = this.kind === 'heavy'; if (this.name.startsWith('swipe') || this.name === 'spinkick') FX.arc(V().set(this.x + this.dir * .7, 1.35 * this.m.B.h, .3), this.h.fx, this.dir, heavy ? 1.5 : 1.1); if (this.name === 'slam') { FX.ring(V().set(this.x + this.dir, 0, 0), this.h.fx, 2.4); FX.rocks(this.x + this.dir, 6); }
        if (this.gap < RANGE + (heavy ? .35 : .15)) this.landed = f.hitBy(this, heavy ? 2.3 : [1, 1, 1.15, 1.5][(this.chain - 1) % 4] || 1, { kind: heavy ? 'heavy' : 'light', end: !heavy && this.chain >= 4 }); }
      if (this.st === 'atk' && this.t > T1 + (this.landed ? .02 : .1)) this.set('idle');
    } else if (S === 'sp') { this.spStep(dt); if (this.st === 'sp') { if (this.phase === 'cast') P = this.n === 3 ? POSES.power : this.s.k === 'sky' ? POSES.raise : this.s.k === 'beam' || this.s.k === 'proj' ? POSES.cast : POSES.power; else if (this.s.k === 'sky') P = POSES.raise; else if (this.s.k === 'beam') P = POSES.cast; else if (this.an) { this.anT += dt; P = sampleAnim(this.an, Math.min(1, this.anT / this.an.d)); if (P.spin) P.spin = 0; } k = 34; } }
    else if (S === 'hit') { P = POSES.hit; k = 34; if (this.t > this.dur) this.set('idle'); }
    else if (S === 'bstun') { P = POSES.block; k = 30; if (this.t > this.dur) this.set('idle'); }
    else if (S === 'stun') { P = POSES.stun; k = 14; if (F.rng() < .25) { const w = this.m.world('hd'), a = this.t * 9; FX.p(w.x + Math.cos(a) * .3, w.y + .4, Math.sin(a) * .3, 0, 0, 0, '#ffe45c', .4, .22); } if (this.t > this.dur) this.set('idle'); }
    else if (S === 'fall') { if (this.t < .32) { P = POSES.fall; k = 20; } else if (this.t < .75) { P = POSES.down; k = 24; if (!this.thud) { this.thud = 1; Snd.play('block'); } } else { P = POSES.idle; k = 12; if (this.t > 1.05) { this.thud = 0; this.set('idle'); this.inv = .25; } } }
    else if (S === 'ko') { P = this.t < .4 ? POSES.fall : POSES.down; k = 15; }
    else if (S === 'win') { P = POSES.win; k = 7; }
    if (!['fwd', 'back', 'lunge'].includes(this.st)) this.v *= Math.exp(-6 * dt); this.x += this.v * dt; this.m.vel = this.v; this.m.update(dt, P, k);
    if (this.shadow && F.rng() < .35) { const w = this.m.world(['hd', 'ch', 'hN', 'kF'][F.rng() * 4 | 0]); FX.p(w.x + (F.rng() - .5) * .3, w.y, w.z, 0, .8, 0, '#a03bff', .6, .38); }
    if (this.stat.fury && F.rng() < .5) { const w = this.m.world('hips'); FX.p(w.x + (F.rng() - .5) * .6, w.y, w.z, 0, 2, 0, '#ff6a3c', .5, .3); }
  }
}
class AI {
  constructor(f, skill) { this.f = f; this.k = skill; this.wait = .9; this.plan = 0; this.hold = 0; }
  update(dt) {
    const f = this.f, o = f.foe, k = this.k, R = f.F.rng; if (f.dead || o.dead) return; this.wait -= dt; this.hold -= dt; if (this.hold <= 0) f.blk = false;
    const threat = (o.st === 'atk' && !o.done) || o.st === 'lunge' || (o.st === 'sp');
    if (threat && o !== this.seen) { this.seen = o; if (f.free && R() < .1 + k * .62) { if (o.st === 'atk' && o.kind === 'heavy' || R() < .16 * k) f.cmd('back'); else { f.blk = true; f.blkT = R() < k * .16 ? 0 : 1; this.hold = .35 + R() * .3; } } } if (!threat) this.seen = null;
    if (o.st === 'charge' && f.free && o.t > .12 && R() < k * dt * 7) f.cmd(R() < .5 ? 'back' : 'light');
    if (f.st === 'atk' && f.landed && this.plan > 0 && !f.buf) { f.cmd(f.pow >= 100 && R() < .25 + k * .4 ? 'sp' : 'light'); this.plan--; }
    if (this.wait > 0 || !f.free || f.blk) return;
    const open = o.st === 'stun' || o.st === 'charge'; this.wait = open ? .1 : (.95 - k * .62) * (.5 + R());
    if (f.pow >= 100 && R() < .2 + k * .4 && (o.free || open)) { if (f.pow < 200 && k > .55 && R() < .5) return; f.cmd('sp'); return; }
    if (f.gap > 2.6 && R() < .3 && !open) { f.cmd('fwd'); return; }
    if (o.blk && R() < .2 + k * .35) { f.cmd('heavy'); return; } if (f.gap < 2 && R() < .16) { f.cmd('back'); return; }
    this.plan = 1 + (R() * (1.4 + k * 2.4) | 0); f.cmd('light');
  }
}
class Fight {
  constructor(o) { // {arena, a, b, ai, auto}
    this.opt = o; this.rng = Math.random; this.scene = o.scene || buildArena(o.arena); FX.attach(this.scene); this.ev = []; this.q = []; this.time = 99; this.stop = 0; this.shake = 0; this.on = false; this.slow = 1; this.cine = null; this.clock = 0; this.over = null; this.overT = 0;
    this.a = new Fighter(this, o.a, 1); this.b = new Fighter(this, o.b, -1); this.scene.add(this.a.m.root, this.b.m.root); this.ai = o.two ? [] : [new AI(this.b, o.ai)]; if (o.auto) this.ai.push(new AI(this.a, o.auto));
  }
  emit(k, d) { this.ev.push([k, d]); }
  later(t, fn) { this.q.push({ t, fn }); }
  ko(f) { if (this.over) return; this.over = f === this.a ? 'lose' : 'win'; this.on = false; this.q = []; this.slow = .22; this.shake = 1; this.emit('ko', { win: this.over === 'win' }); Snd.play('ko'); }
  update(raw) {
    this.clock += raw; this.shake = Math.max(0, this.shake - raw * 2.6); if (this.stop > 0) { this.stop -= raw; return FX.update(raw * .4); }
    if (this.over) { this.overT += raw; if (this.overT > .9) this.slow = Math.min(1, this.slow + raw * 2); const w = this.over === 'win' ? this.a : this.b; if (this.overT > 1.7 && w.st !== 'win') w.set('win'); }
    const dt = Math.min(.05, raw) * this.slow;
    if (this.cine) { this.cine.t -= dt; const c = this.cine.f; c.update(dt); if (this.cine.t <= 0) this.cine = null; this.place(); return FX.update(dt); }
    if (this.on) { this.time -= dt; if (this.time <= 0 && this.opt.two && Math.abs(this.a.hp / this.a.max - this.b.hp / this.b.max) < .001) { this.time = 10; for (const f of [this.a, this.b]) this.emit('word', { f, w: 'ต่อเวลา!', c: '#ffc21a' }); }
      if (this.time <= 0) { this.time = 0; const l = this.a.hp / this.a.max >= this.b.hp / this.b.max ? this.b : this.a; l.hp = 0; l.set('ko'); this.ko(l); } for (const a of this.ai) a.update(dt); }
    this.q = this.q.filter(e => (e.t -= dt) > 0 || (this.on && e.fn(), false));
    this.a.update(dt); this.b.update(dt); this.place(); FX.update(dt);
  }
  place() {
    const { a, b } = this, need = GAP - (b.x - a.x); if (need > 0 && !a.dead && !b.dead) { a.x -= need / 2; b.x += need / 2; }
    a.x = Math.max(-HALF, Math.min(HALF - GAP, a.x)); b.x = Math.min(HALF, Math.max(-HALF + GAP, b.x)); if (b.x - a.x > 6) { const o = b.x - a.x - 6; a.x += o / 2; b.x -= o / 2; }
    if (b.x - a.x < GAP && !a.dead && !b.dead) { if (a.x <= -HALF) b.x = a.x + GAP; else a.x = b.x - GAP; }
    a.m.root.position.x = a.x; b.m.root.position.x = b.x; for (const f of [a, b]) f.m.root.rotation.y = f.dir * Math.PI / 2 * (f.st === 'win' ? .45 : 1);
  }
  dispose() { FX.clear(); this.a.m.dispose(); this.b.m.dispose(); this.scene.traverse(o => { if (o.isMesh && !Object.values(GEO).includes(o.geometry) && !Object.values(limbCache).includes(o.geometry)) o.geometry.dispose(); }); }
}
