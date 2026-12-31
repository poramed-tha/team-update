{
// ---------- ปุ่มสนับสนุนค่าขนมเด็กอ้วน ----------
// ข้อมูลรับเงินอยู่ในไฟล์ pay.js (ไม่เก็บใน git เพราะคลังโค้ดเป็นสาธารณะ) ไม่มีไฟล์นี้คิวอาร์จะไม่ขึ้น
// globalThis.PAY = { pp: 'เบอร์มือถือ 10 หลัก / เลขผู้เสียภาษี 13 หลัก / วอลเล็ต 15 หลัก', name: 'ชื่อบัญชี' };
const TIP = { pp: '', name: '', amt: [20, 50, 100], ...globalThis.PAY };
const { $, sfx } = UX, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const KID = { ...LOOK.hero_m, hair: 'messy', hc: '#2b1a17', fs: 'chubby', es: 'round', bs: 'belly', bw: 1.32, bh: .9, top: 'tee', tc: '#ff9a3d', ac: '#ffffff', bt: 'shorts', bc: '#1d3a8a', glasses: 0, cap: 0, band: 0, phones: 0 };
// QR พร้อมเพย์ตามรูปแบบ EMVCo: แท็ก + ความยาว + ค่า แล้วปิดด้วย CRC-16
const tv = (t, v) => t + String(v.length).padStart(2, '0') + v;
function ppCode(id, amt) {
  const d = id.replace(/\D/g, ''), a = d.length === 10 && d[0] === '0' ? tv('01', '0066' + d.slice(1)) : d.length === 13 ? tv('02', d) : d.length === 15 ? tv('03', d) : ''; if (!a) return '';
  const s = tv('00', '01') + tv('01', amt ? '12' : '11') + tv('29', tv('00', 'A000000677010111') + a) + tv('53', '764') + (amt ? tv('54', amt.toFixed(2)) : '') + tv('58', 'TH') + '6304';
  let c = 0xffff; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return s + c.toString(16).toUpperCase().padStart(4, '0');
}
const BAG = [['#e5383b', '#ffcf33'], ['#2a9d8f', '#fff1dd'], ['#ff9a3d', '#e5383b'], ['#3f79d9', '#ffcf33'], ['#8a5fa8', '#ffd9e6'], ['#f28ab2', '#ffffff']];
function snack(g, x, y, i = 0, z = 1, r = .1) { const [a, b] = BAG[i % 6]; g.save(); g.translate(x, y); g.rotate(r); g.scale(z, z); g.lineWidth = 4; g.strokeStyle = '#3a2323'; g.lineJoin = 'round'; g.fillStyle = a; g.beginPath(); g.moveTo(-19, -27); for (let k = 1; k <= 6; k++) g.lineTo(-19 + k * 38 / 6, k % 2 ? -22 : -27); g.quadraticCurveTo(26, 0, 21, 27); g.lineTo(-21, 27); g.quadraticCurveTo(-26, 0, -19, -27); g.closePath(); g.fill(); g.stroke(); g.fillStyle = b; g.beginPath(); g.ellipse(0, 3, 12, 10, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-17, -16, 5, 14); g.restore(); }
function pic() { const c = document.createElement('canvas'); c.width = 190; c.height = 180; const g = c.getContext('2d'); g.translate(95, 268); g.scale(.98, .9); drawChar(g, KID, { ex: 'happy', m: .5 }); return c.toDataURL(); }
// เวทีเด็กอ้วน: ถุงขนมเด้งเพิ่มตามยอด ยิ่งมากยิ่งดีใจ ปากขยับตามเสียงจริง
const BAGS = { 0: 2, 20: 1, 50: 3, 100: 6 }, SPOT = [[-88, 0, -.12], [88, 0, .12], [-122, 6, -.22], [122, 6, .2], [-101, -46, .1], [101, -46, -.1]], ST = { b: [], t0: 0, still: matchMedia('(prefers-reduced-motion:reduce)').matches };
const say = () => SAY[amt].replace(/ ๆ/g, '\u00a0ๆ');
function react(first) { const n = BAGS[amt] ?? 1, t = performance.now(); ST.t0 = t; ST.b = Array.from({ length: n }, (_, i) => !first && ST.b[i] || t + i * 110); if (!first) amt >= 100 ? sfx.up() : sfx.tap(); speak('kid', SAY[amt], amt >= 100 ? 'love' : 'happy', SAY[amt]); }
function stage() {
  const c = $('modal').querySelector('.tph canvas'); if (!c) return; const now = performance.now(), t = (now - ST.t0) / 1000, g = c.getContext('2d'), n = BAGS[amt] ?? 1, big = n >= 6, joy = ST.still ? 0 : big ? 1 : n >= 3 ? .6 : .25, hop = Math.abs(Math.sin(t * (big ? 7 : 5))) * 20 * joy * (t < 3.2 ? 1 : .35), bl = now / 1000 % 3.1 < .12 && t > 1;
  g.clearRect(0, 0, 340, 300); g.save(); g.translate(170, 288);
  const bag = i => { const k = ST.still ? 1 : Math.min(1, Math.max(0, (now - ST.b[i]) / 320)); if (!k) return; const [x, y, r] = SPOT[i], z = k < 1 ? 1.25 * Math.sin(k * 2.2) : 1; snack(g, x, y - 28 - (1 - k) * 90, i, Math.max(.05, z), r + (ST.still ? 0 : Math.sin(t * 5 + i) * .05)); };
  for (let i = 4; i < ST.b.length; i++) bag(i); for (let i = 0; i < Math.min(4, ST.b.length); i++) bag(i);
  g.fillStyle = 'rgba(20,40,95,.14)'; g.beginPath(); g.ellipse(0, -2, 62 - hop * .8, 8, 0, 0, 7); g.fill();
  g.save(); g.translate(0, -hop); g.scale(1.02 + hop * .001, .9); drawChar(g, KID, { ex: big ? 'love' : 'happy', p: n >= 3 ? 'cheer' : 'wave', k: ST.still ? 1 : Math.sin(t * 9) > 0 ? 1 : 0, m: VO.who === 'kid' ? lipNow() : 0, blink: bl, fx: t }); g.restore();
  if (big && !ST.still) for (let i = 0; i < 10; i++) { const q = (t * .55 + i * .1) % 1, a = i * 2.4; g.globalAlpha = 1 - q; g.fillStyle = BAG[i % 6][0]; g.save(); g.translate(Math.cos(a) * (50 + q * 110), -150 - Math.sin(q * 3.1) * 120 + q * 90); g.rotate(t * 3 + i); g.fillRect(-5, -5, 10, 10); g.restore(); }
  g.restore(); g.globalAlpha = 1; requestAnimationFrame(stage);
}
let amt = TIP.amt[0];
// คำอ้อนตามยอดที่เลือก (0 = ใส่เอง)
const SAY = { 0: 'กี่บาทก็ดีใจ พุงน้อย ๆ นี้ไม่เลือกขนมเลย', 20: 'ขอขนมถุงเดียวน้า เดี๋ยวมีแรงทำเกมต่อเลย', 50: 'โห ได้ขนมกับชานมด้วย! คืนนี้นั่งทำด่านใหม่ยาว ๆ', 100: 'ใจดีที่สุดเลย! อิ่มพุงกางแล้วจะรีบทำเกมให้สนุกกว่าเดิม' };
function body() {
  // วอลเล็ต 15 หลักใช้คิวอาร์แบบไม่ใส่ยอดเหมือนต้นฉบับของธนาคารเท่านั้น เพราะบางแอปหาบัญชีไม่เจอเมื่อเติมยอดเอง
  const wal = TIP.pp.replace(/\D/g, '').length === 15, code = TIP.pp && ppCode(TIP.pp, wal ? 0 : amt); let q;
  if (code) { const r = qrcode(0, 'M'); r.addData(code); r.make(); const n = r.getModuleCount(), z = 16, c = document.createElement('canvas'); c.width = c.height = (n + 8) * z; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (r.isDark(y, x)) g.fillRect((x + 4) * z, (y + 4) * z, z, z); q = `<img alt="คิวอาร์พร้อมเพย์" src="${c.toDataURL()}">`; } else q = '<p>ยังไม่ได้ใส่พร้อมเพย์ของเจ้าของเกม</p>';
  return `<div class="tpq${code ? '' : ' no'}">${q}</div><p class="tpn">${code ? `${amt ? `<b>${wal ? 'พิมพ์ยอด ' : ''}${amt.toLocaleString('th-TH')} บาท${wal ? ' ในแอปธนาคาร' : ''}</b><br>` : '<b>พิมพ์ยอดเองในแอปธนาคาร</b><br>'}${TIP.name ? 'ชื่อบัญชี ' + esc(TIP.name) : ''}<br><small>เล่นบนมือถือ: แตะค้างที่คิวอาร์เพื่อบันทึกรูป หรือแคปหน้าจอ แล้วเปิดจากแอปธนาคาร</small>` : 'คิวอาร์จะขึ้นตรงนี้'}</p>`;
}
function open() {
  sfx.tap(); warm(['kid']); const chips = () => [...TIP.amt, 0].map(a => `<button type="button" class="chip" data-tp="${a}" aria-pressed="${a === amt}">${a ? a + ' บาท' : 'ใส่เอง'}</button>`).join('');
  UX.modal(`<div class="tph"><canvas width="340" height="300" role="img" aria-label="เด็กอ้วนกับถุงขนม"></canvas><div><h2><span>ค่าขนมเด็กอ้วน</span> <span>ไว้พัฒนาเกม</span></h2><p id="tps">${say()}</p></div></div><div class="tpc" role="group" aria-label="จำนวนเงิน">${chips()}</div><div id="tpb">${body()}</div><p class="nt">ไม่ให้ก็ไม่งอนน้า เล่นได้ครบเหมือนเดิม แค่มาเล่นด้วยกันก็ดีใจแล้ว<br><small>“เด็กอ้วน” คือคนทำเกมนี้เอง เงินเข้าผู้สร้างเกมโดยตรง ไม่ใช่การรับบริจาคเพื่อการกุศล</small></p><button type="button" class="btn" data-x>กลับไปเล่นต่อ</button>`, e => {
    const b = e.target.closest('[data-tp]'); if (!b) return; amt = +b.dataset.tp; $('modal').querySelectorAll('[data-tp]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('tpb').innerHTML = body(); $('tps').textContent = say(); react(); }, () => { if (VO.who === 'kid') hush(); }); ST.b = []; react(1); stage();
}
const B = $('tip'); B.innerHTML = `<img alt="" src="${pic()}"><span class="s">ค่าขนม</span><span class="l">ค่าขนมเด็กอ้วน ไว้พัฒนาเกม</span>`; B.onclick = open;
globalThis.TIPX = { TIP, ppCode };
}
