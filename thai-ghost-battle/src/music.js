// ดนตรีหลอน สังเคราะห์สด: โดรนต่ำ เครื่องสายเสียงเบียด กล่องดนตรีเพี้ยน ซอครวญ เสียงประสานผี หัวใจเต้น ฆ้องไกล
// st.hot: 0 เมนู/เล่าเรื่อง, 1 ผจญภัย, 2 ต่อสู้, 3 บอส | st.th: ธีมผี | st.low: ใกล้แพ้
const F = n => 146.83 * Math.pow(2, n / 12), SC = [0, 1, 3, 5, 7, 8, 11, 12, 13, 15, 17, 19];
const TH = {
  nak: { k: 0, m: [7, 5, 4, 2, 4, 5, -1, 4, 3, 2, 1, 0, -1, -1, 2, 1] }, // เพลงกล่อมลูก
  krasue: { k: -2, m: [0, -1, 8, -1, 7, -1, 1, 0, -1, -1, 6, 7, -1, 1, -1, -1] },
  tani: { k: 3, m: [4, 2, 0, 2, 4, 7, 9, 7, -1, 5, 4, 2, 1, -1, 0, -1] },
  pop: { k: -4, m: [0, 1, 0, -1, 0, 1, 3, -1, 1, 0, -1, -1, 6, -1, 0, -1] },
  krahang: { k: 2, m: [0, 4, 7, 4, 8, 7, 4, -1, 0, 4, 6, 4, 3, 1, 0, -1] },
  pret: { k: -5, m: [11, -1, -1, 10, -1, -1, 8, -1, -1, 9, -1, -1, 7, -1, -1, -1] }
};
export function score(C, OUT, st) {
  const R = Math.random, dry = C.createGain(), wet = C.createGain(), cv = C.createConvolver(), n = C.sampleRate * 4 | 0, ir = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const x = i / n; l += ((R() * 2 - 1) - l) * (.5 - .42 * x); d[i] = l * (1 - x) ** 2.6; } } cv.buffer = ir; dry.connect(OUT); wet.connect(cv).connect(OUT); dry.gain.value = 2; wet.gain.value = 1.9;
  const NB = C.createBuffer(1, C.sampleRate * 3, C.sampleRate); { const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  const out = (g, w, pan) => { let o = g; if (C.createStereoPanner) { o = C.createStereoPanner(); o.pan.value = pan; g.connect(o); } const a = C.createGain(), b = C.createGain(); a.gain.value = 1 - w * .7; b.gain.value = w; o.connect(a).connect(dry); o.connect(b).connect(wet); };
  // โน้ตหนึ่งตัว: f0→f1, a เข้า, d ยาว, v ดัง, w ก้อง, lp กรอง, vb สั่น
  const tone = (t, f0, f1, d, v, o = {}) => { const g = C.createGain(), q = o.lp && C.createBiquadFilter(), a = o.a || .01; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); if (o.hold) g.gain.setValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d); if (q) { q.type = 'lowpass'; q.frequency.setValueAtTime(o.lp, t); if (o.lp1) q.frequency.linearRampToValueAtTime(o.lp1, t + d * .5); q.connect(g); } for (const dt of o.dt || [0]) { const x = C.createOscillator(); x.type = o.ty || 'sine'; x.detune.value = dt; x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(f1, t + d * (o.gl || 1)); if (o.vb) { const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = o.vr || 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f0 * o.vb, t + d * .4); l.connect(lg).connect(x.frequency); l.start(t); l.stop(t + d); } x.connect(q || g); x.start(t); x.stop(t + d + .03); } out(g, o.w ?? .5, o.p ?? 0); };
  const air = (t, f0, f1, d, v, Q, o = {}) => { const s = C.createBufferSource(), q = C.createBiquadFilter(), g = C.createGain(); s.buffer = NB; s.loop = true; q.type = o.ty || 'bandpass'; q.Q.value = Q; q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + (o.a || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(q).connect(g); s.start(t, R() * 2); s.stop(t + d + .03); out(g, o.w ?? .6, o.p ?? 0); };
  const box = (t, f, v, p) => { tone(t, f, f * .998, 1.7, v, { w: .75, p }); tone(t, f * 2.01, f * 2, .7, v * .35, { w: .75, p }); tone(t, f * 5.4, f * 5.35, .14, v * .2, { w: .6, p }); };
  const ranad = (t, f, v, p) => { tone(t, f, f, .36, v, { a: .003, w: .35, p }); tone(t, f * 3.93, f * 3.9, .06, v * .35, { a: .002, w: .2, p }); };
  const so = (t, f, d, v, p) => { tone(t, f * .944, f, d, v, { ty: 'sawtooth', lp: 900, lp1: 1700, a: d * .25, gl: .25, vb: .014, hold: 1, w: .8, p }); }; // ซออู้ครวญ
  const choir = (t, f, d, v) => { for (const [k, p] of [[1, -.6], [1.0595, .6], [1.5, 0]]) tone(t, f * k, f * k * .985, d, v, { ty: 'sawtooth', lp: 420, lp1: 700, a: d * .42, dt: [-9, 8], vb: .006, vr: 4.3, hold: 1, w: .95, p }); };
  const gong = (t, f, v) => { for (const [k, a] of [[1, 1], [1.49, .5], [2.02, .45], [2.74, .35], [4.1, .12]]) tone(t, f * k, f * k * .99, 5, v * a, { w: .8, p: -.2 }); };
  const drum = (t, v, f = 112) => { tone(t, f, 42, .26, v, { a: .003, w: .18 }); air(t, 700, 200, .07, v * .4, 1, { w: .2 }); };
  const heart = (t, v) => { tone(t, 62, 38, .17, v, { a: .008, w: .1 }); tone(t + .23, 54, 34, .2, v * .7, { a: .008, w: .1 }); };
  const rise = (t, d, v) => air(t, 240, 3400, d, v, 2.5, { a: d * .93, w: .7 });
  let i = 0, nx = C.currentTime + .15; const ev = { drone: 0, pad: 0, so: 0, fx: 0 };
  return until => {
    if (nx < C.currentTime) nx = C.currentTime + .1;
    while (nx < until) {
      const h = st.hot | 0, T = TH[st.th] || TH.nak, k = T.k, t = nx, b = [.46, .36, .17, .15][h], s = i % 16, deg = T.m[s], P = (R() - .5) * 1.1;
      if (t >= ev.drone) { const f = F(k - 24); tone(t, f, f, 9.5, .2, { ty: 'sawtooth', dt: [-7, 6], lp: 130, lp1: h > 1 ? 330 : 210, a: 3, hold: 1, w: .4 }); tone(t, f * 2, f * 2, 9.5, .05, { ty: 'sawtooth', dt: [-5, 7], lp: 380, lp1: 620, a: 3.5, hold: 1, w: .6 }); tone(t, f * 2.118, f * 2.1, 9.5, .045, { ty: 'triangle', a: 4, hold: 1, w: .8, p: .4 }); air(t, 260 + R() * 200, 420 + R() * 300, 9.5, .05, 3, { a: 4, p: P }); ev.drone = t + 6.3; }
      if (t >= ev.pad) { choir(t, F(k - (R() < .5 ? 12 : 5)), h > 1 ? 5 : 8, h > 1 ? .026 : .034); ev.pad = t + (h > 1 ? 9 : 11 + R() * 6); }
      if (h < 2) { // ช้า เย็น เว้นช่องว่าง
        if (deg >= 0 && (h || (i >> 4) % 3 < 2)) box(t + R() * .03, F(k + 12 + SC[deg]) * (1 + (R() - .5) * .009), .1, P); if (s === 0 && (i >> 4) % 2 === 0) gong(t, F(k - 12), .1); if (h === 1 && s % 8 === 0) heart(t, .34);
        if (t >= ev.so) { const a = SC[[7, 5, 8, 4][R() * 4 | 0]]; so(t, F(k + a), 2.6, .05, .5); so(t + 2.1, F(k + a - 1), 3.4, .05, .5); ev.so = t + 13 + R() * 9; }
        if (t >= ev.fx) { const q = R(); if (q < .3) for (let j = 0; j < 3; j++) tone(t + j * (.5 + R() * .4), 1500 + R() * 500, 900, .09, .07, { w: .95, p: P }); else if (q < .52) tone(t, 420, 300, 2.8, .035, { ty: 'triangle', a: .7, vb: .02, w: 1, p: -P, lp: 900 }); else if (q < .75) { air(t, 380, 250, .5, .1, 22, { a: .1, p: P }); air(t + .55, 300, 430, .6, .09, 24, { a: .2, p: P }); } else rise(t, 3, .05); ev.fx = t + 5 + R() * 7; }
      } else { // ไล่ล่า: ตะโพนต่ำ ระนาดกดดัน สายเสียงเบียด
        if (s % 8 === 0) drum(t, .55); if (s === 6 || s === 11 || h > 2 && s === 14) drum(t, .36, 150); if (s % 4 === 2) air(t, 5200, 4300, .05, .05, 6, { w: .3, p: .3 }); if (deg >= 0) ranad(t, F(k + SC[deg]), .15, P * .5); if (s % 2) ranad(t, F(k - 12 + SC[s % 4 === 1 ? 0 : 1]), .1, -P * .5);
        if (i % 64 === 0) { gong(t, F(k - 12), .15); so(t + b * 4, F(k + 13), 2.4, .05, -.4); } if (i % 32 === 16) for (const c of [0, 1, 6]) tone(t, F(k + 12 + c), F(k + 12 + c) * 1.02, .55, .045, { ty: 'sawtooth', lp: 1600, a: .02, w: .7, p: c ? .5 : -.5 }); if (i % 64 === 52) rise(t, b * 12, .1); if (h > 2 && i % 32 === 0) choir(t, F(k), b * 26, .03);
      }
      if (st.low && s % (h > 1 ? 4 : 8) === 2) heart(t, .6); i++; nx += b;
    }
  };
}
