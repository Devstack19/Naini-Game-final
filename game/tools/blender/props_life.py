# What people own, carry, wear, eat and drink. Every piece is made to be held: the origin is where the hand is.
# Food and drink point their mouth side up (+y). Things with a face show it to +z. Packs have the wearer's back at z=0 and grow to +z.
from shape import *
S={}
def prop(f):S[f.__name__]=f;return f
STEEL='steel:c4c9ca';DARKM='steel:4a4f53';BLACK='plastic:17191b';RUB='plastic:26292b/1.3';BRASS='steel:c8a050'
def sg(v,e):return math.copysign(abs(v)**e,v)
# A stuffed cloth body: a rounded box that bulges, creases where it is pulled and hangs a little.
def soft(p,x,y,z,w,h,d,m,ex=.42,ey=.36,n=36,rows=20,wr=.0035,sag=.02,back=0,seed=0,**k):
 V=[];F=[];r=random.Random(p.name+str(seed));ph=[r.random()*7 for _ in range(6)]
 for j in range(rows+1):
  t=-pi/2+pi*j/rows;R=abs(cos(t))**ey;Y=sg(sin(t),ey)*.5
  for i in range(n):
   a=tau*i/n;X=sg(cos(a),ex)*.5*R;Z=sg(sin(a),ex)*.5*R;low=1+sag*2*(.5-Y)-sag
   c=wr*(sin(a*3+Y*9+ph[0])*.6+sin(a*7-Y*17+ph[1])*.35+sin(Y*31+a*2+ph[2])*.35)*(R>.4)
   if back and Z<0:Z*=back
   V.append((X*w*low+cos(a)*c,Y*h,Z*d*low+sin(a)*c))
 for j in range(rows):
  for i in range(n):q=(i+1)%n;f=[j*n+i,(j+1)*n+i,(j+1)*n+q,j*n+q];F.append(f)
 with p.at(x,y,z,**k):p.add(V,F,m,grain=1)
# A strap: a flat band along a line, `out` is the way its face looks.
def band(p,pts,w,t,m,out=(0,0,1),n=None):
 P=[Vector(q) for q in pts]
 if n:
  Q=[];N=len(P)
  for i in range(N-1):
   a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,N-1)]
   for k in range(n):u=k/n;Q.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
  P=Q+[P[-1]]
 V=[];F=[];N=len(P)
 for i,q in enumerate(P):
  tg=(P[min(i+1,N-1)]-P[max(i-1,0)]).normalized();o=Vector(out);o=(o-tg*o.dot(tg)).normalized();s=tg.cross(o)
  for a,b in((-.5,-.5),(-.5,.5),(.5,.5),(.5,-.5)):V.append(tuple(q+s*a*w+o*b*t))
 for i in range(N-1):
  for k in range(4):F.append([i*4+k,i*4+(k+1)%4,i*4+4+(k+1)%4,i*4+4+k])
 F+=[[3,2,1,0],[N*4-4,N*4-3,N*4-2,N*4-1]];p.add(V,F,m,grain=1,smooth=False)
def stitch(p,pts,m='cotton:e8dcc4',step=.007):
 for i in range(len(pts)-1):
  a,b=Vector(pts[i]),Vector(pts[i+1]);L=(b-a).length;k=max(1,int(L/step))
  for j in range(k):
   u=(j+.2)/k;v=(j+.72)/k;p.tube([a.lerp(b,u),a.lerp(b,v)],.0005,m,4,cap=False)
def zip_(p,pts,pull=0):
 band(p,pts,.011,.0022,'plain:1c1e20',n=4);p.tube(pts,.0014,'steel:9a9fa2',5)
 q=Vector(pts[pull]);p.box(q.x,q.y,q.z+.003,.007,.010,.005,DARKM,r=.0015);p.box(q.x,q.y-.014,q.z+.004,.005,.020,.0016,STEEL,r=.0006);band(p,[q+Vector((0,-.022,.005)),q+Vector((.001,-.044,.006))],.005,.0014,'twill:c9672a')
def buckle(p,x,y,z,w=.030,rz=0):
 with p.at(x,y,z,rz=rz):
  p.box(0,.010,0,w,.016,.006,BLACK,r=.002);p.box(0,-.009,0,w*.92,.018,.0055,BLACK,r=.002)
  for e in(-1,1):p.box(e*w*.40,-.003,.0005,.004,.018,.006,RUB,r=.0015)
def rounded(w,h,r,n=6):
 o=[]
 for cx,cy,a in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,pi/2),(-w/2+r,-h/2+r,pi),(w/2-r,-h/2+r,pi*1.5)):o+=[(cx+cos(a+k*pi/2/n)*r,cy+sin(a+k*pi/2/n)*r) for k in range(n+1)]
 return o
# ---- the telephones: one body, four cases. The glass at the front is put on by the game, which draws on it.
def phone(p,case,body,extra=None,layer='plastic'):
 W,H,D=.0716,.1520,.0080;flip=lambda o:[(x,-y) for x,y in o]
 p.slab(0,0,0,flip(rounded(W,H,.0098)),D,body,r=.0016,seg=3,rx=pi/2) # metal frame
 p.slab(0,0,.0038,flip(rounded(W-.0022,H-.0022,.0088)),.0010,'plain:050607/.25',r=.0003,rx=pi/2) # the black border of the glass
 # case: a shell round the back and sides with a lip above the glass
 o=rounded(W+.0036,H+.0036,.0116,8);i_=rounded(W+.0004,H+.0004,.0100,8);n=len(o);V=[];F=[]
 rows=[(i_,.0050),(o,.0052),(o,.0040),([(x*1.004,y*1.002) for x,y in o],0),(o,-.0042),([(x*.975,y*.988) for x,y in o],-.0056)]
 for ring,z in rows:V+=[(x,y,z) for x,y in ring]
 for r in range(len(rows)-1):
  for k in range(n):q=(k+1)%n;F.append([r*n+k,(r+1)*n+k,(r+1)*n+q,r*n+q])
 F.append([(len(rows)-1)*n+k for k in range(n)][::-1]);p.add(V,F,f'{layer}:{case}*')
 # camera island, three lenses, a lamp
 p.slab(.0165,.0510,-.0066,rounded(.0310,.0340,.0080),.0026,'plain:101214/.6',r=.0008,seg=2,rx=pi/2)
 for x,y,R in((.0090,.0590,.0066),(.0090,.0430,.0066),(.0240,.0510,.0058)):
  p.cyl(x,y,-.0086,R,.0026,'steel:8b9094',r=.0006,n=22,rx=pi/2);p.cyl(x,y,-.0096,R*.80,.0012,'plain:07090c/.2',r=.0003,n=22,rx=pi/2);p.ball(x,y,-.0098,R*.40,R*.40,.0010,'plain:1b2a4a/.15',10,5)
 p.cyl(.0245,.0625,-.0083,.0021,.0010,'glow:fff3d8',r=.0002,n=10,rx=pi/2)
 for y,h,s in((.0220,.0125,1),(.0330,.0125,-1),(.0170,.0125,-1)):p.box(s*(W/2+.0021),y,0,.0014,h,.0030,'steel:9aa0a4',r=.0006,seg=2)
 # speaker holes and the port in the lower edge, the slot of the earpiece
 for k in range(6):
  for e in(-1,1):p.cyl(e*(.0125+k*.0028),-H/2-.0018,0,.0007,.0006,'plain:050505',r=0,n=8)
 p.box(0,-H/2-.0018,0,.0090,.0008,.0030,'plain:050505',r=.0003);p.box(0,H/2-.0032,.0045,.0120,.0009,.0004,'plain:2a2d30',r=0)
 if extra:extra(p,W,H)
def ring_(p,W,H):p.tube([(cos(tau*k/20)*.0115,-.012+sin(tau*k/20)*.0115,-.0072) for k in range(20)],.0012,BRASS,6,closed=True);p.box(0,-.0010,-.0066,.0100,.0050,.0022,BRASS,r=.0008)
def flowers(p,W,H):
 for x,y,s,c in((-.018,-.030,1,'e7b5a0'),(.012,-.046,.8,'f0e2c4'),(-.006,-.004,.7,'c98a6e'),(.020,.006,.6,'f0e2c4')):
  for k in range(6):a=tau*k/6;p.ball(x+cos(a)*.0052*s,y+sin(a)*.0052*s,-.0058,.0038*s,.0026*s,.0004,f'plain:{c}',8,4)
  p.ball(x,y,-.0060,.0026*s,.0026*s,.0006,'plain:d9a23c',8,4)
def stripes(p,W,H):
 for k,c in enumerate(('d9772e','e8dcc0','d9772e')):p.box(0,-.030-.007*k,-.0058,W*.96,.0046,.0006,f'plain:{c}',r=0)
def rugged(p,W,H):
 for a in(-1,1):
  for b in(-1,1):p.box(a*(W/2-.001),b*(H/2-.003),-.0008,.0110,.0150,.0118,RUB,r=.0032,seg=3)
 for k in range(5):
  for e in(-1,1):p.box(e*(W/2+.0020),-.012-k*.0072,0,.0014,.0034,.0066,RUB,r=.0005)
 p.tube([(-.030,-.0725,-.004),(-.034,-.084,-.006),(-.030,-.096,-.004),(-.022,-.088,-.002),(-.026,-.0735,-.003)],.0011,'twill:d9772e',6)
@prop
def phone_ayaan(p):phone(p,'24384a','steel:3a4046')
@prop
def phone_meera(p):phone(p,'d8c7b6','steel:c9a78f',flowers)
@prop
def phone_kabir(p):phone(p,'5a3423','steel:55585a',ring_,'leather')
@prop
def phone_arjun(p):phone(p,'3d4a3a','steel:4a4f52',lambda p,W,H:(rugged(p,W,H),stripes(p,W,H)))
# ---- power
@prop
def life_powerbank(p):
 p.slab(0,0,0,rounded(.070,.140,.012),.020,'plastic:2c3a44',r=.004,seg=3,rx=pi/2)
 for k in range(4):p.cyl(-.012+k*.008,.052,.0102,.0014,.0006,'glow:9fe0b0' if k<3 else 'plain:3a4247',r=0,n=10,rx=pi/2)
 for x in(-.014,.014):p.box(x,.0702,0,.013,.0012,.0056,'plain:0a0b0c',r=.0004);p.box(x,.0704,.0012,.010,.0014,.0016,'plain:e8e8e4',r=0)
 p.box(.0352,.044,0,.0014,.010,.005,DARKM,r=.0006)
@prop
def life_cable(p):
 pts=[];
 for k in range(70):a=k*tau/22;R=.030+.0022*sin(k*.9);pts.append((cos(a)*R,sin(a)*R*.92,-.004+.0026*(k//22)+.0008*sin(k*1.7)))
 p.tube(pts,.0019,'plastic:e6e4de',6)
 for q,s in((pts[0],-1),(pts[-1],1)):p.box(q[0]+.004,q[1]-s*.016,q[2],.010,.020,.0056,'plastic:e6e4de',r=.002);p.box(q[0]+.004,q[1]-s*.030,q[2],.0078,.009,.0026,STEEL,r=.0008)
 band(p,[(-.034,-.004,-.007),(-.034,-.004,.009)],.010,.0022,'twill:2a2d30',out=(-1,0,0))
@prop
def plug_wall(p):
 p.box(0,0,.018,.042,.048,.032,'plastic:efede6',r=.006,seg=3);p.box(0,-.0245,.022,.009,.002,.0036,'plain:0b0c0d',r=0)
 for x,y in((-.0095,-.006),(.0095,-.006),(0,.011)):p.cyl(x,y,-.006,.0024 if y<0 else .003,.020,BRASS,r=.0006,n=10,rx=pi/2)
@prop
def holder_phone(p): # clips to the dashboard vent; the phone stands at the origin
 p.box(0,-.004,-.014,.058,.080,.007,RUB,r=.003,seg=2)
 for e in(-1,1):p.box(e*.0405,-.004,-.004,.007,.050,.020,RUB,r=.003);p.box(e*.0385,-.004,.0072,.009,.050,.004,'plastic:3a3e41',r=.0018)
 for e in(-1,1):p.box(e*.018,-.080,-.002,.010,.008,.022,RUB,r=.003)
 p.ball(0,-.004,-.026,.013,.013,.013,DARKM,14,8);p.tube([(0,-.004,-.034),(0,-.020,-.060),(0,-.050,-.080)],.0062,RUB,10);p.cyl(0,-.056,-.084,.028,.008,RUB,r=.002,rx=.5)
# ---- things that work
@prop
def life_camera(p):
 p.box(0,0,0,.132,.082,.052,'plastic:1b1d1f/1.2',r=.009,seg=3);p.box(0,.050,.002,.050,.030,.046,'plastic:1b1d1f/1.2',r=.008,seg=3,taper=1.25);p.box(-.052,-.002,.020,.030,.078,.036,'leather:151515',r=.010,seg=3)
 with p.at(.004,-.002,.026):
  for z,R,h,m in((.006,.0350,.012,DARKM),(.022,.0335,.022,BLACK),(.044,.0345,.024,RUB),(.062,.0350,.012,BLACK)):p.cyl(0,0,z,R,h,m,r=.0015,n=32,rx=pi/2)
  for k in range(32):a=tau*k/32;p.box(cos(a)*.0346,sin(a)*.0346,.044,.0022,.0036,.021,RUB,r=.0006,seg=1,rz=a)
  p.tube([(cos(tau*k/28)*.0352,sin(tau*k/28)*.0352,.0565) for k in range(28)],.0007,'plain:c8372d',5,closed=True)
  p.lathe(0,0,.0675,[(.0305,0),(.022,-.006),(.012,-.0085),(0,-.0095)],'plain:141a2c/.12',28,rx=pi/2)
 p.box(0,.0660,-.004,.022,.004,.020,DARKM,r=.001);p.cyl(-.048,.045,.008,.0068,.008,STEEL,r=.0015);p.cyl(-.046,.0435,-.012,.0100,.008,DARKM,r=.001,n=24);p.cyl(.050,.045,-.004,.0120,.009,DARKM,r=.001,n=24)
 p.box(.006,-.004,-.0265,.078,.054,.002,'plain:0a0d10/.2',r=.001);p.box(0,.050,-.024,.030,.020,.012,RUB,r=.004)
 for e in(-1,1):p.tube([(e*.064,.030,0),(e*.071,.034,0),(e*.071,.026,0)],.0013,STEEL,6)
 band(p,[(-.071,.030,0),(-.090,-.010,-.012),(-.070,-.062,-.024),(0,-.080,-.030),(.070,-.062,-.024),(.090,-.010,-.012),(.071,.030,0)],.018,.0018,'twill:7a2f2a',out=(0,.3,1),n=6)
@prop
def life_bandage(p):
 p.lathe(0,0,0,[(.006,-.032),(.0235,-.032),(.0245,-.030),(.0245,.030),(.0235,.032),(.006,.032)],'linen:f1ece0',30);p.sheet(lambda a,b:(.0247*cos(a*1.6),(b-.5)*.063,.0247*sin(a*1.6)+a*a*.012),10,2,'linen:f4efe3',thick=.001)
 for k in(-1,1):p.box(.0255,k*.020,.004,.002,.004,.012,STEEL,r=.0006)
@prop
def life_toolroll(p):
 soft(p,0,0,0,.30,.085,.080,'twill:6d5a36',ex=.9,ey=.30,n=28,rows=12,wr=.002)
 for x in(-.075,.075):band(p,[(x,cos(a)*.046,sin(a)*.044) for a in [tau*k/18 for k in range(19)]],.020,.0026,'leather:5a3423',out=(0,.7,.7));buckle(p,x,0,.047,.024)
 for y,z,R,m in((.012,.010,.0058,STEEL),(-.014,.012,.0048,DARKM),(.004,-.016,.0062,'plastic:b8402c')):p.tube([(-.148,y,z),(-.178,y,z)],R,m,10)
 p.box(-.186,.012,.010,.020,.018,.006,STEEL,r=.002)
@prop
def life_binoculars(p):
 for e in(-1,1):
  with p.at(e*.0330,0,0,rz=0):
   p.lathe(0,0,0,[(0,-.066),(.0165,-.066),(.0180,-.062),(.0180,-.046),(.0145,-.040),(.0190,-.020),(.0225,0),(.0235,.030),(.0265,.050),(.0265,.066),(.0235,.066),(.0225,.058),(0,.056)],'leather:22251f',26);p.cyl(0,.0585,0,.0222,.002,'plain:20304a/.12',r=0,n=24);p.cyl(0,-.0665,0,.0120,.001,'plain:0a1014/.15',r=0,n=18)
   p.cyl(0,.050,0,.0272,.004,RUB,r=.001,n=26);p.cyl(0,-.054,0,.0190,.010,RUB,r=.002,n=24)
 p.cyl(0,-.004,0,.0075,.060,DARKM,r=.001);p.cyl(0,-.030,0,.0100,.016,RUB,r=.0015,n=20);p.box(0,.022,0,.036,.012,.014,DARKM,r=.003);p.box(0,-.040,0,.034,.008,.010,DARKM,r=.002)
 band(p,[(-.052,-.034,0),(-.076,-.080,-.012),(-.040,-.128,-.016),(.040,-.128,-.016),(.076,-.080,-.012),(.052,-.034,0)],.014,.0018,'twill:23262a',n=6)
@prop
def torch_life(p):
 p.lathe(0,0,0,[(0,-.072),(.0150,-.072),(.0165,-.069),(.0165,.030),(.0185,.040),(.0250,.056),(.0258,.080),(.0235,.081),(.0230,.077)],'plastic:2d3436',26)
 for k in range(9):p.tube([(cos(tau*j/20)*.0168,-.060+k*.0088,sin(tau*j/20)*.0168) for j in range(20)],.0009,RUB,5,closed=True)
 p.lathe(0,.077,0,[(.0230,0),(.012,-.012),(.004,-.016),(0,-.016)],'steel:e8ecee/.3',22);p.cyl(0,.0785,0,.0228,.001,'glow:fff4da',r=0,n=22);p.box(0,.034,.0185,.010,.016,.005,'plastic:c8502c',r=.002)
@prop
def life_pistol(p):
 p.box(0,.050,-.028,.024,.030,.176,'steel:3b3f43',r=.003,seg=2);p.box(0,.030,-.020,.021,.018,.150,'steel:2c2f32',r=.002);p.box(0,-.018,.030,.026,.092,.046,'plastic:2a2320',r=.006,seg=2,rx=-.22);p.cyl(0,.050,-.118,.0058,.006,'plain:050505',r=0,n=12,rx=pi/2)
 p.tube([(0,.020,-.028),(0,-.004,-.030),(0,-.008,-.008),(0,.016,.006)],.0026,'steel:2c2f32',6);p.box(0,.010,-.012,.005,.020,.005,STEEL,r=.0015,rx=.3)
 for k in range(6):
  for e in(-1,1):p.box(e*.0123,.050,.030+k*.0048,.0008,.022,.0018,DARKM,r=0)
 p.box(0,.0675,-.108,.003,.005,.006,DARKM,r=.001);p.box(0,.0675,.050,.012,.005,.006,DARKM,r=.001)
@prop
def life_rifle(p):
 p.box(0,.0,.030,.038,.052,.30,'walnut:6a4028',r=.010,seg=3);p.box(0,-.040,.290,.036,.112,.250,'walnut:6a4028',r=.012,seg=3,rx=.10);p.box(0,-.048,.418,.034,.122,.012,RUB,r=.004,rx=.10);p.box(0,-.046,.115,.032,.090,.042,'walnut:6a4028',r=.010,seg=3,rx=-.35)
 p.box(0,.034,.050,.034,.030,.180,DARKM,r=.005,seg=2);p.tube([(0,.040,-.04),(0,.040,-.50)],lambda t:.0112-.003*t,'steel:33373a',14);p.box(0,.004,-.190,.036,.034,.250,'walnut:6a4028',r=.010,seg=3)
 p.tube([(.018,.040,.110),(.040,.030,.112),(.052,.012,.114)],.0042,STEEL,8);p.ball(.054,.008,.114,.0085,.0085,.0085,DARKM,12,8);p.box(0,.060,-.480,.004,.022,.010,DARKM,r=.001)
 p.tube([(0,.082,-.06),(0,.082,.17)],.0135,BLACK,18)
 for z in(-.075,.185):p.cyl(0,.082,z,.0185,.045,BLACK,r=.002,n=22,rx=pi/2)
 for z in(.0,.11):p.box(0,.066,z,.014,.022,.018,DARKM,r=.003)
 p.tube([(0,-.022,.060),(0,-.044,.062),(0,-.044,.098),(0,-.018,.104)],.0024,DARKM,6);band(p,[(0,-.030,-.30),(0,-.095,-.10),(0,-.125,.15),(0,-.105,.36)],.026,.003,'leather:4a2f1f',out=(1,0,0),n=6)
@prop
def life_lathi(p):
 pts=[(0,-.42+k*.0825,0) for k in range(17)];p.tube(pts,lambda t:.0142-.002*t+.0012*(abs(t*8%1-.5)<.04),'pine:c79a55',14)
 for k in range(8):p.tube([(cos(tau*j/14)*(.0148-.0015*k/8),-.36+k*.158,sin(tau*j/14)*(.0148-.0015*k/8)) for j in range(14)],.0016,'pine:8a6230',5,closed=True)
 p.cyl(0,-.424,0,.0165,.030,BRASS,r=.003);p.lathe(0,0,0,[(.0158,-.055),(.0170,-.05),(.0170,.05),(.0158,.055)],'leather:4a2f1f',18)
@prop
def life_spray(p):
 p.cyl(0,-.012,0,.0175,.086,'enamel:b5352b',r=.004,n=24);p.cyl(0,.036,0,.0125,.012,STEEL,r=.002);p.cyl(0,.050,0,.0110,.020,BLACK,r=.003);p.cyl(0,.054,.0112,.0022,.003,'plain:e8e4da',r=0,n=8,rx=pi/2);p.box(0,-.010,.0174,.022,.034,.002,'paper:f2ead6',r=.0006);p.ball(0,-.006,.0188,.004,.009,.001,'plain:b5352b',10,6)
 p.tube([(cos(tau*k/14)*.008,-.064+sin(tau*k/14)*.008,0) for k in range(14)],.0011,STEEL,6,closed=True)
@prop
def life_vest(p):
 for z,s in((-.115,-1),(.115,1)):soft(p,0,0,z,.40,.50,.055,'twill:3c4348',ex=.30,ey=.22,wr=.003,sag=0,seed=s)
 for e in(-1,1):band(p,[(e*.13,.235,.10),(e*.135,.285,0),(e*.13,.235,-.10)],.070,.012,'twill:3c4348',out=(0,1,0),n=5);band(p,[(e*.20,-.12,.10),(e*.215,-.12,0),(e*.20,-.12,-.10)],.080,.005,'twill:2c3236',out=(e,0,0),n=5)
 for x in(-.09,.09):soft(p,x,-.13,.150,.130,.120,.034,'twill:343b40',ex=.3,ey=.3,wr=.001,seed=x);band(p,[(x-.055,-.085,.169),(x+.055,-.085,.169)],.032,.003,'twill:2c3236')
@prop
def life_rounds(p):
 p.box(0,-.010,0,.070,.034,.048,'paper:b8894e',r=.002);p.box(0,-.010,.0245,.056,.022,.001,'paper:efe4ca',r=0)
 for i in range(5):
  for j in range(3):p.lathe(-.024+i*.012,.004,-.012+j*.012,[(0,0),(.0046,0),(.0046,.018),(.0044,.019),(.0030,.025),(0,.028)],BRASS if (i+j)%5 else 'steel:c58a4a',10)
# ---- worn
@prop
def life_watch(p): # round a wrist whose bone runs along y, dial to +z
 ring=[(sin(tau*k/36)*.0300,cos(tau*k/36)*.0262) for k in range(37)];V=[];F=[]
 for x,z in ring:
  l=math.hypot(x,z)
  for t,y in((0,-.0095),(.0026,-.0092),(.0026,.0092),(0,.0095)):V.append((x+x/l*t,y,z+z/l*t))
 for k in range(36):
  for j in range(4):F.append([k*4+j,k*4+(j+1)%4,k*4+4+(j+1)%4,k*4+4+j])
 p.add(V,F,'leather:3a2418',grain=1);stitch(p,[(sin(a)*.0329,.0070,cos(a)*.0290) for a in [.55+k*.22 for k in range(10)]]);stitch(p,[(sin(a)*.0329,-.0070,cos(a)*.0290) for a in [.55+k*.22 for k in range(10)]])
 p.cyl(0,0,.0305,.0195,.0080,'steel:b9bfc2',r=.0016,n=34,rx=pi/2);p.cyl(0,0,.0350,.0172,.0010,'plain:16232c/.4',r=0,n=34,rx=pi/2)
 for k in range(12):a=tau*k/12;p.box(sin(a)*.0145,cos(a)*.0145,.0357,.0010,.0032 if k%3 else .0046,.0004,'plain:f0ead8',r=0,rz=-a)
 p.box(-.0028,.0032,.0360,.0012,.0100,.0004,'plain:f0ead8',r=0,rz=.72);p.box(.0050,.0036,.0362,.0009,.0145,.0004,'plain:f0ead8',r=0,rz=-.95);p.cyl(.0205,0,.0305,.0020,.0040,STEEL,r=.0005,n=10,rz=pi/2)
 for e in(-1,1):
  for q in(-1,1):p.box(e*.0190,q*.0075,.0262,.0050,.0030,.0080,'steel:b9bfc2',r=.001)
@prop
def life_shades(p): # bridge of the nose at the origin, temples run to the ears at +z
 for e in(-1,1):
  o=[(e*(.0335+cos(a)*.0240*(1+.10*sin(a))),-.004+sin(a)*.0195*(1 if sin(a)<0 else .82)) for a in [tau*k/26 for k in range(26)]];z=lambda x:abs(x)**2*4.2
  p.tube([(x,y,z(x)) for x,y in o],.0016,'plastic:1a1510/.6',7,closed=True);c=len(o);[p.add([(e*.0335,-.004,z(.0335)+h)]+[(x,y,z(x)+h) for x,y in o],[[0,1+k,1+(k+1)%c] if (h>0)==(e>0) else [0,1+(k+1)%c,1+k] for k in range(c)],'plain:0d1014/.10',smooth=False) for h in(-.0005,.0005)]
  p.tube([(e*.0580,.006,z(.058)),(e*.0690,.007,.018),(e*.0735,.005,.060),(e*.0735,.002,.092),(e*.0720,-.012,.108),(e*.0705,-.026,.114)],lambda t:.0021-.0004*t,'plastic:1a1510/.6',7);p.box(e*.0650,.0068,.0170,.007,.005,.004,BRASS,r=.001)
  p.ball(e*.0085,-.012,.0035,.0022,.0050,.0030,'plastic:c9c4b8',8,6)
 p.tube([(-.0110,.006,.0006),(0,.0085,-.0008),(.0110,.006,.0006)],.0016,'plastic:1a1510/.6',7)
@prop
def life_helmet(p): # worn: the middle of the head at the origin, face to -z
 def shell(t,a,k=1):
  y=cos(t);R=sin(t)**.92;f=1+.10*max(0,-cos(a))*(t>1.5)*1.6;return (sin(a)*R*.128*k,(y*.150 if y>0 else y*.165)*k+.018,-cos(a)*R*.158*k*(1 if cos(a)<0 else f))
 V=[];F=[];nt,na=22,44
 for i in range(nt+1):
  for j in range(na):t=.02+(2.42-.02)*i/nt;V.append(shell(t,tau*j/na))
 def gap(i,j):t=.02+2.4*(i+.5)/nt;a=(j+.5)/na*tau;a=a if a<pi else a-tau;return abs(a)<1.18 and 1.18<t<1.92
 for i in range(nt):
  for j in range(na):
   if not gap(i,j):F.append([i*na+j,(i+1)*na+j,(i+1)*na+(j+1)%na,i*na+(j+1)%na])
 p.add(V,[f[::-1] for f in F],'enamel:c4c0b6*');I=[tuple(c*.93 for c in v) for v in V];p.add(I,F,'cotton:23262a')
 rim=[shell(2.42,tau*j/na,.965) for j in range(na)];p.tube(rim,.0075,RUB,8,closed=True)
 edge=[shell(1.20,-1.16+2.32*k/14) for k in range(15)]+[shell(1.20+.70*k/5,1.17) for k in range(1,5)]+[shell(1.90,1.16-2.32*k/14) for k in range(15)]+[shell(1.90-.70*k/5,-1.17) for k in range(1,5)];p.tube(edge,.0045,RUB,7,closed=True)
 # the visor pushed up over the brow, so that the face is seen
 p.sheet(lambda a,b:tuple(c*1.035 for c in shell(.62+.55*b,-1.20+2.40*a)),18,6,'plain:20262c/.12',thick=.002)
 for e in(-1,1):q=shell(1.25,e*1.50);p.cyl(q[0]*1.03,q[1],q[2],.018,.010,DARKM,r=.003,rz=pi/2)
 for k in(-1,0,1):q=shell(.55,.0);p.sheet(lambda a,b,k=k:tuple(c*1.006 for c in shell(.10+1.02*a,pi+(k*.16+(b-.5)*.07))),14,1,'enamel:c9672a' if k else 'enamel:22282c')
 for e in(-1,1):q=shell(2.02,e*.42);p.box(q[0]*1.02,q[1],q[2]*1.02,.030,.008,.006,RUB,r=.002,ry=-e*.42)
@prop
def life_cap(p): # pahadi wool cap, middle of the head at the origin
 p.lathe(0,0,0,[(.0905,.030),(.0935,.034),(.0940,.066),(.0915,.070),(.0900,.092),(.078,.112),(.050,.124),(0,.127)],'wool:5b4a3a*',34,sz=1.18);p.lathe(0,0,0,[(.0945,.034),(.0965,.038),(.0965,.060),(.0945,.064)],'wool:c9a24a',34,sz=1.18)
 for k in range(17):
  a=tau*k/17
  for d,m in((0,'wool:8a2434'),(.09,'wool:2f5a50')):p.box(sin(a+d)*.0972,.049,cos(a+d)*.0972*1.18,.009,.009,.002,m,r=0,ry=a+d,rz=pi/4)
@prop
def life_gloves(p):
 for e in(-1,1):
  with p.at(e*.060,0,e*.004,rz=-e*.12):
   soft(p,0,0,0,.086,.105,.030,'wool:3a4a56',ex=.6,ey=.45,n=20,rows=10,wr=.001,seed=e);p.box(0,-.066,0,.078,.040,.030,'wool:6a2f2c',r=.010,seg=3)
   for k,(x,h) in enumerate(((-.030,.058),(-.010,.070),(.010,.067),(.030,.052))):p.tube([(x,.040,0),(x*1.06,.050+h*.5,.002),(x*1.08,.050+h,.006)],lambda t:.0110*(1-.25*t**3),'wool:3a4a56',10)
   p.tube([(e*-.040,-.010,.004),(e*-.056,.018,.010),(e*-.060,.044,.014)],lambda t:.0118*(1-.25*t**3),'wool:3a4a56',10)
@prop
def life_card(p):
 p.slab(0,0,0,rounded(.086,.054,.004),.0010,'plastic:e8eef0',r=.0002,rx=pi/2);p.box(0,.019,.0007,.086,.012,.0003,'plain:1f5a60',r=0);p.box(-.026,-.006,.0007,.022,.028,.0003,'plain:b9a58c',r=0);p.ball(-.026,-.001,.0008,.006,.007,.0003,'plain:5a4030',10,6);p.ball(-.026,-.016,.0008,.010,.007,.0003,'plain:35506a',10,6)
 for k,w in enumerate((.040,.034,.038,.024)):p.box(.014-(.040-w)/2,.007-k*.0075,.0007,w,.0022,.0003,'plain:5a6468',r=0)
@prop
def life_keys(p):
 p.tube([(cos(tau*k/22)*.0145,.030+sin(tau*k/22)*.0145,0) for k in range(22)],.0011,STEEL,6,closed=True)
 for rz,m,L in((-.30,BRASS,.040),(.05,STEEL,.046),(.36,'steel:8d9194',.036)):
  with p.at(0,.016,.002*rz*10,rz=rz):
   p.slab(0,-.012,0,rounded(.022,.022,.009),.0024,m,r=.0005,rx=pi/2);p.box(0,-.022-L/2,0,.0062,L,.0022,m,r=.0005)
   for k in range(4):p.box(.0040,-.030-k*.006,0,.0036,.0034,.0021,m,r=0)
 with p.at(0,.016,-.004,rz=-.7):p.box(0,-.030,0,.022,.032,.008,'pine:9a6a3c',r=.004,seg=3);p.ball(0,-.030,.0045,.006,.009,.001,'plain:2f6b62',10,6)
# ---- to eat. Small faces, so that a bite can be taken out of them anywhere.
def rough(p,f,na,nb,m,amp,color=None):
 r=random.Random(p.name);ph=[r.random()*9 for _ in range(8)]
 p.sheet(lambda a,b:tuple(c+amp*(sin(a*41+ph[0]+b*13)*.5+sin(b*37+ph[1]-a*9)*.4+sin((a+b)*67+ph[2])*.3)*n for c,n in zip(*f(a,b))),na,nb,m,color=color)
@prop
def food_samosa(p):
 # a fat triangle of fried pastry: three corners, full in the middle, crimped along one side
 C=[Vector((-.040,-.026,0)),Vector((.040,-.026,0)),Vector((0,.044,0))];n=22
 for s in(1,-1):
  V=[];F=[];ix={}
  for i in range(n+1):
   for j in range(n+1-i):
    a,b=i/n,j/n;c=1-a-b;q=C[0]*a+C[1]*b+C[2]*c;m=max(0,27*a*b*c)**.55;e=min(a,b,c);wob=.0011*sin(a*60+b*37)+.0009*sin(b*71-c*29);q=q+Vector((0,0,s*(.021*m+wob*(e>.02))));q=q+Vector((q.x*.06*m,q.y*.06*m,0));ix[i,j]=len(V);V.append(tuple(q))
  for i in range(n):
   for j in range(n-i):
    f=[ix[i,j],ix[i+1,j],ix[i,j+1]];F.append(f if s>0 else f[::-1])
    if i+j<n-1:f=[ix[i+1,j],ix[i+1,j+1],ix[i,j+1]];F.append(f if s>0 else f[::-1])
  p.add(V,F,'fried:c98a3e')
 for k in range(15):u=k/14;q=C[0].lerp(C[1],u);p.ball(q.x,q.y-.001,0,.0042,.0036,.0040+.0012*(k%2),'fried:b87a34',8,5)
@prop
def food_balmithai(p):
 p.box(0,0,0,.040,.030,.030,'milk:4a2413/.8',r=.006,seg=4);r=p.rng
 bm=[(x,y,z) for x in range(-8,9) for y in range(-6,7) for z in range(-6,7)]
 for k in range(150):
  f=k%6;u,v=(r.random()-.5)*.94,(r.random()-.5)*.94;q=[(u*.040,.0155,v*.030),(u*.040,-.0155,v*.030),(u*.040,v*.030,.0155),(u*.040,v*.030,-.0155),(.0205,u*.030,v*.030),(-.0205,u*.030,v*.030)][f];p.ball(*q,.0024,.0024,.0024,'sugar:f8f4ea',6,4)
@prop
def food_sandwich(p):
 T=[(-.055,-.030),(.055,-.030),(0,.050)]
 def tri(k,j=0):return [(x*k,-y*k) for x,y in T]
 def layer(z,h,m,k,wave=0):
  n=26;V=[];F=[];r=random.Random(z)
  ring=[]
  for i in range(3):
   a,b=Vector(T[i]),Vector(T[(i+1)%3])
   for j in range(n//2):u=j/(n//2);q=a.lerp(b,u);c=Vector((0,-.003));q=c+(q-c)*k*(1+wave*sin(j*2.1+i));l=min(u,1-u);q=q-(q-c)*.10*max(0,1-l*7)**2;ring.append(q)
  N=len(ring);R=8
  for s in(1,-1):
   for g in range(R+1):
    for q in ring:e=g/R;c=Vector((0,-.003));w=c+(q-c)*(e if g else 0);V.append((w.x,w.y,z+s*h/2*(1-.25*e**8)+.0006*sin(w.x*400+w.y*330)))
  for s in(0,1):
   for g in range(R):
    for i in range(N):f=[s*(R+1)*N+g*N+i,s*(R+1)*N+(g+1)*N+i,s*(R+1)*N+(g+1)*N+(i+1)%N,s*(R+1)*N+g*N+(i+1)%N];F.append(f if not s else f[::-1])
  a=R*N;b=(R+1)*N+R*N;F+=[[b+i,b+(i+1)%N,a+(i+1)%N,a+i] for i in range(N)];p.add(V,F,m)
 layer(.0135,.012,'fried:d9a860',1);layer(-.0135,.012,'fried:d9a860',1);layer(.0055,.003,'milk:f2d777',1.02,.02);layer(.0020,.004,'cotton:5f8f3a',1.05,.05);layer(-.0030,.005,'milk:c23b2a',.98,.01);layer(-.0068,.003,'milk:f4eedd',1.0,.02)
 for k in range(-2,3):p.box(k*.018,-.004,.0200,.0040,.055-abs(k)*.014,.0008,'fried:8a5426',r=0,rz=.35)
@prop
def food_wrap(p): # the paper the sandwich comes in
 p.sheet(lambda a,b:((a-.5)*.122,-.052+b*.060-(.004*sin(a*31)),.0245-.008*abs(a-.5)+.0015*sin(a*23+b*11)),18,6,'paper:efe6d2',both=True);p.sheet(lambda a,b:((a-.5)*.122,-.052+b*.052-(.004*sin(a*27)),-.0245+.008*abs(a-.5)+.0015*sin(a*19+b*7)),18,6,'paper:efe6d2',both=True)
 p.sheet(lambda a,b:((a-.5)*.122,-.052-.004*sin(b*pi),(b-.5)*.044),12,4,'paper:efe6d2',both=True)
@prop
def food_apple(p):p.lathe(0,0,0,[(0,-.026),(.010,-.031),(.021,-.029),(.031,-.017),(.037,0),(.037,.013),(.031,.026),(.019,.033),(.009,.031),(.003,.025),(0,.023)],'milk:b8322a/.7',34);p.tube([(0,.024,0),(.001,.034,.001),(.004,.043,.002)],.0013,'pine:5a3a20',6);p.sheet(lambda a,b:(.004+a*.026,.040+.006*sin(a*pi),(b-.5)*.015*sin(a*pi)),7,3,'cotton:4f7a32',both=True)
@prop
def food_biscuit(p):
 p.cyl(0,0,0,.029,.0085,'fried:cf9a55',r=.0025,n=34,rx=pi/2)
 for k in range(9):a=tau*k/8;R=.016 if k<8 else 0;p.cyl(cos(a)*R,sin(a)*R,.0044,.0014,.0006,'fried:7a4e26',r=0,n=8,rx=pi/2)
 p.tube([(cos(tau*k/34)*.0245,sin(tau*k/34)*.0245,.0042) for k in range(34)],.0009,'fried:b57f3e',5,closed=True)
@prop
def food_popcorn(p):
 V=lambda a,b:(sin(a*tau)*(.026+.012*b),-.055+b*.100,cos(a*tau)*(.026+.012*b))
 p.sheet(V,32,6,'paper:f4eee0',both=True,color=lambda a,b:0xc23b34 if int(a*16)%2 else 0xf4eee0)
 for k in range(46):a=p.rng.random()*tau;R=.034*math.sqrt(p.rng.random());p.ball(cos(a)*R,.046+.014*(1-(R/.034)**2)+p.rng.random()*.004,sin(a)*R,.0062+p.rng.random()*.002,.0058,.0062,'milk:fbf1cf',7,5)
@prop
def food_cake(p):
 p.box(0,0,0,.052,.058,.030,'fried:5a3420',r=.004,seg=3)
 for k in range(26):f=k%2;p.ball((p.rng.random()-.5)*.046,(p.rng.random()-.5)*.052,.0152*(1 if f else -1),.0034,.0030,.0014,('milk:3a1a16','fried:c98a3e','milk:8a2a20')[k%3],7,4)
def grains(p,n,R,y,c,k=1.,up=.012):
 for _ in range(n):a=p.rng.random()*tau;r=R*math.sqrt(p.rng.random());p.ball(cos(a)*r,y+up*(1-(r/R)**2)+p.rng.random()*.002,sin(a)*r,.0042*k,.0014*k,.0014*k,c,5,3,ry=p.rng.random()*3,rz=(p.rng.random()-.5)*.8)
@prop
def food_ricedal(p): # a steel tiffin bowl held in the left hand
 p.lathe(0,0,0,[(0,-.020),(.046,-.020),(.056,-.012),(.062,.016),(.0645,.018),(.0625,.020),(.059,.017),(.053,-.009),(.044,-.016),(0,-.016)],'steel:cdd2d3',36)
@prop
def fill_ricedal(p):
 p.lathe(0,0,0,[(.0565,.006),(.040,.0105),(.018,.013),(0,.0135)],'milk:f3ecda',30);grains(p,210,.050,.0085,'milk:fbf6e8')
 with p.at(.016,.0045,.012):p.lathe(0,0,0,[(.030,.0040),(.026,.0100),(.012,.0122),(0,.0125)],'milk:d9982a/.5',24)
 for _ in range(16):a=p.rng.random()*tau;r=.022*math.sqrt(p.rng.random());p.ball(.016+cos(a)*r,.0168,.012+sin(a)*r,.0024,.0012,.0024,('milk:c27a1e','cotton:4f7a32','milk:a3321f')[_%3],6,4)
@prop
def food_puri(p):
 p.sheet(lambda a,b:(sin(a*tau)*.088*b,-.012+.016*b**3,cos(a*tau)*.088*b),30,6,'cotton:5b6f36',both=True)
 for k in range(6):a=tau*k/6;p.tube([(sin(a)*.01,-.0105,cos(a)*.01),(sin(a)*.082,.0015,cos(a)*.082)],.0010,'pine:7a7a40',4)
@prop
def fill_puri(p):
 for k,(x,z) in enumerate(((-.030,-.012),(-.020,.020))):p.lathe(x,.006+k*.012,z,[(0,-.007),(.026,-.006),(.037,0),(.028,.008),(.010,.011),(0,.0115)],'fried:d09a4a',26,wave=lambda a:.03*sin(a*5))
 for _ in range(16):a=p.rng.random()*tau;r=.024*math.sqrt(p.rng.random());p.box(.036+cos(a)*r,.002+p.rng.random()*.006,.004+sin(a)*r,.013,.011,.012,'milk:e0b444',r=.003,ry=p.rng.random()*3)
 p.ball(.036,-.001,.004,.030,.006,.028,'milk:c8862c/.5',18,6)
@prop
def spoon_rice(p):
 grains(p,46,.012,-.001,'milk:fbf6e8',.8,.007);p.ball(0,.000,0,.013,.004,.017,'milk:e0a83c/.5',14,6)
@prop
def morsel_puri(p):p.sheet(lambda a,b:((a-.5)*.040,.004*sin(a*pi)+.003*sin(b*9),(b-.5)*.034),8,8,'fried:d09a4a',both=True,thick=.003);p.box(.004,.007,.002,.012,.010,.012,'milk:e0b444',r=.003)
@prop
def spoon_steel(p):
 p.sheet(lambda a,b:((b-.5)*.030*sin(min(1,a*1.02+.02)*pi)**.6,.052+a*.046,-.0075*(1-(2*b-1)**2)*sin(a*pi)**.7+.002),10,8,'steel:d5dadb',both=True,thick=.0008);p.tube([(0,.054,.002),(0,.030,.004),(0,-.030,.003),(0,-.072,-.004)],lambda t:.0022+.0016*t,'steel:d5dadb',8)
@prop
def napkin(p):
 for k in range(3):p.sheet(lambda a,b,k=k:((a-.5)*.082,(b-.5)*.078,.0012*k+.0018*sin(a*9+k)*sin(b*7)),10,10,'paper:f7f4ec',both=True)
# ---- to drink. The mouth is at +y.
@prop
def cup_tea(p):
 p.lathe(0,0,0,[(0,-.042),(.0225,-.042),(.0235,-.038),(.0245,.0),(.0295,.040),(.0302,.043),(.0285,.043),(.0232,.0),(.0218,-.034),(0,-.035)],'glass:dfe9e6',30)
 for k in range(12):a=tau*k/12;p.tube([(sin(a)*.0238,-.036,cos(a)*.0238),(sin(a)*.0254,.004,cos(a)*.0254)],.0008,'glass:eef4f2',4)
@prop
def fill_tea(p):p.lathe(0,0,0,[(0,-.0345),(.0215,-.0335),(.0228,.0),(.0252,.022),(0,.022)],'milk:b0713a/.35',28);[p.ball(cos(k*2.4)*.018,.0223,sin(k*2.4)*.018,.0018+.0006*(k%3),.0008,.0018,'milk:dcb184',6,4) for k in range(14)]
@prop
def cup_coffee(p):
 p.lathe(0,0,0,[(0,-.046),(.030,-.046),(.035,-.042),(.0385,-.020),(.0395,.042),(.0385,.045),(.0365,.043),(.0355,-.018),(.031,-.038),(0,-.040)],'clay:e9e3d6',36);p.tube([(.038,.026,0),(.056,.026,0),(.066,.010,0),(.062,-.014,0),(.050,-.026,0),(.038,-.026,0)],.0052,'clay:e9e3d6',10)
 p.lathe(0,0,0,[(.0398,-.012),(.0402,-.010),(.0404,.004),(.0400,.006)],'plain:1f6f6a',36)
@prop
def fill_coffee(p):p.lathe(0,0,0,[(0,-.0395),(.030,-.037),(.0352,-.018),(.0362,.030),(0,.030)],'milk:6a3d1e/.35',34);[p.tube([(cos(a+t*.5)*R,.0303,sin(a+t*.5)*R) for t in range(-2,3)],.0016,'milk:ecd6b4',5) for a,R in((.4,.010),(1.6,.014),(3.0,.011),(4.4,.015),(5.4,.007))]
def bottle(p,g,R=.0325,h=.105,neck=.013):
 p.lathe(0,0,0,[(0,-h+.004),(R*.70,-h),(R*.95,-h+.004),(R,-h+.014),(R,-.030),(R*.965,-.026),(R,-.022),(R,h*.42),(R*.78,h*.66),(neck*1.1,h*.86),(neck,h*.90),(neck,h*1.02),(neck*.86,h*1.02),(neck*.86,h*.90)],g,32)
 for k in range(3):p.tube([(cos(tau*j/26)*neck*1.03,h*.915+k*.0032,sin(tau*j/26)*neck*1.03) for j in range(26)],.0006,g,4,closed=True)
@prop
def drink_water(p):bottle(p,'glass:d6ecf2');p.lathe(0,0,0,[(.0329,-.012),(.0331,-.011),(.0331,.026),(.0329,.027)],'paper:2f7fae',32);p.lathe(0,0,0,[(.0333,.004),(.0333,.010)],'plain:f4f8f8',32);p.ball(0,.018,.0331,.006,.005,.0006,'plain:f4f8f8',10,6)
@prop
def fill_water(p):p.lathe(0,0,0,[(0,-.100),(.0220,-.103),(.0305,-.098),(.0312,-.090),(.0312,.030),(0,.030)],'glass:a9d3e4',30)
@prop
def drink_juice(p):bottle(p,'glass:f0d9da',.0285,.088,.0115);p.lathe(0,0,0,[(.0289,-.030),(.0291,-.029),(.0291,.012),(.0289,.013)],'paper:f3e6cf',30);[p.ball(sin(a)*.0290,-.008,cos(a)*.0290,.0050,.0062,.0050,'plain:c22a4a',8,5) for a in(-.28,0,.28)]
@prop
def fill_juice(p):p.lathe(0,0,0,[(0,-.083),(.0190,-.086),(.0262,-.081),(.0272,-.074),(.0272,.028),(0,.028)],'milk:b3203f/.35',28)
@prop
def bottle_cap(p):
 p.cyl(0,0,0,.0152,.014,'plastic:2f7fae*',r=.0016,n=26)
 for k in range(26):a=tau*k/26;p.box(sin(a)*.0153,-.001,cos(a)*.0153,.0016,.010,.0012,'plastic:2f7fae*',r=0,ry=a)
# ---- packs. The shoulder straps are cut to each wearer by the game; here are the bodies, their pockets, zips and buckles.
def pack_(p,w,h,d,c,trim,pockets=1,lid=False,bottle_=False,belt=False,roll=False,web='twill:1d2022'):
 M=f'twill:{c}*';N=f'twill:{trim}'
 p.box(0,0,.010,w*.86,h*.90,.018,'cotton:2a2d30',r=.008,seg=2) # the padded back
 for e in(-1,1):
  for k in range(5):p.pad(e*w*.22,-h*.34+k*h*.17,-.001,w*.34,.014,h*.13,'cotton:34383b',n=5,rx=pi/2)
 soft(p,0,0,d/2+.012,w,h,d,M,back=.86,seed=1)
 if pockets:
  soft(p,0,-h*.17,d+.020,w*.80,h*.46,d*.42,M,ex=.36,ey=.30,back=.5,seed=2);y=h*.02;zip_(p,[(-w*.34,y-.026,d*1.13),(-w*.27,y,d*1.175),(0,y+.008,d*1.20),(w*.27,y,d*1.175),(w*.34,y-.026,d*1.13)],1)
  p.box(0,-h*.17,d*1.245+.014,w*.20,.026,.003,'leather:6a4028',r=.002);stitch(p,[(-w*.09,-h*.17+.010,d*1.245+.0165),(w*.09,-h*.17+.010,d*1.245+.0165)])
 if pockets>1:soft(p,0,h*.24,d+.012,w*.70,h*.24,d*.22,N,ex=.34,ey=.30,back=.4,seed=3);zip_(p,[(-w*.28,h*.33,d*1.065),(0,h*.345,d*1.105),(w*.28,h*.33,d*1.065)],0)
 if not lid:zip_(p,[(-w*.485,h*.10,d*.56),(-w*.46,h*.33,d*.58),(-w*.32,h*.45,d*.60),(0,h*.492,d*.60),(w*.32,h*.45,d*.60),(w*.46,h*.33,d*.58),(w*.485,h*.10,d*.56)],2)
 for e in(-1,1): # side pockets with an elastic hem
  p.sheet(lambda a,b,e=e:(e*(w*.50+.020*sin(a*pi)*(1-.25*b)),-h*.45+b*h*.34+.004*sin(a*9),.030+a*(d-.020)),10,6,N,both=True,thick=.0015);p.tube([(e*(w*.50+.0165*sin(a*pi)),-h*.45+h*.34+.004*sin(a*9),.030+a*(d-.020)) for a in [k/10 for k in range(11)]],.0032,'twill:15171a',6)
  for y in((.12,-.02) if h>.44 else (.10,)):band(p,[(e*w*.46,y*h/.45,.022),(e*(w*.51),y*h/.45,d*.45),(e*w*.44,y*h/.45,d*.98)],.018,.0022,web,out=(e,0,0),n=4);p.box(e*w*.512,y*h/.45,d*.60,.006,.024,.022,BLACK,r=.002)
 band(p,[(-.045,h*.46,.016),(-.030,h*.46+.034,.018),(.030,h*.46+.034,.018),(.045,h*.46,.016)],.022,.0050,web,out=(0,0,1),n=5)
 if lid:
  soft(p,0,h*.50,d*.52+.012,w*1.02,h*.20,d*1.16,N,ex=.36,ey=.40,seed=5);zip_(p,[(-w*.36,h*.50,d*1.115),(0,h*.505,d*1.14),(w*.36,h*.50,d*1.115)],0)
  for e in(-1,1):band(p,[(e*w*.24,h*.46,d*1.13),(e*w*.24,h*.30,d*1.17),(e*w*.24,h*.12,d*1.23)],.020,.0024,web,n=4);buckle(p,e*w*.24,h*.27,d*1.19)
 if roll:
  p.tube([(-w*.52,-h*.56,d*.60),(w*.52,-h*.56,d*.60)],.062,'twill:3d5a6a',20);[p.tube([(e*w*.5201,-h*.56+cos(a)*r,d*.60+sin(a)*r) for a,r in [(k*.5,.004+k*.0013) for k in range(42)]],.0016,'plain:20343f',4) for e in(-1,1)]
  for e in(-1,1):band(p,[(e*w*.27,-h*.56+cos(a)*.064,d*.60+sin(a)*.064) for a in [tau*k/16 for k in range(17)]],.022,.0024,web,out=(0,.6,.8))
 if bottle_:
  with p.at(w*.545,-h*.19,d*.52):p.lathe(0,0,0,[(0,-.10),(.030,-.10),(.033,-.095),(.033,.060),(.026,.082),(.016,.090),(.016,.094)],'enamel:c9672a',24);p.cyl(0,.106,0,.019,.026,BLACK,r=.003,n=20);p.tube([(-.012,.118,0),(0,.134,0),(.012,.118,0)],.0025,BLACK,6)
 if belt:
  for e in(-1,1):p.pad(e*(w*.50+.02),-h*.40,-.030,.075,.022,.090,'cotton:2a2d30',n=6,rz=pi/2,ry=-e*.4)
@prop
def pack_day(p):pack_(p,.285,.430,.140,'2f4858','26333c')
@prop
def pack_travel(p):pack_(p,.320,.520,.185,'5a4a38','3d342a',pockets=2)
@prop
def pack_trek(p):pack_(p,.310,.600,.190,'b4551f','2c3236',pockets=1,lid=True,bottle_=True,belt=True,roll=True)
@prop
def pack_sling(p): # worn across the body, low on the back
 soft(p,0,0,.045,.300,.200,.080,'twill:6a5a78*',back=.8,seed=1);soft(p,0,-.020,.088,.240,.120,.030,'twill:55486a',ex=.34,ey=.3,back=.3,seed=2);zip_(p,[(-.135,.052,.076),(0,.074,.084),(.135,.052,.076)],1);zip_(p,[(-.100,.024,.100),(0,.030,.106),(.100,.024,.100)],0)
 p.box(.06,-.034,.105,.036,.020,.002,'leather:6a4028',r=.002)
 for e in(-1,1):p.tube([(e*.146+cos(tau*k/12)*.010,.060+sin(tau*k/12)*.012,.040) for k in range(12)],.0022,STEEL,6,closed=True)
# ---- more from the stalls: roast corn, a buttered bun, and what goes into the steel bowl and the leaf plate
@prop
def food_corn(p): # a cob from the coals, the husk folded back to hold it by; eaten from the top
 p.lathe(0,0,0,[(0,-.050),(.017,-.048),(.021,-.030),(.0215,.010),(.018,.050),(.010,.074),(0,.080)],'milk:d9a53a',18)
 for i in range(17):
  y=-.030+i*.0063;R=.0215 if y<.012 else .0215-(y-.012)**1.25*.19;n=14
  for k in range(n):
   a=tau*k/n+(i%2)*.06;c=('fried:e0ad3e','fried:c98a2c','fried:3a2414','fried:e6bb55')[(k*7+i*3)%4 if (sin(a*2+i*.3)>.1) else (k+i)%2*3];p.ball(cos(a)*R,y,sin(a)*R,.0042,.0031,.0040,c,6,4,ry=-a)
 for k in range(5):
  a=tau*k/5;p.sheet(lambda u,v:(cos(a+(v-.5)*1.1)*(.022+.010*u*u),-.034-u*.050,sin(a+(v-.5)*1.1)*(.022+.010*u*u)),6,5,'cotton:a9b06a',both=True)
@prop
def food_bun(p):
 p.lathe(0,0,0,[(0,-.021),(.036,-.020),(.043,-.012),(.0435,-.003),(.042,-.0015),(0,-.0015)],'fried:d9a35c',30);p.lathe(0,0,0,[(0,.0015),(.041,.0015),(.0445,.006),(.043,.018),(.031,.028),(.014,.0325),(0,.033)],'fried:a8622c/.6',30)
 p.lathe(0,0,0,[(0,-.0025),(.0425,-.0022),(.0445,0),(.0425,.0022),(0,.0025)],'milk:f4e3a4/.6',30,wave=lambda a:.03*sin(a*7))
@prop
def fill_soup(p): # thukpa: broth, noodles and greens
 p.lathe(0,0,0,[(.0565,.007),(.030,.0078),(0,.0080)],'milk:b5702c/.25',30)
 for k in range(11):
  a0=p.rng.random()*tau;r0=.010+p.rng.random()*.030;p.tube([(cos(a0+t*.22)*(r0+.006*sin(t*.9+k)),.0082+.0022*sin(t*.7+k*2),sin(a0+t*.22)*(r0+.006*sin(t*.9+k))) for t in range(18)],.0014,'milk:efd9a0',5)
 for k in range(14):a=p.rng.random()*tau;r=.044*math.sqrt(p.rng.random());p.box(cos(a)*r,.0095,sin(a)*r,.008,.0014,.005,('cotton:4d7f35','milk:d0632c','cotton:6f9a48')[k%3],r=.0006,ry=p.rng.random()*3)
@prop
def fill_noodles(p):
 for k in range(34):
  a0=p.rng.random()*tau;r0=.004+p.rng.random()*.038;h=.006+.016*(1-(r0/.045)**2);p.tube([(cos(a0+t*.3)*(r0+.005*sin(t*1.1+k)),h+.0026*sin(t*.8+k*1.7),sin(a0+t*.3)*(r0+.005*sin(t*1.1+k))) for t in range(16)],.0017,('milk:e8b754','milk:dba541')[k%2],5)
 for k in range(18):a=p.rng.random()*tau;r=.036*math.sqrt(p.rng.random());p.box(cos(a)*r,.022-.010*(r/.036)**2,sin(a)*r,.007,.003,.004,('cotton:4d7f35','milk:d0632c','milk:b8322a')[k%3],r=.0008,ry=p.rng.random()*3)
def momo(p,x,y,z,k=1):
 p.lathe(x,y,z,[(0,0),(.013*k,.0005),(.0185*k,.006*k),(.0165*k,.013*k),(.009*k,.0185*k),(.003*k,.021*k),(0,.0215*k)],'milk:efe2c4/.8',24,wave=lambda a:.07*sin(a*9))
@prop
def fill_momo(p):
 for i,(x,z) in enumerate(((-.040,-.014),(-.012,-.040),(-.006,.004),(-.034,.026),(.004,.044))):momo(p,x,-.004,z)
 p.lathe(.042,-.005,-.004,[(0,0),(.018,.001),(.022,.012),(.0235,.013),(.021,.010),(.016,.004),(0,.0035)],'steel:cdd2d3',22);p.lathe(.042,.004,-.004,[(.019,0),(.008,.001),(0,.001)],'milk:b3261a/.35',18)
@prop
def morsel_momo(p):momo(p,0,-.004,0,.92)
# ---- everyday things
@prop
def life_brush(p): # a toothbrush, held like a spoon, bristles towards the mouth
 p.tube([(0,-.074,-.001),(.0006,-.040,.002),(0,.000,.0032),(-.0004,.034,.0018),(0,.060,.0010)],lambda t:.0050-.0022*t+.0012*sin(t*pi*3)**2,'plastic:2f8a86',12);p.box(0,.0745,.0010,.0112,.032,.0042,'plastic:f2f1ec',r=.0018,seg=3)
 for i in range(4):
  for j in range(9):p.cyl((i-1.5)*.0025,.0610+j*.0034,.0078,.00105,.0104,'cotton:'+('58b5c9' if i in(1,2) and 2<j<7 else 'f6f8f8'),r=0,n=7,rx=pi/2)
 for k in range(5):p.box(0,-.050+k*.0080,-.0036,.0056,.0034,.0012,'plastic:e9f3f2',r=.0005)
@prop
def shop_bag(p): # a cloth bag hung from a closed hand: up is +x, ahead is +y
 r=random.Random(5);ph=[r.random()*9 for _ in range(6)]
 def side(a,b):
  t=a*tau;q=abs(cos(t))**.42*(1 if cos(t)>0 else -1),abs(sin(t))**.55*(1 if sin(t)>0 else -1);full=.55+.45*sin(min(1,(1-b)*1.25)*pi/2);w=.150*(.94+.06*full);d=(.022+.060*sin(min(1,(1-b)*1.05)*pi*.62));n=.0042*(sin(t*3+ph[0]+b*7)*sin(b*9+ph[1])+.5*sin(t*7+b*13+ph[2]))
  return (-.560+b*.340+.004*sin(t*2+ph[3])*b,q[0]*(w+n),q[1]*(d+n))
 p.sheet(side,72,26,'cotton:d9c79c',both=True,closed=True);p.sheet(lambda a,b:(-.560-.010*sin(a*pi)*sin(b*pi),(a-.5)*.270,(b-.5)*.120),14,8,'cotton:d9c79c',both=True)
 p.tube([side(k/72,1.0) for k in range(72)],.0030,'cotton:c4b083',6,closed=True)
 for s in(-1,1):p.tube([(-.226,-.070,s*.021),(-.150,-.058,s*.016),(-.060,-.030,s*.008),(-.006,-.012,s*.003),(.004,.004,0),(-.006,.020,s*.003),(-.060,.036,s*.008),(-.150,.060,s*.016),(-.226,.070,s*.021)],.0056,'cotton:b99f63',8)
 p.sheet(lambda a,b:(-.470+b*.130,(a-.5)*.150,-.0855-.004*sin(a*pi)),12,10,'cotton:2f6b62',both=True);p.box(-.200,.040,.004,.075,.050,.030,'paper:efe6d2',r=.006,rz=.2);p.cyl(-.205,-.045,0,.020,.085,'glass:b7413a',r=.004,n=20,rz=pi/2)
@prop
def shop_basket(p): # a wire basket on one looped handle, hung from a closed hand like the bag
 W=.200;D=.130;top=-.170;bot=-.360;C='steel:c9cfd0'
 ring=lambda x,w,d:[(x,cy*(w-.03)+cos(a)*.03,cz*(d-.03)+sin(a)*.03) for cy,cz,a0 in((1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,pi*1.5)) for a in [a0+k*pi/10 for k in range(6)]]
 for k in range(7):t=k/6;p.tube(ring(top+(bot-top)*t,W*(1-.13*t),D*(1-.13*t)),.0036 if k==0 else .0017,C,7,closed=True)
 for k in range(-7,8):
  u=k/7.6;p.tube([(top,u*W,D),(bot,u*W*.87,D*.87),(bot,u*W*.87,-D*.87),(top,u*W,-D)],.0015,C,6)
 for k in range(-4,5):
  u=k/4.7;p.tube([(top,W,u*D),(bot,W*.87,u*D*.87),(bot,-W*.87,u*D*.87),(top,-W,u*D)],.0015,C,6)
 p.tube([(top,-W,0),(-.120,-W*.98,0),(-.035,-W*.62,0),(-.004,-.050,0),(-.004,.050,0),(-.035,W*.62,0),(-.120,W*.98,0),(top,W,0)],.0030,C,8);p.tube([(-.003,-.055,0),(0,0,0),(-.003,.055,0)],.0110,'plastic:b5312b',14)
 p.box(top+.001,0,D+.002,.030,.120,.003,'plastic:b5312b',r=.001)
@prop
def gym_frame(p): # a pull-up frame of welded pipe; the bar is 2.13 m up along x, the user faces -z
 G='enamel:3f6a52/1.4';W=.78;H=2.16
 for s in(-1,1):
  p.tube([(s*W,0,0),(s*W,H-.10,0),(s*(W-.03),H-.03,0),(s*(W-.10),H,0)],.0290,G,16)
  p.tube([(s*W,.05,-.42),(s*W,.10,-.36),(s*W,.92,0)],.0190,G,12);p.tube([(s*W,.05,.42),(s*W,.10,.36),(s*W,.92,0)],.0190,G,12)
  for z in(-.44,0,.44):p.box(s*W,.012,z,.15,.024,.15,'cement:9c9a92/1.6',r=.006);[p.cyl(s*W+a*.052,.028,z+b*.052,.008,.012,STEEL,r=.002,n=6) for a in(-1,1) for b in(-1,1)]
  p.tube([(s*W,.05,-.44),(s*W,.05,.44)],.0160,G,10)
 p.tube([(-(W-.10),H,0),(W-.10,H,0)],.0180,'steel:9aa0a2',18)
 for s in(-1,1):p.cyl(s*.27,H,0,.0205,.15,RUB,r=.004,n=18,rz=pi/2);p.ball(s*(W-.10),H,0,.031,.031,.031,G,12,8)
 p.box(0,1.66,.0,0.001,.001,.001,G,r=0)
@prop
def gym_mat(p): # a worn rubber mat, 1.9 by 0.72 m, rolled a little at the far end
 r=random.Random(3)
 p.sheet(lambda a,b:((a-.5)*.72,.010+.004*sin(a*9+b*7)*sin(b*13)+.030*max(0,(b-.95)/.05)**2,(b-.5)*1.90),22,60,'cloth:3a4a6b',both=True)
 for s in(-1,1):p.tube([(s*.352,.014+.004*sin(k*.9),-.94+k*.0627) for k in range(30)],.0042,'cloth:c98b3b',6)

