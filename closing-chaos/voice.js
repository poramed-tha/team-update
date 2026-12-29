// เสียงพูดของตัวละคร: เสียงไทยของเครื่อง (ถ้ามี) หรือเสียงการ์ตูนที่สังเคราะห์เอง และระดับการอ้าปาก
const VO = { mode: 'th', on: false, id: 0, until: 0, ctx: null, muted: 0 };
try { VO.mode = localStorage.getItem('pidngob.voice') || 'th'; } catch { }
// [ระดับเสียง 0-2, ความเร็ว, ความถี่ของเสียงการ์ตูน]
const VP = { hero_m: [.85, 1.05, 150], hero_f: [1.25, 1.05, 235], kru: [.8, .82, 185], rival: [.55, .92, 112], niti: [.7, .95, 125], maprang: [1.65, 1.18, 285], keng: [.75, .88, 128], jaew: [.95, 1.12, 200], non: [.8, 1, 138], fah: [1.45, 1.05, 262], met: [.35, .8, 92], gift: [1.15, .95, 225], pixel: [1.85, 1.28, 320], ink: [1.05, .98, 215], tiger: [1, 1.3, 165], chai: [.9, 1.15, 145], khun: [.45, .85, 100], cat: [2, 1.2, 480] };
const vpOf = id => { if (id === 'hero') return VP['hero_' + S.g]; if (VP[id]) return VP[id]; const h = [...String(id)].reduce((a, c) => a * 31 + c.charCodeAt(0) & 1023, 7) / 1023; return lookF(id) ? [1.05 + h * .6, .92 + h * .25, 205 + h * 70] : [.45 + h * .5, .88 + h * .25, 100 + h * 55]; };
const thV = () => { try { return speechSynthesis.getVoices().filter(v => /^th/i.test(v.lang)); } catch { return []; } };
try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => { }; } catch { }
const read_ = t => t.replace(/ภ\.พ\.\s?30/g, 'พอพอสามสิบ').replace(/ภ\.ง\.ด\.\s?/g, 'พองอดอ ').replace(/ท\.ป\./g, 'ทอปอ ').replace(/สปส\./g, 'สอปอสอ ').replace(/ม\.(?=\d)/g, 'มาตรา ').replace(/VAT/g, 'แวต').replace(/CPD/g, 'ซีพีดี').replace(/CPA/g, 'ซีพีเอ').replace(/#REF!/g, 'เรฟเออเรอร์').replace(/final_final_v7/, 'ไฟนอล ไฟนอล วีเจ็ด').replace(/[♪…“”"()]/g, ' ');
// เสียงการ์ตูน: พยางค์ละหนึ่งเสียง ผ่านฟอร์แมนต์สระไทยห้าตัว ขึ้นลงตามอารมณ์
const VW = [[800, 1200], [320, 2300], [350, 800], [520, 1900], [500, 900]];
function toy(id, text, ex, vol = 1, max = 26) {
  const A = VO.ctx; if (!A || VO.muted) return 0; const p = vpOf(id), n = Math.max(2, Math.min(max, Math.round(text.length / 3.1))), sp = .125 / p[1] * (ex === 'cry' || ex === 'sad' ? 1.35 : ex === 'shock' || ex === 'angry' ? .85 : 1), t0 = A.currentTime + .03, out = A.createGain(); out.gain.value = vol * 1.7; out.connect(A.destination); VO.out = out;
  for (let i = 0; i < n; i++) { const c = text.charCodeAt(i * 3 % text.length) || 60, t = t0 + i * sp, o = A.createOscillator(), g = A.createGain(), end = i > n - 3, f = p[2] * (1 + ((c % 7) - 3) * .035) * (ex === 'happy' || ex === 'love' ? 1.12 : ex === 'shock' ? 1.25 : ex === 'cry' ? .94 : 1); o.type = id === 'cat' ? 'triangle' : 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * (end ? (ex === 'sad' || ex === 'cry' ? .8 : 1.15) : 1 + (c % 3 - 1) * .07), t + sp * .9); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.34, t + sp * .2); g.gain.linearRampToValueAtTime(0, t + sp * (end ? 1 : .86)); const w = VW[c % 5]; for (const [k, q, v] of [[w[0], 6, 1], [w[1], 9, .55]]) { const b = A.createBiquadFilter(), h = A.createGain(); b.type = 'bandpass'; b.frequency.value = k * (p[2] > 190 ? 1.16 : 1); b.Q.value = q; h.gain.value = v; o.connect(b); b.connect(h); h.connect(g); } g.connect(out); o.start(t); o.stop(t + sp * 1.05); }
  return n * sp;
}
function hush() { VO.id++; VO.on = false; try { speechSynthesis.cancel(); } catch { } if (VO.out) { try { VO.out.gain.value = 0; VO.out.disconnect(); } catch { } VO.out = null; } }
function speak(id, text, ex = 'smile') {
  hush(); const me = VO.id, now = performance.now(); if (!id || VO.muted || VO.mode === 'off') return; const cart = () => { if (me !== VO.id) return; const d = toy(id, text, ex); VO.on = true; VO.until = performance.now() + d * 1000; };
  if (VO.mode !== 'th' || id === 'cat' || typeof speechSynthesis === 'undefined') return cart();
  const V = thV(), p = vpOf(id), male = V.find(v => /niwat|male|ชาย/i.test(v.name) && !/female/i.test(v.name)), fem = V.find(v => v !== male), v = p[2] < 180 ? male || fem : fem || male; if (!v && speechSynthesis.getVoices().length) return cart();
  const u = new SpeechSynthesisUtterance(read_(text)); u.lang = 'th-TH'; if (v) u.voice = v; const mood = { happy: .15, love: .15, shock: .25, angry: -.12, cry: -.12, sad: -.15 }[ex] || 0; u.pitch = Math.max(0, Math.min(2, (v && v === male ? p[0] + .45 : p[0]) + mood)); u.rate = p[1] * ({ cry: .85, sad: .88, angry: 1.12, shock: 1.15 }[ex] || 1); let st = 0;
  u.onstart = () => { if (me !== VO.id) return; st = 1; VO.on = true; VO.until = performance.now() + 20000; }; u.onend = u.onerror = e => { if (me !== VO.id) return; VO.on = false; if (!st && e.type === 'error') cart(); }; VO.u = u;
  try { speechSynthesis.speak(u); setTimeout(() => { if (me === VO.id && !st) { try { speechSynthesis.cancel(); } catch { } cart(); } }, 1400); } catch { cart(); }
}
// 0 = ปิดปาก 1 = อ้ากว้าง
function lipNow(typing) { const t = performance.now(); if (VO.on && t > VO.until) VO.on = false; if (!VO.on && !(typing && VO.mode === 'off')) return 0; const s = t / 1000; return Math.max(0, Math.sin(s * 21) * .55 + Math.sin(s * 13.3 + 1) * .4 + .18) * (Math.sin(s * 2.7) > -.93 ? 1 : 0); }
