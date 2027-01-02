"""สร้างโมเดลตัวละคร (GLB) จากข้อมูล MakeHuman (CC0) + เครื่องแบบตำรวจที่ตัดเพิ่มเอง
ใช้: python3 build_character.py <makehuman/data> <out.glb>
"""
import sys, os, re, json, struct, io, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.spatial import cKDTree

DATA, OUT = sys.argv[1], sys.argv[2]
BROW = os.environ.get('BROW', 'eyebrow012')
HAIR = os.environ.get('HAIR', 'short01')
FONT = os.environ.get('THAI_FONT', '')
P = lambda *a: os.path.join(DATA, *a)
rs = np.random.RandomState(3)

# ------------------------------------------------------------ ร่างกาย
base = np.load(P('3dobjs/base.npz')); T = np.load(P('targets.npz'), allow_pickle=True)
V0 = base['coord'].astype(np.float64)
raw = base['fgstr'].tobytes().decode(); gi = list(base['fgidx']) + [len(raw)]
GN = [raw[gi[i]:gi[i + 1]] for i in range(len(gi) - 1)]
def tgt(name):
    d = np.zeros_like(V0); d[T[f'targets/{name}.index']] = T[f'targets/{name}.vector'] * 1e-3 if T[f'targets/{name}.vector'].dtype.kind == 'i' else T[f'targets/{name}.vector']; return d
M = 'macrodetails/'
SHAPE = {
    M + 'asian-male-young': .66, M + 'caucasian-male-young': .34,
    M + 'universal-male-young-maxmuscle-averageweight': .3, M + 'universal-male-young-averagemuscle-averageweight': .7,
    M + 'height/male-young-maxmuscle-averageweight-maxheight': .05, M + 'proportions/male-young-maxmuscle-averageweight-idealproportions': .9,
    'torso/torso-vshape-incr': .35, 'torso/torso-scale-horiz-incr': .05,
    'chin/chin-width-incr': .38, 'chin/chin-prominent-incr': .25, 'chin/chin-bones-incr': .35, 'head/head-rectangular': .3, 'head/head-fat-decr': .35,
    'eyebrows/eyebrows-trans-down': .2, 'eyebrows/eyebrows-angle-down': .12,
    **{f'eyes/{k}-eye-{n}': w for k in 'lr' for n, w in {'height1-incr': .05, 'height2-incr': .12, 'height3-incr': .05, 'scale-incr': .3, 'corner2-up': .15}.items()}, 'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-decr': .3, 'nose/nose-hump-incr': .2, 'nose/nose-scale-depth-incr': .22, 'nose/nose-nostrils-width-decr': .25,
    'cheek/l-cheek-bones-incr': .3, 'cheek/r-cheek-bones-incr': .3, 'mouth/mouth-scale-horiz-incr': .15, 'mouth/mouth-lowerlip-volume-incr': .05, 'mouth/mouth-cupidsbow-incr': .35, 'mouth/mouth-upperlip-height-incr': .15, 'mouth/mouth-angles-down': .12, 'chin/chin-jaw-drop-incr': .15, 'forehead/forehead-scale-vert-decr': .3, 'neck/neck-scale-horiz-incr': .25,
}
V = V0 + sum(w * tgt(k) for k, w in SHAPE.items())

SK = json.load(open(P('rigs/game_engine.mhskel'))); SD = json.load(open(P('rigs/default.mhskel'))); WG = json.load(open(P('rigs/default_weights.mhw')))['weights']
joint = lambda sk, n: V[sk['joints'][n]].mean(0)
bones, parent, pos = [], [], []
def addb(n, p, x): bones.append(n); parent.append(p); pos.append(x)
B = SK['bones']; todo = [n for n in B if B[n]['parent'] in (None,)]
addb('Root', -1, np.array([0., 0., 0.])); q = ['Root']
while q:
    p = q.pop(0)
    for n in sorted(B):
        if B[n]['parent'] == p: addb(n, bones.index(p), joint(SK, B[n]['head'])); q.append(n)
addb('jaw', bones.index('head'), joint(SD, SD['bones']['jaw']['head']))
for s, S in (('l', 'L'), ('r', 'R')): addb('eye_' + s, bones.index('head'), joint(SD, SD['bones'][f'eye.{S}']['head']))
BI = {n: i for i, n in enumerate(bones)}
owner = {}
for n in B:
    for r in (B[n].get('weights_reference') or B[n].get('reference') or []): owner[r] = n
owner['jaw'] = 'jaw'; owner['eye.L'] = 'eye_l'; owner['eye.R'] = 'eye_r'
def own(n):
    k = n
    while k and k not in owner: k = SD['bones'][k]['parent']
    return owner.get(k, 'Root')
W = np.zeros((len(V), len(bones)))
for n, l in WG.items():
    if not l: continue
    a = np.array(l); W[a[:, 0].astype(int), BI[own(n)]] += a[:, 1]
none = W.sum(1) < 1e-6; W[none, BI['Root']] = 1; W /= W.sum(1, keepdims=True)

# ------------------------------------------------------------ สีหน้า (morph)
def rot(v, c, ax, a, w):
    ax = np.array(ax) / np.linalg.norm(ax); d = v - c; r = d * math.cos(a) + np.cross(ax, d) * math.sin(a) + np.outer(d @ ax, ax) * (1 - math.cos(a)); return (r - d) * w[:, None]
def raww(n):
    w = np.zeros(len(V)); a = np.array(WG[n]); w[a[:, 0].astype(int)] = a[:, 1]; return w
def lid(a_up, a_lo):
    d = np.zeros_like(V)
    for S in 'LR':
        c = joint(SD, SD['bones'][f'eye.{S}']['head'])
        for n, a in (('orbicularis03', a_up), ('orbicularis04', a_lo)): d += rot(V, c, (1, 0, 0), a, raww(f'{n}.{S}'))
    return d
MORPH = {
    'blink': lid(.42, -.1), 'squint': lid(.13, -.12) + .5 * tgt('eyebrows/eyebrows-trans-down'), 'wide': lid(-.16, .06) + 1.1 * tgt('eyebrows/eyebrows-trans-up'),
    'angry': 1.0 * tgt('eyebrows/eyebrows-angle-down') + .9 * tgt('eyebrows/eyebrows-trans-down') + .35 * tgt('mouth/mouth-angles-down') + lid(.1, -.08),
    'smile': 1.0 * tgt('mouth/mouth-angles-up') + .7 * tgt('mouth/mouth-scale-horiz-incr') + .35 * tgt('cheek/l-cheek-volume-incr') + .35 * tgt('cheek/r-cheek-volume-incr') + .4 * tgt('mouth/mouth-laugh-lines-in') + lid(.05, -.13),
}

# ------------------------------------------------------------ ตัวช่วยเรขาคณิต
S10 = .1
class Part:
    def __init__(s, v, f, uv, w, morph=None, n=None): s.v, s.f, s.uv, s.w, s.m, s.n = v, f, uv, w, morph, n
def normals(v, f):
    fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); n = np.zeros_like(v)
    for i in range(3): np.add.at(n, f[:, i], fn)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
def split(v, fv, fuv, uv, w, morph=None):
    """quad + uv แยก -> สามเหลี่ยมที่ vertex ใช้ uv เดียว; normal คิดก่อนแยกจึงไม่เห็นรอยต่อ"""
    tri = np.concatenate([fv[:, [0, 1, 2]], fv[:, [0, 2, 3]]]); tu = np.concatenate([fuv[:, [0, 1, 2]], fuv[:, [0, 2, 3]]])
    ok = (tri[:, 0] != tri[:, 1]) & (tri[:, 1] != tri[:, 2]) & (tri[:, 0] != tri[:, 2]); tri, tu = tri[ok], tu[ok]; n = normals(v, tri)
    key = tri.ravel().astype(np.int64) * 100000 + tu.ravel(); u, inv = np.unique(key, return_inverse=True); vi, ui = u // 100000, u % 100000
    m = {k: d[vi] for k, d in morph.items()} if morph else None; t = uv[ui].copy(); t[:, 1] = 1 - t[:, 1]
    return Part(v[vi], inv.reshape(-1, 3), t, w[vi], m, n[vi])
def proxy(path):
    txt = open(path, errors='ignore').read().split('\n'); sc = {}; rows = []; dele = []; mode = None
    for l in txt:
        p = l.split()
        if not p or p[0][0] == '#': continue
        if p[0] in ('x_scale', 'y_scale', 'z_scale'): a, b = V0[int(p[1])], V0[int(p[2])]; i = 'xyz'.index(p[0][0]); sc[i] = (int(p[1]), int(p[2]), float(p[3])); continue
        if p[0] == 'verts': mode = 'v'; continue
        if p[0] == 'delete_verts': mode = 'd'; continue
        if mode == 'd':
            if not re.match(r'^[\d\s-]+$', l): mode = None; continue
            k = 0
            while k < len(p):
                if k + 2 < len(p) and p[k + 1] == '-': dele += range(int(p[k]), int(p[k + 2]) + 1); k += 3
                else: dele.append(int(p[k])); k += 1
        elif mode == 'v':
            if re.match(r'^-?[\d.]+$', p[0]): rows.append([float(x) for x in p])
            elif rows: mode = None
    idx = np.array([[int(r[0])] * 3 if len(r) == 1 else [int(r[0]), int(r[1]), int(r[2])] for r in rows]); wt = np.array([[1, 0, 0] if len(r) == 1 else r[3:6] for r in rows]); off = np.array([[0, 0, 0] if len(r) == 1 else r[6:9] for r in rows])
    def fit(C):
        s = np.array([abs(C[sc[i][0]][i] - C[sc[i][1]][i]) / sc[i][2] if i in sc else 1. for i in range(3)]); return (C[idx] * wt[:, :, None]).sum(1) + off * s
    w = (W[idx] * np.clip(wt, 0, None)[:, :, None]).sum(1); w /= w.sum(1, keepdims=True)
    z = np.load(path.replace('.mhclo', '.npz')); return fit, w, z, dele
def tris(z): f = z['fvert'].astype(int); return np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])

# ------------------------------------------------------------ เสื้อผ้า
fitO, wO, zO, delO = proxy(P('clothes/male_casualsuit01/male_casualsuit01.mhclo')); vO = fitO(V)
fv, fu, uvO = zO['fvert'].astype(int), zO['fuvs'].astype(int), zO['texco']
fc = uvO[fu].mean(1)
shoe = (fc[:, 0] < .32) & (fc[:, 1] > .68) | (fc[:, 0] > .7) & (fc[:, 1] > .8)
lo = {s: pos[BI[f'lowerarm_{s}']] for s in 'lr'}; ha = {s: pos[BI[f'hand_{s}']] for s in 'lr'}
def fore(v):  # ระยะตามปลายแขน 0=ศอก 1=ข้อมือ (แขนข้างที่ใกล้)
    out = np.full(len(v), -9.)
    for s, sg in (('l', 1), ('r', -1)):
        ax = ha[s] - lo[s]; L = ax @ ax; k = (v - lo[s]) @ ax / L; m = (v[:, 0] * sg > 0) & (np.abs(v[:, 0]) > abs(lo[s][0]) * .8); out[m] = k[m]
    return out
CUT = .2
fa = fore(vO)
for s, sg in (('l', 1), ('r', -1)):  # ดันขอบให้ตรงแนวตัด
    m = (np.abs(fa - CUT) < .1) & (vO[:, 0] * sg > 0) & (fa > CUT); ax = ha[s] - lo[s]; vO[m] -= np.outer((fa[m] - CUT), ax)
fa2 = fore(vO); keep = ~shoe & (fa2[fv].max(1) < CUT + .012)
for s, sg in (('l', 1), ('r', -1)):  # สอดขากางเกงเข้าบู๊ต
    an, kn_ = pos[BI[f'foot_{s}']], pos[BI[f'calf_{s}']]; m = (vO[:, 0] * sg > 0) & (vO[:, 1] < an[1] + 2.1); h = vO[m][:, 1] - an[1]; ax_ = an + (kn_ - an) * (h / (kn_[1] - an[1]))[:, None]; rd = vO[m] - ax_; rd[:, 1] = 0; L = np.linalg.norm(rd, axis=1); mxr = np.interp(h, [.9, 1.2, 1.5, 2.1], [.42, .5, .68, 9]); q = np.minimum(1, mxr / np.maximum(L, 1e-6)); vv = ax_ + rd * q[:, None]; vO[m] = vv
    lowf = (vO[fv][:, :, 1].max(1) < an[1] + .85) & (vO[fv][:, :, 0].mean(1) * sg > 0); keep &= ~lowf
nk = pos[BI['neck_01']]; m = (np.abs(vO[:, 0]) < .8) & (vO[:, 2] > nk[2] - .05) & (vO[:, 1] > nk[1] - 1.15) & (vO[:, 1] < nk[1] + .3); hh_ = np.clip((vO[m][:, 1] - (nk[1] - 1.05)) / 1.0, 0, 1); pull = np.sin(np.clip(hh_, 0, 1) * np.pi) ** .7 * .5 * np.clip((.8 - np.abs(vO[m][:, 0])) / .45, 0, 1); vO[m, 0] *= 1 - pull
# ผ้าพองเล็กน้อยไม่ให้ผิวทะลุ
nO = normals(vO, tris(zO)); vO = vO + nO * .03
outfit = split(vO, fv[keep], fu[keep], uvO, wO)
OT = np.concatenate([fv[keep][:, [0, 1, 2]], fv[keep][:, [0, 2, 3]]]); tree = cKDTree(vO[np.unique(OT)]); treeI = np.unique(OT)
TA, TB, TC = vO[OT[:, 0]], vO[OT[:, 1]], vO[OT[:, 2]]
def ray(o, d, far=False, mx=9.):
    e1, e2 = TB - TA, TC - TA; h = np.cross(d, e2); a = (e1 * h).sum(1); a = np.where(np.abs(a) < 1e-9, 1e-9, a); f = 1 / a; s = o - TA; u = f * (s * h).sum(1); qv = np.cross(s, e1); v = f * (qv @ d); t = f * (e2 * qv).sum(1)
    ok = (u >= -1e-4) & (v >= -1e-4) & (u + v <= 1.0002) & (t > 1e-3) & (t < mx)
    if not ok.any(): return None
    i = np.where(ok)[0]; i = i[np.argmax(t[i]) if far else np.argmin(t[i])]; n = np.cross(e1[i], e2[i]); return o + d * t[i], n / np.linalg.norm(n)
def wnear(v): d, i = tree.query(v, k=4); k = 1 / (d + .05); k /= k.sum(1, keepdims=True); return (wO[treeI[i]] * k[:, :, None]).sum(1)

G = {}  # วัสดุ -> parts
def put(mat, part): G.setdefault(mat, []).append(part)
put('uniform', outfit)
fitS, wS, zS, delS = proxy(P('clothes/shoes03/shoes03.mhclo')); vS = fitS(V)
put('boot', split(vS, zS['fvert'].astype(int), zS['fuvs'].astype(int), zS['texco'], wS))

# ผิวหนังที่มองเห็น
hide = np.zeros(len(V), bool); hide[delO] = True; hide[delS] = True
fb = fore(V); hide &= ~(fb > CUT - .1)
bf = base['fvert'].astype(int); bu = base['fuvs'].astype(int); isb = np.array([GN[g] == 'body' for g in base['group']])
show = isb & ~hide[bf].all(1); ay = pos[BI['foot_l']][1]; show &= ~((V[bf][:, :, 1].max(1) < ay + 1.2))
put('skin', split(V, bf[show], bu[show], base['texco'], W, MORPH))
lw = raww('oris05'); MOUTH = (V * lw[:, None]).sum(0) / lw.sum(); lw = raww('oris01'); MOUTH = (MOUTH + (V * lw[:, None]).sum(0) / lw.sum()) / 2
def add_proxy(mat, path, morph=True, xf=None):
    fit, w, z, _ = proxy(path); v = fit(V); v = xf(v) if xf else v
    put(mat, split(v, z['fvert'].astype(int), z['fuvs'].astype(int), z['texco'], w, {k: fit(V + d) - fit(V) for k, d in MORPH.items()} if morph else None))
add_proxy('eye', P('eyes/high-poly/high-poly.mhclo'), False);  add_proxy('lash', P('eyelashes/eyelashes02/eyelashes02.mhclo'))
add_proxy('teeth', P('teeth/teeth_base/teeth_base.mhclo'), False)
t_ = G['teeth'][0]; t_.v[t_.w[:, BI['jaw']] < .5] += [0, -.06, .0]  # ฟันบนพ้นริมฝีปากเวลาอ้าปาก
st = tris({'fvert': bf[show]}); skI = np.unique(st); skT = cKDTree(V[skI]); SA, SB, SC_ = V[st[:, 0]], V[st[:, 1]], V[st[:, 2]]
def facez(x, y):  # ความลึกผิวหน้าที่ (x,y)
    e1, e2 = SB - SA, SC_ - SA; a = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; a = np.where(np.abs(a) < 1e-9, 1e-9, a); qx, qy = x - SA[:, 0], y - SA[:, 1]; u = (qx * e2[:, 1] - qy * e2[:, 0]) / a; w = (e1[:, 0] * qy - e1[:, 1] * qx) / a; ok = (u > -.001) & (w > -.001) & (u + w < 1.001); i = np.where(ok)[0]; zz = SA[i, 2] + u[i] * e1[i, 2] + w[i] * e2[i, 2]; k = i[zz.argmax()]; BT.append((st[k], (1 - u[k] - w[k], u[k], w[k]))); return zz.max()
BT = []; bfit, _, _, _ = proxy(P('eyebrows/eyebrow008/eyebrow008.mhclo')); bp = bfit(V); bp = bp[bp[:, 0] > 0]; bx0, bx1 = bp[:, 0].min(), bp[:, 0].max(); by = bp[:, 1].mean(); print('คิ้ว', bx0, bx1, by, 'ตา', pos[BI['eye_l']])
for sg in (1, -1):  # คิ้วหนา: หัวคิ้วตั้ง ยกขึ้นถึง 2/3 แล้วเรียวลง
    v, uv, f = [], [], []; BT.clear(); nu, nv = 24, 6
    for i in range(nu + 1):
        t = i / nu; x = bx0 + .01 + (bx1 - bx0) * .98 * t; mid = by + np.interp(t, [0, .3, .66, 1], [-.02, .0, .035, -.03]); h = np.interp(t, [0, .12, .6, .82, 1], [.11, .135, .125, .085, .035])
        for j in range(nv + 1): y = mid + (.5 - j / nv) * h; v.append((sg * x, y, facez(sg * x, y) + .016)); uv.append((t, j / nv))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; f += [(a, a + 1, a + nv + 2), (a, a + nv + 2, a + nv + 1)]
    v = np.array(v); f = np.array(f); n = normals(v, f)
    if n[:, 2].mean() < 0: f = f[:, ::-1]; n = -n
    bi, bw_ = np.array([b[0] for b in BT]), np.array([b[1] for b in BT]); pick = lambda A_: (A_[bi] * bw_[:, :, None]).sum(1)
    put('brow', Part(v, f, np.array(uv), pick(W), {k: pick(d) for k, d in MORPH.items()}, n))
hc = pos[BI['head']] + np.array([0, 1.0, .1])
def volume(v):  # ยกโคนผมด้านบนให้มีวอลลุ่ม
    v = hc + (v - hc) * np.array([1.03, 1.03, 1.03]); k = np.clip((v[:, 1] - hc[1] - .1) / .7, 0, 1) ** 1.3; f = np.clip((v[:, 2] - hc[2] + .5) / 1.2, 0, 1); v[:, 1] += k * (.1 + .16 * f); v[:, 2] += k * f * .03; fr = np.clip((v[:, 2] - hc[2] - .25) / .35, 0, 1) * np.clip((.75 - np.abs(v[:, 0])) / .3, 0, 1); v[:, 1] -= fr * .1; v[:, 2] += fr * .035; return v
add_proxy('hair', P(f'hair/{HAIR}/{HAIR}.mhclo'), False, volume)
HP = G['hair'][0]; HT = HP.f; Ha, Hb, Hc = HP.v[HT[:, 0]], HP.v[HT[:, 1]], HP.v[HT[:, 2]]
HD = np.concatenate([Ha * a + Hb * b + Hc * (1 - a - b) for a in np.linspace(0, 1, 6) for b in np.linspace(0, 1, 6) if a + b <= 1.001])
hs = V[st][:, :, 1].min(1) > pos[BI['eye_l']][1] - .1; nh = len(Ha); Ha, Hb, Hc = np.concatenate([Ha, SA[hs]]), np.concatenate([Hb, SB[hs]]), np.concatenate([Hc, SC_[hs]])
def hray(o, d):  # จุดนอกสุดของหนังศีรษะ/ผมตามทิศ d
    e1, e2 = Hb - Ha, Hc - Ha; h = np.cross(d, e2); a = (e1 * h).sum(1); a = np.where(np.abs(a) < 1e-9, 1e-9, a); q = o - Ha; u = (q * h).sum(1) / a; qv = np.cross(q, e1); w = qv @ d / a; t = (e2 * qv).sum(1) / a; ok = (u > -.01) & (w > -.01) & (u + w < 1.01) & (t > 0); return o + d * t[ok].max() if ok.any() else None
def lock(az, el, flow, L, wd, lift, curl, ci, n=11, nk=4):
    """ปอยผมไหลไปตามผิวศีรษะ: az/el โคน, flow ทิศปัด, lift ความพอง (dm), curl ทิศลงเพิ่มช่วงปลาย"""
    d = np.array([math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)]); pts = []; fl = np.array(flow, float); fl /= np.linalg.norm(fl); rad = None
    for i in range(n):
        t = i / (n - 1); r = hray(hc, d)
        if r is None: rad = rad * .995 if rad else .9
        else: q_ = np.linalg.norm(r - hc); rad = q_ if rad is None else max(min(q_, rad + .08), rad - .08)
        pts.append(hc + d * (rad - .05 * (1 - min(1, t * 5)) + .025 + lift * math.sin(math.pi * min(1, t ** .75)) ** .9 + .02 * t)); g = fl + np.array([0, -curl * t * t, 0]); g = g - d * (g @ d); g /= np.linalg.norm(g); d = d + g * L / (n - 1) / max(rad, .7); d /= np.linalg.norm(d)
    pts = np.array(pts); tg = np.gradient(pts, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); v, uv, f = [], [], []
    for i in range(n):
        out = pts[i] - hc; out /= np.linalg.norm(out); side = np.cross(tg[i], out); side /= np.linalg.norm(side); t = i / (n - 1); w_ = wd * (.75 + .5 * math.sin(t * math.pi) - .55 * t)
        for k in range(nk + 1): a = k / nk - .5; v.append(pts[i] + side * a * w_ - out * a * a * w_ * .9); uv.append(((ci + k / nk) / 8, 1 - t * .98 - .01))
    for i in range(n - 1):
        for k in range(nk): a = i * (nk + 1) + k; f += [(a, a + 1, a + nk + 2), (a, a + nk + 2, a + nk + 1)]
    v, f = np.array(v), np.array(f); nn = normals(v, f); out = v - hc; out /= np.linalg.norm(out, axis=1, keepdims=True); nn = nn * np.sign((nn * out).sum(1, keepdims=True)); nn = nn * .6 + out * .6; nn /= np.linalg.norm(nn, axis=1, keepdims=True); w0 = np.zeros((len(v), len(bones))); w0[:, BI['head']] = 1; uv = np.array(uv); uv[:, 1] = 1 - uv[:, 1]; put('lock', Part(v, f, uv, w0, None, nn))
rl = np.random.RandomState(11); PT = .5  # รอยแสกซ้าย ผมปัดไปทางขวาเป็นลอนใหญ่
for row, (el, cnt, sp, lf) in enumerate(((.42, 24, .95, .17), (.55, 24, 1.1, .24), (.7, 22, 1.3, .25), (.88, 20, 1.7, .2), (1.08, 16, 2.4, .14), (1.32, 11, 3.0, .1))):
    for i in range(cnt):
        az = (i / (cnt - 1) * 2 - 1) * sp + rl.uniform(-.04, .04); e_ = el + rl.uniform(-.04, .04) - .1 * az ** 2 * (row < 3); big = az < PT
        if big: fl = np.array([-.95 + rl.uniform(-.12, .12), (.62, .45, .1, -.1, -.2, -.3)[row] + rl.uniform(-.08, .08), (.18, -.05, -.3, -.55, -.85, -1)[row] + rl.uniform(-.1, .1)]); lock(az, e_, fl, rl.uniform(1.15, 1.5) * (1, 1, 1, .95, .9, .9)[row], rl.uniform(.17, .28), lf * rl.uniform(.85, 1.15) * min(1, .55 + (PT - az) * 1.2), rl.uniform(.9, 1.4), rl.randint(8))
        else: fl = np.array([.7 + rl.uniform(-.12, .12), .25 - row * .12, -.55 + rl.uniform(-.1, .1)]); lock(az, e_, fl, rl.uniform(.75, 1.0), rl.uniform(.17, .26), lf * .62 * rl.uniform(.85, 1.15), rl.uniform(1.2, 1.8), rl.randint(8))
HDd = HD - hc; Haz = np.arctan2(HDd[:, 0], HDd[:, 2]); Hel = np.arctan2(HDd[:, 1], np.hypot(HDd[:, 0], HDd[:, 2]))
for k in range(150):  # ไรผมด้านหน้า: เส้นเล็กงอกจากหน้าผาก กลบขอบวิก
    az = (k / 149 * 2 - 1) * 1.0 + rl.uniform(-.02, .02); m = np.abs(Haz - az) < .05; m &= Hel > .1
    if not m.any(): continue
    e_ = Hel[m].min() - rl.uniform(-.02, .05); sd = -1 if az < PT else 1; lock(az, e_, (sd * rl.uniform(.35, .8), 1, rl.uniform(-.1, .15)), rl.uniform(.3, .5), rl.uniform(.05, .1), .03 + .05 * rl.rand(), .2, rl.randint(8), 7, 2)
for az, L, x, w_ in ((-.36, .62, -.3, .12), (-.48, .55, -.22, .1), (-.24, .46, -.5, .09), (-.55, .66, -.12, .1)): lock(az, .6, (x, -.9, .2), L, w_, .05, .5, rl.randint(8))  # ปอยตกข้างขมับขวา
for s_ in (1, -1):
    for r_ in range(4):
        for i in range(9): lock(s_ * (1.12 + i * .22 + rl.uniform(-.05, .05)), .5 - r_ * .17 + rl.uniform(-.04, .04), (s_ * .05, -.75, -.65 if i < 4 else -.25), rl.uniform(.45, .62), rl.uniform(.18, .26), .035, .4, rl.randint(8))

# ------------------------------------------------------------ ชิ้นส่วนที่ตัดเพิ่ม
def grid(Pf, nu, nv, closed=False):
    """Pf(u,v)->ตำแหน่ง; คืน v,f,uv"""
    v, t = [], []
    for j in range(nv + 1):
        for i in range(nu + 1): v.append(Pf(i / nu, j / nv)); t.append((i / nu, 1 - j / nv))
    f = []
    for j in range(nv):
        for i in range(nu): a = j * (nu + 1) + i; b = a + 1; c = a + nu + 1; d = c + 1; f += [(a, b, d), (a, d, c)]
    return np.array(v, float), np.array(f), np.array(t, float)
ATL = {}  # ชื่อช่องใน atlas -> uv rect
def cell(t, name): x0, y0, x1, y1 = ATL[name]; r = t.copy(); r[:, 0] = x0 + t[:, 0] * (x1 - x0); r[:, 1] = y0 + (1 - t[:, 1]) * (y1 - y0); return r
AS = 1024
for n, r in {'pocket': (0, 0, 256, 300), 'flap': (256, 0, 512, 110), 'cargo': (512, 0, 800, 330), 'strap': (256, 120, 512, 220), 'plain': (20, 320, 240, 480), 'name': (256, 340, 768, 440), 'rib': (256, 460, 768, 600), 'cuff': (0, 620, 512, 740), 'patch': (800, 0, 1024, 250), 'placket': (820, 300, 900, 1000)}.items(): ATL[n] = tuple(x / AS for x in r)
def conform(mat, cellname, c, ux, uy, w, h, d, off=.035, nu=12, nv=12, shape=None, flip=False, thick=None, rigid=False):
    """แผ่นผ้าแนบผิวเสื้อ: c จุดกลาง, ux/uy แกนแผ่น, d ทิศยิงเข้าหาตัว"""
    c, ux, uy, d = (np.array(x, float) for x in (c, ux, uy, d)); cache = {}
    def Pf(u, v):
        x, y = (u - .5) * w, (.5 - v) * h
        if shape: x, y = shape(u, v, x, y)
        o = c + ux * x + uy * y - d * 2.2; r = ray(o, d); p = r[0] if r else o + d * 2.2
        e = min(u, 1 - u, v, 1 - v); k = min(1, e / .07) if thick is None else thick(u, v, e); return p - d * (off * k + .006)
    v, f, t = grid(Pf, nu, nv); n = normals(v, f)
    if (n @ -d).mean() < 0: f = f[:, ::-1]
    put(mat, Part(v, f, cell(t, cellname) if cellname else t, np.repeat(wnear(v.mean(0)[None]), len(v), 0) if rigid else wnear(v), None, normals(v, f)))
def solid(mat, v, f, at=None, uv=None, hard=True):
    v, f = np.asarray(v, float), np.asarray(f)
    w = wnear(np.array([at if at is not None else v.mean(0)]))
    if hard: v2 = v[f].reshape(-1, 3); f2 = np.arange(len(v2)).reshape(-1, 3); uv2 = (np.zeros((len(v), 2)) if uv is None else uv)[f].reshape(-1, 2); v, f, uv = v2, f2, uv2
    put(mat, Part(v, f, np.zeros((len(v), 2)) if uv is None else uv, np.repeat(w, len(v), 0), None, normals(v, f)))
def rbox(w, h, d, b):  # กล่องขอบมน
    n = 5; v, f = [], []
    def face(ax, sg):
        o = len(v); a, bx = [(1, 2), (2, 0), (0, 1)][ax]
        for i in range(n + 1):
            for j in range(n + 1):
                p = np.zeros(3); p[ax] = sg; p[a] = (i / n * 2 - 1); p[bx] = (j / n * 2 - 1); v.append(p)
        for i in range(n):
            for j in range(n): q0 = o + i * (n + 1) + j; A = (q0, q0 + n + 1, q0 + n + 2); C = (q0, q0 + n + 2, q0 + 1); f.extend([A, C] if sg > 0 else [A[::-1], C[::-1]])
    for ax in range(3):
        for sg in (1, -1): face(ax, sg)
    H = np.array([w, h, d]) / 2; v = np.array(v); inner = H - b; s = np.sign(v) * np.maximum(np.abs(v), 0) ; p = np.where(np.abs(v) > .59, np.sign(v) * (inner + b * (np.abs(v) - .6) / .4), v / .6 * inner); c = np.clip(p, -inner, inner); dlt = p - c; L = np.linalg.norm(dlt, axis=1, keepdims=True); p = np.where(L > 1e-9, c + dlt / np.maximum(L, 1e-9) * b, p)
    u, inv = np.unique(np.round(p, 5), axis=0, return_inverse=True); return u, inv.ravel()[np.array(f)]
def frame(n, up=(0, 1, 0)):
    n = np.array(n, float); n /= np.linalg.norm(n); x = np.cross(up, n); x /= np.linalg.norm(x); return np.stack([x, np.cross(n, x), n], 1)
def place(mat, geo, p, R, hard=False, at=None): v, f = geo; solid(mat, v @ R.T + p, f, at if at is not None else p, None, hard)
def cyl(r, h, n=16, r2=None):
    r2 = r if r2 is None else r2; a = np.linspace(0, 2 * np.pi, n, endpoint=False); c = np.stack([np.cos(a), np.sin(a)], 1); v = np.concatenate([np.c_[c * r, np.full(n, -h / 2)], np.c_[c * r2, np.full(n, h / 2)], [[0, 0, -h / 2], [0, 0, h / 2]]]); f = []
    for i in range(n): k = (i + 1) % n; f += [(i, k, n + k), (i, n + k, n + i), (2 * n, k, i), (2 * n + 1, n + i, n + k)]
    return v, np.array(f)
def star(r, n=8, ri=.52, h=.035):
    v = [[0, 0, h]]; a = [math.pi / 2 + i * math.pi / n for i in range(2 * n)]
    for i, q in enumerate(a): v.append([math.cos(q) * r * (1 if i % 2 == 0 else ri), math.sin(q) * r * (1 if i % 2 == 0 else ri), 0])
    return np.array(v), np.array([(0, 1 + i, 1 + (i + 1) % (2 * n)) for i in range(2 * n)])
def tube(mat, pts, r, seg=8, twist=0, strands=0, wfix=None):
    pts = np.array(pts, float); n = len(pts); tg = np.gradient(pts, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); nrm = np.cross(tg[0], [0.3, .9, .2]); nrm /= np.linalg.norm(nrm); v, f = [], []; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    for i in range(n):
        nrm = nrm - tg[i] * (nrm @ tg[i]); nrm /= np.linalg.norm(nrm); b = np.cross(tg[i], nrm)
        for k in range(seg): a = k / seg * 2 * np.pi; v.append(pts[i] + (nrm * math.cos(a) + b * math.sin(a)) * r)
    for i in range(n - 1):
        for k in range(seg): a = i * seg + k; b = i * seg + (k + 1) % seg; f += [(a, b, b + seg), (a, b + seg, a + seg)]
    v = np.array(v); f = np.array(f); put(mat, Part(v, f, np.zeros((len(v), 2)), wnear(v) if wfix is None else np.repeat(wnear(np.array([wfix])), len(v), 0), None, normals(v, f)))
def braid(pts, r):  # เชือกถัก 3 เกลียว
    pts = np.array(pts, float); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; n = max(40, int(L[-1] / .035)); s = np.linspace(0, L[-1], n); p = np.stack([np.interp(s, L, pts[:, i]) for i in range(3)], 1)
    for _ in range(3): p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
    tg = np.gradient(p, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); nn = np.cross(tg, [.2, .5, .85]); nn /= np.linalg.norm(nn, axis=1, keepdims=True); bb = np.cross(tg, nn)
    for k in range(3): a = s / (r * 2.3) + k * 2 * np.pi / 3; tube('cord', p + (nn * np.cos(a)[:, None] + bb * np.sin(a)[:, None] * .8) * r * .55, r * .62, 6)

X, Y, Z = np.eye(3); chestY = pos[BI['spine_03']][1]; shY = pos[BI['upperarm_l']][1]; shX = pos[BI['upperarm_l']][0]; neckY = pos[BI['neck_01']][1]; hipY = pos[BI['thigh_l']][1]
PY = shY - 1.28; PX = shX * .52
for s in (1, -1):
    conform('cloth', 'pocket', (s * PX, PY, 0), X, Y, 1.14, 1.3, -Z, .03, 12, 12, lambda u, v, x, y: (x, y + (abs(u - .5) * .22 if v > .85 else 0)))
    conform('cloth', 'flap', (s * PX, PY + .58, 0), X, Y, 1.22, .5, -Z, .065, 14, 6, lambda u, v, x, y: (x, y - v * (.5 - abs(u - .5)) * .28))
    r = ray(np.array([s * PX, PY + .37, 3.]), -Z); place('metal', cyl(.055, .05), r[0] + Z * .08, frame(r[1] if r[1][2] > 0 else -r[1]))
    conform('cloth', 'patch', (s * PX, 0, 0), X, Y, .01, .01, -Z, 0, 1, 1) if 0 else None
# เครื่องหมาย ป้ายชื่อ แพรแถบ
conform('decal', 'name', (-PX, PY + 1.0, 0), X, Y, .92, .2, -Z, .05, 8, 2, thick=lambda u, v, e: 1)
conform('decal', 'rib', (PX - .05, PY + 1.03, 0), X, Y, .78, .22, -Z, .05, 8, 2, thick=lambda u, v, e: 1)
r = ray(np.array([-PX, PY + 1.32, 3.]), -Z); R = frame(r[1] if r[1][2] > 0 else -r[1]); c = r[0] + R[:, 2] * .05
place('metal', star(.1, 8, .6, .05), c, R, True)
for s in (1, -1):  # ปีก
    for i in range(5):
        y = .045 - i * .028; L = .42 - i * .065; q = np.array([[0, y + .016, .02], [s * L, y + .05 - i * .004, .0], [s * (L - .03), y + .018, .012], [0, y - .014, .03]]); solid('metal', q @ R.T + c, np.array([(0, 1, 2), (0, 2, 3)]) if s < 0 else np.array([(0, 2, 1), (0, 3, 2)]), c)
# อินทรธนู
for s in (1, -1):
    a, b = neckY * 0 + shX * .5, shX * .99; cx = (a + b) / 2
    sh = lambda u, v, x, y, s=s: (x, y * (1 if (u if s > 0 else 1 - u) > .2 else .72 + (u if s > 0 else 1 - u) * 1.4))
    top = ray(np.array([s * cx, shY + 2.5, -.12]), -Y); zc = -.12 if top is None else -.1
    conform('cloth', 'strap', (s * cx, shY + .5, zc), X, Z, b - a, .46, -Y, .06, 14, 6, sh, thick=lambda u, v, e: 1 if e > .01 else .35)
    for k, (t, g, rr) in enumerate(((.18, cyl(.05, .05), 0), (.42, star(.1, 8, .5), 0), (.64, star(.125, 12, .72, .05), 0), (.86, star(.1, 8, .5), 0))):
        xx = s * (a + (b - a) * t); r = ray(np.array([xx, shY + 2.5, zc]), -Y)
        if r: n = r[1] if r[1][1] > 0 else -r[1]; place('metal', g, r[0] + n * .085, frame(n, (0, 0, 1)), k > 0)
# ปกเสื้อ: เครื่องหมายโลหะ
for s in (1, -1):
    r = ray(np.array([s * .36, neckY - .33, 3.]), -Z)
    if r: n = r[1] if r[1][2] > 0 else -r[1]; place('metal', star(.095, 12, .78, .045), r[0] + n * .03, frame(n), True); place('metal', cyl(.05, .03), r[0] + n * .05, frame(n))
# กระดุมสาบเสื้อ
for i in range(6):
    r = ray(np.array([.0, neckY - .95 - i * .6, 3.]), -Z)
    if r and r[0][1] > hipY + 1.1: place('button', cyl(.045, .03, 12), r[0] + Z * .03, frame(r[1] if r[1][2] > 0 else -r[1]))
# สายยศแดง พาดรอบไหล่ซ้าย
c = pos[BI['upperarm_l']] + np.array([-.28, -.28, 0]); ax = np.array([.93, .25, .0]); ax /= np.linalg.norm(ax); e1 = np.cross(Z, ax); e1 /= np.linalg.norm(e1); e1 *= np.sign(e1[1]); e2 = np.cross(ax, e1); e2 *= np.sign(e2[2])
for off, sl in ((.0, 0), (.13, .22)):
    pt = []
    for a in np.linspace(-.5, 2 * np.pi - .5, 60):
        d = e1 * math.cos(a) + e2 * math.sin(a); o = c - ax * off; r = ray(o, d, True, 2.2); k = r[0] if r else o + d * .9; front = max(0, math.sin(a)) * max(0, -math.cos(a) + .3); pt.append(k + d * .07 - Y * sl * front)
    pt.append(pt[0]); braid(pt, .062)
r = ray(c + np.array([-.1, -.55, 2.5]), -Z)
# เข็มขัด + อุปกรณ์
by = hipY + .98; cz = 0.
def waist(a, y):
    o = np.array([0, y, 0.]); d = np.array([math.sin(a), 0, math.cos(a)]); r = ray(o, d, True, 3); return (r[0] if r else o + d * 1.4), d
RB = []
for i in range(64):
    a = i / 64 * 2 * np.pi; RB.append(max(np.linalg.norm((waist(a, y)[0] * [1, 0, 1])) for y in (by - .2, by, by + .2)))
RB = np.array(RB); RB = (np.roll(RB, 1) + RB * 2 + np.roll(RB, -1)) / 4 + .05
rb = lambda a: np.interp((a % (2 * np.pi)) / (2 * np.pi) * 64, np.arange(65), np.r_[RB, RB[0]])
def ring(mat, y, h, th, off=0., n=72):
    prof = [(-h / 2, 0), (-h / 2, th * .8), (-h / 2 + .03, th), (h / 2 - .03, th), (h / 2, th * .8), (h / 2, 0)]; v, f = [], []
    for i in range(n):
        a = i / n * 2 * np.pi
        for (dy, dr) in prof: v.append(np.array([math.sin(a), 0, math.cos(a)]) * (rb(a) + dr + off) + Y * (y + dy))
    m = len(prof)
    for i in range(n):
        for k in range(m - 1): a = i * m + k; b = ((i + 1) % n) * m + k; f += [(a, b, b + 1), (a, b + 1, a + 1)]
    v = np.array(v); f = np.array(f); put(mat, Part(v, f, np.zeros((len(v), 2)), wnear(v), None, normals(v, f)))
ring('leather', by, .44, .07)
def onbelt(a, out=0., dy=0.): d = np.array([math.sin(a), 0, math.cos(a)]); return d * (rb(a) + .08 + out) + Y * (by + dy), frame(d)
p, R = onbelt(0); place('metal', rbox(.66, .46, .06, .025), p, R); place('metal', star(.17, 5, .42, .05), p + Z * .035, R, True)
for s in (1, -1): place('leather', rbox(.12, .5, .1, .02), *onbelt(s * .52, .0))
def gear(a, parts):
    for mat, geo, x, y, z, hard in parts: p, R = onbelt(a); place(mat, geo, p + R @ np.array([x, y, z]), R, hard, p)
# ซองปืน (ขวา)
gear(-1.52, [('leather', rbox(.46, .95, .34, .08), 0, -.32, .2, 0), ('leather', rbox(.36, .6, .3, .08), -.04, -.92, .2, 0), ('gun', rbox(.2, .55, .2, .05), .12, .28, .22, 0), ('gun', rbox(.5, .2, .2, .04), 0, .42, .22, 0), ('leather', rbox(.5, .12, .38, .03), 0, .02, .2, 0), ('metal', cyl(.035, .03), 0, .02, .41, 0)])
# วิทยุ (ซ้าย)
gear(1.28, [('leather', rbox(.42, .62, .3, .06), 0, -.22, .17, 0), ('gun', rbox(.36, .72, .24, .05), 0, .16, .17, 0), ('gun', (cyl(.05, .75)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.05, .75)[1]), .1, .82, .14, 0), ('gun', (cyl(.045, .14)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.045, .14)[1]), -.08, .56, .16, 0), ('leather', rbox(.44, .1, .33, .03), 0, .0, .17, 0)])
gear(.86, [('leather', rbox(.46, .5, .24, .06), 0, -.06, .12, 0), ('leather', rbox(.48, .24, .27, .05), 0, .1, .12, 0), ('metal', cyl(.032, .03), 0, .02, .26, 0)])
gear(-.95, [('leather', rbox(.42, .54, .24, .06), 0, -.06, .12, 0), ('leather', rbox(.44, .22, .27, .05), 0, .12, .12, 0), ('metal', cyl(.032, .03), 0, .04, .26, 0)])
gear(1.8, [('gun', (cyl(.085, .95)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.085, .95)[1]), 0, -.15, .12, 0), ('gun', (cyl(.12, .2)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.12, .2)[1]), 0, .36, .12, 0), ('leather', rbox(.28, .34, .26, .04), 0, -.12, .12, 0)])
gear(2.5, [('leather', rbox(.5, .44, .22, .06), 0, -.04, .11, 0)]); gear(-2.4, [('leather', rbox(.44, .46, .22, .06), 0, -.04, .11, 0)])
# กระเป๋าข้างกางเกง
kn = pos[BI['calf_l']]; th = pos[BI['thigh_l']]
for s in (1, -1):
    yc = kn[1] + (th[1] - kn[1]) * .42; d = np.array([-s, 0, -.12]); d /= np.linalg.norm(d); uz = np.cross(Y, -d); cc = np.array([0, yc, (th[2] + kn[2]) / 2 + .05]) + np.array([s * shX * .5, 0, 0])
    conform('cloth', 'cargo', cc, uz, Y, 1.25, 1.35, d, .055, 12, 12); conform('cloth', 'flap', cc + Y * .6, uz, Y, 1.32, .42, d, .09, 12, 5)
# แขนเสื้อพับ
def armring(s, k, rfun, prof, mat, cellname, n=36, slack=.05):
    ax = ha[s] - lo[s]; L = np.linalg.norm(ax); ax /= L; c = lo[s] + ax * k * L; u = np.cross(ax, Z); u /= np.linalg.norm(u); w = np.cross(ax, u); v, f, t = [], [], []; src = V
    sel = np.abs((src - lo[s]) @ ax - k * L) < .35; sel &= np.linalg.norm(src - c, axis=1) < 1.1; q = src[sel]; q = q - c; a = np.arctan2(q @ w, q @ u); rr = np.hypot(q @ w, q @ u)
    rad = np.array([rr[np.abs((a - b + np.pi) % (2 * np.pi) - np.pi) < .4].max(initial=.3) for b in np.linspace(0, 2 * np.pi, n, endpoint=False)]); rad = (np.roll(rad, 1) + rad + np.roll(rad, -1)) / 3 + slack
    for i in range(n + 1):
        b = i / n * 2 * np.pi
        for j, (dx, dr) in enumerate(prof): v.append(c + ax * dx + (u * math.cos(b) + w * math.sin(b)) * (rad[i % n] + dr)); t.append((i / n, 1 - j / (len(prof) - 1)))
    m = len(prof)
    for i in range(n):
        for j in range(m - 1): a0 = i * m + j; b0 = a0 + m; f += [(a0, b0, b0 + 1), (a0, b0 + 1, a0 + 1)]
    v, f, t = np.array(v), np.array(f), np.array(t); nn = normals(v, f); i = 0
    if ((v - c) * nn).sum(1).mean() < 0: f = f[:, ::-1]
    bw = np.zeros((len(v), len(bones))); kk = np.clip(((v - lo[s]) @ ax) / .5 * .5 + .5, 0, 1); bw[:, BI[f'lowerarm_{s}']] = kk; bw[:, BI[f'upperarm_{s}']] = 1 - kk
    put(mat, Part(v, f, cell(t, cellname) if cellname else np.zeros_like(t), wnear(v) if cellname else bw, None, normals(v, f)))
for s in 'lr': armring(s, CUT - .02, None, [(-.26, .0), (-.25, .12), (-.12, .15), (.0, .14), (.03, .1), (.05, .15), (.2, .17), (.3, .14), (.31, .05), (.28, -.02)], 'cloth', 'cuff')
armring('l', .9, None, [(-.09, -.03), (-.09, .03), (.09, .03), (.09, -.03)], 'leather', None, slack=.0)
ax = ha['l'] - lo['l']; ax /= np.linalg.norm(ax); c = lo['l'] + (ha['l'] - lo['l']) * .9; o = np.cross(ax, Z); o = o if o[0] > 0 else -o; o = o * .9 + Z * .35; o /= np.linalg.norm(o)
q = V[np.linalg.norm(V - c, axis=1) < .5]; rw = ((q - c) @ o).max()
def onhand(mat, geo, out): v, f = geo; R = frame(o, ax); v = v @ R.T + c + o * (rw + out); w = np.zeros((1, len(bones))); w[0, BI['lowerarm_l']] = 1; put(mat, Part(v, f, np.zeros((len(v), 2)), np.repeat(w, len(v), 0), None, normals(v, f)))
onhand('gun', cyl(.17, .1, 24), .02); onhand('metal', cyl(.18, .05, 24), .02); onhand('glass', cyl(.14, .02, 24), .08)
# บู๊ตหุ้มข้อ
for s, sg in (('l', 1), ('r', -1)):
    an = pos[BI[f'foot_{s}']]; kn2 = pos[BI[f'calf_{s}']]; prof = []
    Hs = [-.42, -.2, .1, .5, .95, 1.35, 1.4]; n = 28; v, f = [], []
    for j, h in enumerate(Hs):
        cc = an + (kn2 - an) * (h / np.linalg.norm(kn2 - an)); q = V[(np.abs(V[:, 1] - cc[1]) < .12) & (np.linalg.norm((V - cc)[:, [0, 2]], axis=1) < 1.0) & (V[:, 0] * sg > 0) & (np.arange(len(V)) < 13380)]; a = np.arctan2(q[:, 0] - cc[0], q[:, 2] - cc[2]); rr = np.hypot(q[:, 0] - cc[0], q[:, 2] - cc[2])
        R1 = np.array([rr[np.abs((a - b + np.pi) % (2 * np.pi) - np.pi) < .5].max(initial=.4) for b in np.linspace(0, 2 * np.pi, n, endpoint=False)]); R1 = (np.roll(R1, 1) + R1 + np.roll(R1, -1)) / 3; R1 = np.clip(R1, .46, .62)
        for i in range(n): b = i / n * 2 * np.pi; v.append(cc + np.array([math.sin(b), 0, math.cos(b)]) * (R1[i] + (.12 if j < len(Hs) - 1 else -.02)))
    for j in range(len(Hs) - 1):
        for i in range(n): a = j * n + i; b = j * n + (i + 1) % n; f += [(a, b, b + n), (a, b + n, a + n)]
    v, f = np.array(v), np.array(f); w = np.zeros((len(v), len(bones))); k = np.clip((v[:, 1] - an[1] + .2) / .5, 0, 1); w[:, BI[f'calf_{s}']] = k; w[:, BI[f'foot_{s}']] = 1 - k; put('leather', Part(v, f, np.zeros((len(v), 2)), w, None, normals(v, f)))
    # ชายกางเกงรัดเข้าบู๊ต: บีบขอบล่าง
    for L in range(5): y = an[1] - .05 + L * .2; x = [cc for cc in (-.13, .13)]; fr = max(v[(np.abs(v[:, 1] - y) < .25), 2]) if (np.abs(v[:, 1] - y) < .25).any() else an[2] + .5; tube('button', [[an[0] - .14, y, fr - .02], [an[0], y + .05, fr + .04], [an[0] + .14, y + .1, fr - .02]], .022, 5, wfix=None)

# ------------------------------------------------------------ เท็กซ์เจอร์
def jpg(im, q=88): b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q); return b.getvalue(), 'image/jpeg'
def png(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue(), 'image/png'
CL = np.array([101, 83, 71.]) # น้ำตาลกากีตามโทนเครื่องแบบ
def openr(p, s, m='RGB'): return Image.open(P(p)).convert(m).resize((s, s), Image.LANCZOS)
d = np.asarray(openr('clothes/male_casualsuit01/male_casualsuit01_diffuse.png', 2048).convert('L'), float); blur = np.asarray(Image.fromarray(d.astype('uint8')).filter(ImageFilter.GaussianBlur(40)), float); ao = np.asarray(openr('clothes/male_casualsuit01/male_casualsuit01_ao.png', 2048).convert('L'), float) / 255
k = np.clip(1 + (d - blur) / 150, .6, 1.3) * (.35 + .65 * ao); yy, xx = np.mgrid[0:2048, 0:2048]; weave = 1 + (((xx + yy) % 4 < 2) - .5) * .05; uni = np.clip(CL * (k * weave)[:, :, None], 0, 255)
atl = np.zeros((AS, AS, 3)); yy, xx = np.mgrid[0:AS, 0:AS]; atl[:] = CL * ((1 + (((xx + yy) % 4 < 2) - .5) * .07) * (1 + rs.rand(AS, AS) * .06 - .03) * .93)[:, :, None]; A = Image.fromarray(atl.astype('uint8')); D = ImageDraw.Draw(A)
def stitch(box, ins=9, c=(74, 58, 47)):
    x0, y0, x1, y1 = box; D.rectangle((x0, y0, x1, y1), outline=(62, 48, 39), width=4)
    for a in range(int(x0 + ins), int(x1 - ins), 9): D.line((a, y0 + ins, a + 5, y0 + ins), fill=c, width=2); D.line((a, y1 - ins, a + 5, y1 - ins), fill=c, width=2)
    for a in range(int(y0 + ins), int(y1 - ins), 9): D.line((x0 + ins, a, x0 + ins, a + 5), fill=c, width=2); D.line((x1 - ins, a, x1 - ins, a + 5), fill=c, width=2)
for n in ('pocket', 'flap', 'cargo', 'strap', 'cuff'): stitch([x * AS - (1 if i > 1 else 0) for i, x in enumerate(ATL[n])])
x0, y0, x1, y1 = (x * AS for x in ATL['pocket']); D.line(((x0 + x1) / 2 - 26, y0, (x0 + x1) / 2 - 26, y1), fill=(84, 67, 55), width=3); D.line(((x0 + x1) / 2 + 26, y0, (x0 + x1) / 2 + 26, y1), fill=(84, 67, 55), width=3)
x0, y0, x1, y1 = (int(x * AS) for x in ATL['name']); D.rectangle((x0, y0, x1, y1), fill=(190, 192, 196)); D.rectangle((x0 + 7, y0 + 7, x1 - 7, y1 - 7), fill=(12, 12, 15)); ft = ImageFont.truetype(FONT, 62) if FONT else ImageFont.load_default(62); D.text(((x0 + x1) / 2, (y0 + y1) / 2), 'สารวัตรต้น', font=ft, fill='white', anchor='mm')
x0, y0, x1, y1 = (int(x * AS) for x in ATL['rib']); RC = ['#e8b93a', '#2b4f9e', '#c8c8cc', '#d8722a', '#7d3b6e', '#b7202e', '#3c6f9a', '#e9e2cf']
for r_ in range(2):
    for i in range(4):
        X0 = x0 + i * (x1 - x0) / 4; Y0 = y0 + r_ * (y1 - y0) / 2; w_ = (x1 - x0) / 4
        for j in range(7): D.rectangle((X0 + j * w_ / 7, Y0 + 3, X0 + (j + 1) * w_ / 7, Y0 + (y1 - y0) / 2 - 3), fill=tuple(int(c * .62) for c in bytes.fromhex(RC[(i * 3 + r_ * 2 + min(j, 6 - j)) % 8][1:])))
        D.line((X0, Y0, X0, Y0 + 70), fill=(30, 30, 30), width=3)
sk = openr('skins/textures/young_lightskinned_male_diffuse3.png', 2048); sk = np.asarray(sk, float) * np.array([.93, .845, .775]); skin = Image.fromarray(np.clip(sk, 0, 255).astype('uint8'))
def dye(im, lo_, hi_): a = np.asarray(im.convert('RGBA'), float); l = a[:, :, :3].mean(2); m = a[:, :, 3] > 60; p5, p95 = np.percentile(l[m], [3, 99]); t = np.clip((l - p5) / max(p95 - p5, 1), 0, 1)[:, :, None]; a[:, :, :3] = np.array(lo_) * (1 - t) + np.array(hi_) * t; return Image.fromarray(a.astype('uint8'))
a_ = np.asarray(skin, float); rg = np.clip(((a_[:, :, 0] - a_[:, :, 1]) / np.maximum(a_[:, :, 0], 1) - .36) / .12, 0, 1)[:, :, None]; a_ = a_ * (1 - rg * .5) + np.array([176, 118, 92.]) * rg * .5; skin = Image.fromarray(a_.astype('uint8'))
from scipy.interpolate import LinearNDInterpolator
def paint(im):  # ระบายไรผม ไรหนวด และเลือดฝาดลงบนผิวตามตำแหน่ง 3 มิติ
    a = np.asarray(im, float).copy(); N = a.shape[0]; hy = pos[BI['neck_01']][1] + .25; fs = show & (V[bf][:, :, 1].min(1) > hy) ; vi = bf[fs].ravel(); ti = bu[fs].ravel(); _, k = np.unique(ti, return_index=True); uvp = base['texco'][ti[k]]; P3 = V[vi[k]]
    px = np.stack([uvp[:, 0] * N, (1 - uvp[:, 1]) * N], 1); x0, y0_ = np.floor(px.min(0)).astype(int); x1, y1 = np.ceil(px.max(0)).astype(int); gx, gy = np.meshgrid(np.arange(max(0, x0), min(N, x1), 2), np.arange(max(0, y0_), min(N, y1), 2)); q = LinearNDInterpolator(px, P3)(gx, gy); ok = np.isfinite(q[:, :, 0]); q = np.nan_to_num(q, nan=99.)
    ey = pos[BI['eye_l']]; X, Y, Z = np.abs(q[:, :, 0]), q[:, :, 1] - ey[1], q[:, :, 2] - ey[2]; sm = lambda a_, b_, t: (lambda u: u * u * (3 - 2 * u))(np.clip((t - a_) / (b_ - a_), 0, 1)); blob = lambda c, r: np.exp(-((X - c[0]) ** 2 / r[0] ** 2 + (Y - c[1]) ** 2 / r[1] ** 2)) * sm(-.9, -.3, Z)
    d, _ = cKDTree(HD).query(q.reshape(-1, 3)); d = d.reshape(X.shape); scalp = (1 - sm(.0, .15, d)) * sm(-.35, -.1, Y) * .8
    mo = np.array([MOUTH[1] - ey[1]]); beard = np.maximum.reduce([blob((.0, mo[0] + .2), (.3, .09)), blob((.0, mo[0] - .3), (.28, .16)) * .9, sm(-.5, -.95, Y) * sm(-1.45, -1.1, Y) * sm(.22, .45, X) * .8]); lip = blob((0, mo[0]), (.26, .075)); beard *= 1 - np.clip(lip * 1.4, 0, 1)
    r_ = np.random.RandomState(8).rand(*X.shape); blush = np.maximum(blob((.42, -.42), (.2, .17)), blob((0, -.42), (.15, .13))) + (1 - sm(.0, .25, np.abs(Z + .95))) * sm(.62, .72, X) * .9
    sh = blob((.17, -.02), (.1, .14)) * .5
    m = lambda w, c: np.stack([1 - w * (1 - x) for x in c], 2); mul = m(np.clip(beard * (.5 + .5 * r_), 0, 1) * .55, (.62, .63, .68)) * m(np.clip(blush, 0, 1) * .4, (1.02, .74, .7)) * m(sh, (.72, .6, .55)) * m(lip * .5, (.86, .62, .62)); mul = mul * m(scalp * (.75 + .25 * r_), (.1, .1, .12)); mul[~ok] = 1
    mi = Image.fromarray(np.clip(mul * 200, 0, 255).astype('uint8')).resize((gx.shape[1] * 2, gx.shape[0] * 2), Image.BICUBIC); oy, ox = gy[0, 0], gx[0, 0]; reg = a[oy:oy + mi.height, ox:ox + mi.width]; reg *= np.asarray(mi, float)[:reg.shape[0], :reg.shape[1]] / 200; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
skin = paint(skin)
def eye_im():
    a = np.asarray(openr('eyes/materials/brown_eye.png', 512, 'RGBA'), float).copy(); l = a[:, :, :3].mean(2, keepdims=True); sat = (a[:, :, :3].max(2) - a[:, :, :3].min(2))[:, :, None]; k = np.clip((170 - l) / 50, 0, 1); a[:, :, :3] = a[:, :, :3] * (1 - k) + (l * np.array([.62, .46, .36])) * k; return Image.fromarray(a.astype('uint8'))
def lash_im(): a = np.asarray(openr('eyelashes/eyelashes02/eyelashes02.png', 512, 'RGBA'), float).copy(); a[:, :, :3] *= .4; a[:, :, 3] *= .45; return Image.fromarray(a.astype('uint8'))
def brow_im():  # เส้นขนคิ้วหนา ชี้ขึ้นที่หัวคิ้วแล้วเอนไปทางหาง
    n, h = 1024, 256; im = Image.new('RGBA', (n, h), (14, 11, 10, 0)); dr = ImageDraw.Draw(im); q = np.random.RandomState(4)
    for _ in range(2600):
        t = q.rand() ** .9; y = h * (.5 + q.normal(0, .17)); y = min(h * .86, max(h * .14, y)); k = min(1, t / .25); ang = -(1.15 * (1 - k) + .28 * k) + (y / h - .5) * -.9 * k; L = q.uniform(50, 105) * (.55 + .45 * k); x = 18 + t * (n - 130); g_ = int(q.choice([8, 14, 24, 36])); pt = [(x + L * u * math.cos(ang + u * .35), y + L * u * math.sin(ang + u * .35) * .9) for u in (0, .35, .7, 1)]; dr.line(pt, fill=(g_ + 4, g_, g_ - 2, 235), width=int(q.choice([2, 3, 4])))
    a = np.asarray(im.filter(ImageFilter.GaussianBlur(.8)), float).copy(); a[:, :, :3] = np.maximum(a[:, :, :3], (10, 8, 7)); return Image.fromarray(a.astype('uint8'))
def lock_im():  # เส้นผมเป็นปอย 8 แบบ
    n = 1024; a = np.zeros((n, n, 4)); a[:, :, :3] = (12, 12, 14); im = Image.fromarray(a.astype('uint8')); dr = ImageDraw.Draw(im); q = np.random.RandomState(5)
    for c_ in range(8):
        for _ in range(150):
            x0 = q.normal(0, .24); x0 = max(-.44, min(.44, x0)); tip = x0 * q.uniform(.05, .6) + q.uniform(-.1, .1); end = q.uniform(.55, 1.0) * (1 - abs(x0) * .5); g_ = int(q.choice([10, 16, 24, 40, 62], p=[.3, .3, .22, .13, .05])); pt = [((c_ + .5 + x0 + (tip - x0) * (t ** 1.6)) * n / 8, t * end * n) for t in np.linspace(0, 1, 14)]; dr.line(pt, fill=(g_, g_, g_ + 3, 255), width=int(q.choice([2, 3, 4])))
    return im
hm = P(f'hair/{HAIR}/{HAIR}_diffuse.png')
IMG = {'uni': jpg(Image.fromarray(uni.astype('uint8'))), 'uniN': jpg(openr('clothes/male_casualsuit01/male_casualsuit01_normal.png', 2048), 90), 'atl': jpg(A, 92), 'skin': jpg(skin, 90), 'eye': png(eye_im()), 'brow': png(brow_im()), 'lock': png(lock_im()), 'lash': png(lash_im()), 'hair': png(dye(Image.open(hm).resize((1024, 1024), Image.LANCZOS), (7, 7, 9), (52, 51, 55))), 'boot': jpg(Image.fromarray(np.clip(np.asarray(openr('clothes/shoes03/shoes03_diffuse.png', 512), float) * 1.3 + 9, 0, 255).astype('uint8')))}
if os.path.exists(P(f'hair/{HAIR}/{HAIR}_normal.png')): IMG['hairN'] = jpg(openr(f'hair/{HAIR}/{HAIR}_normal.png', 1024))
IMG['teeth'] = jpg(Image.fromarray((np.asarray(openr('teeth/materials/teeth.png', 512).convert('RGB'), float) * [.66, .62, .55]).astype('uint8')))
MAT = {'uniform': ('uni', 'uniN', None, .86, 0), 'cloth': ('atl', None, None, .86, 0), 'decal': ('atl', None, None, .45, 0), 'skin': ('skin', None, None, .5, 0), 'eye': ('eye', None, 'MASK', .08, 0), 'brow': ('brow', None, 'BLEND', .8, 0), 'lash': ('lash', None, 'BLEND', .8, 0), 'hair': ('hair', 'hairN' if 'hairN' in IMG else None, 'MASK', .62, 0), 'lock': ('lock', None, 'MASK', .42, 0), 'teeth': ('teeth', None, None, .3, 0), 'boot': ('boot', None, None, .34, 0),
       'leather': ((.012, .012, .014), None, None, .42, 0), 'gun': ((.016, .017, .02), None, None, .5, .3), 'metal': ((.78, .79, .82), None, None, .26, 1), 'cord': ((.36, .012, .022), None, None, .6, 0), 'button': ((.02, .018, .017), None, None, .5, 0), 'glass': ((.005, .008, .012), None, None, .05, .2)}

# ------------------------------------------------------------ เขียน GLB
allv = np.concatenate([p.v for l in G.values() for p in l]); y0 = allv[:, 1].min(); hh = V[:13380, 1].max() - y0; print('สูงดิบ', round(hh * S10, 3)); S10 = float(os.environ.get('HEIGHT', 1.80)) / hh
for l in G.values():
    for p in l: p.v = (p.v - [0, y0, 0]) * S10
pos = [(x - [0, y0, 0]) * S10 if i else x for i, x in enumerate(pos)]
buf = bytearray(); views, acc = [], []
def view(b, target=None):
    while len(buf) % 4: buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(b), **({'target': target} if target else {})}); buf.extend(b); return len(views) - 1
def accessor(a, ct, ty, target=None, mm=False, norm=False): acc.append({'bufferView': view(a.tobytes(), target), 'componentType': ct, 'count': len(a), 'type': ty, **({'min': a.min(0).tolist(), 'max': a.max(0).tolist()} if mm else {}), **({'normalized': True} if norm else {})}); return len(acc) - 1
images, textures, materials, tix = [], [], [], {}
for k, (b, m) in IMG.items(): images.append({'bufferView': view(b), 'mimeType': m}); textures.append({'source': len(images) - 1, 'sampler': 0}); tix[k] = len(textures) - 1
nodes = [{'name': n, 'translation': (pos[i] - (pos[parent[i]] if parent[i] >= 0 else 0)).tolist(), 'children': [j for j in range(len(bones)) if parent[j] == i]} for i, n in enumerate(bones)]
for n in nodes:
    if not n['children']: del n['children']
meshes = []; tot = 0
for mname, parts in G.items():
    v = np.concatenate([p.v for p in parts]).astype('f4'); n = np.concatenate([p.n for p in parts]).astype('f4'); uv = np.concatenate([p.uv for p in parts]).astype('f4'); w = np.concatenate([p.w for p in parts]); o = 0; f = []
    for p in parts: f.append(p.f + o); o += len(p.v)
    f = np.concatenate(f).astype('u4'); ix = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, ix, 1); ww /= ww.sum(1, keepdims=True); ix = np.where(ww > 0, ix, 0); tot += len(f)
    prim = {'attributes': {'POSITION': accessor(v, 5126, 'VEC3', 34962, True), 'NORMAL': accessor(n, 5126, 'VEC3', 34962), 'TEXCOORD_0': accessor(uv, 5126, 'VEC2', 34962), 'JOINTS_0': accessor(ix.astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': accessor(ww.astype('f4'), 5126, 'VEC4', 34962)}, 'indices': accessor(f.ravel(), 5125, 'SCALAR', 34963), 'material': len(materials)}
    me = {'name': mname, 'primitives': [prim]}
    if parts[0].m: prim['targets'] = [{'POSITION': accessor((parts[0].m[k] * S10).astype('f4'), 5126, 'VEC3', 34962, True)} for k in MORPH]; me['weights'] = [0] * len(MORPH); me['extras'] = {'targetNames': list(MORPH)}
    meshes.append(me); c, nm, am, ro, mt = MAT[mname]; pb = {'roughnessFactor': ro, 'metallicFactor': mt}
    if isinstance(c, str): pb['baseColorTexture'] = {'index': tix[c]}
    elif c: pb['baseColorFactor'] = [*c, 1]
    M_ = {'name': mname, 'pbrMetallicRoughness': pb, 'doubleSided': mname in ('hair', 'lock', 'brow', 'lash', 'teeth', 'uniform', 'cloth', 'boot')}
    if nm: M_['normalTexture'] = {'index': tix[nm]}
    if am: M_['alphaMode'] = am
    materials.append(M_)
ibm = np.stack([np.array([[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [*(-x), 1]]) for x in pos]).astype('f4'); skinacc = accessor(ibm.reshape(-1, 16), 5126, 'MAT4')
nb = len(nodes); nodes += [{'name': m['name'], 'mesh': i, 'skin': 0} for i, m in enumerate(meshes)]
J = {'asset': {'version': '2.0', 'generator': 'police-game build_character', 'copyright': 'Body, hair, base garment: MakeHuman (CC0)'}, 'scene': 0, 'scenes': [{'nodes': [0, *range(nb, len(nodes))]}], 'nodes': nodes, 'meshes': meshes, 'materials': materials, 'textures': textures, 'images': images, 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 10497}], 'skins': [{'joints': list(range(nb)), 'inverseBindMatrices': skinacc, 'skeleton': 0}], 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
while len(buf) % 4: buf.append(0)
J['buffers'][0]['byteLength'] = len(buf); js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
open(OUT, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(buf)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf)); print(len(buf) // 1024, 'KB', tot, 'สามเหลี่ยม', {k: sum(len(p.f) for p in l) for k, l in G.items()})
