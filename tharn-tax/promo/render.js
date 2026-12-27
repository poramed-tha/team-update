// node render.js gl | node render.js <เฟรมเริ่ม> <เฟรมจบ> [ช่วงห่าง]   (เปิดเซิร์ฟเวอร์ที่โฟลเดอร์ tharn-tax พอร์ต 8123 ก่อน)
const { chromium } = require('playwright'), fs = require('fs'), OUT = process.env.OUT || '/tmp/promo';
const clock = noGL => {
  const st = setTimeout.bind(window); window.__st = st; let v = 0, id = 1; const Q = new Map(), D0 = Date, base = +new D0('2026-12-28T10:00:00+07:00');
  performance.now = () => v; window.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(base + v); } static now() { return base + v; } };
  let raf = []; window.requestAnimationFrame = f => (raf.push(f), id++); window.setTimeout = (f, ms = 0, ...a) => (Q.set(id, { t: v + ms, f: () => f(...a) }), id++); window.clearTimeout = i => Q.delete(i);
  window.__tick = ms => { v += ms; for (const [k, q] of [...Q]) if (q.t <= v) { Q.delete(k); q.f(); } const r = raf; raf = []; r.forEach(f => f(v)); };
  let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647;
  if (noGL) { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a); }; }
  try { localStorage.setItem('tharntax-sky', 'false'); } catch {}
};
(async () => {
  const b = await chromium.launch(), gl = process.argv[2] === 'gl', c = await b.newContext({ viewport: gl ? { width: 1020, height: 1030 } : { width: 1080, height: 1920 }, timezoneId: 'Asia/Bangkok', locale: 'th-TH' }), p = await c.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); await p.addInitScript(clock, !gl); fs.mkdirSync(OUT, { recursive: true });
  if (gl) {
    fs.mkdirSync(__dirname + '/gl', { recursive: true }); await p.goto('http://localhost:8123/index.html#overview'); const N = +process.argv[3] || 0, M = +process.argv[4] || 164;
    const step = () => p.evaluate(async () => { __tick(1000 / 30); window.ag ??= new WeakMap(); for (const a of document.getAnimations()) { const n = (ag.get(a) ?? -33.3) + 33.3; ag.set(a, n); a.pause(); if (n >= a.effect.getComputedTiming().endTime) a.finish(); else a.currentTime = n; } await new Promise(r => __st(r, 0)); });
    await p.waitForTimeout(500); for (let i = 0; i < 25; i++) await step(); await p.evaluate(() => document.fonts.ready);
    for (let i = 0; i <= M; i++) { if (i === 36) await p.evaluate(() => location.hash = 'vat'); if (i === 78) await p.evaluate(() => location.hash = 'compare'); if (i === 116) await p.evaluate(() => { document.querySelector('#sky').click(); location.hash = 'overview'; }); if (i < 2) await p.waitForTimeout(50); await step(); await p.screenshot({ path: `${__dirname}/gl/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 93 }); }
  } else {
    const [, , A, Z, E = 1] = process.argv.map(Number); await p.goto('http://localhost:8123/promo/promo.html'); await p.evaluate(() => document.fonts.ready);
    const s0 = Math.round(await p.evaluate(t => prep(t), A / 30) * 30);
    for (let i = s0; i <= Z; i++) { await p.evaluate(t => at(t), i / 30); if (i >= A && (i - A) % E === 0) await p.screenshot({ path: `${OUT}/${String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95 }); }
  }
  await b.close();
})();
