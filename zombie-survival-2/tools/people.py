"""The cast of Zombie Survival 2, drawn as 112 x 120 pixel portraits. Every face shares one builder; the
settings below make each of them a person. Each returns one frame per mood."""
from PIL import Image, ImageDraw

W, H, CX = 112, 120, 54
MOODS = ['calm', 'smile', 'sad', 'hard', 'shock']
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
SKIN = {  # light, base, shade, deep, lip
    'brown': ['#c98a5e', '#a9693f', '#7f4a30', '#573026', '#8a4038'], 'olive': ['#edc096', '#d29a6c', '#a87050', '#7a4a3c', '#a85a50'],
    'pale': ['#ffdcc0', '#ecb494', '#c08468', '#8c5848', '#b8605a'], 'pink': ['#ffd0b4', '#e8a084', '#bd6f5c', '#884a44', '#a8504c'],
    'dark': ['#9a6444', '#74452f', '#543024', '#38201c', '#7a3834'], 'tan': ['#e4b48c', '#c48c64', '#98644c', '#6c443a', '#96524a'],
    'grey': ['#b4c4bc', '#8a9c98', '#62747a', '#444f5e', '#5c4a58'], 'greybrown': ['#94a098', '#6e7c7a', '#4e5a62', '#363f4c', '#4a3a48'],
}
LINE = '#1a1224'

class Pic:
    def __init__(self): self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.im)
    def poly(self, c, pts): self.d.polygon(pts, fill=hexc(c))
    def ell(self, c, x0, y0, x1, y1): self.d.ellipse((x0, y0, x1, y1), fill=hexc(c))
    def box(self, c, x, y, w=1, h=1): self.d.rectangle((x, y, x + w - 1, y + h - 1), fill=hexc(c))
    def line(self, c, pts, w=1): self.d.line(pts, fill=hexc(c), width=w)
    def layer(self):  # a new picture whose pixels can be clipped to a shape
        return Pic()
    def add(self, other, clip=None):
        a, b = self.im.load(), other.im.load(); k = clip.im.load() if clip else None
        for y in range(H):
            for x in range(W):
                if b[x, y][3] and (not k or k[x, y][3]): a[x, y] = b[x, y]
    def outline(self, c=LINE):
        a = self.im.load(); on = {(x, y) for y in range(H) for x in range(W) if a[x, y][3]}
        for x, y in on:
            for u, v in ((1, 0), (-1, 0), (0, -1), (0, 1)):
                p = (x + u, y + v)
                if 0 <= p[0] < W and 0 <= p[1] < H and p not in on: a[p] = hexc(c)

def head_shape(o):
    """top, cheek and jaw widths; returns the outline of the face"""
    t, w, j, y0, y1 = o['top'], o['wide'], o['jaw'], o['y0'], o['y1']; m = (y0 + y1) // 2
    return [(CX - t, y0 + 4), (CX - t + 6, y0), (CX + t - 6, y0), (CX + t, y0 + 4), (CX + w, m - 6), (CX + w, m + 6), (CX + w - 2, y1 - 14), (CX + j + 2, y1 - 5), (CX + j - 4, y1), (CX - j + 4, y1), (CX - j - 2, y1 - 5), (CX - w + 2, y1 - 14), (CX - w, m + 6), (CX - w, m - 6)]

def face(o, mood):
    p = Pic(); S = SKIN[o['skin']]; y0, y1 = o['y0'], o['y1']; ey = y0 + round((y1 - y0) * .47); w = o['wide']
    o['back'](p, o) if o.get('back') else None
    # neck and shoulders
    nw = o.get('neck', 11); p.poly(S[2], [(CX - nw, y1 - 14), (CX + nw, y1 - 14), (CX + nw + 2, y1 + 14), (CX - nw - 2, y1 + 14)]); p.poly(S[1], [(CX - nw, y1 - 4), (CX - nw + 6, y1 + 2), (CX - nw + 5, y1 + 14), (CX - nw - 2, y1 + 14)]); p.poly(S[3], [(CX - nw + 2, y1 - 6), (CX + nw, y1 - 6), (CX + nw, y1 + 5), (CX, y1 + 7)])
    o['wear'](p, o)
    # ears
    for s in (-1, 1):
        x = CX + s * w; p.ell(S[1] if s < 0 else S[2], x - 4, ey - 3, x + 4, ey + 10); p.box(S[3], x - (0 if s > 0 else 1), ey + 1, 2, 5)
    f = Pic(); f.poly(S[1], head_shape(o)); p.add(f)
    sh = Pic(); m = (y0 + y1) // 2
    sh.poly(S[2], [(CX + w - 9, y0), (CX + w + 2, y0), (CX + w + 2, y1), (CX - 4, y1 + 1), (CX + 8, y1 - 5), (CX + w - 10, y1 - 17), (CX + w - 6, m + 4), (CX + w - 7, m - 6)]); sh.poly(S[3], [(CX + w - 3, m), (CX + w + 2, m), (CX + w + 2, y1), (CX + 8, y1 + 1), (CX + 14, y1 - 6)])
    sh.poly(S[0], [(CX - w + 3, m - 8), (CX - w + 7, y0 + 3), (CX + 2, y0 + 2), (CX - 4, ey - 9), (CX - w + 9, ey - 8)]); sh.poly(S[0], [(CX - w + 3, ey + 9), (CX - 10, ey + 9), (CX - 11, ey + 14), (CX - w + 7, ey + 17)])
    p.add(sh, f)
    if o.get('blush'): [p.ell(o['blush'], CX + s * (w - 9) - 4, ey + 10, CX + s * (w - 9) + 4, ey + 14) for s in (-1, 1)]
    if o.get('old'):
        for s in (-1, 1): p.line(S[2] if s < 0 else S[3], [(CX + s * 8, ey + 14), (CX + s * 13, ey + 20), (CX + s * 13, ey + 24)]); p.line(S[2], [(CX + s * 15, ey + 7), (CX + s * 8, ey + 8)])
        p.line(S[2], [(CX - 10, ey - 15), (CX + 7, ey - 15)]); p.line(S[2], [(CX - 7, ey - 19), (CX + 4, ey - 19)])
    # nose
    n = o.get('nose', 5); p.poly(S[2], [(CX + 1, ey - 3), (CX + 4, ey - 2), (CX + n, ey + 11), (CX - 1, ey + 13)]); p.box(S[0], CX - 1, ey + 1, 2, 9); p.box(S[0], CX - 2, ey + 8, 3, 3); p.box(S[3], CX - n + 1, ey + 12, 3, 1); p.box(S[3], CX + 1, ey + 12, n - 1, 1)
    # eyes
    big = o.get('eye', 0); gap = o.get('gap', 11); lid = {'calm': 1, 'smile': 2, 'sad': 2, 'hard': 2, 'shock': 0}[mood] + o.get('lid', 0); up = {'calm': 0, 'smile': -1, 'sad': -2, 'hard': 2, 'shock': -4}[mood]; dead = o.get('dead')
    for s in (-1, 1):
        x = CX + s * gap; ew, eh = 5 + big, 7 + big; p.box(S[3], x - ew - 1, ey - 2, ew * 2 + 1, eh + 1); p.box(S[2], x - ew + 1, ey + eh - 1, ew * 2 - 2, 2)
        p.box('#e8ecdc' if not dead else '#c9d6cc', x - ew, ey, ew * 2 - 1, eh - 2); ix = x - 2 - big // 2 + o.get('look', 0)
        if dead: p.box('#a4b6b4', ix, ey, 5, eh - 2); p.box('#8296a0', ix + 1, ey + 1, 2, 2)
        else: p.box(o.get('iris', '#5a3a28'), ix, ey, 5 + big // 2, eh - 2); p.box('#140c18', ix + 1, ey, 3 + big // 2, eh - 3); p.box('#ffffff', ix + 1, ey + (lid > 1), 2, 1)
        if lid: p.box(S[1] if s < 0 else S[2], x - ew, ey - 1, ew * 2 - 1, lid)
        p.box(LINE, x - ew - (s < 0), ey - 2 + lid, ew * 2, 1)
        if mood == 'smile': p.box(S[2], x - ew + 1, ey + eh - 2, ew * 2 - 3, 1)
        # brows
        b, by, t = o.get('brow', '#2a1a20'), ey - 8 + up, o.get('browh', 2); inn = {'calm': 0, 'smile': 0, 'sad': -3, 'hard': 3, 'shock': -1}[mood]
        for i in range(ew * 2 + 1):
            k = (i if s < 0 else ew * 2 - i) / (ew * 2); p.box(b, x - ew + i, by + round(inn * (k - .4)) + (1 if k < .15 else 0), 1, t)
    # mouth
    my = ey + 20 + o.get('mouth', 0); L = S[4]
    if mood == 'calm': p.line(S[3], [(CX - 7, my), (CX + 6, my)]); p.box(L, CX - 5, my + 1, 10, 2); p.box(S[2], CX - 3, my + 5, 7, 1)
    if mood == 'smile': p.line(S[3], [(CX - 9, my - 2), (CX - 6, my), (CX + 5, my), (CX + 9, my - 3)]); p.box('#f4ece0' if not o.get('closed') else L, CX - 5, my + 1, 10, 2); p.box(L, CX - 4, my + 3, 8, 1); p.box(S[3], CX - 11, my - 4, 2, 2); p.box(S[3], CX + 10, my - 5, 2, 2)
    if mood == 'sad': p.line(S[3], [(CX - 8, my + 2), (CX - 4, my), (CX + 4, my), (CX + 7, my + 2)]); p.box(L, CX - 4, my + 1, 8, 2); p.box(S[2], CX - 3, my + 5, 6, 1)
    if mood == 'hard': p.line(S[3], [(CX - 8, my + 1), (CX + 7, my)], 2); p.box(S[2], CX - 4, my + 4, 8, 2); p.box(S[3], CX - 2, ey - 6, 1, 4); p.box(S[3], CX + 2, ey - 6, 1, 4)
    if mood == 'shock': p.ell('#3a1424', CX - 5, my - 2, CX + 5, my + 6); p.box('#e8dcd0', CX - 3, my - 1, 6, 1); p.box(L, CX - 3, my + 6, 6, 1)
    if o.get('beard'): o['beard'](p, o, ey, my, f)
    if o.get('front'): o['front'](p, o, ey)
    if dead: [p.box('#e8f4f4', x, y, 2, 1) for x, y in ((CX - w + 3, ey - 6), (CX - w + 5, ey + 13), (CX + 6, ey - 13), (CX + w - 8, ey + 10), (CX - 3, y1 - 4))]
    p.outline(); return p.im

# ---- clothes
def coat(c, inner, collar, extra=None, slope=0):
    a, b, d = c
    def f(p, o):
        y = o['y1'] + 6 + slope; wd = o.get('body', 44)
        p.poly(b, [(CX - 15, y - 2), (CX + 15, y - 2), (CX + wd - 6, y + 9), (CX + wd, y + 18), (CX + wd + 2, H), (CX - wd - 2, H), (CX - wd, y + 18), (CX - wd + 6, y + 9)]); p.poly(a, [(CX - 15, y - 2), (CX - 11, y + 3), (CX - wd + 10, y + 12), (CX - wd + 4, y + 22), (CX - wd, H), (CX - wd - 2, H), (CX - wd, y + 18), (CX - wd + 6, y + 9)])
        p.poly(d, [(CX + 16, y + 6), (CX + wd - 6, y + 9), (CX + wd, y + 18), (CX + wd + 2, H), (CX + wd - 14, H), (CX + wd - 13, y + 22)]); p.poly(inner, [(CX - 10, y - 1), (CX + 10, y - 1), (CX + 3, H), (CX - 3, H)]); p.line(d, [(CX - wd + 13, y + 24), (CX - wd + 12, H)]); p.line(d, [(CX + 3, y + 16), (CX + 3, H)])
        ca, cb = collar; p.poly(ca, [(CX - 13, y - 7), (CX - 9, y - 3), (CX - 3, y + 15), (CX - 12, y + 10), (CX - 18, y + 1)]); p.poly(cb, [(CX + 13, y - 7), (CX + 9, y - 3), (CX + 3, y + 15), (CX + 13, y + 10), (CX + 18, y + 1)])
        if extra: extra(p, o, y, wd)
    return f
def fur(c, d):
    def f(p, o, y, wd):
        for i in range(-19, 20, 4): p.ell(c if i < 6 else d, CX + i - 4, y - 4 + abs(i) // 3, CX + i + 4, y + 4 + abs(i) // 3)
        p.ell(c, CX - 22, y + 1, CX - 12, y + 10); p.ell(d, CX + 12, y + 1, CX + 22, y + 10)
    return f

# ---- hair
def cap_of(p, o, c, top=0, side=10):
    a, b, d = c; w, t, y0 = o['wide'], o['top'], o['y0']; p.poly(b, [(CX - w - 2, y0 + 14 + side), (CX - w - 2, y0 + 5), (CX - t, y0 - 4 - top), (CX - 6, y0 - 8 - top), (CX + 8, y0 - 8 - top), (CX + t, y0 - 4 - top), (CX + w + 2, y0 + 5), (CX + w + 2, y0 + 14 + side), (CX + w - 3, y0 + 12), (CX + t - 4, y0 + 7), (CX - t + 5, y0 + 6), (CX - w + 3, y0 + 13)]); p.poly(d, [(CX + 8, y0 - 8 - top), (CX + t, y0 - 4 - top), (CX + w + 2, y0 + 5), (CX + w + 2, y0 + 14 + side), (CX + w - 3, y0 + 12), (CX + t - 4, y0 + 4)]); p.poly(a, [(CX - t + 1, y0 - 2 - top), (CX - 5, y0 - 6 - top), (CX + 3, y0 - 6 - top), (CX - 8, y0 - 2 - top), (CX - w + 2, y0 + 7)])
def beanie(c, hair):
    a, b, d = c
    def f(p, o, ey):
        w, y0 = o['wide'], o['y0']; [p.ell(hair, CX + s * (w - 1) - 4, y0 + 10 + i * 5, CX + s * (w - 1) + 4, y0 + 18 + i * 5) for s in (-1, 1) for i in (0, 1)]; [p.ell(hair, x, y0 + 7, x + 7, y0 + 14) for x in range(CX - w + 2, CX + w - 8, 6)]
        p.poly(b, [(CX - w - 2, y0 + 8), (CX - w, y0 - 6), (CX - 14, y0 - 16), (CX + 12, y0 - 17), (CX + w - 1, y0 - 7), (CX + w + 2, y0 + 8)]); p.poly(a, [(CX - w + 1, y0 + 2), (CX - w + 3, y0 - 5), (CX - 13, y0 - 13), (CX - 2, y0 - 14), (CX - 14, y0 - 4), (CX - 16, y0 + 2)]); p.poly(d, [(CX + 12, y0 - 17), (CX + w - 1, y0 - 7), (CX + w + 2, y0 + 8), (CX + w - 9, y0 + 8), (CX + w - 10, y0 - 6)])
        p.poly(a, [(CX - w - 3, y0 + 1), (CX + w - 6, y0 + 1), (CX + w - 6, y0 + 10), (CX - w - 3, y0 + 10)]); p.poly(b, [(CX + w - 12, y0 + 1), (CX + w + 3, y0 + 1), (CX + w + 3, y0 + 10), (CX + w - 12, y0 + 10)]); [p.box(d, x, y0 + 2, 1, 8) for x in range(CX - w, CX + w + 2, 4)]
    return f
def stubble(c):
    def f(p, o, ey, my, clip):
        q = Pic(); [q.box(c, x, y) for y in range(my - 5, o['y1'] + 1) for x in range(CX - o['wide'], CX + o['wide']) if (x + y * 2) % 3 == 0 and not (abs(x - CX) < 9 and my - 2 <= y <= my + 4) and (abs(x - CX) > 12 or y > my - 4)]; p.add(q, clip)
    return f
def bigbeard(c):
    a, b, d = c
    def f(p, o, ey, my, clip):
        w, y1 = o['wide'], o['y1']; m = p.im.copy().crop((CX - 6, my, CX + 7, my + 5)); p.poly(b, [(CX - w - 1, ey + 3), (CX - w + 5, ey + 11), (CX - 12, my - 6), (CX - 2, my - 5), (CX + 3, my - 5), (CX + 12, my - 6), (CX + w - 5, ey + 11), (CX + w + 1, ey + 3), (CX + w, y1 - 6), (CX + 15, y1 + 8), (CX + 4, y1 + 14), (CX - 6, y1 + 14), (CX - 16, y1 + 8), (CX - w, y1 - 6)]); p.poly(d, [(CX + w + 1, ey + 3), (CX + w, y1 - 6), (CX + 15, y1 + 8), (CX + 4, y1 + 14), (CX + 2, y1 + 6), (CX + 16, y1 - 6)])
        for i in range(-20, 14, 5): p.line(a, [(CX + i, my + 6 + (20 - abs(i)) // 6), (CX + i + 2, my + 14 + (20 - abs(i)) // 5)])
        p.im.paste(m, (CX - 6, my)); p.line(a, [(CX - 11, my - 3), (CX - 2, my - 5)], 2); p.line(b, [(CX + 2, my - 5), (CX + 10, my - 3)], 2)
    return f

def tie(*fs): return lambda *a: [f(*a) for f in fs]

def f_ruth(p, o, ey):
    c = ('#c8ccd0', '#959ca6', '#666c7c'); cap_of(p, o, c, 1, 4); y0 = o['y0']; [p.line(c[2], [(CX - 4 + i, y0 - 6), (CX - 20 + i * 2, y0 + 8)]) for i in (0, 7, 14)]; p.line(c[0], [(CX - 8, y0 - 6), (CX - 22, y0 + 6)])
def b_ruth(p, o): p.ell('#666c7c', CX - 5, o['y0'] - 21, CX + 17, o['y0'] - 1); p.ell('#959ca6', CX - 4, o['y0'] - 20, CX + 12, o['y0'] - 5)
def vest(p, o, y, wd): [p.poly(c, [(CX + s * 21, y + 6), (CX + s * 29, y + 8), (CX + s * 28, H), (CX + s * 20, H)]) for s, c in ((-1, '#ffd45a'), (1, '#d08a2c'))]; p.box('#e8ecdc', CX - 38, H - 9, 12, 5); p.box('#a8b0b0', CX + 28, H - 9, 11, 5)
def b_pip(p, o): y0 = o['y0']; p.poly('#2c1c26', [(CX - 27, y0 + 2), (CX + 27, y0 + 2), (CX + 29, y0 + 47), (CX + 15, y0 + 52), (CX - 15, y0 + 52), (CX - 29, y0 + 47)])
def f_pip(p, o, ey):
    c = ('#6a4650', '#40282f', '#2c1c26'); cap_of(p, o, c, 2, 26); y0 = o['y0']; p.poly(c[1], [(CX - 21, y0), (CX + 21, y0), (CX + 21, ey - 7), (CX + 14, ey - 4), (CX + 8, ey - 8), (CX, ey - 5), (CX - 8, ey - 8), (CX - 15, ey - 4), (CX - 21, ey - 7)]); p.poly(c[0], [(CX - 17, y0 - 1), (CX - 3, y0 - 5), (CX + 2, y0 - 5), (CX - 7, y0 + 6), (CX - 16, y0 + 8)]); p.box('#e0564a', CX + 14, y0 + 1, 9, 3); p.box('#ff8a70', CX + 14, y0 + 1, 4, 1)
def f_boyd(p, o, ey):
    y0, w = o['y0'], o['wide']; a, b, d = '#8c6a50', '#64463a', '#42302e'; p.poly(b, [(CX - w - 1, y0 + 8), (CX - w + 1, y0 - 7), (CX - 15, y0 - 15), (CX + 14, y0 - 15), (CX + w - 1, y0 - 7), (CX + w + 1, y0 + 8)]); p.poly(a, [(CX - w + 2, y0 - 4), (CX - 14, y0 - 12), (CX + 1, y0 - 13), (CX - 12, y0 - 2), (CX - w + 3, y0 + 2)])
    for i in range(-w - 2, w + 1, 5): p.ell('#c8a888' if i < 6 else '#927258', CX + i - 2, y0 - 1, CX + i + 8, y0 + 10)
    for s in (-1, 1): p.poly(b if s < 0 else d, [(CX + s * (w - 2), y0 + 7), (CX + s * (w + 7), y0 + 9), (CX + s * (w + 8), y0 + 33), (CX + s * (w + 1), y0 + 36)]); [p.ell('#c8a888' if s < 0 else '#927258', CX + s * (w + 3) - 4, y0 + 8 + i * 6, CX + s * (w + 3) + 4, y0 + 17 + i * 6) for i in range(4)]
def plaid(p, o, y, wd):
    for x in range(CX - wd, CX + wd, 9): p.line('#4c1c2a', [(x, y + 16), (x, H)])
    for yy in range(y + 18, H, 7): p.line('#4c1c2a', [(CX - wd, yy), (CX + wd, yy)])
def f_arne(p, o, ey):
    y0, w = o['y0'], o['wide']; [p.ell('#e4e4dc' if s < 0 else '#b0b4b8', CX + s * w - 6, y0 + 6 + i * 6, CX + s * w + 6, y0 + 17 + i * 6) for s in (-1, 1) for i in (0, 1, 2)]; p.line('#e4e4dc', [(CX - 14, y0 - 1), (CX - 4, y0 - 4), (CX + 8, y0 - 3)], 2)
    for s in (-1, 1): x = CX + s * 11; p.d.ellipse((x - 9, ey - 5, x + 8, ey + 11), outline=hexc('#2c2838'), width=2); p.line('#ffffff', [(x - 5, ey - 2), (x - 2, ey - 4)])
    p.line('#2c2838', [(CX - 3, ey + 1), (CX + 2, ey + 1)], 2)
def scarf(p, o, y, wd): p.poly('#8c3a44', [(CX - 17, y - 8), (CX + 17, y - 8), (CX + 20, y + 4), (CX, y + 10), (CX - 20, y + 4)]); p.line('#b85a5c', [(CX - 16, y - 4), (CX - 2, y + 3), (CX + 8, y + 3)], 2); p.poly('#6a2a3a', [(CX + 4, y + 6), (CX + 15, y + 4), (CX + 17, H), (CX + 7, H)])
def f_mags(p, o, ey):
    y0, w = o['y0'], o['wide']; [p.ell('#f0ece4' if i < 3 else '#b8b4bc', CX - w - 1 + i * 9, y0 - 2 - (i in (1, 2, 3)) * 3, CX - w + 12 + i * 9, y0 + 11) for i in range(5)]; [p.ell('#f0ece4' if s < 0 else '#b8b4bc', CX + s * w - 6, y0 + 7 + i * 7, CX + s * w + 6, y0 + 18 + i * 7) for s in (-1, 1) for i in (0, 1)]
    p.poly('#c8404a', [(CX - w - 1, y0 + 3), (CX - w + 4, y0 - 9), (CX - 6, y0 - 17), (CX + 12, y0 - 16), (CX + w, y0 - 7), (CX + w + 1, y0 + 4), (CX + 10, y0 - 3), (CX - 10, y0 - 3)]); p.poly('#8c2840', [(CX + 12, y0 - 16), (CX + w, y0 - 7), (CX + w + 1, y0 + 4), (CX + 12, y0 - 3)]); p.poly('#e86a60', [(CX - w + 6, y0 - 7), (CX - 6, y0 - 14), (CX + 1, y0 - 14), (CX - 11, y0 - 6)]); p.ell('#c8404a', CX + 9, y0 - 24, CX + 21, y0 - 13); p.ell('#8c2840', CX + 19, y0 - 21, CX + 29, y0 - 11)
    for s in (-1, 1): p.ell('#ffd45a', CX + s * w - 2, ey + 10, CX + s * w + 3, ey + 15)
def apron(p, o, y, wd): p.poly('#e4dccc', [(CX - 18, y + 16), (CX + 18, y + 16), (CX + 20, H), (CX - 20, H)]); p.poly('#b4a8a4', [(CX + 11, y + 16), (CX + 18, y + 16), (CX + 20, H), (CX + 12, H)]); p.line('#e4dccc', [(CX - 17, y + 16), (CX - 13, y + 1)], 3); p.line('#b4a8a4', [(CX + 17, y + 16), (CX + 13, y + 1)], 3)
def tache(c, d):
    def f(p, o, ey, my, clip): p.poly(c, [(CX - 11, my - 1), (CX - 7, my - 6), (CX, my - 5), (CX + 6, my - 6), (CX + 11, my - 1), (CX + 6, my - 2), (CX, my - 2), (CX - 6, my - 2)]); p.poly(d, [(CX + 1, my - 5), (CX + 6, my - 6), (CX + 11, my - 1), (CX + 5, my - 2)]); stubble(o['stub'])(p, o, ey, my, clip)
    return f
def short(c, part=1):
    def f(p, o, ey): cap_of(p, o, c, 1, 2); y0 = o['y0']; p.poly(c[1], [(CX - 20, y0 - 2), (CX + 18, y0 - 3), (CX + 21, y0 + 9), (CX + 9, y0 + 5), (CX - 6 * part, y0 + 11), (CX - 21, y0 + 11)]); p.line(c[0], [(CX - 16, y0 + 3), (CX - 2, y0 - 4)], 2); p.line(c[2], [(CX - 9, y0 + 8), (CX + 6, y0)])
    return f
def headset(p, o, ey): y0, w = o['y0'], o['wide']; p.d.arc((CX - w - 3, y0 - 13, CX + w + 3, y0 + 50), 185, 355, fill=hexc('#3a3448'), width=3); [p.d.rounded_rectangle((CX + s * (w + 2) - 5, ey - 5, CX + s * (w + 2) + 5, ey + 13), 3, fill=hexc(c)) for s, c in ((-1, '#5c546c'), (1, '#3a3448'))]; p.line('#3a3448', [(CX - w - 2, ey + 12), (CX - w + 4, ey + 24), (CX - 11, ey + 25)], 2); p.ell('#d9584a', CX - 13, ey + 23, CX - 8, ey + 28)
def curls(c):
    def f(p, o, ey):
        y0, w = o['y0'], o['wide']
        for i, x in enumerate(range(CX - w - 2, CX + w - 5, 7)): p.ell(c[1] if i < 5 else c[2], x, y0 - 9 + abs(i - 3), x + 11, y0 + 8 + (i % 2) * 3); p.box(c[0], x + 3, y0 - 5 + abs(i - 3), 3, 1)
        for s in (-1, 1): p.ell(c[1] if s < 0 else c[2], CX + s * w - 5, y0 + 4, CX + s * w + 5, y0 + 19)
    return f
def b_nell(p, o): y0 = o['y0']; p.poly('#4a3434', [(CX - 24, y0), (CX + 24, y0), (CX + 31, y0 + 66), (CX + 14, y0 + 74), (CX - 14, y0 + 74), (CX - 31, y0 + 66)]); [p.line('#765450', [(CX - 25 - i, y0 + 24), (CX - 27 - i // 2, y0 + 64)]) for i in (0, 3)]
def f_nell(p, o, ey): c = ('#8a6a60', '#5e4440', '#3e2c30'); cap_of(p, o, c, 1, 26); y0 = o['y0']; p.poly(c[1], [(CX, y0 - 6), (CX + 20, y0), (CX + 24, y0 + 22), (CX + 14, y0 + 7)]); p.poly(c[1], [(CX, y0 - 6), (CX - 20, y0), (CX - 24, y0 + 24), (CX - 13, y0 + 7)]); [p.box('#eef6f6', CX + x, y0 + y, 3, 1) for x, y in ((-14, -4), (-4, -7), (9, -5), (-20, 6), (17, 4))]

def man(**k): return dict(dict(top=21, wide=24, jaw=13, y0=26, y1=78, skin='olive'), **k)
CAST = {
    'idris': man(skin='brown', brow='#1c1218', iris='#4a2c1c', wear=coat(('#7a9468', '#54704e', '#3a4e40'), '#d8c8a8', ('#7a9468', '#3a4e40'), fur('#d8c0a0', '#9c8068')), front=beanie(('#f09a4c', '#cc6c34', '#8e4430'), '#241820'), beard=stubble('#4a2a22')),
    'ruth': man(skin='olive', old=1, top=20, wide=23, jaw=12, lid=0, browh=2, brow='#6a6470', iris='#4a5a4a', closed=1, back=b_ruth, front=f_ruth, wear=coat(('#4c6488', '#34466a', '#22304e'), '#c8ccd0', ('#4c6488', '#22304e'), vest)),
    'pip': man(skin='olive', top=20, wide=23, jaw=9, y0=36, y1=82, eye=2, nose=4, mouth=-2, neck=7, body=30, brow='#3a242c', browh=1, iris='#6a4226', closed=1, blush='#dc9474', back=b_pip, front=f_pip, wear=coat(('#f0c050', '#cc8c34', '#966028'), '#cc8c34', ('#f0c050', '#cc8c34'))),
    'boyd': man(skin='pink', top=23, wide=27, jaw=17, neck=16, body=52, browh=3, brow='#7c3c24', iris='#4a6a80', nose=7, lid=1, wear=coat(('#b04444', '#843038', '#5c2030'), '#3a3040', ('#b04444', '#5c2030'), plaid), front=f_boyd, beard=bigbeard(('#e08a4c', '#b45c34', '#7c3c2c'))),
    'arne': man(skin='pale', old=1, top=19, wide=21, jaw=10, neck=9, body=38, iris='#5a7890', brow='#c8c8c4', nose=6, wear=coat(('#f0ece4', '#c8ccd0', '#8c94a4'), '#7c94a4', ('#f0ece4', '#a0a8b4'), scarf), front=f_arne),
    'mags': man(skin='dark', old=1, top=21, wide=24, jaw=14, body=42, lid=1, iris='#3a2018', brow='#c8c0c0', wear=coat(('#7c5c94', '#5a4074', '#3c2c54'), '#5a4074', ('#7c5c94', '#3c2c54'), apron), front=f_mags),
    'corin': man(skin='tan', top=21, wide=24, jaw=14, body=50, lid=1, iris='#6a5a3a', brow='#4a3a34', stub='#7a5444', wear=coat(('#8c8c60', '#646848', '#444a38'), '#3e5a78', ('#8c8c60', '#444a38')), front=short(('#8a7260', '#5e4c44', '#403438'), 0), beard=tache('#5e4c44', '#403438')),
    'caleb': man(skin='greybrown', dead=1, brow='#241c28', lid=1, wear=coat(('#a8a090', '#7c7670', '#565258'), '#c8c0b0', ('#a8a090', '#565258')), front=curls(('#4a4048', '#2c2430', '#1e1824'))),
    'nell': man(skin='grey', dead=1, top=20, wide=22, jaw=10, neck=9, body=38, lid=1, brow='#4a3838', back=b_nell, front=f_nell, wear=coat(('#5c9cd4', '#3870b0', '#264c84'), '#e0e0d8', ('#5c9cd4', '#264c84'))),
    'casey': man(skin='pale', top=20, wide=23, jaw=12, neck=10, body=40, brow='#5a3a30', iris='#4a7a6a', front=tie(short(('#b0764c', '#7c4a38', '#54302e')), headset), wear=coat(('#6c8c8c', '#4a686e', '#324a54'), '#e4dccc', ('#6c8c8c', '#324a54'))),
}
CAST['caseydead'] = dict(CAST['casey'], skin='grey', dead=1, lid=1, front=short(('#8a7468', '#5c4844', '#40343a')))
CAST['ruthdead'] = dict(CAST['ruth'], skin='grey', dead=1, lid=1)
CAST['nellwoke'] = dict(CAST['nell'], skin='pale', dead=0, iris='#4a7a6a', blush='#e0988a')
CAST['calebwoke'] = dict(CAST['caleb'], skin='brown', dead=0, iris='#4a2c1c')

def people(): return {n: [face(o, m) for m in MOODS] for n, o in CAST.items()}
if __name__ == '__main__':
    import sys
    P = people(); sheet = Image.new('RGBA', (W * 7 + 0, H * 4), (62, 74, 96, 255)); order = [(n, i % 5) for i, n in enumerate(P)] + [(n, m) for n, m in (('idris', 1), ('ruth', 3), ('pip', 2), ('boyd', 2), ('arne', 4), ('mags', 1), ('corin', 2), ('pip', 4), ('ruth', 2), ('idris', 2), ('boyd', 3), ('casey', 4), ('mags', 3), ('caleb', 1))]
    for i, (n, m) in enumerate(order[:28]): im = P[n][m]; sheet.alpha_composite(im, (i % 7 * W, i // 7 * H))
    sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST).save(sys.argv[1])
