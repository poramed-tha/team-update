/* ธารภาษี: เครื่องคำนวณภาษี (ไม่แตะหน้าจอ) ใช้ได้ทั้งเบราว์เซอร์และ node
   ตัวเลขทางกฎหมายทั้งหมดอยู่ใน LAW ที่เดียว เมื่อกฎหมายเปลี่ยนให้แก้ตรงนี้ */
const LAW = {
  asOf: '28 ธ.ค. 2569', taxYear: 2569,
  pit: [[150000, 0], [300000, .05], [500000, .10], [750000, .15], [1000000, .20], [2000000, .25], [5000000, .30], [Infinity, .35]],
  sme: { capital: 5e6, revenue: 30e6, steps: [[300000, 0], [3000000, .15], [Infinity, .20]] },
  cit: .20, dividendWht: .10, vat: .07, vatUntil: '30 ก.ย. 2570',
  onlineDays: 8, onlineUntil: '2027-01-31',      // ประกาศ กค. ขยายเวลายื่นทางอินเทอร์เน็ต
  eWht: .01, eWhtUntil: '2027-12-31',
  entertain: { pct: .003, max: 10e6 }, charity: .02, retireCap: 500000,
  sso: 10500, surcharge: .015
};
const n0 = v => { const x = typeof v === 'string' ? +v.replace(/,/g, '') : +v; return isFinite(x) ? x : 0; };
const pos = v => Math.max(0, n0(v));
const r2 = v => Math.sign(v) * Math.round((Math.abs(v) + 1e-9) * 100) / 100;

/* ภาษีขั้นบันได คืนรายละเอียดแต่ละขั้น */
function ladder(net, steps) {
  let lo = 0, tax = 0, rate = 0; const rows = [];
  for (const [hi, r] of steps) {
    const amt = Math.max(0, Math.min(net, hi) - lo);
    rows.push({ lo, hi, rate: r, amt, tax: amt * r, fill: hi === Infinity ? Math.min(1, amt / 5e6) : amt / (hi - lo) });
    if (net > lo) rate = r;
    tax += amt * r; lo = hi;
  }
  return { tax, rate, rows };
}

/* เงินได้พึงประเมิน: pct = เหมา, cap = เพดานเหมา, actual = เลือกตามจริงได้ */
const INCOME = [
  { k: 'i1', m: '40(1)', t: 'เงินเดือน โบนัส', pct: .5 },
  { k: 'i2', m: '40(2)', t: 'รับจ้าง ค่านายหน้า เบี้ยประชุม', pct: .5 },
  { k: 'i5', m: '40(5)', t: 'ค่าเช่าอาคาร บ้าน', pct: .3, actual: 1 },
  { k: 'i6m', m: '40(6)', t: 'วิชาชีพอิสระ: ประกอบโรคศิลปะ', pct: .6, actual: 1 },
  { k: 'i6', m: '40(6)', t: 'วิชาชีพอิสระ: บัญชี กฎหมาย วิศวกรรม สถาปัตย์ ประณีตศิลป์', pct: .3, actual: 1 },
  { k: 'i7', m: '40(7)', t: 'รับเหมาทั้งแรงงานและของ', pct: .6, actual: 1 },
  { k: 'i8', m: '40(8)', t: 'ค้าขาย บริการ ขายออนไลน์', pct: .6, actual: 1 }
];

/* ค่าลดหย่อน: cap = เพดานบาท, pct = เพดาน % ของเงินได้, g = กลุ่มเพดานร่วม */
const DEDUCT = [
  { k: 'life', t: 'เบี้ยประกันชีวิต', cap: 1e5, g: 'ins' },
  { k: 'health', t: 'เบี้ยประกันสุขภาพตนเอง', cap: 25000, g: 'ins' },
  { k: 'phealth', t: 'ประกันสุขภาพบิดามารดา', cap: 15000 },
  { k: 'sso', t: 'ประกันสังคม', cap: LAW.sso },
  { k: 'rmf', t: 'กองทุน RMF', cap: 5e5, pct: .3, g: 'ret' },
  { k: 'pvd', t: 'กองทุนสำรองเลี้ยงชีพ', cap: 5e5, pct: .15, wage: 1, g: 'ret' },
  { k: 'pension', t: 'ประกันชีวิตแบบบำนาญ', cap: 2e5, pct: .15, g: 'ret' },
  { k: 'nsf', t: 'กองทุนการออมแห่งชาติ', cap: 30000, g: 'ret' },
  { k: 'esg', t: 'กองทุน Thai ESG', cap: 3e5, pct: .3 },
  { k: 'home', t: 'ดอกเบี้ยกู้ซื้อบ้าน', cap: 1e5 }
];

function calcPIT(p) {
  const d = p.ded || {}, inc = p.inc || {}, fam = p.fam || {};
  const lines = INCOME.map(x => {
    const amt = pos(inc[x.k]), real = x.actual && p.mode && p.mode[x.k] === 'actual';
    return { ...x, amt, real, exp: real ? Math.min(amt, pos(p.act && p.act[x.k])) : amt * x.pct };
  });
  const w = lines[0].exp + lines[1].exp;             // 40(1)+(2) รวมกันไม่เกิน 100,000
  if (w > 1e5) { lines[0].exp *= 1e5 / w; lines[1].exp *= 1e5 / w; }
  const gross = lines.reduce((s, x) => s + x.amt, 0), expense = lines.reduce((s, x) => s + x.exp, 0);
  const wage = lines[0].amt;
  const family = [
    ['ส่วนตัว', 60000], ['คู่สมรสไม่มีเงินได้', fam.spouse ? 60000 : 0],
    ['บุตร', 30000 * Math.floor(pos(fam.kids)) + 60000 * Math.floor(pos(fam.kids61))],
    ['อุปการะบิดามารดา', 30000 * Math.min(4, Math.floor(pos(fam.parents)))],
    ['อุปการะคนพิการ', 60000 * Math.floor(pos(fam.disabled))],
    ['ฝากครรภ์และคลอดบุตร', Math.min(60000 * Math.max(1, Math.floor(pos(fam.preg) || 1)), pos(fam.birth))]
  ];
  let ins = 1e5, ret = LAW.retireCap; const used = {}, room = {}, limit = {};
  for (const x of DEDUCT) {
    let c = Math.min(x.cap, x.pct ? x.pct * (x.wage ? wage : gross) : Infinity);
    limit[x.k] = c;
    if (x.g === 'ins') c = Math.min(c, ins); if (x.g === 'ret') c = Math.min(c, ret);
    used[x.k] = Math.min(pos(d[x.k]), c);
    if (x.g === 'ins') ins -= used[x.k]; if (x.g === 'ret') ret -= used[x.k];
  }
  for (const x of DEDUCT) {
    const left = limit[x.k] - used[x.k];
    room[x.k] = Math.max(0, x.g === 'ins' ? Math.min(left, ins) : x.g === 'ret' ? Math.min(left, ret) : left);
  }
  const famSum = family.reduce((s, x) => s + x[1], 0), dedSum = Object.values(used).reduce((a, b) => a + b, 0);
  let net = Math.max(0, gross - expense - famSum - dedSum);
  const edu = Math.min(pos(d.edu) * 2, net * .1); net -= edu;      // บริจาคการศึกษา กีฬา รพ.รัฐ 2 เท่า
  const give = Math.min(pos(d.give), net * .1); net -= give;       // บริจาคทั่วไป
  const L = ladder(net, LAW.pit);
  const other = gross - wage;                                       // วิธีเงินได้พึงประเมิน 0.5% ม.48(2)
  let alt = other >= 120000 ? other * .005 : 0; if (alt <= 5000) alt = 0;
  const tax = Math.max(L.tax, alt), paid = pos(p.wht) + pos(p.pnd94);
  return { gross, expense, lines, family: family.filter(x => x[1]), famSum, used, room, limit, dedSum, edu, give, net,
    ladder: L, alt, method: alt > L.tax ? 'gross' : 'net', tax, rate: L.rate, eff: gross ? tax / gross : 0, paid, due: tax - paid };
}

/* จัดอันดับทางเลือกลดภาษีที่ยังมีสิทธิ์เหลือ โดยคำนวณภาษีใหม่จริงทุกทางเลือก */
const PLAN = {
  esg: 'ถือ 5 ปีนับวันชนวัน', rmf: 'ถือถึงอายุ 55 และไม่น้อยกว่า 5 ปี', pension: 'รับบำนาญตั้งแต่อายุ 55',
  life: 'กรมธรรม์ 10 ปีขึ้นไป', health: 'คุ้มครองปีต่อปี', nsf: 'เฉพาะผู้มีสิทธิสมาชิก กอช.'
};
function planPIT(p, budget) {
  const base = calcPIT(p), out = [];
  for (const k in PLAN) {
    let put = Math.min(base.room[k], budget == null ? Infinity : budget); if (put < 1) continue;
    const at = v => calcPIT({ ...p, ded: { ...p.ded, [k]: base.used[k] + v } }).tax, t = at(put);
    // ใส่ถึงจุดที่ภาษีต่ำสุดก็พอ ไม่เสนอให้จ่ายเกินจำเป็น
    if (t < base.tax && at(put - 1) === t) { let lo = 0, hi = put; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (at(m) === t) hi = m; else lo = m; } put = hi; }
    if (base.tax - t > 0) out.push({ k, t: DEDUCT.find(x => x.k === k).t, put, to: base.used[k] + put, save: base.tax - t, note: PLAN[k] });
  }
  return out.sort((a, b) => b.save / b.put - a.save / a.put || b.save - a.save);
}

function citTax(net, capital, revenue) {
  const sme = pos(capital) <= LAW.sme.capital && pos(revenue) <= LAW.sme.revenue;
  const L = ladder(Math.max(0, net), sme ? LAW.sme.steps : [[Infinity, LAW.cit]]);
  return { sme, tax: L.tax, rows: L.rows };
}
function calcCIT(c) {
  const rev = pos(c.revenue), oth = pos(c.other), book = rev + oth - pos(c.expense);
  const entCap = Math.min(LAW.entertain.max, LAW.entertain.pct * Math.max(rev, pos(c.capital)));
  const adds = [
    ['ค่ารับรองส่วนเกิน', Math.max(0, pos(c.entertain) - entCap), 'ม.65 ตรี(4), กฎกระทรวง 143'],
    ['ค่าปรับ เงินเพิ่ม เบี้ยปรับภาษีอากร', pos(c.fines), 'ม.65 ตรี(6)'],
    ['รายจ่ายพิสูจน์ผู้รับไม่ได้ หรือไม่มีเอกสาร', pos(c.nodoc), 'ม.65 ตรี(9)(18)'],
    ['สำรองและประมาณการหนี้สิน', pos(c.reserve), 'ม.65 ตรี(1)'],
    ['ค่าเสื่อมราคาเกินอัตรา หรือรถยนต์นั่งเกิน 1 ล้านบาท', pos(c.dep), 'พ.ร.ฎ. 145, 315'],
    ['รายจ่ายส่วนตัว หรือไม่เกี่ยวกับกิจการ', pos(c.personal), 'ม.65 ตรี(3)(13)']
  ];
  const subs = [
    ['เงินปันผลที่ได้รับยกเว้น', pos(c.divexempt), 'ม.65 ทวิ(10)'],
    ['รายจ่ายหักเพิ่ม (อบรม วิจัย จ้างคนพิการ ฯลฯ)', pos(c.extra), 'พ.ร.ฎ. ที่เกี่ยวข้อง']
  ];
  const don = pos(c.donation);
  const before = book + adds.reduce((s, x) => s + x[1], 0) - subs.reduce((s, x) => s + x[1], 0) + don;
  const loss = Math.min(Math.max(0, before), pos(c.loss));
  const donCap = Math.max(0, before - loss) * LAW.charity, donOver = Math.max(0, don - donCap);
  adds.push(['เงินบริจาคการกุศลส่วนเกิน 2%', donOver, 'ม.65 ตรี(3)']);
  const net = before - loss - Math.min(don, donCap);
  const T = citTax(net, c.capital, rev);
  const paid = pos(c.pnd51paid) + pos(c.wht);
  /* ตรวจประมาณการ ภ.ง.ด.51: ม.67 ทวิ, 67 ตรี */
  const est = pos(c.est51), h = v => citTax(v, c.capital, rev).tax / 2;
  const low = est > 0 && net > 0 ? Math.max(0, (net - est) / net) : 0;
  const short = Math.max(0, h(net) - h(est));
  return { rev, book, adds, subs, entCap, donCap, loss, net, sme: T.sme, rows: T.rows, tax: T.tax, paid, due: T.tax - paid,
    eff: book > 0 ? T.tax / book : 0, est, low, over25: low > .25, short, sur51: low > .25 ? short * .2 : 0 };
}

/* บุคคล หรือ นิติบุคคล */
function compareForm(o, salary) {
  const rev = pos(o.revenue), exp = pos(o.expense), allow = pos(o.allow), comp = pos(o.compliance);
  const mk = (inc, exp2) => { const net = Math.max(0, inc - exp2 - 60000 - allow); return ladder(net, LAW.pit).tax; };
  const ex = o.person === 'actual' ? exp : rev * .6;
  const alt = rev * .005 > 5000 && rev >= 120000 ? rev * .005 : 0;
  const person = Math.max(mk(rev, ex), alt);
  const profitPool = rev - exp - comp;
  const run = s => {
    const p = profitPool - s, cit = citTax(p, o.capital || 1e6, rev).tax, div = Math.max(0, p - cit) * (o.payout == null ? 1 : o.payout) * LAW.dividendWht;
    const pit = mk(s, Math.min(1e5, s * .5));
    return { salary: s, profit: p, cit, div, pit, comp, total: cit + div + pit + comp };
  };
  let best = run(0);
  if (salary == null) { const top = Math.max(0, profitPool); for (let i = 1; i <= 240; i++) { const r = run(Math.floor(top * i / 240 / 12000) * 12000); if (r.total < best.total - .5) best = r; } }
  else best = run(Math.min(pos(salary), Math.max(0, profitPool)));
  return { person, personNet: rev - exp - person, company: best, companyNet: rev - exp - best.total };
}

/* ภาษีหัก ณ ที่จ่าย: co = ผู้รับนิติบุคคล, pe = ผู้รับบุคคลธรรมดา, null = ไม่ใช่อัตราคงที่ */
const WHT = [
  { k: 'service', t: 'ค่าบริการ จ้างทำของ รับเหมา', co: .03, pe: .03, e: 1, acc: 'ค่าบริการ', note: 'บุคคลธรรมดา ใช้กับเงินได้ ม.40(7)(8) ถ้าเป็นการรับจ้าง ม.40(2) ให้หักอัตราก้าวหน้าใน ภ.ง.ด.1' },
  { k: 'prof', t: 'วิชาชีพอิสระ (บัญชี กฎหมาย ฯลฯ)', co: .03, pe: .03, e: 1, acc: 'ค่าวิชาชีพ' },
  { k: 'rent', t: 'ค่าเช่าอาคาร รถ เครื่องจักร', co: .05, pe: .05, e: 1, acc: 'ค่าเช่า' },
  { k: 'ad', t: 'ค่าโฆษณา', co: .02, pe: .02, e: 1, acc: 'ค่าโฆษณา' },
  { k: 'transport', t: 'ค่าขนส่ง (ไม่ใช่ขนส่งสาธารณะ)', co: .01, pe: .01, acc: 'ค่าขนส่ง', note: 'การให้บริการขนส่งในราชอาณาจักรโดยทั่วไปได้รับยกเว้น VAT ม.81(1)(ณ)' },
  { k: 'insure', t: 'เบี้ยประกันวินาศภัย', co: .01, pe: null, acc: 'ค่าเบี้ยประกัน' },
  { k: 'prize', t: 'รางวัลประกวด แข่งขัน ชิงโชค', co: .05, pe: .05, e: 1, acc: 'ค่ารางวัล' },
  { k: 'promo', t: 'ส่วนลด ส่งเสริมการขาย', co: .03, pe: .03, e: 1, acc: 'ค่าส่งเสริมการขาย' },
  { k: 'interest', t: 'ดอกเบี้ยเงินกู้', co: .01, pe: .15, acc: 'ดอกเบี้ยจ่าย', note: 'ผู้รับที่เป็นธนาคารมีข้อยกเว้นเฉพาะ ควรตรวจ ท.ป.4/2528' },
  { k: 'dividend', t: 'เงินปันผล', co: .10, pe: .10, acc: 'เงินปันผลจ่าย', note: 'ผู้รับนิติบุคคลอาจได้ยกเว้นตาม ม.65 ทวิ(10)' },
  { k: 'royalty', t: 'ค่าสิทธิ ลิขสิทธิ์', co: .03, pe: null, acc: 'ค่าสิทธิ', note: 'ผู้รับบุคคลธรรมดาใช้อัตราก้าวหน้า ม.50(2)' },
  { k: 'foreign', t: 'จ่ายต่างประเทศ: ค่าสิทธิ ดอกเบี้ย บริการ (ม.70)', co: .15, pe: null, acc: 'ค่าบริการต่างประเทศ', form: 'ภ.ง.ด.54', note: 'ตรวจอนุสัญญาภาษีซ้อนก่อนหัก และพิจารณานำส่ง ภ.พ.36' }
];
function calcWHT(o) {
  const x = WHT.find(w => w.k === o.type) || WHT[0], base = x[o.payee === 'pe' ? 'pe' : 'co'];
  const amt = pos(o.amount), ok = base != null;
  let rate = ok ? base : 0; if (o.ewht && x.e) rate = Math.min(rate, LAW.eWht);
  let gross = amt, tax;
  if (o.mode === 'always') gross = amt / (1 - rate);              // ออกให้ตลอดไป
  else if (o.mode === 'once') gross = amt + amt * rate;           // ออกให้ครั้งเดียว
  gross = r2(gross); tax = r2(gross * rate);
  const vat = o.vat ? r2((o.mode && o.mode !== 'deduct' ? amt : gross) * LAW.vat) : 0;
  const pay = r2(o.mode && o.mode !== 'deduct' ? amt + vat : amt + vat - tax);
  return { x, ok, rate, gross, tax, vat, pay, form: x.form || (o.payee === 'pe' ? (x.k === 'interest' || x.k === 'dividend' || x.k === 'royalty' ? 'ภ.ง.ด.2' : 'ภ.ง.ด.3') : 'ภ.ง.ด.53'), under: amt > 0 && amt < 1000 && x.k !== 'foreign' };
}

/* เลขประจำตัวผู้เสียภาษี 13 หลัก */
function tinCheck(d12) { let s = 0; for (let i = 0; i < 12; i++) s += +d12[i] * (13 - i); return (11 - s % 11) % 10; }
const tinOK = t => { t = String(t || '').replace(/\D/g, ''); return t.length === 13 && tinCheck(t) === +t[12]; };

/* ตรวจเอกสาร VAT: คืนรายการข้อสังเกตต่อใบ */
const monthsBetween = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + (+b.slice(5, 7) - +a.slice(5, 7));
function auditVat(docs) {
  const seen = {}, flags = {};
  for (const d of docs) {
    const f = []; const key = [d.kind, String(d.tin).replace(/\D/g, ''), String(d.no).trim().toLowerCase()].join('|');
    const credit = n0(d.base) < 0;
    if (d.no && seen[key]) { f.push(['bad', 'เลขที่ใบกำกับซ้ำ']); (flags[seen[key]] ||= []).push(['bad', 'เลขที่ใบกำกับซ้ำ']); } else seen[key] = d.id;
    if (Math.abs(r2(n0(d.base) * LAW.vat) - n0(d.vat)) > .5 && !d.zero) f.push(['bad', 'VAT ไม่เท่ากับ 7% ของฐาน']);
    if (d.kind === 'in' && !tinOK(d.tin)) f.push(['bad', 'เลขผู้เสียภาษีผู้ขายไม่ถูกต้อง']);
    const m = d.period || String(d.date).slice(0, 7);
    if (d.kind === 'in' && monthsBetween(String(d.date), m + '-01') > 6) f.push(['bad', 'เกิน 6 เดือน ใช้เครดิตไม่ได้']);
    else if (d.kind === 'in' && m !== String(d.date).slice(0, 7)) f.push(['info', 'ใช้สิทธิ์ข้ามเดือน']);
    if (d.kind === 'in' && d.noclaim) f.push(['info', 'ภาษีซื้อต้องห้าม ม.82/5']);
    if (credit) f.push(['info', 'ใบลดหนี้']);
    if (f.length) (flags[d.id] ||= []).push(...f);
  }
  return flags;
}
function pp30(docs, month, carry) {
  const m = docs.filter(d => (d.period || String(d.date).slice(0, 7)) === month);
  const sum = (k, f, ok = () => 1) => r2(m.filter(d => d.kind === k && ok(d)).reduce((s, d) => s + n0(d[f]), 0));
  const sales = sum('out', 'base'), out = sum('out', 'vat'), buys = sum('in', 'base', d => !d.noclaim), inn = sum('in', 'vat', d => !d.noclaim), ban = sum('in', 'vat', d => d.noclaim);
  const net = r2(out - inn);
  return { docs: m, sales, out, buys, in: inn, ban, net, due: r2(net - pos(carry)) };
}

/* เงินเพิ่ม เบี้ยปรับ กรณียื่นเพิ่มเติมเองก่อนถูกตรวจ */
function lateVat(tax, days, neverFiled) {
  tax = pos(tax); days = Math.max(0, Math.floor(n0(days)));
  const months = Math.ceil(days / 30), sur = Math.min(tax, tax * LAW.surcharge * months);
  const k = !days ? 0 : days <= 15 ? .02 : days <= 30 ? .05 : days <= 60 ? .10 : .20;
  const fine = tax * (neverFiled ? 2 : 1) * k;
  return { months, sur: r2(sur), k, fine: r2(fine), total: r2(tax + sur + fine) };
}

/* ปฏิทินภาษี: เลื่อนวันหยุดเสาร์อาทิตย์ (ป.พ.พ. ม.193/8) ยังไม่รวมวันหยุดนักขัตฤกษ์ */
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const shift = d => { d = new Date(d); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return d; };
function deadlines(c, y) {              // y = ค.ศ. ของปีปฏิทินที่แสดง
  const out = [], co = c.type === 'co';
  const add = (dt, form, t, online = true, law = '') => {
    const paper = shift(dt), plus = new Date(dt); plus.setDate(plus.getDate() + LAW.onlineDays);
    const covered = online && iso(dt) <= LAW.onlineUntil && iso(plus) <= LAW.onlineUntil;
    const due = covered ? shift(plus) : paper;
    if (due.getFullYear() !== y && paper.getFullYear() !== y) return;
    out.push({ id: form + '|' + iso(dt), form, t, paper: iso(paper), due: iso(due), online: covered, maybe: online && !covered ? iso(shift(plus)) : '', law });
  };
  for (let m = 0; m < 12; m++) {
    const prev = new Date(y, m - 1, 1).toLocaleDateString('th-TH', { month: 'short' });
    if (co) {
      add(new Date(y, m, 7), 'ภ.ง.ด.1, 3, 53, 54', 'ภาษีหัก ณ ที่จ่ายเดือน ' + prev, true, 'ม.52, 59, 70');
      add(new Date(y, m, 15), 'สปส.1-10', 'เงินสมทบประกันสังคมเดือน ' + prev, false, 'พ.ร.บ.ประกันสังคม ม.47');
    }
    if (c.vat) {
      add(new Date(y, m, 15), 'ภ.พ.30', 'ภาษีมูลค่าเพิ่มเดือน ' + prev, true, 'ม.83');
      if (co) add(new Date(y, m, 7), 'ภ.พ.36', 'VAT จ่ายผู้ประกอบการต่างประเทศเดือน ' + prev + ' (ถ้ามี)', true, 'ม.83/6');
    }
  }
  if (co) {
    const fm = +(c.fye || 12);          // เดือนสิ้นรอบบัญชี
    for (const yy of [y - 1, y]) {
      const end = new Date(yy, fm, 0), a = new Date(end); a.setDate(a.getDate() + 150);
      add(a, 'ภ.ง.ด.50', 'ภาษีนิติบุคคลรอบสิ้นสุด ' + end.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' }), true, 'ม.68, 69');
      add(new Date(yy, fm + 4, 0), 'ประชุมสามัญผู้ถือหุ้น', 'อนุมัติงบการเงิน แล้วนำส่งงบใน 1 เดือน (บอจ.5 ใน 14 วัน)', false, 'ป.พ.พ. ม.1171, 1197');
    }
    for (const yy of [y, y + 1]) add(new Date(yy, fm - 6 + 2, 0), 'ภ.ง.ด.51', 'ภาษีนิติบุคคลครึ่งรอบ ประมาณการกำไรสุทธิ', true, 'ม.67 ทวิ');
    add(new Date(y, 2, 0), 'ภ.ง.ด.1ก', 'สรุปเงินเดือนและภาษีทั้งปีของพนักงาน', true, 'ม.58');
  } else {
    add(new Date(y, 3, 0), 'ภ.ง.ด.90, 91', 'ภาษีเงินได้บุคคลธรรมดา ปีภาษี ' + (y + 542), true, 'ม.56');
    add(new Date(y, 9, 0), 'ภ.ง.ด.94', 'ภาษีครึ่งปี เงินได้ ม.40(5) ถึง (8)', true, 'ม.56 ทวิ');
  }
  return out.sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : 0);
}
if (typeof module !== 'undefined') module.exports = { LAW, calcPIT, planPIT, calcCIT, citTax, compareForm, calcWHT, tinCheck, tinOK, auditVat, pp30, lateVat, deadlines, ladder };
