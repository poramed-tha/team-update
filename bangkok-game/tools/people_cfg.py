import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
def arr(im): return np.asarray(im.convert('RGB')).astype(float)
def dye(a, m, col, gain=1.0):  # ย้อมผ้าโดยเก็บลายทอ/เงาตะเข็บไว้
    l = a.mean(-1, keepdims=True); k = l / max(l[m].mean(), 1) ; out = np.clip(np.array(col) * k ** gain, 0, 255); m = np.asarray(Image.fromarray((m * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1.5)))[..., None] / 255; return a * (1 - m) + out * m
def jacket(col, shirt=None):
    def f(im):
        a = arr(im); mx, mn = a.max(-1), a.min(-1); g = (mx - mn < 26) & (mx > 22) & (a[..., 1] >= a[..., 2] - 4); a = dye(a, g, col, 1.25)
        if shirt is not None:
            yy, xx = np.mgrid[:a.shape[0], :a.shape[1]] / a.shape[0]; r = ~g & (yy < .64) & ((xx > .57) | (yy < .3) | (xx > .6) & (yy > .5)) & (mx > 8); l = a[r].mean(-1, keepdims=True) / 255; a[r] = np.array(shirt) * (.72 + .5 * (1 - l))
        return Image.fromarray(a.clip(0, 255).astype('u1'))
    return f
def tee(col, trim, text=None, tcol=(255, 255, 255), jeans=None):
    def f(im):
        a = arr(im); n = a.shape[0]; R, G, B = a[..., 0], a[..., 1], a[..., 2]; yy, xx = np.mgrid[:n, :n] / n; top = (yy < .43) | (xx > .74) & (yy < .87)
        logo = ((xx - .795) / .085) ** 2 + ((yy - .232) / .085) ** 2 < 1; fill = a[int(.35 * n):int(.38 * n), int(.62 * n):int(.66 * n)].mean((0, 1)); a[logo] = fill + np.random.default_rng(1).normal(0, 3, a[logo].shape[:1])[:, None]
        R, G, B = a[..., 0], a[..., 1], a[..., 2]; blue = top & (B > R + 30); org = top & (R > B + 70); a = dye(a, blue, col); a = dye(a, org, trim); im = Image.fromarray(a.clip(0, 255).astype('u1'))
        if text:
            s = Image.new('L', (700, 300), 0); d = ImageDraw.Draw(s); d.text((350, 150), text, 255, ImageFont.truetype('/usr/share/fonts/truetype/noto/NotoSansThai-Bold.ttf', 66), anchor='mm'); s = s.rotate(-90, expand=True); im.paste(tcol, (int(.79 * n) - 150, int(.232 * n) - 350), s)
        return im
    return f
def lips(k):  # เติมเลือดฝาดที่ริมฝีปาก/แก้ม
    def f(im):
        a = arr(im); n = a.shape[0]; yy, xx = np.mgrid[:n, :n] / n; red = np.clip((a[..., 0] - a[..., 1] - 52) / 40, 0, 1); m = np.exp(-(((xx - .908) / .02) ** 2 + ((yy - .512) / .032) ** 2) ** 2) * red * k; a = a * (1 - m[..., None] * np.array([.1, .48, .4]))
        return Image.fromarray(a.clip(0, 255).astype('u1'))
    return f
def shirt(col):
    def f(im): a = arr(im); n = a.shape[0]; yy = np.mgrid[:n, :n][0] / n; b = a.mean(-1) > 12; m = b & (yy < .5); return Image.fromarray(dye(a, m, col, .8).clip(0, 255).astype('u1'))
    return f
def both(**k): return {f'{g}/{s}-{n}': v for n, v in k.items() for s in 'rl' for g in ['eyes']}
def eyes(**k): return {f'eyes/{s}-eye-{n.replace("_", "-")}': v for n, v in k.items() for s in 'rl'}
BOY = {**eyes(scale_incr=.45, height2_incr=.2), 'head/head-oval': .35, 'chin/chin-width-decr': .25, 'nose/nose-scale-vert-decr': .2, 'nose/nose-width1-decr': .2, 'mouth/mouth-angles-up': .35, 'mouth/mouth-upperlip-volume-incr': .05, 'mouth/mouth-lowerlip-volume-incr': .1, 'head/head-age-decr': .6, 'head/head-fat-decr': .3, 'mouth/mouth-philtrum-volume-decr': .5, 'mouth/mouth-scale-horiz-decr': .1, 'nose/nose-scale-horiz-decr': .25, 'neck/neck-scale-horiz-decr': .1}
GIRL = {**eyes(scale_incr=.5, height2_incr=.22), 'head/head-oval': .5, 'chin/chin-width-decr': .3, 'nose/nose-scale-horiz-decr': .2, 'nose/nose-scale-vert-decr': .2, 'mouth/mouth-angles-up': .35, 'mouth/mouth-upperlip-volume-incr': .3, 'mouth/mouth-lowerlip-volume-incr': .3, 'head/head-age-decr': .3, 'head/head-fat-decr': .35, 'cheek/l-cheek-volume-decr': .25, 'cheek/r-cheek-volume-decr': .25}
TAN = (.95, .87, .80); HB = (.42, .38, .42)
PEOPLE = {
 'thai': dict(amp=.085, child=.13, g='male', shape=BOY, hair='culturalibre_hair_05', hairTint=HB, outfit='male_casualsuit05', outfitPaint=jacket((16, 104, 100), (250, 243, 228)), shoes='shoes05', shoeTop=.125, eyebrows='eyebrow012', eyelashes='eyelashes01', skinTint=TAN, skinPaint=lips(.55), h=1.74),
 'fah': dict(amp=.21, child=.06, g='female', shape=GIRL, hair='long01', hairLen=.42, hairTint=(.45, .36, .36), outfit='female_casualsuit01', outfitPaint=tee((244, 238, 226), (232, 82, 60), 'กรุงเทพ', (214, 48, 40)), shoes='shoes06', shoeTop=.11, eyebrows='eyebrow009', eyelashes='eyelashes02', skinTint=(.99, .91, .85), skinPaint=lips(1), h=1.64),
 # คนเดินถนน (โมเดลเบา)
 'n1': dict(low='male1591', g='male', hair='short04', outfit='male_casualsuit04', shoes='shoes05', eyebrows='eyebrow001', skinTint=(.86, .76, .68), h=1.70),
 'n2': dict(low='female1605', g='female', hair='ponytail01', hairTint=HB, outfit='female_casualsuit02', outfitPaint=tee((236, 176, 52), (255, 250, 235)), shoes='shoes06', eyebrows='eyebrow004', skinTint=(.95, .86, .78), h=1.60),
 'n3': dict(low='male1591', g='male', hair='short01', hairTint=(.5, .45, .45), outfit='male_casualsuit02', outfitPaint=None, shoes='shoes01', eyebrows='eyebrow001', skinTint=(.93, .84, .76), h=1.73),
 'n4': dict(low='female1605', g='female', hair='bob01', outfit='female_casualsuit01', outfitPaint=tee((214, 92, 130), (255, 240, 245)), shoes='shoes05', eyebrows='eyebrow004', skinTint=(.9, .8, .72), h=1.58),
}
