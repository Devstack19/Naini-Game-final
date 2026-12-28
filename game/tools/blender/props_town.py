# What stands outdoors: windows, balconies, doors, pipes and tanks for the houses, the lake railing, lamps, benches and the rowing boat.
# Wall pieces have their back at z=0. Windows are measured from the bottom middle of the opening, which stays open: the wall behind draws the room.
from shape import *
S={}
def prop(f):S[f.__name__]=f;return f
CEM='stucco:c9c3b6/1.2';CEMD='stucco:a9a396/1.25';IRON='enamel:20262a*/2';WOOD='pine:7a5236*/1.1';ALU='steel:b9bec0/1.3';GREEN='enamel:1f4a40/1.8';TIN='enamel:8f979b*/2.4'
def bar(p,x,y,z,w,h,d,m,**k):return p.box(x,y,z,w,h,d,m,r=0,seg=1,**k)
def soft(p,x,y,z,w,h,d,m,r=.006,**k):return p.box(x,y,z,w,h,d,m,r=r,seg=1,**k)
def window(style,W,H):
 def f(p):
  if style=='a': # cement band, sloping sunshade, upright iron bars
   for e in(-1,1):soft(p,e*(W/2+.05),H/2,.018,.10,H+.0,.05,CEM)
   soft(p,0,H+.05,.018,W+.2,.10,.05,CEM);soft(p,0,-.035,.05,W+.28,.07,.16,CEMD)
   p.slab(0,H+.20,.0,[(-W/2-.24,0),(W/2+.24,0),(W/2+.24,.52),(-W/2-.24,.52)],.07,CEMD,r=.008,rx=.10);bar(p,0,H+.105,.49,W+.46,.03,.03,CEMD)
   n=int(W/.115)
   for i in range(n):bar(p,(i+.5)/n*W-W/2,H/2,-.03,.013,H,.013,IRON)
   for y in(.16,.5,.84):bar(p,0,H*y,-.024,W,.024,.006,IRON)
  if style=='b': # painted timber, moulded hood, louvred shutters folded back against the wall
   for e in(-1,1):soft(p,e*(W/2+.055),H/2,.02,.11,H,.06,WOOD);bar(p,e*(W/2+.055),H/2,.053,.05,H-.02,.012,WOOD)
   soft(p,0,H+.06,.02,W+.24,.12,.07,WOOD);soft(p,0,H+.145,.06,W+.40,.05,.17,WOOD);soft(p,0,H+.185,.08,W+.48,.03,.21,TIN)
   soft(p,0,-.03,.06,W+.30,.06,.18,WOOD);[soft(p,e*(W/2-.02),-.12,.045,.06,.13,.10,WOOD) for e in(-1,1)]
   k=W/2 if W<1.4 else W*.27
   for e in(-1,1):
    with p.at(e*(W/2+.115),0,.055,ry=-e*.10):
     c=e*k/2
     for q in(-1,1):soft(p,c+q*(k/2-.03),H/2,.012,.06,H-.03,.032,WOOD,r=.004)
     for y in(.04,H*.42,H-.05):soft(p,c,y,.012,k-.1,.08,.030,WOOD,r=.004)
     n=int((H-.2)/.085)
     for i in range(n):
      y=.12+(i+.5)*(H-.2)/n
      if abs(y-H*.42)>.07:bar(p,c,y,.012,k-.115,.052,.008,WOOD,rx=.65)
     bar(p,e*.004,H*.8,.02,.02,.10,.02,'steel:3a3d3f');bar(p,e*.004,H*.2,.02,.02,.10,.02,'steel:3a3d3f')
  if style=='c': # a cage for flowerpots under a little tin hood
   for e in(-1,1):soft(p,e*(W/2+.02),H/2,.01,.05,H+.08,.05,ALU)
   for y in(-.02,H+.02):soft(p,0,y,.01,W+.09,.05,.05,ALU)
   D=.36;w=W+.10;h=min(H,1.5);y0=0
   for y in(y0,y0+h*.5,y0+h):
    bar(p,0,y,D,w,.018,.018,IRON);[bar(p,e*w/2,y,D/2,.018,.018,D,IRON) for e in(-1,1)]
   n=int(w/.13)
   for i in range(n+1):bar(p,(i/n-.5)*w,y0+h/2,D,.010,h,.010,IRON)
   for e in(-1,1):[bar(p,e*w/2,y0+h/2,z,.010,h,.010,IRON) for z in(.09,.18,.27)]
   [bar(p,0,y0+.005,z,w,.008,.03,IRON) for z in(.06,.14,.22,.30)]
   p.slab(0,H+.17,0,[(-w/2-.10,0),(w/2+.10,0),(w/2+.10,.56),(-w/2-.10,.56)],.012,TIN,r=0,rx=.24)
   for i,x in enumerate((-.32,.05,.36)):
    if abs(x)<w/2-.12:
     p.lathe(x*W/1.28,.012,.2,[(0,0),(.055,0),(.075,.12),(.082,.12),(.082,.135),(.066,.135),(.06,.11),(0,.11)],'clay:a65f3d/1.1',10)
     for j in range(6):a=j*2.4+i;p.sheet(lambda u,v,a=a,j=j,x=x:(x*W/1.28+sin(a)*(.02+.10*u)+(v-.5)*.05*sin(u*pi)*cos(a),.12+.17*u*(1+.2*(j%2))-.06*u*u,.2+cos(a)*(.02+.10*u)-(v-.5)*.05*sin(u*pi)*sin(a)),3,1,'leather:'+('3f6b35','56803f','2f5a34')[j%3]+'/1.6',both=True)
 return f
for st in 'abc':
 for wn,W in(('n',1.28),('w',1.68)):
  for hn,H in(('s',1.5),('t',2.2)):S[f'win_{st}{wn}{hn}']=window(st,W,H)
@prop
def balcony_iron(p): # 2.7 m, cement slab on two brackets; y=0 is the floor, the wall at z=0
 soft(p,0,-.07,.47,2.7,.13,.96,CEM,r=.012);bar(p,0,-.145,.90,2.62,.02,.03,CEMD)
 for e in(-1,1):p.slab(e*1.05,-.13,0,[(0,0),(.62,0),(.58,.05),(.10,.34),(0,.36)],.13,CEMD,r=.008,rz=pi/2,ry=0) if False else p.box(e*1.05,-.24,.24,.13,.22,.48,CEMD,r=.01,seg=1,taper=.7)
 for y,w,h in((.98,.05,.028),(.86,.02,.02),(.08,.02,.02)):
  bar(p,0,y,.90,2.62,h,w,IRON);[bar(p,e*1.30,y,.45,w,h,.90,IRON) for e in(-1,1)]
 for i in range(21):bar(p,(i/20-.5)*2.60,.49,.90,.013,.94,.013,IRON)
 for e in(-1,1):[bar(p,e*1.30,.49,.13*k+.02,.013,.94,.013,IRON) for k in range(7)]
 for i in range(5):
  x=(i-2)*.52;p.tube([(x+sin(a)*.075,.92+cos(a)*.0+.0-.0,.90) if False else (x+sin(a)*.055,.47+cos(a)*.055,.90) for a in[tau*k/10 for k in range(10)]],.006,IRON,4,closed=True)
@prop
def balcony_wood(p): # carved boards between turned posts, tin roof above
 soft(p,0,-.05,.47,2.7,.09,.96,'pine:6a472f/1.2',r=.008);[p.box(x,-.17,.30,.09,.15,.62,WOOD,r=.01,seg=1,taper=.75) for x in(-1.2,0,1.2)]
 for x in(-1.3,1.3):p.lathe(x,0,.90,[(0,0),(.042,0),(.042,.18),(.028,.22),(.036,.55),(.028,.80),(.042,.86),(.042,1.08),(.028,1.13),(.034,1.7),(.026,2.18),(.05,2.24),(.05,2.32),(0,2.32)],WOOD,8)
 soft(p,0,1.0,.90,2.6,.05,.075,WOOD);soft(p,0,.10,.90,2.6,.05,.05,WOOD);[soft(p,e*1.3,1.0,.45,.06,.05,.86,WOOD) for e in(-1,1)]
 A=[(-.075,.0),(.075,.0),(.075,.18),(.045,.24),(.075,.30),(.075,.52),(.045,.58),(.075,.64),(.075,.84),(-.075,.84),(-.075,.64),(-.045,.58),(-.075,.52),(-.075,.30),(-.045,.24),(-.075,.18)]
 for i in range(14):p.slab((i-6.5)*.18,.125,.90,[(a,-b) for a,b in A],.02,WOOD,r=0,rx=pi/2)
 for e in(-1,1):[p.slab(e*1.30,.125,.09+k*.18,[(a,-b) for a,b in A],.02,WOOD,r=0,rx=pi/2,ry=0) if False else bar(p,e*1.30,.54,.10+k*.18,.02,.84,.13,WOOD) for k in range(5)]
 p.sheet(lambda a,b:((a-.5)*2.95,2.62-b*.30+.012*cos(a*tau*22),b*1.12),88,1,TIN,thick=.004);soft(p,0,2.34,.90,2.72,.07,.06,WOOD)
 for i in range(15):p.slab((i-7)*.19,2.28,1.10,[(-.09,0),(.09,0),(.09,.06),(0,.14),(-.09,.06)],.012,WOOD,r=0,rx=pi/2)
@prop
def door_wood(p): # 1.15 x 2.3 m with a fanlight; the threshold at y=0
 for e in(-1,1):soft(p,e*.625,1.18,.03,.10,2.36,.12,WOOD)
 soft(p,0,2.41,.03,1.35,.10,.12,WOOD);soft(p,0,2.49,.06,1.50,.05,.20,WOOD);soft(p,0,2.03,.03,1.15,.06,.09,WOOD);bar(p,0,2.21,.0,1.15,.30,.01,'steel:1a2226/.3')
 for x in(-.29,0,.29):bar(p,x,2.21,.02,.025,.30,.03,WOOD)
 for e in(-1,1):
  soft(p,e*.288,1.0,.012,.565,2.0,.045,WOOD,r=.004)
  for y,h in((.36,.50),(1.0,.56),(1.62,.50)):
   soft(p,e*.288,y,.036,.40,h,.014,WOOD,r=.006);soft(p,e*.288,y,.046,.30,h-.11,.014,WOOD,r=.006)
 p.cyl(.05,1.02,.065,.022,.03,'steel:b08a45/.8',n=12,rx=pi/2);p.tube([(-.07,1.12,.05),(-.07,1.12,.08),(-.05,1.05,.09),(-.07,.98,.08),(-.07,.98,.05)],.007,'steel:b08a45/.8',6)
 soft(p,0,-.07,.19,1.6,.15,.40,CEMD,r=.012);soft(p,0,-.24,.36,1.9,.20,.74,CEMD,r=.012)
@prop
def door_steel(p):
 for e in(-1,1):soft(p,e*.55,1.05,.03,.07,2.12,.09,IRON)
 soft(p,0,2.13,.03,1.17,.07,.09,IRON);bar(p,0,1.04,.01,1.04,2.06,.03,IRON);[soft(p,0,y,.035,.92,h,.012,IRON,r=.004) for y,h in((.45,.72),(1.05,.34))]
 for i in range(8):bar(p,-.40+i*.114,1.62,.035,.012,.66,.012,'steel:b9bec0/1.2')
 bar(p,.42,1.05,.05,.03,.16,.03,'steel:b9bec0');soft(p,0,-.07,.19,1.5,.15,.40,CEMD,r=.012);soft(p,0,-.24,.36,1.8,.20,.74,CEMD,r=.012);soft(p,0,2.42,.32,1.7,.07,.66,CEMD,r=.008)
@prop
def ac_unit(p):
 soft(p,0,.29,.22,.80,.55,.29,'enamel:dad8cf/2.2',r=.015);p.cyl(-.12,.29,.368,.225,.008,'plastic:22262a/1.4',n=24,rx=pi/2);[p.tube([(-.12+sin(a)*r,.29+cos(a)*r,.378) for a in[tau*k/20 for k in range(20)]],.004,'enamel:c9c6bc',4,closed=True) for r in(.07,.13,.19,.225)]
 [bar(p,-.12,.29,.378,.45,.008,.006,'enamel:c9c6bc',rz=a) for a in(0,pi/3,2*pi/3)];[bar(p,.29,.12+k*.045,.368,.14,.012,.006,'enamel:b9b6ac') for k in range(8)]
 for e in(-1,1):bar(p,e*.28,-.005,.19,.03,.03,.40,'enamel:4a4e50/2');bar(p,e*.28,-.14,.02,.03,.30,.03,'enamel:4a4e50/2');bar(p,e*.28,-.13,.16,.02,.36,.02,'enamel:4a4e50/2',rx=.85)
 p.tube([(.40,.16,.2),(.47,.14,.16),(.48,.05,.04),(.48,-.9,.03)],.018,'plastic:d8d5ca/1.4',6)
@prop
def pipe_rain(p): # one storey, 3.14 m, from y=0 up
 p.cyl(0,1.57,.09,.050,3.14,'enamel:8a8f86*/2.2',r=.001,n=10);p.cyl(0,3.06,.09,.062,.12,'enamel:8a8f86*/2.2',r=.006,n=10);[(bar(p,0,y,.09,.13,.035,.012,'steel:5a5e60'),bar(p,0,y,.03,.05,.035,.10,'steel:5a5e60')) for y in(.8,2.3)]
@prop
def dish_tv(p):
 p.tube([(0,0,0),(0,0,.16),(0,.30,.20)],.018,'steel:8f9698',8);p.lathe(0,.40,.24,[(0,0),(.12,.012),(.22,.045),(.30,.085),(.302,.092),(.22,.055),(.12,.022),(0,.010)],'enamel:c9c8c2/2.4',20,rx=pi/2-.55);p.tube([(0,.22,.32),(0,.30,.55),(0,.44,.60)],.010,'steel:8f9698',6);soft(p,0,.47,.585,.05,.05,.10,'plastic:e0ddd2',r=.01,rx=.5)
@prop
def tank_black(p): # 1000 litres on a brick stand
 for x in(-.36,.36):soft(p,x,.20,0,.24,.40,.9,'clay:8f4f38/1.3',r=.006)
 soft(p,0,.43,0,1.14,.06,1.14,CEMD);w=[(0,0),(.52,0),(.55,.05)]
 for i in range(5):y=.10+i*.19;w+=[(.55,y),(.575,y+.045),(.575,y+.10),(.55,y+.145)]
 w+=[(.55,1.06),(.50,1.17),(.30,1.27),(.24,1.28),(.24,1.33),(.22,1.345),(0,1.35)];p.lathe(0,.46,0,w,'plastic:17191b/1.7',26);p.tube([(.55,.56,.1),(.68,.56,.1),(.70,.50,.1),(.70,0,.1)],.020,'plastic:cfd2cf/1.4',7);p.tube([(-.2,1.75,0),(-.2,1.92,0),(-.62,1.92,0),(-.66,1.84,0),(-.66,0,0)],.016,'steel:9aa3a5/1.2',7)
@prop
def laundry(p): # a line with the week's washing, 2.4 m, hung from y=0
 p.tube([(-1.2,0,0),(-.6,-.035,0),(0,-.05,0),(.6,-.035,0),(1.2,0,0)],.004,'cotton:cfcabd',4)
 def cloth(x,w,h,c,m='cotton'):p.sheet(lambda a,b:(x+(a-.5)*w,-.045-b*h,.02*sin(a*9+x*7)*(.3+b)+.012*sin(a*17)*b),12,6,f'{m}:{c}/1.2',both=True)
 cloth(-.86,.52,.78,'b8452f');cloth(-.28,.46,.62,'e3dccb');cloth(.22,.34,.50,'3f6f8a');cloth(.72,.62,.92,'d8a544');[bar(p,x,-.03,0,.012,.06,.016,'pine:c9a26b') for x in(-1.08,-.66,-.46,-.10,.09,.35,.45,1.0)]
@prop
def pots_row(p): # six pots along a parapet
 for i in range(6):
  x=(i-2.5)*.34;k=1+.15*sin(i*2.3);p.lathe(x,0,0,[(0,0),(.075*k,0),(.105*k,.17*k),(.115*k,.17*k),(.115*k,.20*k),(.095*k,.20*k),(.085*k,.16*k),(0,.16*k)],('clay:a65f3d','clay:8f4f33','enamel:2f5f7a','clay:b06a45','plastic:e2ddd0','clay:a65f3d')[i]+'/1.2',12)
  for j in range(9):
   a=j*2.4+i;L=(.20+.05*(j%3))*k;p.sheet(lambda u,v,a=a,L=L,x=x,k=k:(x+sin(a)*L*.75*u+(v-.5)*.06*sin(u*pi)*cos(a),.15*k+L*u*1.3-.12*u*u,cos(a)*L*.75*u-(v-.5)*.06*sin(u*pi)*sin(a)),4,1,'leather:'+('3f6b35','56803f','2f5a34','6a8c48')[(i+j)%4]+'/1.6',both=True)
   if i%2 and j%3==0:p.ball(x+sin(a)*L*.7,.15*k+L*1.2,cos(a)*L*.7,.03,.025,.03,'cotton:'+('c9382f','e8c94a','d8628a')[i%3],n=8,rows=4)
@prop
def bench_park(p): # 1.8 m, cast iron ends and seven slats; one sits looking to +z
 for e in(-1,1):
  x=e*.74
  p.tube([(x,0,.24),(x,.10,.225),(x,.30,.235),(x,.43,.20)],.022,GREEN,7);p.tube([(x,0,-.26),(x,.18,-.20),(x,.42,-.17),(x,.62,-.215),(x,.90,-.29)],.022,GREEN,7);p.tube([(x,.425,.22),(x,.41,0),(x,.42,-.18)],.020,GREEN,7);p.tube([(x,.43,.215),(x,.56,.25),(x,.66,.20),(x,.655,.02),(x,.63,-.20)],.018,GREEN,7);p.tube([(x,.14,.225),(x,.22,.02),(x,.17,-.205)],.014,GREEN,6)
  for z in(.24,-.26):soft(p,x,.012,z,.09,.024,.10,GREEN)
 for i,z in enumerate((-.13,-.045,.04,.125,.21)):soft(p,0,.452-.010*(1-abs(i-2)/2),z,1.8,.030,.070,'teak:8a5a38/1.2',r=.006)
 for y,z in((.57,-.185),(.68,-.215),(.79,-.245)):soft(p,0,y,z,1.8,.080,.026,'teak:8a5a38/1.2',r=.006,rx=-.27)
@prop
def lamp_lake(p): # the old lamp post of the shore walk, 4.6 m; the light at 4.0
 p.lathe(0,0,0,[(0,0),(.20,0),(.20,.10),(.155,.14),(.15,.42),(.11,.50),(.085,.60),(.095,.64),(.06,.70),(.052,1.6),(.045,3.0),(.042,3.45),(.075,3.50),(.075,3.55),(.04,3.60),(.045,3.68),(.10,3.72),(0,3.72)],GREEN,16,wave=lambda a:.05*cos(a*8))
 p.tube([(-.30,3.32,0),(.30,3.32,0)],.012,GREEN,6);[p.ball(e*.31,3.32,0,.022,.022,.022,GREEN,n=8,rows=5) for e in(-1,1)]
 for k in range(6):
  a=tau*k/6;p.tube([(sin(a)*.115,3.72,cos(a)*.115),(sin(a)*.185,4.18,cos(a)*.185)],.010,GREEN,5)
 p.lathe(0,3.73,0,[(.11,0),(.18,.45)],'glass:e9e2cc/1.4',6);p.lathe(0,4.17,0,[(0,.0),(.215,0),(.225,.02),(.16,.12),(.07,.22),(.075,.25),(.03,.29),(.035,.34),(0,.40)],GREEN,12);p.ball(0,3.96,0,.075,.12,.075,'glow:ffe2ac',n=12,rows=8)
@prop
def rail_lake(p): # one bay of the shore railing, 3 m along x, both sides alike
 for y,h,w in((1.06,.045,.075),(.90,.03,.03),(.22,.03,.03)):soft(p,0,y,0,3.0,h,w,GREEN,r=.008)
 p.box(-1.5,.56,0,.09,1.12,.09,GREEN,r=.01,seg=1);p.lathe(-1.5,1.12,0,[(0,0),(.062,0),(.062,.03),(.03,.05),(.055,.09),(.045,.13),(0,.15)],GREEN,10);soft(p,-1.5,.03,0,.17,.06,.17,GREEN,r=.008)
 for i in range(17):
  x=-1.5+(i+1)*3/18;bar(p,x,.56,0,.018,.68,.018,GREEN)
 for i in range(6):
  x=-1.25+i*.5;p.tube([(x+sin(a)*.052,.98+cos(a)*.052,0) for a in[tau*k/10 for k in range(10)]],.007,GREEN,4,closed=True)
@prop
def bin_street(p):
 for e in(-1,1):p.cyl(e*.27,.45,0,.022,.9,GREEN,n=8)
 p.lathe(0,.18,0,[(0,0),(.17,0),(.21,.52),(.225,.53),(.225,.56),(.20,.56),(.165,.03),(0,.03)],'enamel:2c6a4a/2.2',18);p.tube([(-.27,.62,0),(.27,.62,0)],.012,GREEN,6);p.label(0,.46,.202,.22,.16,6,rx=-.07)
# ---- the rowing boat. The bow looks to -z, as the game steers it; the waterline is y=0.
LEN=2.12
def wide(t):return .76*max(0,1-abs(t)**(2.3 if t<0 else 3.4))**.62+.03
def rise(t):return .40+.17*t*t
def keel(t):return -.17+.12*t*t
def side(t,s): # s from the keel (0) to the rim (1)
 W=wide(t);a=s*pi/2;x=W*(sin(a)**.62);y=keel(t)+(rise(t)-keel(t))*(1-cos(a)**.92 if s<1 else 1);return x,y
def sweep(p,path,w,h,m): # a rectangular bar bent along a line
 P=[Vector(q) for q in path];V=[];F=[];N=len(P)
 for i,q in enumerate(P):
  t=(P[min(i+1,N-1)]-P[max(i-1,0)]).normalized();n=t.cross(Vector((0,1,0))).normalized();u=n.cross(t)
  for a,b in((-1,-1),(1,-1),(1,1),(-1,1)):V.append(tuple(q+n*a*w/2+u*b*h/2))
 for i in range(N-1):
  for k in range(4):F.append([i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k])
 F+=[[3,2,1,0],[N*4-4,N*4-3,N*4-2,N*4-1]];bm=bmesh.new();q=[bm.verts.new(v) for v in V];[bm.faces.new([q[i] for i in f]) for f in F];bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.verts.index_update();F=[[v.index for v in f.verts] for f in bm.faces];bm.free();p.add(V,F,m,smooth=False)
def hull(p,n=22,strakes=7,ribs=True):
 PAINT='pine:a12d23*/.62';IN='pine:a87c50/1.1';OAK='pine:c49a62/.8'
 for e in(-1,1):
  for k in range(strakes): # lapped boards: each stands a little proud over the one below
   s0,s1=k/strakes,(k+1)/strakes+.012
   def f(a,b,e=e,k=k):
    t=a*2-1;s=min(1,s0+(s1-s0)*b);x,y=side(t,s);x+=.012*(1-b) if k else 0;return (e*x,y,t*LEN)
   p.sheet(f if e>0 else (lambda a,b,f=f:f(1-a,b)),n,1,'pine:efe6d2/.62' if k==strakes-1 else PAINT,thick=0)
  # the boards as seen from inside
  q=.016 if ribs else .05;g=lambda a,b,e=e:(e*max(0,side(a*2-1,b)[0]*(1 if ribs else .95)-q),side(a*2-1,b)[1]+(.004 if ribs else .05),(a*2-1)*LEN*(.992 if ribs else .97));p.sheet(g if e<0 else (lambda a,b,g=g:g(1-a,b)),n,strakes*2,IN)
  sweep(p,[(e*(wide(t)+.006),rise(t)+.012,t*LEN) for t in[-1+2*i/n for i in range(n+1)]],.062,.036,OAK);sweep(p,[(e*(wide(t)+.022),rise(t)-.045,t*LEN*1.002) for t in[-1+2*i/n for i in range(n+1)]],.024,.030,OAK)
 if not ribs:return
 for i in range(11):
  t=-.82+i*.164
  for e in(-1,1):sweep(p,[(e*max(.002,side(t,s)[0]-.026),side(t,s)[1]+.012,t*LEN) for s in(.02,.2,.4,.6,.8,.97)],.022,.018,OAK)
 for e in(-1,1):p.tube([(0,keel(e)+.0,e*(LEN-.02)),(0,rise(e)*.6,e*(LEN+.012)),(0,rise(e)+.09,e*(LEN+.015))],.030,OAK,7)
 sweep(p,[(0,keel(t)-.022,t*LEN) for t in[-1+2*i/14 for i in range(15)]],.045,.05,OAK)
@prop
def boat_row(p):
 hull(p);OAK='pine:c49a62/.8';DK='pine:8a6a48/1.2'
 for x in(-.36,-.18,0,.18,.36):soft(p,x,-.035,.1,.155,.020,2.75-abs(x)*1.6,DK,r=.004)
 [soft(p,0,-.052,z,.86,.02,.06,DK,r=.003) for z in(-.8,0,.9)]
 for z,w in((-.15,1.42),(-1.2,1.10)):
  soft(p,0,.30,z,w,.034,.26,OAK,r=.008);[p.tube([(e*(w/2-.02),.285,z),(e*(w/2-.10),.20,z),(e*(w/2-.05),.10,z)],.016,OAK,6) for e in(-1,1)];p.cyl(0,.13,z,.022,.32,OAK,n=8)
 soft(p,0,.275,1.22,1.30,.034,.62,OAK,r=.008);p.pad(0,.335,1.20,1.14,.13,.54,'leather:2f5f7a',n=10,puff=.35,pinch=.04,pipe=(.005,'leather:e8dcc0'))
 soft(p,0,.56,1.56,1.12,.46,.030,OAK,r=.008,rx=.10);p.pad(0,.58,1.515,1.02,.10,.36,'leather:2f5f7a',n=10,puff=.35,pinch=.05,rx=pi/2+.10,pipe=(.005,'leather:e8dcc0'));soft(p,0,.80,1.585,1.16,.045,.05,OAK,r=.01)
 p.slab(0,.475,-1.76,[(-wide(-.66)*.93,.36),(wide(-.66)*.93,.36),(wide(-.80)*.92,.06),(wide(-.93)*.9,-.21),(-wide(-.93)*.9,-.21),(-wide(-.80)*.92,.06)],.022,OAK,r=.004)
 for e in(-1,1): # brass rowlocks where the oars turn
  soft(p,e*.775,.425,.12,.05,.03,.22,OAK,r=.006);p.cyl(e*.80,.445,.12,.012,.05,'steel:b08a45/.8',n=8);p.tube([(e*.80,.53,.07),(e*.80,.485,.075),(e*.80,.462,.12),(e*.80,.485,.165),(e*.80,.53,.17)],.009,'steel:b08a45/.8',7)
 soft(p,0,.03,.62,.80,.05,.06,OAK,r=.008);p.tube([(sin(a)*(.10+.012*(a/tau)),.500+.018*(a/tau%1.0),-1.66+cos(a)*(.10+.012*(a/tau))) for a in[tau*i/14 for i in range(43)]],.011,'cane:cdb58a/1.2',6);p.tube([(0,.50,-1.55),(.04,.51,-1.85),(.0,.60,-2.12),(0,.56,-2.15)],.011,'cane:cdb58a/1.2',6)
 p.tube([(sin(a)*.035,.50+cos(a)*.035,-2.16) for a in[tau*i/12 for i in range(12)]],.006,'steel:9aa3a5',5,closed=True)
 for i,(x,z) in enumerate(((-.30,1.24),(.26,1.28))):p.pad(x,.10,z,.46,.12,.36,'twill:e0702a',n=8,puff=.4,ry=.2*(i*2-1));soft(p,x,.163,z,.05,.010,.34,'plastic:26282a',r=0,ry=.2*(i*2-1))
 p.lathe(.42,-.02,-.62,[(0,0),(.085,0),(.105,.20),(.112,.20),(.112,.212),(.098,.212),(.08,.01),(0,.01)],'enamel:7f8a8c/2',14);p.tube([(.42-.105,.19,-.62),(.42-.08,.29,-.62),(.42+.08,.29,-.62),(.42+.105,.19,-.62)],.004,'steel:5a5e60',5)
@prop
def boat_row_far(p):
 hull(p,8,2,False);[soft(p,0,.30,z,w,.04,.27,'pine:c49a62/.8',r=0) for z,w in((-.15,1.4),(-1.2,1.05),(1.2,1.25))];soft(p,0,.58,1.55,1.05,.44,.07,'leather:2f5f7a',r=0)
@prop
def oar(p): # the hand to -x, the blade to +x, turning at the origin
 p.tube([(-.86,0,0),(-.70,0,0),(-.68,0,0),(-.2,0,0),(1.2,0,0),(1.56,0,0)],lambda t:.017 if t<.25 else .026 if t<.7 else .019,'pine:d9bb88/.7',9);p.cyl(0,0,0,.032,.24,'leather:5a3520',n=12,rz=pi/2);p.cyl(-.10,0,0,.042,.02,'leather:3a2418',n=12,rz=pi/2)
 A=[(1.40,-.018),(1.52,-.045),(1.66,-.075),(1.98,-.085),(2.02,-.06),(2.02,.06),(1.98,.085),(1.66,.075),(1.52,.045),(1.40,.018)];p.slab(0,0,0,A,.016,'pine:d9bb88/.7',r=.004,rx=pi/2);p.slab(0,0,0,[(1.80,-.0815),(1.98,-.087),(2.022,-.061),(2.022,.061),(1.98,.087),(1.80,.0815)],.019,'pine:a12d23*/.7',r=.003,rx=pi/2)
@prop
def pier_post(p): # 1.5 m above the deck side, 2.2 below
 p.lathe(0,-2.2,0,[(0,0),(.095,0),(.09,1.6),(.10,2.1),(.092,2.2),(.085,3.02),(.05,3.08),(0,3.09)],'pine:5a4433/1.3',10);p.tube([(sin(a)*.105,.52+.035*(a/tau),cos(a)*.105) for a in[tau*i/10 for i in range(31)]],.016,'cane:cdb58a/1.2',6)

# ---- light versions, shown from a distance
def window_far(style,W,H):
 def f(p):
  if style=='a':
   for e in(-1,1):bar(p,e*(W/2+.05),H/2,.018,.10,H,.05,CEM)
   bar(p,0,H+.05,.018,W+.2,.10,.05,CEM);bar(p,0,-.035,.05,W+.28,.07,.16,CEMD);bar(p,0,H+.19,.26,W+.48,.07,.52,CEMD,rx=.10);[bar(p,x*W,H/2,-.03,.016,H,.013,IRON) for x in(-.3,-.1,.1,.3)]
  if style=='b':
   k=W/2 if W<1.4 else W*.27
   for e in(-1,1):bar(p,e*(W/2+.055),H/2,.02,.11,H,.06,WOOD);bar(p,e*(W/2+.115+k/2),H/2,.075,k,H-.03,.03,WOOD)
   bar(p,0,H+.09,.05,W+.40,.17,.16,WOOD);bar(p,0,-.03,.06,W+.30,.06,.18,WOOD)
  if style=='c':
   D=.36;w=W+.10;h=min(H,1.5);[bar(p,0,y,D,w,.02,.018,IRON) for y in(0,h*.5,h)];[bar(p,x*w,h/2,D,.014,h,.012,IRON) for x in(-.5,-.17,.17,.5)];bar(p,0,.005,D/2,w,.012,D,IRON);bar(p,0,H+.10,.28,w+.20,.012,.58,TIN,rx=.24)
 return f
for st in 'abc':
 for wn,W in(('n',1.28),('w',1.68)):
  for hn,H in(('s',1.5),('t',2.2)):S[f'win_{st}{wn}{hn}_far']=window_far(st,W,H)
@prop
def balcony_iron_far(p):
 bar(p,0,-.07,.47,2.7,.13,.96,CEM)
 for y in(.98,.08):bar(p,0,y,.90,2.62,.035,.04,IRON);[bar(p,e*1.30,y,.45,.035,.035,.90,IRON) for e in(-1,1)]
 [bar(p,(i/6-.5)*2.60,.49,.90,.02,.94,.016,IRON) for i in range(7)]
@prop
def balcony_wood_far(p):
 bar(p,0,-.05,.47,2.7,.09,.96,'pine:6a472f/1.2');bar(p,0,1.0,.90,2.6,.05,.075,WOOD);[bar(p,(i-4)*.31,.54,.90,.17,.86,.02,WOOD) for i in range(9)];[bar(p,e*1.3,.6,.45,.03,.80,.86,WOOD) for e in(-1,1)];[bar(p,e*1.3,1.16,.90,.07,2.3,.07,WOOD) for e in(-1,1)];bar(p,0,2.46,.56,2.95,.015,1.16,TIN,rx=.26)
@prop
def rail_lake_far(p):
 for y,h,w in((1.06,.05,.07),(.90,.03,.03),(.22,.03,.03)):bar(p,0,y,0,3.0,h,w,GREEN)
 bar(p,-1.5,.6,0,.09,1.2,.09,GREEN);[bar(p,x,.56,0,.03,.68,.02,GREEN) for x in(-.9,-.3,.3,.9)]
@prop
def lamp_lake_far(p):
 p.lathe(0,0,0,[(.17,0),(.14,.45),(.06,.6),(.045,3.7)],GREEN,6);p.lathe(0,3.73,0,[(.11,0),(.18,.45)],'glow:ffe2ac',6);p.lathe(0,4.17,0,[(.225,0),(.07,.22),(0,.40)],GREEN,6)
@prop
def bench_park_far(p):
 bar(p,0,.45,.04,1.8,.035,.42,'teak:8a5a38/1.2');bar(p,0,.69,-.215,1.8,.30,.03,'teak:8a5a38/1.2',rx=-.27);[(bar(p,e*.74,.22,.22,.045,.44,.045,GREEN),bar(p,e*.74,.44,-.22,.045,.88,.045,GREEN,rx=-.1)) for e in(-1,1)]
# ---- shop fronts of the bazaar, 2.6 m wide, standing against the wall under the awning
DARK='pine:3a2a1e/1.2'
def frame(p,back='pine:5a4634/1.2'):
 bar(p,0,1.2,.01,2.5,2.4,.02,back)
 for e in(-1,1):soft(p,e*1.26,1.2,.05,.08,2.4,.10,DARK)
def goods(p,y,z,w,n,seed,h=(.12,.24)):
 r=random.Random(seed);x=-w/2;C=('c9382f','e8c94a','2f6fa8','3f8a4a','e9e2d2','d8743a','7a3f8a','f2f0e8','a8202a','2f8a8a')
 while x<w/2-.05:
  k=r.random();a=.07+.09*r.random();H=h[0]+(h[1]-h[0])*r.random();c=C[r.randrange(10)]
  if k<.35:p.cyl(x+a/2,y+H/2,z,a*.46,H,f'enamel:{c}/1.4',n=8,r=.004);bar(p,x+a/2,y+H+.008,z,a*.7,.016,a*.7,'steel:c9c6bc')
  else:
   m=r.randrange(1,3)
   for j in range(m):bar(p,x+a/2,y+H/2,z-.05+j*.07,a*.94,H,.06,f'paper:{c}/{.6 if k<.7 else 1.2}')
   p.label(x+a/2,y+H*.55,z-.018+(m-1)*.07,a*.8,H*.55,r.randrange(16))
  x+=a+.008
@prop
def front_shut(p):
 frame(p);n=30
 p.sheet(lambda b,a:((a-.5)*2.44,.10+b*2.05,.055+.012*sin(b*n*tau/1.0)),n*3,8,TIN,both=True,uv=lambda b,a:(a*4,b*4));soft(p,0,2.26,.13,2.52,.26,.24,TIN,r=.02);soft(p,0,.07,.065,2.44,.09,.05,TIN);[bar(p,x,.55,.085,.16,.03,.03,'steel:5a5e60') for x in(-.5,.5)];[(bar(p,e*1.16,.05,.10,.07,.05,.05,'steel:5a5e60'),p.cyl(e*1.16,.03,.135,.028,.022,'steel:b08a45',n=10,rx=pi/2)) for e in(-1,1)]
 for i,(x,y,c) in enumerate(((-.7,1.45,3),(-.35,1.40,7),(.62,1.5,10))):p.label(x,y,.072,.24,.32,c,rz=.06*(i-1))
@prop
def front_kirana(p):
 frame(p)
 for y in(.92,1.24,1.56,1.88):bar(p,0,y,.13,2.44,.022,.24,'pine:8a6a48/1.1');goods(p,y+.011,.14,2.4,0,int(y*100))
 soft(p,.25,.42,.32,1.9,.82,.36,'pine:7a5a3c/1.1',r=.01);soft(p,.25,.845,.34,1.98,.035,.44,'pine:9a7a54/.7',r=.008)
 for i in range(6):
  x=-.5+i*.27;p.lathe(x,.862,.38,[(0,0),(.075,0),(.085,.02),(.085,.17),(.06,.20)],('sugar:f0ece2','fried:c98a3a','sugar:d8562f','fried:a8602a','sugar:e8c94a','milk:f2ead8')[i],10);p.cyl(x,1.085,.38,.066,.045,'plastic:'+('c9382f','2f6fa8')[i%2],n=12)
 for i in range(9):
  x=-1.1+i*.27
  for k in range(5):bar(p,x,2.28-.115*k,.40+.008*sin(k*2+i),.085,.105,.012,'paper:'+('c9382f','e8c94a','3f8a4a','2f6fa8','d8743a')[(i*2+k//5)%5]+'/.5')
  p.cyl(x,2.35,.40,.004,.06,'steel:5a5e60',n=5)
 for i,c in enumerate(('c9b48a','d8c8a0')):
  p.lathe(-1.02+i*.0,0+i*.40,.28,[(0,0),(.17,0),(.21,.10),(.20,.30),(.17,.38),(.19,.42),(0,.40)],f'cane:{c}/1.4',14,wave=lambda a:.05*sin(a*5));p.ball(-1.02,.41+i*.40,.28,.165,.06,.165,('fried:c9a25a','sugar:efe8d8')[i],n=10,rows=4)
@prop
def front_fruit(p):
 frame(p,'pine:4a3a2c/1.2');r=random.Random(4)
 for t,(y,z) in enumerate(((.30,.62),(.62,.40),(.94,.18))):
  for i in range(4):
   x=-.93+i*.62;c=('c9382f','e88a2a','5f9a3a','e8c94a','8a2f3a','c9a25a','d8562f','3f6b35','e8b04a','7a3f6a','f0e2c0','b8402c')[(t*4+i*5)%12]
   with p.at(x,y,z,rx=.30):
    for a,b,w,d in((0,.20,.60,.02),(0,-.20,.60,.02),(-.29,0,.02,.40),(.29,0,.02,.40)):bar(p,a,.05,b,w,.12,d,'pine:b08a5a/1.2')
    bar(p,0,.0,0,.58,.02,.40,'pine:b08a5a/1.2')
    for u in range(5):
     for v in range(3):q=.052*(.92+.16*r.random());p.ball(-.22+u*.11+.02*r.random(),.085+.03*(v==1),-.12+v*.12,q,q*.95,q,f'sugar:{c}/.7',n=6,rows=4)
  bar(p,0,y-.17,z-.12,2.4,.30,.03,DARK)
 for i in range(5):
  x=-1.0+i*.5
  for k in range(6):a=k*1.05;p.tube([(x,1.98,.42),(x+.05*sin(a),1.90,.42+.05*cos(a)),(x+.075*sin(a),1.80,.42+.075*cos(a)),(x+.05*sin(a),1.73,.42+.05*cos(a))],lambda t:.017*(sin(t*pi)*.8+.25),'sugar:e2c23a/.8',5)
  p.cyl(x,2.18,.42,.004,.40,'cane:cdb58a',n=4)
 bar(p,0,2.38,.42,2.4,.03,.03,DARK);p.lathe(.95,1.38,.24,[(0,0),(.16,.03),(.17,.045),(0,.02)],'steel:b9bec0',14);p.box(.95,1.33,.24,.20,.09,.18,'enamel:2f6a8a',seg=1)
@prop
def front_cloth(p):
 frame(p);bar(p,0,2.18,.30,2.44,.025,.025,'steel:9aa3a5');C=('8a2f3a','2f5f6a','c98a3a','5a3f6a','3f6b4a','b8562f','e3dccb','2f3f5a','a8403a')
 for i in range(9):
  x=-1.08+i*.27;L=1.0+.25*sin(i*2.7);p.sheet(lambda a,b,x=x,L=L:(x+(a-.5)*.25,2.17-b*L,.30+.035*sin(a*pi*5+x*9)*(.4+b)+.02),14,5,f'wool:{C[i]}/1.1',both=True);p.sheet(lambda a,b,x=x,L=L:(x+(a-.5)*.252,2.17-L*(.80+b*.10),.303+.035*sin(a*pi*5+x*9)*(1.2+b*.1)+.022),14,1,f'wool:{C[(i+4)%9]}/1.1',both=True)
 soft(p,0,.34,.30,2.4,.66,.42,'pine:7a5a3c/1.1',r=.01)
 for i in range(8):
  for k in range(3+i%3):p.box(-1.02+i*.29,.70+k*.065,.32,.26,.06,.30,f'wool:{C[(i*3+k*2)%9]}',r=.022,seg=2)
@prop
def front_sweet(p):
 frame(p,'tile:e9e2d2');soft(p,0,.40,.34,2.44,.78,.46,'pine:8a4a2c/.8',r=.01);soft(p,0,.80,.34,2.5,.035,.52,'marble:efeae0/.6',r=.008);r=random.Random(9)
 for t,(y,z) in enumerate(((.82,.44),(1.02,.22))):
  if t:bar(p,0,.96,.20,2.44,.10,.24,'steel:c9cdce/.8')
  for i in range(6):
   x=-1.0+i*.40;p.box(x,y+.012,z,.36,.018,.20,'steel:c9cdce/.7',r=.004,seg=1);m=('fried:c9782a','milk:f0e6cf','sugar:e8a03a','milk:d8b48a','fried:8a4a24','sugar:e2c84a')[(i+t*2)%6]
   for k in range(3):
    for j in range(5-k):
     for q in range(2-(k>1)):
      if (i+t)%2:p.ball(x-.13+j*.062+k*.031,y+.045+k*.045,z-.045+q*.075,.032,.030,.032,m,n=7,rows=4)
      else:bar(p,x-.13+j*.062+k*.031,y+.036+k*.034,z-.045+q*.075,.054,.032,.062,m)
 for y in(1.50,1.86):bar(p,0,y,.12,2.44,.022,.20,'pine:8a6a48/1.1');goods(p,y+.011,.12,2.4,0,int(y*77),(.16,.26))
 p.tube([(-.9,2.35,.36),(-.9,2.10,.36)],.006,'plastic:26282a',5);p.lathe(-.9,2.02,.36,[(.02,.10),(.10,0),(.09,0),(.015,.09)],'enamel:c9382f',12);p.ball(-.9,2.0,.36,.028,.034,.028,'glow:ffe2ac',n=8,rows=5)
@prop
def awning(p): # striped cloth with a scalloped edge, 2.6 m, from the wall down to 1.5 m out; y=0 where it meets the wall
 n=10;w=2.6/n
 for i in range(n):
  m='twill:ffffff*/1.3' if i%2 else 'twill:e3dccb/1.3';x=(i-n/2)*w
  p.sheet(lambda a,b,x=x:(x+a*w,-.29*b-.02*sin(b*pi)+.0,b*1.5),2,3,m,both=True);p.sheet(lambda a,b,x=x:(x+a*w,-.29-b*(.10+.07*sin(a*pi)),1.5+.01*sin(b*3)),5,1,m,both=True)
 for e in(-1.25,1.25):p.tube([(e,-.02,.02),(e,-.31,1.49)],.012,IRON,5);p.tube([(e,-.85,.03),(e,-.29,1.36)],.010,IRON,5)
@prop
def pier_post_far(p):p.cyl(0,-.65,0,.09,3.1,'pine:5a4433/1.3',n=6,r=0)
# ---- traders' stalls. The customer stands at +z; the counter is 0.96 m high and runs from z=.15 to z=.95
WOODS='pine:8a6240/1.1';WOOL=('8e2f3c','2f5070','c08a3a','4d6b45','7b4a78','c9b79a')
@prop
def stall_base(p):
 for i in range(17):soft(p,-1.44+i*.18,.47,.93,.172,.90,.022,'pine:'+('7a5536','6f4c30','845d3c')[i%3]+'/1.2',r=.004)
 for e in(-1,1):[soft(p,e*1.50,.47,.20+k*.18,.022,.90,.172,'pine:7a5536/1.2',r=.004) for k in range(4)]
 for i in range(5):soft(p,0,.965,.19+i*.18,3.14,.034,.172,'pine:'+('a98a62','9f8058','b0916a')[i%3]+'/.9',r=.006)
 soft(p,0,.30,.50,2.9,.03,.70,WOODS)
 for x in(-1.5,1.5):
  for z,h in((1.0,2.27),(-1.0,2.46)):p.tube([(x,0,z),(x*1.005,h*.5,z),(x,h,z)],.030,'cane:a8895a/1.1',7);[p.tube([(x+sin(a)*.036,y+.02*(a/tau),z+cos(a)*.036) for a in[tau*k/8 for k in range(17)]],.006,'cane:cdb58a',4) for y in(1.0,h-.08)]
  p.tube([(x,2.46,-1.0),(x,2.27,1.0)],.024,'cane:a8895a/1.1',6)
 for z,y in((1.0,2.27),(0,2.365),(-1.0,2.46)):p.tube([(-1.62,y,z),(1.62,y,z)],.022,'cane:a8895a/1.1',6)
 p.sheet(lambda a,b:((a-.5)*3.5,2.50-b*.235-.045*sin(b*pi*2)**2*(1-abs(a-.5))-.02*sin(a*pi*3)**2,-1.22+b*2.58),18,10,'twill:ffffff*/1.4',both=True)
 n=14
 for i in range(n):p.sheet(lambda a,b,i=i:(-1.75+(i+a)*3.5/n,2.262-b*(.13+.09*sin(a*pi)),1.365+.012*sin(a*9+b*3)),5,2,'twill:ffffff*/1.4' if i%2 else 'twill:eee2c8/1.4',both=True)
 p.sheet(lambda a,b:((a-.5)*3.0,2.42-b*1.95,-1.03+.03*sin(a*14)*(.4+b)),22,5,'cotton:8f836d/1.3',both=True)
 p.tube([(0,2.38,.1),(0,2.24,.1)],.005,'plastic:26282a',5);p.cyl(0,2.22,.1,.018,.05,'plastic:26282a',n=8);p.ball(0,2.16,.1,.040,.050,.040,'glow:ffe2ac',n=10,rows=6)
 soft(p,1.12,.19,-.55,.36,.38,.36,'plastic:2f5f8a/1.2',r=.02);p.box(-1.15,.42,-.62,.36,.04,.36,WOODS);[p.tube([(-1.15+a*.14,.41,-.62+b*.14),(-1.15+a*.17,0,-.62+b*.17)],.014,WOODS,5) for a in(-1,1) for b in(-1,1)]
def fold(p,x,y,z,w,h,d,c):p.box(x,y+h/2,z,w,h,d,c,r=h*.42,seg=2);p.box(x,y+h/2,z+d/2-.012,w*.985,h*.30,.03,c,r=.006,seg=1)
@prop
def stall_wool(p):
 r=random.Random(3)
 for i in range(7):
  for j in range(2):
   for k in range(3+r.randrange(4)):fold(p,-1.26+i*.42+r.uniform(-.015,.015),.984+k*.055,.36+j*.38,.36+r.uniform(0,.03),.052,.31,f'wool:{WOOL[r.randrange(6)]}')
 for i in range(6): # knitted caps and pairs of socks on a line
  x=-1.25+i*.5;p.ball(x,1.92,-.84,.10,.10,.10,f'wool:{WOOL[i]}/1.2',n=12,rows=7);p.cyl(x,1.87,-.84,.104,.06,f'wool:{WOOL[(i+2)%6]}/1.2',n=12,r=.02);p.ball(x,2.04,-.84,.036,.036,.036,'wool:efe8d8',n=8,rows=5)
  for e in(-1,1):p.pad(x+e*.05,1.50,-.88,.085,.05,.30,f'wool:{WOOL[(i+4)%6]}',n=5,puff=.4,rx=pi/2)
 for y in(1.80,1.66):p.tube([(-1.45,y,-.9),(0,y-.02,-.9),(1.45,y,-.9)],.004,'cane:cdb58a',4)
@prop
def stall_shawls(p):
 r=random.Random(8)
 for i in range(6):
  for j in range(2):
   for k in range(2+r.randrange(4)):fold(p,-1.2+i*.48,.984+k*.042,.36+j*.38,.42,.040,.32,f'wool:{WOOL[(i+k*j+k)%6]}/.9')
 p.tube([(-1.45,2.24,-.86),(1.45,2.24,-.86)],.012,'cane:a8895a',6)
 for i in range(5):
  x=-1.16+i*.58;c=WOOL[i%6];d=WOOL[(i+3)%6]
  f=lambda a,b,x=x:(x+(a-.5)*.52,2.25-b*1.12,-.83+.028*sin(a*pi*6+x*5)*(.35+b))
  p.sheet(lambda a,b,f=f:f(a,b*.16),14,2,f'wool:{c}',both=True);p.sheet(lambda a,b,f=f:f(a,.16+b*.05),14,1,f'wool:{d}',both=True);p.sheet(lambda a,b,f=f:f(a,.21+b*.60),14,4,f'wool:{c}',both=True);p.sheet(lambda a,b,f=f:f(a,.81+b*.14),14,1,f'maze:{d}',both=True);p.sheet(lambda a,b,f=f:f(a,.95+b*.05),14,1,f'wool:{c}',both=True)
  for k in range(16):bar(p,x-.25+k*.0333,1.085,-.83+.028*sin(k/15*pi*6+x*5)*1.35,.006,.085,.006,f'wool:{c}')
@prop
def stall_shoes(p):
 C=('3a2a22','7a4a2c','22262b','b08a5c','e8e2d6','8a2f2a')
 def shoe(x,y,z,c,sole,ry):
  with p.at(x,y,z,ry=ry):
   p.pad(0,.012,0,.085,.030,.26,sole,n=5,puff=.12,pinch=.35);p.pad(0,.050,.035,.080,.075,.18,c,n=6,puff=.45,pinch=.2);p.pad(0,.066,-.075,.074,.11,.105,c,n=5,puff=.30);p.lathe(0,.112,-.075,[(.030,0),(.036,.012),(.028,.014),(.024,-.03)],'cotton:2a2a2a',10,sz=1.3);[bar(p,0,.088-.010*k,.012+k*.022,.045,.005,.007,'cotton:efe8d8') for k in range(3)]
 for j,(y,z) in enumerate(((.984,.70),(1.10,.44))):
  if j:soft(p,0,1.045,.40,2.8,.12,.30,WOODS)
  for i in range(8):
   for e in(-1,1):shoe(-1.23+i*.352+e*.052,y,z,f'leather:{C[(i+j*2)%6]}','plastic:'+('efe8d8','2a2a2a')[i%2],e*.06)
 for j in range(3):
  soft(p,0,1.28+j*.36,-.86,2.8,.025,.28,WOODS)
  for i in range(7):p.box(-1.2+i*.40,1.35+j*.36,-.86,.33,.115,.20,'paper:'+('c9382f','2f6fa8','e3dccb','d8743a','3f6b4a')[(i+j)%5],r=.004,seg=1);p.label(-1.2+i*.40,1.35+j*.36,-.757,.14,.08,(i*3+j)%16)
@prop
def stall_copper(p):
 C=('steel:b5673a/.7','steel:d08a4a/.6','steel:c9a04a/.6')
 for i in range(8):
  x=-1.26+i*.36;m=C[i%3]
  if i%4==0:p.lathe(x,.984,.60,[(0,0),(.09,0),(.15,.07),(.155,.14),(.09,.22),(.065,.25),(.09,.29),(.095,.30),(.055,.25)],m,18)
  elif i%4==1:
   p.lathe(x,.984,.60,[(0,0),(.07,0),(.10,.06),(.085,.15),(.05,.19),(.055,.22),(.02,.25),(.022,.27),(0,.285)],m,16);p.tube([(x+.09,1.04,.6),(x+.16,1.10,.6),(x+.17,1.18,.6),(x+.20,1.20,.6)],lambda t:.016-.008*t,m,7);p.tube([(x-.08,1.05,.6),(x-.15,1.09,.6),(x-.13,1.17,.6),(x-.06,1.17,.6)],.008,m,6)
  elif i%4==2:p.lathe(x,.984,.62,[(0,.0),(.11,.0),(.17,.05),(.175,.055),(.11,.008),(0,.006)],m,20)
  else:[p.lathe(x-.06+k*.075,.984,.55+(k%2)*.14,[(0,0),(.032,0),(.040,.095),(.036,.097),(.028,.006),(0,.006)],m,12) for k in range(3)]
 for i in range(5):x=-1.15+i*.57;p.lathe(x,1.72,-.93,[(0,0),(.15,.012),(.19,.035),(.20,.036),(.155,.004),(0,-.004)],C[(i+1)%3],24,rx=pi/2,wave=lambda a:.025*cos(a*12));p.lathe(x,1.72,-.918,[(0,.012),(.06,.004),(.065,0)],C[i%3],14,rx=pi/2)
 for i in range(6):x=-1.2+i*.48;p.tube([(x,2.40,.55),(x,2.12,.55)],.003,'steel:c9a04a',4);p.lathe(x,1.99,.55,[(.055,0),(.050,.012),(.036,.075),(.020,.11),(0,.115)],C[2],12);p.ball(x,1.985,.55,.012,.016,.012,C[1],n=6,rows=4)
@prop
def stall_spices(p):
 S_=('c93f1c','e0a92e','7a8a3a','8a4a22','d8b48a','5a3a22','b8562f')
 for j in range(2):
  for i in range(7):
   x=-1.23+i*.41;z=.40+j*.36;p.lathe(x,.984,z,[(0,0),(.12,0),(.165,.085),(.172,.085),(.172,.095),(.155,.095),(.115,.012),(0,.012)],'steel:c9cdce/.9',16);p.lathe(x,1.065,z,[(.152,0),(.10,.055),(.045,.10),(0,.118)],f'sugar:{S_[(i+j*3)%7]}/1.5',14,wave=lambda a:.02*sin(a*7))
   if (i+j)%3==0:p.tube([(x+.05,1.12,z),(x+.14,1.24,z+.02)],.006,'steel:b9bec0',5);p.ball(x+.045,1.115,z,.03,.012,.022,'steel:b9bec0',n=8,rows=4)
 for j in range(2):
  soft(p,0,1.30+j*.42,-.88,2.8,.025,.24,WOODS)
  for i in range(11):x=-1.28+i*.256;p.lathe(x,1.313+j*.42,-.88,[(0,0),(.055,0),(.062,.01),(.062,.16),(.045,.19)],f'sugar:{S_[(i*2+j)%7]}/1.1',10);p.cyl(x,1.52+j*.42,-.88,.048,.035,'plastic:'+('c9382f','2f6b4a')[j],n=10)
 for i in range(5):
  x=-1.1+i*.55
  for k in range(9):a=k*2.4;p.ball(x+sin(a)*.035,2.16-k*.045,.95+cos(a)*.03,.012,.040,.012,'leather:'+('b8241a','a03018')[k%2]+'/.7',n=5,rows=4,rz=sin(a)*.5)
  p.tube([(x,2.28,.95),(x,1.78,.95)],.004,'cane:cdb58a',4)
@prop
def stall_trinkets(p):
 T_=('2f8f9a','d9534a','e8b84c','8a5aa0','f0e6cf');p.box(0,1.03,.56,2.8,.09,.72,'twill:6a2f3f/1.2',r=.008,seg=1);r=random.Random(5)
 for i in range(16):
  x=-1.3+i*.173
  for z in(.32,.52):p.tube([(x+sin(a)*.036,1.083,z+cos(a)*.036) for a in[tau*k/12 for k in range(12)]],.006,'steel:'+('c9a04a','b9bec0')[i%2],5,closed=True);p.ball(x,1.088,z+.036,.010,.008,.010,f'plastic:{T_[i%5]}/.4',n=6,rows=4)
  p.box(x,1.095,.78,.10,.045,.08,('teak:7a4a2c','calacatta:efeae0','walnut:ffffff')[i%3],r=.006,seg=1);p.box(x,1.12,.78,.05,.006,.04,f'plastic:{T_[(i+2)%5]}/.4')
 for i in range(13):
  x=-1.32+i*.22;L=.34+.08*sin(i*1.7)
  for k in range(16):a=k/15*pi;p.ball(x+cos(a)*.065,2.05-sin(a)*L,-.88+.005*k,.011,.011,.011,f'plastic:{T_[(i+(k%4==0))%5]}/.5',n=5,rows=3)
 soft(p,0,2.10,-.92,2.8,.04,.03,WOODS)
 for i in range(5):p.sheet(lambda a,b,i=i:(-1.1+i*.55+(a-.5)*.30,1.62-b*.34,-.93+.01*sin(a*9)),6,3,f'relief:{T_[i]}',both=True)
@prop
def stall_toys(p):
 T_=('c9382f','2f6fa8','e8c94a','3f8a4a','d8743a')
 for i in range(6): # painted wooden cars, tops, flutes
  x=-1.2+i*.48;c=T_[i%5];p.box(x,1.035,.72,.20,.055,.10,f'enamel:{c}',r=.014);p.box(x-.01,1.085,.72,.10,.055,.085,f'enamel:{T_[(i+2)%5]}',r=.014);[p.cyl(x+a*.062,1.008,.72+b*.052,.024,.014,'plastic:26282a',n=10,rx=pi/2) for a in(-1,1) for b in(-1,1)]
  p.lathe(x+.02,.984,.42,[(0,0),(.012,.02),(.065,.075),(.055,.10),(.012,.11),(.010,.16),(0,.165)],f'enamel:{T_[(i+1)%5]}',14);p.tube([(x+.14,1.0,.30),(x+.20,1.0,.55)],.012,f'enamel:{T_[(i+3)%5]}',7)
 for i in range(5): # soft bears on the shelf
  x=-1.1+i*.55;c=('a8703a','e3dccb','8a5a3a','d8a48a','6a4a36')[i];m=f'boucle:{c}';y=1.42;p.ball(x,y,-.86,.095,.115,.085,m,n=10,rows=7);p.ball(x,y+.165,-.85,.080,.075,.075,m,n=10,rows=7);p.ball(x,y+.15,-.785,.030,.024,.026,'boucle:efe6d2',n=7,rows=5)
  for e in(-1,1):p.ball(x+e*.062,y+.225,-.86,.028,.028,.016,m,n=7,rows=5);p.ball(x+e*.105,y+.03,-.82,.032,.070,.034,m,n=7,rows=5,rz=e*.7);p.ball(x+e*.065,y-.105,-.78,.036,.038,.070,m,n=7,rows=5);p.ball(x+e*.026,y+.182,-.778,.007,.007,.007,'plastic:141414/.3',n=5,rows=4)
 soft(p,0,1.29,-.87,2.8,.025,.26,WOODS)
 for i in range(9):x=-1.25+i*.31;p.tube([(x,2.26,.8),(x+.02*sin(i),1.98-.1*(i%2),.8)],.002,'cotton:efe8d8',4);p.ball(x,1.90-.1*(i%2),.8,.085,.10,.085,f'plastic:{T_[i%5]}/.45',n=12,rows=8)
@prop
def stall_tickets(p):
 soft(p,.0,1.06,.62,.60,.15,.34,'enamel:e3dccb',r=.01);p.box(-.75,.995,.62,.42,.02,.30,'paper:f0ead8',seg=1);p.box(-.75,1.012,.62,.38,.016,.26,'paper:d8743a',seg=1);p.cyl(-.30,1.03,.60,.03,.09,'steel:b9bec0',n=12);[p.tube([(-.30,1.02,.60),(-.30+.03*a,1.16,.60+.02*b)],.004,'plastic:'+c,5) for a,b,c in((-1,0,'c9382f'),(1,1,'2f6fa8'),(0,-1,'26282a'))]
 for i in range(3):p.lathe(.62+i*.13,.985,.62,[(0,0),(.05,0),(.05,.055),(.012,.055),(.012,.0)],'paper:'+('d8a24a','6a9ac0','c96a5a')[i],16)
 p.box(0,1.72,-.96,2.2,.72,.03,WOODS,seg=1);[p.label(-.72+i*.48,1.72,-.943,.40,.56,i+2) for i in range(4)]
@prop
def stall_momos(p):
 for x in(-.85,.05):
  soft(p,x,1.02,.58,.46,.08,.42,'steel:9aa3a5/1.2',r=.01);p.cyl(x,1.07,.58,.11,.03,'enamel:26282a',n=16)
  for k in range(4):p.lathe(x,1.09+k*.105,.58,[(0,0),(.185,0),(.19,.008),(.19,.095),(.196,.10),(.17,.10)],'steel:c9cdce/.8',22);[p.tube([(x+e*.19,1.13+k*.105,.55),(x+e*.225,1.14+k*.105,.58),(x+e*.19,1.13+k*.105,.61)],.006,'steel:9aa3a5',5) for e in(-1,1)]
  p.lathe(x,1.51,.58,[(.195,0),(.17,.045),(.06,.075),(0,.078)],'steel:c9cdce/.8',22);p.ball(x,1.60,.58,.022,.020,.022,'plastic:26282a',n=8,rows=5)
 for j in range(2): # plates of eight with red chutney
  x=.70+j*.42;p.lathe(x,.984,.66,[(0,0),(.09,0),(.155,.018),(.157,.022),(.09,.006),(0,.006)],'enamel:efeae0',18);p.lathe(x,.992,.66,[(0,0),(.034,0),(.040,.03),(.030,.026),(0,.022)],'sugar:b8301c/.5',10)
  for k in range(8):a=tau*k/8;p.lathe(x+sin(a)*.092,.994,.66+cos(a)*.092,[(0,0),(.030,.002),(.034,.016),(.018,.034),(0,.040)],'milk:efe4cc/.8',9,wave=lambda t:.10*cos(t*7))
 for i in range(6):p.lathe(.66+i%3*.16,.984,.32+(i>2)*.13,[(0,0),(.055,0),(.062,.05),(.058,.05),(.05,.006)],'paper:efe8d8',12)
 for i,c in enumerate(('b8241a','2f7a3a','6a3a1c')):p.lathe(-1.32+i*.0,.984,.30+i*.18,[(0,0),(.034,0),(.036,.12),(.014,.17),(.014,.20),(0,.20)],f'plastic:{c}/.6',10)
@prop
def stall_tea(p):
 soft(p,-.80,1.02,.58,.50,.08,.44,'steel:9aa3a5/1.2',r=.01);p.cyl(-.80,1.07,.58,.10,.03,'enamel:26282a',n=16);p.lathe(-.80,1.09,.58,[(0,0),(.13,0),(.17,.05),(.165,.13),(.10,.19),(.055,.20),(.055,.215),(0,.23)],'steel:c9cdce/.9',22);p.tube([(-.65,1.14,.58),(-.55,1.20,.58),(-.50,1.30,.58)],lambda t:.024-.012*t,'steel:c9cdce/.9',8);p.tube([(-.93,1.20,.58),(-.95,1.40,.58),(-.80,1.45,.58),(-.65,1.40,.58),(-.67,1.20,.58)],.009,'teak:3a2a1e',7);p.ball(-.80,1.335,.58,.018,.018,.018,'plastic:26282a',n=8,rows=5)
 p.lathe(-.25,.984,.58,[(0,0),(.12,0),(.145,.15),(.15,.15),(.15,.16),(.135,.16),(.11,.01),(0,.01)],'steel:b9bec0',18);p.cyl(-.25,1.11,.58,.132,.01,'sugar:b07a4a/.35',n=18);p.tube([(-.16,1.13,.62),(.04,1.30,.70)],.007,'steel:b9bec0',6)
 for i in range(12):
  x=.22+i%4*.125;z=.36+i//4*.15;p.lathe(x,.984,z,[(0,0),(.028,0),(.036,.085),(.033,.085),(.026,.006)],'glass:e8f0ee',12) if False else p.lathe(x,.984,z,[(0,0),(.028,0),(.035,.062),(0,.062)],'sugar:b87a42/.35',12);p.lathe(x,.984,z,[(.029,0),(.0375,.088),(.0355,.088)],'glass:e8f0ee',12)
 for i in range(4):p.lathe(.92+i%2*.24,.984,.38+i//2*.30,[(0,0),(.075,0),(.088,.01),(.088,.17),(.065,.20),(.065,.205),(0,.205)],('fried:c98a3a','fried:a8602a','sugar:e2c89a','fried:d8a45a')[i],14);p.cyl(.92+i%2*.24,1.215,.38+i//2*.30,.070,.045,'plastic:c9382f',n=14)
 for i in range(3):p.lathe(-1.30,.984,.34+i*.2,[(0,0),(.05,0),(.05,.14),(.035,.16),(0,.16)],('paper:3f6b35','paper:c9382f','paper:e8c94a')[i],12)
 soft(p,0,1.38,-.87,2.8,.025,.24,WOODS);goods(p,1.393,-.86,2.6,0,31,(.14,.26))
@prop
def stall_flowers(p):
 r=random.Random(6);C=('f08a1c','f2b81c','e8e2d0','c9382f','d8628a')
 for i in range(7):
  x=-1.23+i*.41;p.lathe(x,.984,.58,[(0,0),(.13,0),(.18,.12),(.185,.125),(.17,.125),(.12,.01)],'cane:a8895a/1.2',14);c=C[i%5]
  for k in range(26):a=k*2.4;q=.16*sqrt_(k/26);p.ball(x+sin(a)*q,1.10+.05*(1-k/26)+r.uniform(-.01,.01),.58+cos(a)*q,.030,.022,.030,f'cotton:{c}',n=6,rows=4)
 for i in range(9):
  x=-1.28+i*.32
  for k in range(11):p.ball(x+.012*sin(k*2.1),2.14-k*.062,-.60+.012*cos(k*1.7),.034,.030,.034,f'cotton:{C[(i+(k>7))%3]}',n=6,rows=4)
 p.tube([(-1.45,2.18,-.6),(1.45,2.18,-.6)],.008,'cane:a8895a',5)
def sqrt_(x):return x**.5
@prop
def stall_corn(p):
 p.lathe(-.70,.984,.55,[(0,0),(.24,0),(.30,.13),(.31,.13),(.31,.145),(.28,.145),(.22,.04),(0,.04)],'steel:3a3d3f/1.6',20);r=random.Random(2)
 for k in range(34):a=k*2.4;q=.235*sqrt_(k/34);p.box(-.70+sin(a)*q,1.08+r.uniform(0,.02),.55+cos(a)*q,.05,.04,.045,('glow:ff5a1a','plastic:1c1a19/2','plastic:3a3532/2')[k%3],r=.012,seg=1,ry=a)
 def cob(x,y,z,c,ry,husk):
  with p.at(x,y,z,ry=ry,rx=0,rz=pi/2):
   p.lathe(0,-.09,0,[(0,0),(.020,.005),(.026,.04),(.025,.13),(.014,.18),(0,.19)],c,12,wave=lambda a:.05*cos(a*12))
   for i in range(7):[p.ball(sin(tau*(j+.5*(i%2))/8)*.0240,-.065+i*.022,cos(tau*(j+.5*(i%2))/8)*.0240,.0085,.0095,.0065,c,n=4,rows=3) for j in range(8)]
   if husk:
    for j in range(4):a=tau*j/4;p.sheet(lambda u,v,a=a:(sin(a+(v-.5)*1.5)*(.028+.05*u*u),-.09-.12*u,cos(a+(v-.5)*1.5)*(.028+.05*u*u)),4,2,'paper:a8b86a/1.4',both=True)
 for i in range(3):cob(-.80+i*.11,1.17,.52,'sugar:c98a2a/1.1',1.3+i*.15,False)
 for i in range(6):cob(.15+i*.19,1.01,.52+(i%2)*.10,'sugar:e8c94a/.9',1.5,True)
 for i in range(4):cob(.25+i*.19,1.06,.56,'sugar:efdc8a/.9',1.6,True)
 for i in range(3):p.lathe(1.25,.984,.32+i*.17,[(0,0),(.05,0),(.055,.05),(.045,.045),(0,.04)],('sugar:efeae0','sugar:c9482a','sugar:c9d86a')[i],10)
 p.sheet(lambda a,b:(-1.25+(a-.5)*.24,1.0+.02*sin(a*7),.45+(b-.5)*.30),4,3,'cane:c9a26b',both=True)
@prop
def stall_offerings(p): # the priest's low table
 p.sheet(lambda a,b:((a-.5)*1.86,.63 if .12<b<.88 else .63-(.12-b if b<=.12 else b-.88)*3.6,.35+(min(max(b,.12),.88)-.5)*1.02),16,16,'twill:a8322a/1.1',both=True);soft(p,0,.30,.35,1.7,.6,.66,WOODS,r=.01)
 for e in(-1,1):p.sheet(lambda a,b,e=e:((a-.5)*1.86,.20+b*.035,.35+.39+.003),1,1,'steel:c9a04a',both=True)
 for i in range(5):x=-.62+i*.18;p.ball(x,.69,.22+(i%2)*.10,.055,.062,.055,'cane:6a4a2c/1.5',n=10,rows=7);p.ball(x,.75,.22+(i%2)*.10,.016,.030,.016,'cane:8a6a3c/1.5',n=6,rows=4)
 for j in range(3):
  p.lathe(.10+j*.26,.632,.42,[(0,0),(.10,0),(.125,.03),(.128,.032),(.10,.006),(0,.006)],'steel:c9a04a/.7',18)
  for k in range(16):a=k*2.4;q=.085*sqrt_(k/16);p.ball(.10+j*.26+sin(a)*q,.655+.02*(1-k/16),.42+cos(a)*q,.022,.016,.022,'cotton:'+('f08a1c','c9382f','f2b81c')[(j+k%2)%3],n=6,rows=4)
 p.lathe(.62,.632,.20,[(0,0),(.05,0),(.02,.03),(.02,.06),(.05,.08),(.055,.10),(.045,.10),(0,.085)],'steel:d6a244/.6',14);p.ball(.62,.755,.20,.010,.022,.010,'glow:ffb04a',n=6,rows=5)
 for k in range(5):p.tube([(-.70+k*.012,.64,.55),(-.72+k*.022,.86,.54)],.002,'cane:7a4a2c',4)
 p.lathe(-.70,.632,.55,[(0,0),(.035,0),(.040,.05),(.034,.05),(.03,.01)],'steel:c9a04a',10)
