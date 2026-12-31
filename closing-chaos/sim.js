// กติกาเกมทั้งหมด ไม่ยุ่งกับหน้าจอ (ทดสอบด้วยบอทได้)
let S = null, spd = 1;
const rnd = Math.random, pick = a => a[rnd() * a.length | 0], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const HOOK = { toast() { }, fx() { }, event() { }, story() { }, dirty() { } };
const AC = { 1010: 'เงินฝากธนาคาร', 1150: 'ภาษีซื้อ', 1160: 'ภาษีเงินได้ถูกหัก ณ ที่จ่าย', 1610: 'อาคารและส่วนปรับปรุง', 1620: 'เครื่องตกแต่งและอุปกรณ์', 1690: 'ค่าเสื่อมราคาสะสม', 2130: 'ภาษีขาย', 2140: 'ภาษีมูลค่าเพิ่มค้างนำส่ง', 2150: 'ประกันสังคมค้างนำส่ง', 2200: 'เงินกู้ยืม', 3010: 'ทุน', 3020: 'กำไรสะสม', 4010: 'รายได้ค่าบริการ', 4020: 'รายได้อื่น', 5010: 'เงินเดือน', 5020: 'เงินสมทบประกันสังคม', 5030: 'ค่าการตลาด', 5040: 'ค่าน้ำไฟและอินเทอร์เน็ต', 5050: 'ค่าผู้สอบบัญชีภายนอก', 5060: 'เบี้ยปรับและค่าชดเชย', 5070: 'ค่าเสื่อมราคา', 5080: 'สวัสดิการพนักงาน', 5090: 'ดอกเบี้ยจ่าย', 5100: 'ค่าใช้จ่ายอื่น' };
const JK = {
  setup: { n: 'ตั้งต้นบัญชีลูกค้าใหม่', sk: 'acc', w: 3, pay: .5 }, bk: { n: 'บันทึกบัญชีและกระทบยอดธนาคาร', sk: 'acc', w: 4, m: 1 }, wht: { n: 'ยื่น ภ.ง.ด.1 / 3 / 53', sk: 'tax', w: 1.5, m: 1 }, vat: { n: 'ยื่น ภ.พ.30', sk: 'tax', w: 2, m: 1, dep: 'bk' },
  p51: { n: 'ยื่น ภ.ง.ด.51 ครึ่งปี', sk: 'tax', w: 2.5, pay: .6 }, p94: { n: 'ยื่น ภ.ง.ด.94 ครึ่งปี', sk: 'tax', w: 2, pay: .5 }, close: { n: 'ปิดงบการเงินประจำปี', sk: 'acc', w: 8, y: 1 }, audit: { n: 'สอบบัญชีและออกรายงาน', sk: 'aud', w: 6, y: 1, dep: 'close' }, y50: { n: 'ภ.ง.ด.50 และนำส่งงบ DBD e-Filing', sk: 'tax', w: 3, y: 1, dep: 'audit', pay: 3 }, p90: { n: 'ยื่น ภ.ง.ด.90 เจ้าของกิจการ', sk: 'tax', w: 3, pay: 1.2 }
};
const INDIV = ['c3', 'c4', 'c12'];
const cl = id => CL.find(c => c.id === id), stN = id => id === 'hero' ? S.name : STAFF[id].n;
function dateOf(day) { let m = 6, y = 2569, d = day; while (d >= MD[m]) { d -= MD[m]; if (++m > 11) { m = 0; y++; } } return { d: d + 1, m, y }; }
function dayOf(d, m, y) { let q = 0, a = 6, b = 2569; while (a !== m || b !== y) { q += MD[a]; if (++a > 11) { a = 0; b++; } } return q + d - 1; }
const dstr = day => { const q = dateOf(day); return q.d + ' ' + MON[q.m]; };
const hasRoom = t => Object.values(S.rooms).filter(r => r.t === t && !r.cs).length;
const roomLv = t => Math.max(0, ...Object.values(S.rooms).filter(r => r.t === t && !r.cs).map(r => r.lv));
const decoCount = () => Object.values(S.rooms).reduce((a, r) => a + r.d.filter(Boolean).length, 0);
const joy = r => r ? r.d.reduce((a, d) => a + (d ? DECO[d].j : 0), 0) : 0;
const cash = () => S.led[1010] || 0, has = id => S.staff.some(s => s.id === id);
function post(desc, L) { // L: [เลขบัญชี, เดบิต, เครดิต]
  L = L.map(([a, d, c]) => [a, Math.round(d * 100) / 100, Math.round(c * 100) / 100]); const df = L.reduce((q, l) => q + l[1] - l[2], 0); if (Math.abs(df) > .004) { const l = L.find(l => l[df > 0 ? 1 : 2] > Math.abs(df) && l[0] !== 1010) || L[0]; l[df > 0 ? 1 : 2] = Math.round((l[df > 0 ? 1 : 2] - Math.abs(df)) * 100) / 100; }
  for (const [a, d, c] of L) { S.led[a] = Math.round(((S.led[a] || 0) + d - c) * 100) / 100; if (a >= 4000) S.pl[a] = (S.pl[a] || 0) + d - c; }
  S.je.unshift({ t: S.day | 0, d: desc, l: L.filter(l => l[1] || l[2]) }); S.je.length = Math.min(S.je.length, 60); HOOK.dirty();
}
const buy = (amt, ac, desc) => { const n = amt / 1.07; post(desc, [[ac, n, 0], [1150, amt - n, 0], [1010, 0, amt]]); HOOK.fx('cash', -amt); };
const spendRaw = (amt, ac, desc) => { post(desc, [[ac, amt, 0], [1010, 0, amt]]); HOOK.fx('cash', -amt); };
const mkStaff = (id, sk) => ({ id, room: null, en: 100, mood: 70, xp: 0, lv: 1, sk: [...sk], bond: 0, heart: 0, rest: 0, job: null, pay: id === 'hero' ? 0 : STAFF[id].pay });
// เงินตามระดับความท้าทาย [สบาย ๆ, ปกติ, โหด]: ทุนตั้งต้น, ตัวคูณเงินรางวัลจบบท, วงเงินกู้ฉุกเฉินต่อครั้ง, ดอกเบี้ยต่อเดือน
const ECO = { start: [240000, 150000, 95000], prize: [1.25, 1, .7], loan: [120000, 80000, 50000], int: [.01, .015, .02] }, eco = k => ECO[k][S.df ?? 1];
const prize = ch => Math.round((25000 + ch * 15000) * eco('prize') / 1000) * 1000;
function newGame(name, g, office, df = 1) {
  S = { v: 1, df, name, g, office, day: 0, floors: 1, rooms: { '0-0': { t: 'recep', lv: 1, w: ROOMS.recep.wall, f: ROOMS.recep.fl, d: [null, null, null] } }, ext: { c: EXT[0], r: 'none', own: ['none'] }, staff: [mkStaff('hero', [5, 4, 3, 5])], cand: ['maprang', 'keng', 'chai'], clients: [], leads: [{ id: 'c1', x: 40, f: 0 }, { id: 'c2', x: 40, f: 0 }], jobs: [], ads: [], bub: [], rep: 5, eth: 60, ch: 0, seen: [], flags: {}, led: {}, je: [], pl: {}, hist: [], st: { ok: 0, late: 0, q: 0, qn: 0, y50: 0 }, nid: 1, ev: 9, qd: [], tut: 0 }; upgradeSave();
  post('ครูบรรจงมอบทุนตั้งต้น', [[1010, eco('start'), 0], [3010, 0, eco('start')]]); return S;
}
// ---------- งาน ----------
function addJob(c, k, due, g) { const q = cl(c), j = JK[k]; S.jobs.push({ i: S.nid++, c, k, w: j.w * WK[q.s] * (k === 'bk' || k === 'close' ? 1 + (q.m - 1) * .12 : 1), p: 0, due, g, by: [], late: 0 }); }
const jobReady = j => { const d = JK[j.k].dep; return !d || !S.jobs.some(o => o.c === j.c && o.g === j.g && o.k === d); };
function canDo(s, j) { if (!s.room || s.id === 'chai' || S.rooms[s.room]?.cs) return 0; const t = S.rooms[s.room]?.t, sk = JK[j.k].sk; if (sk === 'aud') { if (t !== 'aud' || !(isCpa(s) || (isTa(s) && cl(j.c).b.startsWith('หจก')))) return 0; if ((S.bkBy?.[j.c] || []).includes(s.id)) return 0; return 1; } if (t === sk) return 1; if (sk === 'tax' && t === 'acc' && !hasRoom('tax')) return .6; if (t === 'aud' && sk === 'acc') return .7; return 0; }
function rate(s, j) {
  const r = S.rooms[s.room], sk = JK[j.k].sk, v = s.sk[{ acc: 0, tax: 1, aud: 2 }[sk]]; let q = (.9 + v * .17) * (1 + .12 * (r.lv - 1)) * (.75 + s.mood / 250) * canDo(s, j);
  q *= mod('sp') * dayMod() * (sk === 'tax' && isTa(s) ? 1.15 : 1) * (sk === 'acc' ? mod('ac') * (hasBr('chon') ? 1.1 : 1) : sk === 'tax' ? mod('tx') * (hasBr('hy') ? 1.1 : 1) : 1); if (sk === 'acc' && hasRoom('serv') && !mod('off', 0)) q *= 1 + (.25 + .08 * (roomLv('serv') - 1)) * (has('pixel') ? 2 : 1); if (s.id === 'keng' && sk === 'acc') q *= 1.2; if (s.id === 'non' && sk === 'tax') q *= 1.15; if (s.id === 'met' && sk === 'aud') q *= 1.25; return q;
}
function assign(s) { const busy = new Set(S.staff.map(o => o.job).filter(Boolean)); const L = S.jobs.filter(j => !busy.has(j.i) && jobReady(j) && canDo(s, j)); L.sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.due - b.due); s.job = L[0]?.i || null; }
function finish(j, s) {
  const k = JK[j.k], c = S.clients.find(o => o.id === j.c), q = cl(j.c); S.jobs.splice(S.jobs.indexOf(j), 1); if (!c) return;
  if (k.sk === 'acc' && s) { S.bkBy = S.bkBy || {}; const a = S.bkBy[j.c] = S.bkBy[j.c] || []; if (!a.includes(s.id)) a.push(s.id); }
  if (!j.late) { S.st.ok++; c.sat = clamp(c.sat + (has('fah') ? 4.5 : 3), 0, 100); addRep((.18 + q.s * .1) * (j.k === 'audit' && s?.id === 'gift' ? 2 : 1)); }
  if (s) { addXp(s, j.w * .9); s.bond += 1; }
  if (j.k === 'y50') S.st.y50++;
  if (k.m) { if (!S.jobs.some(o => o.c === j.c && o.g === j.g && JK[o.k].m)) bill(j.c, c.fee, 'ค่าทำบัญชีรายเดือน'); } else if (k.pay) bill(j.c, c.fee * k.pay, k.n);
  if (s) { let e = .2 - s.sk[{ acc: 0, tax: 1, aud: 2 }[k.sk]] * .014 - (hasRoom('arch') ? .06 : 0); if (has('jaew')) e *= .5; if (S.safe > S.day) e *= .4; if (rnd() < e) bubble({ t: 'fix', s: s.id, c: j.c, k: j.k }); }
  HOOK.fx('done', s?.id, j); HOOK.dirty();
}
const addRep = v => { S.rep = clamp(S.rep + (v > 0 ? v * (hasRoom('boss') ? 1.3 : 1) * (1.15 - S.rep / 140) : v), 0, 100); };
function addXp(s, v) { s.xp += v * (s.id === 'maprang' ? 1.6 : 1); const need = () => 22 + s.lv * 16; while (s.xp >= need() && s.lv < 12) { s.xp -= need(); s.lv++; const m = S.rooms[s.room]?.t, i = { acc: 0, tax: 1, aud: 2, recep: 3 }[m] ?? s.sk.indexOf(Math.max(...s.sk)); s.sk[i] = Math.min(12, s.sk[i] + 1); if (s.pay) s.pay = Math.round(s.pay * 1.05 / 100) * 100; HOOK.toast(`${stN(s.id)} เลื่อนเป็นระดับ ${s.lv} ทักษะ${Object.values(SK)[i]} +1`, 'up'); HOOK.fx('cheer', s.id); } }
const bubble = b => { if (S.bub.length > 9) return; b.i = S.nid++; b.x = (S.day | 0) + ({ coin: 7, heart: 60 }[b.t] || 14); S.bub.push(b); HOOK.dirty(); };
// วางบิล = ตั้งลูกหนี้ตามเกณฑ์คงค้าง ส่วน VAT งานบริการถึงกำหนดเมื่อรับชำระ (ม.78/1) จึงพักไว้ที่ภาษีขายรอเรียกเก็บ
function bill(c, a, d, ac = 4010, nm) { a = Math.round(a * (hasBr('pk') ? 1.05 : 1)); const v = Math.round(a * 7) / 100, b = { t: 'coin', c, a, a0: a, d, ar: 1, ac, nm }; post(`วางบิล${d} ${nm || cl(c).b}`, [[1120, a + v, 0], [ac, 0, a], [2135, 0, v]]); const n = S.bub.length; bubble(b); if (S.bub.length === n) collect(b); }
function collect(b) {
  S.st.col++; S.bub = S.bub.filter(o => o !== b); const n = b.a, v = Math.round(n * 7) / 100, w = b.nm ? (b.co ? n * .03 : 0) : INDIV.includes(b.c) ? 0 : n * .03, t = `รับชำระ${b.d} ${b.nm || cl(b.c).b}`;
  if (!b.ar) post(t, [[1010, n + v - w, 0], [1160, w, 0], [4010, 0, n], [2130, 0, v]]);
  else { const v0 = Math.round(b.a0 * 7) / 100; if (b.a0 > n) post(`ลดหนี้${b.d}`, [[b.ac || 4010, b.a0 - n, 0], [2135, v0 - v, 0], [1120, 0, b.a0 - n + v0 - v]]); post(t, [[1010, n + v - w, 0], [1160, w, 0], [1120, 0, n + v]]); post('ภาษีขายถึงกำหนดเมื่อรับชำระ', [[2135, v, 0], [2130, 0, v]]); }
  HOOK.fx('cash', n + v - w); return n + v - w;
}
function badDebt(b) { S.bub = S.bub.filter(o => o !== b); if (b?.ar) { const v = Math.round(b.a0 * 7) / 100; post(`ตัดหนี้สูญ ${b.nm || cl(b.c).b}`, [[5120, b.a0, 0], [2135, v, 0], [1120, 0, b.a0 + v]]); } }
function clientLeave(c, why) { S.clients = S.clients.filter(o => o !== c); S.jobs = S.jobs.filter(j => j.c !== c.id); S.staff.forEach(s => { if (!S.jobs.some(j => j.i === s.job)) s.job = null; }); S.bub = S.bub.filter(b => b.c !== c.id || b.t === 'coin'); addRep(-4); HOOK.toast(`${cl(c.id).b} ยกเลิกสัญญา ${why}`, 'bad'); }
// ---------- เวลา ----------
function step(dt) {
  const d0 = S.day | 0;
  for (const s of S.staff) {
    if (s.away) { s.job = null; s.en = Math.min(100, s.en + dt * 4); continue; } if (s.run) { msgStep(s, dt); continue; } const r = S.rooms[s.room], cf = Math.min(joy(r), 30);
    if (s.rest) { s.en += dt * (hasRoom('pantry') ? 30 + 8 * roomLv('pantry') : 15); if (s.en >= 95) { s.rest = 0; s.en = Math.min(100, s.en); } s.job = null; continue; }
    if (s.id === 'chai') { msgStep(s, dt); continue; }
    if (!r) { s.job = null; s.en = Math.min(100, s.en + dt * 5); continue; }
    if (s.en < 14) { s.rest = 1; s.job = null; continue; }
    let j = S.jobs.find(o => o.i === s.job); if (!j || !canDo(s, j)) { assign(s); j = S.jobs.find(o => o.i === s.job); }
    s.mood += (clamp(48 + (hasBr('cm') ? 6 : 0) + cf * 1.3 + (s.en - 50) * .15, 5, 100) - s.mood) * dt * .03;
    if (r.t === 'recep') { s.en -= dt * 2.5; addXp(s, dt * .5); continue; }
    if (j) { s.en -= dt * 5.5 * mod('dr') * (S.hol ? .25 : weekend(S.day | 0) ? .6 : 1.1) * (hasBr('annex') ? .9 : 1) * (1 - cf / 65) * (s.id === 'khun' ? .5 : 1); j.p += rate(s, j) * dt / j.w; if (j.p >= 1) { s.job = null; finish(j, s); } } else s.en = Math.min(100, s.en + dt * 4);
  }
  S.day += dt; for (let d = d0 + 1; d <= (S.day | 0); d++) newDay(d);
}
function advance(dt) { while (dt > 1e-6) { const q = Math.min(.2, dt); step(q); dt -= q; } }
function freeClients() { return CL.filter(c => !S.clients.some(o => o.id === c.id) && !S.leads.some(l => l.id === c.id)); }
function addLead(sizes, msg) { const L = freeClients().filter(c => sizes.includes(c.s)), A = L.length ? L : freeClients().filter(c => c.s <= Math.max(...sizes)); if (!A.length) return 0; const c = pick(A); S.leads.push({ id: c.id, x: (S.day | 0) + 25, f: 0 }); HOOK.toast(`${c.b} ${msg || 'สนใจใช้บริการ'}`, 'lead'); HOOK.dirty(); return 1; }
function newDay(n) {
  const D = dateOf(n), last = D.d === MD[D.m];
  if (D.d === 1) newMonth(D, n);
  for (const j of S.jobs) if (!j.late && n > j.due) { j.late = 1; S.st.late++; const c = S.clients.find(o => o.id === j.c), q = cl(j.c); if (c) c.sat = clamp(c.sat - 14, 0, 100); addRep(-1.6); const a = 500 * q.s * (has('ink') ? .5 : 1); spendRaw(a, 5060, `ชดเชยค่าปรับยื่นล่าช้า ${q.b}`); HOOK.toast(`${JK[j.k].n} ของ${q.b} เลยกำหนด ชดเชยค่าปรับ ${a} บาท`, 'bad'); }
  for (const c of [...S.clients]) if (c.sat < 15) clientLeave(c, 'เพราะไม่พอใจบริการ');
  for (const b of [...S.bub]) if (n > b.x) { if (b.t === 'coin') collect(b); else { S.bub.splice(S.bub.indexOf(b), 1); if (b.t === 'fix') { const c = S.clients.find(o => o.id === b.c); if (c) c.sat = clamp(c.sat - 7, 0, 100); HOOK.toast(`งานของ${cl(b.c).b} ผิดพลาดและไม่ได้แก้ ลูกค้าไม่พอใจ`, 'bad'); } } }
  for (const l of [...S.leads]) if (n > l.x) S.leads.splice(S.leads.indexOf(l), 1);
  for (const a of [...S.ads]) if (n >= a.e) { S.ads.splice(S.ads.indexOf(a), 1); const A = ADS.find(o => o.id === a.id); addLead(A.s) || HOOK.toast('แคมเปญจบแล้ว ยังไม่มีลูกค้าใหม่ที่เหมาะ', 'info'); if (A.id === 'semi') { addRep(4); addLead(A.s); } }
  // คนต้อนรับพาลูกค้ามา / ลูกค้าบอกต่อ
  const rc = S.staff.find(s => S.rooms[s.room]?.t === 'recep' && !s.rest); if (S.leads.length < 5) { if (rc && rnd() < .007 * rc.sk[3] * mod('ld') * (hasBr('kk') ? 1.4 : 1)) addLead(S.rep > 45 ? [1, 2, 3] : S.rep > 20 ? [1, 2] : [1], 'แวะมาถามที่เคาน์เตอร์'); if (rnd() < S.clients.filter(c => c.sat > 85).length * .003) addLead([1, 2, 3], 'มาเพราะมีคนบอกต่อ'); }
  if (hasRoom('train')) for (const s of S.staff) addXp(s, .35 * roomLv('train'));
  if (hasRoom('boss')) addRep(.05);
  for (const s of S.staff) { if (s.room) s.bond += .35; if (s.id !== 'hero' && !s.heart && s.bond > 22 && !S.bub.some(b => b.s === s.id && b.t === 'heart')) bubble({ t: 'heart', s: s.id }); if (s.id !== 'hero' && s.mood < 12) { s.un = (s.un || 0) + 1; if (s.un > 12) { fire(s.id); HOOK.toast(`${stN(s.id)} ลาออก เพราะเหนื่อยเกินไป`, 'bad'); } } else s.un = 0; }
  if (S.clients.length && n % 5 === 0 && S.bub.filter(b => ['quiz', 'bills', 'recon'].includes(b.t)).length < 2) { const s = pick(S.staff.filter(s => s.room)) || S.staff[0], c = pick(S.clients), vt = S.clients.filter(c => cl(c.id).vat); const z = rnd(); if (z < .28 && vt.length) bubble({ t: 'bills', s: s.id, c: pick(vt).id }); else if (z < .48 && vt.length) bubble({ t: 'recon', s: s.id, c: pick(vt).id }); else bubble({ t: 'quiz', s: s.id, c: c.id }); }
  officeDay(n); lifeDay(n); sitDay(n); crDay(n); misDay(n); if (S.clients.length && n % 9 === 2 && !S.bub.some(b => b.t === 'help')) { const h = rnd() * HELP.length | 0; bubble({ t: 'help', k: HFK[h], h }); };
  if (--S.ev <= 0 && S.clients.length > 1) { S.ev = 11 + rnd() * 7 | 0; const z = rnd() < .72 ? nextScene() : -1; if (z >= 0) { HOOK.scene({ ...SCN[z], sc: 1 }); return dayEnd(D, last); } const L = EV.map((e, i) => i).filter(i => (!STAFF[EV[i][0]] || has(EV[i][0])) && i !== S.lastEv); if (L.length) HOOK.event(S.lastEv = pick(L)); }
  dayEnd(D, last);
}
function dayEnd(D, last) {
  if (D.d === 15 && S.led[2150] < 0) post('นำส่งเงินสมทบประกันสังคม สปส.1-10', [[2150, -S.led[2150], 0], [1010, 0, -S.led[2150]]]);
  if (D.d === 23 && S.led[2140] < 0) post('นำส่ง ภ.พ.30 ของสำนักงาน', [[2140, -S.led[2140], 0], [1010, 0, -S.led[2140]]]);
  taxDay(D); if (last) monthEnd(D);
  checkStory(); HOOK.dirty();
}
function newMonth(D, n) {
  const pm = (D.m + 11) % 12, g = 'm' + D.y + '-' + D.m;
  for (const c of S.clients) { const q = cl(c.id); addJob(c.id, 'wht', n + 14, g); addJob(c.id, 'bk', n + 18, g); if (q.vat) addJob(c.id, 'vat', n + 22, g); const iv = INDIV.includes(c.id); if (D.m === 7) iv ? addJob(c.id, 'p94', dayOf(8, 9, D.y), 'h' + D.y) : addJob(c.id, 'p51', dayOf(8, 8, D.y), 'h' + D.y); if (D.m === 0) { if (iv) addJob(c.id, 'p90', dayOf(8, 3, D.y), 'y' + D.y); else { addJob(c.id, 'close', dayOf(31, 2, D.y), 'y' + D.y); addJob(c.id, 'audit', dayOf(25, 3, D.y), 'y' + D.y); addJob(c.id, 'y50', dayOf(30, 4, D.y), 'y' + D.y); } } }
  if (S.clients.length) HOOK.toast(`เริ่มงานเดือนภาษี ${MON[pm]} ของลูกค้า ${S.clients.length} ราย`, 'info'); refreshCand();
}
const candPool = () => Object.keys(STAFF).filter(id => !has(id) && (!STAFF[id].lock || S.ch >= STAFF[id].lock));
function refreshCand() { const P = candPool().sort(() => rnd() - .5); const need = S.ch >= 3 && !S.staff.some(s => isCpa(s)) ? P.filter(i => STAFF[i].cpa).slice(0, 1) : []; if (S.ch >= 4 && P.includes('ink')) need.push('ink'); S.cand = [...new Set([...need, ...P])].slice(0, 3); }
function monthEnd(D) {
  const M = MON[D.m] + ' ' + D.y; let sal = 0, ss = 0; for (const s of S.staff) if (s.pay) { sal += s.pay; ss += Math.min(s.pay, 17500) * .05; }
  if (sal) { post(`จ่ายเงินเดือน ${M}`, [[5010, sal, 0], [1010, 0, sal - ss], [2150, 0, ss]]); post(`เงินสมทบส่วนนายจ้าง ${M}`, [[5020, ss, 0], [2150, 0, ss]]); }
  buy(1800 + S.floors * 900 + S.staff.length * 350, 5040, `ค่าน้ำไฟและอินเทอร์เน็ต ${M}`);
  const dep = (S.led[1610] || 0) / 240 + (S.led[1620] || 0) / 60; if (dep) post(`ค่าเสื่อมราคา ${M}`, [[5070, dep, 0], [1690, 0, dep]]);
  brMonth(M); if (D.m === 11) fyAdj(D);
  if (S.led[2200] < 0) spendRaw(-S.led[2200] * eco('int'), 5090, `ดอกเบี้ยเงินกู้ ${M}`);
  const out = -(S.led[2130] || 0), inp = S.led[1150] || 0, use = Math.min(out, inp); if (out > 0) post(`ปิดภาษีซื้อภาษีขาย ${M}`, [[2130, out, 0], [1150, 0, use], [2140, 0, out - use]]);
  let rev = 0, exp = 0; for (const a in S.pl) a < 5000 ? rev -= S.pl[a] : exp += S.pl[a]; S.hist.push({ m: MON[D.m], y: D.y, rev, exp, pl: { ...S.pl }, n: S.clients.length, g: monthGrade(rev, exp) }); if (S.hist.length > 24) S.hist.shift(); S.lastPl = { M, ...S.pl }; S.pl = {}; if (D.m === 11) fyClose(D);
  if (cash() < 0) { const a = Math.max(eco('loan'), Math.ceil((-cash() + eco('loan') / 2) / 10000) * 10000); loan(a); HOOK.toast(`เงินสดติดลบ ครูบรรจงช่วยหาเงินกู้ให้ ${a.toLocaleString('en-US')} บาท ดอกเบี้ย ${+(eco('int') * 100).toFixed(1)}% ต่อเดือน`, 'bad'); }
  HOOK.fx('month', M, rev, exp);
}
const loan = a => post('รับเงินกู้ยืมฉุกเฉิน', [[1010, a, 0], [2200, 0, a]]);
function repay(a) { a = Math.min(a, -(S.led[2200] || 0), Math.max(0, cash())); if (a > 0) post('ชำระคืนเงินกู้', [[2200, a, 0], [1010, 0, a]]); }
// ---------- คำสั่งผู้เล่น ----------
const floorCost = () => 55000 + S.floors * 35000;
function buildRoom(k, t) { if (cash() < ROOMS[t].cost || S.rooms[k]) return 0; buy(ROOMS[t].cost, 1610, `ต่อเติม${ROOMS[t].n}`); S.rooms[k] = { t, lv: 1, w: ROOMS[t].wall, f: ROOMS[t].fl, d: [null, null, null] }; consAdd('room', k, Object.keys(S.rooms).length < 3 ? 1 : 3); return 1; }
function upRoom(k) { const r = S.rooms[k], c = upCost(r); if (r.lv > 2 || cash() < c) return 0; buy(c, 1610, `ปรับปรุง${ROOMS[r.t].n}`); r.lv++; return 1; }
const upCost = r => Math.round((ROOMS[r.t].cost || 30000) * .7 * r.lv / 500) * 500;
function addFloor() { const c = floorCost(); if (S.floors > 5 || consOf('floor') || cash() < c) return 0; buy(c, 1610, `ต่อเติมอาคารชั้น ${S.floors + 1}`); S.floors++; consAdd('floor', S.floors - 1, 9); return 1; }
const seatFree = k => S.rooms[k].cs ? 0 : ROOMS[S.rooms[k].t].cap - S.staff.filter(s => s.room === k).length;
function autoSeat(s) { if (s.id === 'chai') return; const need = isCpa(s) ? ['aud'] : [], ord = ['acc', 'tax', 'aud', 'svc'].map((k, i) => [k === 'svc' ? 'recep' : k, s.sk[i]]).sort((a, b) => b[1] - a[1]).map(a => a[0]).filter(t => t !== 'aud' || isCpa(s)); for (const t of s.id === 'hero' ? ['acc', 'tax', 'recep'] : [...need, ...ord]) for (const k in S.rooms) if (S.rooms[k].t === t && seatFree(k) > 0) { s.room = k; return; } }
function hire(id) { const s = mkStaff(id, STAFF[id].sk); s.jn = S.day | 0; S.staff.push(s); S.cand = S.cand.filter(c => c !== id); autoSeat(s); return s; }
function fire(id) { const w = S.staff.find(s => s.id === id); if (w) w.away = null; S.staff = S.staff.filter(s => s.id !== id); S.bub = S.bub.filter(b => b.s !== id); }
function pitchChance(l, ok, price) { const c = cl(l.id); return clamp(.22 + ok * .24 + (hasRoom('meet') ? .1 : 0) + S.rep / 260 + (has('tiger') ? .15 : 0) + [.15, 0, -.2][price] - (c.s - 1) * .09 + (c.s > 2 && hasRoom('boss') ? .15 : 0), .05, .97); }
function sign(l, price) { const c = cl(l.id); S.leads = S.leads.filter(o => o !== l); S.clients.push({ id: c.id, sat: 62, fee: Math.round(FEE[c.s] * [.88, 1, 1.15][price] / 100) * 100, since: S.day | 0 }); addJob(c.id, 'setup', (S.day | 0) + 16, 's' + S.day); addRep(.8); S.st.sg++; checkStory(); }
function outsource(j) { const c = S.clients.find(o => o.id === j.c), a = Math.round(c.fee * 1.1); if (cash() < a) return 0; buy(a, 5050, `จ้างผู้สอบบัญชีภายนอก ${cl(j.c).b}`); finish(j, null); return 1; }
function effect(e) { if (e.c > 0) post('รายรับจากเหตุการณ์', [[1010, e.c, 0], [4020, 0, e.c]]); if (e.c < 0) spendRaw(-e.c, 5100, 'ค่าใช้จ่ายจากเหตุการณ์'); if (e.r) addRep(e.r); if (e.e) S.eth = clamp(S.eth + e.e, 0, 100); if (e.m) S.staff.forEach(s => s.mood = clamp(s.mood + e.m, 0, 100)); if (e.s) S.clients.forEach(c => c.sat = clamp(c.sat + e.s, 0, 100)); if (e.flag) S.flags[e.flag] = 1; HOOK.dirty(); }
function reward(b, good, tot) { // ผลจากมินิเกม
  const c = S.clients.find(o => o.id === b.c), r = good / tot; S.st.q += good; S.st.qn += tot; S.bub = S.bub.filter(o => o !== b);
  if (c) c.sat = clamp(c.sat + (r >= .6 ? 4 : -4), 0, 100); if (r >= .6) { addRep(.8); S.st.mg++; } const j = S.jobs.filter(j => j.c === b.c).sort((a, z) => a.due - z.due)[0]; if (j && r >= .6) j.p = Math.min(.98, j.p + .5 * r); const s = S.staff.find(s => s.id === b.s); if (s) addXp(s, 5 * r); checkStory(); return r >= .6;
}
const chapDone = () => { const C = CH[S.ch]; return C && !C.end && S.seen.includes(S.ch) && C.goals.every(g => g[1](S) >= g[2]); };
function checkStory() { misCheck(); if (chapDone()) { S.ch++; post(`ครูบรรจงมอบเงินสนับสนุน จบบท ${CH[S.ch - 1].n}`, [[1010, prize(S.ch), 0], [3010, 0, prize(S.ch)]]); refreshCand(); } if (CH[S.ch] && !S.seen.includes(S.ch)) HOOK.story(S.ch); }
