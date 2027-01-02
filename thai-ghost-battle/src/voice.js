// เสียงพากย์: เสียงอ่านไทยในเครื่องผู้เล่น ปรับโทน/จังหวะตามตัวละคร + เสียงร้องสังเคราะห์ (หัวเราะ คำราม หวีด)
import { ctx, sfx, duck } from './audio.js';
export const VC = { on: 1 };
// g เพศเสียง, p โทน, r ความเร็ว, f0 เสียงร้อง, ro ความแหบ, vb ความสั่น
const PF = {
  nak: { g: 'f', p: 1.05, r: .86, f0: 290, ro: .05, vb: 9 }, krasue: { g: 'f', p: .58, r: .8, f0: 235, ro: .35, vb: 22 }, tani: { g: 'f', p: 1.38, r: .94, f0: 330, ro: 0, vb: 7 }, pop: { g: 'f', p: .3, r: .92, f0: 155, ro: .65, vb: 12 }, krahang: { g: 'm', p: .9, r: 1.14, f0: 135, ro: .2, vb: 4 }, pret: { g: 'm', p: 1.75, r: .62, f0: 620, ro: .1, vb: 34 },
  narr: { g: 'm', p: .82, r: .93, f0: 120, ro: .1, vb: 3 }, 'วิญญาณอาฆาต': { g: 'f', p: .62, r: .74, f0: 205, ro: .4, vb: 16 }, 'ราชินีกระสือ': { g: 'f', p: 1.6, r: .78, f0: 380, ro: .25, vb: 26 }, 'ปอบเจ้าถิ่น': { g: 'm', p: .2, r: .84, f0: 92, ro: .8, vb: 7 }, 'เปรตเจ้ากรรม': { g: 'm', p: .1, r: .58, f0: 78, ro: .5, vb: 10 },
  'ชาวบ้าน': { g: 'm', p: 1.2, r: 1.12, f0: 160, ro: 0, vb: 3 }, 'วิญญาณ': { g: 'f', p: 1.55, r: .72, f0: 360, ro: .1, vb: 20 }, 'ความทรงจำ': { g: 'f', p: 1.15, r: .8, f0: 260, ro: 0, vb: 5 }, 'เด็ก': { g: 'f', p: 1.95, r: 1.06, f0: 430, ro: 0, vb: 4 }, 'ยาย': { g: 'f', p: .7, r: .84, f0: 210, ro: .3, vb: 14 }
};
const AL = { 'แม่นาก': 'nak', 'แม่นากพระโขนง': 'nak', 'กระสือ': 'krasue', 'ยายคำ': 'pop', 'ผีปอบ': 'pop', 'ปอบ': 'ปอบเจ้าถิ่น', 'เปรต': 'pret', 'ยายแก้ว': 'ยาย', 'ยาย': 'ยาย' };
export const pid = w => PF[w] ? w : AL[w] || (/หนู|เด็ก|ไอ้จุก|แดง/.test(w) ? 'เด็ก' : /ยาย|ป้า/.test(w) ? 'ยาย' : w ? 'ชาวบ้าน' : 'narr'), prof = w => PF[pid(w)];
// บทพากย์ระหว่างสู้: s = ตอนใช้สกิล 1-4
export const BK = {
  nak: { start: ['ใครแตะลูกข้า มันต้องตาย', 'คืนนี้ข้าจะไม่รอใครอีก'], s: ['มานี่!', 'มองหน้าแม่สิ', 'เงาไหนคือข้า', 'หลับเถิดลูก แม่อยู่นี่'], ult: ['ไกลแค่ไหน มือข้าก็ถึง!'], low: ['พี่มาก...ช่วยนากด้วย'], ko: ['ลูกแม่...'], hit: ['เจ็บนัก!', 'เอ็งกล้าดียังไง'], tn: ['เอ็งหนีเงาแม่ไม่พ้นหรอก'] },
  krasue: { start: ['หิวจริง ยายหิวเหลือเกิน', 'ขอยายชิมสักคำเถอะหลาน'], s: ['หัวยายไปหาเอ็งแล้ว!', 'ร้อนไหมจ๊ะ', 'ไส้ยายยาวนะ', 'มองไฟยายสิ'], ult: ['หิว! หิว! หิว!'], low: ['ร่างยาย...อยู่ไหน'], ko: ['มืด...มืดไปหมดแล้ว'], hit: ['ไอ้หลานเวร!', 'โอ๊ย คอยาย'], tn: ['หนังเหี่ยว แต่ฟันยังคมนะ'] },
  tani: { start: ['เข้าดงข้าแล้ว อย่าหวังได้กลับ', 'ก้มกราบรากไม้เสียก่อน'], s: ['เถาวัลย์ จงรัดมัน!', 'รากเอ๋ย ตื่นขึ้นมา', 'ใบตองบังข้าไว้', 'หอมไหมเล่า'], ult: ['ป่าทั้งป่า จะฝังเจ้าไว้ที่นี่!'], low: ['ยางข้าไหล...แต่ข้ายังไม่ล้ม'], ko: ['หน่อใหม่...จะงอกอีก'], hit: ['บังอาจ!', 'เจ้าทำข้าช้ำ'], tn: ['มือหนักแค่นี้ ตัดกล้วยยังไม่ขาด'] },
  pop: { start: ['ตับใคร หอมจริง', 'เข้ามาใกล้ ๆ ยายสิ'], s: ['ขอตับหน่อย!', 'ข้าจะเข้าไปอยู่ในตัวเอ็ง', 'หนีไปไหน!', 'กินให้หมด!'], ult: ['ข้าจะกินให้หมดทั้งเมือง!'], low: ['ยังไม่อิ่ม...ข้ายังไม่อิ่ม'], ko: ['ครู...ศิษย์ผิดไปแล้ว'], hit: ['ไอ้เนื้อเหนียว!', 'แฮ่! เจ็บ'], tn: ['เลือดเอ็งหวานดีนี่'] },
  krahang: { start: ['เงยหน้าดูเจ้าเวหาไว้!', 'เฮ้ย! มาลองของกันหน่อย'], s: ['หลบไป สากมาแล้ว!', 'ลมมาแล้วโว้ย', 'จากบนฟ้าลงไปหาเอ็ง!', 'บิน!'], ult: ['พายุกระด้ง กวาดให้เกลี้ยง!'], low: ['ปีกข้า...ยังไม่หักโว้ย'], ko: ['ข้า...เกือบถึงพระจันทร์แล้ว'], hit: ['โอ๊ย! ไอ้นี่', 'อย่าโดนกระด้งข้า!'], tn: ['ช้าอย่างนี้ เต่ายังแซง'] },
  pret: { start: ['ขอส่วนบุญ...', 'หิว...หิวมานานเหลือเกิน'], s: ['ฝ่ามือ...ของข้า', 'วี้ด!', 'แบ่งบุญ...ให้ข้า', 'สูง...'], ult: ['ก้มลง...กราบข้า!'], low: ['บุญ...หมดแล้ว'], ko: ['พ่อ...แม่...'], hit: ['โอ๊ย...', 'กรรม...ของข้า'], tn: ['เสียง...ที่ไม่มีใครฟัง'] }
};
let vs = [], ok = null, unl = 0, cur = null, busy = 0, mumT = []; const syn = window.speechSynthesis;
const scan = () => { try { const a = syn?.getVoices() || []; if (a.length) { vs = a.filter(v => /^th/i.test(v.lang)); ok = vs.length > 0; } } catch { } }; if (syn) { scan(); syn.addEventListener?.('voiceschanged', scan); }
export const thaiVoice = () => { scan(); return !!syn && ok !== false; };
// iOS ให้พูดได้ต่อเมื่อเริ่มจากการแตะของผู้เล่น
export function unlockVoice() { if (unl) return; unl = 1; try { scan(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; u.lang = 'th-TH'; syn?.speak(u); } catch { } }
const male = v => /niwat|pattara|(^|[^e])male|ชาย/i.test(v.name), pick = g => { const a = vs.filter(v => male(v) === (g === 'm')), b = a.length ? a : vs; return [b.find(v => /natural|online|enhanced|premium|google/i.test(v.name)) || b[0], a.length > 0]; };
export function hush() { busy = 0; cur = null; mumT.forEach(s => { try { s.stop(); } catch { } }); mumT = []; clipN++; try { clipS?.stop(); } catch { } clipS = null; try { syn?.cancel(); } catch { } duck(0); }
// ---- เสียงที่อัดไว้: voice/<รหัส>.mp3 ตามรายการใน window.VOX ----
export const vkey = (w, s) => { let a = 2166136261, b = 5381; for (const c of pid(w) + '|' + clean(s)) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 16777619) >>> 0; b = (Math.imul(b, 33) + n) >>> 0; } return a.toString(36) + b.toString(36); };
const HAS = new Set(window.VOX || []), BUF = new Map(); let clipS = null, clipN = 0, rev;
const clip = h => { let p = BUF.get(h); if (!p) { p = fetch('voice/' + h + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((y, n) => ctx().decodeAudioData(b, y, n))); BUF.set(h, p); p.catch(() => BUF.delete(h)); if (BUF.size > 90) BUF.delete(BUF.keys().next().value); } return p; };
export const recorded = () => HAS.size > 0;
// โหลดเสียงของคู่ต่อสู้ไว้ก่อน จะได้ไม่หน่วงตอนสู้
export const preload = fs => { if (HAS.size && VC.on && ctx()) for (const f of fs) for (const a of Object.values(BK[f.id] || {})) for (const s of a) { const h = vkey(PF[f.name] ? f.name : f.id, s); if (HAS.has(h)) clip(h).catch(() => { }); } };
// เสียงก้องบาง ๆ ของผี (ผู้บรรยายและชาวบ้านไม่ใส่)
const WET = { narr: .05, 'ชาวบ้าน': .06, krahang: .1, tani: .2, nak: .22, krasue: .18, pop: .16, pret: .32, 'วิญญาณ': .42, 'ความทรงจำ': .36, 'วิญญาณอาฆาต': .34, 'ราชินีกระสือ': .3, 'ปอบเจ้าถิ่น': .28, 'เปรตเจ้ากรรม': .36 };
function playClip(b, w, end) { const C = ctx(), s = C.createBufferSource(), g = C.createGain(), q = C.createGain(); if (!rev) { rev = C.createConvolver(); const n = C.sampleRate * 1.7 | 0, B = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = B.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { lp += ((Math.random() * 2 - 1) - lp) * .35; d[i] = lp * (1 - i / n) ** 3.2; } } rev.buffer = B; rev.connect(C.master); } s.buffer = b; g.gain.value = 1.15; q.gain.value = WET[pid(w)] ?? .12; s.connect(g).connect(C.master); g.connect(q).connect(rev); s.onended = () => { if (clipS === s) { clipS = null; end(); } }; s.start(); clipS = s; }
// ---- เสียงร้องสังเคราะห์ด้วยฟอร์แมนต์ ----
const FM = { a: [800, 1250, 2600], e: [480, 1950, 2600], i: [300, 2250, 3000], o: [480, 850, 2500], u: [330, 760, 2400], m: [250, 1100, 2200] };
let curve; function vow(t, f0, f1, d, v, k, P, a = .02) {
  const C = ctx(); if (!C) return; const o = C.createOscillator(), o2 = C.createOscillator(), l = C.createOscillator(), lg = C.createGain(), g = C.createGain(), sh = C.createWaveShaper(), out = C.master; o.type = 'sawtooth'; o2.type = 'triangle'; for (const x of [o, o2]) { x.frequency.setValueAtTime(f0, t); x.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + d); } o2.detune.value = P.ro * 900; l.frequency.value = 5.5 + P.ro * 24; lg.gain.value = P.vb * (1 + P.ro); l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  curve ||= Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.6)); sh.curve = curve; const up = f0 > 260 ? 1.14 : f0 < 110 ? .88 : 1; FM[k].forEach((f, i) => { const b = C.createBiquadFilter(), q = C.createGain(); b.type = 'bandpass'; b.frequency.value = f * up; b.Q.value = 7 + i * 2; q.gain.value = [1.5, .9, .4][i]; o.connect(b); if (P.ro > .2) o2.connect(b); b.connect(q).connect(sh); });
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .5, t + a); g.gain.setValueAtTime(v * .5, t + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t + d); sh.connect(g).connect(out); for (const x of [o, o2, l]) { x.start(t); x.stop(t + d + .05); } return o;
}
const last = {}; export function vox(w, k) {
  const C = ctx(); if (!C || !VC.on) return; const P = prof(w), t = C.currentTime, f = P.f0, r = 1 + (Math.random() - .5) * .14; if (t - (last[w + k] || -9) < .16) return; last[w + k] = t; const pr = w === 'pret';
  if (k === 'atk') vow(t, f * 1.25 * r, f * .9, .15, .5, Math.random() < .5 ? 'a' : 'e', P, .01);
  else if (k === 'hurt') vow(t, f * 1.6 * r, f * .8, .24, .75, pr ? 'i' : 'o', P, .008);
  else if (k === 'laugh') for (let i = 0; i < 6; i++) vow(t + i * (P.r < .85 ? .17 : .13), f * (1.55 - i * .09) * r, f * (1.2 - i * .07), .11, .6 - i * .06, 'e', P, .012);
  else if (k === 'growl') { vow(t, f * .7, f * .42, .7, .7, 'o', { ...P, ro: .9, vb: 16 }, .08); }
  else if (k === 'sob') for (let i = 0; i < 3; i++) vow(t + i * .24, f * 1.45, f * 1.05, .18, .34, 'u', P, .04);
  else if (k === 'cry') { vow(t, f * (pr ? 1.5 : 1.9) * r, f * .55, 1.15, .85, pr ? 'i' : 'a', { ...P, vb: P.vb * 2 }, .05); }
  else if (k === 'call') vow(t, f * 1.1, f * 1.7 * r, .5, .7, 'a', P, .04);
}
// ไม่มีเสียงไทยในเครื่อง: ออกเสียงตามสระของบทแทน
function mumble(w, s, v = .42) { const C = ctx(); if (!C) return 0; const P = prof(w), q = []; for (const c of s) { const k = /[าะัำ]/.test(c) ? 'a' : /[เแ]/.test(c) ? 'e' : /[ิีึื]/.test(c) ? 'i' : /[โอ]/.test(c) ? 'o' : /[ุู]/.test(c) ? 'u' : /\s/.test(c) ? ' ' : 0; if (k) q.push(k); } let t = C.currentTime + .05; const T0 = t; q.slice(0, 70).forEach((k, i) => { if (k === ' ') { t += .13; return; } const d = .125 / P.r, n = Math.sin(i * 2.3) * .16; const o = vow(t, P.f0 * (1 + n), P.f0 * (.95 + n), d, v, k, P, .012); if (o) mumT.push(o); t += d * .95; }); return t - T0; }
export const clean = s => s.replace(/<[^>]*>/g, '').replace(/[“”"]/g, '').replace(/วี้ด+\S*/g, '').replace(/ฮ่า+\S*/g, '').replace(/\.{2,}/g, ' , ').replace(/\s*,\s*$/, '').replace(/\s+/g, ' ').trim();
const EM = { angry: [.94, 1.12], sad: [.95, .86], smile: [1.1, .98], shock: [1.2, 1.15] };
// pr: 0 สวนสนาม 1 สกิล 2 สำคัญ 3 บทสนทนา (ตัดเสียงก่อนหน้า)
export function speak(w, s, o = {}) {
  if (!VC.on || !ctx()) return 0; const pr = o.pr ?? 3, now = performance.now(); if (busy > now && cur !== null && pr <= cur && pr < 3) return 0; const P = prof(w), E = EM[o.f] || [1, 1];
  if (/วี้ด/.test(s)) sfx('whistle'); if (/ฮ่า/.test(s)) vox(w, 'laugh'); const t = clean(s); if (pr === 3 || busy > now) hush(); cur = pr; if (!t || !/[ก-ฮ]/.test(t)) return 1; busy = now + 500 + t.length * 85 / P.r; duck(1);
  const done = () => { if (cur === pr) { cur = null; busy = 0; duck(0); } };
  const h = vkey(w, s); if (HAS.has(h) && !o.raw) { const id = ++clipN, t0 = now; busy = now + 20000; clip(h).then(b => { if (id !== clipN || !VC.on) return; if (pr < 3 && performance.now() - t0 > 450) return done(); playClip(b, w, done); }).catch(() => { if (id === clipN) { cur = null; busy = 0; speak(w, s, { ...o, raw: 1 }); } }); return 1; }
  if (!thaiVoice()) { const d = mumble(w, t); setTimeout(done, d * 1000 + 60); return 1; }
  const [v, same] = pick(P.g), parts = []; let b = ''; for (const x of t.split(/(?<=[ ,!?])/)) { if ((b + x).length > 95 && b) { parts.push(b); b = ''; } b += x; } if (b.trim()) parts.push(b); let heard = 0;
  parts.forEach((x, i) => { const u = new SpeechSynthesisUtterance(x.trim()); u.lang = 'th-TH'; if (v) u.voice = v; u.pitch = Math.max(0, Math.min(2, P.p * E[0] * (same || P.g === 'f' ? 1 : .62))); u.rate = Math.max(.5, Math.min(1.6, P.r * E[1] * (pr < 3 ? 1.12 : 1))); u.volume = w ? 1 : .92; u.onstart = () => heard = 1; if (i === parts.length - 1) u.onend = done; u.onerror = e => { if (!heard && !/interrupt|cancel/.test(e.error || '')) { ok = false; mumble(w, t); } done(); }; try { syn.speak(u); } catch { done(); } (speak.keep ||= []).push(u); if (speak.keep.length > 12) speak.keep.shift(); }); return 1;
}
// เสียงในสนาม: คืนข้อความที่พูดเพื่อขึ้นบับเบิล
export function bark(f, k, i) {
  const C = ctx(); if (!C || !VC.on) return; const w = PF[f.name] ? f.name : f.id, L = BK[f.id]; if (!L) return; const one = a => a[Math.random() * a.length | 0], now = C.currentTime; let s, pr = 0, ch = 1;
  if (k === 'atk') { if (Math.random() < .55) vox(w, 'atk'); return; } if (k === 'hurt') { vox(w, 'hurt'); s = one(L.hit); ch = .13; } else if (k === 's') { vox(w, 'call'); s = L.s[i]; pr = 1; ch = f.side ? .5 : .85; } else if (k === 'ult') { vox(w, f.id === 'pop' || f.id === 'pret' ? 'growl' : 'laugh'); s = one(L.ult); pr = 2; } else if (k === 'ko') { vox(w, 'cry'); s = one(L.ko); pr = 2; } else if (k === 'low') { vox(w, 'sob'); s = one(L.low); pr = 2; } else if (k === 'tn') { vox(w, 'laugh'); s = one(L.tn); } else if (k === 'start') { s = one(L.start); pr = 2; }
  if (!s || Math.random() > ch || pr < 2 && now - (f.bkT ?? -9) < 2.2) return; if (speak(w, s, { pr, f: k === 'low' || k === 'ko' ? 'sad' : 'angry' })) { f.bkT = now; return s; }
}
