// เสียงพากย์ไทยรายตัวละคร (ไฟล์เสียงหนึ่งไฟล์ต่อหนึ่งเสียง ตัดเป็นท่อนตามบท) + ขยับปากตามความดังจริง
import { audio } from '../js/audio.js';
type Bank = { f: string; l: Record<string, [number, number]> };
let index: Record<string, Bank> | null = null, want: Promise<void> | null = null; const raw = new Map<string, Promise<ArrayBuffer | null>>(), buf = new Map<string, AudioBuffer>(), busy = new Set<string>();
export const speaker = { on: true };
interface Play { who: string; src: AudioBufferSourceNode; an: AnalyserNode; gain: GainNode; end: number }
let live: Play[] = []; const tmp = new Uint8Array(256);
const start = () => want ??= fetch('./voice/index.json').then(r => r.json()).then(j => { index = j; }).catch(() => { });
const grab = (v: string) => { const b = index?.[v]; if (!b) return null; if (!raw.has(v)) raw.set(v, fetch('./voice/' + b.f).then(r => r.ok ? r.arrayBuffer() : null).catch(() => { raw.delete(v); return null; })); return raw.get(v)!; };
async function decode(v: string) { const C = audio.ctx(); if (!C || buf.has(v) || busy.has(v)) return; busy.add(v); try { const d = await grab(v); if (d) buf.set(v, await C.decodeAudioData(d.slice(0))); } catch { } busy.delete(v); }
/** โหลดเสียงของตัวละครในฉากล่วงหน้า และทิ้งเสียงที่ไม่ใช้เพื่อประหยัดหน่วยความจำ */
export async function prepare(names: string[]) { await start(); const keep = new Set(names); for (const k of [...buf.keys()]) if (!keep.has(k)) buf.delete(k); await Promise.all([...keep].map(async v => { await grab(v); await decode(v); })); }
export const has = (who: string, t: string) => !!index?.[who]?.l[t];
/** พูด: who = ชื่อเสียง, vol = ความดังตามระยะ, mode radio = กรองเสียงวิทยุ คืนค่าความยาววินาที (0 = ไม่มีเสียง) */
export function speak(t: string, who: string, { vol = 1, cut = false, radio = false } = {}) {
  const C = audio.ctx(), b = index?.[who]?.l[t]; if (!speaker.on || !C || !b) return 0; if (!buf.has(who)) { decode(who); return 0; } const now = C.currentTime; live = live.filter(p => p.end > now);
  if (cut) hush(); else if (live.length >= 3) return 0; for (const p of live) if (p.who === who) stop(p);
  const src = C.createBufferSource(), gain = C.createGain(), an = C.createAnalyser(); src.buffer = buf.get(who)!; an.fftSize = 256; gain.gain.value = vol * (radio ? .8 : 1.5); src.connect(an);
  if (radio) { const h = C.createBiquadFilter(), l = C.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 420; l.type = 'lowpass'; l.frequency.value = 2900; an.connect(h).connect(l).connect(gain); } else an.connect(gain);
  gain.connect(audio.bus()!); src.start(now + .02, b[0], b[1]); const p = { who, src, an, gain, end: now + b[1] + .05 }; live.push(p); audio.duck(b[1]); return b[1];
}
const stop = (p: Play) => { try { const t = audio.ctx()!.currentTime; p.gain.gain.setTargetAtTime(0, t, .02); p.src.stop(t + .08); } catch { } p.end = 0; };
export const hush = () => { live.forEach(stop); live = []; };
/** ระดับการอ้าปาก 0–1 หรือ -1 ถ้าไม่ได้กำลังพูด */
export function mouth(who?: string) { const p = live.find(p => p.who === who), C = audio.ctx(); if (!p || !C || p.end < C.currentTime) return -1; p.an.getByteTimeDomainData(tmp); let s = 0; for (const x of tmp) s += (x - 128) ** 2; return Math.min(1, Math.sqrt(s / 256) / 30); }
