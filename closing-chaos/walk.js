// ---------- เดินเองในสถานที่: ปุ่มกลม ลากนิ้ว แตะพื้น หรือปุ่มลูกศร ----------
const WLK = { v: [0, 0], key: {}, c: .5, x0: -18, z0: 1.5, nx: 72, nz: 19 };
const wkB = () => CAM.aspect < .75 ? 9.5 : 16.5;
// ตารางสิ่งกีดขวางจากรูปทรงจริงของฉาก (สูง 0.35-1.5 เมตร) โต๊ะ แผง รถ กระถาง จึงเดินชนไม่ทะลุ
function wkGrid(Q) {
  const G = new Uint8Array(WLK.nx * WLK.nz), put = (x, z) => { const i = Math.floor((x - WLK.x0) / WLK.c), j = Math.floor((z - WLK.z0) / WLK.c); if (i >= 0 && j >= 0 && i < WLK.nx && j < WLK.nz) G[j * WLK.nx + i] = 1; };
  for (const p of [Q.b.p, Q.au.p]) for (let i = 0; i < p.length; i += 9) { const y0 = Math.min(p[i + 1], p[i + 4], p[i + 7]), y1 = Math.max(p[i + 1], p[i + 4], p[i + 7]); if (y1 < .35 || y0 > 1.5) continue; const z0 = Math.min(p[i + 2], p[i + 5], p[i + 8]), z1 = Math.max(p[i + 2], p[i + 5], p[i + 8]); if (z1 < WLK.z0 || z0 > 11) continue; const L = Math.max(Math.hypot(p[i] - p[i + 3], p[i + 2] - p[i + 5]), Math.hypot(p[i] - p[i + 6], p[i + 2] - p[i + 8]), Math.hypot(p[i + 3] - p[i + 6], p[i + 5] - p[i + 8])), n = Math.min(60, Math.ceil(L / .35)); for (let a = 0; a <= n; a++) for (let b = 0; a + b <= n; b++) { const u = n ? a / n : 0, v = n ? b / n : 0, w = 1 - u - v; put(p[i] * w + p[i + 3] * u + p[i + 6] * v, p[i + 2] * w + p[i + 5] * u + p[i + 8] * v); } }
  return G;
}
const wkCell = (x, z) => [Math.floor((x - WLK.x0) / WLK.c), Math.floor((z - WLK.z0) / WLK.c)], wkPos = c => [WLK.x0 + (c % WLK.nx + .5) * WLK.c, WLK.z0 + ((c / WLK.nx | 0) + .5) * WLK.c];
const wkFree = (x, z) => { const [i, j] = wkCell(x, z), b = wkB(); return Math.abs(x) <= b && z >= 2.4 && z <= 10.6 && i >= 0 && j >= 0 && i < WLK.nx && j < WLK.nz && !PLACE.G[j * WLK.nx + i]; };
// หาเส้นทางสั้นสุดบนตาราง ถ้าไปไม่ถึงจะไปจุดที่ใกล้ที่สุด
function wkPath(x, z, X, Z) { const [i0, j0] = wkCell(x, z), s = j0 * WLK.nx + i0, pr = new Int32Array(WLK.nx * WLK.nz).fill(-1), Q = [s]; pr[s] = s; let b = s, bd = 1e9; for (let h = 0; h < Q.length; h++) { const c = Q[h], [cx, cz] = wkPos(c), d = Math.hypot(cx - X, cz - Z); if (d < bd) { bd = d; b = c; if (d < .4) break; } for (const [a, e] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nx = cx + a * WLK.c, nz = cz + e * WLK.c; if (!wkFree(nx, nz) || (a && e && (!wkFree(nx, cz) || !wkFree(cx, nz)))) continue; const k = c + a + e * WLK.nx; if (pr[k] < 0) { pr[k] = c; Q.push(k); } } } const P = []; for (let c = b; c !== s; c = pr[c]) P.unshift(wkPos(c)); return P; }
// เริ่มฉาก: วางผู้เล่นและลูกค้าให้ห่างกันพอเดินไปหา และโปรยบิลให้เก็บ
function wkInit() {
  const L = PLACE, pt = CAM.aspect < .75, h = L.h = L.ppl.find(o => o.id === 'hero'); L.G = wkGrid(L.Q); L.ppl.forEach((o, i) => o.z += i * .021); L.t0 = 0; L.path = null; L.zm = 1; WLK.v = [0, 0];
  h.x = pt ? -1.6 : -4.5; h.z = 8.6; { const [i, j] = wkCell(h.x, h.z); for (let a = -2; a < 3; a++) for (let b = -1; b < 3; b++) { const c = (j + b) * WLK.nx + i + a; if (c >= 0 && c < L.G.length) L.G[c] = 0; } }
  const R = []; { const seen = new Set(), [i, j] = wkCell(h.x, h.z), Q = [j * WLK.nx + i]; seen.add(Q[0]); while (Q.length) { const c = Q.pop(), [x, z] = wkPos(c); R.push([x, z]); for (const k of [1, -1, WLK.nx, -WLK.nx]) { const n = c + k; if (!seen.has(n) && n >= 0 && n < L.G.length && wkFree(...wkPos(n))) { seen.add(n); Q.push(n); } } } } L.R = R;
  const near = (X, Z) => R.reduce((a, r) => { const d = Math.hypot(r[0] - X, r[1] - Z); return d < a[2] ? [...r, d] : a; }, [h.x, h.z, 1e9]);
  const c = L.c = L.ppl.find(o => o.id === (L.P.bk ? L.P.cl : BRS[L.k]?.id)); if (c) { [c.x, c.z] = near(pt ? 3.4 : 7.5, pt ? 5.6 : 6); c.d = -1; }
  // บิลปลิว: หกใบกระจายในจุดที่เดินถึงจริง
  L.bill = []; L.got = 0; if (S && (S.pb ??= {})[L.k] !== (S.day / 3 | 0)) { const F = R.filter(r => r[1] > 3 && Math.hypot(r[0] - h.x, r[1] - h.z) > 2.2); for (let n = 0; n < 200 && L.bill.length < 6 && F.length; n++) { const r = F[Math.random() * F.length | 0]; if (L.bill.some(b => Math.hypot(b.x - r[0], b.z - r[1]) < 2.4)) continue; const m = new T.Mesh(new T.PlaneGeometry(.62, .8), new T.MeshBasicMaterial({ map: tx('bill', () => canvTex(96, 124, g => { g.fillStyle = '#fffdf5'; g.fillRect(0, 0, 96, 124); g.strokeStyle = '#1d3a8a'; g.lineWidth = 6; g.strokeRect(3, 3, 90, 118); g.fillStyle = '#d92b30'; g.fillRect(14, 14, 68, 14); g.fillStyle = '#8fa3cf'; for (let i = 0; i < 5; i++) g.fillRect(14, 42 + i * 13, i % 2 ? 48 : 68, 6); g.fillStyle = '#1d3a8a'; g.fillRect(52, 106, 30, 8); })), side: 2 })); m.position.set(r[0], .9, r[1]); L.SC.add(m); L.bill.push({ x: r[0], z: r[1], m }); } }
}
const wkBusy = () => ['talk', 'modal', 'map', 'wipe'].some(i => { const e = document.getElementById(i); return e && !e.hidden; });
function wkGo(X, Z, cb) { const h = PLACE.h; PLACE.path = wkPath(h.x, h.z, X, Z); PLACE.cb = cb || null; if (!PLACE.path.length) { PLACE.path = null; PLACE.cb = null; cb && cb(); } }
const wkTo = (o, cb) => { const h = PLACE.h, s = h.x < o.x ? -1 : 1; if (Math.hypot(h.x - o.x, h.z - o.z) < 2.1) return cb(); wkGo(o.x + s * 1.5, Math.min(10.2, o.z + .3), cb); };
function wkTick(dt) {
  const L = PLACE, h = L.h; if (!h) return; L.t0 += dt; h.mvg = 0; const pt = CAM.aspect < .75; let [vx, vz] = WLK.v; const K = WLK.key; if (K.l) vx -= 1; if (K.r) vx += 1; if (K.u) vz -= 1; if (K.d) vz += 1;
  if (wkBusy()) { vx = vz = 0; WLK.v = [0, 0]; WLK.key = {}; } else {
    let m = Math.hypot(vx, vz); if (m > .12) { L.path = null; L.cb = null; L.on = 1; if (m > 1) { vx /= m; vz /= m; m = 1; } } else { vx = vz = 0; if (L.path) { L.on = 1; const p = L.path[0], dx = p[0] - h.x, dz = p[1] - h.z, d = Math.hypot(dx, dz); if (d < .16) { L.path.shift(); if (!L.path.length) { L.path = null; const cb = L.cb; L.cb = null; if (cb) setTimeout(cb, 60); } } else { vx = dx / d; vz = dz / d; } } }
    if (vx || vz) { const sp = 4.6 * dt, nx = h.x + vx * sp, nz = h.z + vz * sp * .85; let mv = 0; if (wkFree(nx, h.z) || L.path) { h.x = nx; mv = 1; } if (wkFree(h.x, nz) || L.path) { h.z = nz; mv = 1; } h.mvg = mv; if (Math.abs(vx) > .15) h.d = vx > 0 ? 1 : -1; }
  }
  // คนที่อยู่ใกล้ที่สุดหันมาทัก และเป็นเป้าหมายของปุ่มคุย
  let n = null, nd = 2.35; for (const o of L.ppl) { if (o === h || o.a === 'kid' && o.done) continue; const d = Math.hypot(o.x - h.x, (o.z - h.z) * 1.1) - (o === L.c ? .4 : o.a === 'sell' ? .8 : 0); if (d < nd) { nd = d; n = o; } } if (n) { if (n.w) n.hold = Math.max(n.hold || 0, .5); if (n !== L.n && !n.emo && L.on) { n.emo = { k: 'wave', t: 1.3 }; if (!n.w) n.d = h.x > n.x ? 1 : -1; } } if (n !== L.n) { L.n = n; UI.near?.(n); }
  for (const b of L.bill) if (b.m.visible) { b.m.position.y = .85 + Math.sin(L.t * 2.4 + b.x) * .16; b.m.rotation.y = Math.sin(L.t * 1.8 + b.z) * .7; if (Math.hypot(b.x - h.x, b.z - h.z) < 1) { b.m.visible = false; L.got++; UI.bill?.(L.got, L.bill.length); } }
  // กล้องตามตัวผู้เล่น ซูมเข้าเมื่อเริ่มเดิน
  const B0 = (pt ? 60 : 57) * (L.k === 'r8' ? 1.12 : 1); if (L.td != null && Math.abs(cam.td - L.td) > .01) L.zm = Math.max(.6, Math.min(1.25, L.zm * cam.td / L.td)); const z = (L.on || L.t0 > 2.6 ? .74 : 1) * L.zm, lim = pt ? 7 : 10; cam.td = L.td = B0 * z; cam.ty = (pt ? 5.9 : 6.6) * (.35 + .65 * z) - (z < 1 ? pt ? 2.7 : 1.1 : pt ? 1.2 : 0); cam.tx = Math.max(-lim, Math.min(lim, h.x * (z < .9 ? .9 : .2) + (z < .9 && L.c && !L.on ? (L.c.x - h.x) * .35 : 0))); cam.tyaw = 0;
  UI.mark?.(L);
}
addEventListener('keydown', e => { if (!PLACE || e.target.matches?.('input,textarea') || wkBusy()) return; const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (k) { WLK.key[k] = 1; e.preventDefault(); } else if (e.code === 'KeyE' || (e.code === 'Space' && !e.target.closest?.('button'))) { e.preventDefault(); UI.act?.(); } });
addEventListener('keyup', e => { const k = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd' }[e.code]; if (k) WLK.key[k] = 0; }); addEventListener('blur', () => { WLK.key = {}; WLK.v = [0, 0]; });
// ---------- คุยกับคนในฉาก ----------
// เสียงของคนเดินถนนยืมจากคนในซอยตามเพศและวัย
const cwV = o => { const L = CROWD[o.l] || {}; return o.a === 'kid' || (o.s && o.s < .85) ? 'fk1' : o.a === 'sell' ? L.f ? 'fk5' : 'fk2' : L.f ? 'fk4' : 'fk3'; };
const cwO = id => PLACE?.ppl.find(o => o.id === id);
// [เสียง, ประโยค, อารมณ์, ชนิด]
const CWT = {
  fk5: [['แวะก่อนจ้า! ของสดเพิ่งทำเสร็จเดี๋ยวนี้เลย!', 'happy', 'buy'], ['วันนี้ขายไม่ดีเลย ช่วยอุดหนุนป้าหน่อยเถอะนะ', 'sad', 'buy'], ['เห็นใส่เสื้อเรียบร้อยแบบนี้ ทำบัญชีใช่ไหมจ๊ะ หลานป้ากำลังหาคนทำบัญชีอยู่พอดี!', 'happy', 'lead']],
  fk2: [['มาแล้วครับมาแล้ว! ชิมก่อนได้ ไม่ซื้อไม่ว่า!', 'happy', 'buy'], ['ลดให้พิเศษเลยพี่! อีกชิ้นเดียวจะได้กลับบ้านแล้ว!', 'love', 'buy'], ['เมื่อกี้มีคนแอบอ้างเป็นสรรพากร มาเก็บเงินสดหน้าร้าน ผมเกือบจ่ายไปแล้ว!', 'angry', 'scam']],
  fk4: [['ขอโทษนะคะ เห็นกระเป๋าใบสีดำแถวนี้ไหมคะ เอกสารบริษัทอยู่ในนั้นหมดเลย!', 'cry', 'bag'], ['เพื่อนหนูเพิ่งเปิดร้านค่ะ บ่นเรื่องภาษีทุกวันเลย ขอนามบัตรหน่อยสิคะ!', 'happy', 'lead'], ['ช่วยถ่ายรูปให้หน่อยได้ไหมคะ เอาให้เห็นวิวด้วยนะ!', 'happy', 'pic']],
  fk3: [['เฮ้ย! ใครล้วงกระเป๋าผมไป! คุณเห็นหน้ามันไหม!', 'angry', 'thief'], ['พี่ครับ หลงทางครับ เดินวนมาสามรอบแล้ว ช่วยที!', 'cry', 'way'], ['ผมเคยใช้สำนักงานบัญชีที่หายไปพร้อมเงินค่าภาษีผม ตั้งแต่นั้นผมไม่ไว้ใจใครเลย', 'angry', 'trust']],
  fk1: [['พี่ ๆ ตัวเลขชอบอยู่เรียงกันไหมคะ', 'happy', 'kid'], ['ลูกโป่งหนูลอยไปแล้ว! ฮือ…', 'cry', 'kid']]
};
const CWA = {
  buy: o => [['ซื้อฝากทีม 240 บาท', 240, () => (moodAll(4), ['ขอบใจจ้า! แถมให้อีกถุงนะ', 'happy', 'กำลังใจทีม +4'])], ['ต่อราคาครึ่งหนึ่ง', 120, () => rnd() < .5 ? (moodAll(4), ['เอ้า! เปิดร้านวันนี้ ลดให้ก็ได้', 'happy', 'ต่อราคาสำเร็จ กำลังใจทีม +4']) : (addRep(-.5), ['ต่อขนาดนี้เอาไปฟรีเลยไหม! ฮึ!', 'angry', 'จ่ายแล้วยังโดนดุ ชื่อเสียง −0.5'])], ['ไว้คราวหน้า', 0, () => ['ไม่เป็นไรจ้า แวะมาใหม่นะ', 'smile', '']]],
  lead: () => [['ให้นามบัตรและเล่าว่าเราดูแลยังไง', 0, () => rnd() < .55 && addLead([1, 2], 'ได้นามบัตรเราจากคนที่เพิ่งคุยด้วย') ? ['เดี๋ยวให้เขาโทรหาเลยนะ!', 'happy', 'ได้ผู้สนใจใหม่ 1 ราย'] : ['จะเอาไปบอกต่อให้นะ', 'smile', 'ยังไม่มีคนโทรมา ลองคุยกับคนอื่นดู']], ['รีบอยู่ ขอตัวก่อน', 0, () => ['อ้าว…ไม่เป็นไร', 'sad', '']]],
  scam: () => [['บอกให้โทรถาม 1161 และอย่าจ่ายเงินสด', 0, () => (addRep(1.5), S.eth = clamp(S.eth + 1, 0, 100), ['จริงด้วย! ขอบคุณมากที่เตือน!', 'happy', 'ชื่อเสียง +1.5 ศูนย์สารนิเทศสรรพากรคือ 1161'])], ['บอกว่าจ่ายไปก่อนก็ได้', 0, () => (addRep(-2.5), ['โธ่! โดนหลอกจริง ๆ ด้วย เพราะเชื่อคุณเลย!', 'angry', 'ชื่อเสียง −2.5'])]],
  bag: () => [['ช่วยเดินหา', 0, () => rnd() < .6 ? (addRep(2), rnd() < .5 && addLead([1, 2, 3], 'ประทับใจที่เราช่วยหากระเป๋า'), ['เจอแล้ว! ขอบคุณมาก ๆ เลยนะ!', 'love', 'ชื่อเสียง +2']) : (S.staff[0].en = Math.max(5, S.staff[0].en - 12), ['ไม่เจอเลย…แต่ขอบคุณที่ช่วยนะ', 'cry', 'เหนื่อยฟรี แรงของคุณ −12'])], ['แนะนำให้แจ้งความเอกสารหาย', 0, () => (addRep(.8), ['ใช่! ต้องมีใบแจ้งความไปขอใบแทน ขอบคุณนะ', 'smile', 'ชื่อเสียง +0.8'])]],
  pic: () => [['ถ่ายให้สวย ๆ', 0, () => (moodAll(1), addRep(.5), ['สวยมาก! ขอแท็กสำนักงานคุณนะ!', 'love', 'ชื่อเสียง +0.5'])], ['ขอโทษ ไม่ว่าง', 0, () => ['อ๋อ ไม่เป็นไร', 'sad', '']]],
  thief: () => [['วิ่งไล่ตามคนร้าย', 0, () => { if (rnd() < .45) { addRep(3); return ['ได้คืนแล้ว! คุณคือฮีโร่ของซอยนี้!', 'love', 'ชื่อเสียง +3']; } const a = 400 + (rnd() * 9 | 0) * 100; spendRaw(a, 5100, 'ทรัพย์สินสูญหายระหว่างเดินทาง'); return ['มันหนีไปแล้ว…แล้วกระเป๋าคุณเปิดอยู่หรือเปล่า!', 'shock', `โดนล้วงไปด้วย เสียเงิน ${a.toLocaleString()} บาท`]; }], ['พาไปแจ้งตำรวจ', 0, () => (addRep(1), ['ขอบคุณนะ อย่างน้อยก็มีคนช่วย', 'smile', 'ชื่อเสียง +1'])]],
  way: () => [['ชี้ทางให้ละเอียด', 0, () => (addRep(.8), ['เจอแล้ว! อยู่ข้างหลังผมเอง! ขอบคุณ!', 'happy', 'ชื่อเสียง +0.8'])], ['บอกมั่ว ๆ ไป', 0, () => (S.eth = clamp(S.eth - 2, 0, 100), ['ทางนั้นมันกำแพงนะ!', 'angry', 'จรรยาบรรณ −2'])]],
  trust: () => [['ขอใบเสร็จและหลักฐานการยื่นทุกครั้ง', 0, () => (addRep(1.5), rnd() < .35 && addLead([2, 3], 'ไว้ใจเราหลังคุยกันข้างทาง'), ['ไม่เคยมีใครบอกผมแบบนี้เลย…ขอนามบัตรหน่อย', 'love', 'ชื่อเสียง +1.5'])], ['ทุกที่ก็เหมือนกันแหละ', 0, () => (addRep(-1), ['นั่นไง! ผมคิดไว้แล้ว!', 'angry', 'ชื่อเสียง −1'])]],
  kid: () => [['เล่นด้วยแป๊บหนึ่ง', 0, () => (S.staff[0].mood = clamp(S.staff[0].mood + 8, 0, 100), ['เย้! พี่ใจดีที่สุดเลย!', 'happy', 'กำลังใจของคุณ +8'])], ['ยิ้มให้แล้วเดินต่อ', 0, () => ['บ๊ายบาย!', 'happy', '']]]
};
const moodAll = v => S.staff.forEach(s => s.mood = clamp(s.mood + v, 0, 100));
