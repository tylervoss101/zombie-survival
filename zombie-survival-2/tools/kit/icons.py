"""Item and interface icons, one letter per pixel. Outlines are added automatically."""
PAL = {'w':'#fbeedd','g':'#a9b4b8','G':'#66737a','b':'#8fd0d6','u':'#3b7d8c','n':'#9a6540','N':'#5e3828','y':'#f6c35a','Y':'#d8902e','f':'#f0782f','F':'#b04a1c','e':'#f0c9a4','E':'#d99f78',
       'R':'#ff5a47','r':'#b3322a','v':'#6fa35e','V':'#436b45','t':'#57c4ad','p':'#e58a93','S':'#a3b48c','s':'#6f8768','C':'#b5483f','c':'#7c2c35','J':'#4a6782','D':'#2f2033','d':'#4d3a52','H':'#3d2b38','x':'#503045','X':'#39223a','i':'#c3ab98'}
A = lambda t: [l for l in t.strip('\n').split('\n')]
ITEMS = {
'bandage': A("""
.........ee
........eeee
.......wEeee
......wwwEe
.....wwEwE
....EwwwE
...eeEwE
..eeeeE
..EeeE
...EE"""),
'can': A("""
..ggggggg
.gwgggggGG
.gGGGGGGGG
.vvvvvvvVV
.vvffvvvVV
.vfFffvvVV
.vvfFffvVV
.vvvfFfvVV
.vvvvvvvVV
.gwgggggGG
..gggggGG"""),
'water': A("""
....uuu
....uuu
....bbb
...bwbbb
..bwbbbbu
..bwbbbbu
..wwwwwwg
..wuuuwwg
..wwwwwwg
..bwbbbbu
..bwbbbbu
...bbbbu"""),
'antiviral': A("""
..........gg
.........gg
......G.gg
......Ggg
.....tGG
....twtGG
...twtt.G
..twtt
..ttt
.g
g"""),
'twinkie': A("""
......yyyy
...yyywwyyyy
..ywwyyyyyyYY
.yyyyyyyyyyYY
.yyyyyyyyyYYY
.YyyyyyyYYYY
..YYwYYwYYY
....YYYY"""),
'shotgun': A("""
............gg
..........ggGG
........ggGG
......ggGG
.....nGGn
...nnNnN
..nnNN.G
.nnNN
nnNN
NNN"""),
'machete': A("""
..........ggg
.........gwgg
........gwgg
.......gwggG
......gwggG
.....gwggG
....gwgGG
....NgG
...nNN
..nN
.nN
.N"""),
'oar': A("""
nn
nen
.nen
..nen
...nen
....nen
.....nen
......neee
......eeeen
......eeeenn
.......eeenn
........nnn"""),
'flare': A("""
.........RR
........RyyR
........RyyR
.fffffffFRR
.fffffffF
.FFFfFFF
...fF.G
..ffFG
..fF
..FF"""),
'band': A("""
...bbbbbb
..b......b
.b........b
.b........u
.bb......bu
.wwwwwwbbu
.wDwDDwuu
.wDwDDw
.wwwwww"""),
'notes': A("""
.wwwwwww
.wwwwwwgg
.wrrrrwggg
.wwwwwwwww
.wGGGGGGww
.wwwwwwwww
.wGGGGrrww
.wwwwrrrrw
.wGGGwrrww
.wwwwwwwww"""),
'photo': A("""
wwwwwwwwwww
wbbbbbbbbbw
wbbffbbbbbw
wbffffbNNbw
wbbeebbeNbw
wbnnnnbrrbw
wvnnnnyrrvw
wvvvvvvvvvw
wwwwwwwwwww
wwwwwwwwwww"""),
'letter': A("""
wwwwwwwwwwww
wgwwwwwwwwgw
wwgwwwwwwgww
wwwgwwwwgwww
wwwwgRRgwwww
wwwwwRRwwwww
wwwwwwwwwwww
wwwwwwwwwwww"""),
'sash': A("""
vv
vvv
.vyv
..vvv
..vRRv
...vvvv
....vyvv
.....vvvv
......vwvv
.......vvvv
........vvv"""),
'pass': A("""
...rr
...rr
wwwwwwwww
wJJJJJJJw
wwwwwwwww
wEEwggggw
wEEwwwwww
wJJwgggww
wwwwwwwww"""),
'cap': A("""

...fffff
..ffffwff
.fffffwff
.ffffffff
FFFFFFFFFFFF
.FF.....FFFF"""),
'sample': A("""
...GG
...GG
..gGGg
..bttb
..bttb
..bwtb
..bttb
..bttb
..bttb
...bb"""),
}
UI = {
'heart': A("""
.RRR...RRR
RwwRR.RRRRR
RwRRRRRRRRR
RRRRRRRRRRr
RRRRRRRRRRr
.RRRRRRRRr
..RRRRRRr
...RRRRr
....RRr
.....r"""),
'heart_empty': A("""
.xxx...xxx
xxxxx.xxxxx
xxxxxxxxxxx
xxxxxxxxxxX
xxxxxxxxxxX
.xxxxxxxxX
..xxxxxxX
...xxxxX
....xxX
.....X"""),
'walk1': A("""
..HHHH
.HHSSSp
.HSDSDS
.sSSSSS
..sDwDw
..cCCsSSSS
.cCCCC.S.S
.cCCCsSSS
.cCCCC
..JJJJ
.JJ..JJ
.DD..DDD"""),
'walk2': A("""

..HHHH
.HHSSSp
.HSDSDS
.sSSSSS
..sDwDw
..cCCsSSS
.cCCCC.S.S
.cCCCsSSSS
.cCCCC
..JJJ
..JJJ
..DDDD"""),
'truck': A("""
vvvvvvvv
vVvvVvvV
vvvvvvvv.vvv
vVvvVvvV.vbbv
vvvvvvvvvvbbvv
vVvvVvvVvvvvvw
VVVVVVVVVVVVVV
.DDD...DDDD
.DgD...DDgD
..D......D"""),
'rabbit': A("""
..ww..ww
..wp..wp
..wp..wp
..wp..wp
..wwwwww
.wwwwwwww
.wDwwwwDw
.wDwppwDw
.wwwwwwww
..wwwwwwi
...wwwii
..wwwwwwi"""),
'scrap': A("""
....gg
.g.ggg.g
.gggggGg
..gG..Gg
gggG..Ggg
gggG..GGG
..gG..Gg
.ggGGGGG
.g.gGG.G
....GG"""),
'wall': A("""
.n..n..n
nnnnnnnnN
nEnnEnnEN
nEnnEnnEN
GGGGGGGGG
nEnnEnnEN
nEnnEnnEN
GGGGGGGGG
nEnnEnnEN
nNnnNnnNN"""),
'bomb': A("""
.....y
....fyf
....RfR
....ww
....ww
...tttt
..tbttt
..tbtttV
..tbtttV
..tffffV
...VVVV"""),
'page': A("""
wwwwwwi
wggggwwi
wwwwwwww
wggggggw
wwwwwwww
wgggggww
wwwwwwww
wggggRRw
wwwwwRRw
wwwwwwww"""),
'key': A("""
.yyy
yy.yy
y...y
yy.yy
.yyY
..yY
..yYy
..yY
..yYy
..YY"""),
'clock': A("""
...ggg
.ggwwwgg
.gwwDwwg
gwwwDwwwg
gwwwDDDwg
gwwwwwwwg
.gwwwwwg
.ggwwwgg
...ggg"""),
}
