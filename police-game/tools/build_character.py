"""สร้างโมเดลตัวละคร (GLB) จากข้อมูล MakeHuman (CC0) + เครื่องแบบตำรวจที่ตัดเพิ่มเอง
ใช้: CHAR=ton|praew|headman|waen|v1|v2|f1 python3 build_character.py <makehuman/data> <out.glb>
"""
import sys, os, re, json, struct, io, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.spatial import cKDTree

DATA, OUT = sys.argv[1], sys.argv[2]
CH = os.environ.get('CHAR', 'ton')
CFG = dict(  # cut = ระยะปลายแขนที่พับแขนเสื้อ (None = แขนเต็ม/เสื้อยืด)
    ton=dict(male=1, cop=1, suit='male_casualsuit01', cut=.2, hair='short01', shoes='shoes03', cl=(101, 83, 71), tone=(.93, .845, .775), h=1.80, beard=1, style='part'),
    praew=dict(male=0, cop=1, suit='female_elegantsuit01', cut=None, hair='ponytail01', shoes=None, cl=(104, 86, 73), tone=(.99, .91, .86), h=1.65, beard=0, style='pony'),
    headman=dict(male=1, cop=0, suit='male_casualsuit01', cut=.2, hair='short04', shoes=None, cl=(196, 176, 158), tone=(.84, .7, .6), h=1.70, beard=.5, style=None),
    waen=dict(male=1, cop=0, suit='male_casualsuit04', cut=None, hair='short02', shoes='shoes05', cl=(26, 26, 29), tone=(.88, .76, .67), h=1.73, beard=.25, style='mess'),
    w2=dict(male=1, cop=0, suit='male_casualsuit05', cut=None, hair='short02', shoes='shoes02', cl=(34, 32, 34), tone=(.95, .84, .75), h=1.80, beard=.15, style='mess', lite=1, dye=((96, 62, 28), (226, 186, 112))),
    w3=dict(male=0, cop=0, suit='female_casualsuit01', cut=None, hair='bob01', shoes='shoes05', cl=(178, 24, 34), tone=(.97, .88, .82), h=1.60, beard=0, style=None, lite=1, dye=((34, 10, 22), (206, 62, 112))),
    w4=dict(male=1, cop=0, suit='male_casualsuit06', cut=None, hair='short04', shoes='shoes06', cl=(226, 172, 30), tone=(.86, .73, .63), h=1.68, beard=.3, style=None, lite=1, helmet=1),
    w5=dict(male=1, cop=0, suit='male_casualsuit02', cut=None, hair='short03', shoes='shoes05', cl=(22, 24, 28), tone=(.8, .66, .56), h=1.70, beard=.35, style=None, lite=1, dye=((40, 16, 10), (132, 62, 40))),
    v1=dict(male=1, cop=0, suit='male_casualsuit04', cut=None, hair='short02', shoes=None, cl=(205, 205, 200), tone=(.78, .63, .53), h=1.68, beard=.5, style=None, lite=1),
    v2=dict(male=1, cop=0, suit='male_casualsuit01', cut=.2, hair='short01', shoes=None, cl=(150, 160, 170), tone=(.8, .66, .56), h=1.66, beard=.7, style=None, lite=1),
    f1=dict(male=0, cop=0, suit='female_casualsuit01', cut=None, hair='ponytail01', shoes=None, cl=(205, 200, 200), tone=(.88, .77, .69), h=1.57, beard=0, style=None, lite=1),
)[CH]
COP, MALE, SUIT, CUT, LITE = CFG['cop'], CFG['male'], CFG['suit'], CFG['cut'], CFG.get('lite', 0); HAIR = CFG['hair']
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
SH_TON = {
    M + 'asian-male-young': .66, M + 'caucasian-male-young': .34,
    M + 'universal-male-young-maxmuscle-averageweight': .3, M + 'universal-male-young-averagemuscle-averageweight': .7,
    M + 'height/male-young-maxmuscle-averageweight-maxheight': .05, M + 'proportions/male-young-maxmuscle-averageweight-idealproportions': .9,
    'torso/torso-vshape-incr': .35, 'torso/torso-scale-horiz-incr': .05,
    'chin/chin-width-incr': .38, 'chin/chin-prominent-incr': .25, 'chin/chin-bones-incr': .35, 'head/head-rectangular': .3, 'head/head-fat-decr': .35,
    'eyebrows/eyebrows-trans-down': .2, 'eyebrows/eyebrows-angle-down': .12,
    **{f'eyes/{k}-eye-{n}': w for k in 'lr' for n, w in {'height1-incr': .05, 'height2-incr': .12, 'height3-incr': .05, 'scale-incr': .3, 'corner2-up': .15}.items()}, 'nose/nose-scale-vert-incr': .15, 'nose/nose-width1-decr': .3, 'nose/nose-hump-incr': .2, 'nose/nose-scale-depth-incr': .22, 'nose/nose-nostrils-width-decr': .25,
    'cheek/l-cheek-bones-incr': .3, 'cheek/r-cheek-bones-incr': .3, 'mouth/mouth-scale-horiz-incr': .15, 'mouth/mouth-lowerlip-volume-incr': .05, 'mouth/mouth-cupidsbow-incr': .35, 'mouth/mouth-upperlip-height-incr': .15, 'mouth/mouth-angles-down': .12, 'chin/chin-jaw-drop-incr': .15, 'forehead/forehead-scale-vert-decr': .3, 'neck/neck-scale-horiz-incr': .25,
}
EY = lambda **k: {f'eyes/{q}-eye-{n.replace("_", "-")}': w for q in 'lr' for n, w in k.items()}
def body(race, sex, old=0, mus=0, fat=0):
    d = {}
    for r, w in race.items(): d[f'{M}{r}-{sex}-young'] = w * (1 - old); d[f'{M}{r}-{sex}-old'] = w * old
    for a, w in (('young', 1 - old), ('old', old)): d[f'{M}universal-{sex}-{a}-averagemuscle-averageweight'] = w * (1 - mus - fat); d[f'{M}universal-{sex}-{a}-maxmuscle-averageweight'] = w * mus; d[f'{M}universal-{sex}-{a}-averagemuscle-maxweight'] = w * fat
    return {k: v for k, v in d.items() if v}
SHAPE = dict(
    ton=SH_TON,
    praew={**body({'asian': .62, 'caucasian': .38}, 'female'), M + 'proportions/female-young-averagemuscle-averageweight-idealproportions': .7, **EY(scale_incr=.4, corner2_up=.3, height2_decr=.12), 'chin/chin-width-decr': .35, 'chin/chin-height-decr': .15, 'head/head-oval': .5, 'nose/nose-width1-decr': .35, 'nose/nose-scale-vert-decr': .1, 'nose/nose-point-width-decr': .35, 'nose/nose-nostrils-width-decr': .35, 'mouth/mouth-cupidsbow-incr': .4, 'mouth/mouth-scale-horiz-decr': .1, 'mouth/mouth-angles-up': .12, 'cheek/l-cheek-volume-incr': .1, 'cheek/r-cheek-volume-incr': .1, 'head/head-fat-incr': .12},
    headman={**body({'asian': .85, 'african': .15}, 'male', .25, .05, .85), **EY(scale_incr=.2, bag_incr=.35), 'head/head-round': .45, 'chin/chin-width-incr': .45, 'nose/nose-width3-incr': .5, 'nose/nose-volume-incr': .25, 'neck/neck-scale-horiz-incr': .4, 'stomach/stomach-tone-decr': .8, 'stomach/stomach-navel-out': .6, 'stomach/stomach-pregnant-incr': .45, 'torso/torso-scale-depth-incr': .7, 'torso/torso-scale-horiz-incr': .55, 'hip/hip-scale-horiz-incr': .5, 'hip/hip-scale-depth-incr': .5, 'head/head-fat-incr': .6, 'cheek/l-cheek-volume-incr': .35, 'cheek/r-cheek-volume-incr': .35},
    waen={**body({'asian': .85, 'african': .15}, 'male', 0, .05), **EY(height2_incr=.15, scale_incr=.3), 'head/head-rectangular': .2, 'head/head-fat-decr': .4, 'chin/chin-width-incr': .15, 'chin/chin-bones-incr': .3, 'nose/nose-width1-decr': .15, 'mouth/mouth-cupidsbow-incr': .4, 'mouth/mouth-lowerlip-volume-incr': .15, 'mouth/mouth-angles-down': .15, 'cheek/l-cheek-bones-incr': .3, 'cheek/r-cheek-bones-incr': .3},
    w2={**body({'asian': .8, 'caucasian': .2}, 'male', 0, 0), **EY(height2_incr=.1, scale_incr=.25), 'head/head-oval': .4, 'head/head-fat-decr': .5, 'chin/chin-height-incr': .3, 'nose/nose-width1-decr': .3, 'mouth/mouth-angles-up': .2, 'cheek/l-cheek-bones-incr': .4, 'cheek/r-cheek-bones-incr': .4},
    w3={**body({'asian': .85, 'caucasian': .15}, 'female'), **EY(scale_incr=.4, corner2_up=.3), 'head/head-round': .25, 'chin/chin-width-decr': .2, 'nose/nose-width1-decr': .2, 'mouth/mouth-cupidsbow-incr': .3},
    w4={**body({'asian': .9, 'african': .1}, 'male', 0, 0, .8), **EY(scale_incr=.1), 'head/head-round': .6, 'head/head-fat-incr': .7, 'chin/chin-width-incr': .4, 'nose/nose-width3-incr': .35, 'stomach/stomach-pregnant-incr': .3, 'cheek/l-cheek-volume-incr': .5, 'cheek/r-cheek-volume-incr': .5},
    w5={**body({'asian': .6, 'african': .4}, 'male', 0, .35), **EY(scale_incr=.2), 'head/head-rectangular': .4, 'chin/chin-width-incr': .35, 'chin/chin-bones-incr': .5, 'nose/nose-width3-incr': .4, 'nose/nose-hump-incr': .2},
    v1={**body({'asian': .8, 'african': .2}, 'male', .15, .2), **EY(scale_incr=.2), 'nose/nose-width3-incr': .4, 'chin/chin-width-incr': .2},
    v2={**body({'asian': .8, 'african': .2}, 'male', .5, 0, .2), **EY(scale_incr=.2), 'nose/nose-width3-incr': .3, 'head/head-oval': .3},
    f1={**body({'asian': .85, 'african': .15}, 'female', .25, 0, .25), **EY(scale_incr=.4), 'head/head-round': .3},
)[CH]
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
for s in 'lr':
    a, b = bones.index(f'lowerarm_{s}'), bones.index(f'hand_{s}'); addb(f'forearm_{s}', a, (pos[a] + pos[b]) / 2); parent[b] = len(bones) - 1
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

for s, sg in (('l', 1), ('r', -1)):
    a, b = pos[BI[f'lowerarm_{s}']], pos[BI[f'hand_{s}']]; k = np.clip(((V - a) @ (b - a) / ((b - a) @ (b - a)) - .22) / .6, 0, 1); k = k * k * (3 - 2 * k); w = W[:, BI[f'lowerarm_{s}']].copy(); W[:, BI[f'forearm_{s}']] += w * k; W[:, BI[f'lowerarm_{s}']] = w * (1 - k)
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
fitO, wO, zO, delO = proxy(P(f'clothes/{SUIT}/{SUIT}.mhclo')); vO = fitO(V)
fv, fu, uvO = zO['fvert'].astype(int), zO['fuvs'].astype(int), zO['texco']
fc = uvO[fu].mean(1)
shoe = ((fc[:, 0] < .32) & (fc[:, 1] > .68) | (fc[:, 0] > .7) & (fc[:, 1] > .8)) & (SUIT == 'male_casualsuit01')
lo = {s: pos[BI[f'lowerarm_{s}']] for s in 'lr'}; ha = {s: pos[BI[f'hand_{s}']] for s in 'lr'}
def fore(v):  # ระยะตามปลายแขน 0=ศอก 1=ข้อมือ (แขนข้างที่ใกล้)
    out = np.full(len(v), -9.)
    for s, sg in (('l', 1), ('r', -1)):
        ax = ha[s] - lo[s]; L = ax @ ax; k = (v - lo[s]) @ ax / L; m = (v[:, 0] * sg > 0) & (np.abs(v[:, 0]) > abs(lo[s][0]) * .8); out[m] = k[m]
    return out
keep = ~shoe
if CUT:
    fa = fore(vO)
    for s, sg in (('l', 1), ('r', -1)):  # ดันขอบให้ตรงแนวตัด
        m = (np.abs(fa - CUT) < .1) & (vO[:, 0] * sg > 0) & (fa > CUT); ax = ha[s] - lo[s]; vO[m] -= np.outer((fa[m] - CUT), ax)
    fa2 = fore(vO); keep = ~shoe & (fa2[fv].max(1) < CUT + .012)
BOOT = CH == 'ton'
if BOOT:
    for s, sg in (('l', 1), ('r', -1)):  # สอดขากางเกงเข้าบู๊ต
        an, kn_ = pos[BI[f'foot_{s}']], pos[BI[f'calf_{s}']]; m = (vO[:, 0] * sg > 0) & (vO[:, 1] < an[1] + 2.1); h = vO[m][:, 1] - an[1]; ax_ = an + (kn_ - an) * (h / (kn_[1] - an[1]))[:, None]; rd = vO[m] - ax_; rd[:, 1] = 0; L = np.linalg.norm(rd, axis=1); mxr = np.interp(h, [.9, 1.2, 1.5, 2.1], [.42, .5, .68, 9]); q = np.minimum(1, mxr / np.maximum(L, 1e-6)); vv = ax_ + rd * q[:, None]; vO[m] = vv
        lowf = (vO[fv][:, :, 1].max(1) < an[1] + .85) & (vO[fv][:, :, 0].mean(1) * sg > 0); keep &= ~lowf
if CUT: nk = pos[BI['neck_01']]; m = (np.abs(vO[:, 0]) < .8) & (vO[:, 2] > nk[2] - .05) & (vO[:, 1] > nk[1] - 1.15) & (vO[:, 1] < nk[1] + .3); hh_ = np.clip((vO[m][:, 1] - (nk[1] - 1.05)) / 1.0, 0, 1); pull = np.sin(np.clip(hh_, 0, 1) * np.pi) ** .7 * .5 * np.clip((.8 - np.abs(vO[m][:, 0])) / .45, 0, 1); vO[m, 0] *= 1 - pull
if CH == 'praew': nk = pos[BI['neck_01']]; m = (np.abs(vO[:, 0]) < .62) & (vO[:, 2] > nk[2]) & (vO[:, 1] > nk[1] - 1.3) & (vO[:, 1] < nk[1] + .1); hh_ = np.clip((vO[m][:, 1] - (nk[1] - 1.3)) / 1.2, 0, 1); vO[m, 0] *= 1 - np.sin(hh_ * np.pi) ** .6 * .62 * np.clip((.62 - np.abs(vO[m][:, 0])) / .4, 0, 1)
# ผ้าพองเล็กน้อยไม่ให้ผิวทะลุ
nO = normals(vO, tris(zO)); vO = vO + nO * (.03 if MALE else .018)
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
delS = []
if CFG['shoes']:
    fitS, wS, zS, delS = proxy(P(f"clothes/{CFG['shoes']}/{CFG['shoes']}.mhclo")); vS = fitS(V)
    put('boot', split(vS, zS['fvert'].astype(int), zS['fuvs'].astype(int), zS['texco'], wS))

# ผิวหนังที่มองเห็น
hide = np.zeros(len(V), bool); hide[delO] = True; hide[delS] = True
fb = fore(V); hide &= ~(fb > CUT - .1) if CUT else True
bf = base['fvert'].astype(int); bu = base['fuvs'].astype(int); isb = np.array([GN[g] == 'body' for g in base['group']])
isbV = np.zeros(len(V), bool); isbV[np.unique(bf[isb])] = True; show = isb & ~hide[bf].all(1); ay = pos[BI['foot_l']][1]; show &= ~((V[bf][:, :, 1].max(1) < ay + 1.2)) if BOOT else True
lw = raww('oris05'); MOUTH = (V * lw[:, None]).sum(0) / lw.sum(); lw = raww('oris01'); MOUTH = (MOUTH + (V * lw[:, None]).sum(0) / lw.sum()) / 2
# ช่องปากด้านใน: แยกวัสดุให้มืดและปิดทึบ ไม่เห็นโพรงสีผิว
cb = V[bf].mean(1); cand = np.where(show & (np.abs(cb[:, 0]) < .34) & (cb[:, 1] - MOUTH[1] < .36) & (cb[:, 1] - MOUTH[1] > -.24) & (cb[:, 2] > MOUTH[2] - .95) & (cb[:, 2] < MOUTH[2] - .02))[0]; ff = bf[show & (np.abs(cb[:, 0]) < .6) & (np.abs(cb[:, 1] - MOUTH[1]) < .7) & (cb[:, 2] > .2)]; ft_ = np.concatenate([ff[:, [0, 1, 2]], ff[:, [0, 2, 3]]]); FA, FB, FC = V[ft_[:, 0]], V[ft_[:, 1]], V[ft_[:, 2]]
inner = np.zeros(len(bf), bool)
for q_ in cand:
    x, y, z_ = cb[q_]; e1, e2 = FB - FA, FC - FA; a = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; a = np.where(np.abs(a) < 1e-9, 1e-9, a); qx, qy = x - FA[:, 0], y - FA[:, 1]; u = (qx * e2[:, 1] - qy * e2[:, 0]) / a; w = (e1[:, 0] * qy - e1[:, 1] * qx) / a; ok = (u > 0) & (w > 0) & (u + w < 1); zz = FA[ok, 2] + u[ok] * e1[ok, 2] + w[ok] * e2[ok, 2]; inner[q_] = len(zz) > 0 and zz.max() > z_ + .07
if not LITE: put('mouth', split(V, bf[inner], bu[inner], base['texco'], W, MORPH))
show &= ~inner
put('skin', split(V, bf[show], bu[show], base['texco'], W, MORPH))
def add_proxy(mat, path, morph=True, xf=None):
    fit, w, z, _ = proxy(path); v = fit(V); v = xf(v) if xf else v
    put(mat, split(v, z['fvert'].astype(int), z['fuvs'].astype(int), z['texco'], w, {k: fit(V + d) - fit(V) for k, d in MORPH.items()} if morph else None))
add_proxy('eye', P('eyes/low-poly/low-poly.mhclo') if LITE else P('eyes/high-poly/high-poly.mhclo'), False);  add_proxy('lash', P('eyelashes/eyelashes02/eyelashes02.mhclo'))
if not LITE:
    add_proxy('teeth', P('teeth/teeth_base/teeth_base.mhclo'), False); add_proxy('tongue', P('tongue/tongue01/tongue01.mhclo'), False)
    for n_, d_ in (('teeth', -.03), ('tongue', .0)): t_ = G[n_][0]; up = t_.w[:, BI['jaw']] < .5; t_.v[up] += [0, d_, -.03]; t_.v[~up] += [0, .02, -.03]  # ฟันบนพ้นริมฝีปากเวลาอ้าปาก
st = tris({'fvert': bf[show]}); skI = np.unique(st); skT = cKDTree(V[skI]); SA, SB, SC_ = V[st[:, 0]], V[st[:, 1]], V[st[:, 2]]
def facez(x, y):  # ความลึกผิวหน้าที่ (x,y)
    e1, e2 = SB - SA, SC_ - SA; a = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]; a = np.where(np.abs(a) < 1e-9, 1e-9, a); qx, qy = x - SA[:, 0], y - SA[:, 1]; u = (qx * e2[:, 1] - qy * e2[:, 0]) / a; w = (e1[:, 0] * qy - e1[:, 1] * qx) / a; ok = (u > -.001) & (w > -.001) & (u + w < 1.001); i = np.where(ok)[0]; zz = SA[i, 2] + u[i] * e1[i, 2] + w[i] * e2[i, 2]; k = i[zz.argmax()]; BT.append((st[k], (1 - u[k] - w[k], u[k], w[k]))); return zz.max()
BT = []; bfit, _, _, _ = proxy(P('eyebrows/eyebrow008/eyebrow008.mhclo')); bp = bfit(V); bp = bp[bp[:, 0] > 0]; bx0, bx1 = bp[:, 0].min(), bp[:, 0].max(); by = bp[:, 1].mean(); print('คิ้ว', bx0, bx1, by, 'ตา', pos[BI['eye_l']])
for sg in (1, -1):  # คิ้วหนา: หัวคิ้วตั้ง ยกขึ้นถึง 2/3 แล้วเรียวลง
    v, uv, f = [], [], []; BT.clear(); nu, nv = 24, 6
    for i in range(nu + 1):
        t = i / nu; x = bx0 + .01 + (bx1 - bx0) * .98 * t; mid = by + np.interp(t, [0, .3, .66, 1], [-.02, .0, .035, -.03] if MALE else [-.01, .02, .035, -.02]); h = np.interp(t, [0, .12, .6, .82, 1], [.11, .135, .125, .085, .035]) * (1 if MALE else .62)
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
add_proxy('hair', P(f'hair/{HAIR}/{HAIR}.mhclo'), False, volume if CFG['style'] in ('part', 'mess') else (lambda v: hc + (v - hc) * 1.02))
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
    ribbon(pts, wd, ci, nk)
def ribbon(pts, wd, ci, nk=3, wave=.035):
    """แถบปอยผมโค้งนูน มีลอนเล็ก ๆ ; uv.y = 0 โคน ถึง 1 ปลาย ใช้ทำเงาและความพริ้วใน shader"""
    pts = np.array(pts); n = len(pts); tg = np.gradient(pts, axis=0); tg /= np.linalg.norm(tg, axis=1, keepdims=True); v, uv, f = [], [], []; ph = rl.uniform(0, 6.28); tw = rl.uniform(-.5, .5)
    for i in range(n):
        out = pts[i] - hc; out /= np.linalg.norm(out); side = np.cross(tg[i], out); side /= max(np.linalg.norm(side), 1e-6); t = i / (n - 1); up = np.cross(side, tg[i]); a_ = tw * t; side, up = side * math.cos(a_) + up * math.sin(a_), up * math.cos(a_) - side * math.sin(a_); w_ = wd * (.8 + .5 * math.sin(t * math.pi) - .68 * t); c = pts[i] + side * wave * math.sin(ph + t * 4.5) * t
        for k in range(nk + 1): a = k / nk - .5; v.append(c + side * a * w_ - up * a * a * w_ * 1.5); uv.append(((ci + .04 + .92 * k / nk) / 8, .01 + t * .98))
    for i in range(n - 1):
        for k in range(nk): a = i * (nk + 1) + k; f += [(a, a + 1, a + nk + 2), (a, a + nk + 2, a + nk + 1)]
    v, f = np.array(v), np.array(f); nn = normals(v, f); out = v - hc; out /= np.linalg.norm(out, axis=1, keepdims=True); nn = nn * np.sign((nn * out).sum(1, keepdims=True)); nn = nn * .75 + out * .4; nn /= np.linalg.norm(nn, axis=1, keepdims=True); w0 = np.zeros((len(v), len(bones))); w0[:, BI['head']] = 1; put('lock', Part(v, f, np.array(uv), w0, None, nn))
rl = np.random.RandomState(11); PT = .92  # รอยแสกซ้าย ผมปัดไปทางขวาเป็นลอนใหญ่
HDd = HD - hc; Haz = np.arctan2(HDd[:, 0], HDd[:, 2]); Hel = np.arctan2(HDd[:, 1], np.hypot(HDd[:, 0], HDd[:, 2]))
if CFG['style'] == 'part':
    for row, (el, cnt, sp, lf) in enumerate(((.4, 34, .95, .15), (.5, 36, 1.05, .22), (.62, 36, 1.2, .27), (.76, 34, 1.4, .27), (.92, 30, 1.8, .22), (1.1, 24, 2.4, .16), (1.32, 15, 3.0, .11))):
        for i in range(cnt):
            az = (i / (cnt - 1) * 2 - 1) * sp + rl.uniform(-.04, .04); e_ = el + rl.uniform(-.05, .05) - .1 * az ** 2 * (row < 4); big = az < PT; gust = .5 + .5 * math.sin(az * 5 + row * 1.3)  # ช่อผมสูงต่ำสลับกัน
            if big: fl = np.array([-.95 + rl.uniform(-.2, .2), (.75, .6, .4, .1, -.1, -.2, -.3)[row] + rl.uniform(-.14, .14), (.3, .1, -.1, -.3, -.55, -.85, -1)[row] + rl.uniform(-.16, .16)]); lock(az, e_, fl, rl.uniform(1.0, 1.65), rl.uniform(.08, .17), lf * (.7 + .55 * gust) * rl.uniform(.85, 1.15) * min(1, .78 + (PT - az) * .6), rl.uniform(.8, 1.7), rl.randint(8), 12, 3)
            else: fl = np.array([.7 + rl.uniform(-.15, .15), .3 - row * .1, -.55 + rl.uniform(-.15, .15)]); lock(az, e_, fl, rl.uniform(.85, 1.25), rl.uniform(.08, .15), lf * .85 * rl.uniform(.8, 1.2), rl.uniform(1.2, 1.9), rl.randint(8), 10, 3)
    for k in range(120):  # ไรผมด้านหน้า
        az = (k / 119 * 2 - 1) * 1.0 + rl.uniform(-.02, .02); m = (np.abs(Haz - az) < .05) & (Hel > .1)
        if m.any(): lock(az, Hel[m].min() - rl.uniform(-.02, .05), ((-1 if az < PT else 1) * rl.uniform(.35, .8), 1, rl.uniform(-.1, .15)), rl.uniform(.3, .55), rl.uniform(.04, .08), .03 + .06 * rl.rand(), .2, rl.randint(8), 7, 2)
    for az, L, x, w_, lf in ((-.3, .8, -.42, .1, .12), (-.4, .72, -.3, .08, .1), (-.2, .62, -.55, .08, .13), (-.5, .8, -.2, .09, .09), (-.12, .5, -.65, .06, .12), (-.58, .7, -.1, .07, .07)): lock(az, .62, (x, -.9, .25), L, w_, lf, .5, rl.randint(8), 12, 3)  # ปอยตกหน้าผาก
    for k in range(46): az = rl.uniform(-2.4, 1.6); lock(az, rl.uniform(.5, 1.3), (-.8 if az < PT else .7, rl.uniform(0, .6), rl.uniform(-.7, .1)), rl.uniform(.8, 1.4), .022, rl.uniform(.22, .4), .8, rl.randint(8), 10, 1)  # เส้นผมปลิว
    for s_ in (1, -1):
        for r_ in range(5):
            for i in range(12): lock(s_ * (1.12 + i * .165 + rl.uniform(-.05, .05)), .52 - r_ * .14 + rl.uniform(-.04, .04), (s_ * .05, -.75, -.65 if i < 5 else -.25), rl.uniform(.45, .65), rl.uniform(.09, .15), .04, .4, rl.randint(8), 8, 2)
if CFG['style'] == 'mess':  # ผมยุ่งยาวปรกหน้าผากและต้นคอ
    for row, (el, cnt, sp) in enumerate(((.5, 30, 1.0), (.62, 30, 1.3), (.78, 30, 1.8), (.96, 28, 2.6), (1.14, 22, 3.0), (1.34, 13, 3.1))):
        for i in range(cnt):
            az = (i / (cnt - 1) * 2 - 1) * sp + rl.uniform(-.08, .08); fl = np.array([math.sin(az) * .5 + rl.uniform(-.6, .6), rl.uniform(-.5, .1) if row < 2 else rl.uniform(-.1, .2), math.cos(az) * (.9 if abs(az) < 1.3 else .7) + rl.uniform(-.3, .3)]); lock(az, el + rl.uniform(-.06, .06), fl, rl.uniform(.8, 1.3), rl.uniform(.06, .12), rl.uniform(.08, .2), rl.uniform(1.0, 2.0), rl.randint(8), 9, 2)
    for s_ in (1, -1):
        for r_ in range(4):
            for i in range(9): lock(s_ * (1.1 + i * .24 + rl.uniform(-.06, .06)), .55 - r_ * .2 + rl.uniform(-.05, .05), (s_ * .15 + rl.uniform(-.2, .2), -.85, -.3), rl.uniform(.5, .75), rl.uniform(.1, .18), rl.uniform(.05, .13), .3, rl.randint(8), 9, 2)
if CFG['style'] == 'pony':  # ผมรวบ หางม้าเป็นเส้นซ้อนกัน ปอยข้างแก้ม
    bk = HD[np.abs(HD[:, 0]) < .2]; zb = bk[(bk[:, 1] > hc[1] - .1) & (bk[:, 1] < hc[1] + .3)][:, 2].min(); tie = np.array([0, hc[1] + .08, max(zb, hc[2] - 1.25) + .05])
    for k in range(95):
        a = rl.uniform(0, 6.28); r_ = rl.uniform(0, 1) ** .5; ox, oy = math.cos(a) * r_, math.sin(a) * r_; L = rl.uniform(2.3, 3.1); pt = []
        for t in np.linspace(0, 1, 14): sp = .07 + .17 * math.sin(min(1, t * 1.25) * 2.4) * (1 - .35 * t); pt.append(tie + np.array([ox * sp + .03 * math.sin(t * 5), .1 * math.sin(t * 3.1) + oy * sp * .6 - L * (t ** 1.45) * .97, -.42 * math.sin(min(1, t * 1.6) * 1.57) + .1 * t + oy * sp * .8]))
        ribbon(pt, rl.uniform(.07, .14), rl.randint(8), 2, .05)
    for s_ in (1, -1):
        for r_ in range(4):
            for i in range(9): az = s_ * (.75 + i * .2); lock(az + rl.uniform(-.04, .04), .5 - r_ * .16 + rl.uniform(-.03, .03), (s_ * .25, -.12 + r_ * .08, -1), rl.uniform(.6, .9), rl.uniform(.09, .15), .03, .1, rl.randint(8), 9, 2)
        for k in range(7): lock(s_ * (.98 + k * .05), .36 - k * .02, (s_ * .1, -1, .16 - k * .07), rl.uniform(.8, 1.35), rl.uniform(.03, .07), rl.uniform(.04, .1), .2, rl.randint(8), 12, 2)
if CH == 'praew': G['hair'][0].f = np.array([t_ for t_ in HT if HP.v[t_][:, 2].mean() > hc[2] - 1.05 or HP.v[t_][:, 1].mean() > hc[1] + .1])  # เอาหางม้าแผ่นเดิมออก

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
    put(mat, Part(v, f, cell(t, cellname) if cellname else np.c_[t[:, 0], 1 - t[:, 1]], np.repeat(wnear(v.mean(0)[None]), len(v), 0) if rigid else wnear(v), None, normals(v, f)))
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
if COP:
    for s in (1, -1):
        conform('cloth', 'pocket', (s * PX, PY, 0), X, Y, 1.14, 1.3, -Z, .03, 12, 12, lambda u, v, x, y: (x, y + (abs(u - .5) * .22 if v > .85 else 0)))
        conform('cloth', 'flap', (s * PX, PY + .58, 0), X, Y, 1.22, .5, -Z, .065, 14, 6, lambda u, v, x, y: (x, y - v * (.5 - abs(u - .5)) * .28))
        r = ray(np.array([s * PX, PY + .37, 3.]), -Z); place('metal', cyl(.055, .05), r[0] + Z * .08, frame(r[1] if r[1][2] > 0 else -r[1]))
        conform('cloth', 'patch', (s * PX, 0, 0), X, Y, .01, .01, -Z, 0, 1, 1) if 0 else None
    # เครื่องหมาย ป้ายชื่อ แพรแถบ
    conform('tag', None, (-PX, PY + 1.0, 0), X, Y, .92, .2, -Z, .05, 8, 2, thick=lambda u, v, e: 1)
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
        for k, (t, g, mt_) in enumerate(((.12, cyl(.045, .05), 'metal'), (.3, star(.135, 12, .74, .07), 'crown'), (.5, star(.1, 8, .5), 'st1'), (.69, star(.1, 8, .5), 'st2'), (.88, star(.1, 8, .5), 'st3'))):
            xx = s * (a + (b - a) * t); r = ray(np.array([xx, shY + 2.5, zc]), -Y)
            if r: n = r[1] if r[1][1] > 0 else -r[1]; place(mt_, g, r[0] + n * .085, frame(n, (0, 0, 1)), k > 0)
    # บั้งที่ต้นแขน (เปิดเฉพาะชั้นประทวน)
        ua, la = pos[BI['upperarm_l' if s > 0 else 'upperarm_r']], pos[BI['lowerarm_l' if s > 0 else 'lowerarm_r']]; ad = (la - ua) / np.linalg.norm(la - ua); cc = ua + (la - ua) * .42; dd = np.array([-s, 0, 0.]); dd = dd - ad * (dd @ ad); dd /= np.linalg.norm(dd); conform('chev', None, cc, np.cross(-ad, -dd), -ad, .72, .78, dd, .035, 10, 8, thick=lambda u, v, e: 1)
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
GEAR = COP or CH in ('headman',)
# เข็มขัด + อุปกรณ์
by = hipY + (.98 if MALE else 1.12); cz = 0.
def waist(a, y):
    o = np.array([0, y, 0.]); d = np.array([math.sin(a), 0, math.cos(a)]); r = ray(o, d, True, 3); return (r[0] if r else o + d * 1.4), d
RB = []
for i in range(64):
    a = i / 64 * 2 * np.pi; RB.append(max(np.linalg.norm((waist(a, y)[0] * [1, 0, 1])) for y in ((by - .2, by, by + .2) if MALE else (by - .06, by + .1))))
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
def onbelt(a, out=0., dy=0.): d = np.array([math.sin(a), 0, math.cos(a)]); return d * (rb(a) + .08 + out) + Y * (by + dy), frame(d)
def gear(a, parts):
    for mat, geo, x, y, z, hard in parts: p, R = onbelt(a); place(mat, geo, p + R @ np.array([x, y, z]), R, hard, p)
if COP:
    ring('leather', by, .44, .07)
    p, R = onbelt(0); place('metal', rbox(.66, .46, .06, .025), p, R); place('metal', star(.17, 5, .42, .05), p + Z * .035, R, True)
    for s in (1, -1): place('leather', rbox(.12, .5, .1, .02), *onbelt(s * .52, .0))
    # ซองปืน (ขวา)
    gear(-1.52, [('leather', rbox(.46, .95, .34, .08), 0, -.32, .2, 0), ('leather', rbox(.36, .6, .3, .08), -.04, -.92, .2, 0), ('gun', rbox(.2, .55, .2, .05), .12, .28, .22, 0), ('gun', rbox(.5, .2, .2, .04), 0, .42, .22, 0), ('leather', rbox(.5, .12, .38, .03), 0, .02, .2, 0), ('metal', cyl(.035, .03), 0, .02, .41, 0)])
    # วิทยุ (ซ้าย)
    gear(1.28, [('leather', rbox(.42, .62, .3, .06), 0, -.22, .17, 0), ('gun', rbox(.36, .72, .24, .05), 0, .16, .17, 0), ('gun', (cyl(.05, .75)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.05, .75)[1]), .1, .82, .14, 0), ('gun', (cyl(.045, .14)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.045, .14)[1]), -.08, .56, .16, 0), ('leather', rbox(.44, .1, .33, .03), 0, .0, .17, 0)])
    gear(.86, [('leather', rbox(.46, .5, .24, .06), 0, -.06, .12, 0), ('leather', rbox(.48, .24, .27, .05), 0, .1, .12, 0), ('metal', cyl(.032, .03), 0, .02, .26, 0)])
    gear(-.95, [('leather', rbox(.42, .54, .24, .06), 0, -.06, .12, 0), ('leather', rbox(.44, .22, .27, .05), 0, .12, .12, 0), ('metal', cyl(.032, .03), 0, .04, .26, 0)])
    gear(1.8, [('gun', (cyl(.085, .95)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.085, .95)[1]), 0, -.15, .12, 0), ('gun', (cyl(.12, .2)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.12, .2)[1]), 0, .36, .12, 0), ('leather', rbox(.28, .34, .26, .04), 0, -.12, .12, 0)])
    gear(2.5, [('leather', rbox(.5, .44, .22, .06), 0, -.04, .11, 0)]); gear(-2.4, [('leather', rbox(.44, .46, .22, .06), 0, -.04, .11, 0)])
if CH == 'ton':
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
    if k > .6: bw[:] = 0; bw[:, BI[f'forearm_{s}']] = 1
    put(mat, Part(v, f, cell(t, cellname) if cellname else np.zeros_like(t), wnear(v) if cellname else bw, None, normals(v, f)))
if CUT:
    for s in 'lr': armring(s, CUT - .02, None, [(-.26, .0), (-.25, .12), (-.12, .15), (.0, .14), (.03, .1), (.05, .15), (.2, .17), (.3, .14), (.31, .05), (.28, -.02)], 'cloth', 'cuff')
if CH in ('ton', 'praew', 'headman', 'waen'):
    armring('l', .88, None, [(-.07, -.02), (-.07, .02), (.07, .02), (.07, -.02)], 'leather', None, slack=.0)
    ax = ha['l'] - lo['l']; ax /= np.linalg.norm(ax); c = lo['l'] + (ha['l'] - lo['l']) * .88; o = np.cross(ax, Z); o = o if o[0] > 0 else -o; o = o * .9 + Z * .35; o /= np.linalg.norm(o)
    q = V[np.linalg.norm(V - c, axis=1) < .5]; rw = ((q - c) @ o).max()
    def onhand(mat, geo, out): v, f = geo; R = frame(o, ax); v = v @ R.T + c + o * (rw + out); w = np.zeros((1, len(bones))); w[0, BI['forearm_l']] = 1; put(mat, Part(v, f, np.zeros((len(v), 2)), np.repeat(w, len(v), 0), None, normals(v, f)))
    onhand('gun', cyl(.15, .07, 24), .0); onhand('metal', cyl(.16, .035, 24), .0); onhand('glass', cyl(.125, .02, 24), .045)
if BOOT:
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
# ------------------------------------------------------------ ของเฉพาะตัว
def rigid(mat, v, f, bone, uv=None):
    v, f = np.asarray(v, float), np.asarray(f); w = np.zeros((len(v), len(bones))); w[:, BI[bone]] = 1; put(mat, Part(v, f, uv if uv is not None else np.zeros((len(v), 2)), w, None, normals(v, f)))
def headring(y, pad=0.):  # รัศมีศีรษะรวมผมที่ระดับ y
    q = np.concatenate([HD, V[:13380][V[:13380, 1] > y - .3]]); q = q[(np.abs(q[:, 1] - y) < .14) & (q[:, 2] > hc[2] - 1.15)]; return np.abs(q[:, 0]).max() + pad, (q[:, 2].max() + q[:, 2].min()) / 2, (q[:, 2].max() - q[:, 2].min()) / 2 + pad
def lathe(mat, rows, rx, cz, rz, n=48, rep=1, a0=0, a1=2 * np.pi):  # rows: (ตัวคูณรัศมี, ระยะบวก, y(a))
    v, f, t = [], [], []; m = len(rows)
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        for j, (k, d, yf) in enumerate(rows): v.append((math.sin(a) * (rx * k + d), yf(a), cz + math.cos(a) * (rz * k + d))); t.append((i / n * rep, j / (m - 1)))
    for i in range(n):
        for j in range(m - 1): a = i * m + j; b = a + m; f += [(a, b, b + 1), (a, b + 1, a + 1)]
    return np.array(v), np.array(f), np.array(t)
def sole(h, grow, thick, mat, heel=0):  # พื้นรองเท้าตามรูปเท้าจริง
    from scipy.spatial import ConvexHull
    for s, sg in (('l', 1), ('r', -1)):
        q = V[:13380]; q = q[(q[:, 0] * sg > 0) & (q[:, 1] < pos[BI[f'foot_{s}']][1] - .15)]; yb = q[:, 1].min(); p2 = q[:, [0, 2]]; c_ = p2.mean(0); hull = p2[ConvexHull(p2).vertices]; hull = c_ + (hull - c_) * (1 + grow / np.linalg.norm(hull - c_, axis=1, keepdims=True)); n = len(hull); v = np.concatenate([np.c_[hull[:, 0], np.full(n, yb + h), hull[:, 1]], np.c_[hull[:, 0], np.full(n, yb - thick), hull[:, 1]], [[c_[0], yb + h, c_[1]], [c_[0], yb - thick, c_[1]]]]); f = []
        for i in range(n): k = (i + 1) % n; f += [(i, k, n + k), (i, n + k, n + i), (2 * n, k, i), (2 * n + 1, n + i, n + k)]
        w = np.zeros((len(v), len(bones))); bz = pos[BI[f'ball_{s}']][2]; kk = np.clip((v[:, 2] - bz + .15) / .3, 0, 1); w[:, BI[f'ball_{s}']] = kk; w[:, BI[f'foot_{s}']] = 1 - kk; put(mat, Part(v, np.array(f), np.zeros((len(v), 2)), w, None, normals(v, np.array(f))))
        yield s, sg, q, yb
def foottop(s, sg, x, z):  # ผิวหลังเท้าที่ตำแหน่ง x,z
    q = V[:13380]; q = q[(q[:, 0] * sg > 0) & (q[:, 1] < pos[BI[f'foot_{s}']][1] + .3)]; d = np.hypot(q[:, 0] - x, q[:, 2] - z); m = d < max(.09, np.sort(d)[3]); return q[m, 1].max()
if CH == 'praew':
    # หมวกหม้อตาล: แถบดำ ปีกหมวก ตราโลหะ
    yb = by0 = pos[BI['eye_l']][1] + .5; rx, cz_, rz = headring(yb, .035); tl = lambda h: (lambda a: yb + h + .1 * math.cos(a)); CR = [(1, 0, tl(0)), (1, .03, tl(.02)), (1.02, .05, tl(.3)), (1.04, .09, tl(.55)), (1.03, .1, tl(.72)), (.98, .06, tl(.8)), (.7, 0, tl(.84)), (.35, 0, tl(.86)), (.001, 0, lambda a: yb + .87)]
    v, f, t = lathe('cloth', CR, rx, cz_, rz); rigid('cloth', v, f, 'head', cell(np.c_[t[:, 0], t[:, 1]], 'plain')); v, f, t = lathe('leather', [(1, .01, tl(-.01)), (1, .055, tl(.0)), (1.01, .07, tl(.22)), (1.01, .03, tl(.23))], rx, cz_, rz); rigid('leather', v, f, 'head')
    def vz(k, dn): return lambda a: yb + .1 * math.cos(a) + .02 - dn * max(0, math.cos(a * 1.0)) ** .7
    A = 1.25; rows = [(1, .03, vz(0, .0)), (1, .16, vz(0, .06)), (1, .3, vz(0, .14)), (1, .42, vz(0, .23)), (1, .44, vz(0, .27)), (1, .3, vz(0, .17)), (1, .03, vz(0, .03))]; v, f, t = lathe('leather', rows, rx, cz_, rz, 36, 1, -A, A); ang = np.repeat(np.linspace(-1, 1, 37), len(rows)); k = np.sqrt(np.maximum(0, 1 - np.abs(ang) ** 2.6)); base_r = np.tile([(rows[0][1])] * len(rows), 37); flat = np.array([((math.sin(a) * (rx + .03)), 0, cz_ + math.cos(a) * (rz + .03)) for a in np.repeat(np.linspace(-A, A, 37), len(rows))]); v[:, 0] = flat[:, 0] + (v[:, 0] - flat[:, 0]) * k; v[:, 2] = flat[:, 2] + (v[:, 2] - flat[:, 2]) * k; rigid('glosscap', v, f, 'head')
    c = np.array([0, yb + .42, cz_ + rz * 1.03 + .1]); Rf = frame((0, .06, 1)); rigid('metal', star(.2, 16, .8, .06)[0] @ Rf.T + c, star(.2, 16, .8, .06)[1], 'head'); rigid('metal', star(.12, 8, .5, .1)[0] @ Rf.T + c, star(.12, 8, .5, .1)[1], 'head'); rigid('metal', cyl(.05, .12)[0] @ frame((0, 1, 0), (0, 0, 1)).T + c + [0, .22, 0], cyl(.05, .12)[1], 'head')
    # คัตชูดำ: เปลือกจากรูปเท้าจริง เปิดหลังเท้า + ส้นเตี้ย
    vn = normals(V, tris({'fvert': bf[isb]}))
    for s, sg, q, yb_ in sole(.03, .05, .05, 'glosscap'):
        fz = V[:, 2]; z0, z1 = q[:, 2].min(), q[:, 2].max(); tz = (fz - z0) / (z1 - z0); lim = yb_ + np.interp(tz, [0, .18, .4, .62, .74, .8, 1], [.62, .5, .3, .3, .42, .9, .9]); m = (V[:, 0] * sg > 0) & (V[:, 1] < lim + .1) & isbV; fs = isb & m[bf].all(1); vv = V.copy(); over = vv[:, 1] > lim; vv[over & m, 1] = lim[over & m]; E_ = bf[fs]; E_ = np.concatenate([E_[:, [0, 1]], E_[:, [1, 2]], E_[:, [2, 3]], E_[:, [3, 0]]]); E_ = np.concatenate([E_, E_[:, ::-1]]); cnt_ = np.bincount(E_[:, 0], minlength=len(V)); use = cnt_ > 0; vv = vv + vn * .05
        for _ in range(14): av = np.zeros_like(vv); np.add.at(av, E_[:, 0], vv[E_[:, 1]]); nv_ = vv.copy(); nv_[use] = vv[use] * .5 + av[use] / cnt_[use][:, None] * .5; nv_[:, 1] = np.where(over, vv[:, 1], nv_[:, 1]); vv = nv_
        vv = vv + vn * .035; put('glosscap', split(vv, bf[fs], bu[fs], base['texco'], W)); hv, hf = cyl(.17, .24, 18, .2); hv = hv[:, [0, 2, 1]] * [1, 1, -1]; rigid('glosscap', hv + [q[q[:, 2] < z0 + .35][:, 0].mean(), yb_ - .15, z0 + .22], hf, f'foot_{s}')
        from scipy.spatial import ConvexHull
        tq = q[(q[:, 2] - z0) / (z1 - z0) > .7] + 0; tq = tq[tq[:, 1] < yb_ + .6]; ce = tq.mean(0); tq = ce + (tq - ce) * 1.1; tq[:, 1] += .03; H_ = ConvexHull(tq); idx_ = {v_: i_ for i_, v_ in enumerate(H_.vertices)}; hv2 = tq[H_.vertices]; hf2 = np.array([[idx_[a_] for a_ in t_] for t_ in H_.simplices]); nn_ = np.cross(hv2[hf2[:, 1]] - hv2[hf2[:, 0]], hv2[hf2[:, 2]] - hv2[hf2[:, 0]]); fl_ = (nn_ * (hv2[hf2[:, 0]] - ce)).sum(1) < 0; hf2[fl_] = hf2[fl_][:, ::-1]; rigid('glosscap', hv2, hf2, f'ball_{s}')
        fv_, ff_ = cyl(.2, .1, 18, .22); fv_ = fv_[:, [0, 2, 1]] * [1.2, 1, -1.5]; rigid('glosscap', fv_ + [pos[BI[f'ball_{s}']][0], yb_ - .1, pos[BI[f'ball_{s}']][2] + .05], ff_, f'foot_{s}')
if CH in ('headman', 'v1', 'v2', 'f1'):  # รองเท้าแตะ
    for s, sg, q, yb_ in sole(.015, .09, .12, 'sole'):
        bp_ = pos[BI[f'ball_{s}']]; z1 = q[:, 2].max(); toe = np.array([bp_[0] - sg * .1, 0, bp_[2] + (z1 - bp_[2]) * .35]); w = np.zeros((1, len(bones))); w[0, BI[f'foot_{s}']] = 1
        for e in (1, -1):
            pt = []
            for t in np.linspace(0, 1, 8): x = toe[0] + (bp_[0] + e * .36 - toe[0]) * t ** 1.2; z = toe[2] + (bp_[2] - .42 - toe[2]) * t; y = max(foottop(s, sg, x, z) + .03, yb_ + .05) * (1 - max(0, t - .8) * 5) + (yb_ + .05) * max(0, t - .8) * 5; pt.append((x, y, z))
            tube('sole', pt, .035, 6); G['sole'][-1].w = np.repeat(w, len(G['sole'][-1].v), 0)
if CH == 'headman':
    # ผ้าขาวม้าคาดเอว + ปมและชายผ้า
    n = 72; rows = [(-.34, .02), (-.3, .1), (-.18, .07), (-.05, .12), (.08, .08), (.2, .12), (.3, .09), (.34, .02)]; v, f, t = [], [], []; m = len(rows); YB = by + .25
    for i in range(n + 1):
        a = i / n * 2 * np.pi; wob = .03 * math.sin(a * 5) + .02 * math.sin(a * 11)
        for j, (dy, dr) in enumerate(rows): o_, d_ = waist(a, YB + dy); v.append(d_ * (np.linalg.norm(o_ * [1, 0, 1]) + .03 + dr) + Y * (YB + dy + wob)); t.append((i / n * 9, j / (m - 1) * .75))
    for i in range(n):
        for j in range(m - 1): a = i * m + j; b = a + m; f += [(a, b, b + 1), (a, b + 1, a + 1)]
    v, f, t = np.array(v), np.array(f), np.array(t); put('paka', Part(v, f, t, wnear(v), None, normals(v, f)))
    o_, d_ = waist(.12, YB); kc = o_ + d_ * .2; b_ = rbox(.34, .42, .26, .1); pw = np.zeros((1, len(bones))); pw[0, BI['pelvis']] = 1
    def pk(v, f, t): put('paka', Part(v, f, t, np.repeat(pw, len(v), 0), None, normals(v, f)))
    pk(b_[0] + kc, b_[1], b_[0][:, :2] * 1.2)
    for e, L, tw in ((-.1, 1.75, .1), (.14, 1.45, -.12)):
        g_ = grid(lambda u, w: np.array([kc[0] + e * (1 + w) + (u - .5) * (.22 + .3 * w ** .6) + tw * w * .6, kc[1] - .1 - w * L, kc[2] + .03 - w * .12 + .06 * math.sin(u * 9 + w * 2) * (.4 + w) + (.05 if e > 0 else 0)]), 10, 14); pk(g_[0], g_[1], g_[2] * [1, 3])
    # หมวกสาน
    yb = pos[BI['eye_l']][1] + .62; rx, cz_, rz = headring(yb, .02); Hh = lambda h: (lambda a: yb + h + .05 * math.cos(a)); dr = lambda h: (lambda a: yb + h - .05 * math.cos(2 * a)); rows = [(1, 1.0, dr(-.12)), (1, 1.02, dr(-.1)), (1, .7, dr(-.02)), (1, .35, dr(.03)), (1, .05, Hh(.05)), (.97, .04, Hh(.3)), (.9, .02, Hh(.55)), (.8, .0, Hh(.68)), (.55, 0, Hh(.72)), (.25, 0, Hh(.68)), (.001, 0, lambda a: yb + .67)]
    v, f, t = lathe('straw', rows, rx, cz_, rz, 56); rr_ = np.hypot(v[:, 0], v[:, 2] - cz_); an_ = np.arctan2(v[:, 0], v[:, 2] - cz_); rigid('straw', v, f, 'head', np.c_[an_ / (2 * np.pi) * 24, rr_ * 4 + v[:, 1] * 3])
    # หนวด
    v, uv, f = [], [], []; BT.clear(); nu, nv = 26, 5
    for i in range(nu + 1):
        t = i / nu * 2 - 1; x = t * .33; mid = MOUTH[1] + .2 - .1 * abs(t) ** 1.8; h = .17 * (1 - abs(t) ** 2.5 * .75)
        for j in range(nv + 1): y = mid + (.5 - j / nv) * h; v.append((x, y, facez(x, y) + .025)); uv.append((abs(t) * .9 + .08, j / nv))
    for i in range(nu):
        for j in range(nv): a = i * (nv + 1) + j; f += [(a, a + 1, a + nv + 2), (a, a + nv + 2, a + nv + 1)]
    v, f = np.array(v), np.array(f); bi, bw_ = np.array([b[0] for b in BT]), np.array([b[1] for b in BT]); pick = lambda A_: (A_[bi] * bw_[:, :, None]).sum(1); put('brow', Part(v, f, np.array(uv), pick(W), {k: pick(d) for k, d in MORPH.items()}, np.tile([0, .2, .98], (len(v), 1))))
    conform('cloth', 'pocket', (shX * .52, shY - 1.15, 0), X, Y, .95, 1.1, -Z, .03, 10, 10); r = ray(np.array([shX * .52 + .05, shY - .75, 3.]), -Z); place('glossblue', (cyl(.035, .5)[0][:, [0, 2, 1]] * [1, 1, -1], cyl(.035, .5)[1]), r[0] + Z * .08, np.eye(3))
    for i in range(6):
        r = ray(np.array([.0, neckY - .95 - i * .6, 3.]), -Z)
        if r and r[0][1] > YB + .4: place('button', cyl(.04, .03, 12), r[0] + Z * .03, frame(r[1] if r[1][2] > 0 else -r[1]))
if CFG.get('helmet'):  # หมวกกันน็อกครึ่งใบ สายรัดใต้คาง
    y0h = hc[1] - .5; top = V[:13380][:, 1].max() + .22; q = V[:13380]; q = q[q[:, 1] > y0h]; cz = (q[:, 2].max() + q[:, 2].min()) / 2; rx, rz = np.abs(q[:, 0]).max() + .2, (q[:, 2].max() - q[:, 2].min()) / 2 + .22; H_ = top - y0h; lip = lambda k: (lambda a: y0h + H_ * k + .16 * max(0, math.cos(a)) * (1 - k))
    rows = [(1.0, -.05, lip(-.02)), (1.02, .02, lip(-.03)), (1.02, .035, lip(.03)), (1.0, .0, lip(.2)), (.95, 0, lip(.4)), (.84, 0, lip(.62)), (.66, 0, lip(.8)), (.42, 0, lip(.93)), (.2, 0, lip(.985)), (.01, 0, lip(1))]
    v, f, t = lathe('hel', rows, rx, cz, rz, 40); rigid('helm', v, f, 'head', t)
    pk = []
    for a in np.linspace(-1.9, 1.9, 21): k = abs(a) / 1.9; pk.append(np.array([math.sin(a) * rx * .98 * (1 - .12 * (1 - k)), y0h - 1.12 * math.cos(a / 1.9 * np.pi / 2) ** .7, cz + .1 + .55 * math.cos(a / 1.9 * np.pi / 2)]))
    tube('gun', pk, .035, 6); G['gun'][-1].w[:] = 0; G['gun'][-1].w[:, BI['head']] = 1
if CH == 'waen':
    allT = np.concatenate([np.stack([TA, TB, TC], 1), V[st]]); xa, xb, xc = allT[:, 0], allT[:, 1], allT[:, 2]
    def far(o, d):
        e1, e2 = xb - xa, xc - xa; h = np.cross(d, e2); a = (e1 * h).sum(1); a = np.where(np.abs(a) < 1e-9, 1e-9, a); q = o - xa; u = (q * h).sum(1) / a; qv = np.cross(q, e1); w = (qv @ d) / a; t = (e2 * qv).sum(1) / a; ok = (u > -.001) & (w > -.001) & (u + w < 1.001) & (t > .05) & (t < 1.6); return t[ok].max() if ok.any() else .6
    c = pos[BI['neck_01']] + np.array([0, .05, .0]); pt = []
    for a in np.linspace(0, 2 * np.pi, 49): y = c[1] - .55 * max(0, math.cos(a)) ** 1.5 + .12 * max(0, -math.cos(a)); d = np.array([math.sin(a), 0, math.cos(a)]); o = np.array([0, y, c[2]]); pt.append(o + d * (far(o, d) + .045))
    pt = np.array(pt)
    for _ in range(2): pt[1:-1] = (pt[:-2] + 2 * pt[1:-1] + pt[2:]) / 4
    pv = cKDTree(V[:13380]); tube('metal', np.stack([np.interp(np.linspace(0, 48, 200), np.arange(49), pt[:, i]) for i in range(3)], 1) + 0, .028, 6); pz = G['metal'][-1]; kk = np.tile(1 + .35 * np.sign(np.sin(np.arange(200) * 1.6)), (6, 1)).T.ravel()[:, None]; cen = np.repeat(pz.v.reshape(200, 6, 3).mean(1), 6, 0); pz.v = cen + (pz.v - cen) * kk; pz.n = normals(pz.v, pz.f)
    # แว่นกันแดดบนผม
    for s_ in (1, -1):
        d = np.array([math.sin(s_ * .33) * math.cos(.72), math.sin(.72), math.cos(.33) * math.cos(.72)]); o = hc + d * (np.linalg.norm(hray(hc, d) - hc) + .16); Rf = frame(d * [1, .55, 1]); a = np.linspace(0, 2 * np.pi, 28, endpoint=False); xy = np.stack([np.cos(a) * .27, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .8 * .17], 1); v = np.concatenate([[[0, 0, .05]], np.c_[xy, np.zeros(28)]]); rigid('glass', v @ Rf.T + o, np.array([(0, 1 + i, 1 + (i + 1) % 28) for i in range(28)]), 'head'); rim = np.c_[xy, np.zeros(28)] @ Rf.T + o; tube('gun', np.r_[rim, rim[:1]], .022, 6); G['gun'][-1].w[:] = 0; G['gun'][-1].w[:, BI['head']] = 1
        tp = []
        for t in np.linspace(0, 1, 9): az = s_ * (.62 + t * 1.0); el = .68 - t * .28; d = np.array([math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el)]); h_ = hray(hc, d); tp.append(hc + d * (np.linalg.norm(h_ - hc) + .1 if h_ is not None else 1.1))
        tube('gun', tp, .02, 6); G['gun'][-1].w[:] = 0; G['gun'][-1].w[:, BI['head']] = 1
    # โซ่ห้อยกางเกง
    a_, b_ = onbelt(.35)[0], onbelt(1.25)[0]; tube('metal', [a_ + (b_ - a_) * t - Y * (.75 + .6 * math.sin(t * math.pi)) + (Z * .1 + X * .12) * math.sin(t * math.pi) for t in np.linspace(0, 1, 30)], .025, 5)

# ------------------------------------------------------------ เท็กซ์เจอร์
def jpg(im, q=88): b = io.BytesIO(); im.convert('RGB').save(b, 'JPEG', quality=q); return b.getvalue(), 'image/jpeg'
def png(im): b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue(), 'image/png'
CL = np.array(CFG['cl'], float); EXTRA_IMG = {}
def openr(p, s, m='RGB'): return Image.open(P(p)).convert(m).resize((s, s), Image.LANCZOS)
TS = 2048 if COP else 1024; yy, xx = np.mgrid[0:TS, 0:TS] / TS; q_ = (xx * 2048 + yy * 2048); weave = 1 + ((q_ % 4 < 2) - .5) * (.05 if COP else 0); ao = np.asarray(openr(f'clothes/{SUIT}/{SUIT}_ao.png', TS).convert('L'), float) / 255; rgb = np.asarray(openr(f'clothes/{SUIT}/{SUIT}_diffuse.png', TS), float)
def folds(gain=150): d = rgb.mean(2); blur = np.asarray(Image.fromarray(d.astype('uint8')).filter(ImageFilter.GaussianBlur(40 * TS / 2048)), float); return np.clip(1 + (d - blur) / gain, .6, 1.3) * (.35 + .65 * ao)
def plaid(x, y, per, cols):  # ลายตารางผ้าขาวม้า/เสื้อลายสก็อต: เส้นยืน x เส้นพุ่ง
    o = np.ones(x.shape + (3,)) * np.array(cols[0], float)
    for (off, w, c) in cols[1:]:
        for ax in (x, y): k = (((ax / per + off) % 1) < w)[:, :, None] * .5; o = o * (1 - k) + np.array(c, float) * k
    return o
if CH == 'ton': uni = CL * (folds() * weave)[:, :, None]
elif CH == 'praew': uni = CL * ((.45 + .55 * ao) * weave)[:, :, None] * (1 + .03 * np.sin(xx * 0))[:, :, None]
elif SUIT == 'male_casualsuit01':  # เสื้อเชิ้ตลาย + กางเกงผ้าสีเข้ม
    pants = ((xx > .355) & (xx < .71))[:, :, None]; pat = plaid(xx, yy, .05, [CL, (0, .22, CL * .84), (.3, .05, CL * .7), (.62, .1, CL * .9 + 14)]) if CH == 'headman' else plaid(xx, yy, .035, [CL, (0, .3, CL * .6), (.5, .08, (190, 70, 60))]); fo = folds(190)[:, :, None]; uni = np.where(pants, np.array([62, 55, 52]) * fo * (1 + .05 * np.sin(xx * 1500))[:, :, None], pat * fo)
else:  # เสื้อยืด + กางเกงยีน
    shirt = (yy < .42) | ((xx > .72) & (yy < .88)) if SUIT.startswith('female') else (yy < .405) | ((CH == 'w5') & (xx > .76)); sh = CL * (.5 + .5 * ao)[:, :, None]; uni = np.where(shirt[:, :, None], sh, rgb * (.6 + .4 * ao)[:, :, None] * (.95 if CH == 'waen' else .7)); im = Image.fromarray(np.clip(uni, 0, 255).astype('uint8')); dr = ImageDraw.Draw(im, 'RGBA'); N = TS
    def label(txt, x, y, sz, rot=0, fill=(255, 255, 255, 255), sk_=(20, 20, 20, 255), sw=.1):
        f_ = ImageFont.truetype(FONT, int(sz * N)) if FONT else ImageFont.load_default(40); t_ = Image.new('RGBA', (int(len(txt) * sz * N * .8 + sz * N), int(sz * N * 1.9))); ImageDraw.Draw(t_).text((t_.width / 2, t_.height / 2), txt, font=f_, fill=fill, anchor='mm', stroke_width=int(sz * N * sw), stroke_fill=sk_); t_ = t_.rotate(rot, Image.BICUBIC, expand=True); im.paste(t_, (int(x * N - t_.width / 2), int(y * N - t_.height / 2)), t_)
    if CH == 'w2':
        a0 = rgb.copy(); sat = a0.max(2) - a0.min(2); blu = (a0[:, :, 2] > a0[:, :, 0] + 18); red = (a0[:, :, 0] > a0[:, :, 1] + 30); l = a0.mean(2, keepdims=True); jk = l * np.array([.42, .42, .46]); im = Image.fromarray(np.clip(np.where(blu[:, :, None], a0 * .6, np.where(red[:, :, None], a0 * 1.1, jk)), 0, 255).astype('uint8')); dr = ImageDraw.Draw(im, 'RGBA')
        for y_ in (.27, .3): dr.rectangle((.02 * N, y_ * N, .22 * N, (y_ + .016) * N), fill=(196, 30, 30, 255))
        label('สิงห์ท่อดัง', .117, .4, .03, 0, (240, 200, 90, 255))
    if CH == 'w3':
        for x_ in (.545, .575): dr.rectangle((x_ * N, .04 * N, (x_ + .012) * N, .42 * N), fill=(245, 240, 230, 255))
        label('07', .73, .235, .1, -90, (250, 245, 235, 255), (30, 20, 24, 255), .05); label('ฝน', .2, .235, .07, -90); dr.rectangle((.73 * N, .69 * N, .98 * N, .72 * N), fill=(245, 240, 230, 255))
    if CH == 'w4':
        for i in range(9):
            for x0_, x1_ in ((.0, .33), (.4, .72), (.72, 1.)): dr.rectangle((x0_ * N, (.045 + i * .042) * N, x1_ * N, (.062 + i * .042) * N), fill=(26, 26, 30, 255))
        label('ตี๋ 99', .563, .2, .055, 0, (255, 255, 255, 255), (170, 20, 20, 255))
    if CH == 'w5':
        gn = (150, 232, 40, 255)
        for x0_ in (.0, .41): dr.polygon([(x0_ * N, .3 * N), ((x0_ + .32) * N, .2 * N), ((x0_ + .32) * N, .25 * N), (x0_ * N, .35 * N)], fill=gn)
        for x_ in (.8, .87): dr.rectangle((x_ * N, .05 * N, (x_ + .022) * N, 1. * N), fill=gn)
        label('RACING', .563, .15, .032, 0, gn); label('46', .163, .17, .09, 0, gn)
        uni_ = np.asarray(im, float)
    if CH == 'waen':
        fr = np.random.RandomState(7)
        def flame(x0, x1, yb_, h, n=46):
            for lay, (col, k) in enumerate((((150, 22, 10, 255), 1), ((232, 80, 14, 255), .74), ((250, 176, 32, 255), .46), ((255, 236, 130, 255), .22))):
                for i in range(n): x = x0 + (x1 - x0) * (i + .5) / n; H = h * k * fr.uniform(.35, 1.0); w = (x1 - x0) / n * 1.5; b = fr.uniform(-1, 1) * w * 1.6; dr.polygon([(x - w, yb_), (x - w * .9 + b * .2, yb_ - H * .45), (x + b, yb_ - H), (x + w * .6 + b * .3, yb_ - H * .4), (x + w, yb_)], fill=col)
        X0, X1, Y0, Y1 = .485 * N, .642 * N, .1 * N, .3 * N; flame(X0, X1, Y1 - .028 * N, .1 * N, 26); dr.rectangle((X0 - 20, Y1 - .029 * N, X1 + 20, Y1 + .02 * N), fill=(24, 24, 27, 255))
        cx = (X0 + X1) / 2; wy = Y1 - .035 * N; rw_ = .024 * N  # มอเตอร์ไซค์ลายเส้น
        for dx in (-.042, .042):
            x = cx + dx * N; dr.ellipse((x - rw_, wy - rw_, x + rw_, wy + rw_), fill=(20, 20, 24, 255), outline=(205, 208, 214, 255), width=5); dr.ellipse((x - rw_ * .35, wy - rw_ * .35, x + rw_ * .35, wy + rw_ * .35), fill=(170, 174, 180, 255))
            for a in range(6): dr.line((x, wy, x + math.cos(a * 1.05) * rw_, wy + math.sin(a * 1.05) * rw_), fill=(170, 174, 180, 255), width=2)
        pt = lambda *a: [(cx + x * N, wy + y * N) for x, y in a]; dr.polygon(pt((-.045, -.005), (-.02, -.03), (.02, -.03), (.03, .0), (.01, .012), (-.02, .012)), fill=(120, 124, 130, 255)); dr.polygon(pt((-.015, -.035), (.0, -.055), (.03, -.05), (.035, -.032)), fill=(190, 24, 22, 255)); dr.polygon(pt((-.06, -.038), (-.02, -.042), (-.01, -.032), (-.05, -.028)), fill=(15, 15, 18, 255)); dr.line(pt((.032, -.06), (.05, 0)), fill=(210, 212, 218, 255), width=6); dr.line(pt((.02, -.068), (.036, -.06)), fill=(210, 212, 218, 255), width=5)
        ft = ImageFont.truetype(FONT, int(.043 * N)) if FONT else ImageFont.load_default(40); tl_ = Image.new('RGBA', (int(.3 * N), int(.13 * N))); td = ImageDraw.Draw(tl_); td.text((tl_.width / 2, tl_.height / 2), 'เด็กแว๊น', font=ft, fill='white', anchor='mm', stroke_width=7, stroke_fill=(190, 28, 14, 255)); td.text((tl_.width / 2, tl_.height / 2), 'เด็กแว๊น', font=ft, fill='white', anchor='mm', stroke_width=1, stroke_fill='white'); tl_ = tl_.rotate(7, Image.BICUBIC); im.paste(tl_, (int(cx - tl_.width / 2), int(.095 * N)), tl_)
        flame(.73 * N, .945 * N, .235 * N, .085 * N, 40); flame(.73 * N, .945 * N, .385 * N, .085 * N, 40)
        for (x, y) in ((.15, .83), (.21, .8), (.55, .82), (.62, .8), (.13, .68)):  # รอยขาดที่เข่า
            dr.ellipse(((x - .028) * N, (y - .014) * N, (x + .028) * N, (y + .014) * N), fill=(120, 88, 70, 255))
            for k in range(5): dr.line(((x - .03) * N, (y - .012 + k * .006) * N, (x + .03) * N, (y - .01 + k * .006 + fr.uniform(-.002, .002)) * N), fill=(214, 222, 230, 255), width=2)
    uni = np.asarray(im, float)
uni = np.clip(uni, 0, 255); d = rgb.mean(2)
yy, xx = np.mgrid[0:256, 0:256] / 256; pk_ = plaid(xx, yy, .5, [(128, 30, 48), (0, .3, (40, 42, 92)), (.36, .1, (226, 214, 214)), (.66, .2, (190, 60, 70))]); EXTRA_IMG['paka'] = jpg(Image.fromarray(np.clip(pk_ * (1 + rs.rand(256, 256) * .12 - .06)[:, :, None], 0, 255).astype('uint8')))
st_ = np.where(((xx * 8).astype(int) + (yy * 8).astype(int)) % 2, .5 + .5 * np.sin(xx * 8 * 6.28 - .8), .5 + .5 * np.sin(yy * 8 * 6.28 - .8)); EXTRA_IMG['straw'] = jpg(Image.fromarray(np.clip(np.array([206, 166, 104]) * (.62 + .45 * st_ + rs.rand(256, 256) * .08)[:, :, None], 0, 255).astype('uint8')))
atl = np.zeros((AS, AS, 3)); yy, xx = np.mgrid[0:AS, 0:AS]; atl[:] = CL * ((1 + (((xx + yy) % 4 < 2) - .5) * .07) * (1 + rs.rand(AS, AS) * .06 - .03) * .93)[:, :, None]; A = Image.fromarray(atl.astype('uint8')); D = ImageDraw.Draw(A)
def stitch(box, ins=9, c=(74, 58, 47)):
    x0, y0, x1, y1 = box; D.rectangle((x0, y0, x1, y1), outline=(62, 48, 39), width=4)
    for a in range(int(x0 + ins), int(x1 - ins), 9): D.line((a, y0 + ins, a + 5, y0 + ins), fill=c, width=2); D.line((a, y1 - ins, a + 5, y1 - ins), fill=c, width=2)
    for a in range(int(y0 + ins), int(y1 - ins), 9): D.line((x0 + ins, a, x0 + ins, a + 5), fill=c, width=2); D.line((x1 - ins, a, x1 - ins, a + 5), fill=c, width=2)
for n in ('pocket', 'flap', 'cargo', 'strap', 'cuff'): stitch([x * AS - (1 if i > 1 else 0) for i, x in enumerate(ATL[n])])
x0, y0, x1, y1 = (x * AS for x in ATL['pocket']); D.line(((x0 + x1) / 2 - 26, y0, (x0 + x1) / 2 - 26, y1), fill=(84, 67, 55), width=3); D.line(((x0 + x1) / 2 + 26, y0, (x0 + x1) / 2 + 26, y1), fill=(84, 67, 55), width=3)
x0, y0, x1, y1 = (int(x * AS) for x in ATL['rib']); RC = ['#e8b93a', '#2b4f9e', '#c8c8cc', '#d8722a', '#7d3b6e', '#b7202e', '#3c6f9a', '#e9e2cf']
for r_ in range(2):
    for i in range(4):
        X0 = x0 + i * (x1 - x0) / 4; Y0 = y0 + r_ * (y1 - y0) / 2; w_ = (x1 - x0) / 4
        for j in range(7): D.rectangle((X0 + j * w_ / 7, Y0 + 3, X0 + (j + 1) * w_ / 7, Y0 + (y1 - y0) / 2 - 3), fill=tuple(int(c * .62) for c in bytes.fromhex(RC[(i * 3 + r_ * 2 + min(j, 6 - j)) % 8][1:])))
        D.line((X0, Y0, X0, Y0 + 70), fill=(30, 30, 30), width=3)
sk = openr('skins/textures/' + dict(headman='middleage_lightskinned_male_diffuse2', v2='old_lightskinned_male_diffuse', praew='young_lightskinned_female_diffuse3', f1='middleage_lightskinned_female_diffuse', w3='young_lightskinned_female_diffuse3').get(CH, 'young_lightskinned_male_diffuse3') + '.png', 1024 if LITE else 2048); sk = np.asarray(sk, float) * np.array(CFG['tone']); skin = Image.fromarray(np.clip(sk, 0, 255).astype('uint8'))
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
    m = lambda w, c: np.stack([1 - w * (1 - x) for x in c], 2); mul = m(np.clip(beard * (.5 + .5 * r_), 0, 1) * .55 * CFG['beard'], (.62, .63, .68)) * m(np.clip(blush, 0, 1) * .4, (1.02, .74, .7)) * m(sh, (.72, .6, .55)) * m(lip * (.5 if MALE else .75), (.86, .62, .62) if MALE else (.95, .55, .58)); mul = mul * m(scalp * (.75 + .25 * r_) * (1 if HAIR.startswith('short') else .55), (.1, .1, .12)); mul[~ok] = 1
    mi = Image.fromarray(np.clip(mul * 200, 0, 255).astype('uint8')).resize((gx.shape[1] * 2, gx.shape[0] * 2), Image.BICUBIC); oy, ox = gy[0, 0], gx[0, 0]; reg = a[oy:oy + mi.height, ox:ox + mi.width]; reg *= np.asarray(mi, float)[:reg.shape[0], :reg.shape[1]] / 200; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
def hands(im):  # เกลี่ยสีมือให้เท่าปลายแขน ไม่ให้เห็นรอยต่อที่ข้อมือ
    N = im.width; k = np.maximum(fore(V), 0)[bf].mean(1); uvq = base['texco'][bu]; mk = {}
    for n_, m_ in (('h', isb & (k > .97)), ('a', isb & (k > .6) & (k < .93))):
        g_ = Image.new('L', (N, N)); dr = ImageDraw.Draw(g_)
        for q_ in uvq[m_]: dr.polygon([(x * N, (1 - y) * N) for x, y in q_], fill=255)
        mk[n_] = g_
    a = np.asarray(im, float); h, f_ = np.asarray(mk['h']) > 128, np.asarray(mk['a']) > 128; r = np.median(a[f_], 0) / np.median(a[h], 0); w = np.asarray(mk['h'].filter(ImageFilter.MaxFilter(5)), float)[:, :, None] / 255; l = a.mean(2, keepdims=True); flat = np.median(a[h], 0) * (l / np.median(l[h])); b = (a * .45 + flat * .55) * (1 + (r - 1)); return Image.fromarray(np.clip(a * (1 - w) + b * w, 0, 255).astype('uint8'))
skin = hands(paint(skin))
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
        for _ in range(210):
            x0 = q.normal(0, .24); x0 = max(-.44, min(.44, x0)); tip = x0 * q.uniform(.05, .6) + q.uniform(-.1, .1); end = q.uniform(.55, 1.0) * (1 - abs(x0) * .5); g_ = int(q.choice([14, 22, 32, 46, 64], p=[.25, .3, .25, .14, .06])); pt = [((c_ + .5 + x0 + (tip - x0) * (t ** 1.6)) * n / 8, t * end * n) for t in np.linspace(0, 1, 14)]; dr.line(pt, fill=(g_, g_, g_ + 3, 255), width=int(q.choice([1, 2, 2, 3])))
    if CFG.get('dye'): a = np.asarray(im, float).copy(); l = np.clip(a[:, :, :3].mean(2, keepdims=True) / 60, 0, 1); a[:, :, :3] = np.array(CFG['dye'][0]) * (1 - l) + np.array(CFG['dye'][1]) * l; im = Image.fromarray(a.astype('uint8'))
    return im
hm = P(f'hair/{HAIR}/{HAIR}_diffuse.png')
IMG = {'uni': jpg(Image.fromarray(uni.astype('uint8'))), 'uniN': jpg(openr(f'clothes/{SUIT}/{SUIT}_normal.png', 1024 if not COP else 2048), 88), 'atl': jpg(A, 92), 'skin': jpg(skin, 90), 'eye': png(eye_im()), 'brow': png(brow_im()), 'lock': png(lock_im()), 'lash': png(lash_im()), 'hair': png(dye(Image.open(hm).resize((1024, 1024), Image.LANCZOS), *(CFG['dye'] if CFG.get('dye') else ((7, 7, 9), (52, 51, 55))))), }
if os.path.exists(P(f'hair/{HAIR}/{HAIR}_normal.png')): IMG['hairN'] = jpg(openr(f'hair/{HAIR}/{HAIR}_normal.png', 1024))
IMG.update(EXTRA_IMG)
if CFG['shoes']: IMG['boot'] = jpg(Image.fromarray(np.clip(np.asarray(openr(f"clothes/{CFG['shoes']}/{CFG['shoes']}_diffuse.png", 512), float) * (1.3 if BOOT else 1) + (9 if BOOT else 0), 0, 255).astype('uint8')))
IMG['tongue'] = jpg(Image.fromarray((np.asarray(openr('tongue/tongue01/tongue01_diffuse.png', 256), float) * [.5, .3, .3]).astype('uint8')))
IMG['teeth'] = jpg(Image.fromarray((np.asarray(openr('teeth/materials/teeth.png', 512).convert('RGB'), float) * [.9, .86, .78]).astype('uint8')))
MAT = {'helm': ((.62, .02, .03), None, None, .22, .1), 'uniform': ('uni', 'uniN', None, .86, 0), 'cloth': ('atl', None, None, .86, 0), 'decal': ('atl', None, None, .45, 0), 'skin': ('skin', None, None, .5, 0), 'eye': ('eye', None, 'MASK', .08, 0), 'brow': ('brow', None, 'BLEND', 1, 0), 'lash': ('lash', None, 'BLEND', .8, 0), 'hair': ('hair', 'hairN' if 'hairN' in IMG else None, 'MASK', .62, 0), 'lock': ('lock', None, 'MASK', .42, 0), 'teeth': ('teeth', None, None, .3, 0), 'boot': ('boot', None, None, .34 if COP else .7, 0), 'mouth': ((.05, .006, .006), None, None, .6, 0), 'tongue': ('tongue', None, None, .45, 0), 'tag': ((1, 1, 1), None, None, .45, 0), 'chev': ((1, 1, 1), None, 'MASK', .6, 0), 'crown': ((.78, .79, .82), None, None, .26, 1), 'st1': ((.78, .79, .82), None, None, .26, 1), 'st2': ((.78, .79, .82), None, None, .26, 1), 'st3': ((.78, .79, .82), None, None, .26, 1), 'paka': ('paka', None, None, .9, 0), 'straw': ('straw', None, None, .85, 0), 'glosscap': ((.01, .01, .012), None, None, .2, 0), 'glossblue': ((.02, .05, .25), None, None, .3, 0), 'sole': ((.05, .03, .02), None, None, .8, 0),
       'leather': ((.012, .012, .014), None, None, .42, 0), 'gun': ((.016, .017, .02), None, None, .5, .3), 'metal': ((.78, .79, .82), None, None, .26, 1), 'cord': ((.36, .012, .022), None, None, .6, 0), 'button': ((.02, .018, .017), None, None, .5, 0), 'glass': ((.005, .008, .012), None, None, .05, .2)}

used = {c for m in G for c in MAT[m][:2] if isinstance(c, str)}; IMG = {k: v for k, v in IMG.items() if k in used}
# ------------------------------------------------------------ เขียน GLB
allv = np.concatenate([p.v for l in G.values() for p in l]); y0 = allv[:, 1].min(); hh = V[:13380, 1].max() - y0; print('สูงดิบ', round(hh * S10, 3)); S10 = CFG['h'] / hh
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
def q8(w):  # น้ำหนัก 8 บิต ผลรวม 255 พอดี
    a = np.floor(w * 255).astype(int); a[:, 0] += 255 - a.sum(1); return a.astype('u1')
meshes = []; tot = 0
for mname, parts in G.items():
    v = np.concatenate([p.v for p in parts]).astype('f4'); n = np.concatenate([p.n for p in parts]).astype('f4'); uv = np.concatenate([p.uv for p in parts]).astype('f4'); w = np.concatenate([p.w for p in parts]); o = 0; f = []
    for p in parts: f.append(p.f + o); o += len(p.v)
    f = np.concatenate(f).astype('u4'); ix = np.argsort(-w, 1)[:, :4]; ww = np.take_along_axis(w, ix, 1); ww /= ww.sum(1, keepdims=True); ix = np.where(ww > 0, ix, 0); tot += len(f)
    prim = {'attributes': {'POSITION': accessor(v, 5126, 'VEC3', 34962, True), 'NORMAL': accessor(n, 5126, 'VEC3', 34962), 'TEXCOORD_0': accessor(uv, 5126, 'VEC2', 34962), 'JOINTS_0': accessor(ix.astype('u1'), 5121, 'VEC4', 34962), 'WEIGHTS_0': accessor(q8(ww), 5121, 'VEC4', 34962, False, True)}, 'indices': accessor(f.ravel().astype('u2') if len(v) < 65535 else f.ravel(), 5123 if len(v) < 65535 else 5125, 'SCALAR', 34963), 'material': len(materials)}
    me = {'name': mname, 'primitives': [prim]}
    if parts[0].m and not LITE: prim['targets'] = [{'POSITION': accessor((parts[0].m[k] * S10).astype('f4'), 5126, 'VEC3', 34962, True)} for k in MORPH]; me['weights'] = [0] * len(MORPH); me['extras'] = {'targetNames': list(MORPH)}
    meshes.append(me); c, nm, am, ro, mt = MAT[mname]; pb = {'roughnessFactor': ro, 'metallicFactor': mt}
    if isinstance(c, str): pb['baseColorTexture'] = {'index': tix[c]}
    elif c: pb['baseColorFactor'] = [*c, 1]
    M_ = {'name': mname, 'pbrMetallicRoughness': pb, 'doubleSided': mname in ('paka', 'straw', 'mouth', 'hair', 'lock', 'brow', 'lash', 'teeth', 'uniform', 'cloth', 'boot')}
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
