// พื้นผิวทั้งหมดวาดด้วยโค้ด (ผ้าซิ่น ผิวหน้า ผม ไม้ ดิน กระเบื้อง)
import * as T from 'three';
export const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export function rng(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function tex(c, o = {}) {
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 16; if (o.clamp) t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  if (!o.data) t.colorSpace = T.SRGBColorSpace; if (o.rep) t.repeat.set(...o.rep); return t;
}
export function normalFrom(c, s = 2, rep) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, [o, g] = cv(w, h), im = g.createImageData(w, h);
  const at = (x, y) => d[((y + h) % h * w + (x + w) % w) * 4];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) / 255 * s, dy = (at(x, y + 1) - at(x, y - 1)) / 255 * s, l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    im.data[i] = (dx / l * .5 + .5) * 255; im.data[i + 1] = (-dy / l * .5 + .5) * 255; im.data[i + 2] = (1 / l * .5 + .5) * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0); return tex(o, { data: 1, rep });
}
const noiseFill = (g, w, h, n, a, r, dark = '0,0,0', light = '255,255,255', sz = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${r() < .5 ? dark : light},${a * r()})`; g.fillRect(r() * w, r() * h, 1 + r() * sz, 1 + r() * sz); } };
export const grain = (c, n, a, seed = 1, sz = 2) => noiseFill(c.getContext('2d'), c.width, c.height, n, a, rng(seed), undefined, undefined, sz);

// ผ้าซิ่นทอลาย เชิงทอง และหน้านาง
export function sinTex({ base, line, gold, hem = .17, front = true }) {
  const W = 1024, Hh = 1024, [c, g] = cv(W, Hh), r = rng(5);
  g.fillStyle = base; g.fillRect(0, 0, W, Hh);
  const dia = (x, y, s, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * .7, y); g.lineTo(x, y + s); g.lineTo(x - s * .7, y); g.closePath(); g.stroke(); };
  for (let y = 0; y < 34; y++) for (let x = 0; x < 48; x++) { const X = x * W / 47 + (y & 1 ? 11 : 0), Y = y * 32; dia(X, Y, 20, line, 2); dia(X, Y, 10, line, 1.5); g.fillStyle = gold; g.globalAlpha = .3; g.fillRect(X - 1.5, Y - 1.5, 3, 3); g.globalAlpha = 1; }
  const band = (x0, y0, w, h) => {
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = 'rgba(40,10,8,.55)'; g.fillRect(x0, y0, w, h);
    g.strokeStyle = g.fillStyle = gold;
    for (const f of [0, .1, .9, 1]) { g.globalAlpha = .9; g.fillRect(x0, y0 + f * (h - 7), w, 6); }
    for (let x = 0; x < w / 32 + 1; x++) { dia(x0 + x * 32, y0 + h * .5, h * .33, gold, 3); dia(x0 + x * 32 + 16, y0 + h * .5, h * .2, gold, 3); g.beginPath(); g.arc(x0 + x * 32, y0 + h * .5, 4, 0, 7); g.fill(); }
    g.restore(); g.globalAlpha = 1;
  };
  band(0, Hh * (1 - hem), W, Hh * hem * .9);
  if (front) {
    const x = W * .5 - 56, w = 112; g.fillStyle = 'rgba(30,8,6,.45)'; g.fillRect(x, 0, w, Hh); g.fillStyle = gold; g.globalAlpha = .55;
    for (const q of [2, 12, w - 16, w - 6]) g.fillRect(x + q, 0, 3, Hh);
    for (let y = 0; y < 30; y++) { dia(W / 2, y * 36, 24, gold, 2); dia(W / 2, y * 36 + 18, 9, gold, 2); }
    g.globalAlpha = 1; band(x + 14, Hh * .72, w - 28, Hh * .25);
  }
  noiseFill(g, W, Hh, 60000, .16, r, '0,0,0', '255,220,180', 1.5);
  for (let y = 0; y < Hh; y += 3) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(0, y, W, 1); }
  return tex(c);
}
export function weave(base, o = {}) {
  const [c, g] = cv(512), r = rng(o.seed || 3); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  if (o.check) for (let i = 0; i < 8; i++) { g.fillStyle = o.check; g.globalAlpha = .5; g.fillRect(i * 64, 0, 30, 512); g.fillRect(0, i * 64, 512, 30); g.globalAlpha = .8; g.fillStyle = o.line || '#e8d9b0'; g.fillRect(i * 64 + 44, 0, 3, 512); g.fillRect(0, i * 64 + 44, 512, 3); g.globalAlpha = 1; }
  if (o.vine) { g.strokeStyle = o.vine; g.lineWidth = 2.5; for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, R = 9 + r() * 15; g.beginPath(); g.arc(x, y, R, r() * 6, 4 + r() * 3); g.stroke(); g.beginPath(); g.arc(x + R, y, R * .6, 2, 6); g.stroke(); } }
  for (let i = 0; i < 512; i += 4) { g.fillStyle = 'rgba(0,0,0,.09)'; g.fillRect(0, i, 512, 1.5); g.fillRect(i, 0, 1.5, 512); }
  noiseFill(g, 512, 512, 26000, .15, r); if (o.stain) for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, R = 20 + r() * 60, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, o.stain); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 512, 512); }
  return tex(c, { rep: o.rep || [3, 3] });
}
let hairC, hairA; export function hairTex() {
  if (hairC) return hairC; const W = 256, Hh = 1024, [c, g] = cv(W, Hh), r = rng(11); g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 260; i++) { const x = r() * W, v = 105 + r() * 150 | 0, w = r() * 20 - 10; g.strokeStyle = `rgba(${v},${v},${v},.5)`; g.lineWidth = 1.5 + r() * 5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + w, Hh * .3, x - w, Hh * .6, x + w * .5, Hh); g.stroke(); }
  return hairC = tex(c);
}
// รูปทรงปอยผม: ทึบเรียบตลอดเส้น ปลายแตกเป็นเส้นเรียว
export function hairAlpha() {
  if (hairA) return hairA; const W = 256, Hh = 1024, [c, g] = cv(W, Hh), r = rng(4); g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#fff';
  for (let i = 0; i < 6; i++) { const x = 38 + i * 36, e = Hh * (.84 + r() * .15) * (1 - Math.abs(x / W - .5) * .22), w = 34, q = x + (r() - .5) * 24; g.beginPath(); g.moveTo(x - w, 0); g.bezierCurveTo(x - w, e * .5, q - w * .8, e * .7, q, e); g.bezierCurveTo(q + w * .8, e * .7, x + w, e * .5, x + w, 0); g.fill(); }
  return hairA = tex(c, { clamp: 1, data: 1 });
}
// ใบหน้า: วาดลงแคนวาส ฉายตรงจากด้านหน้า
export const FW = .2, FH = .26;
export function drawFace(c, s, ex) {
  const g = c.getContext('2d'), W = 1024, H = 1024, X = x => (x / FW + .5) * W, Y = y => H - (y + .03) / FH * H, S = W / FW; g.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
  const E = { lid: 1, brow: 0, browY: 0, mouth: 0, smile: 0, lower: 0, iris: 1, tear: 0, ...ex };
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.fillStyle = s.skin; g.fillRect(0, 0, W, H);
  const blob = (x, y, rx, ry, col, a) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * S); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.globalAlpha = a; g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const r = rng(4), F = s.face || {}, ex0 = F.eyeX || .0305, ey = F.eyeY || .088, ew = F.eyeW || .0165, eh = (F.eyeH || .0088) * E.lid;
  for (let i = 0; i < 5000; i++) { g.globalAlpha = .035 * (F.rough || 1); g.fillStyle = r() < .5 ? '#300' : '#fff'; g.fillRect(r() * W, r() * H, 3, 3); }
  for (const m of [-1, 1]) {
    blob(m * .045, .058, .022, .016, F.blush || 'rgba(205,80,80,1)', F.blushA ?? .32);
    blob(m * ex0, ey, .03, .02, F.shadow || 'rgba(105,20,28,1)', F.shadowA ?? .62);
    blob(m * (ex0 + .006), ey - .004, .024, .015, F.shadow || 'rgba(105,20,28,1)', (F.shadowA ?? .62) * .7);
    blob(m * .0085, .078, .006, .03, 'rgba(90,40,40,1)', .16); blob(m * .009, .0565, .005, .0035, 'rgba(120,45,35,1)', F.wrinkle ? .7 : .4);
  }
  for (const m of [-1, 1]) { const A = F.contour ?? .5; blob(m * .074, .055, .022, .07, 'rgba(120,48,36,1)', .34 * A); blob(m * .05, .03, .024, .022, 'rgba(120,48,36,1)', .3 * A); blob(m * .0165, .083, .008, .02, 'rgba(120,50,40,1)', .34 * A); blob(m * .07, .14, .02, .04, 'rgba(120,48,36,1)', .25 * A); blob(m * .038, .064, .016, .009, 'rgba(255,236,220,1)', .34 * A); blob(m * ex0, ey + .0225, .02, .006, 'rgba(255,236,220,1)', .26 * A); }
  blob(0, .078, .0045, .026, 'rgba(255,240,228,1)', .42); blob(0, .0625, .006, .005, 'rgba(255,244,236,1)', .4); blob(0, .128, .03, .018, 'rgba(255,240,228,1)', .22); blob(0, .004, .012, .007, 'rgba(255,236,224,1)', .25); blob(0, .0545, .012, .0035, 'rgba(95,30,26,1)', .42); blob(0, .0445, .003, .006, 'rgba(130,55,45,1)', .22);
  blob(0, .05, .016, .006, 'rgba(90,30,30,1)', .35); blob(0, .016, .018, .005, 'rgba(90,30,30,1)', .3);
  if (F.wrinkle) { g.strokeStyle = 'rgba(50,25,20,1)'; g.lineCap = 'round'; for (const m of [-1, 1]) for (const [x1, y1, x2, y2, w, cx, cy] of [[.014, .06, .0265, .034, 4, .0235, .05], [.014, .074, .04, .066, 3, .028, .068], [.05, .09, .062, .1, 2, .056, .097], [.05, .085, .064, .084, 2, .057, .083], [.004, .14, .04, .135, 3, .02, .143], [.004, .152, .036, .148, 3, .02, .155], [.021, .034, .026, .018, 3, .027, .026], [.036, .072, .052, .068, 2, .045, .066], [.005, .105, .008, .118, 3, .004, .11]]) { for (const [q, al] of [[4.2, .06], [2.4, .09], [1, .15]]) { g.globalAlpha = al * F.wrinkle; g.lineWidth = w * q; g.beginPath(); g.moveTo(X(m * x1), Y(y1)); g.quadraticCurveTo(X(m * cx), Y(cy), X(m * x2), Y(y2)); g.stroke(); } } }
  for (const m of [-1, 1]) {
    const cx = m * ex0, tilt = (F.tilt ?? .0022), L = [cx - m * ew, ey - .002], R = [cx + m * ew * 1.06, ey + tilt];
    const lidPath = () => { g.beginPath(); g.moveTo(X(L[0]), Y(L[1])); g.bezierCurveTo(X(cx - m * ew * .5), Y(ey + eh * 1.25), X(cx + m * ew * .45), Y(ey + eh * 1.42), X(R[0]), Y(R[1])); g.bezierCurveTo(X(cx + m * ew * .5), Y(ey - eh * (.95 - E.lower)), X(cx - m * ew * .4), Y(ey - eh * (.95 - E.lower)), X(L[0]), Y(L[1])); g.closePath(); };
    g.globalAlpha = 1;
    if (E.lid > .15) {
      g.save(); lidPath(); g.clip(); g.fillStyle = F.sclera || '#cfc3c3'; g.fillRect(0, 0, W, H);
      const ir = (F.iris || .0078) * E.iris, ix = X(cx - m * .0006), iy = Y(ey + .0008);
      let q = g.createRadialGradient(ix, iy, 0, ix, iy, ir * S); const ic = s.eye || ['#2c2224', '#6a5355', '#140c0e'];
      q.addColorStop(0, ic[0]); q.addColorStop(.38, ic[0]); q.addColorStop(.5, ic[1]); q.addColorStop(.85, ic[1]); q.addColorStop(1, ic[2]);
      g.fillStyle = q; g.beginPath(); g.arc(ix, iy, ir * S, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(ix, iy, ir * S, 0, 7); g.clip(); for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + r() * .1, l = ir * S * (.72 + r() * .24); g.globalAlpha = .1 + r() * .22; g.strokeStyle = i % 3 ? '#ffe2b0' : '#0a0402'; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(ix + Math.cos(a) * ir * S * .46, iy + Math.sin(a) * ir * S * .46); g.lineTo(ix + Math.cos(a) * l, iy + Math.sin(a) * l); g.stroke(); } g.globalAlpha = .5; const q2 = g.createRadialGradient(ix, iy + ir * S * .55, 0, ix, iy + ir * S * .55, ir * S * .8); q2.addColorStop(0, ic[1]); q2.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q2; g.fillRect(ix - ir * S, iy - ir * S, ir * S * 2, ir * S * 2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .8; g.strokeStyle = ic[2]; g.lineWidth = ir * S * .13; g.beginPath(); g.arc(ix, iy, ir * S * .96, 0, 7); g.stroke(); g.restore();
      for (const sx of [-1, 1]) blob(cx + sx * ew * .95, ey, ew * .42, eh * 1.1, 'rgba(120,40,40,1)', .3); g.globalAlpha = 1;
      g.fillStyle = F.pupil || '#050304'; g.beginPath(); g.ellipse(ix, iy, ir * S * (F.slit || .46), ir * S * .48, 0, 0, 7); g.fill();
      q = g.createLinearGradient(0, Y(ey + eh), 0, Y(ey - eh * .6)); q.addColorStop(0, 'rgba(10,0,5,.85)'); q.addColorStop(.55, 'rgba(10,0,5,.1)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(ix - ir * S * .35, iy - ir * S * .32, ir * S * .27, 0, 7); g.fill(); g.globalAlpha = .5; g.beginPath(); g.arc(ix + ir * S * .4, iy + ir * S * .38, ir * S * .14, 0, 7); g.fill(); g.restore();
    }
    // ขอบตาและขนตา
    g.strokeStyle = F.lash || '#12060a'; g.lineCap = 'round'; g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { g.lineWidth = [9, 6, 4][i]; g.beginPath(); g.moveTo(X(L[0]), Y(L[1])); g.bezierCurveTo(X(cx - m * ew * .5), Y(ey + eh * 1.25 + i * .0003), X(cx + m * ew * .45), Y(ey + eh * 1.42 + i * .0006), X(R[0] + m * i * .0016), Y(R[1] + i * .0009)); g.stroke(); }
    g.lineWidth = 2.5; g.globalAlpha = .55; g.beginPath(); g.moveTo(X(R[0]), Y(R[1])); g.bezierCurveTo(X(cx + m * ew * .5), Y(ey - eh * (.95 - E.lower)), X(cx - m * ew * .4), Y(ey - eh * (.95 - E.lower)), X(L[0]), Y(L[1])); g.stroke();
    g.globalAlpha = .4; g.lineWidth = 3; g.beginPath(); g.moveTo(X(L[0] + m * .002), Y(L[1] + .0055)); g.quadraticCurveTo(X(cx), Y(ey + (F.eyeH || .0088) * 1.3 + .0045), X(R[0]), Y(R[1] + .004)); g.stroke();
    // คิ้ว
    const by = ey + .0115 + (F.eyeH || .0088) * 1.12 + E.browY, bt = F.browT || 1, bw = E.brow * .8 + (F.brow0 || 0), bi = by - bw * .009, bo = by + bw * .003; g.globalAlpha = F.browA ?? .9; g.fillStyle = F.browC || '#1a0e12';
    g.beginPath(); g.moveTo(X(m * .011), Y(bi - .0022)); g.quadraticCurveTo(X(m * .034), Y((bi + bo) / 2 + .0035 - .002 * (bt - 1)), X(m * .054), Y(bo - .003)); g.quadraticCurveTo(X(m * .036), Y((bi + bo) / 2 + .0085 + .0035 * (bt - 1)), X(m * .0115), Y(bi + .0032 * bt)); g.closePath(); g.shadowColor = g.fillStyle; g.shadowBlur = 5; g.globalAlpha *= .62; g.fill(); g.shadowBlur = 0; g.strokeStyle = g.fillStyle; if (F.browA !== 0) for (let i = 0; i < 34; i++) { const t = i / 33, x = .0115 + t * .0415, yb = bi + (bo - bi) * t - .0018 + Math.sin(t * 2.9) * .0035, l = (.0042 + .0018 * bt) * (1 - t * .45); g.globalAlpha = (F.browA ?? .9) * (.35 + r() * .4); g.lineWidth = 1.5 + r() * 1.4; g.beginPath(); g.moveTo(X(m * x), Y(yb)); g.quadraticCurveTo(X(m * (x + l * .3)), Y(yb + l * .7), X(m * (x + l * (.45 + t))), Y(yb + l * (.95 - t * .5))); g.stroke(); }
    if (E.tear) { const q = g.createLinearGradient(0, Y(ey - .006), 0, Y(.03)); q.addColorStop(0, 'rgba(235,245,255,.95)'); q.addColorStop(1, 'rgba(220,235,255,.25)'); g.globalAlpha = .9; g.strokeStyle = q; g.lineWidth = 5; g.beginPath(); g.moveTo(X(m * (ex0 - .002)), Y(ey - .008)); g.quadraticCurveTo(X(m * (ex0 + .005)), Y(.06), X(m * (ex0 - .001)), Y(.03)); g.stroke(); }
  }
  // ปาก
  const my = F.mouthY || .0315, mw = (F.mouthW || .0175) * (1 + E.smile * .28 - (E.mouth > .5 ? .12 : 0)), op = E.mouth * (F.open || .013), cu = E.smile * .006, lc = F.lip || '#a8323a';
  g.globalAlpha = 1; g.fillStyle = lc; g.shadowColor = lc; g.shadowBlur = 5;
  g.beginPath(); g.moveTo(X(-mw), Y(my + cu)); g.bezierCurveTo(X(-mw * .5), Y(my + .0055), X(-mw * .2), Y(my + .0068), X(0), Y(my + .0048)); g.bezierCurveTo(X(mw * .2), Y(my + .0068), X(mw * .5), Y(my + .0055), X(mw), Y(my + cu));
  g.bezierCurveTo(X(mw * .5), Y(my - .0095 - op), X(-mw * .5), Y(my - .0095 - op), X(-mw), Y(my + cu)); g.fill(); g.shadowBlur = 0;
  g.save(); g.clip(); blob(0, my + .0055, mw, .0042, 'rgba(70,10,16,1)', .4); for (const m of [-1, 1]) blob(m * mw * .95, my, mw * .4, .008, 'rgba(70,10,16,1)', .45); blob(0, my - .0055 - op, mw * .62, .0034, 'rgba(255,205,200,1)', .5); g.strokeStyle = '#4a0a10'; for (let i = -6; i < 7; i++) { g.globalAlpha = .1; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(i * mw * .13), Y(my - .001)); g.lineTo(X(i * mw * .15), Y(my - .008 - op)); g.stroke(); } g.globalAlpha = 1; g.restore();
  g.fillStyle = '#1c0408'; g.beginPath(); g.moveTo(X(-mw * .94), Y(my + cu)); g.quadraticCurveTo(X(0), Y(my + .0015 - cu * .6 + op * .12), X(mw * .94), Y(my + cu)); g.quadraticCurveTo(X(0), Y(my - .0012 - cu * 1.1 - op * 1.5), X(-mw * .94), Y(my + cu)); g.fill();
  if (op > .004 || F.teeth) { g.save(); g.clip(); g.fillStyle = F.toothC || '#e6ddd2'; const n = F.fang ? 9 : 8; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / n * 2, x = a * mw * .75, h = F.fang ? (i === 2 || i === 6 ? .009 : .0045) : .0032; g.beginPath(); g.moveTo(X(x - mw * .09), Y(my + .004)); g.lineTo(X(x + mw * .09), Y(my + .004)); g.lineTo(X(x + (F.fang ? 0 : mw * .08)), Y(my - h)); g.lineTo(X(x - (F.fang ? 0 : mw * .08)), Y(my - h)); g.fill(); } g.restore(); }
  if (F.blood) { g.fillStyle = 'rgba(110,4,10,.92)'; const q = rng(9); for (let i = 0; i < 9; i++) { const x = (q() - .5) * .04, l = .006 + q() * .028; g.beginPath(); g.ellipse(X(x), Y(my - .006 - l / 2), (.0012 + q() * .002) * S, l / 2 * S, 0, 0, 7); g.fill(); } blob(0, my - .006, .022, .012, 'rgba(110,4,10,1)', .7); }
  if (F.veins) { g.strokeStyle = F.veins; const q = rng(7); for (let i = 0; i < 16; i++) { let x = (q() < .5 ? -1 : 1) * (.03 + q() * .04), y = .02 + q() * .15; g.globalAlpha = .25; g.lineWidth = 2 + q() * 2; g.beginPath(); g.moveTo(X(x), Y(y)); for (let j = 0; j < 5; j++) { x += (q() - .5) * .016; y += (q() - .5) * .016; g.lineTo(X(x), Y(y)); } g.stroke(); } }
  g.globalAlpha = 1;
}
// ความนูน/ความมันของใบหน้า: คืน [normalMap, roughnessMap]
export function faceRelief(s, ex) {
  const N = 512, F = s.face || {}, E = { lid: 1, brow: 0, browY: 0, mouth: 0, smile: 0, lower: 0, ...ex }, X = x => (x / FW + .5) * N, Y = y => N - (y + .03) / FH * N, S = N / FW, ex0 = F.eyeX || .0305, ey = F.eyeY || .088, ew = F.eyeW || .0165, eh = (F.eyeH || .0088) * E.lid, my = F.mouthY || .0315, mw = (F.mouthW || .0175) * (1 + E.smile * .28), op = E.mouth * (F.open || .013), cu = E.smile * .006, old = F.wrinkle || 0;
  const mk = () => { const [c, g] = cv(N); g.fillStyle = '#808080'; g.fillRect(0, 0, N, N); g.lineCap = 'round'; return [c, g]; }, [ca, a] = mk(), [cb, b] = mk(), [cr, r] = cv(N);
  const blob = (g, x, y, rx, ry, v, al) => { g.save(); g.translate(X(x), Y(y)); g.scale(rx * S, ry * S); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${v},${v},${v},1)`); q.addColorStop(.5, `rgba(${v},${v},${v},.6)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); g.globalAlpha = al; g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  const line = (g, v, al, w, x1, y1, cx, cy, x2, y2) => { g.globalAlpha = al; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = w; g.beginPath(); g.moveTo(X(x1), Y(y1)); g.quadraticCurveTo(X(cx), Y(cy), X(x2), Y(y2)); g.stroke(); };
  const lips = g => { g.beginPath(); g.moveTo(X(-mw), Y(my + cu)); g.bezierCurveTo(X(-mw * .5), Y(my + .0055), X(-mw * .2), Y(my + .0068), X(0), Y(my + .0048)); g.bezierCurveTo(X(mw * .2), Y(my + .0068), X(mw * .5), Y(my + .0055), X(mw), Y(my + cu)); g.bezierCurveTo(X(mw * .5), Y(my - .0095 - op), X(-mw * .5), Y(my - .0095 - op), X(-mw), Y(my + cu)); };
  const eye = (g, m) => { const cx = m * ex0, tl = F.tilt ?? .0022; g.beginPath(); g.moveTo(X(cx - m * ew), Y(ey - .002)); g.bezierCurveTo(X(cx - m * ew * .5), Y(ey + eh * 1.25), X(cx + m * ew * .45), Y(ey + eh * 1.42), X(cx + m * ew * 1.06), Y(ey + tl)); g.bezierCurveTo(X(cx + m * ew * .5), Y(ey - eh * .95), X(cx - m * ew * .4), Y(ey - eh * .95), X(cx - m * ew), Y(ey - .002)); };
  r.fillStyle = 'rgb(0,150,0)'; r.fillRect(0, 0, N, N); blob(a, 0, .0625, .008, .007, 255, .35); blob(a, 0, .078, .005, .025, 255, .28); blob(a, 0, .012, .014, .006, 0, .3); line(a, 0, .5, 3, 0, .054, 0, .048, 0, .042);
  for (const m of [-1, 1]) {
    const cx = m * ex0; blob(a, cx, ey, ew * 1.5, eh * 2.1 + .004, 0, .36); blob(a, cx, ey, ew * 1.02, eh * 1.25 + .002, 255, .62); line(a, 255, .5, 7, cx - m * ew * .9, ey + eh * 1 + .004, cx, ey + eh * 1.5 + .006, cx + m * ew, ey + eh * .8 + .004); line(a, 255, .4, 6, cx - m * ew * .7, ey - eh * 1.05 - .002, cx, ey - eh * 1.3 - .003, cx + m * ew * .8, ey - eh * .9 - .002);
    line(b, 0, .75, 3, cx - m * ew, ey + .001, cx, ey + eh * 1.62 + .0035, cx + m * ew * 1.05, ey + .005); eye(b, m); b.globalAlpha = .8; b.lineWidth = 2.6; b.strokeStyle = '#000'; b.stroke(); if (old) for (let i = 0; i < 3; i++) line(b, 0, .35 * old, 2, cx - m * ew * .6, ey - eh - .004 - i * .0028, cx, ey - eh * 1.4 - .006 - i * .003, cx + m * ew * .9, ey - eh * .8 - .004 - i * .003);
    line(a, 0, .22 + .3 * old, 5, m * .0145, .061, m * .024, .05, m * (.0265 + E.smile * .003), .034); blob(a, m * .034, .061, .018, .014, 255, .3 + E.smile * .25); blob(a, m * .0095, .0585, .006, .0055, 255, .5); blob(b, m * .0062, .0552, .0032, .0022, 0, .9); line(a, 255, .3, 9, m * .012, ey + eh * 1.12 + .0125, m * .034, ey + eh * 1.12 + .018, m * .052, ey + eh * 1.12 + .009); blob(a, m * mw * 1.1, my + cu, .004, .004, 0, .5);
    if (old) for (const [x1, y1, x2, y2, w, px, py] of [[.03, .046, .034, .02, 4, .037, .033], [.052, .09, .064, .1, 2, .058, .097], [.052, .085, .066, .084, 2, .059, .083], [.002, .14, .04, .136, 3, .02, .143], [.002, .151, .037, .148, 3, .02, .155], [.002, .13, .03, .127, 2, .015, .131], [.005, .105, .008, .118, 3, .004, .11]]) { line(b, 0, .42 * old, w, m * x1, y1, m * px, py, m * x2, y2); line(b, 255, .2 * old, w, m * x1, y1 - .0025, m * px, py - .0025, m * x2, y2 - .0025); }
    r.fillStyle = 'rgb(0,26,0)'; if (E.lid > .15) { eye(r, m); r.fill(); }
  }
  lips(a); a.globalAlpha = .5; a.fillStyle = '#fff'; a.fill(); blob(a, 0, my - .0055 - op, mw * .8, .004, 255, .55); line(a, 0, .85, 3.4, -mw * .95, my + cu, 0, my - cu * .8, mw * .95, my + cu); for (let i = -7; i < 8; i++) line(b, 0, .16, 1.3, i * mw * .12, my, i * mw * .13, my - .004, i * mw * .135, my - .008 - op); r.fillStyle = 'rgb(0,74,0)'; lips(r); r.fill(); blob(r, 0, .062, .01, .01, 0, .3); blob(r, 0, .13, .03, .02, 0, .16);
  const q = rng(5); for (let i = 0; i < 2600; i++) { const v = q() < .5 ? 0 : 255; b.globalAlpha = .05 * (1 + (F.rough || 1) * .6); b.fillStyle = `rgb(${v},${v},${v})`; b.fillRect(q() * N, q() * N, 2, 2); }
  const get = (c, R) => { const d = c.getContext('2d').getImageData(0, 0, N, N).data; let p = new Float32Array(N * N), t = new Float32Array(N * N); for (let i = 0; i < p.length; i++) p[i] = d[i * 4] / 255; for (let n = 0; n < 3; n++) for (const st of [1, N]) { const ot = st === 1 ? N : 1, w = 2 * R + 1; for (let l = 0; l < N; l++) { let s = 0; const o = l * ot; for (let i = -R; i <= R; i++) s += p[o + Math.max(0, i) * st]; for (let i = 0; i < N; i++) { t[o + i * st] = s / w; s += p[o + Math.min(N - 1, i + R + 1) * st] - p[o + Math.max(0, i - R) * st]; } } [p, t] = [t, p]; } return p; };
  const A = get(ca, 4), B = get(cb, 1), [cn, n] = cv(N), im = n.createImageData(N, N), h = i => A[i] * 20 + B[i] * 3.6; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, dx = (h(i - (x ? 1 : 0)) - h(i + (x < N - 1 ? 1 : 0))) * .5, dy = (h(i + (y < N - 1 ? N : 0)) - h(i - (y ? N : 0))) * .5, l = Math.hypot(dx, dy, 1), k = i * 4; im.data[k] = (dx / l * .5 + .5) * 255; im.data[k + 1] = (dy / l * .5 + .5) * 255; im.data[k + 2] = (1 / l * .5 + .5) * 255; im.data[k + 3] = 255; } n.putImageData(im, 0, 0); return [tex(cn, { data: 1, clamp: 1 }), tex(cr, { data: 1, clamp: 1 })];
}
export const FACES = {
  normal: {}, angry: { brow: 1, mouth: 1.35, lid: .88, browY: -.002, lower: .1 }, smile: { brow: .75, smile: 1, mouth: .4, lid: .85, lower: .25 },
  sad: { brow: -.9, lid: .6, tear: 1, smile: -.5 }, shock: { brow: -.4, browY: .006, lid: 1.22, mouth: 1.1, iris: .72 }, hurt: { brow: .9, lid: .35, mouth: .6 }, shut: { lid: .05, brow: -.3 }
};
