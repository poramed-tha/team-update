// ดนตรีประกอบ: เพลงวนที่แต่งไว้ล่วงหน้า เปลี่ยนตามสถานที่และเวลา เบาลงเองเมื่อมีคนพูด
const MU = { v: 2, k: '', src: null, g: null, buf: {}, L: { office: 34.285714, night: 49.230771, temple: 41.739138, china: 36.923084, market: 30, breeze: 38.4, isan: 33.103447, beach: 35.555556 } };
try { const v = localStorage.getItem('pidngob.vol'); if (v !== null && v !== '') MU.v = Math.max(0, Math.min(2, +v)); } catch { }
const MUP = { arun: 'temple', saket: 'temple', swing: 'temple', ay: 'temple', yaow: 'china', jj: 'market', hua: 'market', lum: 'breeze', r8: 'breeze', cm: 'isan', kk: 'isan', nma: 'isan', chon: 'beach', pk: 'beach', hy: 'beach' };
const muLoad = k => MU.buf[k] || (MU.buf[k] = fetch('music/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => { const p = VO.ctx.decodeAudioData(b, y, n); p && p.catch && p.catch(n); })).catch(() => { setTimeout(() => delete MU.buf[k], 15000); return null; }));
const muStop = s => { if (!MU.src) return; const o = MU.src, g = MU.g, t = VO.ctx.currentTime; MU.src = MU.g = null; g.gain.setTargetAtTime(0, t, s / 4); setTimeout(() => { try { o.stop(); o.disconnect(); g.disconnect(); } catch { } }, s * 1000 + 400); };
async function muTick() {
  const A = VO.ctx; if (!A || A.state !== 'running') return; const st = document.getElementById('start'), title = st && !st.hidden, want = VO.muted || !MU.v || document.hidden ? '' : PLACE ? MUP[PLACE.k] : S && !title && (hour > 18.8 || hour < 5.6) ? 'night' : 'office';
  if (want !== MU.k) { MU.k = want; muStop(want ? 1.1 : .5); if (!want) return; const b = await muLoad(want); if (MU.k !== want || !b) { if (!b && MU.k === want) MU.k = ''; return; } const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.loop = true; s.loopStart = .27; s.loopEnd = .27 + MU.L[want]; g.gain.value = 0; s.connect(g); g.connect(A.destination); s.start(0, .27); MU.src = s; MU.g = g; for (const k in MU.buf) if (k !== want && k !== 'office') delete MU.buf[k]; }
  if (MU.g) MU.g.gain.setTargetAtTime([0, .3, .5][MU.v] * (VO.on ? .38 : 1), A.currentTime, VO.on ? .12 : .5);
}
setInterval(muTick, 200);
