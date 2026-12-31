{
// ---------- แต่งตัวละครของผู้เล่น: หน้าตา ผม ชุด รูปร่าง เครื่องประดับ ----------
// ลุคเก็บเป็นส่วนต่างจากลุคตั้งต้นใน S.hl และตามไปกับเซฟทุกช่อง
const AVO = {
  skin: ['#fde3cf', '#fbd8bb', '#f3c49c', '#e8b48a', '#dba274', '#c98a5b', '#b07448', '#8f5a38'],
  hc: ['#1c1a1e', '#2b1a17', '#4a2c20', '#6b3520', '#9a5a30', '#c98a3a', '#e6c27a', '#8d9096', '#e4e2de', '#8a2a2a', '#e86aa6', '#6a5bd6', '#2f8fae', '#2f7a55'],
  hl: [0, '#c98a3a', '#e6c27a', '#ff5aa5', '#8f6bff', '#39b8d8', '#e5383b'],
  eye: ['#2b1a17', '#4a2c1a', '#7a4a1e', '#a35c00', '#1f5f8b', '#2f7f5a', '#5a6a7a', '#7b3fe4'],
  lip: [0, '#e58a86', '#d9626a', '#c23a4a', '#a83a5a', '#b5603a'],
  tc: ['#ffffff', '#f4ead2', '#bfe3ff', '#8fc1e8', '#2f6bd6', '#1d3a8a', '#2a9d8f', '#2f8f4e', '#ffcf33', '#ff9a3d', '#e5383b', '#8f1d2c', '#f4a7b9', '#d6336c', '#8a5fa8', '#59606e', '#22223b'],
  ac: ['#e5383b', '#1d3a8a', '#f2b632', '#2a9d8f', '#ffffff', '#f28ab2', '#8a5fa8', '#33363f'],
  bc: ['#23355f', '#22223b', '#33363f', '#59606e', '#6d6442', '#c9a878', '#4a6fa5', '#8f1d2c', '#1f5f7a', '#7a2f6a', '#f4ead2'],
  sh: ['#4a3a3f', '#1f1b1e', '#8a5a34', '#ffffff', '#e5484d', '#3f79d9', '#ffcf33'],
  cap: [0, '#1d3a8a', '#e5383b', '#2f8f4e', '#33363f', '#f28ab2'], flw: [0, '#f28ab2', '#ffffff', '#ffcf33', '#c23a4a', '#8a5fa8'], band: [0, '#e5383b', '#1b8a4b', '#ffffff', '#ffcf33']
};
const AVT = {
  hair: { spiky: 'ตั้งแหลม', messy: 'ยุ่ง ๆ', side: 'แสกข้าง', slick: 'เสยเรียบ', under: 'รองทรงสูง', crop: 'สั้นติดหน้าผาก', curly: 'หยิก', bald: 'โกนเกลี้ยง', bob: 'บ๊อบ', long: 'ยาวตรง', wavy: 'ยาวลอน', pony: 'หางม้า', bun: 'มวยสูง', twin: 'แกละคู่', braid: 'เปียข้าง', hijab: 'ฮิญาบ' },
  top: { tie: 'เชิ้ตผูกไท', suit: 'สูท', cardigan: 'คาร์ดิแกน', blouse: 'เสื้อผูกโบ', polo: 'โปโล', tee: 'เสื้อยืด', hoodie: 'ฮู้ด', flower: 'ลายดอก', silk: 'ผ้าไหมไทย', sabai: 'สไบ', jersey: 'เสื้อบอล', vest: 'เสื้อกั๊ก' },
  bt: { pants: 'กางเกง', skirt: 'กระโปรง', shorts: 'ขาสั้น', sin: 'ผ้าซิ่น' }, fs: { round: 'กลม', oval: 'รูปไข่', square: 'เหลี่ยม', heart: 'คางแหลม', chubby: 'แก้มยุ้ย' }, es: { round: 'กลมโต', big: 'โตพิเศษ', almond: 'เรียวเฉี่ยว', droopy: 'ตาตก', small: 'เล็ก' },
  br: { thin: 'บาง', mid: 'ปกติ', thick: 'หนา' }, nz: { 0: 'เล็ก', high: 'โด่ง', wide: 'กว้าง' }, bs: { straight: 'สมส่วน', broad: 'ไหล่กว้าง', waist: 'เอวคอด', belly: 'มีพุง' }, glasses: { 0: 'ไม่ใส่', 1: 'กรอบกลม', square: 'กรอบเหลี่ยม', sun: 'กันแดด' }, ear: { 0: 'ไม่ใส่', stud: 'ต่างหูมุก', hoop: 'ต่างหูห่วง' }
};
const AVG = { frk: 'กระ', mole: 'ไฝ', mous: 'หนวด', beard: 'เครา', phones: 'หูฟัง' };
// แถบ → [ชนิด, ช่อง, ชื่อ] : c = สี, t = ภาพตัวอย่าง, w = คำ, r = แถบเลื่อน, g = เปิดปิด
const AVS = [['ใบหน้า', [['c', 'skin', 'สีผิว'], ['t', 'fs', 'รูปหน้า'], ['t', 'es', 'ทรงตา'], ['c', 'eye', 'สีตา'], ['w', 'br', 'คิ้ว'], ['w', 'nz', 'จมูก'], ['c', 'lip', 'สีปาก'], ['g', ['frk', 'mole', 'mous', 'beard'], 'รายละเอียด']]], ['ทรงผม', [['t', 'hair', 'ทรง'], ['c', 'hc', 'สีผม'], ['c', 'hl', 'ไฮไลต์ปลายผม']]], ['ชุด', [['t', 'top', 'เสื้อ'], ['c', 'tc', 'สีเสื้อ'], ['c', 'ac', 'สีไทและลาย'], ['w', 'bt', 'ท่อนล่าง'], ['c', 'bc', 'สีท่อนล่าง'], ['c', 'sh', 'รองเท้า']]], ['รูปร่าง', [['t', 'bs', 'ทรงตัว'], ['r', 'bw', 'ความหนาตัว', .84, 1.32], ['r', 'bh', 'ความสูง', .88, 1.12]]], ['ของติดตัว', [['w', 'glasses', 'แว่น'], ['w', 'ear', 'ต่างหู'], ['c', 'cap', 'หมวก'], ['c', 'band', 'ผ้าคาดผม'], ['c', 'flw', 'ดอกไม้ทัดหู'], ['g', ['phones'], 'อื่น ๆ']]], ['ชุดสำเร็จ', []]];
const AVP = [['เริ่มงานวันแรก', { top: 'tie', tc: '#ffffff', ac: '#e5383b', bc: '#23355f', bt: 'pants' }], ['ผู้บริหาร', { top: 'suit', tc: '#22223b', ac: '#f2b632', bc: '#22223b', bt: 'pants', glasses: 'square', sh: '#1f1b1e' }], ['ผ้าไทยวันศุกร์', { top: 'silk', tc: '#8a5fa8', ac: '#f2b632', bc: '#23355f', bt: 'sin' }], ['สายคาเฟ่', { top: 'cardigan', tc: '#f4ead2', ac: '#ffffff', bc: '#c9a878', bt: 'skirt', glasses: 1 }], ['ฟรีแลนซ์', { top: 'hoodie', tc: '#59606e', ac: '#ffffff', bc: '#33363f', bt: 'pants', phones: 1, sh: '#ffffff' }], ['สงกรานต์', { top: 'flower', tc: '#2f6bd6', ac: '#ffcf33', bc: '#c9a878', bt: 'shorts', sh: '#ffcf33' }], ['ทีมบอลสำนักงาน', { top: 'jersey', tc: '#ffcf33', ac: '#1d3a8a', bc: '#1d3a8a', bt: 'shorts', band: '#ffffff', sh: '#ffffff' }], ['ออกตรวจสต็อก', { top: 'vest', tc: '#ff9a3d', ac: '#ffffff', bc: '#4a6fa5', bt: 'pants', cap: '#1d3a8a', sh: '#8a5a34' }]];
const { $, sfx, toast } = UX;
const AV = { d: null, g: 'm', tab: 0, on: 0, cb: null, pose: 0, t0: 0 };
const avL = x => ({ ...LOOK['hero_' + AV.g], ...AV.d, ...x }), avTh = (x, z = 1) => { const c = document.createElement('canvas'), full = z === 2; c.width = 150; c.height = full ? 190 : 150; const g = c.getContext('2d'); g.translate(75, full ? 184 : 209); g.scale(full ? .58 : .66, full ? .58 : .66); drawChar(g, avL(x), {}); return c.toDataURL(); };
globalThis.avOpen = avOpen; globalThis.avApply = d => avApply2(d);
function avOpen(g, d, cb) { AV.g = g; AV.d = { ...d }; AV.cb = cb; AV.tab = 0; AV.pose = 0; if (!AV.on) UX.busy++; AV.on = 1; AV.t0 = performance.now(); $('av').hidden = false; avDraw(); avTick(); }
function avShut(ok) { if (!AV.on) return; AV.on = 0; UX.busy--; $('av').hidden = true; $('av').innerHTML = ''; const d = AV.d; AV.d = null; if (ok) AV.cb(d); }
function avBody() {
  const L = avL(), [, O] = AVS[AV.tab]; if (!O.length) return `<div class="avg p">${AVP.map(([n, x], i) => `<button type="button" data-p="${i}"><img alt="" src="${avTh({ glasses: 0, cap: 0, band: 0, phones: 0, ...x }, 2)}">${n}</button>`).join('')}</div>`;
  return O.map(([k, f, n, a, b]) => { const v = L[f] ?? (f === 'fs' || f === 'es' ? 'round' : f === 'bs' ? 'straight' : f === 'br' ? 'mid' : f === 'bt' ? (L.top === 'jersey' ? 'shorts' : L.top === 'sabai' ? 'sin' : L.f && ['suit', 'tie', 'cardigan'].includes(L.top) ? 'skirt' : 'pants') : 0), at = `data-f="${f}"`;
    if (k === 'c') return `<h3>${n}</h3><div class="avc">${AVO[f].map(c => `<button type="button" ${at} data-v="${c}" aria-pressed="${String(v || 0).toLowerCase() === String(c)}" aria-label="${c ? n + ' ' + c : 'ไม่มี' + n}" style="${c ? 'background:' + c : ''}">${c ? '' : 'ไม่มี'}</button>`).join('')}</div>`;
    if (k === 't') return `<h3>${n}</h3><div class="avg">${Object.entries(AVT[f]).map(([q, t]) => `<button type="button" ${at} data-v="${q}" aria-pressed="${String(v) === q}"><img alt="" src="${avTh({ [f]: q, ...(f === 'hair' ? { cap: 0, straw: 0 } : f === 'bs' ? { hair: 'crop', cap: 0, band: 0 } : {}) }, f === 'top' || f === 'bs' ? 2 : 1)}">${t}</button>`).join('')}</div>`;
    if (k === 'w') return `<h3>${n}</h3><div class="avw">${Object.entries(AVT[f]).map(([q, t]) => `<button type="button" class="chip" ${at} data-v="${q}" aria-pressed="${String(v) === q}">${t}</button>`).join('')}</div>`;
    if (k === 'g') return `<h3>${n}</h3><div class="avw">${f.map(q => `<button type="button" class="chip" data-g2="${q}" aria-pressed="${!!L[q]}">${AVG[q]}</button>`).join('')}</div>`;
    return `<label class="avr"><h3>${n}</h3><input type="range" min="${a}" max="${b}" step=".01" value="${L[f] || 1}" data-r="${f}"></label>`; }).join('');
}
function avDraw(keep) {
  const E = $('av'), y = keep ? E.querySelector('.avb')?.scrollTop : 0; if (!keep || !E.querySelector('canvas')) E.innerHTML = `<div class="avp"><canvas width="520" height="620" aria-label="ตัวอย่างตัวละคร แตะเพื่อเปลี่ยนท่า"></canvas><small>แตะตัวละครเพื่อเปลี่ยนท่า</small></div><div class="avm"><div class="tabs" role="tablist">${AVS.map(([n], i) => `<button type="button" data-tb="${i}">${n}</button>`).join('')}</div><div class="avb"></div><div class="avf"><button type="button" class="btn w" data-x2>ยกเลิก</button><button type="button" class="btn w" data-rn>สุ่ม</button><button type="button" class="btn w" data-rs>ค่าเดิม</button><button type="button" class="btn r" data-ok>ใช้ลุคนี้</button></div></div>`;
  E.querySelectorAll('[data-tb]').forEach((b, i) => b.setAttribute('aria-pressed', i === AV.tab)); const B = E.querySelector('.avb'); B.innerHTML = avBody(); B.scrollTop = y || 0;
}
const AVPO = ['idle', 'wave', 'cheer', 'walk', 'think', 'phone'];
function avTick() {
  if (!AV.on) return; requestAnimationFrame(avTick); const c = $('av').querySelector('canvas'); if (!c) return; const t = (performance.now() - AV.t0) / 1000, g = c.getContext('2d'), p = AVPO[AV.pose], bl = t % 3.2 < .13 || (t + 1.1) % 7.1 < .12; g.clearRect(0, 0, 520, 620); g.fillStyle = 'rgba(20,40,95,.13)'; g.beginPath(); g.ellipse(260, 596, 100, 15, 0, 0, 7); g.fill(); g.save(); g.translate(260, 600); g.rotate(Math.sin(t * 1.6) * .012); g.scale(1.86, 1.86 * (1 + Math.sin(t * 2.5) * .007));
  drawChar(g, avL(), { p, k: p === 'cheer' ? (Math.sin(t * 8) > 0 ? 1 : 0) : (t * (p === 'walk' ? 1.5 : 1.3)) % 1, ex: p === 'cheer' || p === 'wave' ? 'happy' : 'smile', m: p === 'phone' ? Math.abs(Math.sin(t * 6)) * .7 : p === 'wave' ? .3 : 0, blink: bl, hw: Math.sin(t * 1.9) * .02 }); g.restore();
}
const avRnd = () => { const P = a => a[Math.random() * a.length | 0], K = o => P(Object.keys(o)), hr = Object.keys(AVT.hair).filter(h => AV.g === 'f' ? !['bald', 'crop', 'slick'].includes(h) : !['twin', 'bun', 'pony', 'braid', 'hijab', 'bob', 'wavy', 'long'].includes(h)), tp = Object.keys(AVT.top).filter(h => AV.g === 'f' || !['sabai', 'blouse'].includes(h)); return { skin: P(AVO.skin.slice(0, 7)), hc: P(AVO.hc.slice(0, 9)), hair: P(hr), eye: P(AVO.eye), fs: K(AVT.fs), es: K(AVT.es), br: K(AVT.br), top: P(tp), tc: P(AVO.tc), ac: P(AVO.ac), bc: P(AVO.bc), bt: AV.g === 'f' ? K(AVT.bt) : P(['pants', 'pants', 'shorts']), sh: P(AVO.sh), bs: K(AVT.bs), bw: .9 + Math.random() * .3, bh: .92 + Math.random() * .16, glasses: P([0, 0, 1, 'square']), ear: AV.g === 'f' ? P([0, 'stud', 'hoop']) : 0 }; };
$('av').addEventListener('click', e => {
  const b = e.target.closest('button'); if (e.target.tagName === 'CANVAS') { AV.pose = (AV.pose + 1) % AVPO.length; return; } if (!b) return; const D = b.dataset; sfx.tap();
  if (D.tb != null) { AV.tab = +D.tb; return avDraw(1), $('av').querySelector('.avb').scrollTop = 0; } if ('x2' in D) return avShut(0); if ('ok' in D) { sfx.up(); return avShut(1); } if ('rn' in D) AV.d = avRnd(); if ('rs' in D) AV.d = {};
  if (D.p != null) Object.assign(AV.d, { glasses: 0, cap: 0, band: 0, phones: 0 }, AVP[D.p][1]); if (D.g2) AV.d[D.g2] = avL()[D.g2] ? 0 : 1; if (D.f) { const v = D.v === '0' ? 0 : D.v === '1' ? 1 : D.v; AV.d[D.f] = v; if (D.f === 'cap' && v || D.f === 'hair') { if (D.f === 'hair') AV.d.cap = 0; } if (D.f === 'top' && AV.pose === 0) AV.pose = 0; } avDraw(1);
});
$('av').addEventListener('input', e => { const f = e.target.dataset.r; if (f) AV.d[f] = +e.target.value; });
// ใช้ลุคในเกมที่กำลังเล่น
function avApply2(d) { S.hl = d; for (const k in TH) if (k.startsWith('hero')) delete TH[k]; if (chars.hero) reSkin(chars.hero, heroLook()); if (PLACE?.h) reSkin(PLACE.h, heroLook()); toast('เปลี่ยนลุคแล้ว', 'up'); UX.dirty(); UX.save(); }
}
