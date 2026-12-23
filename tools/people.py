"""Every character, built from small pixel grids: one per body part, posed frame by frame.
All face right. Feet stand on y=52, body centre is x=28, in a 64 x 56 frame."""
INK = '#160f1c'
W, H, FOOT = 64, 56, 53
G = lambda t: [l for l in t.strip('\n').split('\n')]

Z_HEAD = G("""
...HH.H..HH.....
..HHHHHHHHPP....
.HHHHHHHHPpPPh..
.HHHhSSSSSPpShh.
.HHsSSSSSSSSShh.
.HssDDDSSSDDDSh.
.ssDWWWDSDWWWDS.
.ssDWRWDSDWRWDS.
.sssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..sssSMMMMMMMMS.
...ssMTMTTMTMTs.
...sssMMMMMMMM..
....ssMTMMTMTs..
.....ssssSSSs...""")
Z_BALD = G("""
................
....sSSSSSSS....
..ssSSSSSSShhh..
.ssSSPPSSSSShhh.
.ssSPppPSSSSShh.
.sssDDDSSSDDDSh.
.ssDWWWDSDWWWDS.
.ssDWRWDSDWRWDS.
.sssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..sssSMMMMMMMMS.
...ssMTMTTMTMTs.
...sssMMMMMMMM..
....ssMTMMTMTs..
.....ssssSSSs...""")
Z_LONG = G("""
....HHHHHHH.....
..HHHkHHHHkHH...
.HHHkHHHHHHkHH..
.HHkHHHSSHHHHHH.
HHHHHSSSSSSHSHH.
HHkssDDDSSDDDSH.
HHksDWWWDDWWWDS.
HHHsDWRWDDWRWDS.
HHkssDDDSSDDDSS.
HHHHsSSSDDSSSSS.
HHkHssMMMMMMMMS.
HHHHssMTMTTMTMs.
.HHkHssMMMMMMM..
.HkHHssTMMTMs...
..HH.HsssSSSs...""")
Z_CAP = G("""
...QQQQQQQQ.....
..QQQQQQQQQlQ...
.QQQQQQQQQQllQ..
.QQQQQQQQQQQQQ..
.qqqqqqqqqqqqqqq
.HssDDDSSSDDDqqq
.ssDWWWDSDWWWDS.
.ssDWRWDSDWRWDS.
.sssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..sssSMMMMMMMMS.
...ssMTMTTMTMTs.
...sssMMMMMMMM..
....ssMTMMTMTs..
.....ssssSSSs...""")
Z_TORSO = G("""
..cCCCSSSCCL..
.ccCCCCSCCCLL.
.ccCCCCCCCCCL.
.ccCCCCCCCCCL.
.ccCBBBCCCCCC.
.ccBBBBBCCCCC.
.ccCBBBBCCCCC.
.ccCCBBCCsSSC.
.ccCCBCCsTTTC.
.ccCCCCCsSSSC.
.ccCCCCCsTTT..
..cC.CCC.CCC..
..c...C...C...""")
Z_ARM = G("""
.CCCCL...........
cCCCCCLSSSh......
cCCCCCCSSSSShhS..
.ccCcCsSSSSSSSSSS
..c..c.ssssssSSsS
............sS.sS
............s..s.""")
Z_ARM_DOWN = G("""
.CCCL.
cCCCCL
cCCCCC
cCCCCC
.cCcC.
.sSSS.
.sSSh.
.sSSS.
.sSSS.
.sSSSS
.s.s.S""")
LEG = G("""
jJJJJ..
jJJJJ..
jJJJJ..
jJSSJ..
jJsSJ..
jJJJJ..
jJJJJ..
jJ.JJ..
.sSS...
OOOOoo.
OOOOOOO""")
H_LEG = G("""
jJJJK..
jJJJK..
jJJJK..
jJJJK..
jJJJK..
jJJJK..
jJJJK..
jJJJJ..
jjJJJ..
OOOOoo.
OOOOOOw""")

P_HEAD = G("""
....HHHHH.HH....
..HHHkkHHHHHH...
.HHHkHHHHHkkHH..
.HHHHHHHHHHHkHH.
.HHHHHHSHHSHHHH.
.HHHHSSSSSSSHSh.
.HHsSDDSSSSDDSh.
.HssSwDSSSSwDSh.
.sssSwDSSSSwDSS.
..ssSSSSSSSSSSS.
..ssaaSSSSSaaSS.
...ssSSSmmSSSS..
...sssSSSSSSS...
.....ssssSS.....""")
P_TORSO = G("""
..cCCCCwwCCL..
.ccCCCwwwwCLL.
.ccCCCCwwCCCL.
.ccCCCCwwCCCL.
.ccCCCCvwCCCL.
.ccCCCCvwCCCL.
.ccCCCCCvCCCL.
.ccCcccCvCCCC.
.ccCCCCCvCCCC.
.ccCCCCCvCCCC.
.cccccccccccc.
..nnnnnnnyyn..""")
P_ARM_DOWN = G("""
.CCCL.
cCCCCL
cCCCCC
cCCCCC
cCCCCC
cCCCCC
.cCCC.
.bbbb.
.sSSS.
..SSS.""")
P_ARM_FWD = G("""
.CCCCCCCL....
cCCCCCCCCbSS.
cCCCCCCCCbSSS
.cccccccCbSS.""")
P_ARM_UP = G("""
.....bSS
....CbSS
...CCCb.
..CCCC..
.CCCC...
cCCCC...
cCCC....""")
TORCH = G("""
gggG.
gwggGl
gwggGl
GGGG.""")
MACHETE_UP = G("""
......gg
.....gwg
....gwgg
....gwg.
...gwgG.
..gwgG..
..gwG...
.gwgG...
.nGG....
nN......""")
MACHETE_FWD = G("""
...ggggggggg.
nNnwwwwwwwwgg
nNnGgggggggg.
...GGGGGG....""")
MACHETE_DOWN = G("""
nN.......
.NGG.....
..gwgG...
..Ggwgg..
...Ggwgg.
....Ggwgg
.....Ggwg
......ggg""")
GUN = G("""
..........gggggggggg
.nnnNGGGGGGgggggggww
nnnnNNGGnnnnnGGGGGG.
nnNN..G.NNNNN.......
nN..................""")

W_HEAD = G("""
...QQQQQQQQQ....
..QQQQQQQQlllQ..
.QQQQQQQQQQllQ..
.QQQQQQwwwQQQQ..
.qqqqqqqqqqqqqqq
.HsSSSSSSSSSqqqq
.HsSDDSSSSDDSh..
.ssSwDSSSSwDSh..
.ssSSSSSSSSSSS..
.HHSSSSSSSSSSH..
.HHHHkkkkkkHHH..
.HHkHHmmmmHHkH..
..HHkHHHHHHkH...
...HHHkHHHHH....
.....HHHHH......""")
W_TORSO = G("""
..cCCCwwwwCL..
.ccCCCCwwCCLL.
.ccCCCCwwCCCL.
.cCccCCwwCccL.
.cCCCCCwwCCCL.
.ccCCCCwwCCCL.
.cCcccCwwCccC.
.cCCCCCwwCCCC.
.ccCCCCwwCCCC.
.ccCCCCwwCCCC.
.ccCCCCnnCCCC.
.ccCCCCJJCCCC.
..cCCC.JJ.CCC.""")
LANTERN = G("""
..GG..
.G..G.
.GGGG.
.lyyl.
.ywwy.
.ywwy.
.lyyl.
GGGGGG""")
D_HEAD = G("""
.....HHHHH......
..HHHHkkHHHHH...
.HHHHkHHHHkHHH..
HHHHHHHHHHHkHHH.
HHkHHHSSSHHHHHH.
HHHHSSSSSSSSHSh.
.HHsSDDSSSSDDSh.
.HssSwDSSSSwDSh.
HHssSwDSSSSwDSS.
HHssSSSSSSSSSSS.
HHsssSSSSSSSSS..
.HHssSSSmmmSS...
.HH.ssSSSSSS....
......sssS......""")
CLIP = G("""
..GG...
NnnnnnN
nwwwwwn
nwGGGwn
nwwwwwn
nwGGwwn
nwwwwwn
nwGGGwn
nnnnnnn""")

BASE = {'W': '#fff3c4', 'R': '#d2332e', 'D': '#2f2033', 'M': '#5a1522', 'T': '#efe6c8', 'B': '#6e1420', 'O': '#33283a', 'o': '#6b5262', 'P': '#e58a93', 'p': '#b85a6d', 'w': '#fbeedd', 'v': '#a79aa0', 'g': '#a9b4b8', 'G': '#5d6873', 'n': '#8a563a', 'N': '#54312a', 'y': '#f6c35a', 'l': '#ffe9a8', 'b': '#8fd0d6'}
ZS = {'S': '#a3b48c', 's': '#6f8768', 'h': '#cbd8a8'}, {'S': '#9fb3b0', 's': '#6b8088', 'h': '#cddcd0'}, {'S': '#bcb083', 's': '#8a7a5c', 'h': '#dfd5a4'}, {'S': '#8fae9a', 's': '#5b7c78', 'h': '#bcd4b0'}
def pal(**k): return {**BASE, **k}
def shirt(d, m, l): return {'c': d, 'C': m, 'L': l}
JEANS, KHAKI, GREY, WINE = [dict(j=a, J=b, K=c) for a, b, c in (('#30415c', '#4a6782', '#6d8fa6'), ('#574539', '#7d6750', '#a28a68'), ('#31333f', '#4b5060', '#6c7484'), ('#3b2740', '#5b3d5c', '#7f597a'))]
Z_KINDS = [
    (Z_HEAD, pal(**ZS[0], **shirt('#7c2c35', '#b5483f', '#d9705a'), **JEANS, H='#3d2b38')),
    (Z_BALD, pal(**ZS[1], **shirt('#2c5560', '#437c84', '#6ba8a4'), **KHAKI, H='#3d2b38')),
    (Z_LONG, pal(**ZS[2], **shirt('#8a5a2c', '#d09a45', '#eec46c'), **WINE, H='#5b3230', k='#7e4a3c')),
    (Z_CAP, pal(**ZS[3], **shirt('#4a3560', '#715088', '#9a78ac'), **GREY, H='#3d2b38', Q='#a9433b', q='#6f2830', l='#d9705a')),
]
PLAYER = pal(S='#e0a27c', s='#b57359', h='#f6c9a0', H='#4a2c2e', k='#73463a', m='#8c4440', a='#e28a72', O='#8c2d35', o='#d9584a', **shirt('#a8702a', '#e6a83c', '#ffd36b'), **JEANS)
WADE = pal(S='#d9987a', s='#aa6a55', h='#f0bd98', H='#6b5a50', k='#93806e', m='#7a3a38', Q='#f0782f', q='#a8461f', l='#ffb070', **shirt('#46392f', '#6e5a42', '#947b58'), **JEANS)
DANA = pal(S='#a8705a', s='#7c4b42', h='#c98f70', H='#2b1c26', k='#4a3140', m='#6b2f35', **shirt('#24524f', '#3b7d73', '#63aa94'), **GREY)

def stamp(px, art, x, y, p, dark=0, line=True):
    body = {}
    for r, row in enumerate(art):
        for c, ch in enumerate(row):
            if ch != '.': body[x + c, y + r] = shade(p[ch], .72) if dark else p[ch]
    if line:
        for a, b in list(body):
            for q in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if q not in body: body[q] = INK
    px.update(body)
def shade(c, k): return '#' + ''.join('%02x' % max(0, min(255, round(int(c[i:i + 2], 16) * k))) for i in (1, 3, 5))

STEP = [((5, 0), (-3, 0), 0), ((3, -1), (-1, 0), -1), ((-1, -2), (2, 0), -1), ((-3, 0), (5, 0), 0), ((-1, 0), (3, -1), -1), ((2, 0), (-1, -2), -1)]
Z_STEP = [((5, 0), (-3, 0), 0, 0, 0), ((2, -1), (-1, 0), -1, 1, -1), ((-3, 0), (4, 0), 0, 0, 0), ((-1, 0), (2, -1), -1, -1, 1)]

def zombie(kind, back=(3, 0), front=(-1, 0), bob=0, hx=0, arm=0, arms='out', lean=0, low=0):
    head, p = Z_KINDS[kind]; px = {}; X, L = 21, FOOT - 11; T = L - 12 + bob + low
    if arms == 'out': stamp(px, Z_ARM, X + 9 + lean, T - 3 - arm, p, 1)
    else: stamp(px, Z_ARM_DOWN, X + 9, T + 2, p, 1)
    leg = LEG[low:] if low else LEG
    stamp(px, leg, X + 4 + back[0], L + low + back[1], p, 1); stamp(px, leg, X + 3 + front[0], L + low + front[1], p)
    stamp(px, Z_TORSO, X + lean // 2, T, p); stamp(px, head, X + 1 + hx + lean, T - 14, p)
    if arms == 'out': stamp(px, Z_ARM, X + 4 + lean, T + 3 + arm, p)
    else: stamp(px, Z_ARM_DOWN, X + 3, T + 2, p)
    return px
def fallen(px, x=0):
    """Tip a standing figure onto its back. Exact quarter turn, so every pixel survives."""
    out = {(66 - y + x - 8, FOOT - 1 - (40 - a) // 1 + 0): c for (a, y), c in px.items() if 12 <= a <= 40}
    hi = max(b for _, b in out); return {(a, b - hi + FOOT): c for (a, b), c in out.items() if 0 <= a < W}
def zombie_frames(k):
    walk = [zombie(k, *s) for s in Z_STEP]
    return walk + [zombie(k, (4, 0), (-3, 0), -1, -2, -5, lean=-2), zombie(k, (6, 0), (-4, 0), 1, 2, 1, lean=6),
        zombie(k, (2, 0), (-3, 0), 1, -3, -4, lean=-4), zombie(k, (4, 0), (-2, 0), 0, -4, -5, lean=-5, low=5), fallen(zombie(k, arms='down')),
        zombie(k, (2, 0), (0, 0), 0, 1, 0, arms='down'), zombie(k, (2, 0), (0, 0), 1, 2, 0, arms='down')]

def human(head, torso, p, back=(3, 0), front=(-1, 0), bob=0, arm='down', swing=0, low=0, hold=None, lean=0, hx=0, far='torch', blink=False):
    px = {}; X, L = 21, FOOT - 11; T = L - 11 + bob + low; hy = T - 13 if len(head) == 14 else T - 14
    if far == 'torch': stamp(px, P_ARM_FWD, X + 8 + lean, T + 2, p, 1); stamp(px, TORCH, X + 20 + lean, T + 2, p)
    elif far == 'down': stamp(px, P_ARM_DOWN, X + 9 - swing, T + 2, p, 1)
    elif far == 'gun': stamp(px, P_ARM_FWD, X + 8 + lean, T + 2, p, 1)
    leg = H_LEG[low:]; stamp(px, leg, X + 4 + back[0], L + low + back[1], p, 1); stamp(px, leg, X + 3 + front[0], L + low + front[1], p)
    stamp(px, torso, X + lean // 2, T, p); stamp(px, head, X + 1 + hx + lean, hy, p)
    if blink:
        for dx in (5, 6, 11, 12): px[X + 1 + hx + lean + dx, hy + 7] = p['S']; px[X + 1 + hx + lean + dx, hy + 8] = p['s']
    ax, ay = X + 3 + lean, T + 2
    if hold == 'gun': stamp(px, GUN, X + 9 + lean, T + 1, p)
    if arm == 'down': stamp(px, P_ARM_DOWN, ax + swing, ay, p)
    elif arm == 'fwd':
        if hold == 'machete': stamp(px, MACHETE_FWD, ax + 12, ay, p)
        stamp(px, P_ARM_FWD, ax, ay + 1, p)
    elif arm == 'up':
        if hold == 'machete': stamp(px, MACHETE_UP, ax + 5, ay - 14, p)
        stamp(px, P_ARM_UP, ax, ay - 5, p)
    elif arm == 'low':
        if hold == 'machete': stamp(px, MACHETE_DOWN, ax + 9, ay + 6, p)
        stamp(px, P_ARM_FWD, ax, ay + 4, p)
    if hold == 'lantern': stamp(px, LANTERN, ax + swing + 1, ay + 11, p)
    if hold == 'clip': stamp(px, CLIP, ax + 11, ay + 1, p); stamp(px, P_ARM_FWD, ax, ay + 5, p)
    return px
def player_frames():
    h = lambda **k: human(P_HEAD, P_TORSO, PLAYER, **k); sw = [-3, -1, 1, 3, 1, -1]
    return ([h(), h(bob=1)] + [h(back=a, front=b, bob=c, swing=sw[i]) for i, (a, b, c) in enumerate(STEP)] + [h(low=5, lean=2), h(low=5, lean=2, back=(5, 0), front=(-3, 0))]
        + [h(arm='up', lean=-1, back=(4, 0), front=(-2, 0)), h(arm='fwd', lean=3, back=(6, 0), front=(-4, 0))]
        + [h(arm='up', hold='machete', lean=-2, back=(4, 0), front=(-2, 0)), h(arm='fwd', hold='machete', lean=3, back=(6, 0), front=(-4, 0)), h(arm='low', hold='machete', lean=3, back=(6, 0), front=(-4, 0))]
        + [h(arm='fwd', hold='gun', far='gun', back=(5, 0), front=(-3, 0)), h(arm='fwd', hold='gun', far='gun', back=(5, 0), front=(-4, 0), lean=-3)]
        + [h(lean=-4, hx=-1, bob=1, arm='up', far='down'), fallen(h(far='down')), h(blink=True)])
def walker_frames(head, torso, p, hold=None):
    h = lambda **k: human(head, torso, p, far='down', hold=hold, **k)
    return [h(), h(bob=1)] + [h(back=a, front=b, bob=c, swing=0 if hold else s) for (a, b, c), s in zip(STEP, [-3, -1, 1, 3, 1, -1])] + [fallen(human(head, torso, p, far='down'))]
def child():
    """Junie: Dana's colours, a smaller body."""
    p = {**DANA, **shirt('#8c3d58', '#d9688a', '#f59ab0')}; px = {}
    stamp(px, H_LEG[6:], 25, FOOT - 5, p, 1); stamp(px, H_LEG[6:], 22, FOOT - 5, p); stamp(px, [r[1:12] for r in P_TORSO[:8]], 21, FOOT - 13, p); stamp(px, D_HEAD, 19, FOOT - 26, p); return px

R = [G("""
......ii.ii...
.....ipiip....
.....ipiip....
.....iiiiw....
....iiiiiww...
....iiiDwww...
.iiiiiiiwwwp..
iiiiiiiiwww...
wiiiiiiwww....
wwiiiiiww.....
.iiwwiiw......
.iww.ww......."""), G("""
.....ii.ii....
....ipiip.....
....ipiip.....
....iiiiiw....
...iiiiiiww...
.iiiiiiDwww...
iiiiiiiiwwwp..
iiiiiiiiwww...
wiiiiiiiww....
wiiiiiiww.....
ii......ww....
i........w....""")]
RP = {'i': '#d8c6b2', 'w': '#fff6e8', 'p': '#e58a93', 'D': '#241a2c'}
def rabbit_frames():
    out = []
    for art, y in ((R[0], 0), (R[1], -3), (R[1], -5), (R[0], -1)):
        px = {}; stamp(px, art, 5, 11 + y, RP); out.append(px)
    return out
def fat(px):
    """The big one: a wider, taller build made by repeating chosen rows and columns, not by scaling."""
    ex, ey = {24, 27, 30, 33}, {31, 33, 35, 44, 46, 28}; out = {}; mx, my, a = {}, {}, 0
    for x in range(W): mx[x] = [a] + ([a + 1] if x in ex else []); a += len(mx[x])
    a = 0
    for y in range(H + 1): my[y] = [a] + ([a + 1] if y in ey else []); a += len(my[y])
    for (x, y), c in px.items():
        body = y > 26
        for i, X in enumerate(mx[x]):
            for j, Y in enumerate(my[y]): out[X, Y] = c
    return out
def people():
    out = {f'zombie{k}': (W, H, zombie_frames(k)) for k in range(4)}
    out['brute'] = (72, 62, [{(x, y): c for (x, y), c in fat(f).items() if x < 72 and y < 62} for f in zombie_frames(1)])
    out['player'] = (W, H, player_frames()); out['wade'] = (W, H, walker_frames(W_HEAD, W_TORSO, WADE, 'lantern'))
    out['dana'] = (W, H, [human(D_HEAD, P_TORSO, DANA, far='down', arm='none', hold='clip', bob=b) for b in (0, 1)]); out['islander'] = (W, H, [human(P_HEAD, W_TORSO, pal(S='#8a5a48', s='#643e38', h='#b07a5c', H='#d8d0c4', k='#f4eee0', m='#5a2f30', a='#a86a50', O='#5b4a3c', o='#7a644c', **shirt('#2d5a7a', '#4a86a8', '#82b8c8'), **KHAKI), arm='up', far='none', bob=b) for b in (0, 1)]); out['junie'] = (W, H, [child()]); out['rabbit'] = (24, 24, rabbit_frames())
    return out
