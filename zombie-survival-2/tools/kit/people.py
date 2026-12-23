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

Z_SCREAM = G("""
....HHHHHHH.....
..HHkHHHHHHkH...
.HHkHHHHHHHHHH..
.HHHHSSSSSSSHHH.
HHkHSDDDSSDDDSH.
HHHsSDWDDSDWDSH.
HkHsSDDDSSDDDSH.
HHHssSSSSSSSSSH.
HHkHsSMMMMMMMSH.
HHHHsMMMMMMMMMH.
.HkHsMMMMMMMMMH.
.HHHsMMTMMMTMMk.
HHkHssMMMMMMMSH.
.HHHHssMMMMMSH..
..HH..sssSSs....""")
Z_HELM = G("""
...QQQQQQQQ.....
..QlllQQQQQQ....
.QllQQQQQQQQQ...
.QlQQQQQQQQQQQ..
.QQQQQQQQQQQQQ..
.QqvvvvvvvvvvvQ.
.QqvwvvvvvvvvvQ.
.QqvWRvvvvWRvvQ.
.QqvvvvvvvvvvvQ.
.QqqqqqqqqqqqqQ.
.qssSMMMMMMMMS..
..qsMTMTTMTMTs..
...ssMMMMMMMM...
....ssMTMMTMTs..
.....ssssSSSs...""")
Z_SCOUT = G("""
....QQQQQQQ.....
...QQQQQQQQQ....
...QQQQQQQQQ....
...qqqqqyqqq....
QQQQQQQQQQQQQQQQ
.HssDDSSSDDDSq..
.ssDWWDSDWWWDS..
.ssDWRDSDWRWDS..
.ssSDDSSSDDDSS..
..ssSSSSDDSSSS..
..ssHHHHHHHHHS..
...sMTMTTMTMTs..
...sssMMMMMMMM..
....ssMTMMTMTs..
.....ssssSSSs...""")
Z_WADE = G("""
...QQQQQQQQQ....
..QQQQQQQQlllQ..
.QQQQQQQQQQllQ..
.QQQQQQwwwQQQQ..
.qqqqqqqqqqqqqqq
.HsDDDSSSDDDqqqq
.sDWWWDSDWWWDh..
.sDWRWDSDWRWDh..
.ssDDDSSSDDDSS..
.HHSSSSDDSSSSH..
.HHsMMMMMMMMMH..
.HHHMTMTTMTMTH..
..HHkMMMMMMMH...
...HHHTMMTMHH...
.....HHHHHH.....""")
Z_THEO = G("""
................
.....HHHHHHH....
...HHHHHHkHHHH..
..HHhSSSSSSHSh..
.HHsSSPPSSSSSh..
.HssDDDSSSDDDSh.
.ssDWWWDSDWWWDS.
.ssDWBWDSDWBWDS.
.sssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..ssSSSSSSSSSSS.
..ssMMMMMMMMMMS.
...sMTMTMTMTMTs.
....ssMMMMMMMs..
.....ssssSSSs...""")
PRIYA_HEAD = G("""
.....rrrrrr.....
...rrRRRRRRrr...
..rRRRRRRRRRRr..
..rrrrrrrrrrrrr.
.HHHHSSSSSSSHHH.
.HkHSSSSSSSSSHH.
HHHsSDDSSSSDDSH.
HkHsSwDSSSSwDSH.
HHHsSwDSSSSwDSS.
.HHssSSSSSSSSSS.
.HkssSSSSSSSSS..
.HHHssSmwwwmS...
..HHsssSmmmS....
..HH..sssS......""")
MORT_HEAD = G("""
................
.....SSSSSSS....
...SSSShhSSSSS..
..HSSSSSSSSSSS..
.HHSSSSSSSSSSSH.
.HHsGGGGSGGGGSH.
.HHGwwwDGwwwDGH.
.HHGwwwDGwwwDG..
..ssGGGGSGGGGS..
..ssSSSSSSSSSSS.
..ssSHHHHHHHHS..
...ssSSmmmmSS...
...sssSSSSSS....
.....ssssSS.....""")
KEV_HEAD = G("""
.....HH.HH.H....
...HHHHHHHHHHH..
..HHkHHkHHHkHHH.
.HHHHHHHHHHHHHH.
.HkHSHHSSHHSHHH.
.HHSSSSSSSSSHSh.
..HsSDDSSSSDDSh.
..ssSwDSSSSwDSh.
..ssSwDSSSSwDSS.
..ssSSSSSSSSSSS.
..ssSSSSSSSSSSS.
...ssSSSmmmmS...
...sssSSSSSS....
.....ssssSS.....""")
FINCH_HEAD = G("""
.....HHHHHH.....
...HHHkkkHHHH...
..HHkkHHHHHHHH..
..HHHHHHHHHHHH..
.HHHHSSSSSSSHH..
.HHHSSSSSSSSSH..
.HHsSDDSSSSDDS..
.HHsSwDSSSSwDS..
.HHsSwDSSSSwDSS.
..HssSSSSSSSSSS.
..HssSSSSSSSSS..
...ssSSmmmmSS...
...sssSSSSSS....
.....sssS.......""")
COAT_TORSO = G("""
..cCCCwwwCCL..
.ccCCwuuwCCLL.
.ccCCCwuwCCCL.
.ccCCCwuwCCCL.
.ccCCCwuwCCCL.
.cCCCCwuwCCCL.
.cCCCCCwCCCCL.
.cCcccCwCccCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCC.w.CCCC.""")
PEW = G("""
ggggggww
GGGGGGg.
nn......
nN......""")
WRENCH = G("""
.........gg
nnnnggggggw
NNNNGGGGGG.
.........gg""")
BASE = {'r': '#8c3d58', 'u': '#3d5a78', 'W': '#fff3c4', 'R': '#d2332e', 'D': '#2f2033', 'M': '#5a1522', 'T': '#efe6c8', 'B': '#6e1420', 'O': '#33283a', 'o': '#6b5262', 'P': '#e58a93', 'p': '#b85a6d', 'w': '#fbeedd', 'v': '#a79aa0', 'g': '#a9b4b8', 'G': '#5d6873', 'n': '#8a563a', 'N': '#54312a', 'y': '#f6c35a', 'l': '#ffe9a8', 'b': '#8fd0d6'}
ZS = {'S': '#a3b48c', 's': '#6f8768', 'h': '#cbd8a8'}, {'S': '#9fb3b0', 's': '#6b8088', 'h': '#cddcd0'}, {'S': '#bcb083', 's': '#8a7a5c', 'h': '#dfd5a4'}, {'S': '#8fae9a', 's': '#5b7c78', 'h': '#bcd4b0'}
def pal(**k): return {**BASE, **k}
def shirt(d, m, l): return {'c': d, 'C': m, 'L': l}
JEANS, KHAKI, GREY, WINE = [dict(j=a, J=b, K=c) for a, b, c in (('#30415c', '#4a6782', '#6d8fa6'), ('#574539', '#7d6750', '#a28a68'), ('#31333f', '#4b5060', '#6c7484'), ('#3b2740', '#5b3d5c', '#7f597a'))]
Z_KINDS = [
    (Z_HEAD, pal(**ZS[0], **shirt('#7c2c35', '#b5483f', '#d9705a'), **JEANS, H='#3d2b38')),
    (Z_BALD, pal(**ZS[1], **shirt('#2c5560', '#437c84', '#6ba8a4'), **KHAKI, H='#3d2b38')),
    (Z_LONG, pal(**ZS[2], **shirt('#8a5a2c', '#d09a45', '#eec46c'), **WINE, H='#5b3230', k='#7e4a3c')),
    (Z_CAP, pal(**ZS[3], **shirt('#4a3560', '#715088', '#9a78ac'), **GREY, H='#3d2b38', Q='#a9433b', q='#6f2830', l='#d9705a')),
    (Z_SCREAM, pal(S='#c9cfc4', s='#8f9c9c', h='#e6eadc', **shirt('#8c8894', '#c4c0c4', '#ece6e0'), J='#c4c0c4', j='#8c8894', K='#ece6e0', H='#241a2c', k='#4a3a52')),
    (Z_HELM, pal(S='#9fb3b0', s='#6b8088', h='#cddcd0', **shirt('#1b2740', '#2d4066', '#4c648c'), **GREY, H='#241a2c', Q='#2d4066', q='#1b2740', l='#6f8ab0', v='#7f9aa8')),
    (Z_SCOUT, pal(**ZS[0], **shirt('#6a5a34', '#978552', '#c2b078'), **KHAKI, H='#7a7068', Q='#6e5a34', q='#4a3a24', y='#ffd25e')),
    (Z_WADE, pal(**ZS[2], **shirt('#46392f', '#6e5a42', '#947b58'), **JEANS, H='#6b5a50', k='#93806e', Q='#f0782f', q='#a8461f', l='#ffb070')),
    (Z_BALD, pal(**ZS[3], **shirt('#6a3f52', '#94607a', '#b9869c'), **KHAKI, H='#b8b0b0')),
    (Z_THEO, pal(S='#a8b8a4', s='#6f8478', h='#d2dcc0', **shirt('#8fa6a8', '#c2d4d0', '#e8f0e8'), J='#c2d4d0', j='#8fa6a8', K='#e8f0e8', H='#4a2c2e', k='#73463a', B='#e6a83c')),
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
    if hold == 'pew': stamp(px, PEW, X + 17 + lean, T + 1, p)
    if hold == 'wrench' and arm == 'fwd': stamp(px, WRENCH, X + 14 + lean, T + 2, p)
    if hold == 'wrench' and arm == 'down': stamp(px, WRENCH, X + 5 + swing, T + 10, p)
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
def walker_frames(head, torso, p, hold=None, hit=None):
    """Idle 0-1, walk 2-7, down 8, attack 9."""
    arm = 'none' if hold == 'clip' else 'down'; h = lambda **k: human(head, torso, p, **{**dict(far='down', hold=hold, arm=arm), **k})
    return [h(), h(bob=1)] + [h(back=a, front=b, bob=c, swing=0 if hold else s) for (a, b, c), s in zip(STEP, [-3, -1, 1, 3, 1, -1])] + [fallen(human(head, torso, p, far='down')), h(arm='fwd', far='gun' if hit == 'pew' else 'down', hold=hit or hold, lean=0 if hit == 'pew' else 4, back=(5, 0), front=(-3, 0))]
def crawler_frames(k):
    """Lies on its front and drags itself along."""
    def low(dy, reach):
        px = {}; p = Z_KINDS[k][1]; stamp(px, [r[:7] for r in LEG[5:]], 6, FOOT - 7, p, 1); stamp(px, [r[1:12] for r in Z_TORSO[4:]], 13, FOOT - 9, p); stamp(px, Z_KINDS[k][0], 23, FOOT - 15 + dy, p); stamp(px, Z_ARM, 27 + reach, FOOT - 7, p); return px
    a, b, c = low(0, 0), low(-1, 4), low(-2, 8); flat = {(x, y + 1): v for (x, y), v in low(1, 0).items() if y + 1 <= FOOT}; return [a, b, c, b, low(-4, 2), low(-2, 10), low(-3, -3), flat, flat, a, a]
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
    ex, ey = {24, 27, 30, 33}, {31, 33, 35, 44, 46, 28}; out = {}; mx, my, a = {}, {}, -4
    for x in range(-4, W + 40): mx[x] = [a] + ([a + 1] if x in ex else []); a += len(mx[x])
    a = -9
    for y in range(-9, H + 40): my[y] = [a] + ([a + 1] if y in ey else []); a += len(my[y])
    for (x, y), c in px.items():
        body = y > 26
        for i, X in enumerate(mx[x]):
            for j, Y in enumerate(my[y]): out[X, Y] = c
    return out
def big(k, times=1, w=72, h=62):
    out = []
    for f in zombie_frames(k):
        for _ in range(times): f = fat(f)
        out.append({(x, y): c for (x, y), c in f.items() if x < w and y < h})
    return w, h, out
PRIYA = pal(S='#b57a50', s='#855438', h='#d69c6c', H='#241a24', k='#46303c', m='#7a3a34', r='#a8382f', R='#d9584a', **shirt('#2d4a70', '#4a70a0', '#7aa0c4'), **JEANS)
MORT = pal(S='#e0b090', s='#b48068', h='#f6d0b0', H='#c8c0bc', k='#e8e2dc', m='#8c5a50', G='#4b4050', **shirt('#6a3f52', '#94607a', '#b9869c'), **KHAKI)
KEV = pal(S='#d8a888', s='#a87860', h='#f0c8a8', H='#b0602c', k='#d98a48', m='#8c4a40', **shirt('#c46a24', '#ee9440', '#ffb870'), J='#ee9440', j='#c46a24', K='#ffb870')
FINCH = pal(S='#ecc8b0', s='#c09880', h='#fbe2d0', H='#a8a4b0', k='#d8d4dc', m='#a03a48', **shirt('#a8b0bc', '#dfe4e6', '#ffffff'), **GREY)
THEO = pal(a='#c98f6c', O='#4a2c2e', o='#73463a', S='#e8b48c', s='#b88060', h='#fbd6b0', H='#4a2c2e', k='#73463a', m='#8c4a40', **shirt('#8fa6a8', '#c2d4d0', '#e8f0e8'), J='#c2d4d0', j='#8fa6a8', K='#e8f0e8')
MUM = pal(S='#e0a27c', s='#b57359', h='#f6c9a0', H='#8a6a5c', k='#c8b0a0', m='#a03a48', a='#c98f6c', **shirt('#4a6a4a', '#6f9468', '#9cc08c'), **KHAKI)
BERN = pal(S='#8a5a48', s='#643e38', h='#b07a5c', H='#d8d0c4', k='#f4eee0', m='#5a2f30', a='#a86a50', O='#5b4a3c', o='#7a644c', **shirt('#2d5a7a', '#4a86a8', '#82b8c8'), **KHAKI)
def people():
    out = {f'zombie{k}': (W, H, zombie_frames(k)) for k in range(4)}
    out['screamer'], out['cop'], out['mortz'], out['wadez'] = [(W, H, zombie_frames(k)) for k in (4, 5, 8, 7)]
    out['crawler'], out['crawler2'] = [(W, H, crawler_frames(k)) for k in (0, 2)]
    out['brute'] = big(1); out['scout'] = big(6); out['chief'] = big(5); out['bell'] = big(4); out['theo'] = big(9, 2, 80, 68)
    out['player'] = (W, H, player_frames()); out['wade'] = (W, H, walker_frames(W_HEAD, W_TORSO, WADE, 'lantern', 'pew')); out['dana'] = (W, H, walker_frames(D_HEAD, P_TORSO, DANA, 'clip'))
    out['priya'] = (W, H, walker_frames(PRIYA_HEAD, W_TORSO, PRIYA, 'wrench')); out['mort'] = (W, H, walker_frames(MORT_HEAD, COAT_TORSO, MORT, 'clip')); out['kev'] = (W, H, walker_frames(KEV_HEAD, P_TORSO, KEV)); out['finch'] = (W, H, walker_frames(FINCH_HEAD, COAT_TORSO, FINCH, 'clip')); out['bern'] = (W, H, walker_frames(P_HEAD, W_TORSO, BERN))
    out['mum'] = (W, H, walker_frames(FINCH_HEAD, W_TORSO, MUM)); out['theoh'] = (W, H, walker_frames(P_HEAD, P_TORSO, THEO));
    out['junie'] = (W, H, [child()]); out['rabbit'] = (24, 24, rabbit_frames())
    return out
