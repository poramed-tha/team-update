// เสียง: ตัวอย่างบันทึกจริง (js/sounds.js) ซ้อนหลายชั้นต่อหนึ่งเหตุการณ์ + ดนตรีวงไทยประกอบกลองศึก
const Snd = (() => {
  let ac, bus, wet, mus, timer, noise, step = 0, next = 0, mood = 'menu', on = true, raw = {}, last = {}; const buf = {}; let cur = null, want = null;
  // เสียงประกอบถอดไว้ทั้งชุด ส่วนเสียงพูดเก็บเป็นไฟล์ย่อ ถอดเฉพาะประโยคที่จะใช้ (ถอดพร้อมกันทั้งหมดกินหน่วยความจำมือถือจนบางประโยคเงียบ)
  const file = {}, busy = {}, used = [], KEEP = 60, run = () => ac && on && ac.state === 'running';
  const dec = b64 => new Promise((ok, no) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); const p = ac.decodeAudioData(u.buffer, ok, no); if (p && p.catch) p.catch(no); });
  const decode = () => { for (const n in raw) { const b = raw[n]; delete raw[n]; dec(b).catch(() => dec(b)).then(x => { buf[n] = x; }, () => 0); } if (want && file[want.k]) need(want.k).then(() => late()); };
  const late = () => { if (want && buf[want.k] && run() && Date.now() - want.t < 4000) say(want.k, want.p); };
  function need(k) {
    const i = used.indexOf(k); if (i >= 0) used.splice(i, 1); if (buf[k]) { used.push(k); return Promise.resolve(1); } if (!ac || !file[k]) return Promise.resolve(0);
    return busy[k] || (busy[k] = dec(file[k]).catch(() => new Promise(r => setTimeout(r, 120)).then(() => dec(file[k]))).then(x => { delete busy[k]; buf[k] = x; used.push(k); while (used.length > KEEP) { const o = used.shift(); delete buf[o]; delete trk[o]; } return 1; }, () => { delete busy[k]; return 0; }));
  }
  // รอให้ประโยคที่จะพูดพร้อมเล่นก่อน (ไม่เกิน ms) ปิดเสียงอยู่หรือยังเล่นเสียงไม่ได้ไม่ต้องรอ
  const ready = (ks, ms = 7000) => new Promise(ok => { const t0 = Date.now(), f = () => { if (!run()) return ok(0); ks.forEach(need); if (ks.every(k => buf[k])) return ok(1); if (Date.now() - t0 > ms) return ok(0); setTimeout(f, 50); }; f(); });
  const wake = () => { if (!ac || ac.state === 'running') return; ac.resume().then(late, () => 0); }; // มือถือพักเสียงเมื่อสลับแอปหรือมีสายเข้า
  for (const n of ['pointerdown', 'touchend', 'keydown']) addEventListener(n, wake, true); document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const cp = ac.createDynamicsCompressor(), g = ac.createGain(); cp.threshold.value = -14; cp.ratio.value = 5; cp.attack.value = .002; cp.release.value = .14; g.gain.value = .74; cp.connect(g); g.connect(ac.destination);
      bus = ac.createGain(); bus.connect(cp); mus = ac.createGain(); mus.gain.value = .8; mus.connect(cp);
      // เสียงก้องลานประลอง
      const n = ac.sampleRate * 1.5 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * .35; d[i] = lp * Math.pow(1 - i / n, 3.2); } }
      wet = ac.createConvolver(); wet.buffer = ir; const wg = ac.createGain(); wg.gain.value = .55; wet.connect(wg); wg.connect(cp);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (ac.state !== 'running') ac.resume().catch(() => {}); decode(); next = ac.currentTime + .3; timer = setInterval(music, 60);
    } catch (e) { ac = null; }
  }
  // เสียงพากย์/บทพูด: เล่นทีละประโยค ประโยคใหม่ตัดประโยคเก่า ถ้าไฟล์ยังโหลดไม่เสร็จจะเล่นทันทีที่มาถึง
  // รูปปากจากเสียงจริง: พลังงานย่านสระ (250-1000 Hz) = อ้า, ย่านบน (1.6-3.6 kHz) เทียบย่านล่าง = ฉีกยิ้ม/ห่อปาก
  // รูปปากจากคลื่นเสียงโดยตรง: คำนวณล่วงหน้าทุก 20 มิลลิวินาที (ไม่พึ่ง AnalyserNode ซึ่งบางเครื่องคืนค่า 0)
  const trk = {}, now = {}; function track(n) {
    if (trk[n]) return trk[n]; const b = buf[n], x = b.getChannelData(0), sr = b.sampleRate, H = Math.round(sr * .02), N = Math.ceil(x.length / H), E = new Float32Array(N), M = new Float32Array(N), I = new Float32Array(N), k = f => 1 - Math.exp(-6.28319 * f / sr), k1 = k(150), k2 = k(520), k3 = k(1250), k4 = k(1700), k5 = k(3800); let a = 0, c = 0, d = 0, e = 0, f = 0;
    for (let i = 0; i < N; i++) { let lo = 0, md = 0, hi = 0, n = 0; for (let j = i * H, z = Math.min(x.length, j + H); j < z; j++, n++) { const v = x[j]; a += (v - a) * k1; c += (v - c) * k2; d += (v - d) * k3; e += (v - e) * k4; f += (v - f) * k5; const l = c - a, m = d - c, h = f - e; lo += l * l; md += m * m; hi += h * h; } n = n || 1; E[i] = Math.sqrt((lo + md + hi) / n); M[i] = Math.sqrt(md / (lo + 1e-7)); I[i] = Math.sqrt(hi / (lo + 1e-7)); }
    const q = A => { const l = Array.from(A).filter((v, i) => E[i] > .008).sort((a, b) => a - b); return p => l.length ? l[Math.min(l.length - 1, l.length * p | 0)] : 1; }, pk = q(E)(.92) || 1, qm = q(M), qi = q(I), m0 = qm(.1), m1 = qm(.9), i0 = qi(.1), i5 = qi(.5), i1 = qi(.9), o = new Float32Array(N), w = new Float32Array(N);
    for (let i = 0; i < N; i++) { const v = Math.min(1, E[i] / pk); let mn = 1, mx = 0; for (let j = Math.max(0, i - 8); j <= Math.min(N - 1, i + 8); j++) { const u = Math.min(1, E[j] / pk); mn = Math.min(mn, u); mx = Math.max(mx, u); } const syl = (v - mn) / (mx - mn + .1), vw = Math.max(0, Math.min(1, (M[i] - m0) / (m1 - m0 + 1e-6))); o[i] = v < .07 ? 0 : Math.min(.92, (.3 * Math.sqrt(v) + .7 * syl) * (.55 + .5 * vw)); w[i] = v < .07 ? 0 : Math.max(-1, Math.min(1, (I[i] - i5) / ((I[i] > i5 ? i1 - i5 : i5 - i0) + 1e-6))); }
    return trk[n] = { o, w };
  }
  // ค่าปากของประโยคชื่อ k: [อ้า, กว้าง] | 0 = รอไฟล์เสียง | null = ไม่มีเสียงเล่นอยู่
  function lip(k) {
    if (!ac || !on || ac.state !== 'running') return null; const p = now[k]; if (!p) return want && want.k === k && Date.now() - want.t < 4000 ? 0 : null;
    const t = ac.currentTime - p.t - Math.min(.3, ac.outputLatency || ac.baseLatency || 0) + .05; if (t > p.d + .1 || p.o && p.o !== (cur && cur.o)) { delete now[k]; return null; }
    const T = track(k), i = Math.max(0, t / .02), a = Math.min(T.o.length - 1, i | 0), b = Math.min(T.o.length - 1, a + 1), f = i - (i | 0); return [T.o[a] + (T.o[b] - T.o[a]) * f, T.w[a] + (T.w[b] - T.w[a]) * f];
  }
  function hush() { want = null; if (cur) { try { cur.o.stop(); } catch (e) {} cur = null; } if (ac && mus) { const g = mus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.8, t, .3); } }
  function say(k, p = 0) { hush(); if (!ac || !on) return 0; const b = buf[k]; if (!b || !run()) { want = { k, p, t: Date.now() }; if (!run()) wake(); need(k).then(late); return 0; } need(k); const t = ac.currentTime, o = ac.createBufferSource(), g = ac.createGain(); o.buffer = b; g.gain.value = 1.55; o.connect(g); let e = g; if (p && ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = p; g.connect(e); } e.connect(bus); const w = ac.createGain(); w.gain.value = .1; e.connect(w); w.connect(wet); o.start(); cur = { o, k, end: t + b.duration }; now[k] = { t, d: b.duration, o }; const m = mus.gain; m.cancelScheduledValues(t); m.setTargetAtTime(.26, t, .06); m.setTargetAtTime(.8, t + b.duration + .2, .3); return b.duration; }
  const R = (a, b) => a + Math.random() * (b - a), any = l => l[Math.random() * l.length | 0];
  // เล่นตัวอย่าง: ชื่อ, ดัง, เร็ว, หน่วง, ก้อง, แพน
  function s(n, v = 1, r = 1, dl = 0, rv = .12, pan = 0, out = bus, at = ac.currentTime) {
    const b = buf[n]; if (!b) return; const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = b; o.playbackRate.value = r; g.gain.value = v; o.connect(g); let e = g; if (pan && ac.createStereoPanner) { e = ac.createStereoPanner(); e.pan.value = Math.max(-.7, Math.min(.7, pan)); g.connect(e); }
    e.connect(out); if (rv) { const w = ac.createGain(); w.gain.value = rv; e.connect(w); w.connect(wet); } o.start(at + dl);
  }
  function sub(f0, f1, d, v, dl = 0) { const t = ac.currentTime + dl, o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d); }
  const metal = w => w === 'sword' || w === 'spear' || w === 'bow', blunt = w => w === 'club' || w === 'mace' || w === 'staff' || w === 'flute';
  const EL = { water: p => { s('spl1', .5, R(.85, 1.1), 0, .15, p); }, gold: p => s('met2', .35, R(1.2, 1.5), 0, .3, p), petal: p => s('spark', .4, R(.95, 1.2), 0, .3, p), wind: p => s('wh3', .5, R(1, 1.3), 0, .2, p), naga: p => s('spl1', .4, R(.7, .85), 0, .2, p), star: p => s('spark', .4, R(.75, .9), 0, .35, p), bolt: p => s('zap', .4, R(1, 1.3), 0, .2, p), dark: p => s('fire', .4, R(.8, 1), 0, .25, p) };
  const fx = {
    // o = { w: อาวุธ, el: ธาตุ, x: ซ้าย-ขวา, foot: ใช้เท้า }
    swing: (o, p) => { if (!o.foot && metal(o.w)) s(any(['blade1', 'blade2']), .3, R(1.15, 1.4), 0, .08, p); s(any(['wh1', 'wh2']), o.big ? .75 : .5, o.big ? R(.6, .72) : R(.9, 1.2), 0, .06, p); if (o.big) s('cloth', .35, R(.9, 1.1), 0, 0, p); },
    hit: (o, p) => { s(any(['pun1', 'pun2', 'pun3']), .85, R(.95, 1.18), 0, .1, p); s(any(['snap1', 'snap2', 'crack']), .55, R(.9, 1.15), 0, .06, p); if (!o.foot && metal(o.w)) s(any(['met1', 'met2']), .28, R(1.1, 1.35), 0, .15, p); else if (!o.foot && blunt(o.w)) s('wood', .4, R(.9, 1.1), 0, .08, p); if (o.el && Math.random() < .5) EL[o.el](p); },
    heavy: (o, p) => { s(any(['ph1', 'ph2']), 1, R(.85, 1), 0, .16, p); s('pun1', .9, R(.72, .85), 0, .12, p); s('slam', .55, R(.8, .95), 0, .2, p); s('deep', .5, 1, .01, .2, p); sub(130, 34, .3, .7); if (!o.foot && metal(o.w)) s('plate', .35, R(.9, 1.05), 0, .25, p); if (o.el) EL[o.el](p); },
    block: (o, p) => { s(any(['met1', 'met2']), .55, R(.75, .95), 0, .16, p); s('wood', .5, R(.8, 1), 0, .08, p); },
    thud: (o, p) => { s('fall', .85, R(.9, 1.05), 0, .12, p); sub(90, 34, .2, .5); }, step: (o, p) => { s('cloth', .3, R(1.1, 1.4), 0, 0, p); s('ph2', .3, 1.5, 0, .04, p); },
    parry: (o, p) => { s('plate', .75, 1.25, 0, .4, p); s('bell', .5, 1.6, 0, .45, p); s('met1', .6, 1.4, 0, .2, p); }, dash: (o, p) => { s('wh3', .5, R(1.1, 1.3), 0, .06, p); s('cloth', .28, R(1.1, 1.3), 0, 0, p); }, jump: (o, p) => { s('cloth', .4, 1.2, 0, 0, p); s('wh2', .5, .75, 0, .08, p); },
    // ม้าร้อง: เสียงกล่องเสียงสั่น ไล่สูงแล้วเลื่อนลง + ลมหายใจ | ฝีเท้าม้า | พุงพอง | พุงแตก
    neigh: (o, p) => { const v = o.n === 3 ? 1 : .8, t0 = ac.currentTime + (o.n === 3 ? .5 : .05), D = o.n === 3 ? 1.75 : 1.15, hi = [1, 1.12, .92][(o.n || 1) - 1] * R(.97, 1.04), out = ac.createGain(), f1 = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), f3 = ac.createBiquadFilter(); out.gain.setValueAtTime(.0001, t0); out.gain.linearRampToValueAtTime(.5 * v, t0 + .07); out.gain.setValueAtTime(.5 * v, t0 + D * .55); out.gain.exponentialRampToValueAtTime(.001, t0 + D);
      f1.type = f2.type = 'bandpass'; f1.frequency.value = 1050; f1.Q.value = 2.2; f2.frequency.value = 2500; f2.Q.value = 2.6; f3.type = 'highpass'; f3.frequency.value = 380; f3.connect(f1); f3.connect(f2); f1.connect(out); f2.connect(out); out.connect(bus); const w = ac.createGain(); w.gain.value = .3; out.connect(w); w.connect(wet);
      const N = 90, cv = new Float32Array(N), am = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i / (N - 1), sh = Math.sin(6.2832 * D * (11 + 4 * u) * u); cv[i] = hi * (u < .16 ? 520 + 620 * (u / .16) : 1140 - 640 * ((u - .16) / .84) ** 1.15) * (1 + .085 * sh * Math.min(1, u * 5)); am[i] = .62 + .38 * (sh > 0 ? 1 : .15 - .3 * sh * sh) * Math.min(1, .4 + u * 2); }
      for (const [ty, m, a] of [['sawtooth', 1, .8], ['square', .5, .28], ['sawtooth', 1.012, .5]]) { const q = ac.createOscillator(), g = ac.createGain(), z = ac.createGain(); q.type = ty; q.frequency.setValueCurveAtTime(cv.map(x => x * m), t0, D); g.gain.value = a; z.gain.setValueAtTime(0, ac.currentTime); z.gain.setValueCurveAtTime(am, t0, D); q.connect(g); g.connect(z); z.connect(f3); q.start(t0); q.stop(t0 + D + .02); }
      const b = ac.createBufferSource(), bg = ac.createGain(), bf = ac.createBiquadFilter(); b.buffer = noise; b.loop = true; bf.type = 'bandpass'; bf.frequency.value = 1700; bf.Q.value = .8; bg.gain.setValueAtTime(.0001, t0); bg.gain.linearRampToValueAtTime(.12 * v, t0 + .1); bg.gain.setValueAtTime(.1 * v, t0 + D * .8); bg.gain.exponentialRampToValueAtTime(.001, t0 + D + .25); b.connect(bf); bf.connect(bg); bg.connect(bus); b.start(t0); b.stop(t0 + D + .3); },
    hoof: (o, p) => { const n = o.n === 3 ? 14 : 6, g = o.n === 3 ? .5 : .25; for (let i = 0; i < n; i++) { const k = i % 3, dl = g + (i / 3 | 0) * .36 + k * .1; s('wood', k === 2 ? .7 : .5, [.62, .7, .52][k] * R(.96, 1.04), dl, .1, p); s('ph2', .28, 1.5, dl, .04, p); } },
    swell: (o, p) => { const t = ac.currentTime, q = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(85, t); q.frequency.exponentialRampToValueAtTime(420, t + 1.45); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(320, t); f.frequency.exponentialRampToValueAtTime(1500, t + 1.45); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(.4, t + 1.3); g.gain.exponentialRampToValueAtTime(.001, t + 1.55); q.connect(f); f.connect(g); g.connect(bus); q.start(t); q.stop(t + 1.6); },
    pop: (o, p) => { s('boom', 1, 1.25, 0, .3, p); s('burst', .9, 1.1, 0, .3, p); s('pun1', 1, .6, 0, .15, p); sub(220, 30, .5, .9); for (let i = 0; i < 9; i++) s(any(['met1', 'met2']), .3, R(1.5, 2.1), .12 + i * .09, .25, R(-.5, .5));
      const t = ac.currentTime + .1, q = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), f = ac.createBiquadFilter(), g = ac.createGain(); q.type = 'sawtooth'; q.frequency.setValueAtTime(165, t); q.frequency.linearRampToValueAtTime(58, t + 1); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(15, t + 1); lg.gain.value = .5; f.type = 'lowpass'; f.frequency.value = 900; g.gain.setValueAtTime(.45, t); g.gain.linearRampToValueAtTime(.001, t + 1.05); const m = ac.createGain(); m.gain.value = .5; l.connect(lg); lg.connect(m.gain); q.connect(f); f.connect(m); m.connect(g); g.connect(bus); q.start(t); l.start(t); q.stop(t + 1.1); l.stop(t + 1.1); },
    grab: (o, p) => { s('cloth', .6, .9, 0, 0, p); s('pun3', .5, 1.2, 0, .06, p); },
    cast: (o, p) => { s('magic', .4, .8, 0, .4, p); s('burst', .55, .9, .05, .3, p); if (o.el) EL[o.el](p); }, boom: () => { s('boom', .85, R(.95, 1.05), 0, .25); s('ph1', .8, .7); s('rock', .35, 1.1, .05, .1); sub(80, 26, .7, .8); },
    zap: (o, p) => { s('zap', .55, R(.9, 1.2), 0, .25, p); s('thun', .45, R(1.2, 1.5), 0, .2, p); }, fire: (o, p) => s('fire', .6, R(.9, 1.1), 0, .2, p),
    ult: o => { s('cine', .8, .9, 0, .35); s('gong', .6, .7, 0, .5); s('burst', .6, .7, .1, .4); if (o.id === 'thot' || o.id === 'phip' || o.id === 'suea') s('mon', .8, .75, .15, .4); else if (o.id === 'aphai' || o.id === 'sud' || o.id === 'krai' || o.id === 'sukrip') s('drag', .75, .95, .15, .4); else if (o.el === 'petal' || o.id === 'narai' || o.id === 'ruesi') s('choir', .5, 1.12, .1, .5); else if (o.el === 'bolt' || o.el === 'gold') s('thun', .7, .9, .15, .4); else s('dr5', .8, .7, .15, .4); },
    splash: (o, p) => { s('spl2', .6, R(.95, 1.1), 0, .2, p); s('spl1', .6, .8, 0, .15, p); }, bow: (o, p) => { s('crack', .4, 1.7, 0, .05, p); s('arrow', .8, 1.25, 0, .1, p); s('arrh', .6, 1, .12, .1, p); }, chime: (o, p) => { s('spark', .6, R(.9, 1.2), 0, .4, p); s('harp', .35, R(1, 1.5), 0, .4, p); },
    cineShot: (o, p) => { s('wh3', .8, .55, 0, .35); s('dr5', .75, .7 + o.n * .08, 0, .3); if (o.el) EL[o.el](p); sub(110, 40, .5, .5); }, cineBoom: (o, p) => { s('cine', .9, .8, 0, .4); s('boom', 1, .8, .04, .35); s('rock', .5, .8, .15, .3); if (o.el) EL[o.el](p); sub(90, 22, 1.3, .9); },
    ui: () => s('wood', .35, 1.7, 0, .05), ko: () => { s('cine', 1, .8, 0, .4); s('gong', .7, .8, .05, .5); s('ooh', .5, 1, .25, .2); sub(95, 22, 1.1, .9); }, win: () => { s('cheer', .6, 1, .1, .2); s('gong2', .5, 1, 0, .4); [1, 1.26, 1.5, 2].forEach((r, i) => s('chime', .4, r, i * .13, .4)); }, coin: () => { s('spark', .5, 1.2); s('chime', .4, 1.5); }, start: () => { s('gong', .8, .85, 0, .5); s('dr5', .8, .8); },
  };
  // ---------- ดนตรี: ระนาด ฆ้อง ฉิ่ง กลอง ----------
  const N = i => 220 * Math.pow(2, [0, 2, 4, 7, 9][((i % 5) + 5) % 5] / 12 + Math.floor(i / 5)); // เพนทาโทนิก
  function ranat(f, v, t, soft) { for (const [k, a, d] of [[1, 1, .5], [2.76, .28, .16], [5.4, .1, .07]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f * k * (1 + R(-.001, .001)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a, t + (soft ? .012 : .003)); g.gain.exponentialRampToValueAtTime(.0005, t + d * (soft ? 1.9 : 1)); o.connect(g); g.connect(mus); if (k === 1) g.connect(wet); o.start(t); o.stop(t + d * 2); } }
  function pi(f, v, t, d) { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), q = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .965, t); o.frequency.linearRampToValueAtTime(f, t + .07); l.frequency.value = 5.6; lg.gain.value = f * .009; l.connect(lg); lg.connect(o.frequency); q.type = 'bandpass'; q.frequency.value = f * 2.6; q.Q.value = 1.3; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .05); g.gain.setValueAtTime(v, t + d * .75); g.gain.linearRampToValueAtTime(0, t + d); o.connect(q); q.connect(g); g.connect(mus); g.connect(wet); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); }
  function ching(v, d, t) { for (const f of [2950, 4410, 6280]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0004, t + d); o.connect(g); g.connect(mus); o.start(t); o.stop(t + d); } }
  // ทำนอง 32 จังหวะต่อท่อน (เลข = ลำดับเสียง, . = พัก)
  const MEL = { fight: ['5.57 8.75 5.32 3.5. 5.57 8.a8 7.57 5...', '8.8a c.a8 7.57 8.7. 5.53 2.35 7.53 5...', '0.02 3.53 2.02 3.5. 5.75 3.23 5.32 0...', '8.75 8.75 a.87 5.7. 8.ac a.87 5.35 5...'], menu: ['5... 7.8. 7... 5... 3.5. 7... 5... ....', '8... a.8. 7... 5... 3... 2.3. 5... ....', '3... 5.7. 8... 7... 5.3. 2... 0... ....', '5... 7.8. a... 8... 7.5. 3... 5... ....'] };
  const BASS = [0, 0, 3, 2], K = { fight: 'x..xx.x.x.xxx.x.', tom: '..x....x..x...xx' };
  function music() {
    if (!ac || !on || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05;
    const fight = mood === 'fight', beat = fight ? .118 : .19;
    while (next < ac.currentTime + .25) {
      const t = next, i = step % 32, b = i % 16, sec = (step >> 5) % 4, m = MEL[fight ? 'fight' : 'menu'][sec].replace(/ /g, ''), c = m[i], dr = (n, v, r, w = .08) => s(n, v, r, 0, w, 0, mus, t);
      if (fight) {
        if (K.fight[b] === 'x') dr(b === 0 ? 'dr5' : 'dr4', b % 4 === 0 ? .5 : .32, b === 0 ? .85 : .95); if (K.tom[b] === 'x') dr('dr1', .2, R(1.15, 1.3)); if (b === 4 || b === 12) dr('dr3', .34, 1.05);
        if (i === 0 && sec % 2 === 0) dr('gong', .22, .75, .3); if (b % 8 === 0) ching(.012, .5, t); if (b % 8 === 4) ching(.02, .07, t);
        if (b % 4 === 0) ranat(N(BASS[sec]) / 2, .13, t, 1); if (step & 1 || c !== '.') ranat(N(c !== '.' ? parseInt(c, 16) : 5 + ((step * 3) % 5)), c !== '.' ? .1 : .028, t);
        if ((step >> 7) % 2 && c !== '.' && b % 4 === 0) pi(N(parseInt(c, 16) + 5), .05, t, beat * 3.6);
      } else {
        if (i === 0) { dr('gong2', .18, .6, .4); dr('dr4', .25, .7); } if (b === 8) dr('dr4', .14, .85); if (b === 0) ching(.012, .9, t); if (b === 8) ching(.014, .1, t);
        if (b % 8 === 0) ranat(N(BASS[sec]) / 2, .1, t, 1); if (c !== '.') { ranat(N(parseInt(c, 16)), .085, t, 1); ranat(N(parseInt(c, 16)) * 2, .025, t + beat / 2, 1); } if (b % 4 === 2) ranat(N(5 + (step >> 2) % 5), .022, t, 1);
        if ((step >> 7) % 2 && i % 8 === 0 && c !== '.') pi(N(parseInt(c, 16)) * 2, .028, t, beat * 6);
      }
      step++; next += beat;
    }
  }
  return {
    init, say, hush, lip, get saying() { return !!cur && ac.currentTime < cur.end; }, get said() { return cur && cur.k; }, ready, warm: ks => ks.forEach(need), has: k => !run() || !!(buf[k] || file[k]), data: d => { Object.assign(d.pun1 ? raw : file, d); if (ac) decode(); }, mood: m => { if (m !== mood) step = 0; mood = m; },
    // เสียงพูด: ตัวละครละ 1 เสียงพร้อมกัน เสียงร้องสั้นไม่แทรกบทพูด
    voice(id, k, pan = 0, again = 0) { if (!run()) return; const vk = 'v_' + id + '_' + k, b = buf[vk], t = ac.currentTime, say = typeof k === 'number'; if (!b && file[vk] && !again) { const t0 = Date.now(); need(vk).then(ok => { if (ok && Date.now() - t0 < 500) this.voice(id, k, pan, 1); }); return; } if (b) need(vk); if (!b || (!say && t < (last['v' + id] || 0))) return; last['v' + id] = t + b.duration * (say ? 1 : .8) + (say ? .1 : .5); s('v_' + id + '_' + k, say ? 1.5 : .9, 1, say && k === 2 ? .25 : 0, k === 2 ? .35 : .1, pan * .6); now['v_' + id + '_' + k] = { t: t + (say && k === 2 ? .25 : 0), d: b.duration }; if (say) { const g = mus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(.3, t, .06); g.setTargetAtTime(.8, t + b.duration + .2, .3); } return b.duration; },
    play(n, o = {}) { if (!ac || !on || ac.state !== 'running' || !fx[n]) return; const t = ac.currentTime; if (t - (last[n] || 0) < .035) return; last[n] = t; fx[n](o, (o.x || 0) * .16); },
    toggle: () => { on = !on; return on; }, get on() { return on; }, set on(v) { on = v; }, get _ac() { return ac; }, get _buf() { return buf; }, names: Object.keys(fx),
  };
})();
