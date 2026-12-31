// ดนตรีประกอบ: เพลงวนที่แต่งไว้ล่วงหน้า เปลี่ยนตามสถานที่และเวลา โหลดเพลงใหม่ให้เสร็จก่อนแล้วค่อยเฟดทับกัน จึงไม่มีช่วงเงียบ
const MU = { v: 2, k: '', src: null, g: null, buf: {}, busy: '', talk: 0, L: { office: 34.285714, night: 49.230771, temple: 41.739138, china: 36.923084, market: 30, breeze: 38.4, isan: 33.103447, beach: 35.555556 } };
try { const v = localStorage.getItem('pidngob.vol'); if (v !== null && v !== '') MU.v = Math.max(0, Math.min(2, +v)); } catch { }
const MUP = { rdo: 'office', dbo: 'office', sso: 'office', arun: 'temple', saket: 'temple', swing: 'temple', ay: 'temple', yaow: 'china', jj: 'market', hua: 'market', lum: 'breeze', r8: 'breeze', cm: 'isan', kk: 'isan', nma: 'isan', chon: 'beach', pk: 'beach', hy: 'beach' };
const muLoad = k => MU.buf[k] || (MU.buf[k] = fetch('music/' + k + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => { const p = VO.ctx.decodeAudioData(b, y, n); p && p.catch && p.catch(n); })).catch(() => { setTimeout(() => delete MU.buf[k], 6000); return null; }));
const muStop = s => { if (!MU.src) return; const o = MU.src, g = MU.g, A = o.context, t = A.currentTime; MU.src = MU.g = null; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + s); o.stop(t + s + .1); } catch { } setTimeout(() => { try { o.disconnect(); g.disconnect(); } catch { } }, s * 1000 + 500); };
const muWant = () => { const st = document.getElementById('start'), title = st && !st.hidden; return VO.muted || !MU.v || document.hidden ? '' : PLACE ? MUP[PLACE.k] : S && !title && (hour > 18.8 || hour < 5.6) ? 'night' : 'office'; };
function muTick() {
  const A = VO.ctx; if (!A) return; if (A.state !== 'running') return audWake(); const want = muWant(), t = A.currentTime;
  if (want !== MU.k && (!want || MU.busy !== want)) {
    if (!want) { MU.k = MU.busy = ''; muStop(.5); return; } MU.busy = want;
    muLoad(want).then(b => { if (MU.busy === want) MU.busy = ''; if (!b || VO.ctx !== A || muWant() !== want || MU.k === want) return; const x = MU.src ? 2.4 : .9, s = A.createBufferSource(), g = A.createGain(), n = A.currentTime; muStop(2.4); s.buffer = b; s.loop = true; s.loopStart = .27; s.loopEnd = .27 + MU.L[want]; s.connect(g); g.connect(VO.mx); g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(muVol(), n + x); s.start(0, .27); MU.src = s; MU.g = g; MU.k = want; MU.hold = n + x; const keep = new Set([want, 'office', 'night']); for (const k in MU.buf) if (!keep.has(k)) delete MU.buf[k]; });
  }
  // เตรียมเพลงกลางวันและกลางคืนไว้ล่วงหน้า
  if (MU.src && !PLACE && !MU.busy) { muLoad('office'); if (S) muLoad('night'); }
  if (VO.on) MU.talk = t; if (MU.g && t > (MU.hold || 0)) { const v = muVol(t); if (v !== MU.tg || MU.gg !== MU.g) { MU.tg = v; MU.gg = MU.g; MU.g.gain.cancelScheduledValues(t); MU.g.gain.setTargetAtTime(v, t, v < MU.g.gain.value ? .22 : .7); } }
}
// เบาลงเล็กน้อยระหว่างพูด และค้างไว้อีก 1.4 วินาที เสียงดนตรีจึงไม่วูบขึ้นลงทุกประโยค
const muVol = t => [0, .3, .5][MU.v] * (VO.on || (t !== undefined && MU.talk && t - MU.talk < 1.4) ? .66 : 1);
setInterval(muTick, 200);
