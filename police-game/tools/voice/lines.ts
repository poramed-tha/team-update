// รวมบทพูดทุกบรรทัดของทุกตัวละคร → JSON [{v: เสียง, t: ข้อความ, e: อารมณ์}]
import * as D from '../../src/dialog';
import * as X from '../../src/cases';
import { missionsOf } from '../../js/data.js';
const MIS: any[] = []; for (let r = 0; r < 14; r++) MIS.push(...missionsOf(r));
const out: Record<string, { v: string; t: string; e: string; p: number }> = {}, rk = (id: string) => +id.split('-')[0], add = (v: string, t?: string, e = 'calm') => { if (t) out[v + '|' + t] = { v, t, e, p: Math.min(P, out[v + '|' + t]?.p ?? 99) }; };
let P = 2; // ลำดับพากย์: คดียศต้น ๆ ก่อน
const racer = (p: any) => { add(p.n, p.horn, 'shout'); add(p.n, p.near, 'loud'); add(p.n, D.COMMON.stop, 'plead'); };
const person = (p: any, bribe = true) => { add(p.n, p.alarm, 'shout'); add(p.n, p.run, 'run'); add(p.n, p.tired, 'tired'); add(p.n, p.caught, 'plead'); p.say.forEach((t: string) => add(p.n, t)); add(p.n, D.COMMON.bad, 'angry'); if (bribe) add(p.n, D.COMMON.bribe, 'quiet'); if (p.type === 'tough') add(p.n, D.COMMON.slip, 'shout'); if (p.type === 'hide') add(p.n, D.COMMON.found, 'loud'); };
D.GAMBLERS.forEach(p => person(p)); D.LOOKOUTS.forEach(p => { person(p); D.COMMON.look.forEach(t => add(p.n, t, 'loud')); }); D.RACERS.forEach(p => { person(p, false); racer(p); });
for (const [id, b] of Object.entries(D.BOSS) as any[]) { P = rk(id); person(b.p, [...MIS].some(m => m.bribe && D.BOSS[m.id]?.p.n === b.p.n)); racer(b.p); add('ton', b.end); add('praew', b.end); }
for (const [id, b] of Object.entries(D.BRIEF) as [string, string[]][]) { P = rk(id); const z = (D.NPC as any[])[ZONE(id)]; add(z.n, b[0], 'urgent'); add('ton', b[1]); add('praew', b[2]); add(z.n, b[3]); }
function ZONE(id: string) { return MIS.find(m => m.id === id)!.zone; }
P = 1; for (const m of D.MATES as any[]) { add(m.n, m.ok); add(m.n, m.go, 'run'); add(m.n, m.idle, 'quiet'); add(m.n, D.COMMON.pickup); }
P = 3; for (const c of D.CROWD as any[]) for (const [n, t] of c) add(n, t);
P = 0; for (const w of ['ton', 'praew'] as const) { Object.values(D.ASK[w]).forEach(t => add(w, t as string, t === D.ASK[w].push ? 'angry' : 'calm')); const s: any = D.SHOUT[w]; for (const k in s) add(w, s[k], k === 'tired' ? 'tired' : k === 'miss' || k === 'crash' ? 'loud' : 'shout'); add(w, D.THANKS[w]); }
P = 1; X.CROOKS.forEach(p => person(p, !p.g || p.g[0] === 'goods' || p.g[0] === 'loan' || p.g[0] === 'callc'));
for (const [id, T] of Object.entries(X.THEFT)) { P = rk(id); person(T.p, false); for (const w of ['ton', 'praew']) { T.clue.forEach(c => add(w, c[1])); add(w, T.lie, 'angry'); } for (const [n, , , a, b] of T.sus) { add(n, a); add(n, b); if (n !== T.p.n) add(n, X.CASE.deny, 'angry'); } }
for (const [id, N] of Object.entries(X.NEGO)) { P = rk(id); person(N.p, false); for (const r of N.r) { add(N.p.n, r.q, 'shout'); add(N.p.n, r.y); for (const w of ['ton', 'praew']) r.o.forEach((o, i) => add(w, o, i > 1 ? 'angry' : 'calm')); } add(N.p.n, N.bad, 'angry'); add(N.p.n, N.give, 'plead'); }
P = 0; for (const w of ['ton', 'praew']) { add(w, X.CASE.ask); add(w, X.CASE.more); }
for (const t of Object.values(D.RADIO)) add('ศูนย์วิทยุ', t, 'urgent');
console.log(JSON.stringify(Object.values(out).sort((a, b) => a.p - b.p)));
