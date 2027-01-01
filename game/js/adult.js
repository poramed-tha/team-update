// ตัวละครคลาสสิก: แปลงโมเดลปั้นละเอียดเป็นสัดส่วนผู้ใหญ่ตอนโหลด (ยืดขา ลำตัว แขน ย่อหัว) ลายผ้าและความนูนคงเดิมครบ
const ADULT = (() => {
  // เส้นโค้งไล่เรียบผ่านจุด (monotone cubic)
  const curve = K => { const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d[i] = (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
    return x => { if (x <= K[0][0]) return [K[0][1] + (x - K[0][0]) * m[0], m[0]]; if (x >= K[n - 1][0]) return [K[n - 1][1] + (x - K[n - 1][0]) * m[n - 1], m[n - 1]]; let i = 0; while (x > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (x - K[i][0]) / h, a = t * t, b = a * t; return [(2 * b - 3 * a + 1) * K[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * K[i + 1][1] + (b - a) * h * m[i + 1], ((6 * a - 6 * t) * K[i][1] + (6 * t - 6 * a) * K[i + 1][1]) / h + (3 * a - 4 * t + 1) * m[i] + (3 * a - 2 * t) * m[i + 1]]; }; };
  const FEM = { sida: 1, wan: 1, kaew: 1, suea: .6 }, SOFT = { chang: .25, chuchok: .2, ruesi: .55, sud: .45, suriya: .5, aphai: .75 };
  // เนินนูนร่วม: กล้ามอก ท้อง ไหปลาร้า สะบัก และโครงหน้า (คืนค่า [สูง, d/dx, d/dy])
  const field = B => (x, y) => { let h = 0, a = 0, b = 0; const s = x < 0 ? -1 : 1, X = Math.abs(x); for (const [cx, cy, rx, ry, k, rot, q] of B) { let u = X - cx, v = y - cy; const c = Math.cos(rot || 0), n = Math.sin(rot || 0), U = (u * c + v * n) / rx, W = (v * c - u * n) / ry; let e = U * U + W * W; if (e > 9) continue; let g, dg; if (q) { const f = Math.exp(-e * e * .8); g = f; dg = -1.6 * e * f; } else { g = Math.exp(-e); dg = -g; } h += k * g; const eu = 2 * U / rx, ew = 2 * W / ry; a += k * dg * (eu * c - ew * n) * s; b += k * dg * (eu * n + ew * c); } return [h, a, b]; };
  const TORSO = field([[.064, .893, .060, .036, .0150, -.10, 1], [.027, .834, .021, .0155, .0062, 0, 1], [.027, .793, .022, .0165, .0066, 0, 1], [.026, .750, .021, .0175, .0060, 0, 1], [.022, .697, .022, .028, .0045, 0, 1], [.102, .800, .016, .050, .0050, .25], [.078, .990, .060, .0085, .0060, .16], [0, .716, .008, .008, -.0050]]);
  const BACK = field([[.070, .905, .046, .048, .0090, .2, 1], [0, .80, .011, .15, -.0070], [.034, .770, .022, .070, .0050, 0, 1], [.088, .84, .030, .055, .0050, -.2]]);
  const FACE = field([[.040, .046, .034, .0115, .0075, .22], [0, .040, .016, .012, .0030], [0, -.012, .0125, .040, .0110], [.070, -.046, .026, .018, .0085, .35], [.058, -.096, .022, .030, -.0075, -.2], [0, -.172, .024, .018, .0085], [.076, -.128, .022, .022, .0055], [0, -.140, .022, .008, -.0045], [.014, -.030, .008, .040, -.0028]]);
  // ผิวหน้า: คำนวณทิศผิวใหม่จากรูปทรงจริงแล้วเกลี่ย ผิวจึงเนียนไม่เป็นริ้ว
  function smooth(V, N, I, S) {
    const r = .0105, C = new Map(), key = (x, y, z) => ((x + 512) * 1024 + y + 512) * 1024 + z + 512, T0 = []; const fl = Math.floor;
    for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (!S[a] || !S[b] || !S[c]) continue; const A = a * 3, B = b * 3, D = c * 3, ux = V[B] - V[A], uy = V[B + 1] - V[A + 1], uz = V[B + 2] - V[A + 2], vx = V[D] - V[A], vy = V[D + 1] - V[A + 1], vz = V[D + 2] - V[A + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; if (x * N[A] + y * N[A + 1] + z * N[A + 2] < 0) { x = -x; y = -y; z = -z; } const Lm = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)), K = Math.min(5, Math.max(1, Math.ceil(Lm / (r * .6)))), n2 = K * K; x /= n2; y /= n2; z /= n2; // สามเหลี่ยมใหญ่กระจายเป็นจุดย่อย
      for (let g = 0; g < K; g++) for (let h = 0; h < K - g; h++) for (let e = 0; e < (h < K - g - 1 ? 2 : 1); e++) { const p = (g + (e ? 2 : 1) / 3) / K, q = (h + (e ? 2 : 1) / 3) / K, cx = V[A] + ux * p + vx * q, cy = V[A + 1] + uy * p + vy * q, cz = V[A + 2] + uz * p + vz * q, k = key(fl(cx / r), fl(cy / r), fl(cz / r)); let L = C.get(k); if (!L) C.set(k, L = []); L.push(cx, cy, cz, x, y, z); } }
    const sg = 2 / (r * r) * 1.3, out = []; for (let i = 0; i < S.length; i++) if (S[i]) { const X = V[i * 3], Y = V[i * 3 + 1], Z = V[i * 3 + 2], ix = fl(X / r), iy = fl(Y / r), iz = fl(Z / r), n0 = N[i * 3], n1 = N[i * 3 + 1], n2 = N[i * 3 + 2]; let x = 0, y = 0, z = 0;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const L = C.get(key(ix + a, iy + b, iz + c)); if (L) for (let q = 0; q < L.length; q += 6) { const d = (L[q] - X) ** 2 + (L[q + 1] - Y) ** 2 + (L[q + 2] - Z) ** 2; if (d > r * r) continue; const dt = L[q + 3] * n0 + L[q + 4] * n1 + L[q + 5] * n2; if (dt <= 0) continue; const l = Math.hypot(L[q + 3], L[q + 4], L[q + 5]) * 127; if (dt < .45 * l) continue; const w = Math.exp(-d * sg); x += L[q + 3] * w; y += L[q + 4] * w; z += L[q + 5] * w; } }
      const l = Math.hypot(x, y, z); if (l > 1e-12) out.push(i * 3, x / l * 127, y / l * 127, z / l * 127); }
    for (let q = 0; q < out.length; q += 4) for (let c = 0; c < 3; c++) N[out[q] + c] = Math.round(out[q + 1 + c]);
  }
  const BASE = { leg: 1, body: 1, w: 1, head: .68, face: {}, arm: 1, thick: 1 };
  const CFG = {
    sida: { w: .90, leg: .97, body: .95, head: .66, arm: .94, thick: .84 }, wan: { w: .90, leg: .98, body: .95, head: .66, arm: .94, thick: .84 }, kaew: { w: .92, leg: .97, body: .96, head: .68, arm: .95, thick: .88 }, suea: { w: 1.02, head: .70 },
    sud: { leg: .80, body: .84, w: .92, head: .76, arm: .86, thick: .94 }, chuchok: { leg: .90, body: 1.02, w: 1, head: .68 }, chang: { leg: 1, body: 1.04, w: 1.02, head: .62 }, ruesi: { leg: .94, body: .97 }, thot: { leg: 1.05, body: 1.04, w: 1.08, head: .70, thick: 1.08 }, hanu: { leg: .92, head: .74 }, ngo: { leg: .95, head: .70 }, suriya: { leg: .93, head: .69 }, khao: { leg: .95, w: 1.03, head: .70 },
  };
  // หน้าผู้ใหญ่: กะโหลกแคบลง ตาขึ้นมากลางหน้า ช่วงล่างยาวขึ้น
  const face = (id, S) => { S = S || { j: 1, c: 1, e: 1, f: 1, lo: 1, up: 1, n: 1, es: 1, sl: 0, ch: 0 }; return { ...S, j: S.j * (.84 + .05 * c01((.9 - S.j) / .15)), c: S.c * .82, e: S.e * .82, f: S.f * .80, lo: Math.min(1.33, Math.max(1.16, S.lo * 1.24)), up: S.up * .74, es: S.es * (FEM[id] ? .70 : .58), er: 1.5e-5, ear: .64, n: S.n + (FEM[id] ? .14 : .38) }; };
  function warp(id, d, V, N, SI, SW, F, I) {
    const c = { ...BASE, ...CFG[id] }, J = d.j, v3 = a => [a[0], a[1], a[2]], R = {}; for (const k in J) R[k] = v3(J[k]);
    const yh = R.hips[1], ys = R.aN[1], yn = R.nk[1], L = c.leg, B = c.body, yHip = .955 * L, yk = R.kN[1], yf = R.fN[1], yl = R.lN[1];
    const fy = curve([[0, 0], [yf, .102], [yk, .505 * L], [yl, yHip - .075 * B], [yh, yHip], [R.sp[1], yHip + .135 * B], [R.ch[1], yHip + .315 * B], [ys, yHip + .435 * B], [yn, yHip + .515 * B], [yn + .5, yHip + .515 * B + .42]]);
    const w = c.w, gx = curve([[0, .98], [yf, .92], [yk, .84 * w], [yl, .93 * w], [yh, .93 * w], [R.sp[1], .90 * w], [R.ch[1], 1.03 * w], [ys, 1.07 * w], [yn, .90 * w], [yn + .1, .84 * w]]), gz = curve([[0, 1.06], [yf, .96], [yk, .84 * w], [yl, .88 * w], [yh, .90 * w], [R.sp[1], .88 * w], [R.ch[1], .96 * w], [ys, .96 * w], [yn, .84 * w], [yn + .1, .82 * w]]);
    const body = p => { const [y] = fy(p[1]), a = gx(p[1])[0], b = gz(p[1])[0]; return [p[0] * a, y, p[2] * b]; };
    const hb = R.hd, hs = c.head, h1 = [0, fy(yn)[0] + .088, body(hb)[2] + .012], head = p => [h1[0] + (p[0] - hb[0]) * hs, h1[1] + (p[1] - hb[1]) * hs, h1[2] + (p[2] - hb[2]) * hs];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), un = a => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
    const mu = FEM[id] ? 0 : SOFT[id] || 1, fm = FEM[id] ? .38 : SOFT[id] ? .8 : 1, gz2 = (a, c, q) => Math.exp(-(((a - c) / q) ** 2)), ye = d.rig ? d.rig.b[1][1] : 9, exE = d.rig ? Math.abs(d.rig.b[1][0]) : .03;
    // กล้ามแขน: หัวไหล่ ต้นแขน ปลายแขน (รัศมีตามแนวแขน)
    const bul = (k, a, l) => { const t = a / l, B = k === 'a' ? [[.16, .22, .10], [.62, .20, .11], [.37, .09, -.05], [.95, .12, -.06]] : k === 'e' ? [[.22, .22, .13], [.85, .2, -.05]] : []; let f = 1, g = 0; for (const [c, q, v] of B) { const e = gz2(t, c, q) * v * (.35 + .65 * mu); f += e; g += e * -2 * (t - c) / (q * q); } return [f, g / l]; };
    const arms = {}; for (const s of 'NF') { const A = R['a' + s], E = R['e' + s], H = R['h' + s], u = un(sub(E, A)), v = un(sub(H, E)), A1 = body(A), E1 = A1.map((q, i) => q + u[i] * .300 * c.arm * B ** .5), H1 = E1.map((q, i) => q + v[i] * .262 * c.arm * B ** .5), t = c.thick;
      const mk = (O, O1, u, sa, r, k, l) => ({ O, O1, u, sa, r, k, l }); arms['a' + s] = mk(A, A1, u, len(sub(E1, A1)) / len(sub(E, A)), .94 * t, 'a', len(sub(E, A))); arms['e' + s] = mk(E, E1, v, len(sub(H1, E1)) / len(sub(H, E)), .90 * t, 'e', len(sub(H, E))); arms['h' + s] = mk(H, H1, v, .9 * t, .9 * t); }
    const seg = (m, p) => { const q = sub(p, m.O), a = dot(q, m.u), r = m.r * (m.k ? bul(m.k, a, m.l)[0] : 1), k = a * (m.sa - r); return [m.O1[0] + q[0] * r + m.u[0] * k, m.O1[1] + q[1] * r + m.u[1] * k, m.O1[2] + q[2] * r + m.u[2] * k]; };
    const nb = JN.length, CH = []; for (const [par, pts] of d.c) for (let i = 0; i < pts.length - 1; i++) CH.push(par === 4 ? 1 : 0); // โซ่ผ้า/ผม: ตามกระดูกแม่
    const kind = j => j === 4 ? 1 : j < nb ? (JN[j][0] === 'a' || JN[j][0] === 'e' || JN[j][0] === 'h' && JN[j] !== 'hips' && JN[j] !== 'hd' ? arms[JN[j]] : 0) : j - nb < CH.length ? CH[j - nb] : 1, KD = []; for (let j = 0; j < 64; j++) KD[j] = kind(j);
    const o = [0, 0, 0], m = [0, 0, 0], FS = new Uint8Array(V.length / 3); if (d.rig) for (let i = 0; i < FS.length; i++) { const y = V[i * 3 + 1] - ye; if (V[i * 3 + 2] < .0 || y < -.26 || y > .10 || Math.abs(V[i * 3]) > .13) continue; let w = 0; for (let k = 0; k < 4; k++) { const j = SI[i * 4 + k]; if (j === 4 || j === nb + CH.length) w += SW[i * 4 + k]; } if (w > 200) FS[i] = 1; }
    for (let i = 0, n = V.length / 3; i < n; i++) {
      const i3 = i * 3, p = [V[i3], V[i3 + 1], V[i3 + 2]], n0 = [N[i3], N[i3 + 1], N[i3 + 2]]; let wb = 0, wh = 0, t = 0; o[0] = o[1] = o[2] = m[0] = m[1] = m[2] = 0;
      for (let k = 0; k < 4; k++) { const W = SW[i * 4 + k]; if (!W) continue; t += W; const K = KD[SI[i * 4 + k]]; if (K === 1) wh += W; else if (!K) wb += W; else { const q = seg(K, p), a = dot(n0, K.u); let z = a * (1 / K.sa - 1 / K.r); if (K.k) { const Q = sub(p, K.O), A = dot(Q, K.u), ra = Math.sqrt(Math.max(0, dot(Q, Q) - A * A)); z -= bul(K.k, A, K.l)[1] * ra / K.sa * Math.max(0, 1 - Math.abs(a) / 127) * 127; } for (let c = 0; c < 3; c++) { o[c] += q[c] * W; m[c] += (n0[c] / K.r + K.u[c] * z) * W; } } }
      if (wb) { const q = body(p), a = gx(p[1])[0], b = gz(p[1])[0], e = Math.max(.3, fy(p[1])[1]); for (let c = 0; c < 3; c++) o[c] += q[c] * wb; let nx = n0[0] / a, ny = n0[1] / e, nz = n0[2] / b;
        if (mu && p[1] > .6 && p[1] < 1.03) { const f = p[2] > 0 ? 1 : -1, H = (f > 0 ? TORSO : BACK)(p[0], p[1]), ff = c01(Math.abs(p[2]) / .05) * mu, g = Math.max(0, nz * f); o[2] += H[0] * ff * f * wb; nx -= H[1] * ff * g / a; ny -= H[2] * ff * g / e; }
        if (p[1] < .33 && p[2] < .01) { const C = gz2(p[1], .245, .055) * (.4 + .6 * (mu || .3)); o[2] -= .016 * C * c01((.01 - p[2]) / .04) * wb; }
        m[0] += nx * wb; m[1] += ny * wb; m[2] += nz * wb; }
      if (wh) { const q = head(p); let fx = 0, fy2 = 0; if (p[2] > .02 && Math.abs(p[1] - ye) < .24) { const H = FACE(p[0], p[1] - ye), X = Math.abs(p[0]) - exE, Y = p[1] - ye, r2 = X * X + Y * Y, k = fm * c01((p[2] - .02) / .05) * (1 - Math.exp(-r2 * r2 / 1.0e-6)); q[2] += H[0] * k * hs; fx = H[1] * k * Math.max(0, n0[2]); fy2 = H[2] * k * Math.max(0, n0[2]); } n0[0] -= fx; n0[1] -= fy2; for (let c = 0; c < 3; c++) { o[c] += q[c] * wh; m[c] += n0[c] / hs * wh; } }
      if (!t) continue; const l = 127 / (len(m) || 1); for (let c = 0; c < 3; c++) { V[i3 + c] = o[c] / t; N[i3 + c] = Math.round(m[c] * l); }
    }
    if (I) smooth(V, N, I, FS);
    for (const k in J) { const a = arms[k]; J[k] = a ? a.O1 : k === 'hd' ? h1 : body(R[k]); }
    for (const q of d.c) q[1] = q[1].map(q[0] === 4 ? head : body);
    if (d.rig) for (const b of d.rig.b) { const q = head(b); b[0] = q[0]; b[1] = q[1]; b[2] = q[2]; }
    if (d.belly) { const C = d.belly, y = C.c[1]; C.r = [C.r[0] * gx(y)[0], C.r[1] * fy(y)[1], C.r[2] * gz(y)[0]]; C.c = body(C.c); }
    { const q = FEM[id] ? (id === 'suea' ? .2 : .10) : ({ sud: .08, chuchok: .2, hanu: .12, thot: .18, suriya: .14, suriyax: .2, ngo: .16 })[id] || .27; d.sq = d.sq ? d.sq.map(v => Math.max(v, q)) : [q, q]; } if (d.cg) d.cg = body(d.cg);
    let top = 0; for (let i = 1; i < V.length; i += 3) if (V[i] > top) top = V[i]; d.h = top; d.hy = fy(yn)[0] + .03;
    // มือ: ย้ายข้อมือตามปลายแขน
    return F && { ...F, s: F.s * .86 * c.thick, ...Object.fromEntries(['N', 'F'].map(s => { const z = F[s], q = seg(arms['e' + s], z); return [s, [...q, z[3] * .9 * c.thick, z[4] * .9 * c.thick, ...z.slice(5)]]; })), X: F.X && F.X.map(z => [...body(z), ...z.slice(3)]) };
  }
  return { face, warp, CFG };
})();
