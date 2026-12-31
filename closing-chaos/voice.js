// เสียงพูดของตัวละคร: คลิปพากย์ไทยรายตัว (โฟลเดอร์ voice) บทไหนไม่มีคลิปจะเงียบและขึ้นเป็นตัวหนังสือ ไม่มีเสียงที่ฟังไม่เป็นคำ ปากขยับตามคลื่นเสียงจริง
const VO = { mode: 'dub', on: false, id: 0, until: 0, ctx: null, muted: 0 };
try { const m = localStorage.getItem('pidngob.voice'); if (m === 'off') VO.mode = m; } catch { }
// ให้ iPhone เล่นเสียงแม้ปิดสวิตช์ข้างเครื่อง (iOS 17 ขึ้นไป)
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { }
// ทางออกเสียงเดียวของทั้งเกม: เสียงที่ดังเกินจะถูกกดให้นุ่ม ไม่แตก
function audNew() {
  const A = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' }), g = A.createGain(), w = A.createWaveShaper(), c = new Float32Array(2049);
  for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a < .7 ? a : .7 + .28 * Math.tanh((a - .7) / .28)); } g.gain.value = .5; w.curve = c; g.connect(w); w.connect(A.destination); VO.ctx = A; VO.mx = g; VO.pw = null; return A;
}
// iPad/iPhone หยุดเสียงเองเมื่อมีสายเข้า อัดหน้าจอ หรือสลับแอป: ปลุกกลับ ถ้าปลุกไม่ขึ้นให้เปิดระบบเสียงใหม่
let audT = 0, audF = 0;
function audWake(tap) {
  if (document.hidden) return; const A = VO.ctx; if (!A) { if (tap) try { audNew().resume(); } catch { } return; } if (A.state === 'running') { audF = 0; return; }
  const t = performance.now(); if (!tap && t - audT < 1500) return; audT = t; try { A.resume()?.catch?.(() => { }); } catch { }
  if (!tap) return; audF ||= t; if (A.state === 'closed' || t - audF > 2500) { audF = 0; try { A.close?.(); } catch { } hush(); MU.src = MU.g = null; MU.k = MU.busy = ''; try { audNew().resume(); } catch { } }
}
for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => audWake(1), { capture: true, passive: true });
for (const e of ['visibilitychange', 'focus', 'pageshow']) (e === 'visibilitychange' ? document : window).addEventListener(e, () => { audT = 0; audWake(); });
// [ระดับเสียง 0-2, ความเร็ว, ความถี่ของเสียงการ์ตูน]
const VP = { hero_m: [.85, 1.05, 150], hero_f: [1.25, 1.05, 235], kru: [.8, .82, 185], rival: [.55, .92, 112], niti: [.7, .95, 125], maprang: [1.65, 1.18, 285], keng: [.75, .88, 128], jaew: [.95, 1.12, 200], non: [.8, 1, 138], fah: [1.45, 1.05, 262], met: [.35, .8, 92], gift: [1.15, .95, 225], pixel: [1.85, 1.28, 320], ink: [1.05, .98, 215], tiger: [1, 1.3, 165], chai: [.9, 1.15, 145], khun: [.45, .85, 100], cat: [2, 1.2, 480] };
const vpOf = id => { if (id === 'hero') return VP['hero_' + S.g]; if (VP[id]) return VP[id]; const h = [...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0) & 1023, 7) / 1023; return lookF(id) ? [1.05 + h * .6, .92 + h * .25, 205 + h * 70] : [.45 + h * .5, .88 + h * .25, 100 + h * 55]; };
const voId = id => id === 'hero' ? 'hero_' + S.g : String(id).startsWith('cw') && cwO(id) ? cwV(cwO(id)) : id;
// ไฟล์เสียงหนึ่งไฟล์ต่อหนึ่งตัวละคร VOICES[ตัวละคร] = { รหัส: [ตำแหน่งเริ่ม, ความยาวไบต์] }
const PK = {};
// ขนาดไฟล์ต้องตรงกับตาราง VOICES ไม่งั้นเป็นไฟล์เก่าค้างในเครื่อง ตำแหน่งจะเพี้ยน → โหลดใหม่ ถ้ายังไม่ตรงให้เงียบ
const packLen = w => Math.max(...Object.values(VOICES[w]).map(c => c[0] + c[1]));
const packGet = (w, cache) => fetch(`voice/${w}.mp3`, { cache }).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); });
const pack_ = w => PK[w] || (PK[w] = packGet(w, 'default').then(b => b.byteLength === packLen(w) ? b : packGet(w, 'reload')).then(b => { if (b.byteLength !== packLen(w)) throw 0; return b; }).catch(() => { setTimeout(() => delete PK[w], 8000); return null; }));
const clipOf = (id, raw) => { const w = voId(id), k = typeof VOICES !== 'undefined' && raw && VOICES[w] ? vkey('', raw).slice(1) : ''; return k && VOICES[w][k] ? [w, VOICES[w][k]] : null; };
const warm = ids => { if (VO.mode === 'dub' && !VO.muted) for (const i of new Set(ids)) { const w = i && voId(i); if (w && typeof VOICES !== 'undefined' && VOICES[w]) pack_(w); } };
const CLIP = new Map();
async function load_(id, raw) { const c = clipOf(id, raw); if (!c || !VO.ctx) return null; const k = c[0] + c[1][0]; if (CLIP.has(k)) return CLIP.get(k); const b = await pack_(c[0]); if (!b) return null; const a = await new Promise((y, n) => { const p = VO.ctx.decodeAudioData(b.slice(c[1][0], c[1][0] + c[1][1]), y, n); p && p.catch && p.catch(n); }).catch(() => null); if (a) { CLIP.set(k, a); if (CLIP.size > 40) CLIP.delete(CLIP.keys().next().value); } return a; }
// เสียงการ์ตูน: พยางค์ละหนึ่งเสียง ผ่านฟอร์แมนต์สระไทยห้าตัว ขึ้นลงตามอารมณ์
const VW = [[800, 1200], [320, 2300], [350, 800], [520, 1900], [500, 900]];
function toy(id, text, ex, vol = 1, max = 26) {
  const A = VO.ctx; if (!A || VO.muted) return 0; const p = vpOf(id), n = Math.max(2, Math.min(max, Math.round(text.length / 3.1))), sp = .125 / p[1] * (ex === 'cry' || ex === 'sad' ? 1.35 : ex === 'shock' || ex === 'angry' ? .85 : 1), t0 = A.currentTime + .03, out = A.createGain(); out.gain.value = vol * 1.7; out.connect(VO.mx); VO.out = out;
  for (let i = 0; i < n; i++) { const c = text.charCodeAt(i * 3 % text.length) || 60, t = t0 + i * sp, o = A.createOscillator(), g = A.createGain(), end = i > n - 3, f = p[2] * (1 + ((c % 7) - 3) * .035) * (ex === 'happy' || ex === 'love' ? 1.12 : ex === 'shock' ? 1.25 : ex === 'cry' ? .94 : 1); id === 'cat' ? o.type = 'triangle' : o.setPeriodicWave(soft_(A)); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (end ? (ex === 'sad' || ex === 'cry' ? .8 : 1.15) : 1 + (c % 3 - 1) * .07), t + sp * .9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + sp * .2); g.gain.linearRampToValueAtTime(0, t + sp * (end ? 1 : .86)); const w = VW[c % 5]; for (const [k, q, v] of [[w[0], 6, 1], [w[1], 9, .55]]) { const b = A.createBiquadFilter(), h = A.createGain(); b.type = 'bandpass'; b.frequency.value = k * (p[2] > 190 ? 1.16 : 1); b.Q.value = q; h.gain.value = v; o.connect(b); b.connect(h); h.connect(g); } g.connect(out); o.start(t); o.stop(t + sp * 1.05); }
  return n * sp;
}
// คลื่นนุ่ม: เสียงแหลมค่อย ๆ จาง ไม่หึ่งแบบฟันเลื่อย
function soft_(A) { if (VO.pw) return VO.pw; const n = 18, r = new Float32Array(n), m = new Float32Array(n); for (let k = 1; k < n; k++) m[k] = 1 / k ** 1.55; return VO.pw = A.createPeriodicWave(r, m); }
function hush() { VO.id++; VO.on = false; VO.env = null; const o = VO.out, r = VO.src, A = VO.ctx; VO.src = VO.out = null; if (o) try { const t = A.currentTime; o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + .07); r?.stop(t + .09); setTimeout(() => o.disconnect(), 160); } catch { } }
// ความดังต่อ 20 มิลลิวินาทีของคลิป คำนวณครั้งเดียว ใช้ขยับปากโดยไม่ต้องดักสัญญาณระหว่างเล่น
const ENV = new WeakMap(); function envOf(a) { let e = ENV.get(a); if (e) return e; const d = a.getChannelData(0), n = a.sampleRate * .02 | 0, L = Math.ceil(d.length / n); e = new Float32Array(L); let lv = 0; for (let i = 0; i < L; i++) { let q = 0, c = 0; for (let k = i * n; k < d.length && k < (i + 1) * n; k += 3, c++) q += d[k] * d[k]; const x = Math.min(1, Math.max(0, Math.sqrt(q / (c || 1)) - .012) * 6.5); lv += (x - lv) * (x > lv ? .75 : .45); e[i] = lv < .06 ? 0 : lv; } ENV.set(a, e); return e; }
// raw = ข้อความต้นฉบับก่อนแทนชื่อ ใช้หาคลิป, vol < 1 = เสียงลอยมาจากในห้อง
// pre = รหัสคลิปเรียกชื่อผู้เล่น เล่นต่อเนื่องก่อนประโยค
async function speak(id, text, ex = 'smile', raw = text, vol = 1, quiet, pre) {
  hush(); const me = VO.id; if (!id || VO.muted || VO.mode === 'off' || !VO.ctx || !/[ก-๙a-z0-9]/i.test(text)) return;
  VO.who = id; const cart = async () => { if (me !== VO.id || quiet || id !== 'cat') return; const d = await petSnd('meow', 1) || .8; if (me !== VO.id) return; VO.on = true; VO.until = performance.now() + d * 1000; };
  if (VO.mode !== 'dub' || !clipOf(id, raw)) return cart();
  const t0 = performance.now(), [a, nm] = await Promise.all([load_(id, raw), pre && clipOf(id, pre) ? load_(id, pre) : null]); if (me !== VO.id) return; if (!a) return cart(); if (quiet && performance.now() - t0 > 900) return;
  const A = VO.ctx, g = A.createGain(), t1 = A.currentTime + .02; g.gain.value = vol; g.connect(VO.mx); let off = 0, env = envOf(a);
  const src = (b, at) => { const s = A.createBufferSource(); s.buffer = b; s.connect(g); s.start(at); return s; };
  if (nm) { src(nm, t1); off = nm.duration + .05; const e0 = envOf(nm), n = Math.round(off / .02), e = new Float32Array(n + env.length); e.set(e0.subarray(0, n)); e.set(env, n); env = e; }
  const s = src(a, t1 + off); VO.src = s; VO.out = g; VO.env = env; VO.t0 = performance.now() + (A.outputLatency || .04) * 1000 + 20; VO.on = true; VO.until = performance.now() + (a.duration + off) * 1000 + 80; s.onended = () => { if (me === VO.id) { VO.on = false; VO.env = null; } };
}
// 0 = ปิดปาก 1 = อ้ากว้าง: คลิปพากย์ใช้ความดังจริงของเสียง เสียงการ์ตูนใช้จังหวะพยางค์
function lipNow(typing) {
  const t = performance.now(); if (VO.on && t > VO.until) VO.on = false; if (!VO.on && !(typing && VO.mode === 'off')) return 0;
  if (VO.env) return VO.env[(t - VO.t0) / 20 | 0] || 0;
  const s = t / 1000; return Math.max(0, Math.sin(s * 21) * .55 + Math.sin(s * 13.3 + 1) * .4 + .18) * (Math.sin(s * 2.7) > -.93 ? 1 : 0);
}

// เสียงสัตว์จริง (บันทึกสาธารณะ CC0): meow = ร้อง purr = ครางตอนมีความสุข dog = เห่า
const PET = { last: '', t: 0 };
async function petSnd(k, vol = 1) {
  const A = VO.ctx, T0 = typeof VOICES !== 'undefined' && VOICES.pet; if (!A || VO.muted || !T0) return 0; const L = Object.keys(T0).filter(x => x.startsWith(k) && x !== PET.last), n = L[Math.random() * L.length | 0]; if (!n) return 0; PET.last = n; const key = 'pet' + n; let b = CLIP.get(key);
  if (!b) { const p = await pack_('pet'); if (!p) return 0; b = await new Promise((y, e) => { const q = A.decodeAudioData(p.slice(T0[n][0], T0[n][0] + T0[n][1]), y, e); q && q.catch && q.catch(e); }).catch(() => null); if (!b) return 0; CLIP.set(key, b); }
  if (VO.muted || A !== VO.ctx) return 0; const s = A.createBufferSource(), g = A.createGain(); s.buffer = b; s.playbackRate.value = k === 'purr' ? 1 : .97 + Math.random() * .08; g.gain.value = vol; s.connect(g); g.connect(VO.mx); s.start(); return b.duration;
}
// ในออฟฟิศแมวร้องหรือครางเบา ๆ นาน ๆ ครั้ง ตามที่แมวอยู่ ไม่ทับเสียงพูด
function petTick(t) { if (!PET.t) PET.t = t + 14000; if (t < PET.t) return; PET.t = t + 28000 + Math.random() * 34000; if (VO.on || document.hidden) return; const D = PLACE && ['saket', 'swing', 'jj', 'lum', 'hua', 'ay', 'hy'].includes(PLACE.k); if (PLACE ? !D : UX.busy) return; const lie = !PLACE && catM.wait > 0; petSnd(D ? 'dog' : lie && Math.random() < .5 ? 'purr' : 'meow', D ? .28 : .42); if (!PLACE) { const p = proj(catM.x, catM.y + 1, catM.z); if (p[0] > 30 && p[0] < innerWidth - 60) UX.floaty(lie ? 'ครืด ครืด' : 'เมี้ยว', p[0] - 20, p[1]); } }
