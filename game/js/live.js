// โหมดไลฟ์: สองทีมสู้กันเองต่อเนื่อง ของขวัญจากไลฟ์ (ผ่านโปรแกรมที่กดปุ่มคีย์บอร์ดแทน เช่น TikFinity) สั่งให้เกมออกท่า
// ทุกคำสั่งเข้าคิวแยกตามลำดับ ไม่หายแม้ส่งรัวหรือส่งมาตอนเปลี่ยนยก
const LIVE_HIDE = ['khao', 'suriya'], LIVE_TEAM = [['ทีมแดง', '#ff4d5e'], ['ทีมน้ำเงิน', '#4da3ff']];
// [รหัส, ชื่อผล, ปุ่มทีมแดง, ปุ่มทีมน้ำเงิน, ชื่อของขวัญตัวอย่าง แดง, น้ำเงิน]
const LIVE_ACT = [['atk', 'โจมตี', '1', '6', 'Rose', 'TikTok'], ['sp1', 'สกิล 1', '2', '7', 'Finger Heart', 'GG'], ['sp2', 'สกิล 2', '3', '8', 'Perfume', 'Doughnut'], ['sp3', 'ท่าไม้ตาย', '4', '9', 'Hand Hearts', 'Confetti'], ['heal', 'ฟื้นเลือด', '5', '0', 'Ice Cream Cone', 'Mic']];
const LIVE_LIKE = ['L', 'เติมพลังทั้งสองทีม'];
const makeLive = G => {
  const { ui, H, sv, save, fc, on, top, title, screen, backdrop, battle, loadHero, vo, show } = G, all = HEROES.slice();
  const cfg = () => Object.assign(sv().lvc = sv().lvc || {}, { g: (sv().lvc || {}).g || {}, p: (sv().lvc || {}).p || {}, hide: (sv().lvc || {}).hide !== false });
  const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), gift = (s, a) => { const v = cfg().g[s + a[0]]; return esc(v === undefined ? a[4 + s] : v); };
  const icon = (s, a) => { const c = cfg(), k = s + a[0], v = c.g[k]; return GiftArt.art(v === undefined ? a[4 + s] : v, c.p[k]); };
  // ซ่อนฮีโร่ที่ไม่ให้ออกไลฟ์: เอาออกจากรายชื่อกลาง ทุกหน้าจึงไม่เห็นพร้อมกัน
  const apply = () => { const h = sv().live ? LIVE_HIDE : []; HEROES.splice(0, HEROES.length, ...all.filter(x => !h.includes(x.id))); if (h.includes(sv().last)) { sv().last = STARTERS[0]; } };
  let S = null, wake = null;
  const pick = not => { const l = HEROES.map(h => h.id).filter(id => !not.includes(id) && !S.past.includes(id)), id = l[Math.random() * l.length | 0]; S.past.push(id); if (S.past.length > 8) S.past.shift(); return id; };
  const awake = () => { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(w => { if (S) wake = w; else w.release(); }, () => 0); } catch (e) { /* เครื่องนี้ไม่มีตัวกันจอดับ */ } };
  function stop() { if (!S) return; clearTimeout(S.to); S = null; if (wake) { wake.release().catch(() => 0); wake = null; } document.body.classList.remove('lvm'); }
  // ---------- รับคำสั่ง ----------
  function push(side, k) {
    if (!S) return; S.n[side]++; if (k === 'like') { S.like++; const F = G.fight; if (F && F.on) for (const f of [F.a, F.b]) { f.power(30); FX.ring(new THREE.Vector3(f.x, .1, 0), '#ff7ab8', 1.6); } else S.pow += 30; return flash('like'); }
    const q = S.q, same = q.find(x => x.side === side && x.k === k); // ค้างหลายรายการ: รวมท่าเดียวกันของทีมเดียวกันให้แรงขึ้น ไม่ต้องรอนาน
    if (same && q.length > 2 && same.c < 20) same.c++; else q.push({ side, k, c: 1 }); flash(side + k); chips();
  }
  function flash(id) { const e = ui.querySelector(`.lvg [data-g="${id}"]`); if (!e) return; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  // ของขวัญลอยจากป้ายไปหาตัวละครที่ได้รับ
  function fly(id, f) {
    flash(id); const e = ui.querySelector(`.lvg [data-g="${id}"] .gi`), p = G.at && G.at(f); if (!e || !p || !e.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const r = e.getBoundingClientRect(), g = e.cloneNode(true); g.setAttribute('class', 'gi gf'); g.style.left = r.left + r.width / 2 + 'px'; g.style.top = r.top + r.height / 2 + 'px'; ui.append(g);
    const dx = p[0] - r.left - r.width / 2, dy = p[1] - r.top - r.height / 2, t = (x, y, k, o) => ({ transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(${k})`, opacity: o }); g.animate([t(0, 0, .5, 1), { ...t(dx * .55, dy * .5 - 50, 1.25, 1), offset: .5 }, { ...t(dx, dy, 1, 1), offset: .85 }, t(dx, dy, 1.7, 0)], { duration: 850, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => g.remove(), 900);
  }
  function chips() { if (!S) return; [0, 1].forEach(s => { const e = ui.querySelector(`.lvg .q${s}`); if (e) { const n = S.q.reduce((a, x) => a + (x.side === s ? x.c : 0), 0); e.textContent = n ? 'รอ ' + n : ''; } }); }
  const MAP = {}; LIVE_ACT.forEach(a => { MAP[a[2]] = [0, a[0]]; MAP[a[3]] = [1, a[0]]; }); MAP[LIVE_LIKE[0]] = [0, 'like'];
  const key = e => { const m = /^(?:Digit|Numpad)(\d)$/.exec(e.code || ''); return MAP[m ? m[1] : e.code === 'KeyL' ? 'L' : e.code ? '' : (e.key || '').toUpperCase()]; };
  addEventListener('keydown', e => { if (!S || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const c = key(e); if (c) { e.preventDefault(); push(...c); } });
  // ---------- สั่งตัวละคร ----------
  const busy = F => F.cine || F.pend || F.duel || F.over || !F.on || F.tk || [F.a, F.b].some(f => ['sp', 'held', 'grab', 'ko'].includes(f.st));
  function ready(f) { const o = f.foe; for (const x of [f, o]) { if (x === f || !['hit', 'air', 'stun'].includes(x.st)) { x.set('idle', { v: 0 }); x.y = 0; x.vy = 0; } x.buf = null; x.blk = false; x.mv = 0; } o.inv = 0; f.inv = .5; }
  function start(F, q) {
    const f = q.side ? F.b : F.a, c = LIVE_TEAM[q.side][1], x = q.c > 1 ? ` x${q.c}` : '', name = LIVE_ACT.find(a => a[0] === q.k)[1]; q.f = f; q.t = 0;
    FX.ring(new THREE.Vector3(f.x, .1, 0), c, 3.2); F.emit('word', { f, w: name + x, c }); fly(q.side + q.k, f); Snd.play('chime', { x: f.x });
    if (q.k === 'heal') { const n = f.max * .2 * q.c, over = Math.max(0, n - (f.max - f.hp)); f.heal(n); if (over) f.shield = Math.min(f.max * .4, f.shield + over * .6); q.end = .5; return; } // เลือดเต็มแล้ว: ส่วนเกินเป็นโล่
    ready(f); q.atk = f.atk; f.atk *= 1 + .4 * (q.c - 1); if (q.k === 'atk') { f.cmd('light'); q.hit = 0; } else { const n = +q.k[2]; f.pow += n * 100; f.special(n); }
  }
  const finish = (F, q) => { if (q.atk) q.f.atk = q.atk; F.gift = null; S.gap = .25; };
  function tick(F, raw) {
    if (!S || !F.opt.live) return; if (S.pow && F.on) { F.a.power(S.pow); F.b.power(S.pow); S.pow = 0; }
    const q = F.gift; if (!q) { S.gap -= raw; if (S.gap > 0 || !S.q.length || busy(F)) return; F.gift = S.q.shift(); start(F, F.gift); return chips(); }
    if (F.over) return finish(F, q); if (F.cine) return; q.t += raw * F.slow; const f = q.f, o = f.foe; o.blk = false; o.buf = null;
    if (q.end) { if (q.t > q.end) finish(F, q); return; }
    if (q.k === 'atk') { o.inv = 0; if (f.st === 'atk' && f.landed && !f.buf) f.cmd(f.chain >= 3 || f.chain >= f.cl ? 'heavy' : 'light'); else if (f.free && q.t > .1) { if (q.hit || q.t > 1.6) return finish(F, q); f.cmd('light'); } if (f.st === 'atk' && f.landed) q.hit = 1; if (q.t > 4) finish(F, q); return; }
    if (q.t > .15 && f.st !== 'sp' && !F.pend || q.t > 9) finish(F, q);
  }
  // ---------- ยก ----------
  function round() {
    const F0 = S.cur, [a, b] = F0; S.next = S.win.map((w, i) => i); battle({ live: 1, taunt: !S.q.length, arena: S.arena, label: `ยกที่ ${S.no}`, a: { id: a, lv: 5, hpK: 1.6, pow: 100 }, b: { id: b, lv: 5, hpK: 1.6, pow: 100 }, ai: .72, auto: .72, done: over });
  }
  function begin() { stop(); S = { q: [], n: [0, 0], like: 0, pow: 0, gap: 0, win: [0, 0], row: 0, last: -1, no: 1, past: [], cur: [] }; S.cur[0] = pick([]); S.cur[1] = pick(S.cur); S.arena = place(); document.body.classList.add('lvm'); awake(); round(); }
  const place = () => { const k = Object.keys(ARENAS).filter(x => x !== (S && S.arena)); return k[Math.random() * k.length | 0]; };
  function over(win, F) {
    if (!S) return; const w = win ? 0 : 1, id = S.cur[w]; S.win[w]++; S.row = S.last === w ? S.row + 1 : 1; S.last = w; S.no++; S.arena = place();
    // ผู้ชนะอยู่ต่อ ครบ 3 ยกติดเปลี่ยนทั้งคู่
    const all2 = S.row >= 3; if (all2) S.row = 0; const nx = []; nx[w] = all2 ? pick(S.cur) : id; nx[1 - w] = pick([...S.cur, nx[w]]); S.cur = nx; nx.forEach(x => loadHero(x).catch(() => 0));
    ui.querySelectorAll('.combo,.banner,.lve').forEach(e => e.remove()); const d = document.createElement('div'); d.className = 'lve'; d.style.setProperty('--c', LIVE_TEAM[w][1]);
    d.innerHTML = `<h2 class="i">${LIVE_TEAM[w][0]}ชนะ!</h2><p class="i sc"><b style="color:${LIVE_TEAM[0][1]}">${S.win[0]}</b> - <b style="color:${LIVE_TEAM[1][1]}">${S.win[1]}</b></p><div class="nx">${fc(nx[0])}<span><small>คู่ต่อไป</small>${H[nx[0]].n} ปะทะ ${H[nx[1]].n}</span>${fc(nx[1])}</div><u><i></i></u>`; ui.append(d); Snd.play('win'); S.to = setTimeout(() => { if (S) round(); }, 6000);
  }
  // ส่วนหน้าจอขณะสู้: ป้ายบอกว่าส่งอะไรได้อะไร (กดที่ป้ายเพื่อสั่งเองหรือทดสอบได้)
  const pad = () => `<div class="lvg">${[0, 1].map(s => `<div style="--c:${LIVE_TEAM[s][1]}" class="${s ? 'r' : ''}"><p>เชียร์${LIVE_TEAM[s][0]}<em class="q${s}"></em></p>${LIVE_ACT.map(a => `<button data-g="${s + a[0]}">${icon(s, a)}<b>${gift(s, a) || 'ปุ่ม ' + a[2 + s]}</b><span>${a[1]}</span></button>`).join('')}</div>`).join('')}<button class="lk" data-g="like">${GiftArt.art('หัวใจ')}กดหัวใจ เติมพลังทั้งสองทีม</button></div>`;
  const wire = () => { ui.querySelectorAll('.lvg [data-g]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); Snd.init(); const g = b.dataset.g; g === 'like' ? push(0, 'like') : push(+g[0], g.slice(1)); })); chips(); };
  const name = (f, r) => `${LIVE_TEAM[r ? 1 : 0][0]} ชนะ ${S ? S.win[r ? 1 : 0] : 0}`;
  function open() {
    stop(); show([]); backdrop('battle'); if (sv().live === undefined) { sv().live = 1; apply(); save(); } const c = cfg();
    screen(top('โหมดไลฟ์', 0) + `<section class="lvset scroll"><div><h3>เกมสู้กันเอง ผู้ชมสั่งด้วยของขวัญ</h3><ol><li>ไลฟ์ผ่านคอมพิวเตอร์ เปิดเกมนี้ใน Chrome แล้วจับภาพด้วย TikTok LIVE Studio</li><li>เปิดโปรแกรม TikFinity ใส่ชื่อบัญชี แล้วเปิด Actions &amp; Events</li><li>สร้าง Action แบบกดปุ่มคีย์บอร์ดตามตาราง และผูกกับของขวัญที่เลือก</li><li>กดเริ่ม แล้วคลิกที่จอเกม 1 ครั้ง ให้หน้าต่างเกมอยู่หน้าสุดตลอดไลฟ์</li></ol>
    <div class="sw"><button role="switch" aria-checked="${!!sv().live}" id="lh"><i></i></button><span>ซ่อนปุ่มสนับสนุน เสือ และง่อย ทุกหน้า</span></div><button class="btn" id="lb">เริ่มโหมดไลฟ์</button></div>
    <div><h3>ของขวัญและปุ่ม</h3><p>พิมพ์ชื่อให้ตรงกับของขวัญที่เลือกใน TikFinity รูปจะเปลี่ยนตามชื่อ แตะที่รูปเพื่อใส่รูปของคุณเอง แตะกากบาทเพื่อกลับไปใช้รูปเดิม</p><table><thead><tr><th>ผลในเกม</th>${LIVE_TEAM.map(t => `<th style="color:${t[1]}" colspan="2">${t[0]}</th>`).join('')}</tr></thead><tbody>${LIVE_ACT.map(a => `<tr><th>${a[1]}</th>${[0, 1].map(s => `<td><kbd>${a[2 + s]}</kbd></td><td><div class="gc"><button class="gp" data-p="${s + a[0]}" aria-label="เลือกรูปของขวัญ ${a[1]} ${LIVE_TEAM[s][0]}">${icon(s, a)}</button><button class="gx" data-x="${s + a[0]}" ${c.p[s + a[0]] ? '' : 'hidden'} aria-label="ใช้รูปเดิม"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/></svg></button><input maxlength="16" data-n="${s + a[0]}" value="${gift(s, a)}" aria-label="ชื่อของขวัญ ${a[1]} ${LIVE_TEAM[s][0]}"></div></td>`).join('')}</tr>`).join('')}<tr><th>กดหัวใจ</th><td><kbd>L</kbd></td><td colspan="3">${LIVE_LIKE[1]}</td></tr></tbody></table><input type="file" accept="image/*" id="gfile" hidden><p class="gm" role="status"></p></div></section>`);
    on('[data-back]', title); on('#lb', begin); on('#lh', e => { const v = sv().live ? 0 : 1; sv().live = v; apply(); save(); e.setAttribute('aria-checked', !!v); });
    ui.querySelectorAll('.lvset input[data-n]').forEach(i => { i.addEventListener('keydown', e => e.stopPropagation()); i.addEventListener('input', () => { c.g[i.dataset.n] = i.value.trim(); save(); redo(i.dataset.n); }); });
    const redo = k => { const a = LIVE_ACT.find(a => a[0] === k.slice(1)); ui.querySelector(`[data-p="${k}"]`).innerHTML = icon(+k[0], a); ui.querySelector(`[data-x="${k}"]`).hidden = !c.p[k]; }, file = ui.querySelector('#gfile'), msg = ui.querySelector('.gm'); let slot = null;
    ui.querySelectorAll('.gp').forEach(b => b.addEventListener('click', () => { slot = b.dataset.p; msg.textContent = ''; file.value = ''; file.click(); }));
    ui.querySelectorAll('.gx').forEach(b => b.addEventListener('click', () => { delete c.p[b.dataset.x]; save(); redo(b.dataset.x); }));
    file.addEventListener('change', () => { const k = slot, x = file.files[0]; if (x && k) GiftArt.shrink(x).then(d => { c.p[k] = d; save(); redo(k); }, () => { msg.textContent = 'เปิดไฟล์นี้เป็นรูปไม่ได้ ลองไฟล์ PNG หรือ JPG'; }); });
  }
  return { open, begin, stop, push, tick, pad, wire, name, apply, get state() { return S; } };
};
