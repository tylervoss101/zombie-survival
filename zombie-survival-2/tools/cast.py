"""The people of Zombie Survival 2. Same method as the first game: one small grid per body part, posed frame by frame."""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'tools'))
import people as P
from people import G, pal, shirt, stamp, human, zombie, fallen, STEP, Z_STEP, FOOT, W, H, JEANS, KHAKI, GREY, WINE
CASEY = G("""
.....GGGG.......
...HHgGGGGHH....
..HHHHHHHHGGHH..
.HHkkHHHHHHGHHH.
.HHHHHHHHHHGHHH.
.HHHHSSSHSHGGHh.
.HHsSSSSSSGGGSh.
.HssDDSSSSGggGh.
.sssSwDSSSGgwGS.
..ssSwDSSSGggGS.
..ssaaSSSSSGGSS.
...ssSSSmmGGSS..
...sssSSrSSSS...
.....ssssSS.....""")
CASEY = G("""
....GGGGGG......
..HHgggGGGHHH...
.HHHkkHHGGHHHH..
.HHkHHHHHGHHHHH.
.HHHHHHHHGHHHHH.
.HHHSHSSSSSSHSh.
.HGGGSSSSSSSSSh.
.GgggGDSSSSDDSh.
.GgwgGDSSSSwDSS.
.GgggGSSSSSSSSS.
..GGGaSSSSSaaSS.
...sGSSSmmSSSS..
...ssGGGrSSSS...
.....ssssSS.....""")
IDRIS = G("""
......QQQQ......
....QQQlllQQ....
...QQQQQllQQQ...
..qQqQqQqQqQqQ..
..qQqQqQqQqQqQ..
.HHHSSSSSSSSHSh.
.HHsSSSSSSSSSSh.
.HssSDDSSSSDDSh.
.sssSwDSSSSwDSS.
..ssSwDSSSSwDSS.
..skkSSSSSSSSkS.
...kkkkmmmmkkk..
...skkkkkkkkk...
.....sksks......""")
RUTH = G("""
.HHHH...........
HHkkHHHHHHHH....
HkHHHHHkkkHHH...
HHHHHHkHHHHHHH..
.HHHHHHHHHHHHH..
..HHHSSSSSSSHH..
..HHSSSSSSSSSh..
..HHsSDDSSSDDSh.
..ssSSwDSSSwDSS.
..ssSSwDSSSwDSS.
..sssSSSSSSSSSS.
...sssSSmmmSss..
...ssssSSSSSS...
.....sssSS......""")
PIP = G("""
................
...HHHHHHHHH....
..HHHkkkHHHHH...
.HHHkHHHHHHrrH..
.HHHHHHHHHHHHHH.
.HHHHHHHHHHHHHH.
.HHHSSSSSSSSHHH.
.HHSSDDSSSSDDHH.
.HHSSwDSSSSwDSH.
.HHsSwDSSSSwDSH.
.HHsaaSSSSSaaSH.
.HHHssSSmmSSSH..
..HH.sssSSSs....
................""")
BOYD = G("""
...qQQQQQQQ.....
..qQQQQQQQQQ....
.qQQQQQQQQQQQ...
.FfFfFfFfFfFfF..
.fFfFfFfFfFfFf..
.FFSSSSSSSSSFF..
.fFSSSSSSSSSFf..
.FFsDDSSSSDDSF..
.fFsSwDSSSwDSf..
.FFsSSSSSSSSSS..
.fHHHSHHHHSHHH..
..HHHHkmmmkHHH..
..HHkHHHHHHkHH..
...HHHkHHHHHH...
.....HHHkHH.....""")
ARNE = G("""
................
.....SSSSSSS....
...SSSShhSSSSS..
..SSSSSSSSSSSS..
.HHSSHHSSSHHSS..
HHHsGGGGSGGGGS..
HHHGwwwGGGwwwG..
HHHGwwDGSGwwDG..
.HHGwwwGSGwwwG..
.HHsGGGGSGGGGS..
..ssSSSSSSSSSSS.
...ssSSmmmmSS...
...sssSSSSSS....
.....ssssSS.....""")
MAGS = G("""
..www...........
.wwwwRRRRR......
..wwRRRRRRRR....
...rRRRRrrRRR...
..rRRRRRRRRRRR..
.wwwwwwwwwwwwww.
.wvwwwwwwwwwvww.
.HHHSSSSSSSSSH..
.HHsSDDSSSSDDS..
.HHsSwDSSSSwDS..
.yHsSSSSSSSSSSS.
..ssSSSwwwwSS...
..sssSSmmmSSS...
.....ssssSS.....""")
CORIN = G("""
................
....HHHHHHHH....
..HHHkkkHHHHHH..
.HHkkHHHHHHHHHH.
.HHHHHHHHHHHHHH.
.HHHSSSSSSSSSHh.
.HHsSSSSSSSSSSh.
.HssSDDSSSSDDSh.
.sssSwDSSSSwDSS.
..ssSwDSSSSwDSS.
..ssSSSSSSSSSSS.
...sSHHHHHHHSS..
...sHHSmmmSHH...
.....ssssSS.....""")
CURLY = G("""
...HH.HHH.HH....
..HHkHHHkHHHH...
.HHHHkHHHHkHHH..
.HkHHHHkHHHHHHH.
HHHHHHHHHHHkHHH.
.HHkHSSSHSHHHSh.
.HHHSSSSSSSSHSh.
.HssSDDSSSSDDSh.
.sssSwDSSSSwDSS.
..ssSwDSSSSwDSS.
..ssSSSSSSSSSSS.
...ssSSSmmmSSS..
...sssSSSSSSS...
.....ssssSS.....""")
LONG = G("""
.....HHHHHH.....
...HHHkkkHHHH...
..HHkkHHHHHHHH..
.HHHHHHHHHHHHHH.
.HHHHSSSSSSSHHH.
.HHHSSSSSSSSSHH.
.HHsSDDSSSSDDSH.
HHHsSwDSSSSwDSH.
HHHsSwDSSSSwDSH.
HHHsaaSSSSSaaSH.
HkHssSSmmmSSSHH.
HHHHssSSSSSSHHH.
HkHH.sssSSS.HkH.
.HH..........H..""")
ZQ = G("""
..HH.HHH.HH.....
.HHkHHHkHHHH....
HHHHkHHHHkHHH...
HkHHHSSSSHSHHH..
.HHsSSSSSSSSHh..
.HssDDDSSSDDDSh.
.ssDWWWDSDWWWDS.
.ssDWaWDSDWaWDS.
.sssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..ssSSSSSSSSSSS.
...ssSSMMMMSSS..
...sssSMTTMSS...
....sssSSSSSs...
.....ssssSSs....""")
ZL = G("""
....HHHHHHH.....
..HHHkkHHHkHH...
.HHkHHHHHHHHHH..
.HHHHSSSSSSHHHH.
HHHsSSSSSSSSSHH.
HHssDDDSSSDDDSH.
HkssWWWDSDWWWSH.
HHssWaWDSDWaWSH.
HHssDDDSSSDDDSH.
HHHssSSSDDSSSSH.
HkHssSSSSSSSSHH.
HHHsssSMMMMSSHH.
HkHHsssMTTMSHkH.
HHHH..ssSSS.HHH.
.HH..........H..""")
ZR = G("""
.HHHH...........
HHkkHHHHHHHH....
HkHHHHHkkkHHH...
HHHHHHkHHHHHHH..
..HHHSSSSSSSHH..
..HsDDDSSSDDDSh.
..ssWWWDSDWWWDS.
..ssWaWDSDWaWDS.
..ssDDDSSSDDDSS.
..ssSSSSDDSSSSS.
..sssSSSSSSSSSS.
...sssSMMMMSSs..
...ssssMTTMSS...
.....sssSSSs....
................""")
ZC = G("""
....GGGGGG......
..HHgggGGGHHH...
.HHHkkHHGGHHHH..
.HHkHHHHHGHHHHH.
.HHHSSSSSSSSHSh.
.HGGGDDSSSDDDSh.
.GgggGWDSDWWWDS.
.GgwgGWDSDWaWDS.
.GgggGDSSSDDDSS.
..GGGSSSDDSSSSS.
..ssGSSSSSSSSSS.
...sGGSMMMMSSS..
...ssGGrTTMSS...
....ssssSSSs....
................""")
APRON = G("""
..cCCCwwwCCL..
.ccCCCwCwCCLL.
.ccCCCwCwCCCL.
.ccCCCwwwCCCL.
.ccCwwwwwwwCL.
.ccCwwwwwwwCL.
.ccCwvwwwwwCL.
.ccCwvwwwwwCC.
.ccCwwwwvwwCC.
.ccCwwwwvwwCC.
.cccwwwwwwwcc.
..ccwwwwwwwc..""")
SCARF = G("""
..rRRRRRRRRL..
.crRRRRRRRCCL.
.ccCCCrRwCCCL.
.ccCCCrRwCCCL.
.ccCCCrRwCCCL.
.cCCCCrRwCCCL.
.cCCCCCwCCCCL.
.cCcccCwCccCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCCCwCCCCC.
.cCCCC.w.CCCC.""")
VEST = G("""
..cCYCwwCYCL..
.ccCYCwwCYCLL.
.ccCYCCwCYCCL.
.ccCYCCwCYCCL.
.ccCYCCwCYCCL.
.ccwwwwwwwwCL.
.ccCYCCwCYCCL.
.ccCYCCwCYCCC.
.ccwwwwwwwwCC.
.ccCYCCwCYCCC.
.cccccccccccc.
..nnnnnnnyyn..""")
PLAID = G("""
..cCCcwwCcCL..
.ccCCcCwCcCLL.
.cccccccccccc.
.ccCCcCCCcCCL.
.ccCCcCCCcCCL.
.ccCCcCCCcCCL.
.cccccccccccc.
.ccCCcCCCcCCC.
.ccCCcCCCcCCC.
.ccCCcCCCcCCC.
.cccccccccccc.
..nnnnnnnyyn..""")
def S(a, b, c): return dict(s=a, S=b, h=c)
WHO = {
    'casey': (CASEY, P.P_TORSO, pal(**S('#b57a62', '#e6ae8c', '#fbd6b4'), H='#8a4a34', k='#b8694a', m='#8c4440', a='#e2907a', r='#ff5a4a', g='#8f9aa8', G='#3a3c50', **shirt('#235a60', '#3b8488', '#68b4ac'), **JEANS)),
    'idris': (IDRIS, P.W_TORSO, pal(**S('#7a4c38', '#a87050', '#c8906a'), H='#2a1c24', k='#4a2e2c', m='#6b2f30', Q='#f0782f', q='#a8461f', l='#ffb070', **shirt('#3c5a40', '#5f8458', '#8fb078'), **KHAKI)),
    'ruth': (RUTH, VEST, pal(**S('#b08460', '#d8ae84', '#f0cfa4'), H='#8f97a4', k='#cdd4da', m='#8c4a48', Y='#ffd25e', **shirt('#24365a', '#3a5484', '#6480b0'), **GREY)),
    'arne': (ARNE, SCARF, pal(**S('#c09078', '#eabfa4', '#fbdcc4'), H='#e4e4e0', m='#8c5a50', G='#33344a', r='#8c2c3c', R='#c8485a', **shirt('#a4b0bc', '#dce4e6', '#ffffff'), **KHAKI)),
    'mags': (MAGS, APRON, pal(**S('#5c3a34', '#84543f', '#a87250'), H='#d8d4d0', m='#5a2a2c', R='#d83a40', r='#96283a', **shirt('#5a3a78', '#8258a4', '#ac84c8'), **WINE)),
    'corin': (CORIN, P.P_TORSO, pal(**S('#a87454', '#d4a078', '#eec49c'), H='#5a4238', k='#7e6050', m='#8c4a40', **shirt('#5a5c34', '#848850', '#b0b478'), **JEANS)),
    'calebwoke': (CURLY, P.W_TORSO, pal(**S('#7a4c38', '#a87050', '#c8906a'), H='#2a1c28', k='#4c3440', m='#6b2f30', **shirt('#6a6660', '#989288', '#c4beb0'), **GREY)),
    'nellwoke': (LONG, P.COAT_TORSO, pal(**S('#b57a62', '#e6ae8c', '#fbd6b4'), H='#6a3c30', k='#94583e', m='#9c4448', a='#ee9c88', u='#e8e0d0', **shirt('#22508c', '#3a78c0', '#70a8e4'), **GREY)),
    'kid': (CORIN, P.P_TORSO, pal(**S('#c0a078', '#f0e8d8', '#ffffff'), H='#d2332e', k='#ff6a50', m='#2a1c24', **shirt('#8c2430', '#d2332e', '#ff6a50'), **JEANS)),
    'band': (P.W_HEAD, P.W_TORSO, pal(**S('#a87454', '#d4a078', '#eec49c'), H='#5a4238', k='#7e6050', m='#8c4a40', Q='#c8323c', q='#7c1c30', l='#ff8a70', n='#ffd25e', **shirt('#7c1c30', '#c8323c', '#f0685c'), J='#f0ead8', j='#b8b0a4', K='#ffffff')),
    'man': (P.P_HEAD, P.P_TORSO, pal(**S('#b48068', '#e0b090', '#f6d0b0'), H='#4a4048', k='#6c6068', m='#8c5a50', a='#e28a72', **shirt('#46506c', '#68769a', '#98a6c4'), **GREY)),
    'woman': (P.D_HEAD, P.W_TORSO, pal(**S('#7c4b42', '#a8705a', '#c98f70'), H='#2b1c26', k='#4a3140', m='#6b2f35', **shirt('#8a5a2c', '#d09a45', '#eec46c'), **WINE)),
}
PALE = [dict(S='#a9bfb8', s='#6f8a90', h='#d4e2d6'), dict(S='#9db4ac', s='#647e84', h='#c8dace')]
DEAD = {'caleb': (ZQ, 0, dict(H='#33283a', k='#56465a', a='#a8bcc0', **shirt('#6a6660', '#989288', '#c4beb0'), **GREY)), 'nell': (ZL, 1, dict(H='#54363a', k='#7a5450', a='#a8bcc0', **shirt('#22508c', '#3a78c0', '#70a8e4'), **GREY)),
        'caseydead': (ZC, 0, dict(H='#6a4440', k='#8c6050', a='#a8bcc0', r='#ff5a4a', g='#8f9aa8', G='#3a3c50', **shirt('#235a60', '#3b8488', '#68b4ac'), **JEANS)), 'ruthdead': (ZR, 1, dict(H='#8f97a4', k='#cdd4da', a='#a8bcc0', **shirt('#24365a', '#3a5484', '#6480b0'), **GREY))}
def walker(h): return [h(), h(bob=1)] + [h(back=a, front=b, bob=c, swing=s) for (a, b, c), s in zip(STEP, [-3, -1, 1, 3, 1, -1])] + [fallen(h()), h(arm='fwd', lean=1)]
def standing(k):  # the dead: two frames asleep on their feet, six of walking, lying down, reaching
    z = lambda *a, **q: zombie(k, *a, **q); walk = [z(*s, arms='down') for s in Z_STEP]
    return [z((2, 0), (0, 0), 0, 0, 0, arms='down'), z((2, 0), (0, 0), 1, 0, 0, arms='down')] + walk + walk[:2] + [fallen(z(arms='down')), z((4, 0), (-3, 0), -1, 0, -2)]
def small(p, head):
    def h(back=(0, 0), front=(0, 0), bob=0, arm=0):
        px = {}; stamp(px, P.H_LEG[6:], 25 + back[0], FOOT - 5 + back[1], p, 1); stamp(px, P.H_LEG[6:], 22 + front[0], FOOT - 5 + front[1], p); y = FOOT - 14 + bob
        stamp(px, ['.cCCCCCCCL.', 'cCCCCyCCCCL', 'cCCCCCCCCCL', 'cCCCCyCCCCL', 'cCCCCCCCCCL', 'cCCCCyCCCCL', 'cCCCCCCCCCL', 'cccccccccccc'[:11]], 21, y, p); stamp(px, head, 19, y - 13, p)
        stamp(px, ['CCL', 'CCC', 'CCC', '.SS'] if not arm else ['CCCCL..', 'CCCCCSS'], 22, y + 2, p); return px
    st = [((3, 0), (-2, 0), 0), ((2, -1), (-1, 0), -1), ((0, 0), (0, 0), 0), ((-2, 0), (3, 0), 0), ((-1, 0), (2, -1), -1), ((0, 0), (0, 0), 0)]
    return [h(), h(bob=1)] + [h(*s) for s in st] + [fallen(h()), h(arm=1)]
PIPP = pal(**S('#b8805c', '#e0ae84', '#f6d0a4'), H='#3a2430', k='#63404a', m='#8c4440', a='#e8947c', r='#f0584a', **shirt('#b8782a', '#f2b83c', '#ffe07c'), **JEANS)
BEAR = G("""
..nn....nn......
.nNNnnnnNNn.....
.nNnnnnnnNn.....
..nnnnnnnnnn....
..nnDnnnDnnnn...
..nnnnnllllnn...
...nnnllDDlln...
...nnnlllllln...
....nnnlmmln....
.....nnnnnn.....""")
def bear():
    p = pal(n='#7a4c38', N='#4e2f2c', l='#c89870', D='#1c1220', m='#5a2020', **shirt('#5a2a4a', '#8c4468', '#c070a0'), J='#7a4c38', j='#4e2f2c', K='#9a6448', O='#4e2f2c', o='#7a4c38', S='#7a4c38', s='#4e2f2c', b='#8c4468')
    return P.fat(human([' ' * 16] * 0 + BEAR + ['....nnnnnnnn....'] * 4, P.W_TORSO, p, far='down'))
def cast():
    out = {}
    for n, (head, torso, p) in WHO.items(): out[n] = (W, H, walker(lambda head=head, torso=torso, p=p, **k: human(head, torso, p, **{**dict(far='down'), **k})))
    big = pal(**S('#b0685a', '#e09a80', '#f8c4a4'), H='#b0562c', k='#e08a4c', m='#7a3030', Q='#6a4a3c', q='#46302c', f='#a88868', F='#d8bc98', **shirt('#5c1c2c', '#a83840', '#d8605a'), **JEANS)
    out['boyd'] = (72, 62, [{q: c for q, c in P.fat(f).items() if 0 <= q[0] < 72 and 0 <= q[1] < 62} for f in walker(lambda **k: human(BOYD, PLAID, big, **{**dict(far='down'), **k}))])
    out['pip'] = (W, H, small(PIPP, PIP)); b = {q: c for q, c in bear().items() if 0 <= q[0] < 72 and 0 <= q[1] < 62}; out['bear'] = (72, 62, [b] * 10)
    n = len(P.Z_KINDS)
    for i, (who, (head, tone, c)) in enumerate(DEAD.items()): P.Z_KINDS.append((head, pal(**PALE[tone], **c, B=c['C'])))
    for i, who in enumerate(DEAD): out[who] = (W, H, standing(n + i))
    for k in range(4): out[f'zombie{k}'] = (W, H, standing(k))
    return out
