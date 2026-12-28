// เสียงทั้งหมดสังเคราะห์ด้วย WebAudio ไม่ใช้ไฟล์เสียง
const Snd = (() => {
  let ac, out, noise, timer, step = 0, next = 0, mood = 'menu', on = true;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createDynamicsCompressor();
      const g = ac.createGain(); g.gain.value = .7; out.connect(g); g.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      next = ac.currentTime + .1; timer = setInterval(music, 60);
    } catch (e) { ac = null; }
  }
  function tone(f0, f1, d, v, type = 'sine', t = ac.currentTime) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d);
  }
  function hiss(d, v, freq, type = 'bandpass', t = ac.currentTime) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * .3); s.stop(t + d);
  }
  const fx = {
    swing: () => hiss(.12, .18, 1400), hit: () => { tone(170, 45, .16, .7); hiss(.09, .5, 2200); },
    heavy: () => { tone(120, 28, .35, 1); hiss(.2, .7, 900); }, block: () => { tone(520, 300, .1, .25, 'square'); hiss(.06, .3, 3500); },
    parry: () => { tone(900, 1800, .22, .3, 'triangle'); tone(1350, 2700, .3, .2); }, dash: () => hiss(.18, .2, 700),
    cast: () => { tone(200, 900, .5, .25, 'sawtooth'); hiss(.5, .2, 1800); }, boom: () => { tone(90, 22, .8, 1); hiss(.6, .7, 420, 'lowpass'); },
    zap: () => { hiss(.18, .6, 4200, 'highpass'); tone(1400, 90, .16, .2, 'sawtooth'); }, ult: () => { [220, 330, 440, 660].forEach((f, i) => tone(f, f * 1.5, .9, .16, 'sawtooth', ac.currentTime + i * .07)); tone(70, 25, 1, .9); },
    splash: () => { hiss(.5, .5, 900, 'lowpass'); hiss(.35, .3, 2600); tone(320, 90, .3, .2); }, bow: () => { tone(300, 90, .12, .4, 'triangle'); hiss(.2, .35, 3200); }, chime: () => [880, 1320, 1760].forEach((f, i) => tone(f, f, .4, .1, 'sine', ac.currentTime + i * .05)),
    ui: () => tone(620, 880, .08, .14, 'triangle'), ko: () => { tone(80, 20, 1.4, 1); hiss(1, .6, 300, 'lowpass'); },
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .5, .22, 'triangle', ac.currentTime + i * .12)),
  };
  const scale = [220, 247, 277, 330, 370, 440, 494, 554]; // เพนทาโทนิกแบบระนาด
  function music() {
    if (!ac || !on || ac.state !== 'running') return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    const beat = mood === 'fight' ? .135 : .2;
    while (next < ac.currentTime + .2) {
      const s = step % 16;
      if (mood === 'fight') {
        if ([0, 3, 6, 10, 12].includes(s)) tone(115, 48, .2, .42, 'sine', next);
        if (s % 4 === 2) hiss(.04, .1, 6000, 'highpass', next);
        if ((step * 7 + (step >> 4) * 3) % 5 < 2) { const f = scale[(step * 3 + (step >> 3)) % 5]; tone(f, f, .16, .07, 'triangle', next); }
      } else {
        if (s === 0 || s === 7) tone(95, 42, .5, .3, 'sine', next);
        if (step % 2 === 0) { const f = scale[(step * 5 + (step >> 4) * 2) % 8]; tone(f, f, .5, .055, 'triangle', next); }
      }
      step++; next += beat;
    }
  }
  return {
    init, play: n => { if (ac && on && ac.state === 'running') fx[n](); }, mood: m => { mood = m; },
    toggle: () => { on = !on; return on; }, get on() { return on; }, set on(v) { on = v; },
  };
})();
