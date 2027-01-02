// ท่าจากการจับการเคลื่อนไหวของคนจริง (CMU Graphics Lab Motion Capture Database) ย่อเป็นเฟรมสั้น ๆ แล้วผสมกันตามความเร็ว
import raw from './moc.json';
/** 16 ท่อน (ควอเทอร์เนียนในแกนตัวละคร หันหน้า +z) ต่อด้วย hop, ปลายเท้าซ้าย/ขวา, โยกตัว x/z */
export const SEG = ['P', 'S1', 'S2', 'S3', 'N', 'H', 'LU', 'LA', 'RU', 'RA', 'LT', 'LC', 'LF', 'RT', 'RC', 'RF'] as const;
export const DIM = SEG.length * 4 + 5;
type Clip = { n: number; d: number; L: number; v: Float32Array };
const clips: Record<string, Clip> = {};
for (const [k, c] of Object.entries(raw as Record<string, { n: number; d: number; L: number; b: string }>)) {
  const s = atob(c.b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  clips[k] = { n: c.n, d: c.d, L: c.L, v: Float32Array.from(new Int16Array(u.buffer), x => x / 16384) };
}
export const clip = (k: string) => clips[k];
/** อ่านคลิปที่เฟส p (0–1) บวกสะสมลง out ด้วยน้ำหนัก w (ต้องเริ่มจาก out = 0) */
export function sample(k: string, p: number, w: number, out: Float32Array) {
  const c = clips[k], x = ((p % 1) + 1) % 1 * c.n, i = Math.floor(x) % c.n, j = (i + 1) % c.n, f = x - Math.floor(x), v = c.v, a = i * DIM, b = j * DIM;
  for (let q = 0; q < SEG.length * 4; q += 4) {
    const s = v[a + q] * v[b + q] + v[a + q + 1] * v[b + q + 1] + v[a + q + 2] * v[b + q + 2] + v[a + q + 3] * v[b + q + 3] < 0 ? -f : f, g = 1 - f;
    const X = v[a + q] * g + v[b + q] * s, Y = v[a + q + 1] * g + v[b + q + 1] * s, Z = v[a + q + 2] * g + v[b + q + 2] * s, W = v[a + q + 3] * g + v[b + q + 3] * s;
    const m = out[q] * X + out[q + 1] * Y + out[q + 2] * Z + out[q + 3] * W < 0 ? -w : w; out[q] += X * m; out[q + 1] += Y * m; out[q + 2] += Z * m; out[q + 3] += W * m;
  }
  for (let q = SEG.length * 4; q < DIM; q++) out[q] += (v[a + q] * (1 - f) + v[b + q] * f) * w;
}
