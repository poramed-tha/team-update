// รัน: node --test
const test = require('node:test'), a = require('node:assert/strict'), T = require('./tax.js');
const near = (x, y) => a.ok(Math.abs(x - y) < .01, x + ' != ' + y);
test('PIT ขั้นบันได', () => {
  near(T.ladder(150000, T.LAW.pit).tax, 0); near(T.ladder(300000, T.LAW.pit).tax, 7500); near(T.ladder(500000, T.LAW.pit).tax, 27500);
  near(T.ladder(750000, T.LAW.pit).tax, 65000); near(T.ladder(1e6, T.LAW.pit).tax, 115000); near(T.ladder(2e6, T.LAW.pit).tax, 365000); near(T.ladder(5e6, T.LAW.pit).tax, 1265000);
});
test('PIT เงินเดือน 600,000', () => { const r = T.calcPIT({ inc: { i1: 600000 }, ded: { sso: 99999 } }); near(r.net, 600000 - 100000 - 60000 - 10500); near(r.tax, 20450); });
test('PIT 40(1)+(2) หักรวมไม่เกิน 100,000', () => near(T.calcPIT({ inc: { i1: 300000, i2: 300000 } }).expense, 100000));
test('PIT เพดานกลุ่มเกษียณ 500,000', () => {
  const r = T.calcPIT({ inc: { i1: 3e6 }, ded: { rmf: 9e5, pvd: 4e5, pension: 2e5, esg: 9e5 } });
  near(r.used.rmf + r.used.pvd + r.used.pension, 500000); near(r.used.esg, 300000); near(r.room.pension, 0);
});
test('PIT ประกันชีวิต+สุขภาพไม่เกิน 100,000', () => { const r = T.calcPIT({ inc: { i1: 1e6 }, ded: { life: 9e4, health: 25000 } }); near(r.used.life + r.used.health, 100000); });
test('PIT วิธี 0.5%', () => { const r = T.calcPIT({ inc: { i8: 2e6 }, mode: { i8: 'actual' }, act: { i8: 1.9e6 } }); near(r.tax, 10000); a.equal(r.method, 'gross'); near(T.calcPIT({ inc: { i8: 1e6 }, mode: { i8: 'actual' }, act: { i8: 1e6 } }).tax, 0); });
test('แผนลดภาษีต้องไม่เพิ่มภาษี', () => { for (const x of T.planPIT({ inc: { i1: 1.5e6 } })) a.ok(x.save > 0 && x.save <= x.put * .35); });
test('CIT SME และทั่วไป', () => {
  near(T.citTax(1e6, 5e6, 30e6).tax, 105000); near(T.citTax(4e6, 5e6, 30e6).tax, 605000);
  near(T.citTax(1e6, 5e6 + 1, 1).tax, 200000); near(T.citTax(1e6, 1, 30e6 + 1).tax, 200000); near(T.citTax(-5, 1, 1).tax, 0);
});
test('CIT ปรับปรุงกำไร', () => {
  const r = T.calcCIT({ revenue: 10e6, expense: 9e6, capital: 1e6, entertain: 50000, fines: 10000, donation: 100000, loss: 200000 });
  near(r.entCap, 30000); near(r.adds[0][1], 20000);
  near(r.donCap, (1e6 + 20000 + 10000 + 100000 - 200000) * .02); near(r.net, 930000 * .98);
});
test('CIT ขาดทุนไม่ใช้ขาดทุนสะสม', () => { const r = T.calcCIT({ revenue: 1, expense: 100, loss: 50 }); near(r.net, -99); near(r.loss, 0); });
test('ภ.ง.ด.51 ขาดเกิน 25%', () => {
  const r = T.calcCIT({ revenue: 10e6, expense: 9e6, capital: 1e6, est51: 700000 }); a.ok(r.over25); near(r.short, 22500); near(r.sur51, 4500);
  a.equal(T.calcCIT({ revenue: 10e6, expense: 9e6, capital: 1e6, est51: 750000 }).over25, false);
});
test('WHT', () => {
  let r = T.calcWHT({ type: 'service', payee: 'co', amount: 10000, vat: 1 }); near(r.tax, 300); near(r.pay, 10400); a.equal(r.form, 'ภ.ง.ด.53');
  r = T.calcWHT({ type: 'service', payee: 'pe', amount: 9700, mode: 'always' }); near(r.gross, 10000); near(r.tax, 300); near(r.pay, 9700); a.equal(r.form, 'ภ.ง.ด.3');
  r = T.calcWHT({ type: 'service', payee: 'co', amount: 10000, mode: 'once' }); near(r.gross, 10300); near(r.tax, 309);
  near(T.calcWHT({ type: 'rent', payee: 'co', amount: 10000, ewht: 1 }).tax, 100); near(T.calcWHT({ type: 'interest', payee: 'pe', amount: 10000, ewht: 1 }).tax, 1500);
  a.equal(T.calcWHT({ type: 'royalty', payee: 'pe', amount: 1 }).ok, false);
});
test('VAT', () => {
  const t = '010555700001'; const tin = t + T.tinCheck(t); a.ok(T.tinOK(tin)); a.ok(!T.tinOK('1234567890123'));
  const docs = [{ id: 1, kind: 'in', tin, no: 'A1', date: '2026-01-05', base: 1000, vat: 70 }, { id: 2, kind: 'in', tin, no: 'a1', date: '2026-01-05', base: 1000, vat: 75 },
    { id: 3, kind: 'in', tin, no: 'A3', date: '2026-01-05', period: '2026-07', base: 100, vat: 7 }, { id: 4, kind: 'in', tin, no: 'A4', date: '2026-01-05', period: '2026-08', base: 100, vat: 7 },
    { id: 5, kind: 'out', tin, no: 'A1', date: '2026-01-05', base: 5000, vat: 350 }, { id: 6, kind: 'in', tin, no: 'A6', date: '2026-01-05', base: 100, vat: 7, noclaim: 1 }];
  const f = T.auditVat(docs); a.equal(f[1][0][1], 'เลขที่ใบกำกับซ้ำ'); a.equal(f[2].length, 2); a.equal(f[3][0][0], 'info'); a.equal(f[4][0][0], 'bad'); a.equal(f[5], undefined);
  const p = T.pp30(docs, '2026-01', 5); near(p.net, 205); near(p.due, 200); near(p.ban, 7);
});
test('ยื่นล่าช้า', () => { const r = T.lateVat(10000, 45, 0); near(r.sur, 300); near(r.fine, 1000); near(T.lateVat(1000, 99999, 0).sur, 1000); });
test('ปฏิทิน', () => {
  const d = T.deadlines({ type: 'co', vat: true, fye: 12 }, 2027), f = x => d.filter(e => e.form === x);
  a.equal(f('ภ.ง.ด.50')[0].paper, '2027-05-31');            // 30 พ.ค. 2570 เป็นอาทิตย์
  a.equal(f('ภ.ง.ด.51')[0].paper, '2027-08-31'); a.equal(f('ภ.พ.30')[0].due, '2027-01-25'); a.ok(f('ภ.พ.30')[0].online); a.equal(f('ภ.พ.30')[1].online, false);
  a.equal(f('ภ.ง.ด.1ก')[0].paper, '2027-03-01');
  a.equal(T.deadlines({ type: 'co', vat: 0, fye: 3 }, 2027).filter(e => e.form === 'ภ.ง.ด.51')[0].paper, '2027-11-30');
});
test('เทียบโครงสร้าง', () => { const r = T.compareForm({ revenue: 5e6, expense: 2e6, person: 'actual', compliance: 60000 }); a.ok(r.company.total < r.person); const s = T.compareForm({ revenue: 5e6, expense: 2e6, person: 'actual', compliance: 60000 }, 0); a.ok(r.company.total <= s.company.total); });

test('แผนลดหย่อนไม่เสนอให้จ่ายเกินจุดที่ภาษีเป็นศูนย์', () => {
  const p = { inc: { i1: 400000 }, ded: {} }, r = T.planPIT(p).find(x => x.k === 'rmf' || x.k === 'esg');
  if (!r) return a.fail('ไม่มีข้อเสนอ');
  const tax = v => T.calcPIT({ ...p, ded: { [r.k]: v } }).tax;
  a.equal(tax(r.to), T.calcPIT(p).tax - r.save);
  a.ok(tax(r.to - 100) > tax(r.to));
});
