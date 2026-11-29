"""Render Moonveil's original low-resolution scenery and character sprites (Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw
import math, random
OUT=Path(__file__).resolve().parents[1]/"public/academy"
OUT.mkdir(parents=True,exist_ok=True)
r=random.Random(47)
W,H=640,320
def scene():
    global im,d,B,P,L,O
    im=Image.new("RGB",(W,H));d=ImageDraw.Draw(im)
    B=d.rectangle;P=d.polygon;L=d.line;O=d.ellipse
def sky():
    for y in range(H):
        f=min(y/142,1);L((0,y,W,y),tuple(int(a+(b-a)*f) for a,b in zip((22,24,50),(102,95,146))))
    for _ in range(230):
        x,y=r.randrange(W),r.randrange(112);c=r.choice(['#a298b3','#908ca7','#d7c8c4'])
        d.point((x,y),c)
        if r.random()<.055:L((x-2,y,x+2,y),c);L((x,y-2,x,y+2),c)
    O((77,24,106,53),'#eaddba');O((84,20,114,48),'#37354f')
    for i,c in enumerate(['#51506e','#47455f','#37394f']):
        y=96+i*10
        pts=[(x,y+int(8*math.sin(x/32+i*2)+4*math.sin(x/11))) for x in range(-6,650,4)]
        P(pts+[(650,160),(0,160)],c)
def stone(x,y,w,h,pal):
    B((x,y,x+w,y+h),pal[0])
    for j in range(y,y+h,5):
        for a in range(x-8,x+w,11):
            k=a+((j-y)//5%2)*5
            if k<x or k+9>x+w:continue
            L((k,j,k+8,j),r.choice(pal));d.point((k+9,j+1),pal[1])
def window(x,y,w=7,h=13,light=True):
    P([(x-w//2-1,y+h+1),(x-w//2-1,y+2),(x,y-3),(x+w//2+1,y+2),(x+w//2+1,y+h+1)],'#28263a')
    a,b=('#e2ae63','#ffdfa0') if light else ('#59667f','#7b8995')
    P([(x-w//2,y+h),(x-w//2,y+2),(x,y-2),(x+w//2,y+2),(x+w//2,y+h)],a)
    L((x-1,y+2,x-1,y+h-1),b);L((x,y,x,y+h),'#5b4b51');L((x-w//2,y+h//2,x+w//2,y+h//2),'#635254')
def roof(x,y,w,h):
    P([(x-w,y),(x,y-h),(x+w,y)],'#22273b')
    P([(x-w+2,y-2),(x,y-h+3),(x+2,y-2)],'#5e6284')
    P([(x+2,y-2),(x,y-h+3),(x+w-2,y-2)],'#41425e')
    for l in range(5,h-2,5):
        v=int(w*(1-l/h));L((x-v,y-l,x+v,y-l),'#525471')
        for a in range(x-v+2,x+v-2,8):d.point((a,y-l+1),'#797897')
    L((x-w,y,x+w,y),'#8b87a5');L((x,y-h,x,y-h-9),'#a99988')
    P([(x+1,y-h-9),(x+12,y-h-7),(x+7,y-h-4),(x+1,y-h-5)],'#b78c78')
def tower(x,y,w,h,spire):
    top=y-h;stone(x-w,top,w*2,h,['#54556d','#474961','#67667d','#5a5d74'])
    B((x+w//2,top,x+w,y),'#45475c');L((x-w,top,x-w,y),'#85819a');B((x-w-2,top+1,x+w+2,top+4),'#838092')
    for j in range(top+13,y-6,22):window(x-2,j,6,10,r.random()>.20)
    roof(x,top-1,w+5,spire)
def pine(x,y,h,c='#293c43'):
    B((x-1,y-h//2,x+1,y),'#3a363e')
    for i in range(3):
        w=int(h*(.27-i*.044));b=y-i*h//5-2;t=b-h*.56
        P([(x,t),(x+w,b-3),(x+w-3,b),(x-w,b),(x-w+3,b-3)],c)
        P([(x,t+2),(x+1,b-3),(x-w+2,b-2)],'#394c50' if c=='#293c43' else '#44575a')
def paving(indoor=False):
    y0=145 if not indoor else 129
    pal=['#545665','#565865','#505464','#5b5b6b'] if not indoor else ['#514855','#574d5a','#4d4653','#584f5d']
    B((0,y0,640,320),pal[0])
    for y in range(y0,320,7):
        for x in range(-14+((y-y0)//7%2)*12,640,24):
            B((x,y,x+22,y+5),r.choice(pal));L((x+1,y,x+20,y),'#666673' if not indoor else '#645968')
            for _ in range(2):d.point((x+r.randrange(20),y+r.randrange(5)),r.choice(pal))
def hedge(x,y,w,h):
    B((x-2,y-2,x+w+2,y+h+4),'#575769');B((x-2,y+h+3,x+w+2,y+h+5),'#383c4e')
    B((x,y,x+w,y+h),'#2b4640')
    for _ in range(w*h//4):
        a=x+r.randrange(w);b=y+r.randrange(h);L((a,b,a+2,b),r.choice(['#3e5850','#4c665a','#38524a','#627864']))
def lamp(x,y):
    O((x-6,y-1,x+6,y+2),'#41434c');B((x-3,y-2,x+3,y),'#2f3440');B((x-1,y-25,x+1,y-2),'#2e3442')
    P([(x-4,y-35),(x+4,y-35),(x+3,y-26),(x-2,y-26)],'#e4b46c')
    B((x-2,y-33,x,y-28),'#ffe6a4');L((x,y-35,x,y-26),'#877557');P([(x-6,y-35),(x,y-41),(x+6,y-35)],'#303344')
    d.point((x,y-42),'#d8bd81')
def arch(x,y):
    stone(x-18,y-35,36,36,['#66647b','#575770','#777489'])
    P([(x-12,y),(x-12,y-21),(x-8,y-27),(x,y-33),(x+10,y-25),(x+12,y-20),(x+12,y)],'#b1a397')
    P([(x-9,y),(x-9,y-20),(x,y-28),(x+9,y-20),(x+9,y)],'#2f3044')
    B((x-6,y-17,x+6,y),'#765a4d');L((x-5,y-16,x-5,y),'#ae8561')
    d.point((x+4,y-8),'#ffe2a2')
def desk(x,y):
    B((x-10,y-6,x+10,y+1),'#3c3341');B((x-8,y,x-6,y+4),'#3b3340');B((x+6,y,x+8,y+4),'#3b3340')
    P([(x-12,y-5),(x-9,y-10),(x+10,y-10),(x+12,y-5)],'#967551')
    P([(x-6,y-8),(x-3,y-9),(x,y-8),(x+5,y-10),(x+6,y-6),(x,y-5),(x-6,y-6)],'#e1c993')
def stars(x,y):
    for a,b in [(0,-15),(6,-12),(-5,-10)]:d.point((x+a,y+b),'#f1da98')
scene();sky()
# Far ramparts, halls and steep slate roofs.
for x in range(140,620,15):
    B((x,92+r.randint(-3,3),x+9,105),'#55576e')
stone(135,101,453,41,['#57596d','#494e62','#6a697c'])
for x in [168,193,219,242,269,389,414,446,474,505]:window(x,107,6,15)
for x,y,w,h,s in [(206,130,15,72,41),(438,129,14,81,42),(498,124,12,64,32),(538,130,18,69,39),(292,121,16,78,39)]:tower(x,y,w,h,s)
stone(299,64,99,78,['#62627b','#51546b','#79778c','#6b697e'])
P([(290,69),(314,36),(380,36),(406,69)],'#404159')
for y in range(39,69,4):L((314-(y-37)*.65,y,380+(y-37)*.7,y),'#626380')
for x in [315,333,352,371,389]:window(x,78,8,20)
tower(277,144,16,64,33);tower(407,145,19,78,44)
arch(348,143)
for x in range(15,640,13):
    if 135<x<540 and r.random()<.96:continue
    pine(x,145+r.randint(-2,5),r.randint(32,68))
paving()
for x in range(0,640,17):
    B((x,138,x+16,145),'#767487');L((x,138,x+15,138),'#aaa1a0')
    if x%34==0:B((x,129,x+7,138),'#747489')
for x in [50,590]:arch(x,168)
for a in [(3,182,65,14),(563,182,74,14),(7,280,102,23),(533,280,103,23)]:hedge(*a)
for x in [94,544]:lamp(x,189)
for x in [115,516]:lamp(x,279)
# Copper and turquoise orrery fountain.
cx,cy=310,227
O((cx-40,cy-13,cx+40,cy+14),'#383c50');O((cx-39,cy-18,cx+39,cy+9),'#858291');O((cx-33,cy-15,cx+33,cy+3),'#406369');O((cx-28,cy-13,cx+28,cy),'#59888b')
for i in range(23):
    x=cx+r.randint(-23,22);y=cy+r.randint(-9,-3);L((x,y,x+3,y),'#92b8ae')
P([(cx-8,cy-4),(cx-3,cy-20),(cx+3,cy-20),(cx+8,cy-4)],'#9a937e')
O((cx-13,cy-36,cx+13,cy-14),outline='#e0bc7e',width=2);O((cx-6,cy-40,cx+6,cy-10),outline='#b99f73')
P([(cx,cy-38),(cx+5,cy-28),(cx,cy-19),(cx-5,cy-28)],'#a4eee1');L((cx,cy-36,cx,cy-21),'#e2fff1')
for x,y in [(17,265),(623,268)]:pine(x,y,65)
for x,y in [(35,301),(620,308),(14,307),(601,300)]:pine(x,y,r.randint(45,60))
# Banners, tracery and stone inlay give the academy its own heraldry.
for x,c in [(181,'#725269'),(235,'#4e6a72'),(464,'#725269'),(520,'#4e6a72')]:
    L((x-6,105,x+7,105),'#b9a17f',2)
    P([(x-4,106),(x+5,106),(x+5,122),(x,127),(x-4,122)],c)
    L((x-3,107,x-3,121),'#a99a82')
    P([(x,111),(x+3,115),(x,119),(x-2,115)],outline='#d3bc8b')
for x in [304,325,342,363,382,397]:
    P([(x,104),(x+2,102),(x+4,135),(x-1,135)],'#77758b')
# A stained-glass rose above the entrance.
O((338,72,359,93),'#353448');O((340,74,357,91),'#9294a9')
for dx,dy,c in [(3,0,'#ac899f'),(-3,0,'#82a2a4'),(0,3,'#c49f83'),(0,-3,'#8294ad')]:
    O((347+dx-3,81+dy-3,351+dx+2,85+dy+2),c)
O((345,79,352,86),outline='#5c586e');O((340,74,357,91),outline='#b7b0ab')
for x in [67,574]:
    for y in [205,211,217,223,229,235,241,247,253,259]:
        P([(x,y),(x+2,y+2),(x,y+4),(x-2,y+2)],'#747485')
for rad in [53,57,70]:
    d.arc((310-rad,225-rad*.46,310+rad,225+rad*.46),0,360,fill='#89828a')
for x,y in [(235,225),(385,225),(310,263),(310,192)]:
    P([(x,y-4),(x+5,y),(x,y+4),(x-5,y)],outline='#aa9789')
for x0,y0,w,h in [(5,180,60,13),(566,180,69,13),(9,279,90,21),(536,278,94,21)]:
    for _ in range(w//2):
        x=x0+r.randrange(w);y=y0+r.randrange(h)
        L((x,y,x+1,y-3),'#547462');d.point((x+1,y-3),r.choice(['#a799b6','#b98491','#c4bfa9','#947c9d']))
# Low pools of lamplight tint the cobbles and windows without softening pixel edges.
for lx,ly,rx,ry,amount in [(94,163,24,22,.18),(544,163,24,22,.18),(115,258,26,25,.18),(516,258,26,25,.18),(348,137,35,19,.13),(310,217,25,23,.17)]:
    target=(130,209,195) if lx==310 else (246,184,107)
    for yy in range(ly-ry,ly+ry):
        for xx in range(lx-rx,lx+rx):
            f=1-((xx-lx)/rx)**2-((yy-ly)/ry)**2
            if f<=0:continue
            before=im.getpixel((xx,yy));im.putpixel((xx,yy),tuple(int(v+(t-v)*amount*f*f) for v,t in zip(before,target)))
im.save(OUT/'court.png')
def shelf(x,y,w):
    B((x,y,x+w,y+55),'#302b3b')
    for row in range(3):
        a=x+3;b=y+row*17+15
        while a<x+w-5:
            t=r.randint(2,5);h=r.randint(7,13);c=r.choice(['#847052','#73728a','#775b69','#697a72','#a08161'])
            B((a,b-h,a+t,b),c);L((a,b-2,a+t,b-2),'#b09878');a+=t+2
        B((x,b+1,x+w,b+3),'#80674f')
    for a in [x,x+w-2]:B((a,y,a+2,y+55),'#826951')
scene();sky();stone(0,0,640,148,['#474557','#3e3b50','#555064'])
for x in [60,180,320,460,576]:window(x,21,22,51)
for x in range(0,640,80):shelf(x+2,83,72)
paving(True)
B((271,138,359,319),'#6b464e')
for x in [273,278,351,356]:L((x,138,x,320),'#ad855d')
for y in range(151,321,21):P([(314,y-5),(319,y),(314,y+5),(309,y)],outline='#9d7659')
for x in [95,540]:lamp(x,161)
for x,y in [(150,211),(490,191),(332,229)]:desk(x,y)
arch(50,170);arch(590,170);im.save(OUT/'archive.png')
scene();sky();paving()
for x in range(0,640,25):
    B((x,136,x+24,145),'#6d677c');B((x+2,130,x+9,138),'#777086')
for x,y,rad in [(316,233,86),(316,233,73),(316,233,32)]:
    O((x-rad,y-rad//3,x+rad,y+rad//3),outline='#b39b77',width=1)
for x in [101,540]:lamp(x,185)
arch(50,170)
# Brass observatory telescope.
x,y=455,194
for end in [(x-12,y+6),(x+12,y+6),(x+4,y+8)]:L([(x,y-17),end],'#c19c6d',3)
P([(x-13,y-15),(x-17,y-22),(x+23,y-46),(x+29,y-36)],'#bda17a')
L((x-13,y-22,x+23,y-44),'#e1c28c',2);L((x+23,y-45,x+28,y-37),'#829ba8',3)
desk(315,227);im.save(OUT/'spire.png')
# Robed figures, face portraits and walking poses.
for name,robe,edge,hair,skin,hat in [
 ('apprentice','#62578d','#a191c0','#463236','#d8ab8b','hood'),
 ('elowen','#586977','#91aaa4','#d3ccba','#d1ae94','point'),
 ('bram','#825b48','#b68e62','#704d40','#c4977b','cap'),
 ('senna','#55507a','#a895bc','#393745','#b98970','point'),
 ('mira','#45766b','#8da987','#a55e4b','#d4a888','hood'),
 ('orin','#787044','#bfb583','#c4b698','#c99c77','cap'),
 ('rhea','#774a63','#aa7a99','#393943','#a47b67','point')]:
 for pose in ['front','back','left','right']:
    im=Image.new('RGBA',(26,37));d=ImageDraw.Draw(im);B=d.rectangle;P=d.polygon;L=d.line;O=d.ellipse
    O((4,31,22,35),'#22233677');B((8,30,11,34),'#322d37');B((15,30,18,34),'#322d37')
    P([(9,17),(16,17),(19,20),(22,30),(22,32),(5,32),(5,30),(7,21)],'#302e40')
    P([(10,18),(16,18),(18,21),(20,30),(7,30),(8,23)],robe)
    L((9,20,7,29),edge,2);L((17,22,19,29),edge)
    if pose!='back':P([(9,18),(13,20),(17,18),(15,23),(12,24)],'#dcc18c');B((13,24,14,30),edge)
    B((7,10,18,17),hair);B((8,8,17,17),hair)
    if pose!='back':
        dx=1 if pose=='right' else -1 if pose=='left' else 0
        B((9+dx,11,17+dx,15),skin);B((10+dx,15,16+dx,17),skin)
        if pose!='right':B((10+dx,13,11+dx,14),'#353043')
        if pose!='left':B((15+dx,13,16+dx,14),'#353043')
        if name=='elowen':P([(9,15),(12,16),(15,15),(17,15),(15,19),(12,20)],hair)
    if hat=='point':P([(3,12),(9,8),(12,1),(17,0),(16,4),(19,10),(23,12),(20,13),(6,13)],robe);L((9,9,17,9),edge);d.point((15,2),'#f7d492')
    elif hat=='hood':P([(5,12),(7,6),(13,3),(18,6),(21,13),(18,14),(16,10),(9,10),(7,14)],robe);L((7,8,12,4),edge)
    else:B((6,7,19,11),robe);B((9,5,17,7),robe);L((6,10,19,10),edge)
    if name=='elowen':L((22,17,21,32),'#bd9b72');d.point((22,16),'#e9d494')
    im.save(OUT/(name+'-'+pose+'.png'))

