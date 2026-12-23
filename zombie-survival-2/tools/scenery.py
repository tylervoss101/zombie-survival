"""The dam and everything in it, built with the first game's drawing kit."""
import cast, math, random
import world as w
from world import Px, mix, by, INK, WOOD, WOODD, WOODL, STEEL, STEELD, STEELL, label, trim
CON, COND, CONL = '#7d8796', '#586272', '#a9b4be'
def wheel():
    p = Px().rect(17, 30, 6, 34, STEELD).rect(18, 30, 2, 34, STEEL).box(8, 62, 24, 6, STEELD)
    for y in range(40):
        for x in range(40):
            q = math.hypot(x - 19.5, y - 19.5)
            if 14.5 <= q < 19.5: p[x, y] = '#ff8a6a' if q > 17.6 and x + y < 34 else '#8c2430' if x + y > 46 else '#d2403c'
    for a in range(3): u, v = math.cos(a * 1.047 + .5) * 15, math.sin(a * 1.047 + .5) * 15; p.line(19 - u, 19 - v, 19 + u, 19 + v, '#a83038', 2)
    return p.oval(20, 20, 4, 4, '#f0b070', '#ffe0a0', '#a86a40').ink()
def table():
    p = Px().rect(8, 14, 5, 20, WOODD).rect(139, 14, 5, 20, WOODD).box(0, 8, 152, 7, WOODL, None, WOOD)
    for i in range(6): x = 8 + i * 24; p.rect(x, 4, 13, 4, '#cfd8d8').rect(x + 1, 7, 11, 1, '#8a979c').rect(x + 1, 3, 11, 2, '#f6f0e0').rect(x + 3, 3, 7, 1, '#c89a62')
    return p.rect(132, 2, 1, 5, STEELL).ink()
def tree():
    p = Px().on(w.pine(86, 46, 4), 0, 0); r = random.Random(2); pts = [q for q in p if 14 < q[1] < 74]; top = min(p, key=lambda q: q[1])
    for i in range(16): x, y = r.choice(pts); c = ['#ff6a50', '#ffd25e', '#6ad0ff', '#ff9ad0'][i % 4]; p.rect(x, y, 2, 2, c)
    return p.on(Px().rect(2, 0, 1, 5, '#fff0a0').rect(0, 2, 5, 1, '#fff0a0').rect(1, 1, 3, 3, '#ffd25e').ink(), top[0] - 2, top[1] - 4)
def garland():
    p = Px()
    for x in range(192): y = round(6 + 6 * math.sin((x % 48) / 48 * math.pi)); p.rect(x, y, 1, 3, w.LEAF[2] if x % 3 else w.LEAF[3]); (x % 12 == 6) and p.rect(x, y + 3, 3, 3, ['#ff6a50', '#ffd25e', '#6ad0ff', '#ff9ad0'][x // 12 % 4])
    return p
def kitchen(): 
    p = Px().box(0, 26, 92, 34, '#8a979c').rect(0, 24, 92, 4, '#dfe8e4'); [p.box(4 + i * 30, 32, 26, 24, '#6c7a86') for i in range(3)]; p.box(8, 8, 22, 16, STEEL).rect(6, 7, 26, 3, STEELL).box(40, 14, 16, 10, '#c5503f').rect(38, 13, 20, 2, '#e8806a').box(66, 4, 18, 20, '#3d4558').rect(69, 7, 12, 8, '#ffb050'); return p.ink()
def fridge(): return Px().box(0, 0, 40, 66, '#c8d4d8', None, '#7f909a').box(4, 6, 32, 56, '#dfe8e8').rect(6, 26, 3, 14, STEELD).rect(14, 12, 14, 8, '#4a86a8').ink()
def rack(k):
    p = Px().box(0, 0, 46, 78, '#3d4558').rect(3, 3, 40, 72, '#2a2f40'); g = '#7dffa4'
    if k == 0: p.rect(6, 6, 34, 18, '#0f2a24'); [p.rect(7 + i, 15 + round(6 * math.sin(i * .7) * math.sin(i * .15)), 1, 2, g) for i in range(32)]
    if k == 1:
        for x in (13, 33): p.oval(x, 16, 8, 8, '#c8d0d0', '#f4f4ec', '#8a979c').oval(x, 16, 4, 4, '#5a4a44').rect(x, 15, 2, 2, '#f4f4ec')
        p.rect(12, 25, 22, 1, '#a87250')
    if k == 2: p.rect(6, 6, 34, 18, '#0f2a24'); [p.rect(8 + i * 4, 23 - h, 3, h, g) for i, h in enumerate((6, 11, 8, 14, 10, 5, 12, 7))]
    for j in range(2): [p.rect(7 + i * 6, 30 + j * 8, 3, 3, random.Random(k * 9 + j * 5 + i).choice([g, g, '#ffc85a', '#ff5a4a', '#3a6a5c'])) for i in range(6)]
    for i in range(3): p.oval(12 + i * 11, 52, 3, 3, STEEL, STEELL).rect(12 + i * 11, 50, 1, 3, INK)
    [p.rect(7, y, 32, 1, '#171022') for y in range(61, 74, 3)]; return p.ink()
def micdesk(): return Px().box(0, 24, 74, 6, WOODL, None, WOOD).rect(4, 30, 5, 20, WOODD).rect(65, 30, 5, 20, WOODD).box(44, 14, 22, 10, '#5d6873').rect(47, 17, 4, 4, '#ff5a4a').rect(54, 17, 9, 2, '#a9b4b8').box(16, 21, 14, 3, STEELD).line(22, 20, 22, 9, STEELL, 2).box(18, 1, 10, 10, '#a9b4b8', '#e8eeee', '#5d6873').rect(20, 4, 6, 1, INK).rect(20, 7, 6, 1, INK).ink()
def pipe(): 
    p = Px().oval(19, 19, 19, 19, '#a8603c', '#e09a68', '#6a3a30').oval(19, 19, 13, 13, '#0c0a16'); [p.rect(x, y, 2, 2, '#4a2a28') for x, y in ((18, 2), (4, 10), (32, 10), (4, 27), (32, 27), (18, 34))]; return p.line(16, 34, 12, 44, '#5a90a8', 2).ink()
def marks():
    p = Px(); r = random.Random(4)
    for i in range(20): x, y = i % 5 * 17, i // 5 * 13; [p.rect(x + k * 3, y + r.randrange(2), 1, 9, '#dce4dc') for k in range(4)]; p.line(x - 1, y + 8, x + 11, y + 1, '#f4f4ec')
    return p.rect(0, 53, 1, 9, '#dce4dc').rect(3, 53, 1, 9, '#dce4dc').rect(6, 53, 1, 9, '#dce4dc').rect(9, 53, 1, 9, '#dce4dc')
def cellar(): return Px().box(0, 0, 44, 66, STEEL, STEELL, STEELD).box(5, 5, 34, 57, '#5a6675').box(12, 12, 20, 9, '#171022').rect(15, 12, 2, 9, STEELL).rect(20, 12, 2, 9, STEELL).rect(25, 12, 2, 9, STEELL).box(26, 34, 14, 5, '#c89a50').rect(10, 56, 24, 3, '#171022').ink()
def tray(): return Px().rect(0, 5, 22, 2, STEELL).rect(2, 7, 18, 1, STEELD).box(2, 1, 8, 4, '#f6f0e0').oval(15, 2, 2, 2, '#d2332e', '#ff8a6a').ink()
def cow(): return Px().rect(0, 0, 48, 38, '#e8dcbc').rect(2, 2, 44, 34, '#f4eee0').rect(11, 11, 24, 11, '#f8f4ec').rect(14, 12, 7, 5, '#4a3a40').rect(26, 15, 6, 6, '#4a3a40').rect(33, 7, 8, 8, '#f8f4ec').rect(38, 11, 4, 4, '#e8a0a0').rect(35, 9, 1, 2, INK).rect(32, 6, 2, 2, '#4a3a40').rect(12, 22, 3, 7, '#d8ccb8').rect(30, 22, 3, 7, '#d8ccb8').rect(23, 22, 5, 2, '#e8a0a0').rect(10, 11, 1, 9, '#4a3a40').rect(12, 32, 24, 2, '#a86a50').ink()
def scale(): return Px().box(0, 34, 40, 6, STEELD, STEELL).rect(33, 6, 3, 28, STEEL).box(24, 0, 20, 13, '#dfe8e4').rect(27, 3, 14, 7, '#20303c').rect(34, 4, 1, 4, '#ff5a4a').ink()
def bed(): return Px().rect(0, 2, 3, 34, STEELL).rect(75, 10, 3, 26, STEELL).box(0, 20, 78, 9, '#c06a50', '#e8967a', '#7c3c3c').box(4, 14, 18, 7, '#f4eee0').rect(24, 20, 50, 3, '#e8dcc8').rect(30, 29, 42, 4, '#8c4844').ink()
def chair(): return Px().rect(0, 0, 3, 34, WOOD).rect(1, 4, 14, 4, WOODL).box(0, 17, 18, 4, WOODL, None, WOOD).rect(15, 21, 3, 13, WOODD).ink()
def door(): return Px().rect(0, 0, 42, 68, COND).box(4, 4, 34, 64, '#6a7888').box(9, 9, 24, 14, '#4a5666').rect(7, 36, 9, 3, '#e0b45c').rect(7, 39, 9, 1, '#8c6838').rect(10, 60, 22, 2, '#4a5666').ink()
def way(t):  # a dark opening with a sign over it
    p = Px().rect(0, 16, 50, 70, COND).rect(4, 20, 42, 66, '#141626')
    if t == 'UP': [p.rect(4 + i * 5, 79 - i * 8, 42 - i * 5, 8, mix('#3c4458', '#8a96a4', i / 9)).rect(4 + i * 5, 79 - i * 8, 42 - i * 5, 1, '#a9b4be') for i in range(8)]
    if t == 'DOWN': [p.rect(4, 40 + i * 8, 42 - i * 6, 8, mix('#8a96a4', '#262c3e', i / 6)).rect(4, 40 + i * 8, 42 - i * 6, 1, mix('#c0c8cc', '#3a4254', i / 6)) for i in range(6)]
    if t == 'MESS': p.rect(4, 20, 42, 66, '#8a5a3c').rect(8, 24, 34, 62, '#d09a58').rect(24, 24, 1, 62, '#8a5a3c').rect(20, 54, 2, 6, '#5a3a30').rect(28, 54, 2, 6, '#5a3a30')
    p.box(25 - len(t) * 3 - 3, 2, len(t) * 6 + 6, 11, '#d8a838'); label(p, t, 26 - len(t) * 2 - (len(t) > 3), 5, '#2a2030'); return p.ink()
def deadline():  # the switchboard: every light on, and one of them waiting
    p = Px().box(0, 0, 196, 76, '#33243c', '#5a405c', '#1a1224').rect(4, 4, 188, 68, '#241a30')
    for j in range(5):
        for i in range(14): on = (i, j) != (9, 2); p.rect(9 + i * 13, 9 + j * 12, 9, 7, '#140e1c').rect(10 + i * 13, 10 + j * 12, 7, 5, '#e8483c' if on else '#ffc85a').rect(10 + i * 13, 10 + j * 12, 3, 2, '#ff9a80' if on else '#fff0b8')
    return p.ink()
def workdesk():
    p = Px().box(0, 28, 150, 6, WOODL, None, WOOD).rect(4, 34, 142, 14, WOODD)
    for x in (10, 60, 110): p.box(x, 4, 30, 21, '#3d4558').rect(x + 3, 7, 24, 14, '#1c4a64'); [p.rect(x + 5, 9 + i * 3, 18 - i * 5 % 11, 1, '#8fe0f0') for i in range(4)]; p.rect(x + 12, 25, 6, 3, STEELD)
    return p.box(46, 20, 10, 8, '#c5503f').box(98, 23, 6, 5, '#f4eee0').ink()
def boat(): 
    p = Px(); [p.rect(y * 1.3, 14 + y, 104 - y * 2.6, 1, '#ff9a50' if y < 3 else '#f0702c' if y < 12 else '#a8441f') for y in range(18)]; p.rect(0, 11, 104, 4, '#fff0d8').box(38, 0, 30, 11, '#f4eee0').rect(42, 3, 8, 5, '#20405c').rect(55, 3, 8, 5, '#20405c'); label(p, 'SUSAN', 38, 19, '#fff0d8'); return p.ink()
def rail(): p = Px(); [p.rect(x, 0, 3, 26, STEELD).rect(x, 0, 1, 26, STEELL) for x in range(4, 128, 32)]; return p.rect(0, 0, 128, 3, STEEL).rect(0, 0, 128, 1, STEELL).rect(0, 12, 128, 2, STEELD)
def gatefence():
    p = Px()
    for y in range(8, 78):
        for x in range(128):
            if (x + y) % 8 == 0 or (x - y) % 8 == 0: p[x, y] = '#8a98a8' if (x + y) % 16 else '#b8c4cc'
    for x in (0, 60, 124): p.rect(x, 2, 4, 78, STEELD).rect(x, 2, 1, 78, STEELL)
    p.rect(0, 6, 128, 3, STEEL).rect(0, 6, 128, 1, STEELL).rect(0, 77, 128, 2, STEELD); [p.oval(x, 3, 3, 3, STEELL) for x in ()]
    for x in range(0, 128, 8): p.line(x, 4, x + 4, 0, STEELL).line(x + 4, 0, x + 8, 4, STEELL)
    return p
def lampwall(): return Px().rect(5, 0, 2, 8, STEELD).rect(1, 8, 10, 2, STEELD).rect(2, 10, 8, 3, '#fff0b0').ink()
def spill(k):
    r = random.Random(5 + k); p = Px().rect(0, 0, 320, 6, CONL).rect(0, 6, 320, 104, CON).rect(0, 6, 320, 2, COND)
    for y in range(8, 110):
        for x in range(320):
            if by(x, y) < (y - 30) / 160: p[x, y] = COND
    [p.rect(x, 8, 1, 102, COND).rect(x + 1, 8, 1, 102, CONL) for x in range(20, 320, 54)]
    for i in range(6):
        x = 28 + i * 54; p.rect(x, 20, 28, 16, '#1a2034')
        for y in range(26, 110):
            a = 12 + (y - 26) * .09
            for u in range(int(x + 14 - a), int(x + 14 + a) + 1): v = (u * 7 + (u * u) % 5 + y // 3 * 3 - k * 4 * 3 + r.randrange(3)) % 13; p[u, y] = '#f4fafa' if v < 4 else '#bfe0ec' if v < 9 else '#7fb4d0'
    for x in range(320): h = 6 + round(4 * math.sin(x * .2 + k * 2)); p.rect(x, 110 - h, 1, h, '#f4fafa')
    return p
def cello(): return Px().rect(9, 0, 3, 22, WOODD).oval(10, 24, 6, 6, '#b0602c', '#e09050', '#7a3c24').oval(10, 34, 8, 8, '#b0602c', '#e09050', '#7a3c24').rect(6, 28, 9, 3, '#b0602c').rect(10, 4, 1, 34, '#f4eee0').rect(10, 42, 1, 5, STEELL).ink()
def tuba(): return Px().oval(12, 8, 11, 7, '#ffd25e', '#fff0a0', '#b8822e').oval(12, 7, 7, 4, '#8a5a24').rect(9, 14, 7, 10, '#f0b83c').oval(12, 27, 9, 8, '#f0b83c', '#ffe48a', '#b8822e').oval(12, 27, 4, 4, '#5a3a30').rect(1, 18, 8, 2, '#ffd25e').ink()
def van(): 
    p = Px().box(0, 14, 66, 34, '#f4eee0').box(66, 24, 24, 24, '#f4eee0').rect(70, 27, 15, 11, '#4a86a8').rect(0, 36, 90, 5, '#d2332e'); label(p, 'PIZZA', 14, 21, '#d2332e', 2); [p.oval(x, 48, 7, 7, '#2a2438', None, None).oval(x, 48, 3, 3, STEELL) for x in (16, 72)]
    for y in range(13): p.rect(24 + y * .8, y, 22 - y * 1.6, 1, '#ffc850' if y > 2 else '#c07a38')
    return p.rect(29, 4, 3, 2, '#d2332e').rect(37, 5, 3, 2, '#d2332e').rect(33, 8, 3, 2, '#d2332e').ink()
def speaker(): return Px().rect(12, 14, 3, 60, STEELD).rect(12, 14, 1, 60, STEELL).box(0, 2, 12, 9, STEEL).box(16, 2, 12, 9, STEEL).rect(-3, 0, 3, 13, STEELL).rect(28, 0, 3, 13, STEELL).ink()
def ticketdesk(): return Px().box(0, 10, 56, 4, WOODL, None, WOOD).line(6, 14, 14, 34, STEELD, 2).line(48, 14, 40, 34, STEELD, 2).box(8, 4, 12, 6, '#d2332e').rect(30, 7, 14, 3, '#f4eee0').ink()
def throne(): return Px().box(0, 0, 34, 50, '#8c2c44', '#d8607a').rect(-3, 28, 40, 5, '#ffd25e').rect(4, 4, 26, 3, '#ffd25e').box(0, 34, 34, 12, '#5a1c34').ink()
def phonebox(): return Px().box(0, 0, 34, 76, '#c8323c', '#ff7a68', '#7c1c30').rect(5, 12, 24, 54, '#8fc4d0').rect(5, 12, 24, 2, '#d8f0f0').rect(16, 12, 2, 54, '#c8323c').rect(5, 28, 24, 2, '#c8323c').rect(5, 46, 24, 2, '#c8323c').rect(4, 4, 26, 5, '#f4eee0').ink()
EM = {'shock': ('..RR..', '..RR..', '..RR..', '......', '..RR..'), 'sad': ('..B...', '..B...', '.BBB..', '.BBB..', '......'), 'hard': ('.R..R.', 'RR..RR', '......', 'RR..RR', '.R..R.'), 'smile': ('.....N', '..NNNN', '..N..N', 'NNN.NN', 'NNN.NN'), 'calm': ('......', '......', 'K.K.K.', '......', '......')}
def emote(m):
    p = Px().rect(1, 0, 12, 11, '#fffaf0').rect(0, 1, 14, 9, '#fffaf0').rect(5, 11, 3, 1, '#fffaf0').rect(6, 12, 1, 1, '#fffaf0'); 
    return p.art(4, 3, '\n'.join(EM[m]), dict(R='#e0403c', B='#3a78c0', N='#c8781c', K='#3a3448')).ink()
def props():
    one = dict(table=table(), tree=tree(), garland=garland(), kitchen=kitchen(), freezer=fridge(), rack0=rack(0), rack1=rack(1), rack2=rack(2), micdesk=micdesk(), pipe=pipe(), marks=marks(), celldoor=cellar(), tray=tray(), cow=cow(), scale=scale(), bed=bed(), chair=chair(), door=door(), up=way('UP'), down=way('DOWN'), mess=way('MESS'), switchboard=deadline(), workdesk=workdesk(), boat=boat(), rail=rail(), gate=gatefence(), lampwall=lampwall(), wheel=wheel(), cello=cello(), tuba=tuba(), van=van(), speaker=speaker(), ticketdesk=ticketdesk(), throne=throne(), phonebox=phonebox(),
        shelf=w.shelf(1), shelf2=w.shelf(5), gurney=w.gurney(False), iv=w.ivstand(), window=w.window(), moon=w.moon(), sun=w.sun(), floodlight=w.floodlight(), crate=w.crate(), barrel=w.barrel(), pine1=w.pine(120, 58, 1, ('#1f3b48', '#3d6470', '#8fb0b8', '#e8f0f0')), pine2=w.pine(96, 46, 2, ('#1f3b48', '#3d6470', '#8fb0b8', '#e8f0f0')))
    out = {k: [v] for k, v in one.items()}; out['campfire'] = [w.campfire(k) for k in range(4)]; out['spill'] = [spill(0), spill(1)]
    for m in EM: out['say_' + m] = [emote(m)]
    return out
def snow(ice=False):
    p = Px(); r = random.Random(3); a, b, c = ('#e8f0f4', '#b4c8dc', '#8098bc') if not ice else ('#eaf6fa', '#b0d8e4', '#78a8c4')
    for y in range(63):
        for x in range(256): p[x, y] = a if y < 6 + 2 * math.sin(x * .049) else b if by(x, y) > (y - 16) / 60 else c
    for _ in range(34): x, y = r.randrange(240), r.randrange(8, 58); p.rect(x, y, r.randrange(3, 12), 1, a if r.random() < .6 else c)
    if ice:
        for _ in range(8):
            x, y = r.randrange(20, 220), r.randrange(10, 50)
            for _ in range(5): u, v = min(255, max(0, x + r.randrange(-16, 17))), min(62, max(6, y + r.randrange(-4, 5))); p.line(x, y, u, v, '#5a88ac'); x, y = u, v
    return Px({q: k for q, k in p.items() if q[0] < 256 and q[1] < 63})
def peaks(c, lit, H=84, seed=2):
    p = Px(); r = random.Random(seed); pts = [(i * 64 + r.randrange(-12, 13), r.randrange(4, 44)) for i in range(8)]; pts = [(pts[-1][0] - 512, pts[-1][1])] + pts + [(pts[0][0] + 512, pts[0][1])]; ys = {}
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        m = (x0 + x1) // 2; low = max(y0, y1) + r.randrange(14, 26)
        for x in range(x0, x1): ys[x % 512] = (round(y0 + (low - y0) * (x - x0) / max(1, m - x0)) if x < m else round(low + (y1 - low) * (x - m) / max(1, x1 - m)), x >= m)
    for x, (y0, up) in ys.items():
        y0 += (x * 7 % 5 == 0)
        for y in range(y0, H): p[x, y] = lit if y - y0 < 9 + (x * 5 % 7) and y0 < 56 and not (up and y - y0 > 4) else mix(c, lit, .16) if up and by(x, y) < .5 else c
    return p
def crowd(size, shade, t, seed=1, H=64):
    """A row of them, 512 wide, made of the same sprites, darker the farther back they stand."""
    p = Px(); r = random.Random(seed); kinds = {k: [q for q in cast.standing(k)[:2]] for k in range(4)}; x = -20
    while x < 500:
        f = r.choice(kinds[r.randrange(4)]); dx, dy = x, r.randrange(3)
        for (a, b), c in f.items():
            if 0 <= b + dy < H: p[(a + dx) % 512, b + dy] = mix(c, t, shade)
        x += size + r.randrange(0, 8)
    return p
def specks():
    """The same crowd from three hundred feet up."""
    p = Px(); r = random.Random(8); y = 0
    for y in range(120):
        for x in range(512): p[x, y] = '#8ea6c8' if by(x, y) > y / 150 else '#6a82ac'
    y = 6
    while y < 118:
        h = 3 + y // 14; x = r.randrange(4)
        while x < 511:
            c = r.choice(['#2c3c5c', '#3c3458', '#2a4858', '#4a3c50', '#5a3444']); ww = max(1, h // 3); p.rect(x, y - h + 1, ww + (h > 6), h, c); p.rect(x, y - h, max(1, ww), max(1, h // 4), '#a4bcb8'); (h > 7) and p.rect(x, y - h - 1, ww, 1, '#28243c'); x += ww + 1 + r.randrange(1, 3 + h // 3)
        y += 3 + h // 3
    return Px({(x % 512, y): c for (x, y), c in p.items() if 0 <= y < 120})
def damtop(): return Px({(x, y): (CONL if y < 3 else '#f0f6f8' if y < 7 + 2 * math.sin(x * .098) else CON if by(x, y) > (y - 14) / 60 else COND) if x % 64 or y < 9 else COND for x in range(256) for y in range(63)})
def layers():
    L = w.layers(); keep = ['ground_concrete', 'ground_lino', 'ground_tile', 'ground_stone', 'ground_field', 'ground_wood', 'wall_cache', 'wall_cellar', 'wall_lab', 'wall_ward', 'wall_shop', 'wall_school', 'wall_house'] + [a + t for t in ('dusk', 'night', 'dawn') for a in ('sky_', 'far_')]
    out = {k: L[k][2] for k in keep}; out['ground_snow'] = snow(); out['ground_ice'] = snow(True); out['ground_top'] = damtop(); out['specks'] = specks()
    for t, c, l in (('dusk', '#5b4a78', '#d8a8b0'), ('night', '#2c4468', '#a8c4dc'), ('dawn', '#8a80a8', '#fff0e0')): out['peaks_' + t] = peaks(c, l)
    out['crowd0'] = crowd(17, .62, '#22304e', 1); out['crowd1'] = crowd(19, .36, '#22304e', 2); out['crowd2'] = crowd(24, .1, '#22304e', 3)
    return out
