{
// ---------- ปุ่มสนับสนุนค่าขนมเด็กอ้วน ----------
// ตั้งค่าที่นี่: pp = เบอร์มือถือ 10 หลัก หรือเลขผู้เสียภาษี 13 หลักที่ผูกพร้อมเพย์, name = ชื่อบัญชีที่ผู้จ่ายจะเห็น
// ค่าในไฟล์นี้คนที่เปิดเกมมองเห็นได้ทุกคน
const TIP = { pp: '', name: '', amt: [20, 50, 100] };
const { $, sfx } = UX, esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const KID = { ...LOOK.hero_m, hair: 'messy', hc: '#2b1a17', fs: 'chubby', es: 'round', bs: 'belly', bw: 1.32, bh: .9, top: 'tee', tc: '#ff9a3d', ac: '#ffffff', bt: 'shorts', bc: '#1d3a8a', glasses: 0, cap: 0, band: 0, phones: 0 };
// QR พร้อมเพย์ตามรูปแบบ EMVCo: แท็ก + ความยาว + ค่า แล้วปิดด้วย CRC-16
const tv = (t, v) => t + String(v.length).padStart(2, '0') + v;
function ppCode(id, amt) {
  const d = id.replace(/\D/g, ''), a = d.length === 10 && d[0] === '0' ? tv('01', '0066' + d.slice(1)) : d.length === 13 ? tv('02', d) : ''; if (!a) return '';
  const s = tv('00', '01') + tv('01', amt ? '12' : '11') + tv('29', tv('00', 'A000000677010111') + a) + tv('58', 'TH') + tv('53', '764') + (amt ? tv('54', amt.toFixed(2)) : '') + '6304';
  let c = 0xffff; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return s + c.toString(16).toUpperCase().padStart(4, '0');
}
function snack(g, x, y) { g.save(); g.translate(x, y); g.rotate(.18); g.lineWidth = 4; g.strokeStyle = '#3a2323'; g.lineJoin = 'round'; g.fillStyle = '#e5383b'; g.beginPath(); g.moveTo(-19, -26); g.lineTo(19, -26); g.lineTo(23, 26); g.lineTo(-23, 26); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffcf33'; g.beginPath(); g.ellipse(0, 2, 12, 11, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
function pic(face) { const c = document.createElement('canvas'); c.width = face ? 190 : 250; c.height = face ? 180 : 270; const g = c.getContext('2d'); g.translate(c.width / 2, face ? 268 : 262); g.scale(face ? .98 : .98, face ? .9 : .84); drawChar(g, KID, { ex: 'happy', p: face ? 'idle' : 'wave', m: .5 }); if (!face) snack(g, -46, -58); return c.toDataURL(); }
let amt = TIP.amt[0], FULL = '';
// คำอ้อนตามยอดที่เลือก (0 = ใส่เอง)
const SAY = { 0: 'กี่บาทก็ดีใจ พุงน้อย ๆ นี้ไม่เลือกขนมเลย', 20: 'ขอขนมถุงเดียวน้า เดี๋ยวมีแรงทำเกมต่อเลย', 50: 'โห ได้ขนมกับชานมด้วย! คืนนี้นั่งทำด่านใหม่ยาว ๆ', 100: 'ใจดีที่สุดเลย! อิ่มพุงกางแล้วจะรีบทำเกมให้สนุกกว่าเดิม' };
function body() {
  const code = TIP.pp && ppCode(TIP.pp, amt); let q;
  if (code) { const r = qrcode(0, 'M'); r.addData(code); r.make(); q = r.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); } else q = '<p>ยังไม่ได้ใส่พร้อมเพย์ของเจ้าของเกม</p>';
  return `<div class="tpq${code ? '' : ' no'}" role="img" aria-label="คิวอาร์พร้อมเพย์">${q}</div><p class="tpn">${code ? `${amt ? `<b>${amt.toLocaleString('th-TH')} บาท</b> ` : ''}${TIP.name ? 'ชื่อบัญชี ' + esc(TIP.name) : ''}` : 'คิวอาร์จะขึ้นตรงนี้'}</p>`;
}
function open() {
  sfx.tap(); FULL ||= pic(0); const chips = () => [...TIP.amt, 0].map(a => `<button type="button" class="chip" data-tp="${a}" aria-pressed="${a === amt}">${a ? a + ' บาท' : 'ใส่เอง'}</button>`).join('');
  UX.modal(`<div class="tph"><img alt="" src="${FULL}"><div><h2><span>ค่าขนมเด็กอ้วน</span> <span>ไว้พัฒนาเกม</span></h2><p id="tps">${SAY[amt]}</p></div></div><div class="tpc" role="group" aria-label="จำนวนเงิน">${chips()}</div><div id="tpb">${body()}</div><p class="nt">ไม่ให้ก็ไม่งอนน้า เล่นได้ครบเหมือนเดิม แค่มาเล่นด้วยกันก็ดีใจแล้ว<br><small>“เด็กอ้วน” คือคนทำเกมนี้เอง เงินเข้าผู้สร้างเกมโดยตรง ไม่ใช่การรับบริจาคเพื่อการกุศล</small></p><button type="button" class="btn" data-x>กลับไปเล่นต่อ</button>`, e => {
    const b = e.target.closest('[data-tp]'); if (!b) return; sfx.tap(); amt = +b.dataset.tp; $('modal').querySelectorAll('[data-tp]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('tpb').innerHTML = body(); $('tps').textContent = SAY[amt]; });
}
const B = $('tip'); B.innerHTML = `<img alt="" src="${pic(1)}"><span class="s">ค่าขนม</span><span class="l">ค่าขนมเด็กอ้วน ไว้พัฒนาเกม</span>`; B.onclick = open;
globalThis.TIPX = { TIP, ppCode };
}
