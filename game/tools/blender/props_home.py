# Furniture, bedding, kitchen and bathroom of the homes, the hotel and the cafe.
from shape import *
import random
S={}
def prop(f):S[f.__name__]=f;return f
TEAK='teak:8a5a36';DARK='teak:5a3825';BRASS='steel:c79a4e';IRON='enamel:26292b';CHROME='steel:cfd3d5';WHITE='enamel:f1f0ea'
def leg(p,x,z,h,top=.045,foot=.028,m=TEAK,lean=0):p.box(x,h/2,z,top,h,top,m,r=.005,taper=foot/top,rx=lean)
def knob(p,x,y,z,r=.012,m=BRASS):p.lathe(x,y,z,[(0,0),(r*.5,0),(r*.45,r*.8),(r,r*1.5),(r*.8,r*2.2),(0,r*2.4)],m,12,rx=pi/2)
def turned(p,x,y,z,h,r,m=TEAK,n=14):p.lathe(x,y,z,[(0,0),(r*.7,0),(r*.7,h*.08),(r*.45,h*.12),(r,h*.3),(r*.6,h*.5),(r*.5,h*.8),(r*.95,h*.88),(r*.95,h),(0,h)],m,n)
# ---- beds: head at the back (-z), foot to the front. Origin on the floor in the middle.
def frame(p,W,L,style,m,m2):
 h=.30
 for x in(-1,1):p.box(x*(W/2-.018),h,0,.036,.17,L-.06,m,r=.006)
 for i in range(11):p.box(0,h-.045,-L/2+.12+i*(L-.24)/10,W-.08,.018,.075,'pine:b48a5c',r=.002,seg=1)
 for x in(-1,1):p.box(x*.30*W/1.5,h-.08,0,.03,.05,L-.1,'pine:a07a50',r=.002,seg=1)
 if style==0: # panelled head with a rounded rail, turned posts
  for x in(-1,1):
   p.box(x*(W/2-.03),.52,-L/2+.03,.065,1.04,.06,m,r=.008);p.lathe(x*(W/2-.03),1.04,-L/2+.03,[(0,0),(.022,0),(.034,.022),(.03,.045),(0,.066)],m,14);p.box(x*(W/2-.03),.24,L/2-.03,.065,.48,.06,m,r=.008);p.lathe(x*(W/2-.03),.48,L/2-.03,[(0,0),(.02,0),(.032,.02),(.028,.04),(0,.058)],m,14)
  p.box(0,.96,-L/2+.03,W-.12,.085,.042,m,r=.014,seg=3);p.box(0,.46,-L/2+.03,W-.12,.09,.036,m,r=.006);n=3
  for i in range(n):w=(W-.16)/n;p.box(-(W-.16)/2+(i+.5)*w,.705,-L/2+.03,w-.05,.37,.016,m2,r=.004);p.box(-(W-.16)/2+(i+.5)*w,.705,-L/2+.04,w-.13,.29,.02,m2,r=.009)
  for i in range(1,n):p.box(-(W-.16)/2+i*(W-.16)/n,.71,-L/2+.03,.045,.42,.036,m,r=.004)
  p.box(0,.36,L/2-.03,W-.12,.2,.034,m,r=.008)
 else: # padded head in cloth on a plain frame
  p.box(0,.62,-L/2+.035,W+.06,.96,.05,m,r=.01);k=4 if W>1.3 else 3
  for i in range(k):
   for j in range(2):w=(W-.02)/k;p.pad(-(W-.02)/2+(i+.5)*w,.62+j*.31+.02,-L/2+.075,w,.09,.31,m2,n=6,puff=.35,pinch=0,rx=pi/2,flat=.8)
  for x in(-1,1):p.box(x*(W/2-.04),.11,L/2-.05,.05,.22,.05,m,r=.006)
  p.box(0,h,L/2-.018,W,.17,.036,m,r=.006)
def mattress(p,W,L,y=.31,h=.19):
 w,l=W-.06,L-.12
 p.box(0,y+h/2,.01,w,h,l,'cotton:e9e3d4',r=.045,seg=4)
 for s in(.022,h-.022):
  q=.05;ring=[]
  for cx,cz,a0 in((w/2-q,l/2-q,0),(w/2-q,-l/2+q,pi/2),(-w/2+q,-l/2+q,pi),(-w/2+q,l/2-q,pi*1.5)):
   for i in range(5):a=a0+i*pi/8;ring.append((cx+cos(a)*(q-.004),y+s,.01+cz+sin(a)*(q-.004)*(1)))
  ring=[(r[0],r[1],r[2]) for r in sorted(ring,key=lambda r:math.atan2(r[2],r[0]))];p.tube(ring,.0055,'cotton:cfc6b0',5,closed=True)
def solids(W,L):return [block(0,.405,.01,W-.06,.19,L-.12),block(0,.21,0,W,.20,L-.02,.01,1)]
def pillowcase(p,x,z,w=.62,d=.4,t=.15,ry=0,m='cotton:f4f1e8',y=.5,dent=.028,rx=0):
 p.pad(x,y+t*.40,z,w,t,d,m,n=12,puff=.5,pinch=.05,dent=(0,.02,dent,.13) if dent else None,ry=ry,rx=rx,flat=.35)
 with p.at(x,y+t*.4,z,ry,rx):
  for e in(-1,1):p.box(e*(w/2-.006),-.004,0,.05,.004,d*.86,m,r=.001,seg=1)
def quilt(p,W,L,m,m2,seed,drop=.24,foot=.10,stripes=None,ruck=0,start=.43,over=None):
 na,nb=30 if W>1.3 else 26,38;w,d=W+drop*2,L-start+foot+.02;V,F=grid(w,d,na,nb,.56,.012,random.Random(seed));z0=-L/2+start;V=[(x+(ruck*sin(z*3)*.05),y+.02*sin(x*7+seed)*ruck,z+z0+d/2) for x,y,z in V]
 V=drape(V,F,over or solids(W,L),frames=46,stiff=10,mass=.5)
 if not over:V=[((1 if x>0 else -1)*max(abs(x),W/2+.009),y,z) if y<.41 and abs(x)>W/2-.09 else (x,y,z) for x,y,z in V] # the hanging side stays outside the rail
 cs=[]
 for i in range(na):
  for j in range(nb):
   t=j/nb;c=mat_of(m)['color']
   if t<.13:c=linear(0xf2eee2)
   elif stripes and any(a<=t<b for a,b in stripes[1]):c=linear(stripes[0])
   cs.append(c)
 paint='*' in m;cloth(p,V,F,m,thick=.014,colors=None if paint else cs)
def bed(W,L,style,m,m2):
 def f(p):frame(p,W,L,style,m,m2);mattress(p,W,L)
 return f
def fitted(p,W,L,c='f3efe4'):p.box(0,.415,.01,W-.045,.185,L-.105,'cotton:'+c,r=.05,seg=4)
# Four ways of making a bed, so that no two rooms look alike.
@prop
def bed_double(p):frame(p,1.62,2.05,0,TEAK,'teak:9a6a42');mattress(p,1.62,2.05);fitted(p,1.62,2.05);[pillowcase(p,x,-.76,ry=r) for x,r in((-.38,.04),(.38,-.06))];quilt(p,1.62,2.05,'cotton:3f6f8a','',1,stripes=(0xe4d8bb,((.2,.23),(.25,.262))))
@prop
def bed_double_b(p):
 frame(p,1.62,2.05,1,DARK,'twill:8a5a48');mattress(p,1.62,2.05);fitted(p,1.62,2.05,'efe7d8');[pillowcase(p,x,-.72,ry=r,m='cotton:e9dcc4') for x,r in((-.4,-.05),(.37,.1))];p.pad(-.05,.66,-.55,.44,.17,.3,'wool:a4482f',n=8,rx=-.55,pipe=(.005,'cotton:e8c98a'));quilt(p,1.62,2.05,'twill:7c3340','',2,foot=.16,stripes=(0xd8a95a,((.72,.74),(.77,.81),(.84,.86))))
@prop
def bed_single(p):frame(p,1.06,2.03,0,TEAK,'teak:9a6a42');mattress(p,1.06,2.03);fitted(p,1.06,2.03);pillowcase(p,.02,-.75,.6,.4,ry=.07);quilt(p,1.06,2.03,'cotton:2f5668','',3,stripes=(0xb98a4a,((.2,.22),(.8,.86),(.9,.92))),ruck=1)
@prop
def bed_single_b(p): # slept in: the quilt thrown back
 frame(p,1.06,2.03,0,DARK,'teak:6b452c');mattress(p,1.06,2.03);fitted(p,1.06,2.03,'ece6da');pillowcase(p,-.05,-.76,.6,.4,ry=-.14,dent=.045);quilt(p,1.06,2.03,'wool:6d3548','',4,stripes=(0xd8b070,((.3,.33),(.6,.63))),start=.85,foot=.14,ruck=2)
 p.pad(.12,.62,-.12,.95,.2,.42,'wool:6d3548',n=12,ry=.16,puff=.6)
@prop
def bed_single_c(p): # a woollen blanket folded at the foot
 frame(p,1.06,2.03,0,'teak:6e4a30','teak:7e5638');mattress(p,1.06,2.03);fitted(p,1.06,2.03,'dfe5e4');pillowcase(p,0,-.76,.62,.4);quilt(p,1.06,2.03,'cotton:7a8f84','',5);
 for i in range(3):p.box(0,.535+i*.026,.62,1.0-.02*i,.028,.42-.01*i,['wool:8a4a32','wool:97543a','wool:7f4029'][i],r=.012,seg=3)
def cloth_pile(p,x,y,z,w,d,cs):
 for i,c in enumerate(cs):p.box(x+.004*(-1)**i,y+.02+i*.04,z,w-.01*(i%2),.042,d,c,r=.017,seg=3)
@prop
def divan(p):
 for x in(-1,1):
  for z in(-1,1):p.lathe(x*.9,0,z*.33,[(0,0),(.022,0),(.034,.05),(.03,.12),(0,.12)],DARK,12)
 p.box(0,.2,0,1.95,.16,.78,TEAK,r=.01);p.box(0,.205,.392,1.7,.09,.014,'teak:9a6a42',r=.005);p.box(0,.34,.0,1.92,.14,.77,'twill:9a4a38*',r=.045,seg=4);p.box(0,.414,.0,1.6,.012,.772,'cotton:d8b87a',r=.005)
 for i,c in enumerate(('cotton:c9a25a','wool:efe6d2','cotton:7d9aa0')):p.pad(-.62+i*.62,.60,-.27+.02*(i%2),.52,.17,.38,c,n=8,rx=1.15,ry=.06*(i-1),pipe=(.005,'cotton:efe2c4'))
 for e in(-1,1):p.lathe(e*.86,.5,.02,[(0,-.33),(.07,-.33),(.1,-.3),(.1,.3),(.07,.33),(0,.33)],'twill:9a4a38*',16,rx=pi/2);[p.lathe(e*.86,.5,.02+q*.34,[(0,-.006),(.022,-.006),(.022,.006),(0,.008)],'cotton:c9a25a',10,rx=pi/2) for q in(-1,1)]
def sofa(p,W,n,m,wood=DARK):
 for x in(-1,1):
  for z in(-1,1):p.box(x*(W/2-.08),.06,z*.34,.05,.12,.05,wood,r=.006,taper=.7)
 p.box(0,.21,.02,W-.04,.18,.80,m,r=.03,seg=3);p.box(0,.52,-.34,W-.1,.62,.17,m,r=.07,seg=4,rx=-.12)
 for e in(-1,1):p.box(e*(W/2-.1),.38,.02,.19,.42,.84,m,r=.075,seg=5);p.box(e*(W/2-.1),.36,.445,.1,.32,.012,m,r=.005)
 w=(W-.42)/n
 for i in range(n):x=-(W-.42)/2+(i+.5)*w;p.box(x,.375,.05,w-.012,.17,.66,m,r=.055,seg=5);p.pad(x,.66,-.2,w-.02,.24,.46,m,n=9,puff=.36,pinch=.02,rx=1.32,flat=.4);p.tube([(x-w/2+.03,.448,.378),(x+w/2-.03,.448,.378)],.005,'cotton:d9c8a4',5)
@prop
def sofa_two(p):sofa(p,1.62,2,'twill:5c7f80*');p.pad(-.48,.64,.0,.42,.17,.42,'wool:d59a45',n=8,rx=1.05,ry=.3,pipe=(.005,'cotton:f0e2c2'))
@prop
def armchair(p):sofa(p,.9,1,'twill:7f5a45*');cloth_pile(p,.35,.585,.05,.17,.4,['wool:e2cfa4'])
@prop
def chair_wood(p): # ladder back, woven seat pad. The sitter looks to +z.
 for x in(-1,1):p.box(x*.19,.22,.18,.036,.44,.036,TEAK+'',r=.005,taper=.75);p.tube([(x*.19,0,-.2),(x*.19,.22,-.185),(x*.19,.44,-.185),(x*.185,.7,-.205),(x*.18,.94,-.235)],.018,TEAK,8);p.box(x*.19,.16,0,.02,.026,.35,TEAK,r=.004);p.box(x*.19,.3,0,.02,.022,.35,TEAK,r=.004)
 p.box(0,.2,.18,.36,.024,.02,TEAK,r=.004)
 out=[(-.215,-.2),(.215,-.2),(.235,.215),(-.235,.215)];p.slab(0,.44,0,out,.03,TEAK,r=.007,seg=2)
 for y,z,h in((.62,-.197,.05),(.75,-.21,.055),(.89,-.228,.075)):
  p.sheet(lambda a,b,y=y,z=z,h=h:((a-.5)*.36,y+(b-.5)*h+.012*cos((a-.5)*pi)*(b>.5),z-.03*cos((a-.5)*pi)),8,2,TEAK,thick=.014)
 p.pad(0,.478,0,.42,.06,.4,'twill:8a3f33*',n=8,puff=.4,pinch=.03,pipe=(.004,'cotton:d9b77a'))
@prop
def chair_cafe(p): # bent wood with a cane seat
 m='teak:3d2418';ring=[(sin(a)*.2,.455,cos(a)*.2) for a in[tau*i/24 for i in range(24)]];p.tube(ring,.017,m,8,closed=True);p.cyl(0,.455,0,.188,.008,'cane:d8b67c',n=24,r=.001);p.tube([(q[0]*.86,.22,q[2]*.86) for q in ring],.009,m,6,closed=True)
 for x in(-1,1):p.tube([(x*.13,.45,.14),(x*.15,.2,.165),(x*.18,0,.2)],.013,m,8)
 back=[(-.18,0,-.21),(-.155,.25,-.175),(-.165,.46,-.15),(-.19,.68,-.19),(-.15,.86,-.225),(0,.925,-.24),(.15,.86,-.225),(.19,.68,-.19),(.165,.46,-.15),(.155,.25,-.175),(.18,0,-.21)];P=[]
 for i in range(len(back)-1):
  for t in(0,.5):
   a=[Vector(back[max(0,min(len(back)-1,i+k))]) for k in(-1,0,1,2)];P.append(.5*((2*a[1])+(a[2]-a[0])*t+(2*a[0]-5*a[1]+4*a[2]-a[3])*t*t+(3*a[1]-a[0]-3*a[2]+a[3])*t**3))
 P.append(Vector(back[-1]));p.tube(P,.0135,m,8);p.tube([(-.095,.47,-.165),(-.12,.62,-.19),(-.09,.76,-.215),(0,.81,-.222),(.09,.76,-.215),(.12,.62,-.19),(.095,.47,-.165)],.010,m,7)
 p.pad(0,.476,0,.33,.035,.33,'twill:8a3f33*',n=7,puff=.4,pinch=.12)
def tabletop(p,R,m,y=.74):p.lathe(0,y,0,[(0,-.028),(R-.03,-.028),(R-.008,-.02),(R,-.008),(R-.004,.002),(R-.014,.004),(0,.004)],m,40)
@prop
def table_round(p):
 tabletop(p,.42,'teak:9a6a42*');p.cyl(0,.700,0,.12,.022,IRON,n=20);p.lathe(0,0,0,[(0,0),(.25,0),(.255,.012),(.16,.03),(.06,.06),(.036,.12),(.028,.3),(.036,.44),(.028,.6),(.05,.68),(0,.69)],IRON,24)
 for i in range(4):a=i*pi/2+.4;p.tube([(sin(a)*.04,.10,cos(a)*.04),(sin(a)*.16,.07,cos(a)*.16),(sin(a)*.25,.03,cos(a)*.25),(sin(a)*.28,.012,cos(a)*.28)],.013,IRON,6)
@prop
def table_low(p):
 p.box(0,.395,0,.52,.03,.92,'teak:8a5a36*',r=.008,seg=3);p.box(0,.35,0,.44,.06,.84,DARK,r=.004);p.box(0,.15,0,.42,.016,.8,TEAK,r=.004)
 for x in(-1,1):
  for z in(-1,1):leg(p,x*.215,z*.4,.38,.042,.028,DARK)
 p.box(.06,.17,-.12,.2,.018,.28,'print:ffffff'.replace('print','paper'),r=.003);p.box(.055,.188,-.115,.19,.016,.26,'paper:4a7d97',r=.003);p.label(.055,.1965,-.115,.18,.25,10,layer='prints',rx=-pi/2)
@prop
def table_desk(p): # writing table with one drawer
 p.box(0,.74,0,1.2,.03,.56,TEAK+'*',r=.007,seg=3);p.box(0,.67,-.22,1.08,.1,.02,TEAK,r=.003);p.box(0,.67,.245,1.08,.1,.018,TEAK,r=.003)
 for x in(-1,1):
  p.box(x*.54,.67,0,.018,.1,.46,TEAK,r=.003)
  for z in(-1,1):leg(p,x*.55,z*.235,.725,.05,.03,TEAK)
 p.box(.2,.675,.256,.46,.075,.012,'teak:9a6a42',r=.004);knob(p,.2,.675,.262)
@prop
def desk_office(p): # steel legs, drawers on one side
 p.box(0,.735,0,1.4,.03,.68,'teak:a07048*',r=.006);p.box(0,.45,-.3,1.24,.4,.014,'plastic:b9bdb9',r=.003)
 for x in(-1,1):
  for z in(-1,1):p.box(x*.64,.36,z*.29,.034,.72,.034,'enamel:4a5054',r=.004)
 for i in range(3):p.box(.42,.61-i*.17,.01,.4,.16,.6,'enamel:7f8a8c',r=.004);p.box(.42,.61-i*.17,.313,.385,.148,.012,'enamel:98a3a5',r=.004);p.box(.42,.65-i*.17,.324,.12,.012,.016,CHROME,r=.003)
def carcass(p,W,H,D,m,plinth=.07):
 p.box(0,H/2+plinth/2,-.01,W,H-plinth,D-.02,m,r=.004);p.box(0,plinth/2,-.02,W-.05,plinth,D-.06,DARK,r=.002)
def panel(p,x,y,z,w,h,m,m2,t=.022,rail=.075):
 for e in(-1,1):p.box(x+e*(w/2-rail/2),y,z,rail,h,t,m,r=.003);p.box(x,y+e*(h/2-rail/2),z,w-rail*2,rail,t,m,r=.003,ry=0)
 p.box(x,y,z-.004,w-rail*2+.01,h-rail*2+.01,.01,m2,r=.001,seg=1);p.box(x,y,z,w-rail*2-.05,h-rail*2-.05,.016,m2,r=.007,seg=2)
@prop
def wardrobe(p):
 carcass(p,1.2,1.98,.55,TEAK);p.box(0,2.0,0,1.27,.045,.6,TEAK,r=.014,seg=3);p.box(0,1.965,0,1.23,.03,.575,DARK,r=.008)
 for e in(-1,1):
  if e<0:
   for q in(-1,1):p.box(-.3+q*.255,1.02,.283,.075,1.78,.024,TEAK,r=.003)
   for q in(-1,1):p.box(-.3,1.02+q*.852,.283,.44,.075,.024,TEAK,r=.003)
   p.box(-.3,1.02,.278,.445,1.64,.008,'enamel:9fb3ba/.35',r=.001,seg=1)
  else:panel(p,.3,1.47,.283,.585,.88,TEAK,'teak:9a6a42');panel(p,.3,.57,.283,.585,.88,TEAK,'teak:9a6a42')
  p.tube([(e*.045,1.0,.297),(e*.045,1.0,.325),(e*.045,1.12,.325),(e*.045,1.12,.297)],.0055,BRASS,7);p.cyl(e*.045,.93,.297,.012,.004,BRASS,n=12,rx=pi/2)
  for y in(.3,1.0,1.75):p.cyl(e*.592,y,.293,.007,.07,BRASS,n=8)
 for i,(w,h,c) in enumerate(((.62,.2,'leather:5b4a3a'),(.4,.16,'twill:3f5a6b'))):p.box(-.2+i*.5,2.03+h/2,-.02,w,h,.36,c,r=.03,seg=3)
 p.tube([(-.28,2.23,.0),(-.28,2.26,.0),(-.12,2.26,.0),(-.12,2.23,.0)],.009,'leather:3a2a20',6)
 for e in(-1,1):p.box(-.2+e*.2,2.13,.163,.03,.19,.006,'leather:3a2a20',r=.002);p.box(-.2+e*.2,2.15,.168,.04,.03,.006,BRASS,r=.002)
@prop
def cabinet_low(p):
 carcass(p,1.36,.62,.42,DARK);p.box(0,.635,0,1.42,.03,.46,TEAK,r=.009,seg=3)
 for e in(-1,1):panel(p,e*.335,.345,.213,.65,.52,TEAK,'teak:9a6a42',rail=.06);knob(p,e*.05,.37,.222,.013)
@prop
def bedside(p):
 carcass(p,.42,.54,.4,TEAK,.05);p.box(0,.555,0,.46,.026,.44,TEAK,r=.008,seg=3);p.box(0,.44,.2,.38,.15,.016,'teak:9a6a42',r=.005);knob(p,0,.44,.207,.012);panel(p,0,.2,.2,.38,.29,TEAK,'teak:9a6a42',rail=.05);knob(p,.15,.23,.21,.009)
@prop
def trunk(p): # the painted steel trunk every hill house has
 p.box(0,.225,0,.98,.4,.44,'enamel:3f5a6b*/2.4',r=.012);p.box(0,.455,0,1.0,.07,.46,'enamel:3f5a6b*/2.4',r=.014,seg=3)
 for x in(-.49,.49):
  for z in(-.22,.22):
   for y in(.045,.4):p.box(x,y,z,.05,.05,.05,CHROME,r=.008)
 for x in(-.3,.3):p.box(x,.23,.222,.03,.4,.006,'steel:9aa0a2',r=.002);p.box(x,.455,.232,.03,.075,.006,'steel:9aa0a2',r=.002);p.box(x,.41,.237,.05,.07,.014,BRASS,r=.004)
 p.box(0,.41,.236,.08,.09,.014,BRASS,r=.004);p.box(0,.35,.25,.035,.045,.016,'steel:8f9698',r=.006);p.tube([(-.013,.37,.25),(-.013,.395,.25),(.013,.395,.25),(.013,.37,.25)],.004,CHROME,6)
 for e in(-1,1):p.tube([(e*.492,.27,-.07),(e*.52,.25,-.06),(e*.52,.25,.06),(e*.492,.27,.07)],.006,CHROME,6)
 for i in range(5):p.label(0,0,0,.0001,.0001,0) if False else None
@prop
def cushion(p):p.pad(0,.09,0,.42,.18,.42,'cotton:ffffff*',n=9,pipe=(.005,'cotton:efe2c4'))
def rug(p,W,L,c,seed):
 na,nb=22,34;P=[linear(int(x,16)) for x in c]
 def col(a,b):
  u=abs(a-.5)*W*2;v=abs(b-.5)*L*2;m=min(W-u,L-v)/2
  return [int(x,16) for x in c][0 if m<.05 else 1 if m<.10 else 2 if m<.13 else 1 if m<.17 else(3 if (abs(u*1.2+abs(v-L*.0))%.34)<.10 and m>.2 else 4 if (abs(u-v)%.42)<.07 else 0)]
 p.sheet(lambda a,b:((a-.5)*W,.012+.0025*sin(a*9+seed)*sin(b*7),(b-.5)*L),na*2,nb*2,'rug:ffffff',thick=0,color=lambda a,b:col(a,b))
 for e in(-1,1):p.box(e*(W/2-.004),.007,0,.012,.013,L,'rug:'+c[1],r=.005)
 for e in(-1,1):
  for i in range(int(W/.028)):x=-W/2+.014+i*.028;z=e*L/2;p.tube([(x,.008,z),(x+.004*sin(i*3),.005,z+e*.045)],.0042,'cotton:efe4cc',4,cap=False)
@prop
def rug_a(p):rug(p,1.35,1.95,('7b2f35','c9a66c','2f3f58','d8bf8a','4c2028'),1)
@prop
def rug_b(p):rug(p,1.35,1.95,('34505c','d8c79a','8a4a34','c98f4a','27404a'),2)
@prop
def rug_c(p):rug(p,1.5,.6,('5f4a3a','d2b98a','7a3a2c','c7a05c','49382c'),3)
def curtain_shape(p,W,H,folds,m,gather=1,tie=False,seed=0,ny=14):
 r=random.Random(seed);ph=r.random()*6
 def f(a,b):
  y=H*(1-b);k=1.;dx=0
  if tie:g=1-.62*math.exp(-((b-.56)/.2)**2);k=g;dx=-W*.22*math.exp(-((b-.56)/.25)**2)
  z=.036*gather*sin(a*folds*tau+ph)*(.55+.45*b)+.010*sin(a*folds*tau*2.3+b*4+ph);return ((a-.5)*W*k+dx+.008*sin(b*5+a*9),y,z)
 p.sheet(f,folds*8,ny,m,thick=.0035)
 p.sheet(lambda a,b:((a-.5)*W,H+.05-(.05)*b,.036*sin(a*folds*tau+ph)*.6),folds*6,1,m,thick=.004)
@prop
def curtain_tied(p):
 curtain_shape(p,.62,2.0,5,'cotton:cfb98a*',tie=True,seed=1);p.tube([(-.26,.9,-.03),(-.12,.86,.045),(.06,.87,.05),(.02,.95,-.045)],.012,'cotton:b98a4a',6)
@prop
def curtain_drawn(p):curtain_shape(p,1.0,2.0,7,'cotton:cfb98a*',seed=3)
@prop
def curtain_ward(p):curtain_shape(p,2.2,1.65,13,'cotton:9fc9bd*',seed=5,ny=8)
@prop
def curtain_bunch(p):curtain_shape(p,.34,1.95,5,'cotton:9fc9bd*',gather=1.3,seed=7)
@prop
def rod(p): # one metre of curtain rod, stretched to fit
 p.tube([(-.5,0,0),(.5,0,0)],.012,BRASS,10)
@prop
def finial(p):p.ball(0,0,0,.024,.024,.024,BRASS);p.box(0,.0,-.04,.018,.05,.08,BRASS,r=.004)
@prop
def slippers(p):
 for e in(-1,1):
  with p.at(e*.075,0,e*.02,ry=e*.12):
   o=[(cos(a)*(.042+.008*cos(a*2))*(1 if sin(a)>0 else .8),sin(a)*.125) for a in[tau*i/22 for i in range(22)]];p.slab(0,.008,0,o,.016,'plastic:2f3d4a*',r=.004,seg=2)
   for k in(-1,1):p.tube([(0,.018,.07),(k*.02,.04,.035),(k*.038,.018,-.005)],.006,'leather:8a4a32',6)
# ---- small things on tables and shelves
@prop
def cup(p): # cup, saucer and tea
 p.lathe(0,0,0,[(0,.004),(.03,.004),(.034,.002),(.072,.015),(.074,.018),(.036,.010),(0,.009)],'enamel:f4efe4*',28);p.lathe(0,.009,0,[(0,.004),(.02,.0),(.024,.004),(.033,.022),(.038,.05),(.039,.066),(.0365,.066),(.035,.05),(.03,.022),(0,.012)],'enamel:f4efe4*',26);p.cyl(0,.066,0,.0355,.002,'plain:7a4524/.4',n=22,r=.0005)
 p.tube([(.036,.056,0),(.056,.058,0),(.063,.044,0),(.05,.028,0),(.035,.028,0)],.0042,'enamel:f4efe4*',7);p.tube([(-.055,.02,.03),(.02,.022,.056),(.05,.019,.05)],.0022,CHROME,5)
@prop
def tumbler(p):p.lathe(0,0,0,[(0,.002),(.026,.0),(.028,.004),(.036,.098),(.0365,.1),(.034,.1),(.0265,.008),(0,.006)],CHROME,22)
@prop
def glass_tea(p): # the small cutting glass
 p.lathe(0,0,0,[(0,.008),(.0215,.008),(.029,.066),(0,.066)],'plain:9a5a2c/.5',20);p.lathe(0,0,0,[(0,0),(.023,0),(.025,.004),(.032,.084),(.0325,.085),(.0305,.085),(.0235,.008),(0,.007)],'glass:dfe9e6',20,wave=lambda a:.018*cos(a*10))
@prop
def plate(p):p.lathe(0,0,0,[(0,.004),(.055,.004),(.06,.0),(.066,.004),(.104,.017),(.107,.019),(.103,.021),(.064,.009),(0,.008)],'enamel:f4f0e6*',32)
@prop
def thali(p):
 p.lathe(0,0,0,[(0,.0),(.125,.0),(.133,.004),(.138,.024),(.141,.025),(.136,.021),(.13,.004),(0,.003)],CHROME,36)
def slice_(p,c1,c2,h=.055,L=.105,w=.55):
 o=[(0,-L*.55)]+[(sin(t)*L,cos(t)*L-L*.55) for t in[(-.5+i/6)*w for i in range(7)]];
 for i,(c,a,b) in enumerate(((c1,0,.38),(c2,.38,.46),(c1,.46,.9),(c2,.9,1))):p.slab(0,h*(a+b)/2,0,o,h*(b-a),c,r=.002)
@prop
def cake(p):slice_(p,'fried:7a4426','milk:e7c79a');p.ball(0,.06,.03,.008,.008,.008,'enamel:b32a2a',10,6)
@prop
def cake_b(p):slice_(p,'fried:c98d45','sugar:f4ead2');[p.box(-.01+.018*i,.061,.01+.012*(i%2),.03,.004,.012,'fried:b5622a',r=.001,ry=i) for i in range(3)]
@prop
def sandwich(p):
 for k in(-1,1):
  o=[(-.05,-.045),(.05,-.045),(-.05,.055)]
  with p.at(-k*.008,0,-k*.008,ry=0 if k>0 else pi):
   for i,(c,h,z) in enumerate((('fried:c08a4a',.012,.006),('milk:d2482f',.004,.0145),('plain:6f9a3f',.004,.019),('milk:f0d878',.004,.023),('fried:c08a4a',.012,.031))):p.slab(0,z,0,o,h,c,r=.003)
@prop
def loaf(p):p.pad(0,.055,0,.24,.13,.12,'fried:b5702c',n=9,puff=.32,pinch=.02,flat=.75);[p.box(-.07+i*.047,.108,0,.006,.006,.07,'fried:e3b878',r=.002,ry=.5) for i in range(4)]
@prop
def bun(p):p.ball(0,.032,0,.042,.036,.042,'fried:c07d33',16,8)
@prop
def cakewhole(p):p.cyl(0,.055,0,.12,.09,'milk:f3e6cc',n=36,r=.012);[p.ball(sin(i*tau/10)*.095,.108,cos(i*tau/10)*.095,.014,.013,.014,'milk:fff6e6',8,5) for i in range(10)];[p.ball(sin(i*2.4)*.03,.108,cos(i*2.4)*.03,.011,.011,.011,'enamel:b5282a',10,6) for i in range(4)];p.cyl(0,.004,0,.15,.008,'enamel:e9e4d8',n=36)
@prop
def sauce(p):p.lathe(0,0,0,[(0,0),(.028,0),(.03,.004),(.03,.09),(.018,.12),(.013,.128),(.013,.142),(0,.142)],'plastic:b5321f*',18);p.lathe(0,.142,0,[(.0145,0),(.0145,.016),(.005,.03),(0,.031)],'plastic:f4efe4',14)
@prop
def vase(p):
 p.lathe(0,0,0,[(0,0),(.026,0),(.036,.03),(.03,.075),(.017,.1),(.022,.115),(.018,.114),(.012,.1),(0,.09)],'enamel:7f9fa0',22)
 for i in range(5):
  a=i*2.4;x,z=sin(a)*.045,cos(a)*.045;h=.19+.03*(i%3);p.tube([(0,.1,0),(x*.4,.15,z*.4),(x,h,z)],.0018,'plain:4d6b3a',4)
  for k in range(6):b=k*tau/6;p.ball(x+sin(b)*.012,h+.004,z+cos(b)*.012,.009,.004,.009,['cotton:d9743c','cotton:e8c14c','cotton:c9506a'][i%3],7,4)
  p.ball(x,h+.006,z,.006,.005,.006,'cotton:f0d060',7,4)
@prop
def menu(p):
 for e in(-1,1):p.box(0,.085,e*.028,.12,.17,.003,'paper:efe3c4',r=.001,seg=1,rx=-e*.33);p.label(0,.085,e*.0305,.112,.16,7,layer='prints',rx=-e*.33,ry=0 if e>0 else 0) if e>0 else None
@prop
def books(p): # a leaning row, 0.42 m long
 r=p.rng;x=-.21;i=0
 while x<.17:
  t=.014+r.random()*.026;h=.17+r.random()*.075;d=.12+r.random()*.03;c=r.choice(['7a2f2b','2f4b66','3f6146','b8933f','59405f','a79f8e','8a5a34','22333f','8d6b72']);p.box(x+t/2,h/2,0,t,h,d,'twill:'+c,r=.002,seg=1);p.box(x+t/2,h*.8,d/2,t*.96,.008,.002,BRASS,r=0);p.box(x+t/2,h/2,-.002,t*.78,h-.008,d,'paper:efe6cf',r=0);x+=t+.0015;i+=1
 p.box(x+.022,.098,0,.02,.2,.13,'twill:7a2f2b',r=.002,seg=1,rz=.2)
@prop
def book_stack(p):
 for i,(w,d,h,c,a) in enumerate(((.17,.24,.028,'2f4b66',.05),(.16,.22,.02,'7a2f2b',-.12),(.15,.21,.034,'3f6146',.2),(.13,.19,.016,'b8933f',-.05))):
  y=sum(q[2] for q in((.17,.24,.028),(.16,.22,.02),(.15,.21,.034),(.13,.19,.016))[:i])
  with p.at(0,y,0,ry=a):p.box(0,h/2,0,w,h,d,'twill:'+c,r=.002,seg=1);p.box(.003,h/2,0,w-.002,h-.006,d-.008,'paper:efe6cf',r=0)
@prop
def newspaper(p):
 for i in range(3):p.box(.004*i,.003+i*.004,.003*i,.29,.004,.38,'paper:e8e3d6',r=.001,seg=1,ry=.03*i)
 p.label(.008,.0145,.006,.27,.35,13,layer='labels',rx=-pi/2)
def leafshape(L,W,k=5):return [(0,0)]+[(W/2*sin(pi*i/k)**.8,L*i/k) for i in range(1,k)]+[(0,L)]
def leaf(p,x,y,z,L,W,ry,rx,m,curl=.5,n=5):
 V=[];F=[]
 for i in range(n+1):
  t=i/n;w=W/2*max(.02,sin(pi*min(1,t*.92+.06))**.75);bx=0;Y=L*t*cos(curl*t);Z=L*t*sin(curl*t)
  for s in(-1,0,1):V.append((s*w,Y+(.12*w if s else 0),Z))
 for i in range(n):
  for s in(0,1):a=i*3+s;F.append([a,a+1,a+4,a+3])
 with p.at(x,y,z,ry,rx):p.add(V,F,m);p.add([(a,b,c-.0006) for a,b,c in V],[f[::-1] for f in F],m)
def pot(p,R,h,m='clay:b0633f'):p.lathe(0,0,0,[(0,0),(R*.68,0),(R*.72,.005),(R*.95,h*.82),(R*1.04,h*.82),(R*1.04,h),(R*.93,h),(R*.9,h*.9),(0,h*.9)],m,28)
@prop
def plant_rubber(p):
 pot(p,.17,.29);p.tube([(0,.2,0),(.01,.5,.01),(-.01,.8,0),(.01,1.02,0)],.011,'plain:5b4630',7)
 for i in range(17):h=.34+i*.042;leaf(p,sin(i*2.4)*.012,h,cos(i*2.4)*.012,.21-.004*i,.10-.002*i,i*2.4,.85-.03*i,'enamel:'+['2f5a34','3a6a3c','274d2e'][i%3]+'/2',.7)
@prop
def plant_palm(p):
 pot(p,.16,.27,'enamel:d9d2c0/3')
 for i in range(9):
  a=i*2.4;n=11;q=.35+.08*(i%3);path=[(sin(a)*q*t**1.4,.24+(.72-.05*(i%4))*sin(t*1.9),cos(a)*q*t**1.4) for t in[j/n for j in range(n+1)]];p.tube(path,.0045,'plain:7d8f4a',4,cap=False)
  for j in range(3,n+1):
   for e in(-1,1):x,y,z=path[j];leaf(p,x,y,z,.17*(1-.45*(j-3)/9),.02,a+e*(1.0-.05*j),1.25,'plain:'+['4b7a3c','3f6b36','5a8745'][(i+j)%3],.5,3)
@prop
def plant_small(p):
 pot(p,.09,.15)
 for i in range(20):leaf(p,sin(i*2.4)*.02,.13,cos(i*2.4)*.02,.15+.03*(i%3),.032,i*2.4,.35+.045*i,'plain:'+['5a8a4a','436f3c','7a9a5a'][i%3],.8,4)
@prop
def money_plant(p): # a trailing pot for a shelf
 pot(p,.07,.11,'enamel:5f8a8c/2')
 for i in range(5):
  a=-.9+i*.45;q=[(sin(a)*.07*t*1.3,.10+.05*sin(t*3)-t*t*.42*(.6+.2*(i%3)),cos(a)*.02+.09*min(t*2,1)) for t in[j/8 for j in range(9)]];p.tube(q,.0022,'plain:5d7a3a',4,cap=False)
  for j in range(1,9):leaf(p,*q[j],.055,.045,a+(-1)**j*.9,1.7,'enamel:'+['5f8f3f','4a7a38','86a65a'][(i+j)%3]+'/3',.6,3)
# ---- lights and switches
@prop
def lamp_table(p):p.lathe(0,0,0,[(0,0),(.062,0),(.066,.008),(.05,.02),(.028,.04),(.04,.08),(.046,.12),(.03,.17),(.012,.2),(.01,.24),(0,.24)],'enamel:c9b48a*',24);shade(p,.23,.10,.145,.17)
def shade(p,y,r0,r1,h,m='cotton:f3e4c0'):
 p.lathe(0,y,0,[(r1,0),(r0,h)],'glow:ffe2ac',28);p.lathe(0,y,0,[(r1+.002,0),(r0+.002,h)][::1],m,28)
 for yy,r in((0,r1),(h,r0)):p.tube([(sin(a)*(r+.001),y+yy,cos(a)*(r+.001)) for a in[tau*i/28 for i in range(28)]],.003,'cotton:c9a86a',5,closed=True)
@prop
def lamp_floor(p):p.lathe(0,0,0,[(0,0),(.135,0),(.14,.01),(.12,.024),(.03,.035),(.014,.06),(.012,1.35),(0,1.35)],BRASS,28);shade(p,1.33,.12,.19,.25)
@prop
def pendant(p): # hangs from the ceiling at the origin
 p.lathe(0,0,0,[(0,-.028),(.02,-.026),(.05,-.004),(.05,0),(0,0)],IRON,18);p.tube([(0,-.02,0),(0,-.52,0)],.0028,IRON,6);p.lathe(0,-.72,0,[(.168,0),(.17,.004),(.14,.055),(.07,.13),(.032,.16),(.03,.2),(0,.205)],'enamel:2c5a4a*',32);p.lathe(0,-.72,0,[(.164,.002),(.135,.053),(.068,.124),(.03,.15),(0,.15)][::-1],'enamel:f4efe0',32);p.ball(0,-.655,0,.03,.036,.03,'glow:fff0cc',14,8)
@prop
def batten(p): # the LED tube every shop has: 1.2 m, hung under the ceiling
 p.box(0,-.018,0,1.2,.036,.046,'plastic:eef0ee',r=.006);p.lathe(0,-.045,0,[(0,-.58),(.0135,-.58),(.0135,.58),(0,.58)],'glow:f6fbff',12,rz=pi/2)
 for e in(-1,1):p.box(e*.59,-.043,0,.022,.036,.034,'plastic:dfe3e2',r=.004)
@prop
def bulkhead(p): # small round ceiling light
 p.cyl(0,-.012,0,.13,.024,'plastic:eeece4',n=32);p.lathe(0,-.022,0,[(0,-.035),(.06,-.032),(.1,-.018),(.112,0),(0,0)],'glow:fff3dc',32)
@prop
def fan(p): # still blades; the running ones are drawn by the game
 fan_body(p);[blade(p,i*tau/3) for i in range(3)]
def fan_body(p):
 p.lathe(0,0,0,[(0,-.07),(.03,-.07),(.055,-.012),(.055,0),(0,0)],'enamel:e9e4d6',20);p.cyl(0,-.17,0,.011,.24,'enamel:e9e4d6',n=10);p.lathe(0,-.38,0,[(0,.0),(.05,.004),(.09,.022),(.105,.05),(.1,.075),(.06,.1),(.03,.13),(0,.13)],'enamel:e9e4d6',28);p.lathe(0,-.38,0,[(.102,.044),(.1065,.047),(.1065,.055),(.102,.058)],BRASS,28)
def blade(p,a):
 with p.at(0,-.345,0,ry=a):
  p.box(0,0,.15,.05,.005,.12,'enamel:d9d4c6',r=.002);o=[(-.052,.17),(.052,.17),(.072,.6),(.05,.655),(-.05,.655),(-.066,.6)];p.slab(0,-.004,0,o,.005,'enamel:e9e4d6',r=.0015,rz=.17)
@prop
def fan_head(p):fan_body(p)
@prop
def fan_blades(p):
 with p.at(0,.345,0):[blade(p,i*tau/3) for i in range(3)]
@prop
def switches(p):
 p.box(0,0,.006,.15,.09,.012,'plastic:f1efe8',r=.004)
 for i in range(4):p.box(-.048+i*.026,.004,.014,.019,.034,.008,'plastic:fbfaf6',r=.003,rx=.12*(1 if i%2 else -1))
 for a,b in((0,.012),(-.009,-.008),(.009,-.008)):p.cyl(.056+a,b,.0125,.0038,.002,'plastic:33302c',n=8,rx=pi/2)
@prop
def picture(p): # one metre wide print in a moulded frame; scaled to fit
 for e in(-1,1):p.box(0,e*.3,.012,.84,.045,.026,DARK,r=.007,seg=3);p.box(e*.4,0,.012,.045,.56,.026,DARK,r=.007,seg=3)
 p.box(0,0,.006,.78,.57,.006,'paper:f0eadb',r=0);
@prop
def mirror(p):
 for e in(-1,1):p.box(0,e*.28,.012,.44,.03,.024,TEAK,r=.006);p.box(e*.205,0,.012,.03,.53,.024,TEAK,r=.006)
 p.box(0,0,.006,.39,.54,.006,'steel:e8eef0/.12',r=0)
for i in range(16):
 def f(p,i=i):p.label(0,0,.0,1,1,i,layer='prints')
 S['print_%d'%i]=f
@prop
def clock(p):
 p.lathe(0,0,0,[(0,0),(.145,0),(.15,.006),(.15,.03),(.142,.036),(.134,.03),(.134,.012),(0,.012)],DARK,40,rx=pi/2);p.cyl(0,0,.014,.133,.002,'paper:f7f3e6',n=40,rx=pi/2,r=0)
 for i in range(12):a=i*tau/12;p.box(sin(a)*.114,cos(a)*.114,.0155,.005 if i%3 else .009,.018,.001,'plain:1d1d1d',r=0,rz=-a)
 p.cyl(0,0,.019,.007,.004,BRASS,n=12,rx=pi/2)
# The hands are turned by the game's own clock. They point at twelve and pivot about z.
@prop
def clock_hour(p):p.box(0,.026,.0175,.008,.072,.0015,'plain:17191a',r=0)
@prop
def clock_minute(p):p.box(0,.042,.0192,.005,.112,.0015,'plain:17191a',r=0)
# ---- kitchen
@prop
def unit_base(p): # 0.55 m kitchen unit under the worktop: door, frame and handle, front at +z
 p.box(0,.44,-.015,.548,.72,.53,'plain:d9d4c6',r=.002,seg=1);p.box(0,.04,-.05,.548,.08,.46,IRON,r=0);p.box(0,.46,.262,.53,.7,.02,'enamel:6b858f*/2',r=.004)
 for e in(-1,1):p.box(e*.225,.46,.272,.07,.69,.006,'enamel:6b858f*/2',r=.002);p.box(0,.46+e*.31,.272,.39,.07,.006,'enamel:6b858f*/2',r=.002)
 p.tube([(.19,.66,.275),(.19,.66,.3),(.19,.78,.3),(.19,.78,.275)],.005,CHROME,7)
@prop
def drawers_base(p):
 p.box(0,.44,-.015,.548,.72,.53,'plain:d9d4c6',r=.002,seg=1);p.box(0,.04,-.05,.548,.08,.46,IRON,r=0)
 for y,h in((.72,.17),(.51,.22),(.25,.27)):p.box(0,y,.262,.53,h-.012,.02,'enamel:6b858f*/2',r=.004);p.tube([(-.08,y+.03,.272),(-.08,y+.03,.297),(.08,y+.03,.297),(.08,y+.03,.272)],.005,CHROME,7)
@prop
def worktop(p):p.box(0,0,0,1,.036,.62,'granite:3a3d3f',r=.008,seg=3) # a metre of stone, stretched along x
@prop
def hob(p):
 p.box(0,.045,0,.62,.07,.36,'steel:c4c9ca',r=.01,seg=3);p.box(0,.082,0,.58,.006,.32,'enamel:1c1e20/.6',r=.003)
 for e in(-1,1):
  with p.at(e*.155,.085,-.01):
   p.cyl(0,.008,0,.05,.016,'steel:8a7440',n=22);p.cyl(0,.02,0,.032,.012,IRON,n=18)
   for i in range(4):a=i*pi/2+pi/4;p.box(sin(a)*.075,.028,cos(a)*.075,.007,.016,.085,IRON,r=.002,ry=a)
   p.tube([(sin(a)*.108,.022,cos(a)*.108) for a in[tau*i/24 for i in range(24)]],.004,IRON,6,closed=True)
  p.cyl(e*.155,.045,.188,.022,.022,IRON,n=16,rx=pi/2);p.box(e*.155,.045,.2,.006,.034,.012,'plastic:d8d8d4',r=.002)
@prop
def pan_tea(p):p.lathe(0,0,0,[(0,0),(.075,0),(.085,.008),(.092,.095),(.1,.1),(.097,.102),(.088,.095),(.081,.01),(0,.006)],CHROME,30);p.cyl(0,.075,0,.0865,.002,'milk:b57a48',n=26,r=0);p.tube([(.095,.085,0),(.16,.1,0),(.25,.108,0)],.007,'plastic:1f2021',7)
@prop
def cooker(p):p.lathe(0,0,0,[(0,0),(.095,0),(.105,.01),(.108,.12),(.114,.124),(.114,.136),(.1,.142),(.05,.155),(0,.158)],'steel:c9cdce',32);p.cyl(0,.168,0,.012,.03,IRON,n=12);p.box(-.15,.13,0,.14,.022,.028,'plastic:1f2021',r=.008);p.box(-.13,.15,0,.17,.018,.026,'plastic:1f2021',r=.007);p.box(.12,.12,0,.04,.016,.05,'plastic:1f2021',r=.006);p.cyl(.05,.16,.02,.008,.016,BRASS,n=10)
@prop
def kettle(p):
 p.lathe(0,0,0,[(0,0),(.09,0),(.1,.01),(.098,.06),(.075,.115),(.045,.135),(.045,.14),(0,.15)],'steel:c9cdce',30);p.ball(0,.162,0,.014,.012,.014,'plastic:1f2021',10,6);p.tube([(.085,.05,0),(.13,.08,0),(.15,.125,0)],lambda t:.018-.008*t,'steel:c9cdce',10);p.tube([(-.05,.13,0),(-.055,.2,0),(0,.225,0),(.055,.2,0),(.05,.13,0)],.007,'plastic:1f2021',8)
@prop
def kadhai(p):
 p.lathe(0,0,0,[(0,0),(.09,.004),(.18,.05),(.23,.11),(.238,.112),(.235,.116),(.225,.112),(.17,.054),(.085,.01),(0,.006)],'steel:5a5a58/1.6',36)
 for e in(-1,1):p.tube([(e*.225,.1,-.05),(e*.265,.12,-.035),(e*.265,.12,.035),(e*.225,.1,.05)],.007,IRON,7)
@prop
def sink(p):
 p.box(0,.002,-.0,.5,.006,.42,CHROME,r=.002);w,d,h=.42,.32,.15
 for x,z,a,b in((-w/2,0,.006,d),(w/2,0,.006,d),(0,-d/2,w,.006),(0,d/2,w,.006)):p.box(x,.004,z,a+.012,.01,b+.012,CHROME,r=.004)
 p.box(0,.0065,0,w-.01,.001,d-.01,'steel:6d7476',r=0);p.cyl(0,.008,0,.025,.003,IRON,n=16);tap(p,0,.004,-.19)
def tap(p,x,y,z):p.lathe(x,y,z,[(0,0),(.024,0),(.024,.008),(.014,.014),(.013,.06),(0,.062)],CHROME,16);p.tube([(x,y+.04,z),(x,y+.19,z),(x,y+.235,z+.03),(x,y+.24,z+.075),(x,y+.215,z+.115),(x,y+.185,z+.12)],.009,CHROME,10);p.box(x+.03,y+.05,z,.05,.012,.014,CHROME,r=.004)
@prop
def dishrack(p):
 for z in(-.1,.1):p.tube([(-.2,.03,z),(-.2,.1,z),(.2,.1,z),(.2,.03,z)],.004,CHROME,6);p.tube([(-.2,.02,z),(.2,.02,z)],.004,CHROME,6)
 for i in range(9):p.tube([(-.18+i*.045,.02,-.1),(-.18+i*.045,.02,.1)],.0025,CHROME,5)
 for i in range(5):p.lathe(-.14+i*.05,.13,0,[(0,0),(.09,.0),(.1,.01),(.1,.013),(.088,.004),(0,.004)],CHROME if i%2 else 'enamel:f1ede2',26,rz=pi/2-.12)
 for i in range(2):p.lathe(.13+i*.06,.025,.03,[(0,.1),(.03,.1),(.036,.0),(.033,0),(.028,.095),(0,.095)],CHROME,18)
@prop
def jar(p):p.lathe(0,0,0,[(0,.004),(.043,.004),(.046,.012),(.046,.1),(0,.1)],'fried:c98a3a*',22);p.lathe(0,0,0,[(0,0),(.047,0),(.05,.006),(.05,.118),(.04,.132),(.04,.14),(.038,.14),(.038,.13),(.047,.116),(.047,.008),(0,.004)],'glass:e6eeec',24);p.cyl(0,.15,0,.044,.026,'plastic:33383a',n=24,r=.004)
@prop
def canister(p):p.cyl(0,.09,0,.06,.18,'steel:c9cdce',n=26,r=.004);p.cyl(0,.187,0,.063,.024,'steel:b9bec0',n=26,r=.005);p.ball(0,.203,0,.012,.008,.012,'steel:c9cdce',10,5)
@prop
def cylinder_gas(p): # red cooking gas cylinder
 p.lathe(0,0,0,[(.10,0),(.13,0),(.13,.03),(.12,.04),(.155,.08),(.158,.12),(.158,.42),(.14,.49),(.08,.53),(0,.54)],'enamel:b8332a/2',32);p.cyl(0,.555,0,.03,.05,BRASS,n=14)
 for i in range(3):a=i*tau/3;p.tube([(sin(a)*.085,.5,cos(a)*.085),(sin(a)*.09,.61,cos(a)*.09)],.007,'enamel:b8332a/2',6)
 p.tube([(sin(a)*.09,.612,cos(a)*.09) for a in[tau*i/24 for i in range(24)]],.008,'enamel:b8332a/2',7,closed=True);p.tube([(0,.57,.02),(.04,.6,.1),(.1,.62,.13),(.18,.7,.12)],.007,'plastic:d9802c',7)
@prop
def rail_tools(p): # ladles, whisk and tongs hanging from a rail
 p.tube([(-.5,0,.03),(.5,0,.03)],.006,CHROME,8)
 for i in range(7):
  x=-.42+i*.14;p.tube([(x,.008,.03),(x,-.02,.034),(x,-.24,.03)],.0035,CHROME,6)
  if i%3==0:p.lathe(x,-.27,.035,[(0,0),(.025,.006),(.036,.026),(.034,.026),(.024,.008),(0,.003)],CHROME,18)
  elif i%3==1:p.box(x,-.28,.03,.055,.09,.003,CHROME,r=.001)
  else:[p.tube([(x,-.22,.03),(x+.02*cos(a),-.27,.03+.02*sin(a)),(x,-.32,.03)],.0014,CHROME,4) for a in(0,pi/3,2*pi/3,pi,4*pi/3,5*pi/3)]
@prop
def board_veg(p):
 p.box(0,.011,0,.28,.022,.2,'pine:c39a66',r=.007,seg=3);p.box(.05,.028,.03,.17,.003,.024,'steel:d5d9da',r=.001,ry=.3);p.box(-.055,.029,.062,.09,.016,.022,DARK,r=.005,ry=.3)
 for i in range(3):p.ball(-.07+i*.045,.043,-.04+.02*(i%2),.024,.021,.024,'enamel:c0392b/2',14,8)
 for i in range(2):p.pad(.07,.036,-.05+i*.03,.09,.028,.026,'plain:5e8a3a',n=5,puff=.5,ry=.2*i)
@prop
def fridge(p):
 p.box(0,.7,0,.56,1.36,.56,'enamel:a03a34*/1.6',r=.03,seg=4);p.box(0,.5,.292,.55,.93,.045,'enamel:a03a34*/1.6',r=.02,seg=4);p.box(0,1.17,.292,.55,.38,.045,'enamel:a03a34*/1.6',r=.02,seg=4)
 for y,h in((.86,.16),(1.05,.1)):p.box(-.22,y,.325,.02,h,.028,CHROME,r=.006)
 for x in(-.22,.22):p.cyl(x,.01,.2,.02,.02,IRON,n=10)
# ---- bathroom
@prop
def commode(p):
 p.lathe(0,0,.06,[(0,0),(.12,0),(.125,.02),(.1,.12),(.12,.24),(.175,.36),(.185,.385),(.17,.392),(0,.392)],WHITE,30,sz=1.28);p.lathe(0,.392,.06,[(.115,0),(.19,0),(.196,.008),(.19,.02),(.12,.02),(.11,.012)],'plastic:f7f6f2',30,sz=1.26);p.box(0,.6,-.23,.4,.4,.17,WHITE,r=.03,seg=4);p.box(0,.812,-.23,.42,.03,.19,WHITE,r=.012,seg=3);p.cyl(0,.83,-.23,.02,.01,CHROME,n=16);p.box(0,.62,-.115,.35,.42,.026,'plastic:f7f6f2',r=.012,seg=3,rx=-.12);p.box(0,.2,-.2,.2,.4,.2,WHITE,r=.03,seg=3)
@prop
def basin(p):
 p.lathe(0,.72,.02,[(0,.02),(.06,0),(.2,.06),(.255,.13),(.262,.15),(.25,.156),(.235,.146),(.17,.07),(.05,.035),(0,.032)],WHITE,34,sz=.8);p.box(0,.85,-.16,.46,.05,.14,WHITE,r=.018,seg=3);p.lathe(0,0,-.04,[(0,0),(.11,0),(.11,.02),(.075,.08),(.07,.6),(.1,.74),(0,.74)],WHITE,24);p.cyl(0,.756,.02,.016,.004,CHROME,n=14);tap2(p,0,.875,-.15)
def tap2(p,x,y,z):p.lathe(x,y,z,[(0,0),(.025,0),(.022,.012),(.016,.03),(.018,.08),(0,.085)],CHROME,16);p.tube([(x,y+.055,z),(x,y+.075,z+.05),(x,y+.06,z+.115),(x,y+.045,z+.118)],.0095,CHROME,9);p.box(x,y+.095,z,.016,.012,.07,CHROME,r=.004,rx=-.2)
@prop
def bucket(p):
 p.lathe(0,0,0,[(0,.0),(.105,.0),(.115,.01),(.15,.27),(.16,.275),(.16,.29),(.15,.292),(.144,.27),(.108,.014),(0,.01)],'plastic:2f6fa0*',30);p.cyl(0,.2,0,.134,.002,'plain:b7ccd2/.1',n=26,r=0);p.tube([(-.155,.28,0),(-.12,.18,.13),(0,.14,.165),(.12,.18,.13),(.155,.28,0)],.004,CHROME,6);mug(p,.12,.25,-.08)
def mug(p,x,y,z):
 with p.at(x,y,z,rz=-.5):p.lathe(0,0,0,[(0,0),(.045,0),(.052,.1),(.055,.102),(.05,.1),(.042,.005),(0,.004)],'plastic:d6512f',20);p.tube([(.05,.085,0),(.085,.08,0),(.085,.03,0),(.047,.02,0)],.006,'plastic:d6512f',7)
@prop
def shower(p):p.cyl(0,2.0,.005,.03,.012,CHROME,n=16,rx=pi/2);p.tube([(0,2.0,0),(0,2.03,.15),(0,2.0,.25)],.009,CHROME,8);p.lathe(0,1.955,.27,[(0,0),(.07,0),(.074,.008),(.02,.03),(.012,.05),(0,.05)],CHROME,26,rx=.35);[(p.lathe(x,1.0,0,[(0,0),(.022,0),(.022,.01),(.01,.02),(.01,.045),(.03,.05),(.026,.066),(0,.068)],CHROME,14,rx=pi/2)) for x in(-.09,.09)]
@prop
def towel(p):
 p.tube([(-.3,1.35,.06),(.3,1.35,.06)],.009,CHROME,8);[p.box(e*.3,1.35,.03,.022,.03,.06,CHROME,r=.004) for e in(-1,1)]
 p.sheet(lambda a,b:((a-.5)*.44,1.36+.012*sin(b*pi*1) if .46<b<.54 else 1.355-abs(b-.5)*1.15,.06+(.013+.005*sin(a*21)*abs(b-.5)*2)*(1 if b>.5 else -1)),22,20,'wool:e0c9a0*',thick=.006)
@prop
def geyser(p):p.lathe(0,0,.17,[(0,-.24),(.14,-.24),(.165,-.21),(.165,.21),(.14,.24),(0,.24)],WHITE,30);p.cyl(0,-.12,.337,.02,.01,'glow:d6402a',n=14,rx=pi/2);[p.tube([(x,-.24,.17),(x,-.4,.1),(x,-.42,0)],.007,CHROME,6) for x in(-.05,.05)]
@prop
def toiletries(p):p.lathe(-.06,0,0,[(0,0),(.03,0),(.032,.085),(.029,.085),(.027,.006),(0,.005)],'enamel:5f9ab0',18);[p.tube([(-.06+.006*i,.01,0),(-.065-.02*i+.03,.17,.01*i)],.003,['plastic:d6512f','plastic:3f7a4a'][i],5) for i in(0,1)];p.box(.03,.012,.01,.075,.024,.05,'plastic:e6c6cc',r=.01,seg=3);p.lathe(.11,0,0,[(0,0),(.024,0),(.026,.01),(.026,.1),(.01,.12),(.01,.14),(0,.14)],'plastic:7fb09a',16)
# ---- what the three of them keep at home
@prop
def tv_old(p):
 p.box(0,.25,0,.7,.5,.3,'plastic:2b2c2d',r=.03,seg=4);p.box(0,.24,-.18,.5,.36,.16,'plastic:242526',r=.05,seg=3);p.box(-.05,.265,.147,.53,.4,.02,'plastic:17181a',r=.03,seg=3);p.pad(-.05,.265,.152,.48,.035,.36,'enamel:3a464a/.5',n=8,puff=.3,pinch=0,rx=pi/2);[p.cyl(.28,.38-i*.07,.153,.018,.014,'plastic:8a8d8e',n=14,rx=pi/2) for i in range(2)];[p.box(.28,.2-i*.018,.152,.08,.006,.004,'plastic:0e0f10',r=0) for i in range(6)]
@prop
def tv_flat(p):p.box(0,.36,0,.96,.56,.03,'plastic:141517',r=.008);p.box(0,.365,.0155,.925,.52,.002,'enamel:0c0f12/.6',r=0);p.box(0,.045,0,.06,.09,.03,IRON,r=.004);p.box(0,.008,.01,.4,.016,.2,IRON,r=.006)
@prop
def radio(p):p.box(0,.085,0,.26,.17,.1,'teak:8a3f33',r=.018,seg=3);p.box(-.05,.085,.051,.13,.12,.006,'cotton:d8c79a',r=.004);p.box(.07,.11,.052,.08,.04,.004,'enamel:f0e6c4',r=.002);p.cyl(.07,.05,.055,.016,.014,BRASS,n=14,rx=pi/2);p.tube([(.11,.165,-.03),(.2,.36,-.05)],.0022,CHROME,5)
@prop
def speaker(p):
 p.box(0,.27,0,.3,.54,.27,'leather:1f2224',r=.012)
 for y,r in((.2,.105),(.41,.048)):p.lathe(0,y,.135,[(0,.0),(r*.35,.004),(r*.4,-.006),(r*.86,.006),(r*.95,.012),(r*1.08,.004),(r*1.08,0)][::-1],'plastic:33383a',28,rx=pi/2)
@prop
def guitar(p): # stands on its lower bout, leaning back
 with p.at(0,.02,0,rx=-.22):
  o=[]
  for i in range(48):
   a=tau*i/48;y=-cos(a);w=.17+.03*cos(a*1)*1+(.028*cos(a*2) if True else 0);w=(.195 if y<0 else .145)*abs(sin(a))**.8*(1-.16*math.exp(-((y-.12)/.22)**2));o.append(((1 if sin(a)>=0 else -1)*w,y*.24+.24))
  with p.at(0,0,0,rx=-pi/2):p.slab(0,0,0,o,.095,'teak:7a4222',r=.004);p.slab(0,-.0485,0,[(x*.985,z*.985+.003) for x,z in o],.004,'pine:d9a45c',r=.001)
  p.cyl(0,.3,.051,.047,.003,'plain:15100c',n=28,rx=pi/2,r=0);p.tube([(sin(a)*.052,.3+cos(a)*.052,.0515) for a in[tau*i/28 for i in range(28)]],.003,DARK,5,closed=True);p.box(0,.13,.055,.15,.022,.01,DARK,r=.003);p.box(0,.64,.052,.05,.55,.018,'teak:3a2418',r=.005);p.box(0,.94,.045,.066,.15,.016,'teak:3a2418',r=.005,rx=-.1)
  for i in range(6):p.tube([(-.02+i*.008,.13,.061),(-.017+i*.0068,.9,.0635)],.0007,CHROME,3,cap=False)
  for i in range(6):p.cyl((-.043 if i%2 else .043),.9+(i//2)*.035,.04,.007,.016,CHROME,n=8,rz=pi/2)
@prop
def camera(p):p.box(0,.045,0,.135,.085,.05,'leather:1d1e20',r=.01,seg=3);p.box(0,.092,0,.05,.028,.045,'plastic:26282a',r=.008);p.lathe(0,.045,.025,[(0,.06),(.02,.062),(.03,.068),(.034,.064),(.034,.0),(0,0)],'plastic:17181a',26,rx=pi/2);p.lathe(0,.045,.084,[(0,.004),(.018,0),(.024,-.002)][::-1],'enamel:39506a/.3',20,rx=pi/2);p.cyl(.045,.093,0,.009,.012,CHROME,n=12)
@prop
def tripod(p):
 for i in range(3):a=i*tau/3;p.tube([(sin(a)*.03,1.02,cos(a)*.03),(sin(a)*.17,.5,cos(a)*.17)],.013,'plastic:26282a',8);p.tube([(sin(a)*.17,.5,cos(a)*.17),(sin(a)*.3,.01,cos(a)*.3)],.009,CHROME,7);p.ball(sin(a)*.3,.012,cos(a)*.3,.014,.012,.014,'plastic:17181a',8,5);p.tube([(0,.55,0),(sin(a)*.15,.56,cos(a)*.15)],.005,CHROME,5)
 p.cyl(0,.85,0,.014,.62,CHROME,n=12);p.box(0,1.06,0,.08,.08,.08,'plastic:26282a',r=.015,seg=3);p.tube([(0,1.08,-.03),(0,1.02,-.24)],.008,'plastic:26282a',7)
 with p.at(0,1.13,0):S['camera'](p)
@prop
def helmet(p):p.lathe(0,.03,0,[(.125,0),(.135,.03),(.138,.1),(.12,.18),(.07,.225),(0,.24)],'enamel:b8322a*/1.2',30,sz=1.14);p.sheet(lambda a,b:(sin((a-.5)*2.3)*.143,.07+b*.1,cos((a-.5)*2.3)*.163),14,3,'glass:2a3338',thick=.002);p.box(0,.045,.135,.14,.06,.05,'enamel:b8322a*/1.2',r=.02,seg=3)
@prop
def toolbox(p):p.box(0,.12,0,.46,.2,.2,'enamel:b03a2c/2',r=.012);p.box(0,.235,0,.47,.035,.21,'enamel:8f2f24/2',r=.012);p.tube([(-.11,.25,0),(-.11,.3,0),(.11,.3,0),(.11,.25,0)],.009,CHROME,8);[p.box(e*.13,.215,.106,.045,.05,.014,CHROME,r=.004) for e in(-1,1)]
@prop
def tyre(p): # car tyre on its side, rim showing
 with p.at(0,.095,0):
  p.lathe(0,0,0,[(.205,-.085),(.27,-.092),(.312,-.078),(.322,-.05),(.322,.05),(.312,.078),(.27,.092),(.205,.085),(.2,.06),(.2,-.06),(.205,-.085)],'plastic:1c1d1e/1.9',44)
  for i in range(44):a=i*tau/44;[p.box(sin(a)*.3215,y,cos(a)*.3215,.012,.036,.006,'plastic:151617/2',r=0,ry=a,rz=.35*(1 if y>0 else -1)) for y in(-.025,.025)]
@prop
def wheel_steel(p):
 S['tyre'](p);p.lathe(0,.095,0,[(.0,.02),(.05,.02),(.07,.045),(.11,.05),(.15,.02),(.185,.03),(.203,.07),(.2,-.06),(0,-.01)],'steel:8d9496',36);[p.cyl(sin(i*tau/5)*.055,.13,cos(i*tau/5)*.055,.01,.016,CHROME,n=6) for i in range(5)]
@prop
def bookcase(p):
 for e in(-1,1):p.box(e*.74,1.0,0,.03,2.0,.32,DARK,r=.004)
 for y in(.05,.44,.82,1.2,1.58,1.98):p.box(0,y,0,1.46,.028,.31,DARK,r=.004)
 p.box(0,1.0,-.15,1.46,1.95,.012,'teak:4a2f20',r=0)
@prop
def coat(p):
 p.box(0,.0,.012,.05,.05,.02,BRASS,r=.005);p.tube([(0,0,.02),(0,-.02,.06),(0,.015,.075)],.005,BRASS,6)
 p.sheet(lambda a,b:(((a-.5)*(.2+.30*min(1,b*3.2)))*(1+.04*sin(b*9)),.02-b*.82,.05+(.05+.02*sin(a*17+1))*(1-abs(a-.5)*1.1)*min(1,b*5)),24,12,'wool:3c4f63*',thick=.012)
 for e in(-1,1):p.tube([(e*.17,-.13,.06),(e*.24,-.35,.07),(e*.235,-.62,.075)],lambda t:.052-.012*t,'wool:3c4f63*',9)
@prop
def umbrella(p):p.lathe(0,0,0,[(0,0),(.004,.0),(.012,.06),(.032,.3),(.04,.56),(.022,.62),(0,.63)],'twill:23262a*',16,wave=lambda a:.16*cos(a*8));p.cyl(0,.68,0,.006,.12,CHROME,n=8);p.tube([(0,.74,0),(0,.82,0),(.025,.855,0),(.055,.84,0),(.06,.8,0)],.01,DARK,8)
@prop
def espresso(p):
 p.box(0,.2,0,.74,.3,.46,'steel:c6cacb',r=.02,seg=4);p.box(0,.375,-.01,.77,.05,.48,'enamel:8e2f2a',r=.016,seg=3);p.box(0,.03,.03,.72,.05,.5,'steel:a5abad',r=.01);p.box(0,.058,.14,.6,.006,.2,'plastic:1d1e1f',r=.001)
 for i in range(12):p.box(-.27+i*.049,.063,.14,.006,.006,.19,CHROME,r=0)
 for e in(-1,1):p.cyl(e*.19,.2,.24,.036,.05,CHROME,n=20);p.cyl(e*.19,.165,.24,.04,.024,CHROME,n=20);p.tube([(e*.19,.165,.27),(e*.19,.15,.38)],.013,'teak:2a1a12',9);p.tube([(e*.19,.155,.24),(e*.19,.13,.24)],.008,CHROME,7)
 for e in(-1,1):p.tube([(e*.33,.25,.22),(e*.36,.2,.27),(e*.35,.09,.29)],.006,CHROME,7);p.cyl(e*.33,.29,.24,.02,.03,'plastic:1d1e1f',n=14,rx=pi/2)
 p.cyl(0,.27,.235,.036,.012,'enamel:f3efe0',n=24,rx=pi/2);p.box(.008,.276,.2425,.004,.026,.001,'plain:c0392b',r=0,rz=-.6);p.box(0,.32,.233,.24,.02,.004,BRASS,r=.002)
 for i in range(6):p.lathe(-.28+i*.11,.4,-.02+.08*(i%2),[(0,.07),(.03,.07),(.037,.005),(.034,0),(.026,.066),(0,.066)],'enamel:f4efe4',18)
@prop
def grinder(p):p.box(0,.12,0,.17,.24,.24,'enamel:2a2c2e',r=.02,seg=3);p.lathe(0,.24,0,[(.04,0),(.09,.12),(.092,.2),(0,.2)],'glass:cfd6d6',22);p.lathe(0,.24,0,[(0,0),(.036,0),(.08,.11),(0,.115)],'fried:4a2a18',18);p.cyl(0,.448,0,.095,.018,'plastic:1d1e1f',n=22);p.box(0,.09,.13,.05,.03,.05,CHROME,r=.005)
@prop
def case_glass(p): # cake case for a counter: 1.1 m wide, glass front leaning back
 p.box(0,.02,0,1.1,.04,.46,'steel:b9bec0',r=.006);p.box(0,.225,-.02,1.06,.008,.34,'glass:cfe0e0',r=0)
 for e in(-1,1):p.box(e*.54,.21,-.02,.008,.36,.4,'glass:dbe6e6',r=0);p.box(e*.545,.21,-.215,.012,.38,.012,CHROME,r=.002);p.tube([(e*.545,.04,.215),(e*.545,.24,.2),(e*.545,.36,.14),(e*.545,.4,.04)],.006,CHROME,6)
 p.box(0,.402,-.09,1.1,.012,.26,'glass:dbe6e6',r=0);p.sheet(lambda a,b:((a-.5)*1.08,.04+.355*sin(b*pi/2*1),.215-.18*(1-cos(b*pi/2))),1,8,'glass:dbe6e6');p.box(0,.39,.03,1.04,.012,.02,'glow:fff0d0',r=.003)
BY=dict(S)
