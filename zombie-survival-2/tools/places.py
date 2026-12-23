"""The places of Zombie Survival 2: 320 x 180 pixel paintings, drawn with a small palette and ordered dithering."""
import numpy as np, random, math, sys
from PIL import Image, ImageDraw
W, H = 320, 180
B = np.array([[0, 32, 8, 40, 2, 34, 10, 42], [48, 16, 56, 24, 50, 18, 58, 26], [12, 44, 4, 36, 14, 46, 6, 38], [60, 28, 52, 20, 62, 30, 54, 22], [3, 35, 11, 43, 1, 33, 9, 41], [51, 19, 59, 27, 49, 17, 57, 25], [15, 47, 7, 39, 13, 45, 5, 37], [63, 31, 55, 23, 61, 29, 53, 21]]) / 64
BAY = np.tile(B, (H // 8 + 1, W // 8 + 1))[:H, :W]; YY, XX = np.mgrid[0:H, 0:W]
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

class Place:
    def __init__(self, seed=1): self.im = Image.new('RGB', (W, H)); self.d = ImageDraw.Draw(self.im); self.r = random.Random(seed)
    def ramp(self, v, cols, mask=None):  # v from 0 to 1 becomes bands of cols, dithered where they meet
        k = np.clip(v, 0, .9999) * (len(cols) - 1); i = np.clip((k + BAY).astype(int), 0, len(cols) - 1); a = np.array(self.im); c = np.array([rgb(x) for x in cols], dtype=np.uint8)[i]; m = np.ones((H, W), bool) if mask is None else mask; a[m] = c[m]; self.im.paste(Image.fromarray(a))
    def sky(self, cols, y0=0, y1=H): self.ramp((YY - y0) / (y1 - y0), cols, (YY >= y0) & (YY < y1))
    def light(self, x, y, rx, ry, col, s=.5):  # a pool of light, laid down in dots
        q = 1 - np.sqrt(((XX - x) / rx) ** 2 + ((YY - y) / ry) ** 2); a = np.array(self.im).astype(int); c = np.array(rgb(col))
        for lvl, k in ((0, .25), (.35, .45), (.65, .6)): m = (np.clip((q - lvl) * 2.2, 0, 1) > BAY); a[m] = (a[m] * (1 - k * s) + c * k * s).astype(int)
        self.im.paste(Image.fromarray(a.astype(np.uint8)))
    def shade(self, s=.55, x=160, y=80, r=210):
        q = np.sqrt((XX - x) ** 2 + ((YY - y) * 1.3) ** 2) / r; a = np.array(self.im).astype(int)
        for lvl in (.55, .75, .95): m = np.clip((q - lvl) * 4, 0, 1) > BAY; a[m] = (a[m] * (1 - s * .4) + np.array(rgb('#0c0a1c')) * s * .4).astype(int)
        self.im.paste(Image.fromarray(a.astype(np.uint8)))
    def box(self, c, x, y, w, h): self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=c)
    def poly(self, c, p): self.d.polygon(p, fill=c)
    def line(self, c, p, w=1): self.d.line(p, fill=c, width=w)
    def ell(self, c, *b): self.d.ellipse(b, fill=c)
    def block(self, x, y, w, h, c, hi, lo): self.box(c, x, y, w, h); self.box(hi, x, y, w, 1); self.box(hi, x, y, 1, h); self.box(lo, x, y + h - 1, w, 1); self.box(lo, x + w - 1, y, 1, h)
    def concrete(self, cols, y0, y1, panel=48, seam='#23283c'):
        self.ramp((YY - y0) / (y1 - y0) * .6 + .25 * np.abs(XX - 160) / 160 + .1 * np.sin(XX * .7 + YY * 1.3) * np.sin(YY * .31), cols, (YY >= y0) & (YY < y1))
        for x in range(panel // 2, W, panel): self.line(seam, [(x, y0), (x, y1 - 1)])
        for y in range(y0 + 30, y1, 38):
            self.line(seam, [(0, y), (W, y)])
            for x in range(panel // 2 + 6, W, panel): self.box(seam, x, y - 5, 2, 2); self.box(seam, x + panel - 14, y - 5, 2, 2)
        for _ in range(16): x, y = self.r.randrange(W), self.r.randrange(y0, y1 - 20); [self.box(seam, x + self.r.randrange(2), y + i, 1, 1) for i in range(0, self.r.randrange(6, 22), 2)]
    def floor(self, y, cols, seam): 
        self.ramp((YY - y) / (H - y), cols, YY >= y); self.line(seam, [(0, y), (W, y)])
        for i in range(-10, 11): self.line(seam, [(160 + i * 18, y), (160 + i * 46, H)])
        for k in (6, 16, 32): self.line(seam, [(0, y + k), (W, y + k)])
    def pipe(self, y, c=('#8494a4', '#54647c', '#343c58'), h=6):
        self.box(c[1], 0, y, W, h); self.box(c[0], 0, y + 1, W, 1); self.box(c[2], 0, y + h - 2, W, 2)
        for x in range(30, W, 70): self.block(x, y - 1, 5, h + 2, c[1], c[0], c[2])
    def pines(self, y, h, c, n, hi=None):
        for _ in range(n):
            x, k = self.r.randrange(-5, W + 5), self.r.randrange(h // 2, h)
            for i in range(0, k, 1): w = (i % max(3, k // 5)) * .5 + i * .28; self.box(c, int(x - w), y - k + i, int(w * 2) + 1, 1); (hi and i % max(3, k // 5) == 1) and self.box(hi, int(x - w), y - k + i, max(1, int(w)), 1)
    def ridge(self, y, amp, c, snow=None, f=1.0):
        ph = [self.r.random() * 6 for _ in range(4)]; t = [int(y - amp * (abs(math.sin(x * .017 * f + ph[0])) * .6 + abs(math.sin(x * .043 * f + ph[1])) * .3 + math.sin(x * .19 + ph[2]) * .06)) for x in range(W)]
        for x in range(W): self.box(c, x, t[x], 1, H - t[x]); snow and self.box(snow, x, t[x], 1, 3 + int(6 * abs(math.sin(x * .3 + ph[3]))) * (t[x] < y - amp * .45))
    def body(self, x, y, h, c, hi, back=False):  # someone standing in the snow, h pixels tall
        if h > 22: return self.near(x, y, h, c, hi)
        w = max(2, round(h * .34)); hd = max(1, round(h * .24)); t = self.r.choice([-1, 0, 0, 1]) if h > 6 else 0
        self.box(c, x - w // 2, y - h + hd, w, round(h * .42)); self.box(c, x - w // 2, y - round(h * .4), max(1, w // 2 - (h > 14)), round(h * .4)); self.box(c, x + (w + 1) // 2 - max(1, w // 2 - (h > 14)), y - round(h * .4), max(1, w // 2 - (h > 14)), round(h * .4))
        self.box(hi, x - hd // 2 + t, y - h, hd, hd)
        if h > 9: self.box(c, x - w // 2 - 1, y - h + hd + 1, 1, round(h * .36)); self.box(c, x + w // 2 + w % 2, y - h + hd + 1, 1, round(h * .36)); self.box('#1c2440', x - hd // 2 + t, y - h - (h > 14), hd, 1 + (h > 14))
    def near(self, x, y, h, c, hi):  # the same, close enough to have a face
        f = h / 64; R = lambda v: int(round(v * f)); t = self.r.choice([-2, -1, 0, 0, 1, 2]); q = lambda col, *pts: self.poly(col, [(x + R(a), y - h + R(b)) for a, b in pts]); dk = '#%02x%02x%02x' % tuple(int(v * .68) for v in rgb(c)); lt = '#%02x%02x%02x' % tuple(min(255, int(v * 1.3) + 8) for v in rgb(c)); fd = '#%02x%02x%02x' % tuple(int(v * .7) for v in rgb(hi)); hair = self.r.choice(['#1a1c34', '#2c2038', '#28304c', '#3c2c34'])
        q(dk, (-9, 40), (9, 40), (8, 64), (2, 64), (0, 48), (-2, 64), (-8, 64)); q(c, (-5, 14), (5, 14), (12, 18), (14, 40), (10, 42), (9, 26), (9, 44), (-9, 44), (-9, 26), (-10, 42), (-14, 40), (-12, 18)); q(lt, (-5, 14), (-1, 14), (-9, 20), (-12, 38), (-14, 40), (-12, 18)); q(dk, (6, 15), (12, 18), (14, 40), (10, 42), (9, 26), (9, 44), (4, 44)); q(fd, (-3, 10), (3, 10), (3, 16), (0, 18), (-3, 16)); self.box(fd, x - R(13), y - h + R(40), R(3) + 1, R(4)); self.box(fd, x + R(10), y - h + R(40), R(3) + 1, R(4))
        q(hi, (-5 + t, 1), (5 + t, 1), (6 + t, 8), (3 + t, 13), (-3 + t, 13), (-6 + t, 8)); q(fd, (3 + t, 1), (5 + t, 1), (6 + t, 8), (3 + t, 13), (1 + t, 13), (4 + t, 8)); q(hair, (-6 + t, 7), (-6 + t, 0), (-3 + t, -3), (4 + t, -3), (6 + t, 0), (7 + t, 7), (5 + t, 3), (-4 + t, 3))
        if self.r.random() < .35: q(hair, (-6 + t, 1), (-4 + t, 3), (-6 + t, 17), (-9 + t, 16)); q(hair, (6 + t, 1), (5 + t, 3), (6 + t, 17), (9 + t, 16))
        e = max(1, R(2)); [self.box('#28304c', x + R(v + t) - (e + 1) // 2, y - h + R(5.5), e + 1, e) for v in (-2.8, 2.8)]; [self.box('#e8f4ec', x + R(v + t) - e // 2, y - h + R(6), e, max(1, e - 1)) for v in (-2.8, 2.8)]; self.box('#28304c', x + R(t - 1.5), y - h + R(10.5), R(3) + 1, 1)
    def crowd(self, y0, y1, h0, h1, rows, cols, faces, gap=1.0):
        for i in range(rows):
            k = (i / (rows - 1)) ** 1.6; y = int(y0 + (y1 - y0) * k); h = round(h0 + (h1 - h0) * k); x = -self.r.randrange(4); j = min(len(cols) - 1, int(k * len(cols)))
            while x < W + 6: self.body(x, y + self.r.randrange(-1, 2) * (h > 5), h + self.r.choice([-1, 0, 0, 1]) * (h > 6), self.r.choice(cols[j]), faces[min(len(faces) - 1, int(k * len(faces)))]); x += max(2, round(h * .5 * gap)) + self.r.randrange(0, max(2, h // 3))
    def stars(self, n, y): [self.box(self.r.choice(['#5c6c9c', '#94a4cc', '#dce4f4']), self.r.randrange(W), self.r.randrange(y), 1, 1) for _ in range(n)]
    def bulb(self, x, y, l=10, r=70, c='#f4c878'): self.line('#141428', [(x, y - l), (x, y)]); self.poly('#2c3450', [(x - 7, y + 3), (x - 3, y - 1), (x + 3, y - 1), (x + 7, y + 3)]); self.light(x, y + 24, r, r * .9, c, .55); self.box('#fff4cc', x - 3, y + 3, 7, 2)

NIGHT = ['#0c1024', '#121a38', '#1a2850', '#283c68', '#3c5480']; CON = ['#6c7c90', '#54647c', '#404e68', '#303a54', '#242a42']; FL = ['#303a54', '#262e48', '#1a2038']
CR = [[('#34466a'), ('#3c4c70'), ('#2c3c60')], ['#2c3a5c', '#38385c', '#2c445c', '#40405c'], ['#24304c', '#3c3048', '#24404c', '#403848'], ['#1c2440', '#342840', '#1c3440', '#382c3c']]; FC = ['#5c7090', '#7088a0', '#8ca4ac', '#a0b8b4']

def room():
    p = Place(3); p.concrete(CON, 0, 132); p.floor(132, FL, '#1a2038'); p.pipe(14); p.pipe(24, h=4)
    p.block(222, 44, 54, 88, '#5c5468', '#887c90', '#343048'); p.block(228, 52, 42, 30, '#4c4458', '#3a344c', '#746880'); p.block(228, 90, 42, 34, '#4c4458', '#3a344c', '#746880'); p.box('#d8b45c', 230, 85, 8, 3); [p.box('#94889c', x, y, 2, 2) for x in (224, 272) for y in (47, 127)]
    for i in range(4): p.line('#a89cac', [(252 + i * 4, 88), (249 + i * 4, 106)])
    p.box('#3c4664', 18, 118, 110, 6); [p.box('#7c8ca4', x, 92, 3, 50) for x in (16, 126)]; p.block(20, 106, 106, 14, '#a4705c', '#d09878', '#6c4450'); p.block(22, 99, 30, 10, '#ccd4d8', '#f4f4ec', '#8c9cac'); p.poly('#7c4c54', [(60, 106), (126, 106), (126, 134), (72, 130)]); [p.line('#c88c70', [(60 + i * 14, 107), (72 + i * 12, 130)]) for i in range(5)]
    p.block(158, 100, 34, 4, '#8c6450', '#b88c68', '#54404c'); p.box('#54404c', 160, 104, 3, 34); p.box('#54404c', 186, 104, 3, 34); p.box('#54404c', 188, 74, 3, 30); p.block(168, 96, 13, 4, '#cc6c34', '#f4a860', '#8c4038'); p.bulb(150, 34, 34, 120); p.shade(.8, 140, 80); return p
def mess():
    p = Place(5); p.concrete(['#7c7874', '#645c64', '#4c4658', '#38344c', '#28263c'], 0, 118, 60, '#322e46'); p.floor(118, ['#4c4254', '#382f48', '#241f38'], '#2c2640')
    p.block(8, 38, 82, 54, '#241f38', '#4c4658', '#14142a'); p.block(12, 70, 74, 22, '#707c8c', '#a4b0b8', '#404c64'); [p.block(x, 60, 12, 10, c, h, l) for x, c, h, l in ((18, '#a44c48', '#d8806c', '#642c40'), (36, '#5c7c94', '#94b4bc', '#344864'), (56, '#c08c44', '#ecc474', '#7c5440'))]; [p.line('#94a4ac', [(18 + i * 11, 40), (18 + i * 11, 50)]) for i in range(6)]
    [p.line('#3c5c48', [(100 + i * 24, 26), (112 + i * 24, 33), (124 + i * 24, 26)], 2) for i in range(9)]; [p.box(c, 103 + i * 12, 29 + (i % 2) * 3, 3, 3) for i, c in enumerate(['#f06c54', '#f4c858', '#6cc48c', '#6cb0e4'] * 4 + ['#f06c54', '#f4c858'])]
    p.poly('#2c5044', [(286, 52), (304, 110), (268, 110)]); p.poly('#3c6c50', [(286, 52), (290, 80), (276, 104), (270, 108)]); [p.box(c, x, y, 3, 3) for x, y, c in ((283, 72, '#f4c858'), (290, 84, '#f06c54'), (278, 92, '#6cb0e4'), (292, 100, '#f4c858'))]; p.box('#f8e8a0', 284, 48, 5, 5)
    for y, w, x0, c in ((122, 210, 62, ('#8c6454', '#bc9070', '#54404c')), (146, 290, 16, ('#a07058', '#d0a078', '#5c4450'))):
        p.box('#1c1830', x0 + 8, y + 8, w - 16, 14); p.block(x0, y, w, 9, *c)
        for i in range(w // 34): p.ell('#5c5468', x0 + 12 + i * 34, y - 3, x0 + 26 + i * 34, y + 3); p.ell('#dcd8cc', x0 + 12 + i * 34, y - 4, x0 + 26 + i * 34, y + 1); p.box('#b48c5c', x0 + 16 + i * 34, y - 3, 7, 2)
    p.box('#f4f4ec', 280, 140, 9, 5); p.bulb(90, 18, 18, 110); p.bulb(220, 18, 18, 110); p.shade(.7); return p
def valley(p, y, cols, ridge=('#2c3c64', '#7c94b8'), pines='#1c2c4c'):
    p.ridge(y + 6, 52, ridge[0], ridge[1]); p.pines(y + 14, 24, pines, 70)
def crest():
    p = Place(8); p.sky(NIGHT + ['#5c7494', '#8c9cac'], 0, 84); p.stars(70, 50); p.ell('#dce4ec', 250, 14, 268, 32); p.ell('#b0c0d4', 256, 19, 261, 24); p.light(259, 23, 60, 50, '#94b0d4', .5); valley(p, 74, None)
    p.ramp((YY - 84) / 96, ['#8ca4c4', '#7088b0', '#54689c', '#3c4c7c'], YY >= 86); p.crowd(92, 172, 2, 15, 17, CR, FC)
    p.poly('#4c5a78', [(0, 60), (84, 104), (66, 180), (0, 180)]); p.poly('#64748c', [(0, 60), (84, 104), (80, 108), (0, 68)]); p.poly('#98acc4', [(0, 57), (84, 102), (84, 105), (0, 61)]); [p.line('#34405c', [(i * 16, 72 + i * 8), (i * 14, 180)]) for i in range(1, 6)]
    p.line('#1c2440', [(0, 36), (86, 84)], 2); [p.line('#1c2440', [(i * 17, 37 + i * 9), (i * 17, 60 + i * 9)], 2) for i in range(6)]; p.line('#1c2440', [(0, 48), (86, 94)]); p.shade(.5, 170, 90, 230); return p
def crowd():
    p = Place(12); p.sky(NIGHT, 0, 62); p.stars(40, 40); p.pines(66, 40, '#141e3c', 60, '#4c6488'); p.ramp((YY - 60) / 120, ['#7088b0', '#8ca4c4', '#5c74a4', '#34446c'], YY >= 62); p.crowd(74, 200, 9, 78, 9, CR, FC, 1.05)
    a = p.im.load()  # white eyes in the near rows are drawn on the larger heads
    p.light(160, 70, 200, 80, '#94b0d4', .35); p.shade(.8, 160, 90, 200); return p
def radio():
    p = Place(14); p.concrete(['#445064', '#343f58', '#28304c', '#1e243e', '#161a30'], 0, 126, 64, '#161a30'); p.floor(126, ['#242c44', '#1a2038', '#12152a'], '#101428')
    for x, w, y in ((20, 62, 26), (86, 76, 14), (166, 62, 26), (232, 66, 20)):
        p.block(x, y, w, 116 - y, '#3c4860', '#64748c', '#1c2440'); p.block(x + 5, y + 5, w - 10, 24, '#14243c', '#0c1428', '#4c5c78')
        for i in range((w - 14) // 9): p.box(p.r.choice(['#54e494', '#54e494', '#2c7c64', '#f0b44c', '#e0564a']), x + 8 + i * 9, y + 36, 4, 3); p.ell('#1c2440', x + 7 + i * 9, y + 46, x + 13 + i * 9, y + 52); p.box('#a4b4bc', x + 10 + i * 9, y + 47, 1, 3)
        [p.box('#1c2440', x + 7, y + 60 + i * 5, w - 14, 2) for i in range(max(0, (106 - y - 56) // 5))]
    pts = [(92 + i, int(31 + 7 * math.sin(i * .55) * math.sin(i * .09 + .4))) for i in range(64)]; p.line('#54e494', pts); p.line('#2c7c64', [(25, 43), (76, 43)]); [p.line('#54e494', [(240 + i * 7, 48), (240 + i * 7, 46 - p.r.randrange(1, 15))], 3) for i in range(7)]
    for x in (184, 210): p.ell('#c8d0d0', x - 9, 32, x + 9, 50); p.ell('#5c5468', x - 6, 35, x + 6, 47); p.box('#c8d0d0', x - 1, 35, 2, 13); p.ell('#1c2440', x - 2, 39, x + 2, 43)
    p.block(40, 116, 240, 8, '#7c5c54', '#ac8468', '#443848'); p.box('#241f38', 48, 124, 224, 24); p.ell('#1c2440', 148, 110, 170, 117); p.line('#94a4b4', [(159, 112), (159, 96), (152, 90)], 2); p.ell('#5c6880', 145, 82, 156, 93); p.box('#e0564a', 159, 106, 3, 3); p.light(124, 34, 90, 60, '#54e494', .45); p.light(150, 100, 120, 50, '#2ca47c', .3); p.shade(.8, 150, 80, 200); return p
def control():
    p = Place(17); p.concrete(['#647c94', '#4c6480', '#384c6c', '#283858', '#1c2844'], 0, 128, 54, '#1c2844'); p.floor(128, ['#2c3c5c', '#202c48', '#141c34'], '#141c34'); p.pipe(10, h=9)
    p.block(86, 30, 148, 34, '#1a2850', '#0c1428', '#7088a0'); p.sky(['#283c68', '#5c7494', '#a4b4bc'], 32, 62) if 0 else None; p.box('#7088b0', 88, 48, 144, 14); p.box('#dce8f0', 88, 48, 144, 1); [p.box('#4c6480', x, 30, 2, 34) for x in (134, 184)]
    for i in range(6):
        x = 32 + i * 51; p.box('#1c2844', x - 3, 100, 7, 40); p.box('#4c5c78', x - 2, 100, 2, 40); p.d.ellipse((x - 17, 72, x + 17, 106), outline='#742c3c', width=5); p.d.ellipse((x - 17, 71, x + 17, 105), outline='#c84c48', width=3); p.d.arc((x - 17, 71, x + 17, 105), 190, 290, fill='#f08c6c', width=2)
        for a in range(0, 180, 60): q = math.radians(a + i * 17); p.line('#a03c44', [(x - 15 * math.cos(q), 88 - 15 * math.sin(q)), (x + 15 * math.cos(q), 88 + 15 * math.sin(q))], 2)
        p.ell('#f0b48c', x - 3, 85, x + 3, 91); p.box('#e4dcc4', x - 5, 112, 10, 9); p.box('#28304c', x - 1, 114, 2, 5)
    p.light(160, 46, 150, 70, '#b4d0e4', .4); p.shade(.75, 160, 86); return p
def gallery():
    p = Place(21); p.box('#10142a', 0, 0, W, H); cx, cy = 176, 78
    for i in range(13): k = (12 - i) / 12; s = 14 + (1 - i / 12) ** 1.7 * 190; c = ['#1a2038', '#222a44', '#2c3650', '#38445c', '#445068', '#505e74'][min(5, int((12 - i) / 2.1))]; p.poly(c, [(cx - s, cy + s * .62), (cx - s, cy - s * .35), (cx - s * .6, cy - s * .75), (cx + s * .6, cy - s * .75), (cx + s, cy - s * .35), (cx + s, cy + s * .62)]) if i else None; p.d.polygon([(cx - s, cy + s * .62), (cx - s, cy - s * .35), (cx - s * .6, cy - s * .75), (cx + s * .6, cy - s * .75), (cx + s, cy - s * .35), (cx + s, cy + s * .62)], outline='#141a30')
    p.poly('#1c3450', [(cx - 9, cy + 9), (cx + 9, cy + 9), (cx + 70, H), (cx - 70, H)]); [p.line('#5c84a4', [(cx - 40 + p.r.randrange(80), y), (cx - 30 + p.r.randrange(80), y)]) for y in range(110, 178, 6)]
    p.ell('#2c2438', 28, 96, 70, 138); p.d.ellipse((28, 96, 70, 138), outline='#a4785c', width=5); p.d.arc((28, 96, 70, 138), 180, 300, fill='#d8a878', width=2); p.ell('#080a18', 36, 104, 62, 130)
    for i in range(11):
        for j in range(5):
            x, y = 16 + i * 9 + (j % 2), 26 + j * 13 + i // 2
            if p.r.random() < .93: [p.line('#b8c4c8', [(x + k, y), (x + k, y + 7)]) for k in (0, 2, 4)]; p.line('#d8e0dc', [(x - 1, y + 6), (x + 6, y + 1)])
    p.bulb(cx, 26, 26, 90); p.light(50, 80, 70, 70, '#f4c878', .25); p.shade(.8, 140, 90); return p
def clinic():
    p = Place(23); p.concrete(['#8ca49c', '#6c8890', '#506c7c', '#3c5068', '#2c3a54'], 0, 128, 60, '#34485c'); p.floor(128, ['#3c5068', '#2c3a54', '#1c263e'], '#22304a')
    p.block(20, 24, 70, 62, '#a8b4b4', '#dce4dc', '#5c7080'); [p.box('#5c7080', 22, y, 66, 2) for y in (42, 62)]
    for y in (42, 62, 84):
        x = 25
        while x < 82: w = p.r.randrange(5, 9); h = p.r.randrange(8, 14); p.block(x, y - h, w, h, *p.r.choice([('#a4583c', '#dc9058', '#643440'), ('#3c7c8c', '#84c4c0', '#24445c'), ('#d8d4bc', '#f4f4e4', '#94948c'), ('#5c8c54', '#a0c478', '#345848')])); p.box('#f0ece0', x + 1, y - h // 2 - 1, w - 2, 3); x += w + 2
    p.block(232, 26, 60, 44, '#d8d0b8', '#f0ecd8', '#8c8c88'); p.poly('#a08c78', [(242, 52), (250, 42), (272, 42), (282, 46), (282, 54), (272, 52), (270, 62), (267, 62), (266, 53), (252, 53), (250, 62), (247, 62), (246, 53)]); [p.line('#a4583c', [(x, y), (x + 6, y - 4)]) for x, y in ((254, 40), (268, 40), (276, 60))]
    p.block(118, 92, 130, 8, '#94a8ac', '#dce8e4', '#4c6478'); p.block(122, 84, 122, 8, '#c8d4d0', '#f0f4ec', '#8c9ca4'); [p.box('#4c6478', x, 100, 4, 42) for x in (124, 238)]; p.block(26, 100, 74, 5, '#7c5c54', '#ac8468', '#443848'); p.box('#443848', 30, 105, 4, 40); p.box('#443848', 92, 105, 4, 40); p.poly('#e4d4a4', [(42, 99), (66, 99), (70, 94), (48, 94)]); p.poly('#f4f4ec', [(48, 97), (62, 97), (64, 94), (52, 94)])
    p.line('#94a8ac', [(212, 84), (212, 40), (224, 40)], 2); p.block(219, 42, 10, 15, '#c8a45c', '#f0dc94', '#8c6448'); p.line('#c8d4d0', [(224, 57), (222, 84)]); p.bulb(168, 20, 20, 120, '#e4f4dc'); p.shade(.65); return p
def gate():
    p = Place(29); p.sky(NIGHT, 0, 100); p.stars(50, 60); p.pines(98, 46, '#141e3c', 60, '#3c5480'); p.ramp((YY - 96) / 84, ['#5c74a4', '#7c94b8', '#a4b8cc', '#6c84ac'], YY >= 96); p.crowd(102, 142, 16, 44, 5, CR[1:], FC, 1.1)
    p.light(160, 90, 150, 90, '#f4e0a4', .4); a = np.array(p.im); m = ((XX + YY) % 9 == 0) | ((XX - YY) % 9 == 0); m &= (YY > 36) & (YY < 146); a[m] = (a[m] * .45 + np.array(rgb('#a4b4c4')) * .55).astype(np.uint8); p.im.paste(Image.fromarray(a))
    [p.block(x, 26, 6, 124, '#54647c', '#94a4b4', '#28304c') for x in (6, 104, 210, 308)]; p.block(0, 34, W, 4, '#54647c', '#94a4b4', '#28304c'); p.block(152, 34, 5, 114, '#54647c', '#94a4b4', '#28304c'); [p.d.arc((x, 22, x + 14, 34), 0, 360, fill='#8494a8') for x in range(-4, W, 10)]; p.block(140, 88, 30, 12, '#8c4444', '#d07c64', '#4c2c40'); p.box('#f0d47c', 152, 92, 6, 5)
    p.block(280, 8, 24, 12, '#3c4860', '#7088a0', '#1c2440'); p.box('#fff4cc', 283, 18, 18, 4); p.light(292, 34, 90, 80, '#fff4cc', .5); p.box('#dce8f0', 0, 172, W, 8); p.shade(.6); return p
def dispatch():
    p = Place(31); p.sky(['#1c1430', '#281a3c', '#3c2444', '#54304c'], 0, 128); p.floor(128, ['#341f3c', '#241630', '#140f24'], '#1c1430'); [p.box('#1c1430', x, 0, 2, 128) for x in range(20, W, 56)]
    p.block(30, 14, 260, 74, '#241a34', '#5c3c58', '#140f24')
    for j in range(5):
        for i in range(16): on = not (j == 2 and i == 8); c = '#f05c44' if on else '#ffc04c'; p.box('#140f24', 39 + i * 15, 21 + j * 13, 11, 8); p.box(c if on else '#ffd87c', 41 + i * 15, 23 + j * 13, 7, 4); p.box('#ffb090' if on else '#fff4cc', 41 + i * 15, 23 + j * 13, 3, 1)
    p.light(160, 50, 170, 90, '#f05c44', .35); p.light(165, 52, 34, 28, '#ffd87c', .9); p.block(10, 112, 300, 10, '#5c3c4c', '#a46454', '#2c1c34'); p.box('#241630', 20, 122, 280, 26)
    for x in (66, 160, 254): p.block(x - 28, 84, 56, 28, '#14182c', '#5c4c6c', '#0c0c1c'); p.ramp((YY - 86) / 30, ['#3c84a4', '#2c5c84', '#1c3458'], (abs(XX - x) < 25) & (YY > 86) & (YY < 109)); [p.box('#a4dce4', x - 21, 90 + i * 4, p.r.randrange(12, 40), 1) for i in range(4)]; p.block(x - 8, 114, 30, 4, '#746080', '#a890a8', '#3c2c4c')
    p.block(104, 104, 14, 9, '#c84c48', '#f08c6c', '#742c3c'); p.block(210, 106, 7, 7, '#d8d4bc', '#f4f4e4', '#94948c'); p.shade(.8, 165, 70); return p
def flood():
    p = Place(37); p.sky(['#4c5c7c', '#6c7c94', '#94a0a8', '#c4c4b8'], 0, 70); p.ridge(72, 46, '#54688c', '#a8b8c4'); p.pines(78, 22, '#34486c', 60); p.box('#5c6c84', 0, 58, W, 90); p.ramp((YY - 58) / 90 + .2 * np.sin(XX * .4), ['#8c98a4', '#6c7c90', '#54647c'], (YY >= 62) & (YY < 150)); p.box('#c4ccd0', 0, 56, W, 5); [p.line('#4c5a74', [(x, 61), (x, 150)]) for x in range(12, W, 27)]
    for i in range(6):
        x = 14 + i * 54; p.box('#1c2844', x, 74, 26, 16)
        for yy in range(80, 172): w = 11 + (yy - 80) * .17; [p.box(p.r.choice(['#e4f0f4', '#c4dce8', '#94b8d4', '#f8fcfc']), int(x + 13 - w + p.r.random() * w * 2), yy, p.r.randrange(1, 4), 1) for _ in range(12)]
    p.ramp((YY - 140) / 40 + .22 * np.sin(XX * .09 + YY * .4) + .12 * np.sin(XX * .3), ['#f4fafa', '#b4d0e0', '#7ca4c4', '#4c78a4', '#34547c'], YY > 148 + 5 * np.sin(XX * .08)); [p.box('#f8fcfc', p.r.randrange(W), p.r.randrange(138, 180), p.r.randrange(2, 9), 1) for _ in range(120)]; p.shade(.45); return p
def dawn():
    p = Place(41); p.sky(['#4c5c94', '#7c74a0', '#c08894', '#f0a87c', '#fcd890', '#fff0b8'], 0, 88); p.ell('#fff8dc', 146, 58, 176, 88); p.light(161, 72, 130, 70, '#fff0b8', .6); valley(p, 82, None, ('#7c6c90', '#e4b4a4'), '#4c4c74'); p.ramp((YY - 88) / 92 + .1 * np.sin(XX * .1 + YY * .2), ['#f0d0b0', '#c8b0ac', '#94909c', '#6c7c84'], YY >= 92)
    p.poly('#e4c4a4', [(150, 94), (172, 94), (226, 180), (96, 180)]); [p.poly('#7c8c74', [(x, y), (x + w, y - 1), (x + w + 5, y + 3), (x - 4, y + 3)]) for x, y, w in ((30, 120, 20), (262, 128, 24), (60, 150, 26), (240, 160, 30), (280, 106, 14), (12, 168, 30))]
    p.r.seed(9)
    for y, h, n in ((102, 7, 16), (116, 11, 11), (138, 18, 7)):
        for _ in range(n): x = 160 + p.r.randrange(-60, 60) * (y - 60) // 40; p.body(x, y + p.r.randrange(4), h, p.r.choice(['#5c4c6c', '#44648c', '#8c4c54', '#4c6c64', '#a47c4c']), '#e0a884'); p.line('#7c7488', [(x, y + 4), (x + h, y + 6)])
    p.shade(.35, 160, 80, 230); return p
def lake():
    p = Place(43); p.sky(['#5c749c', '#8ca0bc', '#bcc4cc', '#e4d8cc'], 0, 82); p.ridge(86, 60, '#6c84a8', '#dce4ec'); p.ridge(90, 24, '#4c648c', '#b4c8d8', 2); p.pines(92, 16, '#34507c', 80); p.ramp((YY - 90) / 90 + .15 * np.sin(XX * .03 + YY * .15), ['#e4ecf0', '#c4d8e4', '#a0c0d8', '#7ca0c4'], YY >= 90)
    for k in range(9):
        x, y = p.r.randrange(W), p.r.randrange(100, 175)
        for _ in range(6): u, v = x + p.r.randrange(-34, 35), y + p.r.randrange(-7, 9); p.line('#5c84ac', [(x, y), (u, v)]); p.line('#f4f8f8', [(x, y + 1), (u, v + 1)]); x, y = u, v
    [p.body(x, 122 - i, 14 - (i == 1) * 5, c, '#2c2c48') for i, (x, c) in enumerate(((214, '#4c686e'), (223, '#cc8c34')))]; p.shade(.4); return p
PLACES = [room, mess, crest, crowd, radio, control, gallery, clinic, gate, dispatch, flood, dawn, lake]
if __name__ == '__main__':  # python3 tools/places.py  writes everything in art/
    import os, people
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art')
    for f in PLACES: f().im.quantize(128, dither=Image.Dither.NONE).save(f'{out}/{f.__name__}.png', optimize=True)
    for n, frames in people.people().items():
        s = Image.new('RGBA', (people.W * 5, people.H)); [s.paste(x, (i * people.W, 0)) for i, x in enumerate(frames)]; s.quantize(64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(f'{out}/who-{n}.png', optimize=True)
