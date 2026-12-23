"""The walking zombie: one grid per body part, posed four ways."""
PAL={'S':'#a3b48c','s':'#6f8768','h':'#cbd8a8','H':'#3d2b38','W':'#fff3c4','R':'#c2302e','D':'#2f2033','M':'#5a1522','T':'#efe6c8','C':'#b5483f','c':'#7c2c35','L':'#d9705a','B':'#6e1420','J':'#4a6782','j':'#30415c','O':'#33283a','o':'#5d4757','P':'#e58a93','p':'#b85a6d','K':'#1a1220'}
HEAD="""\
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
.....ssssSSSs...""".split('\n')
TORSO="""\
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
..c...C...C...""".split('\n')
ARM="""\
.CCCCL...........
cCCCCCLSSSh......
cCCCCCCSSSSShhS..
.ccCcCsSSSSSSSSSS
..c..c.ssssssSSsS
............sS.sS
............s..s.""".split('\n')
LEG="""\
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
OOOOOOO""".split('\n')
DARK={'C':'c','L':'C','S':'s','h':'S','J':'j','o':'O','s':'#50654f','c':'#5a1f2b','j':'#222f45'}
def put(px,art,x,y,dark=False):
    body={}
    for r,row in enumerate(art):
        for c,ch in enumerate(row):
            if ch=='.':continue
            if dark: ch=DARK.get(ch,ch)
            body[(x+c,y+r)]=PAL.get(ch,ch)
    for (a,b) in list(body):
        for d in ((1,0),(-1,0),(0,1),(0,-1)):
            q=(a+d[0],b+d[1])
            if q not in body: body[q]=PAL['K']
    px.update(body)
# per frame: back leg (dx,dy), front leg (dx,dy), body bob, head dx, arm dy
FR=[((5,0),(-3,0),0,0,0),((2,-1),(-1,0),-1,1,-1),((-3,0),(4,0),0,0,0),((-1,0),(2,-1),-1,-1,1)]
def frame(i):
    bl,fl,b,hx,ay=FR[i]; X,Y=12,20; L={}
    def lay(n,*parts):
        p={}
        for a in parts: put(p,*a)
        L[n]=p
    lay('Back arm',(ARM,X+9,Y+0+b-ay,True)); lay('Back leg',(LEG,X+4+bl[0],35+bl[1],True)); lay('Front leg',(LEG,X+3+fl[0],35+fl[1]))
    lay('Body',(TORSO,X,Y+3+b)); lay('Head',(HEAD,X+hx+1,Y-11+b)); lay('Front arm',(ARM,X+4,Y+6+b+ay))
    return L
