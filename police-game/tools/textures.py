"""ทำพื้นผิวเกมจากภาพถ่ายจริง CC0 (Poly Haven / ambientCG)
ใช้: python3 tools/textures.py <aframe-enviropacks/package/asset> <โฟลเดอร์ webp จาก fitout-assets> public/tex"""
import sys, os, glob, numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import map_coordinates, uniform_filter
Image.MAX_IMAGE_PIXELS = None
E, F, O = sys.argv[1:4]; os.makedirs(O, exist_ok=True)
op = lambda p, s: np.asarray(Image.open(p).convert('RGB').resize((s, s), Image.LANCZOS), float)
ev = lambda n, k: glob.glob(f'{E}/{n}*/*{k}*.jpg')[0]
lum = lambda a: a @ [.3, .59, .11]
def tone(a, mean, sat=1., con=1.):  # ตั้งสีเฉลี่ย ความอิ่ม และคอนทราสต์ใหม่ โดยคงรายละเอียดภาพถ่าย
    l = lum(a)[:, :, None]; a = l + (a - l) * sat; m = a.reshape(-1, 3).mean(0); return np.clip(np.array(mean) * (1 + (a / m - 1) * con), 0, 255)
def save(n, a, q=82): Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(f'{O}/{n}.jpg', quality=q, optimize=True, progressive=True)
def normal(h, k): gx = np.roll(h, 1, 1) - np.roll(h, -1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); q = 1 / np.sqrt((gx * k) ** 2 + (gy * k) ** 2 + 1); return np.stack([gx * k * q, gy * k * q, q], 2) * 127.5 + 127.5
def mixn(a, b): a = a / 127.5 - 1; b = b / 127.5 - 1; c = np.stack([a[..., 0] + b[..., 0], a[..., 1] + b[..., 1], a[..., 2] * b[..., 2]], 2); return (c / np.linalg.norm(c, axis=2, keepdims=True)) * 127.5 + 127.5
def smooth(s, f, seed):  # noise ต่อขอบได้
    r = np.random.RandomState(seed); t = np.zeros((s, s)); amp = 1
    for o in range(4): p = f << o; g = r.rand(p, p); y, x = np.mgrid[:s, :s] * p / s; t += amp * map_coordinates(g, [y, x], order=1, mode='grid-wrap'); amp *= .5
    return (t - t.min()) / (t.max() - t.min())
# พื้น
fg, rk, gr, ss = op(ev('forrest_ground_03', 'diff'), 1024), op(ev('rock_05', 'diff'), 1024), op(ev('aerial_grass_rock', 'diff'), 1024), op(ev('sandstone_cracks', 'diff'), 1024)
nf = lambda n: op(ev(n, 'nor'), 512)
save('dirt', tone(fg * .6 + tone(rk, (170, 120, 90), .7, .8) * .4, (166, 108, 74), 1.1, 1.05)); save('dirt_n', mixn(nf('forrest_ground_03'), nf('rock_05')))
g = gr.copy(); gl = lum(g) / 255; ex = np.clip((g[:, :, 0] - g[:, :, 2]) / 90, 0, 1)[:, :, None]; gv = np.stack([gl * 168, gl * 205, gl * 78], 2) * ex + tone(gr, (132, 106, 74), .8, .9) * (1 - ex); fd = lum(fg); gv *= (.55 + .45 * fd / fd.mean())[:, :, None] * 1.05
save('grass', tone(gv, (92, 108, 48), 1, 1.15)); save('grass_n', mixn(nf('aerial_grass_rock'), nf('forrest_ground_03')))
save('asphalt', tone(rk, (74, 74, 77), .06, .55) + (np.random.RandomState(1).rand(1024, 1024, 1) - .5) * 26); save('asphalt_n', nf('rock_05') * .6 + np.array([127.5, 127.5, 255]) * .4)
save('sand', tone(ss, (218, 192, 150), .7, .35)); save('sand_n', nf('sandstone_cracks') * .5 + np.array([127.5, 127.5, 255]) * .5)
save('mud', tone(rk, (74, 62, 42), .7, .9))
# ไม้ เปลือกไม้ ปูน อิฐ
save('wood', tone(op(ev('brown_planks_04', 'diff'), 1024), (196, 188, 180), .8, 1.35)); save('wood_n', nf('brown_planks_04'))
save('bark', tone(op(ev('bark_brown_02', 'diff'), 512), (176, 160, 140), .55, 1.1)); save('bark_n', nf('bark_brown_02'))
w = lambda n, i, s=512: op(f'{F}/{n}_{i}.webp', s)
st = smooth(512, 3, 4); drip = np.clip(smooth(512, 9, 5) * 1.5 - .7, 0, 1); pl = tone(w('wall.plaster-clay', 0), (228, 224, 216), .15, 1.3)
save('plaster', pl * (1 - .16 * np.clip(st - .5, 0, 1) - .12 * drip)[:, :, None]); save('plaster_n', w('wall.plaster-clay', 1) if os.path.exists(f'{F}/wall.plaster-clay_1.webp') else normal(st, 2))
cc = tone(lum(w('floor.concrete', 0))[:, :, None].repeat(3, 2), (176, 172, 164), 1, 1.1) * (.86 + .28 * st)[:, :, None]; save('concrete', cc); save('concrete_n', w('floor.concrete', 1))
save('brick', tone(w('wall.brick-red', 0), (158, 98, 76), .9, 1)); save('brick_n', w('wall.brick-red', 1))
# ทางเท้า: แผ่นปูนตัวหนอนจากภาพคอนกรีตจริง
s = 512; y, x = np.mgrid[:s, :s]; row = y // 64; xx = (x + (row % 2) * 32) % s; j = (xx % 64 < 3) | (y % 64 < 3); tone_ = .84 + .3 * np.random.RandomState(8).rand(8, 8)[row, xx // 64]; save('pave', cc * np.where(j, .5, tone_)[:, :, None]); save('pave_n', mixn(normal(np.asarray(Image.fromarray((~j * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)), float) / 255, 2.2), w('floor.concrete', 1)))
# สังกะสีลูกฟูกขึ้นสนิม / กระเบื้อง / ประตูม้วน
wv = np.sin(x / s * np.pi * 2 * 16) * .5 + .5; ru = np.clip(smooth(s, 4, 9) * 2.6 - 1.15 + (lum(op(ev('rock_05', 'diff'), 512)) / 255 - .5), 0, 1)[:, :, None]; mt = tone(op(ev('Metal009', 'Color'), 512), (186, 188, 190), .1, .8); lap = np.where(y % 256 < 4, .55, 1)[:, :, None]
save('zinc', (mt * (1 - ru) + tone(op(ev('rock_05', 'diff'), 512), (138, 80, 52), 1.2, 1.1) * ru) * (.66 + .4 * wv)[:, :, None] * lap); save('zinc_n', normal(wv, 2.6))
q = 32; rw = y // q; fx = ((x + (rw % 2) * 16) % q) / q - .5; fy = (y % q) / q; hh = 1 - fx * fx * 2.4 - fy * .5; save('tile', tone(cc, (226, 220, 210), 1, 1.2) * (.45 + .6 * hh)[:, :, None]); save('tile_n', normal(hh, 3))
h = np.sin((y % 24) / 24 * np.pi); save('shutter', mt * (.62 + .36 * h)[:, :, None] * (1 - .3 * np.clip(st * 1.6 - .8, 0, 1))[:, :, None]); save('shutter_n', normal(h, 2.2))
# ใบไม้จริงซ้อนเป็นพุ่ม
lf = [Image.open(f'{F}/{n}.webp').convert('RGBA') for n in ('plant.floor-02_4', 'plant.floor-tall_4') if os.path.exists(f'{F}/{n}.webp')]
def key(im):  # เจาะพื้นดำ
    a = np.asarray(im.convert('RGB'), float); m = np.clip((a.max(2) - 26) / 22, 0, 1) * 255; return Image.fromarray(np.dstack([a, m]).astype('uint8'), 'RGBA')
L0 = key(lf[0]); W = L0.size[0]; cells = [(.02, .02, .5, .5), (.5, .02, .98, .48), (.02, .5, .36, .98), (.36, .5, .68, .98)]; leaves = [L0.crop(tuple(int(v * W) for v in c)) for c in cells]
R = np.random.RandomState(7); C = Image.new('RGBA', (512, 512))
for i in range(430):
    a, d = R.rand() * 6.28, np.sqrt(R.rand()) * 205; l = leaves[R.randint(4)]; z = R.randint(34, 62); im = l.resize((int(z * .72), z), Image.LANCZOS).rotate(R.rand() * 360, expand=True, resample=Image.BICUBIC); k = (.42 + .75 * i / 430) * R.uniform(.8, 1.15); p = np.asarray(im, float).copy(); p[:, :, :3] = np.clip(p[:, :, :3] * k * [.92, 1, .6], 0, 255); im = Image.fromarray(p.astype('uint8'), 'RGBA'); C.alpha_composite(im, (int(np.clip(256 + np.cos(a) * d - im.size[0] / 2, 0, 511 - im.size[0])), int(np.clip(256 + np.sin(a) * d - im.size[1] / 2, 0, 511 - im.size[1]))))
def bleed(im):  # ขยายสีขอบออกไปใต้ส่วนโปร่งใส กันขอบดำ
    a = np.asarray(im, float); rgb, al = a[:, :, :3] * (a[:, :, 3:] / 255), a[:, :, 3] / 255; n = im.size[0]; acc, w_ = np.zeros_like(rgb), np.zeros_like(al)[:, :, None]
    for r in (2, 8, 30): b = uniform_filter(rgb, (2 * r + 1, 2 * r + 1, 1)); m = uniform_filter(al, 2 * r + 1)[:, :, None]; acc += b / (m + 1e-3) * (w_ < .01) * (m > .01); w_ = np.maximum(w_, (m > .01) * 1.)
    return Image.fromarray(np.dstack([np.where(al[:, :, None] > .6, a[:, :, :3], acc), a[:, :, 3]]).clip(0, 255).astype('uint8'), 'RGBA')
bleed(C).save(f'{O}/leaf.webp', quality=82)
# กอหญ้า
G = Image.new('RGBA', (1024, 512)); d = ImageDraw.Draw(G)
for i in range(150):
    bx = R.uniform(140, 884); h_ = R.uniform(150, 470) * (1 - abs(bx - 512) / 900); lean = R.normal(0, 75) + (bx - 512) * .22; v = R.uniform(.55, 1.2); dry = R.rand() < .28; c = np.array([168, 150, 84] if dry else [104, 134, 52]) * v; wd = R.uniform(5, 10); N = 14
    for k in range(N):
        t, u = k / N, (k + 1) / N; sh = .5 + .6 * t; X = lambda t: bx + lean * t ** 1.8; Y = lambda t: 512 - h_ * (t - .12 * t * t); a, b = wd * (1 - t ** 1.4), wd * (1 - u ** 1.4); d.polygon([(X(t) - a, Y(t)), (X(t) + a, Y(t)), (X(u) + b, Y(u)), (X(u) - b, Y(u))], fill=tuple(int(min(255, q * sh)) for q in c) + (255,))
bleed(G.resize((512, 256), Image.LANCZOS)).save(f'{O}/tuft.webp', quality=84)
# ท้องฟ้าพลบค่ำจากภาพถ่ายจริง: ตัดตึกริมขอบฟ้าออก
sk = np.asarray(Image.open(f'{E}/backstops/the_sky_is_on_fire.jpg').convert('RGB').crop((0, 0, 8192, 4096)).resize((3200, 1600), Image.LANCZOS).crop((0, 0, 3200, 780)), float); H, W = 780, 3200
la, lb = int(W * .222), int(W * .242); f_ = np.linspace(0, 1, lb - la)[None, :, None]; y0 = 480; sk[y0:, la:lb] = sk[y0:, la - 1:la] * (1 - f_) + sk[y0:, lb:lb + 1] * f_
xs = np.arange(W); c0, c1 = 1660, 2700; t = np.abs(((xs - c0) / (c1 - c0) + 1) % 2 - 1); mx = (c0 + (c1 - c0) * (1 - t)).astype(int); inside = (xs >= c0) & (xs <= c1); mx[inside] = xs[inside]
ed = np.clip(np.minimum(np.abs(xs - c0), np.abs(xs - c1)) / 120, 0, 1); cw = np.where(inside, 0, ed); rw_ = np.clip((np.arange(H) - 470) / 130, 0, 1); al = (cw[None, :] * rw_[:, None])[:, :, None]; low = sk[:, mx] * np.array([.8, .76, .86]); sk = sk * (1 - al) + low * al
# สีเหลืองไหม้ → ส้มพีช, ส่วนที่สะท้อนซ้ำให้จางลง, ขอบซ้ายขวาต่อกันสนิท
sk = sk.clip(0, 255); g_ = sk @ np.array([.3, .59, .11]); yel = np.clip((np.minimum(sk[:, :, 0], sk[:, :, 1]) - sk[:, :, 2] - 30) / 90, 0, 1)[:, :, None]; sk = sk * (1 - yel) + (g_[:, :, None] * np.array([1.12, .84, .58]) + np.array([12, 6, 4])) * yel
g_ = (sk @ np.array([.3, .59, .11]))[:, :, None]; sk = sk * (1 - al * .6) + (g_ * np.array([.9, .74, .86])) * al * .6
n_ = 260; w_ = (.5 * (1 - np.arange(n_) / n_) ** 1.5)[None, :, None]; L_ = sk[:, :n_].copy(); R_ = sk[:, ::-1][:, :n_].copy(); sk[:, :n_] = L_ * (1 - w_) + R_ * w_; sk[:, W - n_:] = (R_ * (1 - w_) + L_ * w_)[:, ::-1]
Image.fromarray(sk.clip(0, 255).astype('uint8')).resize((2048, 512), Image.LANCZOS).save(f'{O}/sky_dusk.jpg', quality=86)
