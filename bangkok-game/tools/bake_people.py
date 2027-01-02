#!/usr/bin/env python3
"""อบตัวละครจากข้อมูล MakeHuman (CC0, ไฟล์ .pack ในแพ็กเกจ npm ara3d-data) เป็น people/*.json + texture
ใช้: bake_people.py <assets dir> <out dir> [ชื่อ ...]"""
import sys, json, gzip, struct, base64, os
import numpy as np
from PIL import Image
A = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)

def pack(f):
    b = gzip.decompress(open(f'{A}/{f}', 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); o = 8 + n; o += -o % 4
    if (8 + n) % 4 and len(b) - o < max(a['offset'] for a in h['arrays']): o = 8 + n
    T = dict(Float32Array='<f4', Uint32Array='<u4', Uint16Array='<u2', Int16Array='<i2', Uint8Array='u1')
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], o + a['offset']) for a in h['arrays']}
BM, B = pack('base.pack'); TM, T = pack('targets.pack'); BASE = B['positions'].reshape(-1, 3).astype(float)
CAT = json.load(open(f'{A}/catalog.json'))

def target(name):
    o, n, s = TM['targets'][name]; d = np.zeros_like(BASE); ix = np.cumsum(T['idx'][o:o + n].astype(np.int64))  # ดัชนีเก็บแบบผลต่าง
    if not n: return d
    assert ix.max() < len(BASE), name
    for k, a in enumerate('xyz'):
        v = (T[a + 'lo'][o:o + n].astype(np.uint16) | (T[a + 'hi'][o:o + n].astype(np.uint16) << 8)); d[ix, k] = np.cumsum(v, dtype=np.uint16).astype(np.int16) * s
    return d

# คู่ซ้าย-ขวาของแต่ละจุด ใช้ทำให้ปากขยับสมมาตร
_k = {}; _r = lambda p: tuple(np.round(p, 2))
from collections import defaultdict
_g = defaultdict(list)
for i, p in enumerate(BASE): _g[tuple(np.floor(p / .05).astype(int))].append(i)
def _near(p):
    c = np.floor(p / .05).astype(int); b, bd = -1, .08
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                for i in _g.get((c[0] + dx, c[1] + dy, c[2] + dz), ()):
                    d = np.linalg.norm(BASE[i] - p)
                    if d < bd: b, bd = i, d
    return b
MIR = np.array([_near(p * [-1, 1, 1]) for p in BASE]); MIR[MIR < 0] = np.arange(len(BASE))[MIR < 0]
def sym(d): return (d + d[MIR] * [-1, 1, 1]) / 2

# ลดกระดูก: หน้า -> head, นิ้วเท้า -> toe, metacarpal -> wrist
BN = [b['name'] for b in BM['bones']]; PAR = {b['name']: b['parent'] for b in BM['bones']}
def keep(n):
    s = n.split('.')[0]
    return s in ('root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'neck03', 'head', 'jaw', 'eye', 'clavicle', 'upperarm01', 'upperarm02', 'lowerarm01', 'lowerarm02', 'wrist', 'upperleg01', 'upperleg02', 'lowerleg01', 'lowerleg02', 'foot', 'toe1-1') or s.startswith('finger')
def up(n):
    if n.startswith('toe'): return 'toe1-1' + n[-2:]
    while not keep(n): n = PAR[n]
    return n
KEEP = []; 
def add(n):
    if n in KEEP: return
    p = PAR[n] and up(PAR[n])
    if p: add(p)
    KEEP.append(n)
for n in BN:
    if keep(n): add(n)
MAP = np.array([KEEP.index(up(n)) for n in BN])
W = np.zeros((len(BASE), len(KEEP)))
for v in range(len(BASE)):
    for k in range(B['wOff'][v], B['wOff'][v + 1]): W[v, MAP[B['wBone'][k]]] += B['wVal'][k]
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)

UNITS = dict(blinkL='eye-left-closure', blinkR='eye-right-closure', wideL='eye-left-opened-up', wideR='eye-right-opened-up', squintL='eye-left-slit', squintR='eye-right-slit', browUpL='eyebrows-left-up', browUpR='eyebrows-right-up', browIn='eyebrows-left-inner-up+eyebrows-right-inner-up', browDown='eyebrows-left-down+eyebrows-right-down', open='mouth-open', smile='mouth-corner-puller', part='mouth-parling', up='mouth-upward-retraction', purse='mouth-pursing', wideM='mouth-retraction', nose='nose-left-elevation+nose-right-elevation')

def fit(P, meta, arr):
    r = arr['refs'].reshape(-1, 3); w = arr['weights'].reshape(-1, 3); o = arr['offsets'].reshape(-1, 3); s = np.ones(3)
    for k, c in enumerate(meta['scale']):
        if c: s[k] = abs(P[c[0], k] - P[c[1], k]) / c[2]
    return (P[r] * w[..., None]).sum(1) + o * s

def b64(a): return base64.b64encode(a.tobytes()).decode()
def normals(P, F):
    n = np.zeros_like(P); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; f = np.cross(b - a, c - a)
    for k in range(3): np.add.at(n, F[:, k], f)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)

def tris(arr, sizes):
    fv, fu, o, q, u = arr['faceVerts'], arr['faceUVs'], 0, [], []
    st = len(fv) // len(sizes) if len(fv) % len(sizes) == 0 else 0
    for s in map(int, sizes):
        v, t = fv[o:o + s], fu[o:o + s]; o += st or s
        for k in range(1, s - 1): q.append((v[0], v[k], v[k + 1])); u.append((t[0], t[k], t[k + 1]))
    return np.array(q), np.array(u)

def part(name, P, tri, tuv, uvs, w, morph, sway=None):
    """แยกจุดตาม uv, คำนวณ normal จากจุดเดิม (ไม่เห็นรอยต่อ), quantise"""
    N = normals(P, tri); key = np.stack([tri.ravel(), tuv.ravel()], 1); uq, inv = np.unique(key, axis=0, return_inverse=True); vi, ui = uq[:, 0], uq[:, 1]
    top = np.argsort(-w[vi], 1)[:, :4]; tw = np.take_along_axis(w[vi], top, 1); tw /= np.maximum(tw.sum(1, keepdims=True), 1e-9); q = np.round(tw * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    d = dict(name=name, n=len(vi), pos=b64(P[vi].astype('<f4')), nor=b64(np.round(N[vi] * 127).astype('i1')), uv=b64(uvs.reshape(-1, 2)[ui].astype('<f4')), idx=b64(inv.reshape(-1).astype('<u4' if len(vi) > 65535 else '<u2')), ji=b64(top.astype('u1')), jw=b64(q.astype('u1')), morph={})
    if sway is not None: d['sway'] = b64(np.round(np.clip(sway[vi], 0, 1) * 255).astype('u1'))
    for k, m in morph.items():
        mv = m[vi]; ix = np.nonzero(np.abs(mv).max(1) > 2e-5)[0]
        if len(ix): d['morph'][k] = [b64(ix.astype('<u2')), b64(np.round(mv[ix] * 5e4).clip(-32767, 32767).astype('<i2'))]
    return d

def item(kind, i): return next(x for x in CAT[kind] if x['id'] == i)
def tex(src, name, size, tint=None, q=88, paint=None):
    im = Image.open(f'{A}/textures/{src}'); im = paint(im) if paint else im; al = im.mode in ('RGBA', 'LA', 'P') and im.convert('RGBA').getchannel('A').getextrema()[0] < 250
    im = im.convert('RGBA' if al else 'RGB')
    if al: # กันขอบขาวรอบเส้นผม: ระบายสีเฉลี่ยลงพื้นที่โปร่งใส
        a = np.asarray(im).astype(float).copy(); m = a[..., 3] > 128; a[~m, :3] = a[m, :3].mean(0); im = Image.fromarray(a.astype('u1'))
    if max(im.size) > size: im = im.resize((size * im.width // max(im.size), size * im.height // max(im.size)), Image.LANCZOS)
    if tint:
        a = np.asarray(im).astype(float).copy(); a[..., :3] = np.clip(a[..., :3] * np.array(tint), 0, 255); im = Image.fromarray(a.astype('u1'))
    f = name + ('.webp' if al else '.jpg'); im.save(f'{OUT}/{f}', quality=q); return f

def bake(name, c):
    g = c['g']; P = BASE.copy(); S = {f'macrodetails/asian-{g}-young': 1 - c.get('child', 0), f'macrodetails/asian-{g}-child': c.get('child', 0), f"macrodetails/universal-{g}-young-{c.get('muscle', 'averagemuscle')}-{c.get('weight', 'averageweight')}": 1, **c.get('shape', {})}
    for k, v in S.items():
        if k not in TM['targets']: print('  ไม่มี target', k); continue
        if v: P += target(k) * v
    E = {}
    for k, u in UNITS.items(): E[k] = sum(target('expression/units/asian/' + x) for x in u.split('+'))
    for k in ('open', 'smile', 'part', 'up', 'purse', 'wideM', 'nose', 'browIn', 'browDown'): E[k] = sym(E[k])
    scale = c.get('h', 1.7) / (P[:13380, 1].max() - P[:13380, 1].min()); y0 = P[:13380, 1].min()
    fin = lambda q: (q - [0, y0, 0]) * scale
    J = {}
    for n in KEEP: J[n] = fin(P[BM['joints'][n + '____head']].mean(0))
    hd = J['head']; out = dict(name=name, amp=c.get('amp', .1), h=c.get('h', 1.7), bones=[[n, KEEP.index(up(PAR[n])) if PAR[n] else -1, *np.round(J[n], 5).tolist()] for n in KEEP], parts=[], ends={n: np.round(fin(P[BM['joints'][n + '____tail']].mean(0)), 5).tolist() for n in KEEP if n in ('head', 'finger3-3.L', 'finger3-3.R', 'toe1-1.L', 'foot.L')})
    hide = set(); px = []
    low = c.get('low')
    def proxy(kind, i, label, **kw):
        it = item(kind, i) if kind != 'eyeMesh' else dict(file=CAT['eyeMesh'] if not low else 'proxies/eyes_low-poly.pack', material={}); m, a = pack(it['file']); px.append((label, m, a, it['material'], kw)); 
        if kind in ('outfits', 'shoes'): hide.update(a['deleteVerts'].tolist())
    for k in ('outfit', 'shoes', 'hair', 'eyebrows', 'eyelashes'):
        if c.get(k): proxy({'outfit': 'outfits', 'eyebrows': 'eyebrows', 'eyelashes': 'eyelashes'}.get(k, k), c[k], k)
    proxy('eyeMesh', '', 'eyes')
    if not low: proxy('teeth', 'teeth_base', 'teeth')
    def emit(label, m, a, mat, morph=True):
        q = fit(P, m, a); r = a['refs'].reshape(-1, 3); w = a['weights'].reshape(-1, 3); ww = (W[r] * w[..., None]).sum(1).clip(0); ww /= np.maximum(ww.sum(1, keepdims=True), 1e-9); q = fin(q)
        if label in ('hair', 'eyebrows', 'eyelashes', 'eyes'): ww[:] = 0; ww[:, KEEP.index('head')] = 1
        if label == 'eyes':
            ww[:] = 0; L = q[:, 0] > 0; ww[L, KEEP.index('eye.L')] = 1; ww[~L, KEEP.index('eye.R')] = 1
        sway = None
        if label == 'hair':
            if c.get('hairLen'):  # ย่นผมยาวใต้คาง แล้วให้ปลายผมตามหลังมากกว่าตามหัว
                y0 = hd[1] - .01; q[:, 1] = np.where(q[:, 1] < y0, y0 + (q[:, 1] - y0) * c['hairLen'], q[:, 1])
                k = np.clip((hd[1] - .09 - q[:, 1]) / .14, 0, .65); ww[:, KEEP.index('head')] = 1 - k; ww[:, KEEP.index('spine01')] = k
            skull = fin(P[:13380]); skull = skull[skull[:, 1] > hd[1] + .02]; sway = np.zeros(len(q))
            for i in range(0, len(q), 500): sway[i:i + 500] = np.sqrt(((q[i:i + 500, None] - skull[None]) ** 2).sum(-1)).min(1)
            low_ = np.clip((hd[1] + .13 - q[:, 1]) / .3, 0, 1); sway = np.clip(sway / .07, 0, 1) * .55 + low_ * .9
        if label == 'outfit':
            hip = J['root'][1]; y = q[:, 1]; sway = np.clip(1 - np.abs(y - hip - .02) / .2, 0, 1) * .8 + .25; 
        mo = {}
        if morph and label in ('eyebrows', 'eyelashes', 'teeth'):
            for k, e in E.items():
                d = (e[r] * w[..., None]).sum(1) * scale
                if np.abs(d).max() > 1e-4: mo[k] = d
        t, u = tris(a, a['faceSizes'])
        if label == 'shoes' and c.get('shoeTop'): k = q[t][..., 1].max(1) < c['shoeTop']; t, u = t[k], u[k]
        out['parts'].append(part(label, q, t, u, a['uvs'], ww, mo, sway)); return out['parts'][-1]
    # ร่างกาย
    if low: m, a = pack(f'proxies/body_{low}.pack'); r0 = a['refs'].reshape(-1, 3); t, u = tris(a, a['faceSizes']); hid = np.array([all(x in hide for x in r) for r in r0.tolist()]); k = ~hid[t].all(1); q = fin(fit(P, m, a)); w = a['weights'].reshape(-1, 3); ww = (W[r0] * w[..., None]).sum(1).clip(0); ww /= ww.sum(1, keepdims=True); out['parts'].append(part('body', q, t[k], u[k], a['uvs'], ww, {}))
    else:
        t, u = tris(B, [4] * BM['faceCount']); h = np.zeros(len(P), bool); h[list(hide)] = True; k = ~h[t].all(1); out['parts'].append(part('body', fin(P), t[k], u[k], B['uvs'], W, {k: e * scale for k, e in E.items()}))
    sk = item('skins', c.get('skin', f'young_asian_{g}'))['material']; ts = 512 if low else 1024
    out['tex'] = dict(body=tex(sk['bare'] if c.get('bare') else sk['diffuse'], f'{name}_skin', 512 if low else 2048, c.get('skinTint'), paint=c.get('skinPaint')), eyes=tex(item('eyes', c.get('eyes', 'darkbrown'))['material']['diffuse'], 'eyes' if not low else 'eyes_s', 512 if not low else 128))
    for label, m, a, mat, kw in px:
        emit(label, m, a, mat)
        if label == 'eyes': continue
        key = {'hair': 'hairTex', 'outfit': 'outfitTex'}.get(label); src = mat.get(c.get(key, 'diffuse')) or mat['diffuse']
        out['tex'][label] = tex(src, f'{name}_{label}', ts if label in ('hair', 'outfit') else ts // 2, c.get(label + 'Tint'), paint=c.get(label + 'Paint'))
        if mat.get('normal') and not low and label in ('outfit', 'shoes'): out['tex'][label + '_n'] = tex(mat['normal'], f'{name}_{label}_n', 1024)
    json.dump(out, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':')); print(name, sum(p['n'] for p in out['parts']), 'จุด', os.path.getsize(f'{OUT}/{name}.json') // 1024, 'KB', {p['name']: sorted(p['morph']) for p in out['parts'] if p['name'] in ('teeth', 'eyelashes')})

from people_cfg import PEOPLE
for n, c in PEOPLE.items():
    if len(sys.argv) < 4 or n in sys.argv[3:]: bake(n, c)
