# Furniture of the hospital, the school, the bus stand and the cinema.
from shape import *
from props_home import TEAK,DARK,BRASS,IRON,CHROME,WHITE,knob,panel,pot,leaf
S={}
def prop(f):S[f.__name__]=f;return f
STEEL='steel:c4c9ca';PAINT='enamel:c9d2d0*/2.5';RUB='plastic:1f2224'
def castor(p,x,z,r=.05):p.lathe(x,r,z,[(0,-.014),(r,-.012),(r,.012),(0,.014)],RUB,14,rz=pi/2);p.box(x,r*1.9,z,.03,r*1.5,.03,CHROME,r=.004)
def ring(p,x,y,z,R,r,m,ax='x',n=28,s=6):p.tube([(x+(0 if ax=='x' else sin(a)*R),y+cos(a)*R,z+(sin(a)*R if ax=='x' else 0)) for a in[tau*i/n for i in range(n)]],r,m,s,closed=True)
# ---- hospital
@prop
def bed_hospital(p): # steel frame on castors, raised back, side rails, folded blanket. The head is at -z.
 for x in(-1,1):p.box(x*.43,.42,0,.04,.05,1.98,PAINT,r=.006)
 for z in(-.96,0,.96):p.box(0,.42,z,.86,.04,.04,PAINT,r=.005)
 for z in(-.86,.86):
  for x in(-1,1):p.box(x*.40,.25,z,.035,.32,.035,PAINT,r=.005);castor(p,x*.40,z,.055)
  p.box(0,.16,z,.78,.025,.025,PAINT,r=.004)
 for z,h in((-1.0,1.05),(1.0,.86)):
  p.tube([(-.44,.4,z),(-.44,h-.07,z),(-.38,h,z),(.38,h,z),(.44,h-.07,z),(.44,.4,z)],.017,CHROME,9);p.box(0,(h+.56)/2-.01,z,.80,h-.62,.014,'plastic:dbe4e0',r=.02,seg=3)
 p.box(0,.86-.3,1.018,.2,.27,.008,'plastic:8a9a9c',r=.004) if False else p.box(0,.7,1.012,.21,.28,.006,'pine:b98d5c',r=.004);p.label(0,.695,1.0162,.18,.24,5,layer='prints')
 for x in(-1,1):
  for y in(.6,.72):p.tube([(x*.475,y,-.5),(x*.475,y,.35)],.011,CHROME,7)
  for z in(-.5,-.08,.35):p.tube([(x*.475,.42,z),(x*.475,.72,z)],.011,CHROME,7)
 up=lambda z:.0 if z>-.12 else (-.12-z)*.36
 p.sheet(lambda a,b:((a-.5)*.88,.45+up(-.98+b*1.94),-.98+b*1.94),1,16,'plastic:5d8a96',thick=.012)
 def top(a,b):
  z=-.97+b*1.93;x=(a-.5)*.9;e=min(1,8*min(a,1-a))**.5*min(1,14*min(b,1-b))**.5;return (x,.465+.105*e+up(z)+.003*sin(x*21+z*9)*e,z)
 p.sheet(top,14,30,'cotton:eef2f0')
 def rug_(a,b):
  z=-.30+b*1.22;s=(a-.5)*1.32;x=max(-.462,min(.462,s));over=abs(s)-.462;y=.585 if over<0 else .585-over;return (x+(.012*sin(z*17)*(over>0)),y+up(z)*1.0+.006*sin(z*13+x*5)+.004*sin(x*19),z)
 p.sheet(rug_,26,26,'wool:7fa9b8*',thick=.006);p.box(0,.602,-.27,.93,.022,.17,'cotton:f4f6f4',r=.010,seg=3);p.pad(0,.80,-.74,.6,.15,.38,'cotton:f7f9f8',n=10,rx=.34)
@prop
def locker_bed(p):
 p.box(0,.41,0,.42,.72,.42,PAINT,r=.008);p.box(0,.785,0,.46,.03,.46,'plastic:e8ece8',r=.008);p.box(0,.66,.214,.38,.16,.012,'enamel:e6ebe8',r=.004);p.box(0,.31,.214,.38,.46,.012,'enamel:e6ebe8',r=.004)
 for y in(.67,.44):p.tube([(-.05,y,.22),(-.05,y,.24),(.05,y,.24),(.05,y,.22)],.005,CHROME,6)
 for x in(-.17,.17):
  for z in(-.17,.17):castor(p,x,z,.025)
@prop
def drip_stand(p):
 for i in range(5):a=i*tau/5;p.tube([(0,.09,0),(sin(a)*.25,.06,cos(a)*.25)],.012,CHROME,6);castor(p,sin(a)*.25,cos(a)*.25,.028)
 p.cyl(0,1.0,0,.011,1.82,CHROME,n=10);p.tube([(-.12,1.95,0),(-.1,1.91,0),(0,1.9,0),(.1,1.91,0),(.12,1.95,0)],.005,CHROME,6);p.pad(-.1,1.76,.01,.12,.035,.21,'plastic:dfeef0/.5',n=6,rx=pi/2);p.label(-.1,1.76,.03,.07,.1,7);p.tube([(-.1,1.65,.01),(-.09,1.4,.05),(-.03,1.1,.06),(.05,.95,.12)],.0028,'plastic:e8f2f2/.4',5);p.box(0,1.2,.05,.13,.2,.09,'plastic:dfe4e2',r=.014,seg=3);p.box(0,1.24,.096,.09,.05,.002,'glow:5fb08a',r=0)
@prop
def monitor_ward(p): # on a wall arm, back at z=0
 p.box(0,0,.02,.1,.16,.04,PAINT,r=.006);p.tube([(0,0,.04),(0,0,.16)],.018,CHROME,8);p.box(0,.02,.21,.34,.26,.1,'plastic:dfe4e2',r=.016,seg=3);p.box(0,.035,.2615,.29,.19,.002,'plastic:0d1417',r=0)
 for y,c in((.09,'56c27a'),(.035,'5ab0d8'),(-.02,'d8b44a')):
  P=[]
  for i in range(40):t=i/39;q=(t*4)%1;P.append((-.13+.2*t,y+(.022*math.exp(-((q-.5)/.04)**2)-.008*math.exp(-((q-.6)/.05)**2) if y>.05 else .009*sin(q*tau)),.263))
  p.tube(P,.0011,'glow:'+c,3,cap=False);p.box(.11,y,.263,.03,.018,.0006,'glow:'+c,r=0)
@prop
def bench_wait(p): # three moulded seats on a steel beam, 1.74 m; the sitter looks to +z
 p.box(0,.36,-.02,1.62,.05,.06,'steel:9aa3a5',r=.006)
 for x in(-.62,.62):p.box(x,.19,-.02,.05,.33,.05,'steel:9aa3a5',r=.005);p.box(x,.02,.0,.05,.025,.52,'steel:9aa3a5',r=.007)
 for i in(-1,0,1):
  def shell(a,b,i=i):
   x=(a-.5)*.50;c=(a-.5)**2
   if b<.55:t=b/.55;z=.24-.42*t;y=.425-.03*sin(t*pi)+.10*c+(.02*(1-t)**6*-1)
   else:t=(b-.55)/.45;z=-.18-.085*t**1.2+.13*c*(1-.3*t);y=.425+.10*c*(1-t)+.015*t+.40*t**.92
   return (i*.58+x*(1-.10*max(0,b-.8)*5*(1 if b>.8 else 0)),y,z)
  p.sheet(shell,10,18,'plastic:3d6f8a*/1.2',thick=.010);p.box(i*.58,.395,.02,.12,.04,.2,'steel:9aa3a5',r=.005)
 for x in(-.29,.29,-.87,.87):p.tube([(x,.4,-.14),(x,.62,-.13),(x,.635,.14),(x,.42,.16)],.011,'steel:9aa3a5',7) if abs(x)<.5 or True else None
@prop
def cooler_water(p):
 p.box(0,.5,0,.34,.96,.34,'plastic:eceeea',r=.022,seg=3);p.box(0,.8,.172,.25,.2,.01,'plastic:3a4448',r=.008);p.box(0,.69,.2,.24,.018,.07,'steel:9aa3a5',r=.004)
 for x,c in((-.055,'c23a2a'),(.055,'2f6fb0')):p.cyl(x,.8,.2,.012,.05,'plastic:e6e8e4',n=10,rx=pi/2);p.box(x,.83,.205,.022,.03,.02,'plastic:'+c,r=.004)
 p.lathe(0,.98,0,[(0,0),(.05,0),(.055,.04),(.13,.08),(.135,.12),(.13,.16),(.135,.2),(.13,.24),(.135,.28),(.12,.34),(.04,.36),(0,.36)],'plastic:8fc4dc/.35',28);p.cyl(.235,.55,0,.037,.5,'plastic:dfe9ea/.5',n=16)
@prop
def couch_exam(p): # head at -z
 for x in(-1,1):
  for z in(-.82,.82):p.box(x*.27,.3,z,.04,.6,.04,PAINT,r=.005);p.cyl(x*.27,.012,z,.026,.024,RUB,n=12)
  p.box(x*.27,.2,0,.028,.028,1.62,PAINT,r=.004)
 p.box(0,.62,0,.62,.05,1.82,PAINT,r=.008);p.box(0,.685,.0,.62,.085,1.82,'leather:2f5f6a/1.2',r=.028,seg=4);p.box(0,.76,-.66,.52,.07,.36,'leather:2f5f6a/1.2',r=.028,seg=4);p.sheet(lambda a,b:((a-.5)*.5,.7305+.075*max(0,1-b*3.4)**.6*(b<.3)+.002*sin(b*60),-.88+b*1.75),6,40,'paper:f1f3f0');p.lathe(0,.53,-.96,[(0,-.24),(.05,-.24),(.05,.24),(0,.24)],'paper:f1f3f0',18,rz=pi/2)
 p.box(0,.1,1.12,.4,.2,.28,PAINT,r=.01);p.box(0,.205,1.12,.38,.012,.26,RUB,r=.003)
@prop
def chair_doctor(p): # swivel chair; the sitter looks to +z
 for i in range(5):a=i*tau/5;p.tube([(0,.11,0),(sin(a)*.27,.075,cos(a)*.27)],lambda t:.022-.008*t,RUB,7);castor(p,sin(a)*.27,cos(a)*.27,.028)
 p.cyl(0,.25,0,.026,.3,CHROME,n=14);p.box(0,.455,.0,.48,.085,.47,'twill:2b3a44*',r=.036,seg=4);p.box(0,.405,0,.3,.03,.3,RUB,r=.006);p.tube([(0,.41,-.2),(0,.5,-.27),(0,.66,-.255)],.02,RUB,8);p.box(0,.80,-.235,.44,.5,.075,'twill:2b3a44*',r=.034,seg=4,rx=-.10)
 for e in(-1,1):p.tube([(e*.2,.41,-.02),(e*.29,.44,-.02),(e*.29,.63,-.02)],.013,RUB,7);p.box(e*.29,.645,.02,.055,.03,.26,RUB,r=.012,seg=3)
@prop
def cabinet_med(p): # 0.8 m wide steel cabinet with glass doors, full of boxes and bottles
 p.box(0,.45,-.0,.8,.86,.38,PAINT,r=.006);p.box(0,1.47,-.18,.8,1.1,.02,PAINT,r=.003);[p.box(e*.39,1.47,0,.02,1.1,.38,PAINT,r=.003) for e in(-1,1)];p.box(0,2.02,0,.82,.03,.4,PAINT,r=.006)
 for y in(.92,1.28,1.64):p.box(0,y,-.01,.76,.012,.34,'steel:b9c2c2',r=.002,seg=1)
 for e in(-1,1):p.box(e*.198,.46,.196,.385,.78,.014,'enamel:dfe6e2',r=.005);p.box(e*.03,.52,.214,.012,.12,.02,CHROME,r=.004);p.box(e*.198,1.47,.192,.36,1.06,.004,'glass:cfe0de',r=0);p.box(e*.03,1.4,.205,.012,.14,.02,CHROME,r=.004);[p.box(e*.198+q*.186,1.47,.192,.02,1.09,.02,PAINT,r=.003) for q in(-1,1)];[p.box(e*.198,1.47+q*.535,.192,.385,.022,.02,PAINT,r=.003) for q in(-1,1)]
 r=p.rng
 for y in(.927,1.287,1.647):
  x=-.34
  while x<.32:
   if r.random()<.5:w=.05+r.random()*.05;h=.08+r.random()*.12;p.box(x+w/2,y+h/2,-.02,w,h,.14,'paper:%s'%r.choice(['f3f5f2','e0efe9','f0dcc8','d8e4f0']),r=.002,seg=1);p.box(x+w/2,y+h*.4,.051,w*.96,h*.3,.001,'plain:%s'%r.choice(['3f8f74','c94f4a','5b86b8','e0a13a']),r=0);x+=w+.008
   else:R=.022+r.random()*.012;h=.1+r.random()*.07;p.lathe(x+R,y,0,[(0,0),(R,0),(R,h*.72),(R*.5,h*.85),(R*.5,h),(0,h)],'enamel:%s/.8'%r.choice(['6b3214','e8ecea','3a5f6f']),10);p.cyl(x+R,y+h*1.03,0,R*.62,h*.12,'plastic:f2f2ee',n=10);x+=R*2+.008
@prop
def wheelchair(p): # the sitter looks to +z
 for e in(-1,1):
  x=e*.29;ring(p,x,.3,-.08,.295,.014,RUB);ring(p,x,.3,-.08,.278,.006,CHROME);ring(p,x+e*.035,.3,-.08,.255,.007,CHROME);p.lathe(x,.3,-.08,[(0,-.03),(.03,-.028),(.03,.028),(0,.03)],CHROME,12,rz=pi/2)
  for i in range(12):a=i*tau/12;p.tube([(x,.3,-.08),(x,.3+cos(a)*.275,-.08+sin(a)*.275)],.0016,CHROME,3,cap=False)
  castor(p,e*.23,.34,.075);X=e*.235;p.tube([(X,.98,-.36),(X,.9,-.27),(X,.5,-.2),(X,.48,.26),(X,.2,.36)],.0125,CHROME,8);p.tube([(X,.9,-.275),(X,.93,-.37)],.018,RUB,8);p.tube([(X,.5,-.2),(X,.16,-.2),(X,.16,.3)],.0125,CHROME,8);p.tube([(X,.69,-.2),(X,.7,.12),(X,.5,.14)],.0125,CHROME,8);p.box(X,.715,-.04,.055,.03,.3,'leather:1f2224',r=.011,seg=3);p.box(e*.13,.1,.46,.17,.014,.16,RUB,r=.004,rx=-.2);p.tube([(X,.2,.36),(e*.13,.1,.42)],.0115,CHROME,7)
 p.sheet(lambda a,b:((a-.5)*.45,.5-.03*sin(a*pi),-.18+b*.42),8,4,'leather:23303a',thick=.012);p.sheet(lambda a,b:((a-.5)*.45,.52+b*.38,-.205-.07*b-.03*sin(a*pi)),8,6,'leather:23303a',thick=.012)
@prop
def trolley_ward(p):
 for x in(-1,1):
  for z in(-1,1):p.cyl(x*.34,.5,z*.2,.012,.84,CHROME,n=10);castor(p,x*.34,z*.2,.04)
 for y in(.3,.84):
  p.box(0,y,0,.7,.012,.42,'steel:d0d6d6',r=.003)
  for z in(-1,1):p.tube([(-.34,y+.06,z*.2),(.34,y+.06,z*.2)],.006,CHROME,6)
 p.box(-.16,.86,.02,.28,.03,.2,'steel:c2c8c9',r=.01);[p.tube([(-.26+i*.05,.88,-.05),(-.25+i*.05,.88,.08)],.004,CHROME,5) for i in range(5)];p.lathe(.12,.85,.06,[(0,0),(.05,0),(.052,.09),(.049,.09),(.047,.004),(0,.004)],'steel:c2c8c9',18);[p.ball(.12+.02*sin(i*2),.925,.06+.02*cos(i*2),.022,.018,.022,'wool:f6f6f2',8,5) for i in range(4)];p.lathe(.24,.85,-.06,[(0,0),(.032,0),(.032,.1),(.014,.12),(.014,.145),(0,.145)],'enamel:6b3214/.7',14);p.box(-.1,.36,0,.3,.1,.24,'paper:f1f3f0',r=.004);p.label(-.1,.36,.1206,.2,.08,7);p.box(.2,.33,.0,.2,.05,.26,'cotton:dfeae6',r=.018,seg=3)
@prop
def counter_ward(p): # a 1.2 m length of reception counter with a public shelf at the front
 p.box(0,.52,-.03,1.196,1.0,.50,PAINT,r=.004,seg=1);p.box(0,.06,-.0,1.2,.12,.52,'plastic:3a4a4c',r=.003,seg=1);p.box(0,1.09,.04,1.2,.036,.62,'marble:e8e6de',r=.010,seg=3);p.box(0,.77,-.20,1.2,.03,.36,'marble:e8e6de',r=.008)
 for i in range(6):p.box(-.5+i*.2,.58,.226,.17,.86,.018,'teak:a9794c/1.1',r=.004)
 p.box(0,.32,.242,1.2,.06,.014,'steel:b9c2c2',r=.003)
@prop
def files_box(p):
 for i in range(5):p.box(-.2+i*.1,.15,0,.085,.3,.24,'paper:%s'%['c9a24a','7a9ab0','b0584a','7f9a6a','8a7aa0'][i],r=.002,seg=1);p.box(-.2+i*.1,.21,.1206,.055,.09,.001,'paper:f6f2e6',r=0);ring(p,-.2+i*.1,.08,.122,.013,.003,CHROME,'z',10,4)
@prop
def phone_desk(p):
 p.box(0,.03,0,.18,.05,.2,'plastic:2a2d30',r=.014,seg=3,rx=.1);p.box(-.055,.075,.0,.05,.032,.2,'plastic:1f2224',r=.014,seg=3,rx=.1)
 for i in range(4):
  for j in range(3):p.box(.02+j*.026,.062-.003*i,-.03+i*.024,.018,.008,.015,'plastic:dfe3e0',r=.002,seg=1,rx=.1)
@prop
def extinguisher(p): # hangs on the wall, back at z=0
 p.lathe(0,-.25,.09,[(0,0),(.07,0),(.076,.012),(.076,.36),(.05,.42),(.022,.43),(.022,.47),(0,.47)],'enamel:c2281e/1.4',22);p.box(0,.235,.10,.03,.03,.1,IRON,r=.004);p.box(0,.262,.11,.025,.012,.12,CHROME,r=.003,rx=.2);p.tube([(.02,.22,.09),(.09,.18,.1),(.095,-.05,.11)],.010,RUB,7);p.label(0,-.04,.167,.1,.12,7,bend=.076);p.box(0,.1,.01,.04,.3,.02,IRON,r=.003)
@prop
def bin_pedal(p):p.lathe(0,0,0,[(0,0),(.13,0),(.14,.01),(.145,.40),(.148,.41),(.14,.45),(.06,.48),(0,.484)],'steel:c9cfd0',28);p.box(0,.02,.15,.08,.016,.06,RUB,r=.004)
@prop
def sanitizer(p):p.lathe(0,0,0,[(0,0),(.034,0),(.036,.006),(.036,.11),(.014,.135),(.014,.15),(0,.15)],'plastic:cfe6ea/.6',18);p.tube([(0,.15,0),(0,.178,0),(0,.18,.045)],.006,WHITE,7);p.label(0,.06,.0365,.05,.07,7,bend=.0365)
# ---- school
@prop
def desk_school(p): # a double desk with its bench; the pupils sit at -z and look to +z
 for e in(-1,1):p.box(e*.58,.35,.22,.045,.66,.05,'pine:9a6a3c',r=.005);p.box(e*.58,.21,-.38,.045,.42,.05,'pine:9a6a3c',r=.005);p.box(e*.58,.05,-.06,.045,.06,.76,'pine:9a6a3c',r=.005);p.box(e*.58,.30,-.09,.035,.05,.60,'pine:9a6a3c',r=.005)
 with p.at(0,.68,.2,rx=.10):
  p.box(0,0,0,1.24,.026,.42,'pine:b98148/1.2',r=.007,seg=3);p.box(0,-.07,.16,1.12,.12,.016,'pine:9a6a3c',r=.003);p.box(0,.0135,.185,1.1,.004,.022,'plain:4a2f1c',r=0)
  for x in(-.3,.3):p.cyl(x+.2,.0145,.185,.016,.004,'plain:1c1a20',n=12)
 p.box(0,.56,.2,1.1,.014,.32,'pine:9a6a3c',r=.003);p.box(0,.435,-.38,1.24,.028,.26,'pine:b98148/1.2',r=.008,seg=3)
def satchel(p,c,d):
 p.box(0,.19,0,.32,.34,.12,'twill:'+c,r=.03,seg=4);p.box(0,.16,.075,.25,.2,.05,'twill:'+d,r=.02,seg=3);p.sheet(lambda a,b:((a-.5)*.32,.355-.17*max(0,b-.3)/.7,-.05+.13*min(1,b/.3)+.014*sin(b*pi)),4,8,'twill:'+d,thick=.005);p.tube([(-.04,.36,-.05),(-.03,.40,-.05),(.03,.40,-.05),(.04,.36,-.05)],.006,'twill:'+d,6)
 for e in(-1,1):p.box(e*.08,.2,.105,.022,.16,.004,'twill:e3d9c0',r=.001);p.box(e*.08,.15,.108,.03,.022,.006,CHROME,r=.002);p.tube([(e*.09,.34,-.06),(e*.11,.26,-.10),(e*.1,.08,-.065)],.009,'twill:'+d,5)
for n,c,d in(('a','2f4f8a','223a68'),('b','a8322a','7c241e'),('c','3f7a4a','2c5836'),('d','c98f2a','8a5f1c')):
 def f(p,c=c,d=d):satchel(p,c,d)
 S['satchel_'+n]=f
@prop
def blackboard(p): # 3.4 x 1.2 m, back at z=0, with this morning's lesson on it
 p.box(0,0,.018,3.4,1.2,.03,'plain:22372e/1.5',r=.002,seg=1)
 for e in(-1,1):p.box(e*1.73,0,.022,.07,1.33,.044,TEAK,r=.006);p.box(0,e*.63,.022,3.5,.07,.044,TEAK,r=.006)
 p.box(0,-.68,.07,3.3,.02,.1,TEAK,r=.005);p.box(.8,-.65,.075,.16,.045,.055,'pine:b98148',r=.006);p.box(.8,-.672,.075,.15,.012,.05,'wool:3a3a40',r=.002)
 for i,c in enumerate(('f4f2ea','f4f2ea','f0dc8a','e8a8a0')):p.cyl(-.5+i*.09,-.662,.075,.0055,.07,'plain:'+c,n=8,rz=pi/2)
 r=p.rng;ch=lambda P,w=.006,c='e6ebe2':p.tube([(x,y,.0345) for x,y in P],w,'plain:'+c,4)
 for k,(y,L) in enumerate(((.42,.8),(.2,1.25),(.02,1.1),(-.16,1.28),(-.34,.7))):
  x=-1.5
  while x<-1.5+L:
   w=.05+r.random()*.11;P=[(x+w*j/7,y+(.022 if j%2 else -.018)*(.6+r.random()*.6)) for j in range(8)];ch(P,.0045 if k else .007);k==0 or None;x+=w+.045
 hills=[(.25,-.2),(.42,.12),(.52,.02),(.72,.38),(.86,.18),(.98,.3),(1.3,-.2)];ch(hills,.006,'f2e6b0');ch([(.2,-.2),(1.4,-.2)],.006);ch([(1.12+.07*sin(a),.36+.07*cos(a)) for a in[tau*i/20 for i in range(21)]],.005,'f0b070')
 for i in range(4):ch([(.35+i*.06+t*.7*(1-i*.12),-.27-i*.055+.012*sin(t*9+i)) for t in[j/14 for j in range(15)]],.004,'a8d0e8')
 for x in(.58,.86,1.1):ch([(x,-.2),(x,-.06),(x-.03,-.09),(x,-.04),(x+.03,-.09),(x,-.06)],.004,'b0d8a0')
@prop
def globe_school(p):
 p.lathe(0,0,0,[(0,0),(.09,0),(.095,.012),(.03,.03),(.014,.05),(.012,.09),(0,.09)],TEAK,24);p.tube([(sin(a)*.145,.245-cos(a)*.145,0) for a in[pi*i/16-.2 for i in range(19)]],.006,BRASS,7);p.ball(0,.245,0,.13,.13,.13,'enamel:4a8fb0/2',26,16)
 r=random.Random(4)
 for q in range(8):
  a0=r.random()*tau;b0=(r.random()-.5)*1.7;R=.03+r.random()*.03;V=[(0,0,0)];o=[]
  c=Vector((cos(b0)*sin(a0),sin(b0),cos(b0)*cos(a0)));t=c.orthogonal().normalized();s=c.cross(t);n=14
  P=[c*.1312+Vector((0,.245,0))]
  for ringn in(1,2):
   for i in range(n):a=i*tau/n;k=R*ringn/2*(1+.3*sin(a*3+q)+.2*sin(a*5));d=(c*.13+(t*cos(a)+s*sin(a))*k).normalized()*.1312;P.append(d+Vector((0,.245,0)))
  F=[[0,1+i,1+(i+1)%n] for i in range(n)]+[[1+i,1+n+i,1+n+(i+1)%n,1+(i+1)%n] for i in range(n)];p.add([tuple(v) for v in P],F,'enamel:%s/2'%['8fae5a','c9a85a','7f9a52','d0b878'][q%4])
def cup_(p,h,c):p.lathe(0,0,0,[(0,0),(.05,0),(.05,.035),(0,.035)],DARK,18);p.lathe(0,.035,0,[(0,0),(.03,0),(.012,.02),(.009,h*.4),(.016,h*.45),(.045,h*.6),(.055,h*.95),(.06,h),(.056,h),(.05,h*.92),(.038,h*.62),(0,h*.52)],c,22);[p.tube([(e*.05,.035+h*.9,0),(e*.09,.035+h*.86,0),(e*.085,.035+h*.68,0),(e*.045,.035+h*.62,0)],.004,c,6) for e in(-1,1)]
@prop
def trophy(p):cup_(p,.26,BRASS)
@prop
def trophy_b(p):cup_(p,.19,'steel:d6dadb')
@prop
def bell_school(p): # a brass gong on the wall with its mallet
 p.box(0,.2,.05,.06,.03,.1,TEAK,r=.005);[p.tube([(e*.05,.19,.08),(e*.07,.12,.08)],.003,'cotton:d8c8a0',4) for e in(-1,1)];p.lathe(0,0,.08,[(0,-.006),(.13,-.008),(.16,.004),(.165,.02),(.155,.018),(.128,.004),(0,.006)],BRASS,34,rx=pi/2);p.tube([(.2,.2,.03),(.2,-.1,.03)],.009,'pine:b08050',7);p.ball(.2,-.12,.03,.03,.035,.03,'pine:9a6a3c',12,7)
@prop
def lab_bench(p): # 1.15 m of teak bench with a slate top, gas tap and a rail
 p.box(0,.42,0,1.146,.84,.66,'teak:7a5236',r=.004,seg=1);p.box(0,.045,0,1.15,.09,.62,IRON,r=0);p.box(0,.87,0,1.15,.05,.8,'granite:2f3436',r=.008,seg=2)
 for q in(-1,1):
  for e in(-1,1):p.box(e*.285,.36,q*.334,.52,.52,.018,'teak:8a5f3d',r=.005);p.box(e*.285,.715,q*.334,.52,.15,.018,'teak:8a5f3d',r=.005);p.tube([(e*.285-.04,.715,q*.345),(e*.285-.04,.715,q*.37),(e*.285+.04,.715,q*.37),(e*.285+.04,.715,q*.345)],.005,BRASS,6);knob(p,e*.06,.46,q*.35,.011)
 p.cyl(0,.92,0,.014,.06,BRASS,n=12);[p.tube([(0,.945,0),(e*.05,.96,0)],.007,BRASS,7) for e in(-1,1)]
@prop
def microscope(p):
 p.box(0,.012,0,.12,.024,.16,'enamel:23282b/1.6',r=.008,seg=3);p.tube([(0,.02,-.06),(0,.1,-.075),(0,.2,-.06),(0,.26,-.02)],.016,'enamel:e4e4dc/2',9);p.box(0,.115,.01,.1,.01,.1,IRON,r=.003);p.lathe(0,.15,.025,[(0,0),(.012,0),(.012,.03),(.022,.035),(.022,.05),(0,.05)],CHROME,14);p.lathe(0,.2,.02,[(0,0),(.018,0),(.018,.1),(.014,.105),(.014,.15),(.017,.152),(.017,.165),(0,.165)],'enamel:23282b/1.6',16,rx=-.5);[p.cyl(e*.026,.09,-.072,.017,.014,IRON,n=16,rz=pi/2) for e in(-1,1)];p.cyl(0,.05,.02,.02,.004,CHROME,n=16,rx=.5)
def flask(p,x,z,c,k=1):p.lathe(x,0,z,[(0,.002),(.036*k,.002),(.034*k,.03*k),(0,.03*k)],'enamel:%s/.6'%c,18);p.lathe(x,0,z,[(0,0),(.038*k,0),(.04*k,.004),(.013*k,.09*k),(.013*k,.12*k),(.016*k,.123*k),(.012*k,.123*k),(.0115*k,.09*k),(.037*k,.006),(0,.003)],'glass:e4efee',18)
@prop
def flasks(p):flask(p,-.12,0,'4f8fc0');flask(p,0,.03,'c9503f',.8);flask(p,.11,-.02,'5fa86a',1.1);p.lathe(.22,0,.02,[(0,0),(.03,0),(.03,.09),(.028,.09),(.028,.003),(0,.003)],'glass:e4efee',18);p.lathe(.22,.003,.02,[(0,0),(.0275,0),(.0275,.05),(0,.05)],'enamel:d9b84a/.6',16)
@prop
def rack_tubes(p):
 for y in(.02,.075):p.box(0,y,0,.24,.012,.05,'pine:c39a66',r=.003)
 [p.box(e*.115,.045,0,.012,.09,.05,'pine:c39a66',r=.003) for e in(-1,1)]
 for i in range(6):x=-.085+i*.034;p.lathe(x,.028,0,[(0,0),(.007,.002),(.0075,.05),(0,.05)],'enamel:%s/.6'%['4f8fc0','c9503f','5fa86a','d9b84a','8a5aa0','e8e8e0'][i],9);p.lathe(x,.026,0,[(0,0),(.008,.003),(.0085,.11),(.0078,.11),(.0075,.004),(0,.002)],'glass:e4efee',10)
@prop
def burner(p):p.lathe(0,0,0,[(0,0),(.045,0),(.045,.008),(.012,.02),(.010,.03),(.014,.032),(.014,.05),(.009,.052),(.009,.13),(.0075,.13),(.0075,.04),(0,.04)],BRASS,18);p.tube([(.01,.026,0),(.05,.026,0),(.09,.01,.03),(.16,.006,.01)],.006,'plastic:b8583a',7)
@prop
def stool_lab(p):
 p.lathe(0,.56,0,[(0,0),(.15,0),(.16,.01),(.16,.026),(.15,.034),(0,.034)],'pine:a8703e',24)
 for i in range(4):a=i*tau/4+.785;p.tube([(sin(a)*.11,.56,cos(a)*.11),(sin(a)*.17,0,cos(a)*.17)],.013,'pine:9a6a3c',8)
 ring_=[(sin(a)*.152,.18,cos(a)*.152) for a in[i*tau/24 for i in range(24)]];p.tube(ring_,.008,IRON,6,closed=True)
@prop
def desk_teacher(p):
 p.box(0,.74,0,1.2,.035,.62,'teak:9a6a42',r=.008,seg=3)
 for e in(-1,1):p.box(e*.42,.37,0,.32,.70,.56,TEAK,r=.005);[p.box(e*.42,y,-.284,.27,.19,.014,'teak:8a5f3d',r=.004) for y in(.58,.36,.14)];[p.tube([(e*.42-.04,y,-.29),(e*.42-.04,y,-.31),(e*.42+.04,y,-.31),(e*.42+.04,y,-.29)],.004,BRASS,6) for y in(.58,.36,.14)]
 p.box(0,.47,.26,.56,.46,.014,TEAK,r=.003)
@prop
def cabinet_glass(p): # 1.1 m glass-fronted cupboard, back at z=-.2
 p.box(0,1.03,-.19,1.1,2.02,.02,DARK,r=.002);[p.box(e*.54,1.03,0,.03,2.02,.4,TEAK,r=.004) for e in(-1,1)];p.box(0,2.06,0,1.16,.05,.45,TEAK,r=.012,seg=3);p.box(0,.05,0,1.1,.1,.4,DARK,r=.003)
 for y in(.11,.66,1.18,1.62):p.box(0,y,-.01,1.05,.022,.36,'teak:8a5f3d',r=.003)
 for e in(-1,1):
  [p.box(e*.272+q*.245,1.07,.2,.05,1.92,.024,TEAK,r=.004) for q in(-1,1)];[p.box(e*.272,1.07+q*.935,.2,.54,.05,.024,TEAK,r=.004) for q in(-1,1)];p.box(e*.272,1.07,.198,.45,1.84,.004,'glass:cfe0de',r=0);knob(p,e*.05,1.05,.215,.012)
# ---- bus stand and cinema
@prop
def bench_steel(p): # perforated steel bench of the bus stand, 1.8 m, the sitter looks to +z
 def sl(a,b):
  t=b*1.0
  if t<.5:return ((a-.5)*1.8,.44-.02*sin(t*tau),.25-t*.9)
  k=(t-.5)*2;return ((a-.5)*1.8,.44+.42*k,-.2-.11*k)
 p.sheet(sl,2,18,'steel:aeb6b8/1.2',thick=.006)
 for x in(-.7,.7):p.tube([(x,0,.2),(x,.42,.18),(x,.42,-.2),(x,0,-.24)],.02,'steel:8d9597',9);p.tube([(x,.42,-.2),(x,.84,-.32)],.018,'steel:8d9597',8)
 for x in(-.88,0,.88):p.tube([(x,.44,.2),(x,.62,.18),(x,.63,-.2)],.013,'steel:8d9597',7)
@prop
def seat_cinema(p): # the sitter looks to +z
 p.box(0,.42,.03,.48,.12,.48,'wool:8a2a30*',r=.05,seg=4,rx=-.05);p.box(0,.74,-.22,.48,.62,.11,'wool:8a2a30*',r=.05,seg=4,rx=-.13);p.box(0,.72,-.285,.46,.6,.02,'plastic:23211f',r=.01,rx=-.13);p.tube([(-.17,.98,-.215),(.17,.98,-.215)],.006,'cotton:d6b04c',5)
 for e in(-1,1):p.box(e*.27,.3,-.05,.045,.6,.3,'enamel:2b2826/2',r=.012,seg=3);p.box(e*.27,.62,.02,.06,.035,.42,'teak:5a3825',r=.012,seg=3)
 p.box(0,.02,-.05,.6,.03,.12,IRON,r=.004)
@prop
def suitcase(p):
 p.box(0,.33,0,.42,.56,.24,'plastic:2f4b66*/1.3',r=.04,seg=4)
 for i in range(5):p.box(-.14+i*.07,.33,.122,.018,.46,.006,'plastic:2f4b66*/1.3',r=.003)
 [p.lathe(e*.16,.03,-.09,[(0,-.02),(.03,-.018),(.03,.018),(0,.02)],RUB,12,rz=pi/2) for e in(-1,1)];p.tube([(-.08,.6,-.09),(-.08,.84,-.09),(.08,.84,-.09),(.08,.6,-.09)],.008,CHROME,7);p.box(0,.615,.0,.13,.02,.03,RUB,r=.006)
@prop
def bag_duffel(p):p.lathe(0,.17,0,[(0,-.3),(.1,-.3),(.155,-.27),(.165,0),(.155,.27),(.1,.3),(0,.3)],'twill:6a3f34*',20,rz=pi/2);p.tube([(-.13,.2,.15),(-.1,.36,.08),(.1,.36,.08),(.13,.2,.15)],.011,'twill:d8b87a',7);[p.box(e*.13,.17,0,.03,.337,.337,'twill:d8b87a',r=.12,seg=5) for e in(-1,1)];p.box(0,.335,0,.5,.006,.012,CHROME,r=.001)
@prop
def sack_jute(p):p.lathe(0,0,0,[(0,0),(.17,0),(.22,.06),(.23,.25),(.2,.45),(.07,.56),(.05,.6),(.09,.67),(0,.66)],'twill:b89a6a',22,wave=lambda a:.04*sin(a*3)+.02*sin(a*7));p.tube([(sin(a)*.058,.59,cos(a)*.058) for a in[tau*i/14 for i in range(14)]],.009,'cotton:8a6a3a',5,closed=True)
