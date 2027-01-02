// ปั้นโมเดลด้วย Signed Distance Field แล้วแปลงเป็นผิว (surface nets)
const H = Math.hypot;
export const cap = (bone, a, b, r1, r2 = r1, o = {}) => ({ t: 0, bone, a, b, r1, r2, k: .03, ...o });
export const ell = (bone, c, r, o = {}) => ({ t: 1, bone, c, r, k: .03, ...o });
export function prim(p, x, y, z) {
  if (p.t === 0) {
    const { a, b } = p, f = p.f || 1;
    const bx = b[0] - a[0], by = b[1] - a[1], bz = (b[2] - a[2]) / f;
    const px = x - a[0], py = y - a[1], pz = (z - a[2]) / f;
    let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return (H(px - bx * t, py - by * t, pz - bz * t) - (p.r1 + (p.r2 - p.r1) * t)) * Math.min(1, f);
  }
  let px = x - p.c[0], py = y - p.c[1], pz = z - p.c[2];
  if (p.rz) { const c = Math.cos(p.rz), s = Math.sin(p.rz), q = px * c + py * s; py = -px * s + py * c; px = q; }
  const r = p.r, k0 = H(px / r[0], py / r[1], pz / r[2]);
  if (k0 < 1e-5) return -Math.min(r[0], r[1], r[2]);
  const k1 = H(px / (r[0] * r[0]), py / (r[1] * r[1]), pz / (r[2] * r[2]));
  return k0 * (k0 - 1) / k1;
}
export function field(prims) {
  return (x, y, z) => {
    let d = 1e3;
    for (let i = 0; i < prims.length; i++) {
      const p = prims[i], e = prim(p, x, y, z), k = p.k;
      if (p.sub) { const h = Math.max(k - Math.abs(d + e), 0) / k; d = Math.max(d, -e) + h * h * k * .25; }
      else { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; }
    }
    return d;
  };
}
export function mesh(f, mn, mx, h) {
  const nx = Math.ceil((mx[0] - mn[0]) / h) + 1, ny = Math.ceil((mx[1] - mn[1]) / h) + 1, nz = Math.ceil((mx[2] - mn[2]) / h) + 1;
  const g = new Float32Array(nx * ny * nz), B = 4, lim = (B * h * .87 + h) * 1.7, sy = nx, sz = nx * ny;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const d = f(mn[0] + (i + 1.5) * h, mn[1] + (j + 1.5) * h, mn[2] + (k + 1.5) * h), far = Math.abs(d) > lim;
    for (let c = k; c < Math.min(k + B, nz); c++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++)
      g[a + b * sy + c * sz] = far ? d : f(mn[0] + a * h, mn[1] + b * h, mn[2] + c * h);
  }
  const id = new Int32Array(g.length).fill(-1), pos = [], idx = [];
  const off = []; for (let c = 0; c < 8; c++) off.push([c & 1, c >> 1 & 1, c >> 2 & 1]);
  const ed = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) ed.push([a, a | b]);
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * sy + k * sz; let m = 0;
    for (let c = 0; c < 8; c++) { const o = off[c]; v[c] = g[q + o[0] + o[1] * sy + o[2] * sz]; if (v[c] < 0) m |= 1 << c; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of ed) if ((m >> a & 1) !== (m >> b & 1)) {
      const t = v[a] / (v[a] - v[b]), A = off[a], C = off[b];
      x += A[0] + (C[0] - A[0]) * t; y += A[1] + (C[1] - A[1]) * t; z += A[2] + (C[2] - A[2]) * t; n++;
    }
    id[q] = pos.length / 3;
    pos.push(mn[0] + (i + x / n) * h, mn[1] + (j + y / n) * h, mn[2] + (k + z / n) * h);
  }
  const quad = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = i + j * sy + k * sz, s = g[q] < 0;
    if (s !== g[q + 1] < 0) quad(id[q - sy - sz], id[q - sz], id[q], id[q - sy], s);
    if (s !== g[q + sy] < 0) quad(id[q - sz - 1], id[q - 1], id[q], id[q - sz], s);
    if (s !== g[q + sz] < 0) quad(id[q - 1 - sy], id[q - sy], id[q], id[q - 1], s);
  }
  return { pos, idx };
}
export function shade(f, pos, e = .002, ao = .05) {
  const n = new Float32Array(pos.length), a = new Float32Array(pos.length / 3);
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e);
    const l = H(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
    n[i] = gx; n[i + 1] = gy; n[i + 2] = gz;
    let o = 0; for (const s of [.25, .6, 1]) { const q = ao * s; o += Math.max(0, q - f(x + gx * q, y + gy * q, z + gz * q)) / q; }
    a[i / 3] = Math.max(.35, 1 - o * .3);
  }
  return { n, a };
}
