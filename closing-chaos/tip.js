{
// ---------- ปุ่มสนับสนุนค่าขนมเด็กอ้วน ----------
// ข้อมูลรับเงินอยู่ในไฟล์ pay.js (ไม่เก็บใน git เพราะคลังโค้ดเป็นสาธารณะ) ไม่มีไฟล์นี้คิวอาร์จะไม่ขึ้น
// globalThis.PAY = { pp: 'เบอร์มือถือ 10 หลัก / เลขผู้เสียภาษี 13 หลัก / วอลเล็ต 15 หลัก', name: 'ชื่อบัญชี' };
const TIP = { pp: '', name: '', fix: false, amt: [20, 50, 100], ...globalThis.PAY };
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
const say = (t = SAY[amt]) => t.replace(/ ๆ/g, '\u00a0ๆ');
function react(first) { MD = null; const n = BAGS[amt] ?? 1, t = performance.now(); ST.t0 = t; ST.b = Array.from({ length: n }, (_, i) => !first && ST.b[i] || t + i * 110); if (!first) amt >= 100 ? sfx.up() : sfx.tap(); speak('kid', SAY[amt], amt >= 100 ? 'love' : 'happy', SAY[amt]); }
// อารมณ์ตอนตอบเรื่องสลิป: [เวลาเริ่ม (วินาที), หน้า, ท่า] เรียงตามเวลา
let MD = null;
const MOOD = {
  shy: [[0, 'happy', 'wave']], joy: [[0, 'shock', 'cheer'], [.7, 'happy', 'cheer']], moved: [[0, 'shock', 'cheer'], [1.4, 'happy', 'wave', 1], [5, 'love', 'cheer']], warm: [[0, 'love', 'wave']],
  tease: [[0, 'shock', 'hip'], [.9, 'smile', 'hip']], lost: [[0, 'sad', 'hip']]
};
function feel(mood, text, bags) { const t = performance.now(); MD = MOOD[mood]; ST.t0 = t; if (bags != null) ST.b = Array.from({ length: bags }, (_, i) => t + i * 90); $('tps').textContent = say(text); speak('kid', text, mood === 'moved' || mood === 'warm' ? 'love' : 'happy', text); }
function stage() {
  const c = $('modal').querySelector('.tph canvas'); if (!c) return; const now = performance.now(), t = (now - ST.t0) / 1000, g = c.getContext('2d'), n = ST.b.length, md = MD && MD.filter(m => t >= m[0]).at(-1), big = n >= 6 && !(md && md[3]), calm = MD === MOOD.lost || MD === MOOD.tease, joy = ST.still || calm ? 0 : big ? 1 : n >= 3 ? .6 : .25, hop = Math.abs(Math.sin(t * (big ? 7 : 5))) * 20 * joy * (t < 3.2 ? 1 : .35), bl = now / 1000 % 3.1 < .12 && t > 1;
  g.clearRect(0, 0, 340, 300); g.save(); g.translate(170, 288);
  const bag = i => { const k = ST.still ? 1 : Math.min(1, Math.max(0, (now - ST.b[i]) / 320)); if (!k) return; const [x, y, r] = SPOT[i], z = k < 1 ? 1.25 * Math.sin(k * 2.2) : 1; snack(g, x, y - 28 - (1 - k) * 90, i, Math.max(.05, z), r + (ST.still ? 0 : Math.sin(t * 5 + i) * .05)); };
  for (let i = 4; i < ST.b.length; i++) bag(i); for (let i = 0; i < Math.min(4, ST.b.length); i++) bag(i);
  g.fillStyle = 'rgba(20,40,95,.14)'; g.beginPath(); g.ellipse(0, -2, 62 - hop * .8, 8, 0, 0, 7); g.fill();
  g.save(); g.translate(0, -hop); g.scale(1.02 + hop * .001, .9); drawChar(g, KID, { ex: md ? md[1] : big ? 'love' : 'happy', p: md ? md[2] : n >= 3 ? 'cheer' : 'wave', k: ST.still ? 1 : Math.sin(t * 9) > 0 ? 1 : 0, m: VO.who === 'kid' ? lipNow() : 0, blink: bl, fx: t }); if (md && md[3]) for (const q of [-1, 1]) for (let i = 0; i < 2; i++) { const k = ST.still ? .3 : (t * .7 + i / 2 + (q > 0 ? .2 : 0)) % 1; g.globalAlpha = Math.min(1, (1 - k) * 2.5); g.fillStyle = '#7cc8ff'; g.strokeStyle = '#3a78b8'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(q * (40 + k * 5), -118 + k * 34, 4, 6.5, 0, 0, 7); g.fill(); g.stroke(); } g.globalAlpha = 1; g.restore();
  if (n >= 6 && !calm && !ST.still) for (let i = 0; i < 10; i++) { const q = (t * .55 + i * .1) % 1, a = i * 2.4; g.globalAlpha = 1 - q; g.fillStyle = BAG[i % 6][0]; g.save(); g.translate(Math.cos(a) * (50 + q * 110), -150 - Math.sin(q * 3.1) * 120 + q * 90); g.rotate(t * 3 + i); g.fillRect(-5, -5, 10, 10); g.restore(); }
  g.restore(); g.globalAlpha = 1; requestAnimationFrame(stage);
}
let amt = TIP.amt[0];
// คำอ้อนตามยอดที่เลือก (0 = ใส่เอง)
const SAY = { 0: 'กี่บาทก็ดีใจ พุงน้อย ๆ นี้ไม่เลือกขนมเลย', 20: 'ขอขนมถุงเดียวน้า เดี๋ยวมีแรงทำเกมต่อเลย', 50: 'โห ได้ขนมกับชานมด้วย! คืนนี้นั่งทำด่านใหม่ยาว ๆ', 100: 'ใจดีที่สุดเลย! อิ่มพุงกางแล้วจะรีบทำเกมให้สนุกกว่าเดิม' };
function body() {
  // fix = true: ใช้คิวอาร์แบบไม่ใส่ยอดทุกปุ่ม ให้ผู้โอนพิมพ์ยอดเอง (สำรองไว้กรณีแอปธนาคารไม่รับคิวอาร์ที่มียอด)
  const wal = TIP.fix, code = TIP.pp && ppCode(TIP.pp, wal ? 0 : amt); let q;
  if (code) { const r = qrcode(0, 'M'); r.addData(code); r.make(); const n = r.getModuleCount(), z = 16, c = document.createElement('canvas'); c.width = c.height = (n + 8) * z; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.width); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (r.isDark(y, x)) g.fillRect((x + 4) * z, (y + 4) * z, z, z); q = `<img alt="คิวอาร์พร้อมเพย์" src="${c.toDataURL()}">`; } else q = '<p>ยังไม่ได้ใส่พร้อมเพย์ของเจ้าของเกม</p>';
  return `<div class="tpq${code ? '' : ' no'}">${q}</div><p class="tpn">${code ? `${amt ? `<b>${wal ? 'พิมพ์ยอด ' : ''}${amt.toLocaleString('th-TH')} บาท${wal ? ' ในแอปธนาคาร' : ''}</b><br>` : '<b>พิมพ์ยอดเองในแอปธนาคาร</b><br>'}${TIP.name ? 'ชื่อบัญชี ' + esc(TIP.name) : ''}<br><small>แตะค้างเพื่อบันทึกคิวอาร์ แล้วเปิดในแอปธนาคาร</small>` : 'คิวอาร์จะขึ้นตรงนี้'}</p>`;
}
// ---------- แนบสลิป ----------
// อ่านคิวอาร์บนสลิปในเครื่องผู้เล่นเท่านั้น ไม่ส่งรูปออกไปไหน และไม่ได้ตรวจกับธนาคาร ใช้แค่ให้เด็กอ้วนขอบคุณ
const THX = {
  20: [['shy', 'แฮ่ ๆ ขอบคุณน้า เขินจัง จะค่อย ๆ กินทีละชิ้นเลย'], ['shy', 'ได้ขนมแล้ว! ขอบคุณนะครับ พุงยิ้มเลย']],
  50: [['joy', 'เย้! ขอบคุณมากเลย ได้ชานมด้วย คืนนี้ไม่ง่วงแล้ว!'], ['joy', 'ว้าว! ใจดีจัง ขอเต้นให้ดูหนึ่งรอบเลยนะ']],
  100: [['moved', 'โอ้โห! ตั้งร้อยนึงเลยเหรอ น้ำตาจะไหลแล้ว ขอบคุณจริง ๆ นะ'], ['moved', 'ขอกอดทีนึงได้ไหม ขอบคุณนะ จะตั้งใจทำเกมให้สุดฝีมือเลย']],
  0: [['warm', 'ขอบคุณนะ กี่บาทก็อุ่นใจ มีคนเอ็นดูแล้ว']],
  again: ['joy', 'มาอีกแล้วเหรอ! จำได้นะ คนใจดีคนเดิม ขอบคุณอีกรอบน้า'], dup: ['tease', 'เอ๊ะ! สลิปใบนี้เคยเห็นแล้วนี่นา แอบเนียนนะเรา'], nope: ['lost', 'งืม มองหาคิวอาร์บนสลิปไม่เจอเลย ลองรูปที่ชัด ๆ อีกทีนะ']
};
const TK = 'pidngob.tip', tipSt = () => { try { const o = JSON.parse(localStorage.getItem(TK)); if (o && Array.isArray(o.h)) return { n: +o.n || 0, h: o.h }; } catch { } return { n: 0, h: [] }; };
const crc = s => { let c = 0xffff; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c.toString(16).padStart(4, '0'); };
// คิวอาร์ตรวจสลิปของธนาคารไทยปิดท้ายด้วยแท็ก 91 + CRC ส่วนคิวอาร์รับเงินปิดด้วยแท็ก 63 จึงแยกกันได้
const isSlip = d => /^00\d\d[\x20-\x7e]{12,}9104[0-9a-f]{4}$/i.test(d) && crc(d.slice(0, -4)) === d.slice(-4).toLowerCase();
let jq; const jsqr = () => jq ||= new Promise((y, n) => { const s = document.createElement('script'); s.src = 'jsqr.js'; s.onload = () => y(globalThis.jsQR); s.onerror = () => { jq = null; n(Error('jsqr')); }; document.head.append(s); });
async function readSlip(file) {
  const u = URL.createObjectURL(file); try {
    const i = new Image(); i.src = u; await i.decode(); const W = i.naturalWidth, H = i.naturalHeight, J = await jsqr(), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true });
    const at = (x, y, w, h, max) => { const k = Math.min(3, max / Math.max(w, h)); c.width = Math.max(1, w * k | 0); c.height = Math.max(1, h * k | 0); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, x, y, w, h, 0, 0, c.width, c.height); const r = J(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); return r && isSlip(r.data) ? r.data : ''; };
    // ทั้งใบก่อน แล้วค่อยซูมทีละส่วน เพราะคิวอาร์บนสลิปมักเล็กและอยู่มุมล่าง
    const T = [[0, 0, 1, 1, 1000], [0, 0, 1, 1, 1700], [.45, .5, .55, .5, 1000], [0, .5, .55, .5, 1000], [.2, .5, .6, .5, 1000], [.45, 0, .55, .55, 1000], [0, 0, .55, .55, 1000]];
    for (const [x, y, w, h, m] of T) { const d = at(x * W, y * H, w * W, h * H, m); if (d) return d; await new Promise(r => setTimeout(r)); } return '';
  } finally { URL.revokeObjectURL(u); }
}
let bz = 0;
async function slip(file) {
  const el = $('tps'), b = $('tpa'); if (!file || bz || !el) return; bz = 1; b.classList.add('off'); el.textContent = 'ขอดูสลิปแป๊บนะ…'; let d = ''; try { d = await readSlip(file); } catch (e) { console.warn('slip', e.message); } bz = 0; if ($('tps') !== el) return; b.classList.remove('off');
  if (!d) return feel(...THX.nope); thank(d);
}
// d = ข้อความในคิวอาร์ของสลิป ไม่มี d = ผู้เล่นเลือกไม่แนบ ขอบคุณเหมือนกันแต่ไม่นับครั้ง
function thank(d) {
  const el = $('tps'), st = tipSt(), h = d && vkey('', d); if (d && st.h.includes(h)) return feel(...THX.dup);
  const L = THX[amt] || THX[0], [mood, text] = !d ? pick(L) : amt < 100 && st.n % 3 === 1 ? THX.again : L[st.n % L.length]; if (d) { st.n++; st.h = [...st.h, h].slice(-60); try { localStorage.setItem(TK, JSON.stringify(st)); } catch { } }
  $('modal').querySelector('.tph').classList.add('thx'); for (const q of $('modal').querySelectorAll('.tpc,#tpb,.nt,.tpx')) q.remove(); $('modal').querySelector('h2').textContent = 'ขอบคุณน้า!'; if (d) el.insertAdjacentHTML('afterend', `<p class="tpn"><b>เลี้ยงขนมเด็กอ้วนครั้งที่ ${st.n}</b></p>`); amt >= 50 ? sfx.up() : sfx.coin?.(); feel(mood, text, { 20: 2, 50: 4, 100: 6 }[amt] ?? 4); $('modal').querySelector('[data-x]').focus?.({ preventScroll: true });
}
function open() {
  sfx.tap(); warm(['kid']); const chips = () => [...TIP.amt, 0].map(a => `<button type="button" class="chip" data-tp="${a}" aria-pressed="${a === amt}">${a ? a + ' บาท' : 'ใส่เอง'}</button>`).join('');
  UX.modal(`<div class="tph"><canvas width="340" height="300" role="img" aria-label="เด็กอ้วนกับถุงขนม"></canvas><div><h2><span>ให้ค่าขนมเด็กอ้วน</span> <span>ไว้พัฒนาเกม</span></h2><p id="tps" role="status">${say()}</p></div></div><div class="tpc" role="group" aria-label="จำนวนเงิน">${chips()}</div><div id="tpb">${body()}</div><p class="nt"><small>ไม่ให้ก็ไม่งอนน้า เล่นได้ครบเหมือนเดิม “เด็กอ้วน” คือคนทำเกมนี้เอง ไม่ใช่การรับบริจาคเพื่อการกุศล<br>แนบสลิปหรือไม่ก็ได้ เกมอ่านในเครื่องคุณ ไม่ส่งไปไหน</small></p><div class="tpx">${TIP.pp ? '<label class="btn r" id="tpa">แนบสลิป<input type="file" accept="image/*"></label><button type="button" class="btn r" data-ty>โอนแล้ว ไม่แนบ</button>' : ''}</div><button type="button" class="btn" data-x>กลับไปเล่นต่อ</button>`, e => {
    if (e.target.closest('[data-ty]') && !bz) return thank(); const b = e.target.closest('[data-tp]'); if (!b || bz) return; amt = +b.dataset.tp; $('modal').querySelectorAll('[data-tp]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('tpb').innerHTML = body(); $('tps').textContent = say(); react(); }, () => { if (VO.who === 'kid') hush(); }); const f = $('modal').querySelector('#tpa input'); if (f) f.onchange = () => { const x = f.files[0]; f.value = ''; slip(x); }; ST.b = []; react(1); stage();
}
const B = $('tip'); B.innerHTML = `<img alt="" src="${pic()}"><span class="s">ให้ค่าขนม</span><span class="l">ให้ค่าขนมเด็กอ้วน ไว้พัฒนาเกม</span>`; B.onclick = open;
globalThis.TIPX = { TIP, ppCode, isSlip, THX, SAY };
}
