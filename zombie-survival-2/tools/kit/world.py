"""The world: skies, tree lines, ground, buildings and props, drawn pixel by pixel.
props() returns {name: [frame, ...]}, layers() returns {name: (w, h, frame)}. A frame is {(x, y): '#rrggbb'}."""
import math, random
INK = '#160f1c'
rgb = lambda c: [int(c[i:i + 2], 16) for i in (1, 3, 5)]
def mix(a, b, t): return '#' + ''.join('%02x' % round(p + (q - p) * t) for p, q in zip(rgb(a), rgb(b)))
BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
def by(x, y): return (BAYER[(y % 4) * 4 + x % 4] + .5) / 16

class Px(dict):
    def dot(s, x, y, c):
        if c: s[int(x), int(y)] = c
    def rect(s, x, y, w, h, c):
        for j in range(int(y), int(y + h)):
            for i in range(int(x), int(x + w)): s[i, j] = c
        return s
    def box(s, x, y, w, h, c, hi=None, lo=None):
        """A panel with a lit top and left edge and a shaded bottom and right edge."""
        s.rect(x, y, w, h, c); hi = hi or mix(c, '#fff0d0', .28); lo = lo or mix(c, INK, .4)
        s.rect(x, y, w, 1, hi); s.rect(x, y, 1, h, hi); s.rect(x, y + h - 1, w, 1, lo); s.rect(x + w - 1, y, 1, h, lo); return s
    def line(s, x0, y0, x1, y1, c, w=1):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(int(n) + 1): s.rect(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), w, w, c)
        return s
    def oval(s, cx, cy, rx, ry, c, lit=None, dark=None):
        for y in range(int(cy - ry), int(cy + ry) + 1):
            for x in range(int(cx - rx), int(cx + rx) + 1):
                if ((x - cx) / (rx + .3)) ** 2 + ((y - cy) / (ry + .3)) ** 2 <= 1:
                    k = c
                    if lit and ((x - cx + rx * .35) / rx) ** 2 + ((y - cy + ry * .4) / ry) ** 2 < .35: k = lit
                    if dark and ((x - cx + rx * .3) / rx) ** 2 + ((y - cy + ry * .35) / ry) ** 2 > 1: k = dark
                    s[x, y] = k
        return s
    def art(s, x, y, rows, pal):
        for j, r in enumerate(rows.strip('\n').split('\n')):
            for i, ch in enumerate(r):
                if ch in pal: s[x + i, y + j] = pal[ch]
        return s
    def speck(s, x, y, w, h, c, k, seed=1):
        r = random.Random(seed)
        for _ in range(int(w * h * k)):
            p = (x + r.randrange(int(w)), y + r.randrange(int(h)))
            if p in s: s[p] = c
        return s
    def ink(s, c=INK):
        for x, y in list(s):
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)): s.setdefault(q, c)
        return s
    def on(s, o, dx=0, dy=0):
        for (x, y), c in o.items(): s[x + dx, y + dy] = c
        return s
def trim(p):
    x0, y0 = min(x for x, _ in p), min(y for _, y in p); return Px({(x - x0, y - y0): c for (x, y), c in p.items()})

WOOD, WOODD, WOODL = '#7a4c38', '#4e2f2c', '#a87250'
STEEL, STEELD, STEELL = '#6c7a86', '#434d5c', '#a3b2b8'
LEAF = ('#17302f', '#24504a', '#3b7a5c', '#6ea873')

# ---------------------------------------------------------------- trees and forest props
def pine(h, w, seed, col=LEAF, trunk=(WOODD, WOOD), ink=True):
    r = random.Random(seed); p = Px(); cx = 0; tiers = max(3, h // 15); top = 0; foot = h - max(5, h // 9)
    p.rect(cx - max(1, w // 14), foot - 4, max(2, w // 7), h - foot + 4, trunk[0]); p.rect(cx, foot - 4, max(1, w // 14), h - foot + 4, trunk[1])
    for t in range(tiers - 1, -1, -1):
        y0 = top + (foot - top) * t / tiers * .92; y1 = top + (foot - top) * (t + 1) / tiers + 4; half = w / 2 * (.3 + .7 * (t + 1) / tiers)
        for y in range(int(y0), int(y1)):
            k = max(0, (y - y0) / (y1 - y0)); a = half * k ** .85; L = a + r.random() * 2.2; R = a + r.random() * 2.2
            if k > .8: L -= r.random() * 4; R -= r.random() * 4
            for x in range(int(-L), int(R) + 1):
                side = x / (a + 1); v = side * .6 + (1 - k) * .75 + r.random() * .22; c = col[0] if k > .82 or v < -.02 else col[1] if v < .62 else col[2] if v < .98 or len(col) < 4 else col[3]
                p[cx + x, y] = c
    return trim(p.ink() if ink else p)
def dead_tree(h=112, seed=3, w=9):
    p = Px(); r = random.Random(seed)
    def limb(x, y, dx, dy, n, t):
        for i in range(n):
            p.rect(round(x), round(y), max(1, round(t)), max(1, round(t)), WOODD if i % 5 else '#3a2329'); p.dot(round(x) + max(1, round(t)) - 1, round(y), WOOD); x += dx; y += dy; dx += (r.random() - .5) * .16; t *= .965
            if n > 12 and i == n // 2: limb(x, y, -dx * .8, dy, n // 2, t * .7)
    p.rect(-w // 2, 20, w, h - 20, WOODD); p.rect(w // 2 - 3, 20, 3, h - 20, WOOD); p.rect(-w // 2, 20, 2, h - 20, '#3a2329')
    for i in range(16): p.rect(-w // 2 + r.randrange(w - 1), 24 + r.randrange(h - 30), 1, 3 + r.randrange(6), '#3a2329')
    for i in range(6): p.line(-w // 2 - i // 2, h - 6 + i, w // 2 + i // 2 + 1, h - 6 + i, WOODD)
    limb(-2, 24, -.7, -.9, 24, 4); limb(1, 24, .6, -1, 26, 4); limb(-3, 44, -1, -.35, 18, 3); limb(3, 56, 1, -.4, 16, 3); return trim(p.ink())
def bush(shake=0, seed=2):
    p = Px(); r = random.Random(seed)
    for cx, cy, a, b in ((9, 15, 9, 7), (30, 15, 9, 7), (19, 11, 12, 10)): p.oval(cx + (shake if cy < 14 else 0), cy, a, b, LEAF[1], LEAF[2], LEAF[0])
    p.speck(0, 0, 42, 24, LEAF[3], .06, seed).speck(0, 6, 42, 18, LEAF[0], .1, 5)
    for x in (8, 22, 31): p.rect(x, 12, 2, 2, '#c8475a')
    return p.ink()
def rock(w, h, seed, gap=False):
    r = random.Random(seed); p = Px(); tops = [0] * w; y = h * .5
    for x in range(w):
        e = min(x, w - 1 - x); lim = max(0, h - e * 2.6); y += (r.random() - .5) * 5; y = max(0, min(h * .45, y)); tops[x] = int(max(lim, y // 4 * 4))
    for x in range(w):
        for y in range(tops[x], h):
            d = y - tops[x]; v = (x * 7 + (y // 9) * 23) // 13 % 4; c = '#8b8296' if d < 2 else '#6c6479' if d < 6 or v == 1 else '#544d63' if v else '#3f3950'
            if by(x, y) < (d - h * .55) / h: c = '#332d44'
            p[x, y] = c
    for _ in range(w * h // 260):
        x, y = r.randrange(4, w - 6), r.randrange(6, h - 4)
        if y > tops[x] + 5: p.line(x, y, x + r.randrange(3, 8), y + r.randrange(-2, 4), '#332d44')
    if gap:
        for y in range(h - 44, h):
            k = (y - h + 44) / 44; a = 3 + 9 * k ** .4 + (y // 5 % 2)
            for x in range(int(w / 2 - a), int(w / 2 + a)): p[x, y] = '#0e0914' if x > w / 2 - a + 2 else '#2a2438'
    for x in range(2, w - 2):
        if r.random() < .5: p.rect(x, tops[x] - 1, 1, 2, LEAF[2])
    return p.ink()
def nest(): p = Px(); [p.line(r.randrange(0, 34), 3 + r.randrange(4), 4 + r.randrange(34), 3 + r.randrange(4), c) for r in [random.Random(4)] for c in ['#5b3a34', '#8a5a40', '#b07a50'] * 6]; return p
def jacket(): return Px().art(0, 0, """
......BBBB........
...BBBbbbBBBB.....
..BBbbbbbbbbBBB...
.BbbblbbbbWWbbBBB.
BbbbbblbbbWWbbbbBB
BBBBbbbbBBBBBBbbB.""", dict(B='#2d4a63', b='#46708a', l='#7ba6b4', W='#f4e8cf')).ink()
def tracks(): p = Px(); [p.rect(x, y, 5, 2, '#2a1b28').rect(x + 6, y, 2, 2, '#2a1b28') for x, y in ((0, 3), (12, 0), (24, 3), (36, 0))]; return p.line(48, 4, 60, 4, '#2a1b28').line(64, 1, 74, 1, '#2a1b28')
def logs():
    p = Px()
    for x, y in ((0, 16), (15, 16), (30, 16), (8, 8), (23, 8), (15, 0)): p.oval(x + 7, y + 7, 7, 7, WOOD, None, WOODD).oval(x + 7, y + 7, 4, 4, WOODL).oval(x + 7, y + 7, 2, 2, WOOD)
    return p.rect(2, 22, 42, 1, WOODD).ink()
def machete_tree():
    p = dead_tree(118, 8, 13); cx = 62; w = max(x for x, _ in p); mid = [x for x, y in p if y == 90]; cx = (min(mid) + max(mid)) // 2; q = Px()
    for i in range(6): q.rect(cx - 4 + i * 2 % 9, 96 + i % 2 * 3, 1, 3, '#e8c79a')
    q.art(cx + 1, 78, """
...............
gggggggg.......
wwwwwwwwggnnnNn
wwwwwwwwwgnnNnn
GgggggggGG.....""", dict(g='#a9b4b8', w='#f2f6ee', G=STEELD, n='#b04a3a', N='#7c2c35')); return p.on(q.ink())
def sign():
    p = Px().rect(13, 12, 4, 26, WOODD).rect(15, 12, 2, 26, WOOD).box(0, 0, 32, 13, WOODL, None, WOOD); [p.rect(x, 4, 5, 1, WOODD).rect(x + 1, 8, 4, 1, WOODD) for x in (4, 11, 18)]; return p.line(25, 3, 28, 6, WOODD).line(28, 6, 25, 9, WOODD).ink()
def grave():
    p = Px(); [p.rect(3 - (y > 3), y, 20 + 2 * (y > 3), 1, '#7a7288') for y in range(0, 30)]; p.rect(2, 4, 3, 26, '#a49bb0').rect(5, 0, 14, 2, '#a49bb0').rect(21, 3, 3, 27, '#544d63')
    p.rect(12, 8, 2, 10, '#443c55').rect(9, 11, 8, 2, '#443c55').rect(7, 22, 12, 1, '#544d63').rect(9, 25, 8, 1, '#544d63').oval(13, 31, 18, 4, '#5b3a34', '#7a4c38'); [p.rect(x, 26, 1, 4, LEAF[2]) for x in (1, 4, 23, 25)]; return trim(p.ink())

# ---------------------------------------------------------------- the river
def boat():
    p = Px()
    for y in range(12):
        a = y * .9 if y > 2 else 0; p.rect(a, y + 4, 62 - a * 2, 1, WOOD if y < 9 else WOODD)
        if y % 4 == 3: p.rect(a, y + 4, 62 - a * 2, 1, WOODD)
    p.rect(-1, 2, 64, 3, WOODL).rect(-1, 4, 64, 1, WOODD).rect(14, 1, 6, 2, WOODL).rect(38, 1, 6, 2, WOODL).rect(8, 8, 9, 1, WOODL).rect(30, 12, 12, 1, WOODL); return trim(p.ink())
def reeds():
    p = Px(); r = random.Random(3)
    for i in range(15):
        x = 3 + i * 3; h = 16 + r.randrange(16); p.line(x, 36, x + r.randrange(-3, 4), 36 - h, LEAF[2 if i % 2 else 1]); p.rect(x + r.randrange(-2, 3), 34 - h, 2, 6, '#8a5a40')
    return p.on(Px().box(16, 25, 20, 12, '#d5624f').rect(16, 25, 20, 4, '#f4e8cf').rect(24, 27, 4, 3, STEELD).ink())
def jetty():
    p = Px(); [p.rect(x, 4, 4, 22, WOODD).rect(x + 2, 4, 1, 22, WOOD) for x in (4, 34, 64)]; [p.box(x, 0, 12, 5, WOODL, None, WOOD) for x in range(0, 72, 12)]; return p.ink()

# ---------------------------------------------------------------- road, bus, house
def windows(p, xs, y, w, h, lit=None):
    for i, x in enumerate(xs):
        c = '#23364c' if not lit else lit; p.rect(x - 1, y - 1, w + 2, h + 2, '#2a2438').rect(x, y, w, h, c).rect(x, y, w, 2, mix(c, '#ffffff', .12))
        for k in range(4): p.line(x + 3 + k, y + h - 3, x + 3 + k + 5, y + 3, mix(c, '#cfe6ea', .35))
def bus():
    p = Px(); W = 172
    p.rect(3, 2, W - 6, 58, '#ece0cc').rect(0, 6, W, 52, '#ece0cc').rect(6, 0, W - 14, 3, '#fff6e2').rect(0, 48, W, 12, '#b5483f').rect(0, 38, W, 10, '#d8604c').rect(0, 38, W, 1, '#f08a6c').rect(0, 57, W, 3, '#7c2c35').rect(0, 34, W, 2, '#b9a794')
    for x in range(0, W): 
        if by(x, 0) < .5 and x < 120: p.dot(x, 33, '#cfc0ac')
    windows(p, (8, 31, 54, 77, 100), 10, 19, 19); p.line(60, 14, 68, 24, '#dfeef0').line(68, 24, 62, 27, '#dfeef0')
    p.rect(124, 6, 24, 54, '#2a2438').rect(126, 8, 20, 52, '#171022').rect(126, 8, 3, 52, STEEL).rect(143, 8, 3, 52, STEEL).rect(126, 50, 20, 4, STEELD).rect(126, 56, 20, 4, STEEL)
    p.rect(152, 9, 20, 22, '#2a2438').rect(154, 11, 18, 19, '#23364c').line(158, 26, 166, 13, '#7f9fb0').line(160, 26, 168, 13, '#7f9fb0')
    p.rect(150, 1, 18, 7, '#171022').art(152, 2, """
.o.ooo.ooo
oo.o.o.o.o
.o.o.o.ooo
.o.o.o.o.o
.o.ooo.ooo""", dict(o='#ffc85a'))
    p.rect(167, 44, 5, 6, '#ffe9a8').rect(0, 44, 3, 6, '#ff7a5a').art(20, 41, """
ww..www..www
.w..w.w..w.w
.w..w.w..www
.w..w.w..w.w
www.www..www""", dict(w='#fff0d8')); p.rect(100, 34, 4, 9, '#7c1f2a').rect(105, 33, 2, 6, '#7c1f2a').rect(98, 33, 5, 3, '#7c1f2a')
    for cx in (32, 108): p.oval(cx, 60, 13, 12, '#2a2438').oval(cx, 61, 10, 10, '#1b1422').oval(cx, 61, 5, 5, STEEL, STEELL, STEELD).oval(cx, 61, 1, 1, INK)
    return p.ink()
def house():
    p = Px(); W = 158
    for y in range(44, 104): p.rect(8, y, W - 16, 1, '#8d6a5b' if (y % 6) else '#5c4145')
    for y in range(45, 104, 6): p.rect(8, y, W - 16, 1, '#a88470')
    p.rect(8, 44, 3, 60, '#c7a588').rect(W - 11, 44, 3, 60, '#5c4145').speck(8, 50, 142, 50, '#74534d', .02)
    for y in range(6, 46):
        a = max(0, (46 - y) * .72 - 4); row = (y // 5) % 2 * 5; p.rect(a, y, W - 2 * a, 1, '#5a3550')
        for x in range(int(a), int(W - a)): 
            if y % 5 == 0: p.dot(x, y, '#3d2440')
            elif (x + row) % 10 == 0: p.dot(x, y, '#462a48')
            elif y % 5 == 1: p.dot(x, y, '#7a4c68')
    p.rect(0, 45, W, 3, '#2f1d33').rect(112, 0, 14, 26, '#7a4a48').rect(110, 0, 18, 4, '#9a645a'); [p.rect(112 + (y // 4 % 2) * 5, y, 1, 3, '#55333a') for y in range(5, 25, 4)]
    p.rect(20, 60, 30, 26, '#2f1d33').rect(22, 62, 26, 22, '#ffc85a').rect(22, 62, 26, 7, '#ffe9a8').rect(34, 62, 2, 22, '#5c4145').rect(22, 72, 26, 2, '#5c4145').rect(18, 86, 34, 3, '#c7a588')
    p.rect(104, 60, 30, 26, '#2f1d33').rect(106, 62, 26, 22, '#23364c').line(104, 62, 132, 80, WOODL, 3).line(104, 80, 132, 62, WOOD, 3)
    p.rect(64, 58, 26, 46, '#2f1d33').rect(66, 60, 22, 44, '#4a7a78').rect(66, 60, 22, 1, '#7fb0a4').rect(69, 64, 7, 14, '#35595c').rect(78, 64, 7, 14, '#35595c').rect(69, 82, 16, 16, '#35595c').oval(84, 82, 1, 1, '#ffc85a').rect(58, 104, 38, 4, '#8b8296')
    p.box(58, 50, 38, 6, '#5a3550'); return p.ink()
def climbpath():
    p = rock(70, 78, 21); [p.box(20 + i * 3, 66 - i * 11, 18, 4, WOODL, None, WOOD) for i in range(6)]; p.line(18, 72, 34, 6, '#d9b98a').line(40, 72, 54, 6, '#d9b98a'); return p.ink()
def fence():
    p = Px(); [p.rect(x, 0, 4, 26, WOODD).rect(x + 2, 0, 2, 26, WOOD).rect(x, 0, 4, 1, WOODL) for x in (4, 44)]; [p.rect(0, y, 64, 3, WOOD).rect(0, y, 64, 1, WOODL) for y in (6, 15)]; return p.ink()
def grass(seed, w=48, h=22, cols=None):
    p = Px(); r = random.Random(seed); cols = cols or ('#4b5a3e', '#6f7d4c', '#a39a5c')
    for i in range(w): x = r.randrange(w); k = r.randrange(h // 2, h); p.line(x, h, x + r.randrange(-3, 4), h - k, cols[r.randrange(3)])
    return Px({q: c for q, c in p.items() if q[0] >= -3})
def ditch(): p = Px(); [p.rect(abs(y - 0) * 1.5, y, 90 - y * 3, 1, '#0f0a16' if y > 2 else '#2c2030') for y in range(12)]; return p

# ---------------------------------------------------------------- insides
def steel_door(open_=False):
    p = Px().rect(0, 0, 40, 60, '#332d44').box(3, 3, 34, 57, STEEL, STEELL, STEELD)
    if open_: return p.rect(5, 5, 30, 55, '#0e0914').box(3, 3, 8, 57, STEEL, STEELL, STEELD).ink()
    [p.oval(x, y, 1, 1, STEELL) for x in (7, 32) for y in (8, 30, 54)]; return p.rect(6, 18, 28, 2, STEELD).rect(6, 42, 28, 2, STEELD).box(12, 26, 4, 12, STEELL).speck(4, 4, 32, 54, STEELD, .03).box(24, 24, 9, 14, '#2a2438').rect(25, 25, 7, 3, '#7fe0a8').art(25, 30, "w.w.w\n.....\nw.w.w\n.....\nw.w.w", dict(w='#cfc6d8')).ink()
def chalk(): return Px().art(0, 0, """
..w.w.........................
..w.w.....wwww.ww.wwwww.www...
..w.w.........................
.wwwww....ww.wwwwww.ww.wwww...
.w.w.w........................
.wwwww....wwwww.www.wwwwww....
..www.........................
.wwwww....www.wwww.ww.........
.w...w........................
.wwwww.............ww.www.....""", dict(w='#d8d0dc'))
def pack(): return Px().box(2, 6, 18, 16, '#5f7a4c').box(5, 0, 12, 8, '#7f9a5c').box(5, 12, 12, 8, '#4b6340').rect(10, 13, 2, 3, '#ffc85a').rect(0, 9, 3, 10, '#3f5336').ink()
def blanket(): return Px().box(0, 5, 46, 7, '#8c3d58').rect(2, 7, 42, 1, '#d9688a').rect(2, 10, 42, 1, '#d9688a').box(0, 1, 12, 7, '#d8d0dc').ink()
def shelf(seed, w=46, h=62):
    r = random.Random(seed); p = Px().box(0, 0, w, h, WOODD, WOOD, '#2f1d28').rect(3, 3, w - 6, h - 6, '#2a1a26'); rows = 4
    for k in range(rows):
        y = 3 + (k + 1) * (h - 6) // rows; x = 5
        while x < w - 9:
            t = r.randrange(4); c = r.choice(['#c8503f', '#e0a040', '#5f9a68', '#4f86a0', '#d8c8a8', '#b06a90'])
            if t < 2: p.box(x, y - 9, 6, 8, c).rect(x + 1, y - 7, 4, 3, '#f4e8cf'); x += 7
            elif t == 2: p.box(x, y - 11, 9, 10, '#a87a50').rect(x + 3, y - 11, 3, 10, '#d5a870'); x += 10
            else: p.rect(x + 1, y - 11, 2, 2, '#e8f2f2').box(x, y - 9, 4, 8, '#7fb8c8'); x += 6
        p.rect(3, y - 1, w - 6, 2, WOOD)
    return p.ink()
def fridge(): return Px().box(0, 0, 26, 42, '#d5dbd6', None, '#8a979c').rect(1, 14, 24, 1, '#8a979c').rect(3, 5, 2, 7, '#8a979c').rect(3, 18, 2, 10, '#8a979c').rect(15, 5, 6, 5, '#fff0d8').rect(17, 6, 2, 3, '#d2332e').rect(19, 36, 3, 2, '#7fe0a8').ink()
def bunk(): return Px().rect(0, 0, 3, 44, STEELD).rect(55, 0, 3, 44, STEELD).box(0, 10, 58, 5, '#7f9a5c').box(3, 6, 12, 5, '#e8e0d0').box(0, 32, 58, 5, '#7f9a5c').box(3, 28, 12, 5, '#e8e0d0').ink()
def seat(c='#c5503f'):
    d, l = mix(c, INK, .38), mix(c, '#ffe0b0', .3); return Px().box(0, 0, 9, 26, c, l, d).box(6, 18, 20, 9, c, l, d).rect(1, 3, 2, 18, l).rect(9, 27, 3, 9, STEELD).rect(20, 27, 3, 9, STEELD).rect(0, 0, 9, 3, '#e8dcc8').ink()
def ivstand(): return Px().rect(6, 4, 1, 40, STEELL).rect(2, 3, 9, 1, STEELL).box(0, 5, 5, 10, '#b8d8d0').rect(1, 10, 3, 4, '#e8a0a0').rect(2, 44, 9, 1, STEEL).ink()
def coat_seat(): return seat().on(Px().art(1, 5, """
.wwwww.........
wwwwwww........
wwrrwwww.......
wwrrrwwwww.....
wwwrwwwwwwwwww.
wWwwwwwwrrwwwww
wWwwwwwrrrwwwWw
wWwwWwwwrwwwWww
.WWWWWWWWWWWWW.""", dict(w='#f4eee0', W='#b9b0b4', r='#a02530')).ink())
def cake_seat(): return seat().on(Px().art(11, 11, """
.yyyyyyyy.
ylllllllly
yyyyyyyyyY
.YYYYYYYY.""", dict(y='#f6c35a', l='#ffe9a8', Y='#c0803a')).ink())
def cab(): return Px().box(0, 24, 44, 28, '#3d4558').rect(2, 26, 40, 4, '#2a2f40').box(6, 32, 18, 12, '#171022').rect(8, 34, 14, 4, '#7fe0a8').rect(8, 35, 3, 1, '#ffc85a').oval(12, 41, 1, 1, '#d8604c').oval(18, 41, 1, 1, STEELL).line(30, 24, 22, 10, STEELL, 2).oval(20, 12, 3, 9, '#2a2438').oval(20, 12, 1, 6, '#54607a').ink()
def firstaid(): return Px().box(0, 0, 18, 15, '#eee6da').rect(7, 3, 4, 9, '#d2332e').rect(4, 5, 10, 4, '#d2332e').ink()
def table():
    p = Px().rect(4, 22, 4, 20, WOODD).rect(48, 22, 4, 20, WOODD).box(0, 17, 56, 6, WOODL, None, WOOD); return p.rect(25, 13, 8, 4, '#c88a40').rect(27, 11, 4, 2, '#8a5a30').rect(26, 4, 6, 8, '#fff0c0').rect(27, 5, 4, 6, '#ffd36b').rect(28, 6, 2, 4, '#fff8e0').rect(27, 1, 4, 3, '#d8c8a8').box(8, 13, 7, 4, '#d8d0dc').ink()
def closet():
    p = Px().box(0, 0, 44, 66, WOOD, WOODL, WOODD).rect(4, 4, 36, 62, '#1b1220').rect(4, 9, 36, 1, STEELL)
    for x, c in ((6, '#46708a'), (13, '#8c3d58'), (20, '#5f7a4c')): p.box(x, 11, 7, 28, c).rect(x + 3, 9, 1, 2, STEELL)
    p.rect(8, 56, 7, 8, '#6b4a3a').rect(8, 61, 10, 4, '#6b4a3a').rect(33, 16, 2, 34, STEELL).rect(35, 16, 1, 34, STEELD).rect(32, 46, 5, 16, '#a86a40').rect(33, 42, 3, 5, '#6b3f30'); return p.ink()
def photo(): return Px().box(0, 0, 21, 17, '#c89a50', '#ffd98a', '#7a5a30').rect(2, 2, 17, 13, '#9fc6c0').rect(2, 10, 17, 5, '#6f9a68').rect(4, 6, 4, 8, '#6e5a42').rect(4, 4, 4, 3, '#d9987a').rect(4, 3, 4, 1, '#f0782f').rect(12, 6, 4, 8, '#3b7d73').rect(12, 4, 4, 3, '#a8705a').rect(12, 3, 4, 1, '#2b1c26').rect(9, 9, 3, 5, '#d9688a').rect(9, 7, 3, 2, '#a8705a').ink()
def oar(): return Px().rect(3, 0, 3, 5, STEEL).rect(58, 0, 3, 5, STEEL).rect(0, 4, 46, 3, WOODL).rect(0, 6, 46, 1, WOOD).box(46, 2, 20, 8, '#d9b98a', None, WOOD).ink()
def door(c='#4a7a78'): d = mix(c, INK, .35); return Px().rect(0, 0, 32, 58, WOODD).box(3, 3, 26, 55, c).rect(7, 8, 8, 18, d).rect(17, 8, 8, 18, d).rect(7, 32, 18, 20, d).oval(25, 30, 1, 1, '#ffc85a').ink()
def window(): return Px().rect(0, 0, 38, 32, WOODD).rect(3, 3, 32, 26, '#1b2a48').rect(18, 3, 2, 26, WOOD).rect(3, 15, 32, 2, WOOD).oval(27, 9, 3, 3, '#f4e8cf').rect(0, 0, 9, 32, '#8c3d58').rect(29, 0, 9, 32, '#8c3d58').rect(2, 0, 1, 32, '#d9688a').rect(6, 0, 1, 32, '#5f2a40').rect(31, 0, 1, 32, '#d9688a').rect(35, 0, 1, 32, '#5f2a40').ink()
def stairs(): p = Px(); [p.rect(0, 60 - i * 10, 60 - i * 9, 10, '#4a3a40').rect(0, 60 - i * 10, 60 - i * 9, 2, '#8a6a58') for i in range(7)]; return p.ink()
def flareshelf(): return Px().box(0, 12, 34, 4, WOODL, None, WOOD).rect(3, 16, 2, 6, WOOD).rect(28, 16, 2, 6, WOOD).art(9, 2, """
.oooooooooo...
ooooooooooooo.
OOooOOOOOOOO..
.oooO.........
.ooO..........
.OOO..........""", dict(o='#ff8a3a', O='#b8481f')).ink()
def cot(): return Px().box(0, 10, 62, 7, '#8fb0b0').box(2, 6, 14, 6, '#f4eee0').rect(3, 17, 3, 12, STEELD).rect(55, 17, 3, 12, STEELD).box(24, 9, 38, 6, '#5a8a94').ink()
def lamp(): p = Px().line(8, 0, 8, 12, '#2a2438').rect(4, 12, 9, 3, STEELD).rect(5, 15, 7, 7, '#ffe9a8').rect(4, 22, 9, 2, STEELD); return p.ink()

# ---------------------------------------------------------------- smoke, bridge, camp
def fire(k, w=40, h=46):
    p = Px(); r = random.Random(k * 7 + 1)
    for layer, (c, s) in enumerate((('#8e2a2c', 1), ('#e0562e', .84), ('#ffab3d', .6), ('#fff0b0', .32))):
        for x in range(w):
            u = abs(x - w / 2) / (w / 2 * (.55 + .45 * s)); 
            if u >= 1: continue
            top = h * s * (1 - u ** 1.6) * (.62 + .38 * abs(math.sin(x * .42 + k * 1.57))) 
            for y in range(int(h - top), h): p[x, y] = c
    for _ in range(5): p.rect(r.randrange(4, w - 4), r.randrange(0, h // 2), 1, 2, '#ffab3d')
    return p
def pyre():
    p = Px(); r = random.Random(5); cl = ['#6e4450', '#4b5060', '#5b4a3c', '#3f5a5e', '#7a5a3c']
    for i in range(26):
        row = i // 8; x = 4 + (i % 8) * 13 + row * 7; y = 30 - row * 9
        if x > 104 - row * 6: continue
        c = r.choice(cl); p.on(Px().box(x, y, 15, 7, c).oval(x + (17 if i % 2 else -2), y + 3, 3, 3, '#7d8a70', '#a3b48c').ink())
    return p.on(Px().art(-12, 31, """
.sSSSSSSSSwwSSs
SSSSSSSSSwwwSSS
.ssssssssswwss.""", dict(S='#a3b48c', s='#6f8768', w='#f4eee0')).ink())
def body(): return Px().box(0, 5, 22, 7, '#5b4a3c').box(20, 5, 14, 6, '#4b5060').oval(-3, 8, 4, 4, '#6f8768', '#a3b48c').ink()
def bridge_rail():
    p = Px(); [p.rect(x, 0, 4, 26, WOODD).rect(x + 2, 0, 1, 26, WOODL) for x in (0, 32)]; [p.rect(0, y, 64, 3, WOOD).rect(0, y, 64, 1, WOODL) for y in (3, 13)]; return p
def tent(c='#c98a4a', lit=True):
    p = Px(); d, l = mix(c, INK, .35), mix(c, '#fff0c0', .45)
    for y in range(52):
        a = y * .72; p.rect(48 - a, y, 2 * a + 1, 1, c)
        for x in range(int(48 - a), int(48 + a)):
            if x > 48 + a * .35: p[x, y] = d
            elif lit and by(x, y) < 1.05 - math.hypot(x - 44, (y - 40) * 1.1) / 26: p[x, y] = l
    for y in range(18, 52): p.rect(46 - (y - 18) * .24, y, (y - 18) * .5 + 1, 1, '#ffe9a8' if lit and y > 26 else d)
    return p.line(48, 0, 48, 18, d).line(48, 0, 4, 52, l).line(12, 51, 2, 54, '#d8c8a8').line(84, 51, 95, 54, '#d8c8a8').ink()
def floodlight(): return Px().rect(9, 12, 3, 84, STEELD).rect(11, 12, 1, 84, STEELL).line(2, 95, 10, 78, STEELD, 2).line(18, 95, 10, 78, STEELD, 2).box(0, 0, 21, 13, STEELD).rect(2, 2, 8, 9, '#fff8d8').rect(12, 2, 7, 9, '#fff8d8').ink()
def chain():
    p = Px()
    for y in range(6, 60):
        for x in range(64):
            if (x + y) % 6 == 0 or (x - y) % 6 == 0: p[x, y] = '#8d9aa4'
    p.rect(0, 4, 64, 2, STEELL).rect(0, 58, 64, 2, STEEL).rect(0, 0, 3, 64, STEELL).rect(2, 0, 1, 64, STEELD); [p.line(x, 4, x + 4, 0, STEELL) for x in range(6, 62, 8)]; return p
def truck(k=0):
    p = Px(); c, d, l = '#5f7a4c', '#3f5336', '#8aa468'; y0 = k
    p.rect(2, 4 + y0, 92, 46, '#6f7f56'); [p.rect(x, 4 + y0, 2, 46, '#55663f').rect(x + 2, 4 + y0, 1, 46, '#93a272') for x in range(2, 92, 15)]; p.rect(4, 2 + y0, 88, 3, '#93a272').rect(0, 50 + y0, 96, 8, d).rect(0, 50 + y0, 96, 1, l).rect(0, 14 + y0, 12, 36, '#1f1826').rect(2, 38 + y0, 12, 12, c)
    p.rect(96, 20 + y0, 26, 38, c).rect(98, 18 + y0, 22, 3, l).rect(102, 24 + y0, 17, 14, '#23364c').line(106, 36 + y0, 113, 25 + y0, '#9fc6c0').rect(101, 40 + y0, 1, 16, d).rect(104, 43 + y0, 4, 1, l).rect(122, 38 + y0, 22, 20, c).rect(122, 37 + y0, 22, 2, l).rect(141, 42 + y0, 4, 7, '#ffe9a8').rect(128, 43 + y0, 9, 1, d).rect(128, 46 + y0, 9, 1, d).rect(142, 54 + y0, 6, 4, STEELL).rect(92, 6 + y0, 3, 20, STEELD)
    p.oval(48, 28 + y0, 8, 8, '#e8e0d0').rect(46, 23 + y0, 5, 11, '#c5503f').rect(43, 26 + y0, 11, 5, '#c5503f')
    for cx in (20, 44, 128): p.oval(cx, 59, 11, 10, '#1b1422').oval(cx, 60, 9, 9, '#2a2438').oval(cx, 60, 4, 4, STEEL, STEELL, STEELD)
    return p.ink()
def crate(): return Px().box(0, 0, 22, 18, WOODL, None, WOOD).rect(2, 8, 18, 1, WOOD).line(2, 2, 19, 15, WOOD, 2).ink()
def campfire(k): return Px().on(fire(k, 18, 20), 3, 0).on(Px().line(0, 23, 23, 19, WOOD, 3).line(0, 19, 22, 23, WOODD, 3).ink())
def shelter():
    p = Px(); [p.rect(48 - y * 1.1, y, y * 2.2, 1, LEAF[1] if y % 4 else LEAF[0]) for y in range(2, 34)]; p.speck(0, 0, 100, 34, LEAF[2], .14); [p.rect(10, y, 78, 5, WOOD).rect(10, y, 78, 1, WOODL).rect(10, y + 4, 78, 1, WOODD) for y in range(34, 64, 5)]
    return p.rect(38, 40, 20, 24, '#1b1220').rect(66, 44, 14, 10, '#ffc85a').rect(72, 44, 1, 10, WOODD).rect(0, 62, 100, 4, WOODL).rect(4, 40, 3, 22, WOOD).rect(92, 40, 3, 22, WOOD).ink()
def heli(k):
    p = Px().oval(40, 24, 24, 13, '#5f7a4c', '#8aa468', '#3f5336').rect(58, 19, 50, 6, '#5f7a4c').rect(58, 19, 50, 1, '#8aa468').rect(102, 8, 6, 16, '#3f5336').oval(26, 22, 11, 8, '#9fc6c0', '#dfeef0').rect(38, 17, 11, 14, '#1b1422').rect(38, 6, 4, 6, STEELD).rect(22, 38, 40, 2, STEELD).rect(30, 34, 2, 5, STEELD).rect(50, 34, 2, 5, STEELD)
    p.rect(*((-6, 5, 92, 2) if k else (18, 5, 44, 2)), STEELL); return trim(p.ink())
def island(): p = Px().oval(60, 40, 58, 12, '#7d9a5c', '#a8bd6c', '#4f7050').rect(0, 42, 122, 14, '#e8cfa0'); p = Px({q: c for q, c in p.items() if q[1] < 46}); p.on(Px().box(48, 16, 30, 18, '#d8c8a8').rect(58, 23, 8, 11, WOODD).rect(70, 21, 5, 5, '#ffc85a').ink()); [p.rect(46 + y, 16 - y, 34 - 2 * y, 1, '#a8483c') for y in range(10)]; return p.rect(68, 4, 4, 8, '#7a4a48').ink('#3b4a5a')
def bigpine():
    p = pine(150, 74, 12); q = Px(); mid = 37 + 1; q.rect(-6, 0, 13, 120, WOODD).rect(2, 0, 4, 120, WOOD).rect(-6, 0, 2, 120, '#3a2329'); [q.rect(-14 if i % 2 else 7, 14 + i * 18, 8, 3, WOOD) for i in range(6)]; return trim(Px().on(q.ink(), 38, 128).on(p, 0, 0))
def branchwalk():
    p = Px(); r = random.Random(2)
    for x in range(420): t = 0 if x % 37 > 4 else 1; p.rect(x, t, 1, 9 - t, WOOD).rect(x, t, 1, 2, WOODL).rect(x, 7, 1, 2, WOODD)
    for x in range(8, 410, 17):
        for i in range(14): a = 10 - abs(i - 6); p.rect(x - a // 1 + r.randrange(3), 8 + i, max(1, a * 2 - 2), 1, LEAF[i % 3])
    return p.ink()
def trunk(): p = Px().rect(0, 0, 26, 64, WOODD).rect(16, 0, 9, 64, WOOD).rect(22, 0, 2, 64, WOODL).rect(0, 0, 3, 64, '#3a2329'); r = random.Random(9); [p.rect(r.randrange(2, 22), y, 1, 6, '#3a2329') for y in range(0, 56, 3)]; return p.rect(-1, 0, 1, 64, INK).rect(26, 0, 1, 64, INK)
def limb(): return Px().rect(0, 2, 26, 4, WOOD).rect(0, 2, 26, 1, WOODL).rect(20, 0, 3, 3, WOODD).oval(29, 4, 6, 4, LEAF[1], LEAF[2], LEAF[0]).ink()
def moon(): return Px().oval(13, 13, 13, 13, '#f7ecd0', '#fffaea', '#e0cda8').oval(9, 9, 3, 2, '#e0cda8').oval(17, 16, 4, 3, '#e0cda8').oval(10, 19, 2, 1, '#e0cda8').oval(18, 7, 1, 1, '#e0cda8')
def sun(): p = Px(); [p.rect(24 - (24 ** 2 - (24 - y) ** 2) ** .5, y, 2 * (24 ** 2 - (24 - y) ** 2) ** .5, 1, '#fff0b8' if y < 26 or y % 5 else '#ffb070') for y in range(1, 48)]; return p
def twinkie(): return Px().art(0, 0, ".yyyyyyy.\nylllllllY\nyyyyyyyyY\n.YYYYYYY.", dict(y='#f6c35a', l='#ffe9a8', Y='#c0803a')).ink()
def shell(): return Px().rect(0, 0, 4, 2, '#d2332e').rect(3, 0, 1, 2, '#ffc85a')
def flareball(k): return Px().oval(6, 6, 5 - k, 5 - k, '#ff5a47').oval(6, 6, 2, 2, '#fff0d8')

# ---------------------------------------------------------------- the town
FONT = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-!', """.#.#.#####.##.#|##.#.###.#.###.|.###..#..#...##|##.#.##.##.###.|####..##.#..###|####..##.#..#..|.###..#.##.#.##|#.##.#####.##.#|###.#..#..#.###|..#..#..##.#.#.|#.##.###.#.##.#|#..#..#..#..###|#.#####.##.##.#|##.#.##.##.##.#|.#.#.##.##.#.#.|##.#.###.#..#..|.#.#.##.###..##|##.#.###.#.##.#|.###...#...###.|###.#..#..#..#.|#.##.##.##.#.##|#.##.##.##.#.#.|#.##.##.#####.#|#.##.#.#.#.##.#|#.##.#.#..#..#.|###..#.#.#..###|.#.#.##.##.#.#.|.#.##..#..#.###|##...#.#.#..###|##...#.#...###.|#.##.####..#..#|####..##...###.|.###..####.#.#.|###..#.#..#..#.|.#.#.#.#.#.#.#.|.#.#.##.#..###.|....#.###.#....|......###......|.#..#..#.....#.""".split('|')))
def label(p, t, x, y, c, k=1):
    for ch in t:
        if ch != ' ':
            for i, q in enumerate(FONT[ch]):
                if q == '#': p.rect(x + i % 3 * k, y + i // 3 * k, k, k, c)
        x += 4 * k
    return p
def bricks(p, x, y, w, h, c, seed=1):
    r = random.Random(seed); lo, hi = mix(c, INK, .3), mix(c, '#ffe0c0', .14); p.rect(x, y, w, h, c)
    for j in range(0, h, 5):
        p.rect(x, y + j, w, 1, lo)
        for i in range(-(j // 5 % 2) * 5, w, 10):
            if i > 0: p.rect(x + i, y + j, 1, min(5, h - j), lo)
            if r.random() < .16 and i >= 0 and i < w - 9: p.rect(x + i + 1, y + j + 1, 9, min(4, h - j - 1), hi)
    return p
def pane(p, x, y, w, h, c='#23364c', lit=None): c = lit or c; p.rect(x - 2, y - 2, w + 4, h + 4, '#2a2438').rect(x, y, w, h, c); [p.line(x + 3 + k, y + h - 4, x + 3 + k + min(9, w - 9), y + 3, mix(c, '#cfe6ea', .3)) for k in (0, 1, 4)] if not lit else None; return p
def doorway(p, x, y, w, h, c='#2f1d33'): return p.rect(x - 3, y - 3, w + 6, h + 3, '#2a2438').rect(x, y, w, h, '#171022').rect(x, y, 3, h, c).rect(x + w - 3, y, 3, h, c)
def pharmacy():
    p = Px(); bricks(p, 0, 12, 140, 92, '#7d8f86', 3); p.box(-3, 8, 146, 8, '#c4d4c8').rect(6, 22, 128, 15, '#2c6a58').rect(6, 22, 128, 2, '#4f9a80'); label(p, 'PHARMACY', 32, 24, '#f4eee0', 2).rect(12, 24, 4, 11, '#ff5a47').rect(9, 27, 10, 4, '#ff5a47')
    pane(p, 10, 48, 44, 38); p.rect(14, 74, 36, 2, '#8a979c'); [p.box(16 + i * 8, 66, 5, 8, c) for i, c in enumerate(('#c8503f', '#e0a040', '#5f9a68', '#4f86a0'))]; doorway(p, 64, 50, 24, 54, '#4f9a80'); pane(p, 98, 48, 32, 38); p.line(98, 48, 129, 80, '#dfeef0').line(112, 62, 106, 85, '#dfeef0').rect(0, 100, 140, 4, '#5a6a64'); [p.rect(4 + i * 12, 40, 12, 6, '#f4eee0' if i % 2 else '#c5503f').rect(4 + i * 12, 45, 12, 2, '#cfc0ac' if i % 2 else '#8c3030') for i in range(11)]; return p.ink()
def school():
    p = Px(); bricks(p, 0, 22, 190, 82, '#a8644c', 5); p.box(-3, 18, 196, 6, '#d8c8a8'); [p.rect(66 + y, 18 - y, 58 - 2 * y, 1, '#8a4c3e') for y in range(16)]; p.oval(95, 11, 5, 5, '#f4eee0').rect(95, 7, 1, 5, INK).rect(95, 11, 3, 1, INK).box(50, 28, 90, 11, '#d8c8a8'); label(p, 'HOLLOW ELEMENTARY', 61, 31, '#5a3530')
    for x in (10, 34, 142, 166): pane(p, x, 46, 16, 22, lit='#ffc85a' if x == 142 else None); pane(p, x, 78, 16, 16)
    doorway(p, 76, 54, 38, 50, '#d9a441').rect(94, 54, 2, 50, '#2a2438').rect(68, 48, 54, 4, '#d8c8a8').rect(60, 100, 70, 4, '#8b8296').rect(0, 100, 60, 4, '#6a3f34').rect(130, 100, 60, 4, '#6a3f34'); return p.ink()
def police():
    p = Px(); p.rect(0, 14, 150, 90, '#6c7a92'); [p.rect(0, y, 150, 1, '#58657c') for y in range(20, 104, 14)]; p.box(-3, 10, 156, 7, '#9aa8bc').rect(8, 24, 134, 14, '#22335a').rect(8, 24, 134, 1, '#4c648c'); label(p, 'POLICE', 52, 26, '#f4eee0', 2); [p.oval(x, 31, 4, 4, c, '#ffffff') for x, c in ((18, '#ff5a47'), (131, '#5a8aff'))]
    for x in (12, 38, 106): pane(p, x, 52, 18, 20); [p.rect(x + 3 + i * 5, 52, 1, 20, '#a3b2b8') for i in range(3)]
    doorway(p, 68, 50, 26, 54, '#4c648c').rect(60, 100, 42, 4, '#9aa8bc').rect(0, 98, 58, 6, '#505d74').rect(104, 98, 46, 6, '#505d74'); return p.ink()
def hospital():
    p = Px(); W = 230; p.rect(0, 10, W, 110, '#a9b6b8'); [p.rect(0, y, W, 2, '#8a999e') for y in (34, 60, 86)]; p.box(-3, 6, W + 6, 6, '#d5dedc').rect(88, 0, 54, 36, '#d5dedc').rect(110, 5, 10, 26, '#d2332e').rect(102, 13, 26, 10, '#d2332e')
    for y in (18, 42, 68):
        for i, x in enumerate((8, 32, 56, 150, 174, 198)): pane(p, x, y, 16, 12, lit='#7fe0a8' if (i, y) in ((4, 42), (1, 18)) else None)
    p.rect(76, 44, 78, 14, '#2a3f4c'); label(p, 'ST HOLLOW', 80, 47, '#dfeef0', 2); p.box(66, 66, 98, 7, '#d5dedc').rect(68, 73, 3, 47, '#8a979c').rect(159, 73, 3, 47, '#8a979c'); doorway(p, 96, 78, 38, 42, '#7f9aa8').rect(114, 78, 2, 42, '#2a2438'); [p.rect(98 + i * 18, 80, 14, 38, '#2c4a58').line(101 + i * 18, 112, 109 + i * 18, 86, '#6f9aa8') for i in (0, 1)]
    p.box(172, 88, 50, 32, '#c5503f'); label(p, 'AMBULANCE', 179, 92, '#fff0d8'); [p.rect(174, y, 46, 1, '#8c3030') for y in range(100, 120, 4)]; return p.ink()
def wreck(c='#a8503f'):
    p = Px(); d, l = mix(c, INK, .35), mix(c, '#ffe0c0', .3); p.rect(16, 0, 42, 14, c).rect(16, 0, 42, 2, l).rect(20, 3, 15, 10, '#23364c').rect(39, 3, 15, 10, '#23364c').line(22, 11, 30, 4, '#9fc6c0').line(42, 5, 50, 11, '#dfeef0').line(48, 4, 44, 12, '#dfeef0').rect(0, 13, 84, 14, c).rect(0, 13, 84, 2, l).rect(0, 24, 84, 3, d).rect(80, 16, 4, 5, '#ffe9a8').rect(0, 16, 3, 5, '#ff7a5a').rect(36, 15, 1, 11, d).rect(24, 17, 5, 1, d).speck(0, 13, 84, 13, '#6e3a2c', .05)
    [p.oval(x, 27, 8, 7, '#1b1422').oval(x, 27, 3, 3, STEEL, STEELL, STEELD) for x in (18, 66)]; return p.ink()
def ambulance():
    p = Px().rect(0, 0, 66, 40, '#eee6da').rect(0, 0, 66, 2, '#ffffff').rect(66, 10, 22, 30, '#eee6da').rect(68, 13, 15, 12, '#23364c').line(71, 23, 78, 15, '#9fc6c0').rect(0, 24, 88, 5, '#d2332e').rect(28, 6, 5, 14, '#d2332e').rect(23, 11, 15, 4, '#d2332e').rect(0, 38, 88, 3, '#b9a794').rect(70, 7, 8, 3, '#5a8aff').rect(86, 30, 3, 5, '#ffe9a8').rect(4, 4, 12, 20, '#d8cfc4').rect(15, 4, 1, 34, '#b9a794'); [p.oval(x, 41, 8, 8, '#1b1422').oval(x, 41, 3, 3, STEEL, STEELL, STEELD) for x in (17, 70)]; return p.ink()
def streetlamp(): return Px().rect(4, 0, 22, 3, STEELD).rect(18, 3, 9, 3, '#ffe9a8').rect(4, 0, 3, 96, STEELD).rect(6, 0, 1, 96, STEEL).rect(1, 92, 9, 5, STEELD).ink()
def lockers(seed=1):
    p = Px(); r = random.Random(seed)
    for i in range(5):
        c = '#5a8a94' if i != seed % 5 else '#7aa8a8'; p.box(i * 14, 0, 14, 60, c).rect(i * 14 + 4, 5, 6, 1, '#35595c').rect(i * 14 + 4, 8, 6, 1, '#35595c').rect(i * 14 + 10, 28, 2, 4, STEELL)
        if r.random() < .4: p.rect(i * 14 + 3, 36, 7, 8, r.choice(['#f4eee0', '#ffd25e', '#e58a93']))
    return p.ink()
def desk(): return Px().rect(3, 9, 2, 13, STEELD).rect(24, 9, 2, 13, STEELD).box(0, 5, 30, 5, WOODL, None, WOOD).rect(18, 3, 7, 2, '#f4eee0').ink()
def bigdesk(): return Px().box(0, 6, 60, 26, WOOD, WOODL, WOODD).rect(0, 4, 60, 4, WOODL).box(6, 13, 20, 14, WOODD).box(34, 13, 20, 14, WOODD).rect(8, 0, 10, 4, '#f4eee0').oval(48, 1, 3, 3, '#d2332e', '#ff7a5a').ink()
def board(t1='DETENTION', t2='UNTIL FURTHER NOTICE'): p = Px().box(0, 0, 104, 44, WOOD, WOODL, WOODD).rect(4, 4, 96, 36, '#2c4a40').rect(30, 40, 20, 2, '#f4eee0'); label(p, t1, 14, 9, '#dfe8dc', 2); return label(p, t2, 12, 26, '#a8c0b0').ink()
def counter(): 
    p = Px().box(0, 34, 104, 28, '#c4d4c8', None, '#7d8f86').rect(0, 31, 104, 4, '#eef4ee').rect(0, 0, 3, 32, STEEL).rect(101, 0, 3, 32, STEEL).rect(0, 0, 104, 3, STEEL); [p.rect(x, 3, 1, 28, STEELL) for x in range(8, 100, 7)]; p.rect(38, 24, 28, 7, '#1b1422').box(40, 42, 28, 12, '#2c6a58'); return label(p, 'NOW 64', 43, 46, '#7fe0a8').ink()
def ticket(): return Px().rect(6, 12, 4, 30, STEEL).rect(2, 40, 12, 3, STEELD).box(0, 0, 16, 14, '#d2332e').rect(4, 5, 8, 3, '#f4eee0').rect(6, 8, 4, 8, '#f4eee0').ink()
def vending():
    p = Px().box(0, 0, 38, 66, '#b5483f').rect(4, 5, 22, 44, '#171022'); r = random.Random(4)
    for y in range(8, 46, 9): p.rect(4, y + 7, 22, 1, STEELD); [p.rect(6 + i * 5, y, 3, 6, r.choice(['#ffd25e', '#7fe0a8', '#e58a93', '#8fd0d6'])) for i in range(4) if r.random() < .75]
    return p.rect(29, 14, 6, 9, '#2a2438').rect(30, 15, 4, 3, '#7fe0a8').rect(30, 28, 4, 1, '#fff0d8').rect(5, 53, 20, 7, '#2a2438').ink()
def cell(): p = Px().rect(0, 0, 90, 74, '#2a2f40').box(12, 48, 40, 5, '#7f8a9a').rect(14, 53, 3, 12, STEELD).rect(47, 53, 3, 12, STEELD); [p.rect(x, 0, 3, 74, STEEL).rect(x, 0, 1, 74, STEELL) for x in range(0, 90, 11)]; return p.rect(0, 0, 90, 4, STEEL).rect(0, 34, 90, 3, STEEL).rect(0, 71, 90, 3, STEELD).ink()
def armory(): p = Px().box(0, 0, 58, 62, '#4c5a74', None, '#2d3a54').rect(4, 4, 50, 54, '#1b2233'); [p.rect(10 + i * 10, 12, 2, 36, STEELL).rect(9 + i * 10, 36, 4, 14, WOOD) for i in range(3)]; return p.box(38, 12, 14, 18, '#2d4066').rect(42, 12, 6, 4, '#1b2233').box(38, 40, 14, 8, '#a8382f').rect(38, 52, 14, 1, STEEL).ink()
def bench(): return Px().rect(4, 14, 5, 22, WOODD).rect(56, 14, 5, 22, WOODD).box(0, 10, 66, 6, WOODL, None, WOOD).box(48, 3, 10, 8, STEEL, STEELL, STEELD).rect(8, 6, 14, 3, '#d9584a').rect(21, 6, 8, 2, STEELL).rect(30, 8, 12, 2, '#c5a06a').rect(12, 26, 40, 3, WOOD).box(18, 19, 12, 8, '#4a70a0').ink()
def notice(): return Px().rect(6, 30, 4, 20, WOODD).rect(44, 30, 4, 20, WOODD).box(0, 0, 54, 34, WOODL, None, WOOD).rect(5, 5, 13, 16, '#f4eee0').rect(21, 4, 12, 11, '#ffd25e').rect(36, 6, 13, 18, '#f4eee0').rect(22, 18, 11, 10, '#e58a93').rect(7, 8, 9, 1, '#8a7a80').rect(7, 11, 7, 1, '#8a7a80').rect(7, 14, 9, 1, '#8a7a80').rect(38, 9, 9, 1, '#d2332e').rect(38, 12, 9, 1, '#8a7a80').rect(38, 15, 6, 1, '#8a7a80').ink()
def barricade(n):
    p = Px(); h = (18, 30, 42, 54)[n]; [p.rect(x, 54 - h, 5, h, WOODD).rect(x + 2, 54 - h, 2, h, WOOD) for x in (2, 17)]; r = random.Random(n)
    for y in range(54 - h + 3, 50, 8): p.on(Px().line(0, y + r.randrange(3), 23, y + r.randrange(3), WOODL if y % 3 else WOOD, 5))
    if n > 1: p.box(4, 30, 17, 12, STEEL, STEELL, STEELD)
    if n > 2: [p.line(0, 54 - h + i, 24, 54 - h - 3 + i, STEELL) for i in (0, 5)]
    return p.ink()
def barrel(): return Px().box(0, 0, 18, 24, '#4a6782').rect(0, 6, 18, 2, '#30415c').rect(0, 16, 18, 2, '#30415c').rect(3, 1, 2, 22, '#7aa0c4').ink()
def cage(): p = Px().rect(0, 0, 62, 4, STEEL).rect(0, 50, 62, 4, STEELD).box(8, 38, 34, 5, '#8c3d58'); [p.rect(x, 0, 2, 54, STEELL) for x in range(0, 62, 10)]; return p.rect(60, 0, 2, 54, STEELL).ink()
def cross(): return Px().rect(6, 0, 4, 26, WOOD).rect(0, 6, 16, 4, WOODL).rect(8, 0, 2, 26, WOODD).oval(8, 27, 10, 3, '#5b3a34').ink()
# ---------------------------------------------------------------- the hospital
def gurney(stain=True): p = Px().box(0, 8, 56, 5, '#d5dedc').box(3, 4, 14, 5, '#ffffff').rect(8, 13, 2, 14, STEEL).rect(46, 13, 2, 14, STEEL).rect(8, 20, 40, 1, STEEL).oval(9, 28, 2, 2, STEELD).oval(47, 28, 2, 2, STEELD); return (p.rect(26, 8, 9, 3, '#8e2130') if stain else p).ink()
def reception(): p = Px().box(0, 14, 96, 34, '#5a8a94', '#8fc0c4', '#35595c').rect(-2, 11, 100, 5, '#dfe8e4').box(20, 0, 17, 12, '#2a3440').rect(22, 2, 13, 8, '#7fe0a8').rect(60, 7, 12, 4, '#f4eee0').box(30, 23, 38, 12, '#dfe8e4'); return label(p, 'WELCOME', 35, 27, '#c5503f').ink()
def mybed(): return Px().rect(0, 6, 3, 32, STEELL).rect(63, 12, 3, 26, STEELL).box(0, 22, 66, 8, '#7fb8b0').box(3, 16, 16, 7, '#ffffff').rect(26, 21, 40, 3, '#a8d4cc').box(68, 18, 16, 22, WOODL, None, WOOD).rect(70, 12, 10, 6, '#ffd25e').rect(70, 12, 10, 2, '#d2332e').box(40, 27, 12, 9, '#f4eee0').ink()
def tank(k=0):
    p = Px().box(0, 0, 40, 8, STEEL, STEELL, STEELD).box(0, 66, 40, 10, STEEL, STEELL, STEELD).rect(3, 8, 34, 58, '#2c7a68').rect(3, 8, 3, 58, '#8fe8c8').rect(33, 8, 4, 58, '#1c5a50'); s = '#174a44'; p.oval(20, 24, 6, 6, s).rect(14, 30, 12, 18, s).rect(12, 32, 3, 14, s).rect(25, 32, 3, 14, s).rect(15, 48, 4, 13, s).rect(21, 48, 4, 13, s); [p.rect(x, (y - k * 5) % 54 + 9, 2, 2, '#bff4dc') for x, y in ((9, 10), (29, 30), (11, 44), (30, 52), (24, 14))]; return p.rect(8, 69, 8, 3, '#7fe0a8').ink()
def console(): p = Px().box(0, 20, 70, 26, '#3d4558').box(4, 0, 26, 20, '#2a2f40').box(36, 3, 28, 17, '#2a2f40').rect(7, 3, 20, 13, '#123a34').rect(39, 6, 22, 11, '#123a34'); [p.rect(8 + i, 9 + int(4 * math.sin(i * .9)), 1, 2, '#7fe0a8') for i in range(18)]; [p.rect(41, 7 + i * 3, 8 + i * 7 % 11, 1, '#7fe0a8') for i in range(3)]; [p.rect(6 + i * 6, 25, 3, 3, c) for i, c in enumerate(['#ff5a47', '#ffc85a', '#7fe0a8', '#8fd0d6'] * 2)]; return p.ink()
def lift(): return Px().rect(0, 0, 48, 66, '#5d6873').rect(5, 8, 38, 58, '#a3b2b8').rect(23, 8, 2, 58, '#434d5c').rect(5, 8, 2, 58, '#d5dedc').rect(26, 8, 2, 58, '#d5dedc').rect(16, 2, 16, 5, '#1b1422').rect(22, 3, 4, 3, '#ff5a47').ink()
def files(): p = Px(); [p.box(i * 20, 0, 20, 56, '#7f8a7c') for i in range(3)]; [p.box(i * 20 + 3, 4 + j * 13, 14, 10, '#97a290').rect(i * 20 + 8, 8 + j * 13, 4, 1, '#3d4a40') for i in range(3) for j in range(4)]; return p.rect(26, 18, 11, 3, '#f4eee0').ink()
def cakebox(): p = Px().box(0, 0, 26, 18, '#f6c35a').rect(2, 3, 22, 7, '#d2332e'); label(p, 'HALDN', 3, 4, '#fff0d8'); return p.rect(6, 12, 14, 3, '#fff0c0').ink()
def poster(): p = Px().rect(0, 0, 40, 50, '#eee6da').rect(3, 3, 34, 22, '#7fb8b0').oval(20, 12, 5, 6, '#e0b090').rect(13, 18, 14, 7, '#ffffff'); label(p, 'YOU ARE', 7, 29, '#2a3f4c'); label(p, 'HELPING', 7, 36, '#c5503f'); return p.rect(8, 44, 24, 1, '#8a979c').ink()
def generator(): return Px().box(0, 6, 46, 26, '#d8902e').rect(4, 10, 22, 16, '#5e3828').rect(6, 12, 18, 2, STEELD).rect(6, 16, 18, 2, STEELD).rect(6, 20, 18, 2, STEELD).box(30, 11, 12, 9, '#2a2438').oval(36, 26, 2, 2, '#ff5a47').rect(8, 0, 5, 7, STEELD).rect(2, 32, 6, 3, INK).rect(38, 32, 6, 3, INK).ink()

L = {'Z': "#########|########.|.....###.|....###..|...###...|..###....|.###.....|########.|#########", 'O': ".#######.|#########|###...###|###...###|###...###|###...###|###...###|#########|.#######.", 'M': "###...###|####.####|#########|#########|###.#.###|###...###|###...###|###...###|###...###", 'B': "########.|#########|###...###|###...###|########.|###...###|###...###|#########|########.", 'I': "#####|#####|.###.|.###.|.###.|.###.|.###.|#####|#####", 'E': "#########|########.|###......|###......|#######..|###......|###......|########.|#########",
     'S': ".########|#########|###......|###......|.#######.|......###|......###|#########|########.", 'U': "###...###|###...###|###...###|###...###|###...###|###...###|###...###|#########|.#######.", 'R': "########.|#########|###...###|###...###|########.|#######..|###.###..|###..###.|###...###", 'V': "###...###|###...###|###...###|###...###|###...###|####.####|.#######.|..#####..|...###...", 'A': "..#####..|.#######.|###...###|###...###|#########|#########|###...###|###...###|###...###", 'L': "###......|###......|###......|###......|###......|###......|###......|########.|#########"}
def logo():
    p = Px(); r = random.Random(6)
    def word(t, x, y):
        for ch in t:
            rows = L[ch].split('|')
            for j, row in enumerate(rows):
                for i, c in enumerate(row):
                    if c == '#':
                        X, Y = x + i * 2, y + j * 3; k = j / 8; c1 = '#fff0c4' if j == 0 else '#c8dc8a' if k < .4 else '#8fb866' if k < .72 else '#5f8f5a'; p.rect(X, Y, 2, 3, c1)
                        if i and row[i - 1] != '#' or i == 0: p.rect(X, Y, 1, 3, '#fff0c4' if j < 5 else '#a8cc74')
                        if j == 8 and r.random() < .3: h = r.randrange(2, 8); p.rect(X, Y + 3, 2, h, '#5f8f5a').rect(X, Y + 3 + h, 2, 1, '#8fb866')
            for _ in range(3): i, j = r.randrange(len(rows[0]) - 1), r.randrange(8); (rows[j][i] == '#') and p.rect(x + i * 2, y + j * 3, 2, 2, '#5f8f5a')
            x += len(rows[0]) * 2 + 4
        return x
    word('ZOMBIE', 24, 0); word('SURVIVAL', 0, 37); p.ink(); q = Px(); [q.setdefault((x + d, y + d), '#5a1522') for x, y in list(p) for d in (1, 2)]; return trim(Px(q).on(p).ink())

def props():
    one = dict(nest=nest(), jacket=jacket(), tracks=tracks(), logs=logs(), dead1=dead_tree(), dead2=dead_tree(100, 11, 8), machete_tree=machete_tree(), sign=sign(), grave=grave(), rocks=rock(96, 74, 4, True), rock1=rock(38, 20, 6), rock2=rock(26, 13, 9),
        pine1=pine(120, 58, 1), pine2=pine(96, 46, 2), pine3=pine(138, 66, 5), pine4=pine(64, 34, 7), bigpine=bigpine(), boat=boat(), reeds=reeds(), jetty=jetty(), bus=bus(), house=house(), climbpath=climbpath(), fence=fence(), ditch=ditch(),
        steeldoor=steel_door(), steelopen=steel_door(True), chalk=chalk(), pack=pack(), blanket=blanket(), shelf1=shelf(1), shelf2=shelf(5), shelf3=shelf(9), fridge=fridge(), bunk=bunk(), seat=seat(), iv=ivstand(), coatseat=coat_seat(), cakeseat=cake_seat(), cab=cab(), firstaid=firstaid(),
        table=table(), closet=closet(), photo=photo(), oar=oar(), door=door(), cellardoor=door('#7a5040'), window=window(), stairs=stairs(), flareshelf=flareshelf(), cot=cot(), lamp=lamp(), pyre=pyre(), body=body(), rail=bridge_rail(), tent=tent(), tentdark=tent('#7a5f58', False), flood=floodlight(), chain=chain(), crate=crate(), shelter=shelter(), island=island(),
        branch=branchwalk(), trunk=trunk(), limb=limb(), moon=moon(), sun=sun(), twinkie=twinkie(), shell=shell(), logo=logo())
    one.update(pharmacy=pharmacy(), school=school(), police=police(), hospital=hospital(), wreck1=wreck(), wreck2=wreck('#4a7a8c'), ambulance=ambulance(), streetlamp=streetlamp(), lockers1=lockers(1), lockers2=lockers(3), desk=desk(), bigdesk=bigdesk(), board=board(), counter=counter(), ticket=ticket(), vending=vending(), cell=cell(), armory=armory(), bench=bench(), notice=notice(), barrel=barrel(), cage=cage(), cross=cross(), gurney=gurney(), gurney2=gurney(False), reception=reception(), mybed=mybed(), console=console(), lift=lift(), files=files(), cakebox=cakebox(), poster=poster(), generator=generator())
    out = {k: [v] for k, v in one.items()}
    out['tank'] = [tank(k) for k in range(4)]; out['barricade'] = [barricade(k) for k in range(4)]
    for i in range(3): out[f'grass{i}'] = [grass(i + 20)]; out[f'weed{i}'] = [grass(i + 40, 14, 8, LEAF[1:])]
    out['bush'] = [bush(), bush(1), bush(-1)]; out['fire'] = [fire(k) for k in range(4)]; out['campfire'] = [campfire(k) for k in range(4)]; out['truck'] = [truck(0), truck(1)]; out['heli'] = [heli(0), heli(1)]; out['flareball'] = [flareball(0), flareball(1)]
    return out

# ---------------------------------------------------------------- backdrops, one set per time of night
TOD = dict(
    dusk=dict(sky=['#2b2350', '#4d2f63', '#8a4066', '#c95f5c', '#f0935a', '#ffc878'], cloud='#a34f68', hill='#6b3b62', far='#4d2f58', mid='#33254a', near='#221a35', star='#ffe9c8', water=['#5b3560', '#a3556a', '#f0935a']),
    night=dict(sky=['#0d1128', '#131b3a', '#1b2b50', '#254468', '#336580', '#4b8a94'], cloud='#24406a', hill='#23405c', far='#1a3049', mid='#13233a', near='#0d182b', star='#dfeef0', water=['#132a45', '#24506c', '#7fb8c0']),
    dawn=dict(sky=['#4d5a92', '#7b7bac', '#b795b0', '#e8ae9c', '#ffd097', '#ffefb8'], cloud='#dfa3a4', hill='#9a7f9c', far='#6f6488', mid='#4b4a70', near='#353558', star='#ffffff', water=['#6a6f9c', '#c79aa4', '#ffe0a0']),
    day=dict(sky=['#5a8aa8', '#74a4b8', '#94bcc4', '#b4d0cc', '#d0ded0', '#e6e6d0'], cloud='#dfe8dc', hill='#7fa0a0', far='#5c8480', mid='#3f6660', near='#2c4a48', star='#a8c8d0', water=['#4a7a94', '#7faab4', '#dfeee4']),
    blood=dict(sky=['#1c0a18', '#34101f', '#581a26', '#86282c', '#b8412f', '#e06a3a'], cloud='#6a2028', hill='#48161f', far='#34101c', mid='#240b17', near='#170712', star='#ffb08a', water=['#34101f', '#86282c', '#e06a3a']))
W = 512
def sky(t):
    p = Px(); c = t['sky']; H = 150
    for y in range(H):
        v = y / (H - 1) * (len(c) - 1); i = min(len(c) - 2, int(v)); f = max(0, min(1, (v - i - .25) * 2))
        for x in range(W): p[x, y] = c[i + 1] if f > by(x, y) else c[i]
    r = random.Random(3)
    for _ in range(90): x, y = r.randrange(W), int(r.random() ** 1.6 * 90); p[x, y] = t['star'] if r.random() < .5 else mix(c[1], t['star'], .5)
    for x, y in ((40, 20), (190, 34), (333, 14), (460, 40)): p.rect(x - 1, y, 3, 1, t['star']).rect(x, y - 1, 1, 3, t['star'])
    for x, y, w in ((30, 74, 90), (150, 92, 120), (290, 66, 80), (380, 98, 110), (90, 112, 70), (240, 118, 100)):
        for j in range(5):
            a = abs(j - 3) * w * .12 + r.randrange(8)
            for i in range(int(a), int(w - a)): 
                if j < 4 or by(i, 1) < .5: p[(x + i) % W, y + j] = t['cloud']
    return p
def wrap(p): return Px({(x % W, y): c for (x, y), c in p.items()})
def hills(c, lit, H=70, seed=1):
    p = Px(); r = random.Random(seed); a = [r.random() * 6.28 for _ in range(4)]
    for x in range(W):
        u = x / W * 6.2832; h = 26 + 12 * math.sin(u * 2 + a[0]) + 7 * math.sin(u * 5 + a[1]) + 3 * math.sin(u * 11 + a[2]); y0 = int(H - h)
        for y in range(y0, H): p[x, y] = lit if y - y0 < 2 or (y - y0 < 12 and by(x, y) < .4 - (y - y0) * .03) else c
    return p
def treeline(c, lit, H, lo, hi, n, seed):
    p = Px(); r = random.Random(seed)
    for i in range(n):
        h = r.randrange(lo, hi); w = int(h * (.42 + r.random() * .12)); q = pine(h, w, seed * 100 + i, (mix(c, INK, .18), c, lit), (mix(c, INK, .18), c), False); p.on(q, int(i * W / n + r.randrange(8)), H - h)
    for x in range(W): p.rect(x, H - 9 - (x * 7 % 4), 1, 12, c)
    return Px({q: k for q, k in wrap(p).items() if 0 <= q[1] < H})
def strip(kind):
    """Ground, 256 x 60, tiling."""
    p = Px(); r = random.Random(len(kind)); w = 256; S = lambda *a: p.rect(*a)
    if kind in ('forest', 'field', 'bank', 'camp', 'road'):
        d, m, l = ('#3a2733', '#50343a', '#6e4a44') if kind != 'field' else ('#403038', '#5b4440', '#7a5c48')
        S(0, 0, w, 60, m)
        for y in range(8, 60):
            for x in range(w):
                if by(x, y) < (y - 14) / 50: p[x, y] = d
        for _ in range(60): x, y = r.randrange(w - 8), r.randrange(9, 56); S(x, y, r.randrange(2, 7), 1, l if r.random() < .5 else d)
        for _ in range(9): x, y = r.randrange(w - 8), r.randrange(12, 50); p.on(Px().box(0, 0, r.randrange(4, 8), r.randrange(3, 5), '#6c6479').ink('#2a1b28'), x, y)
        g = LEAF if kind != 'field' else ('#4b5a3e', '#6f7d4c', '#a39a5c', '#c8b870')
        if kind == 'camp': g = ('#4f3a3a', '#6e5248', '#8d6a55', '#a88468')
        for x in range(w):
            h = 4 + (x * 13 % 7) // 2 + (x // 9 % 2); S(x, 0, 1, h, g[1]); S(x, h, 1, 1, g[0]); p[x, 0] = g[3] if x * 7 % 5 == 0 else g[2]; p[x, 1] = g[2] if x * 11 % 3 else g[1]
            if x * 17 % 7 == 0 and kind != 'camp': S(x, -1 - x % 3, 1, 3, g[2])
        if kind == 'road':
            S(0, 4, w, 34, '#3b3848'); S(0, 4, w, 2, '#6c6479'); S(0, 36, w, 2, '#25222f'); p.speck(0, 6, w, 30, '#4d4a5c', .06, 2).speck(0, 6, w, 30, '#2d2a38', .06, 3)
            for x in range(0, w, 64): S(x + 8, 19, 30, 3, '#c9b27a'); S(x + 8, 21, 30, 1, '#8d7c5c')
            p.line(90, 8, 104, 16, '#25222f').line(104, 16, 100, 26, '#25222f').line(200, 34, 214, 25, '#25222f')
    elif kind == 'planks':
        S(0, 0, w, 14, WOOD); S(0, 0, w, 2, WOODL); [S(x, 0, 1, 12, WOODD) for x in range(0, w, 11)]; S(0, 12, w, 5, WOODD); S(0, 17, w, 1, INK); [S(x, 18, 6, 42, WOODD).rect(x + 3, 18, 2, 42, WOOD) for x in range(20, w, 64)]
    elif kind in ('wood', 'bus', 'cloth'):
        c, l, d = dict(wood=('#6a4438', '#8a5c48', '#452b2c'), bus=('#39404f', '#525b6c', '#262b38'), cloth=('#6e6a58', '#8d8870', '#4a473e'))[kind]
        S(0, 0, w, 60, c); S(0, 0, w, 2, l); [S(0, y, w, 1, d) for y in range(9, 60, 9)]
        if kind == 'wood': [S((y * 37 + i * 64) % w, y - 8, 1, 8, d) for y in range(9, 60, 9) for i in range(4)]
        p.speck(0, 3, w, 57, d, .02, 4).speck(0, 3, w, 57, l, .01, 5)
    else:
        c, l, d = ('#4a4258', '#6c6479', '#2f2a3e') if kind == 'stone' else ('#5a5562', '#7d7788', '#3a3644')
        S(0, 0, w, 60, c); S(0, 0, w, 2, l)
        for y in range(60):
            for x in range(w):
                if by(x, y) < (y - 10) / 60: p[x, y] = d
        for _ in range(50): x, y = r.randrange(w - 9), r.randrange(4, 56); S(x, y, r.randrange(2, 8), 1, l if r.random() < .4 else d)
    return Px({((x) % w, y + 3): c for (x, y), c in p.items() if -3 <= y < 60})
def wall(kind):
    """Back walls for indoor rooms, 256 x 150, tiling, floor line at the bottom."""
    p = Px(); r = random.Random(len(kind)); w, H = 256, 150; S = lambda *a: p.rect(*a)
    if kind == 'cave':
        for x in range(w):
            for y in range(H): v = math.sin(x * .0982 + math.sin(y * .11) * 1.6) + math.sin(y * .19 + math.sin(x * .0491) * 3); p[x, y] = '#3a3349' if v + by(x, y) * .7 > .9 else '#2a2438' if v + by(x, y) * .7 > -.6 else '#1c1728'
        for i in range(14): x = i * 18 + r.randrange(8); h = 12 + r.randrange(34); [S(x + j // 5, j, max(1, 9 - j * 9 // h), 1, '#120d1c' if j % 7 else '#1c1728') for j in range(h)]
        S(0, 0, w, 10, '#120d1c')
    elif kind == 'cellar':
        S(0, 0, w, H, '#2c2734')
        for j in range(0, H, 8):
            for i in range(-1, 17): c = r.choice(['#4a4252', '#544a58', '#403848', '#4a4252']); x = i * 16 + (j // 8 % 2) * 8; q = Px().rect(0, 0, 15, 7, c).rect(0, 0, 15, 1, mix(c, '#c8b8b0', .2)); [p.__setitem__(((x + a) % w, j + b), k) for (a, b), k in q.items()]
        S(0, 0, w, 12, '#241a22'); [S(x, 0, 10, 18, WOODD).rect(x, 16, 10, 2, '#2f1d28') for x in range(10, w, 64)]
        for y in range(100, H):
            for x in range(w):
                if by(x, y) < (y - 100) / 90: p[x, y] = '#2c2734'
    elif kind == 'house':
        S(0, 0, w, H, '#6b4a5c'); [S(x, 0, 6, H, '#75536a') for x in range(0, w, 16)]
        for j in range(6, 100, 18):
            for x in range(3, w, 16): S(x - 1, j + (x // 16 % 2) * 9, 3, 1, '#a87a80'); S(x, j - 1 + (x // 16 % 2) * 9, 1, 3, '#a87a80')
        S(0, 0, w, 8, '#33202e'); S(0, 8, w, 2, '#8a5c48'); S(0, 106, w, 44, '#5a3a3a'); S(0, 105, w, 3, '#8a5c48'); [S(x, 110, 1, 34, '#432a2e').rect(x + 1, 110, 1, 34, '#75504a') for x in range(0, w, 16)]; S(0, 143, w, 7, '#7a5040')
    elif kind == 'bus':
        S(0, 0, w, H, '#4d6266'); S(0, 0, w, 34, '#2b3440'); S(0, 34, w, 3, '#8aa09c'); S(0, 90, w, 60, '#3d5054'); S(0, 90, w, 2, '#7d948f'); [S(x, 92, 1, 58, '#2d3d42') for x in range(0, w, 64)]
        for x in range(4, w, 64):
            p.box(x, 42, 56, 42, '#2b3440'); S(x + 3, 45, 50, 36, '#16233c'); [p.line(x + 10 + k, 78, x + 26 + k, 48, '#22365a') for k in (0, 1, 2, 9, 10)]
            for t in (6, 17, 30, 43): h = 10 + (t * 7) % 13; [S(x + t - a // 3 + 3, 81 - h + a, max(1, a // 3 * 2), 1, '#0d1628') for a in range(h)]
        S(0, 38, w, 2, '#c8b06a'); [S(x, 40, 2, 5, '#c8b06a') for x in range(20, w, 32)]
    elif kind == 'cache':
        S(0, 0, w, H, '#566268'); [S(x, 0, 1, H, '#3d484f').rect(x + 1, 0, 1, H, '#74838a') for x in range(0, w, 32)]; [S(0, y, w, 1, '#3d484f') for y in (30, 100)]; [S(x, y, 1, 1, '#a3b2b8') for x in range(5, w, 32) for y in (27, 33, 97, 103)]; S(0, 0, w, 12, '#252c34')
    elif kind == 'tent':
        S(0, 0, w, H, '#a88a5c')
        for x in range(w):
            k = x % 32; c = '#c2a26c' if k < 9 else '#8a6e4c' if k > 25 else '#a88a5c'; S(x, 0, 1, H, c)
        for y in range(H):
            for x in range(w):
                if by(x, y) < .8 - y / 60: p[x, y] = '#5e4a40'
        S(0, 100, w, 2, '#6e5640')
    return p
def city(c, lit, seed=4):
    p = Px(); r = random.Random(seed); x = 0
    while x < W:
        w, h = r.randrange(18, 44), r.randrange(24, 78); w = min(w, W - x); p.rect(x, 90 - h, w, h, c).rect(x, 90 - h, w, 1, mix(c, lit, .3))
        if r.random() < .4: p.rect(x + w // 2, 82 - h, 1, 8, c)
        for wy in range(94 - h, 84, 7):
            for wx in range(x + 3, x + w - 4, 6): p.rect(wx, wy, 3, 4, lit if r.random() < .05 else mix(c, INK, .22))
        x += w + (r.randrange(0, 9) if r.random() < .4 else 0)
    return p.rect(0, 84, W, 6, c)
def room(kind):
    """More back walls: shop, school, police, ward, lab."""
    p = Px(); w, H = 256, 150; r = random.Random(7); S = lambda *a: p.rect(*a)
    base, line, low, trim_ = dict(shop=('#8fa89c', '#7d978a', '#5f7a70', '#c4d4c8'), school=('#c4a878', '#b39868', '#5a7a80', '#8a5c48'), police=('#7a86a0', '#6c7892', '#46526c', '#9aa8bc'), ward=('#a8c0bc', '#98b0ac', '#6a9490', '#dfe8e4'), lab=('#66788a', '#586a7c', '#435468', '#8fa8b8'))[kind]
    S(0, 0, w, H, base); S(0, 0, w, 12, mix(low, INK, .5)); S(0, 12, w, 2, trim_)
    if kind in ('ward', 'shop'): [S(0, y, w, 1, line) for y in range(20, H, 12)]; [S(x, 14, 1, H, line) for x in range(0, w, 16)]
    elif kind == 'lab': [S(x, 14, 2, H, line) for x in range(0, w, 64)]; [S(0, y, w, 3, c).rect(0, y, w, 1, mix(c, '#ffffff', .3)) for y, c in ((22, '#8f6a4a'), (29, '#5a8a94'))]; [S(x, 20, 4, 14, STEELD) for x in range(30, w, 64)]
    else: [S(x, 14, 1, H, line) for x in range(0, w, 32)]
    S(0, 102, w, 48, low); S(0, 100, w, 3, trim_); S(0, 145, w, 5, mix(low, INK, .4))
    for x in range(40, w, 128): S(x, 3, 44, 5, '#eef8f0' if kind != 'lab' else '#bff4dc'); S(x - 2, 2, 48, 1, STEELD)
    if kind == 'school': [S(x, 40 + i % 2 * 6, 13, 16, c).rect(x + 3, 44 + i % 2 * 6, 7, 6, mix(c, INK, .4)) for i, (x, c) in enumerate(((12, '#f4eee0'), (30, '#ffd25e'), (150, '#e58a93'), (168, '#f4eee0'), (186, '#8fd0d6')))]
    if kind == 'ward': S(0, 78, w, 3, '#d2332e'); S(0, 83, w, 2, '#4a86a8')
    p.speck(0, 14, w, 130, mix(base, INK, .3), .006, 3); return p
def lino(a, b):
    p = Px().rect(0, 3, 256, 60, a)
    for y in range(6, 63, 8): [p.rect(x, y, 16, 8 if y < 58 else 5, b) for x in range((y // 8 % 2) * 16, 256, 32)]
    return p.rect(0, 3, 256, 2, mix(a, '#ffffff', .3)).speck(0, 6, 256, 56, mix(a, INK, .4), .01, 8)
def layers():
    out = {}
    for n, t in TOD.items():
        out[f'sky_{n}'] = (W, 150, sky(t)); out[f'hills_{n}'] = (W, 70, hills(t['hill'], mix(t['hill'], t['sky'][4], .3), 70)); out[f'far_{n}'] = (W, 80, treeline(t['far'], mix(t['far'], t['sky'][3], .28), 80, 34, 72, 30, 2)); out[f'mid_{n}'] = (W, 130, treeline(t['mid'], mix(t['mid'], t['sky'][3], .2), 130, 78, 126, 17, 3))
    for k in ('forest', 'field', 'road', 'camp', 'planks', 'wood', 'bus', 'cloth', 'stone', 'concrete'): out['ground_' + k] = (256, 63, strip(k))
    for n, t in TOD.items(): out['city_' + n] = (W, 90, city(t['far'], '#ffc85a'))
    for k in ('shop', 'school', 'police', 'ward', 'lab'): out['wall_' + k] = (256, 150, room(k))
    out['ground_lino'] = (256, 63, lino('#8a9a94', '#7a8a86')); out['ground_tile'] = (256, 63, lino('#a4b0ae', '#94a2a2'))
    for k in ('cave', 'cellar', 'house', 'bus', 'cache', 'tent'): out['wall_' + k] = (256, 150, wall(k))
    return out
