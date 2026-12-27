# Counters, shelves, sweets and everything the shops sell. Labels are the invented ones on the label sheet.
from shape import *
from props_home import TEAK,DARK,BRASS,IRON,CHROME,WHITE,knob,panel,pot,leaf
S={}
def prop(f):S[f.__name__]=f;return f
STEEL='steel:c4c9ca'
# ---- shop fittings; fronts face +z, one unit is stretched a little to fit
@prop
def counter_unit(p): # 0.6 m of panelled counter
 p.box(0,.5,-.02,.598,.98,.5,'teak:6a452c*',r=.003,seg=1);p.box(0,.05,.0,.6,.1,.5,DARK,r=.003,seg=1);p.box(0,.95,.236,.6,.07,.022,'teak:6a452c*',r=.005)
 for e in(-1,1):p.box(e*.265,.53,.238,.07,.8,.018,'teak:6a452c*',r=.004)
 p.box(0,.155,.238,.47,.07,.018,'teak:6a452c*',r=.004);p.box(0,.55,.232,.46,.7,.012,'teak:6a452c*',r=.001,seg=1);p.box(0,.55,.24,.36,.6,.014,'teak:6a452c*',r=.009,seg=2)
@prop
def counter_top(p):p.box(0,0,0,1,.036,.66,'teak:a9794c*',r=.012,seg=3)
@prop
def counter_stone(p):p.box(0,0,0,1,.034,.68,'marble:e9e4da',r=.01,seg=3)
@prop
def shelf_bay(p): # a metre of wall shelving over cupboards, 2.3 m high
 for e in(-1,1):p.box(e*.488,1.15,0,.024,2.3,.36,DARK,r=.003,seg=1)
 for y in(1.03,1.53,2.03):p.box(0,y,.0,.955,.028,.35,'teak:7a5236',r=.004);p.box(0,y-.018,.17,.955,.03,.012,DARK,r=.003,seg=1)
 p.box(0,1.62,-.172,.96,1.32,.01,'teak:5b3d2a',r=0);p.box(0,.45,.02,.955,.9,.38,DARK,r=.002,seg=1);p.box(0,.905,.03,1.0,.03,.44,'teak:8a5a36',r=.007);p.box(0,2.3,.01,1.0,.05,.4,DARK,r=.012)
 for e in(-1,1):panel(p,e*.239,.47,.215,.465,.8,'teak:7a5236','teak:8a6040',rail=.06);knob(p,e*.045,.52,.226,.011)
@prop
def rack_bay(p): # a metre of open rack, four boards
 for e in(-1,1):
  for z in(-1,1):p.box(e*.485,1.08,z*.155,.028,2.16,.028,IRON,r=.003,seg=1)
 for y in(.535,1.035,1.535,2.035):p.box(0,y,0,.965,.026,.35,'pine:b08050',r=.004);p.box(0,y-.012,.176,.965,.04,.01,'enamel:8a9698',r=.002,seg=1)
@prop
def display_bench(p): # 0.6 m of the sloping bench behind the window
 p.box(0,.42,0,.598,.82,.48,'teak:7a5236*',r=.003,seg=1);p.box(0,.845,0,.6,.034,.54,'teak:a9794c',r=.008,seg=2);p.box(0,.43,.236,.44,.6,.014,'teak:7a5236*',r=.008)
@prop
def counter_sweet(p): # 1.2 m of steel counter with a curved glass front, lit shelves and a sliding back. Glass faces +z.
 p.box(0,.34,-.03,1.196,.66,.62,'steel:c9cdce/1.3',r=.006);p.box(0,.045,-.02,1.17,.09,.58,IRON,r=.002,seg=1);p.box(0,.36,.284,1.1,.46,.008,'enamel:8d2038*',r=.003,seg=1);p.box(0,.36,.2885,.8,.004,.004,BRASS,r=0)
 for y in(.17,.55):p.box(0,y,.286,1.12,.012,.01,BRASS,r=.003,seg=1)
 p.box(0,.685,-.02,1.2,.03,.66,'steel:d3d7d8',r=.006);p.box(0,1.31,-.17,1.2,.035,.36,'marble:efe9df',r=.008,seg=3)
 for y,d in((.965,.40),(1.13,.30)):p.box(0,y,-.10-.0*(1),1.17,.008,d,'glass:cfe2e0',r=0);p.box(0,y,-.10+d/2,1.17,.014,.012,STEEL,r=.002,seg=1)
 f=lambda b:(.70+.61*sin(b*pi/2),.29-.29*(1-cos(b*pi/2))**1.15);p.sheet(lambda a,b:((a-.5)*1.18,)+f(b),1,10,'glass:d8e8e6')
 for e in(-1,1):
  p.tube([(e*.594,)+f(b/8) for b in range(9)],.007,STEEL,6,cap=False);p.box(e*.594,1.0,-.33,.012,.6,.02,STEEL,r=.002,seg=1);p.sheet(lambda a,b,e=e:(e*.592,.70+.6*b,-.32+a*(.32+f(math.asin(min(1,b))*2/pi)[1])),1,6,'glass:d8e8e6')
 for k in(0,1):p.box(-.29+.58*k,1.0,-.325-.012*k,.6,.59,.005,'glass:cfe0de',r=0);p.box(-.29+.58*k+(.26 if k else -.26),1.0,-.335-.012*k,.02,.12,.012,CHROME,r=.004)
 p.box(0,1.285,-.01,1.14,.014,.022,'glow:ffe9c4',r=.004)
# ---- sweets, made one by one. Trays are 0.34 x 0.30 m with a rolled rim.
def tray(p,w=.34,d=.30):
 p.box(0,.004,0,w-.02,.004,d-.02,STEEL,r=.001,seg=1)
 ring=[(-w/2+.012,-d/2+.012),(w/2-.012,-d/2+.012),(w/2-.012,d/2-.012),(-w/2+.012,d/2-.012)];V=[];F=[]
 for y,k in((.004,0),(.026,.008),(.028,.014)):V+=[(x+(k if x>0 else -k),y,z+(k if z>0 else -k)) for x,z in ring]
 for r in(0,1):
  for i in range(4):j=(i+1)%4;F+=[[r*4+j,r*4+i,r*4+4+i,r*4+4+j],[r*4+i,r*4+j,r*4+4+j,r*4+4+i]]
 p.add(V,F,STEEL)
def rows(p,nx,nz,w,d,f,jit=.0025):
 for i in range(nx):
  for j in range(nz):f(-w/2+(i+.5)*w/nx+(p.rng.random()-.5)*jit*2,-d/2+(j+.5)*d/nz+(p.rng.random()-.5)*jit*2,i*nz+j)
@prop
def tray_bal(p): # brown fudge rolled in white sugar pearls
 tray(p)
 def one(x,z,i,y=.008):
  a=(p.rng.random()-.5)*.25;p.box(x,y+.013,z,.036,.026,.026,'milk:4a2413/.8',r=.005,seg=2,ry=a)
  for k in range(26):
   s=k%6;u=(p.rng.random()-.5)*.95;v=(p.rng.random()-.5)*.95;q=[(u*.036,.0265,v*.026),(u*.036,v*.024+.013,.0135),(.0185,u*.024+.013,v*.026),(u*.036,.0265,v*.026),(u*.036,v*.024+.013,-.0135),(-.0185,u*.024+.013,v*.026)][s]
   c,sn=cos(a),sin(a);X=q[0]*c+q[2]*sn;Z=-q[0]*sn+q[2]*c;p.ball(x+X,y+q[1],z+Z,.0026,.0026,.0026,'sugar:f8f4ea',4,3)
 rows(p,6,6,.28,.24,one);rows(p,3,2,.14,.08,lambda x,z,i:one(x,z,i,.035))
@prop
def tray_singori(p): # khoya in a folded maalu leaf cone
 tray(p)
 def one(x,z,i):
  p.lathe(x,.021,z,[(0,-.042),(.006,-.036),(.019,.03),(.0195,.034),(.017,.034),(0,.03)],'plain:%s'%['5c7a35','6d8a3f','4d6b2e'][i%3],9,rx=pi/2,ry=.1*(i%3-1));p.ball(x+.0,.021,z+.034,.0165,.0165,.010,'milk:e6cfa0',9,5)
 rows(p,7,3,.30,.27,one)
@prop
def tray_laddu(p):
 tray(p)
 for y in range(3):
  n=5-y
  for i in range(n):
   for j in range(max(1,n-1)):
    r=.0275;x=(i-(n-1)/2)*.057;z=(j-(max(1,n-1)-1)/2)*.057;p.lathe(x,.034+y*.045,z,[(sin(pi*k/7)*r,-cos(pi*k/7)*r) for k in range(8)],'fried:dd8f22',11,wave=lambda a,q=p.rng.random()*6:.03*sin(a*5+q))
    p.box(x+.006,.034+y*.045+.0265,z,.010,.003,.003,'plain:7fa04a',r=.001,seg=1,ry=i+j) if y==2 or i in(0,n-1) else None
def diamonds(p,c,h,leafy,nut=None):
 tray(p)
 for i in range(7):
  for j in range(5):
   x=-.132+i*.04+(j%2)*.02;z=-.104+j*.05
   if x>.14:continue
   o=[(0,-.026),(.0195,0),(0,.026),(-.0195,0)];y=.006
   for k in range(2 if j%3 else 3):
    p.slab(x+(p.rng.random()-.5)*.003,y+h/2,z,o,h,c,r=.0015,ry=(p.rng.random()-.5)*.08);y+=h+.0006
   if leafy:p.box(x,y+.0004,z,.014,.0006,.02,'steel:e9edee/.6',r=0,ry=.3*(j%3))
   if nut:p.ball(x,y+.001,z,.004,.0018,.006,'fried:'+nut,6,3)
@prop
def tray_katli(p):diamonds(p,'milk:e9d9b4',.007,True)
@prop
def tray_barfi(p):
 tray(p);r=p.rng
 def one(x,z,i,y=.007):
  p.box(x,y+.011,z,.041,.022,.036,'milk:%s'%('efe2c2' if i%2 else 'eedcb6'),r=.003,seg=2,ry=(r.random()-.5)*.1);p.box(x,y+.0226,z,.024,.0006,.02,'steel:e9edee/.6',r=0,ry=r.random());[p.box(x+(r.random()-.5)*.03,y+.0232,z+(r.random()-.5)*.026,.006,.002,.003,'plain:7c9a45',r=.0008,seg=1,ry=r.random()*3) for _ in range(2)]
 rows(p,6,6,.29,.25,one);rows(p,3,4,.14,.16,lambda x,z,i:one(x,z,i+1,.0305))
@prop
def tray_choco(p):
 tray(p)
 def one(x,z,i,y=.007):p.box(x,y+.008,z,.041,.016,.036,'milk:efe0c0',r=.002,seg=1);p.box(x,y+.0195,z,.041,.008,.036,'milk:4d2817/.7',r=.002,seg=2)
 rows(p,6,6,.29,.25,one);rows(p,3,4,.14,.16,lambda x,z,i:one(x,z,i+1,.031))
@prop
def tray_jalebi(p):
 tray(p)
 for i in range(10):
  x=-.105+(i%4)*.07;z=-.075+(i//4)*.075;y=.014+.012*(i%2)+(.018 if i>7 else 0);r=p.rng.random()*6;pts=[]
  for k in range(34):t=k/33;a=t*tau*2.6+r;R=.006+.030*t+.003*sin(a*3);pts.append((x+sin(a)*R,y+.003*sin(k*1.7),z+cos(a)*R))
  p.tube(pts,.0048,'fried:e8821a/.45',6);p.tube([(x-.03,y+.004,z+.008),(x+.002,y+.008,z-.004),(x+.031,y+.004,z+.002)],.0046,'fried:e8821a/.45',6)
def bowl(p,R=.15,h=.085):p.lathe(0,0,0,[(0,0),(R*.62,0),(R*.8,.012),(R*.96,h*.8),(R,h),(R*1.03,h+.002),(R*1.03,h+.005),(R*.97,h+.003),(R*.93,h*.8),(R*.76,.018),(0,.006)],STEEL,34)
@prop
def bowl_gulab(p):
 bowl(p);p.cyl(0,.056,0,.135,.004,'enamel:7a3a12/.35',n=30,r=0)
 for i in range(22):a=i*2.39996;r=.026*math.sqrt(i+.3);p.ball(sin(a)*r,.062+.004*(i%3),cos(a)*r,.0245,.023,.0245,'milk:%s/.4'%['5a2411','6b2d15','4f1f0f'][i%3],12,7)
@prop
def bowl_rasgulla(p):
 bowl(p);p.cyl(0,.058,0,.137,.004,'enamel:dfe6df/.2',n=30,r=0)
 for i in range(20):a=i*2.39996;r=.027*math.sqrt(i+.3);p.ball(sin(a)*r,.062+.004*(i%3),cos(a)*r,.025,.022,.025,'milk:f7f3ea',12,7)
def samosa_shape(p,x,y,z,ry,k=1,rx=0):
 V=[];n=10;R=.034*k;H=.052*k;F=[]
 for r,h,f in((0,H,0),(.45,H*.62,.10),(.86,H*.22,.16),(1,.006,.10),(.9,0,0)):
  for i in range(n):a=tau*i/n;c=.84+.24*cos(3*a);V.append((sin(a)*R*r*c,h,cos(a)*R*r*c))
 for q in range(4):
  for i in range(n):j=(i+1)%n;F.append([q*n+i,(q+1)*n+i,(q+1)*n+j,q*n+j] if q else [i,n+i,n+j])
 F.append([4*n+i for i in range(n)][::-1])
 with p.at(x,y,z,ry,rx):p.add(V,F,'fried:c98336');p.tube([(sin(t)*R*1.13,.004,cos(t)*R*1.13) for t in(-.55,-.2,.2,.55)],.004*k,'fried:b8732c',5)
@prop
def samosa(p):samosa_shape(p,0,0,0,0)
@prop
def tray_samosa(p):
 tray(p,.38,.32);rows(p,4,3,.34,.28,lambda x,z,i:samosa_shape(p,x,.007,z,i*2.1));rows(p,3,2,.22,.16,lambda x,z,i:samosa_shape(p,x,.043,z,i*1.7+1,rx=.12));samosa_shape(p,.01,.08,0,2)
@prop
def tray_kachori(p):
 tray(p,.38,.32)
 def one(x,z,i,y=.008):p.lathe(x,y,z,[(0,0),(.028,.002),(.036,.011),(.033,.02),(.018,.027),(0,.028)],'fried:c98a3f',14,wave=lambda a,q=i:.03*sin(a*4+q))
 rows(p,5,4,.35,.29,one);rows(p,3,3,.2,.2,lambda x,z,i:one(x,z,i,.032))
@prop
def tray_peda(p):
 tray(p)
 def one(x,z,i,y=.007):p.lathe(x,y,z,[(0,0),(.018,0),(.0225,.006),(.0215,.013),(.014,.016),(.006,.0135),(0,.0135)],'milk:dcb377',13);p.ball(x,y+.0145,z,.004,.0015,.004,'plain:7c9a45',5,3)
 rows(p,6,5,.30,.255,one);rows(p,4,3,.19,.15,lambda x,z,i:one(x,z,i,.0235))
@prop
def tray_pastry(p):
 tray(p,.4,.3)
 for i in range(8):x=-.15+(i%4)*.1;z=-.065+(i//4)*.13;p.box(x,.02,z,.075,.022,.10,'fried:%s'%('d9a45a' if i%2 else '6b3a22'),r=.004);p.box(x,.036,z,.075,.012,.10,'sugar:f4ead6',r=.004);p.box(x,.052,z,.075,.02,.10,'fried:%s'%('d9a45a' if i%2 else '6b3a22'),r=.004);p.ball(x,.071,z,.012,.013,.012,'milk:fbf4e6',8,5);p.ball(x,.085,z,.007,.007,.007,'enamel:b5282a',7,4)
@prop
def tray_bun(p):tray(p,.4,.3);rows(p,4,3,.36,.26,lambda x,z,i:p.ball(x,.036,z,.042,.034,.040,'fried:%s'%['c07d33','b87530','c98a40'][i%3],13,7),.004)
@prop
def tray_steel(p):tray(p)
def heap(p,R,h,c,n,s,seed=0,y=0):
 p.lathe(0,y,0,[(R,0),(R*.8,h*.45),(R*.4,h*.85),(0,h)],c,18,wave=lambda a:.03*sin(a*5+seed))
 for i in range(n):a=i*2.4;r=R*.93*math.sqrt((i+.5)/n);yy=y+h*(1-(r/R)**1.3)+s*.2;p.ball(sin(a)*r,yy,cos(a)*r,s,s*.6,s*1.4,c,5,3,ry=i)
@prop
def jar_namkeen(p):
 p.lathe(0,0,0,[(0,.006),(.076,.006),(.08,.02),(.08,.17),(.05,.185),(0,.19)],'fried:dca03a*',22);p.lathe(0,0,0,[(0,0),(.082,0),(.086,.008),(.086,.225),(.07,.245),(.07,.255),(.067,.255),(.067,.243),(.083,.223),(.083,.01),(0,.004)],'glass:e8efec',24);p.cyl(0,.268,0,.076,.03,'plastic:a8322a',n=26,r=.006);p.label(0,.12,.0865,.09,.09,3,bend=.0865)
@prop
def sweetbox(p):p.box(0,.028,0,.21,.05,.15,'paper:8d2038',r=.003,seg=1);p.box(0,.044,0,.216,.026,.156,'paper:8d2038',r=.003,seg=1);p.label(0,.0576,0,.20,.144,1,rx=-pi/2);p.label(0,.028,.0784,.2,.04,1);p.box(.06,.0579,0,.014,.0008,.157,BRASS,r=0)
@prop
def sweetbox_b(p):p.box(0,.028,0,.21,.05,.15,'paper:e9d5a0',r=.003,seg=1);p.box(0,.044,0,.216,.026,.156,'paper:e9d5a0',r=.003,seg=1);p.label(0,.0576,0,.20,.144,0,rx=-pi/2);p.label(0,.03,.0784,.2,.045,0)
@prop
def sweetbox_stack(p):
 for i in range(5):
  with p.at((i%2)*.006,i*.058,0,ry=.04*(-1)**i):S['sweetbox' if i%2 else 'sweetbox_b'](p)
@prop
def scale(p):
 p.box(0,.045,0,.30,.07,.30,'enamel:d8dcdb',r=.012,seg=3);p.box(0,.043,.155,.24,.055,.02,'plastic:26292b',r=.004,rx=-.25);p.box(0,.045,.1665,.15,.03,.002,'glow:9fe08a',r=0,rx=-.25);p.cyl(0,.09,0,.03,.03,'steel:9aa0a2',n=16);p.box(0,.11,0,.27,.01,.24,'steel:cfd4d5',r=.004)
 for x in(-.12,.12):
  for z in(-.12,.12):p.cyl(x,.006,z,.014,.012,IRON,n=10)
@prop
def computer(p): # billing screen, keyboard and mouse. The screen faces +z.
 p.box(0,.27,0,.44,.27,.022,'plastic:1b1d1f',r=.007);p.box(0,.272,.0115,.418,.236,.001,'glow:4d7f92',r=0);p.box(-.09,.33,.0125,.2,.012,.0006,'glow:e6f0f0',r=0)
 for i in range(5):p.box(-.07,.30-i*.026,.0125,.24-.03*(i%3),.007,.0006,'glow:a9c6cc',r=0)
 p.box(.14,.24,.0125,.09,.1,.0006,'glow:d9a24a',r=0);p.box(0,.1,-.01,.04,.12,.014,'plastic:1b1d1f',r=.004);p.box(0,.006,0,.2,.012,.15,'plastic:1b1d1f',r=.005);p.box(0,.012,.2,.40,.016,.135,'plastic:2b2e30',r=.005)
 for i in range(5):
  for j in range(13):p.box(-.174+j*.029,.0225,.147+i*.026,.024,.008,.021,'plastic:%s'%('44484b' if i or j%4 else '5a5f62'),r=.002,seg=1)
 p.pad(.25,.016,.2,.055,.03,.095,'plastic:1f2123',n=5,puff=.4,flat=.8)
@prop
def printer_bill(p):p.box(0,.065,0,.14,.13,.18,'plastic:2a2d2f',r=.014,seg=3);p.box(0,.128,.03,.1,.008,.05,'plastic:17191a',r=.002);p.sheet(lambda a,b:((a-.5)*.078,.13+.09*b,.04+.03*b*b),1,6,'paper:f6f3ea',thick=.0008)
@prop
def till(p):
 p.box(0,.05,0,.38,.10,.36,'enamel:3a4043',r=.008);p.box(0,.05,.182,.34,.07,.006,'enamel:4d5558',r=.003);p.cyl(.12,.05,.187,.009,.006,CHROME,n=12,rx=pi/2);p.box(0,.15,-.01,.34,.10,.28,'plastic:d8d4c6',r=.016,seg=3,rx=.18)
 for i in range(4):
  for j in range(5):p.box(-.11+j*.045,.206+.0*i-.0085*i,-.08+i*.045,.034,.016,.032,'plastic:%s'%('b5432f' if j==4 else '5a6064'),r=.004,rx=.18)
 p.box(0,.26,-.13,.22,.07,.05,'plastic:2a2d2f',r=.01);p.box(0,.262,-.104,.17,.035,.001,'glow:7fd0c0',r=0)
@prop
def tongs(p):
 for e in(-1,1):p.tube([(0,.006,-.11),(e*.018,.007,-.02),(e*.012,.006,.09)],.0035,CHROME,6);p.box(e*.012,.006,.1,.018,.003,.035,CHROME,r=.001)
@prop
def bags_paper(p):
 for i in range(6):p.box(.002*(i%2),.003+i*.005,.003*(i%3),.2,.004,.27,'paper:c9a06a',r=.001,seg=1,ry=.02*(-1)**i)
# ---- packets, bottles and tins. (label, body colour)
def carton(p,w,h,d,cell,c,side=None):p.box(0,h/2,0,w,h,d,'paper:'+c,r=.0015,seg=1);p.label(0,h/2,d/2+.0006,w*.97,h*.97,cell);p.label(-w/2-.0006,h/2,0,d*.96,h*.97,side if side is not None else cell,ry=-pi/2)
@prop
def pack_tea(p):carton(p,.1,.15,.06,4,'f3f0e4')
@prop
def pack_biscuit(p):p.lathe(0,.034,0,[(0,-.09),(.030,-.09),(.032,-.084),(.032,.084),(.03,.09),(0,.09)],'plastic:d9812e',14,rz=pi/2);p.label(0,.034,.0325,.13,.052,10,bend=.0) if False else p.label(0,.05,.028,.12,.045,10,rx=-.6)
@prop
def pack_soap(p):[carton_at(p,0,i*.041,0,.10,.04,.065,9,'2b4a78') for i in range(3)]
def carton_at(p,x,y,z,*a):
 with p.at(x,y,z):carton(p,*a)
@prop
def pack_medicine(p):[carton_at(p,(i%2)*.004,i*.029,0,.13,.028,.07,7,'f4f7f6') for i in range(4)]
@prop
def pack_incense(p):[carton_at(p,-.03+i*.03,0,0,.028,.24,.028,14,'5a3f7a') for i in range(3)]
def pouch(p,w,h,cell,c):
 p.pad(0,h/2,0,w,.055,h,'plastic:%s/.5'%c,n=8,puff=.4,pinch=.0,rx=pi/2-.0);p.label(0,h*.5,.0292,w*.62,h*.56,cell);p.box(0,h-.004,0,w,.014,.003,'plastic:%s/.5'%c,r=.001,seg=1)
@prop
def pouch_masala(p):pouch(p,.11,.16,5,'c8442c')
@prop
def pouch_namkeen(p):pouch(p,.14,.20,3,'2f6d5a')
def bottle(p,R,h,c,cell,cap,neck=.4,glass=False,fill=None):
 q=[(0,0),(R*.94,0),(R,.006),(R,h*.62),(R*.9,h*.70),(R*neck,h*.84),(R*neck,h*.94),(0,h*.94)]
 p.lathe(0,0,0,q,c,18);p.cyl(0,h*.96,0,R*neck*1.12,h*.08,cap,n=16);p.label(0,h*.34,R+.0005,R*2.0,h*.42,cell,bend=R+.0005)
@prop
def bottle_oil(p):bottle(p,.042,.26,'enamel:c98a18/.8',6,'plastic:7a5a16')
@prop
def bottle_squash(p):bottle(p,.038,.27,'enamel:8a2436/.6',11,'plastic:4f6a20')
@prop
def bottle_syrup(p):bottle(p,.028,.15,'enamel:5a2c12/.7',8,'plastic:f0eee6')
@prop
def bottle_water(p):bottle(p,.036,.25,'enamel:bcd6de/.5',15,'plastic:3f7fa8')
@prop
def tin_ghee(p):p.cyl(0,.08,0,.058,.16,'steel:d2c8a0',n=24,r=.003);p.label(0,.08,.0586,.14,.125,2,bend=.0586);p.cyl(0,.162,0,.052,.006,'plastic:e9b23a',n=24)
def sack(p,c,seed):
 q=[(0,0),(.17,.0),(.215,.05),(.23,.22),(.215,.42),(.20,.50),(.225,.535),(.23,.55),(.21,.555),(.19,.51),(.0,.50)];p.lathe(0,0,0,q,'twill:b89a6a',26,wave=lambda a:.035*sin(a*3+seed)+.018*sin(a*7+seed*2));heap(p,.185,.10,c,60,.007,seed,y=.485);p.lathe(.06,.60,.03,[(0,0),(.03,0),(.034,.07),(.031,.07),(.027,.004),(0,.004)],CHROME,14,rx=.9)
@prop
def sack_rice(p):sack(p,'sugar:efe6d2',1)
@prop
def sack_dal(p):sack(p,'fried:e0a63a',2)
@prop
def sack_rajma(p):sack(p,'plain:6e2a22',3)
@prop
def sack_chilli(p):
 sack(p,'plain:a8241c',4)
 for i in range(26):a=i*2.4;r=.16*math.sqrt(i/26);p.tube([(sin(a)*r,.56-r*.3,cos(a)*r),(sin(a)*r+.03*sin(i),.57-r*.3,cos(a)*r+.03*cos(i)),(sin(a)*r+.05*sin(i*1.1),.555-r*.3,cos(a)*r+.05*cos(i*1.1))],lambda t:.006*(1.1-t),'enamel:b5241a',5)
# ---- wool
def fold(p,h,c,k=.012,w=.32,d=.26):p.box(0,h/2,0,w,h,d,c,r=min(h*.45,.02),seg=4)
@prop
def sweater_fold(p):
 fold(p,.05,'wool:8e2f3c*');p.box(0,.058,.02,.24,.02,.2,'wool:8e2f3c*',r=.009,seg=3);p.tube([(-.055,.066,-.105),(-.05,.066,-.06),(0,.067,-.035),(.05,.066,-.06),(.055,.066,-.105)],.009,'wool:efe6d2',6)
 for i in range(3):p.box(0,.0695,.02+i*.03,.232,.002,.010,'wool:%s'%['efe6d2','d6a244','efe6d2'][i],r=.0008,seg=1)
@prop
def shawl_fold(p):
 fold(p,.034,'twill:2f5070*',w=.3,d=.28);p.box(0,.017,.142,.3,.03,.006,'twill:d6a244',r=.002,seg=1)
 for i in range(22):p.tube([(-.145+i*.0138,.02,.144),(-.145+i*.0138,.004,.165)],.002,'wool:efe2c0',4,cap=False)
@prop
def ball_yarn(p):
 p.ball(0,.052,0,.052,.05,.052,'wool:c08a3a*',14,9)
 for i in range(11):a=i*1.13;b=i*.77;u=Vector((cos(a)*cos(b),sin(b),sin(a)*cos(b)));t=u.orthogonal().normalized();s=u.cross(t);p.tube([tuple(Vector((0,.052,0))+(t*cos(k*tau/16)+s*sin(k*tau/16))*.0525) for k in range(16)],.0026,'wool:c08a3a*',4,closed=True)
@prop
def cap_wool(p):
 p.lathe(0,0,0,[(.088,0),(.1,.004),(.1,.045),(.094,.05),(.092,.09),(.07,.13),(.02,.155),(0,.157)],'wool:7b4a78*',24,wave=lambda a:.018*cos(a*18));p.ball(0,.175,0,.034,.032,.034,'wool:efe6d2',12,7)
 for y in(.06,.075):p.tube([(sin(a)*.0945,y,cos(a)*.0945) for a in[tau*i/24 for i in range(24)]],.0035,'wool:e3c27a',4,closed=True)
@prop
def sweater_hang(p): # on a wooden hanger; the hook is at the origin
 p.tube([(.0,-.02,0),(.02,-.005,0),(.02,.02,0),(0,.03,0),(-.016,.018,0)],.0028,CHROME,6);p.tube([(-.2,-.13,0),(-.1,-.075,0),(0,-.045,0),(.1,-.075,0),(.2,-.13,0)],.010,'pine:b08050',8)
 n=24;P=[]
 def body(a,b):
  t=a*tau;w=.225 if b>.18 else .10+.125*(b/.18)**.7;d=.05+.018*sin(t*4+b*3)*b;return (sin(t)*w*(1+.03*sin(b*20)*0),-.06-b*.60,cos(t)*d)
 p.sheet(body,n,14,'wool:8e2f3c*')
 for e in(-1,1):p.tube([(e*.16,-.13,0),(e*.245,-.25,.015),(e*.262,-.43,.02),(e*.255,-.60,.03)],lambda t:.055-.018*t,'wool:8e2f3c*',10);p.tube([(e*.256,-.585,.028),(e*.254,-.635,.032)],.04,'wool:efe6d2',10)
 p.tube([(sin(a)*.075,-.066-.02*(cos(a)>0)*cos(a),cos(a)*.04) for a in[tau*i/20 for i in range(20)]],.012,'wool:efe6d2',6,closed=True);p.sheet(lambda a,b:(sin(a*tau)*.232,-.64-b*.045,cos(a*tau)*.058),20,2,'wool:efe6d2')
 for i in range(3):p.sheet(lambda a,b,i=i:(sin(a*tau)*.2275,-.27-i*.05-b*.02,cos(a*tau)*(.054+.018*0)),20,1,'wool:%s'%['efe6d2','d6a244','efe6d2'][i])
# ---- candles
@prop
def candle_pillar(p):p.lathe(0,0,0,[(0,0),(.038,0),(.04,.003),(.04,.135),(.037,.141),(.026,.137),(0,.133)],'enamel:e8b84c*/3.2',22);p.tube([(0,.13,0),(.001,.147,.001)],.0014,'plain:2a2420',5);p.box(0,.05,0,.083,.02,.083,'twill:9a7a4a',r=.0) if False else p.lathe(0,.045,0,[(.0405,0),(.0412,.002),(.0412,.018),(.0405,.02)],'twill:c9a25a',22)
@prop
def candle_jar(p):p.lathe(0,0,0,[(0,.005),(.044,.005),(.044,.06),(0,.06)],'enamel:e58fa0*/3',20);p.tube([(0,.058,0),(.001,.074,0)],.0014,'plain:2a2420',5);p.lathe(0,0,0,[(0,0),(.046,0),(.049,.005),(.049,.092),(.046,.092),(.046,.007),(0,.004)],'glass:e6eeec',22);p.label(0,.036,.0496,.055,.042,12,bend=.0496)
@prop
def candle_tapers(p):
 for i in range(5):p.lathe(-.045+i*.0225,0,.004*(i%2),[(0,0),(.009,0),(.0085,.05),(.005,.24),(0,.245)],'enamel:%s/3'%['d9534a','e8b84c','5a9a8a','f0e6cf','8a5aa0'][i],10)
 p.box(0,.09,.002,.115,.045,.024,'paper:efe3c4',r=.002,seg=1);p.label(0,.09,.0146,.1,.042,12)
@prop
def candle_cone(p): # a pine cone, scale by scale
 for r in range(9):
  n=max(3,int(9*sin(pi*(r+1.2)/10.5)));R=.036*sin(pi*(r+1.4)/10.6);[p.ball(sin(i*tau/n+r*.5)*R,.012+r*.0105,cos(i*tau/n+r*.5)*R,.0105,.005,.0125,'plain:%s'%('7a5232' if r%2 else '8a6040'),6,4,ry=i*tau/n+r*.5) for i in range(n)]
 p.tube([(0,.1,0),(0,.122,0)],.0014,'plain:2a2420',5)
@prop
def candle_swirl(p):p.lathe(0,0,0,[(0,0),(.03,0),(.034,.02),(.027,.07),(.012,.12),(0,.135)],'enamel:5a9a8a*/3',30,wave=lambda a:.12*cos(a*5));p.tube([(0,.13,0),(0,.148,0)],.0014,'plain:2a2420',5)
@prop
def candle_floats(p):
 p.lathe(0,0,0,[(0,.004),(.09,.004),(.1,.03),(.0,.03)],'glass:c9dfe6',24);p.lathe(0,0,0,[(0,0),(.08,0),(.1,.012),(.115,.045),(.112,.046),(.098,.014),(0,.004)],'glass:dfe9e8',26)
 for i in range(4):
  a=i*tau/4;x,z=sin(a)*.052,cos(a)*.052
  for k in range(7):b=k*tau/7;p.ball(x+sin(b)*.017,.036,z+cos(b)*.017,.009,.006,.013,'enamel:%s/3'%['e58fa0','e8b84c','f3efe2','d9534a'][i],7,4,ry=b)
  p.ball(x,.038,z,.009,.006,.009,'enamel:f6e6b0/3',8,4)
# ---- fruit
def crate_box(p,w=.5,d=.36,h=.17):
 for y in(.03,.085,.14):
  for z in(-1,1):p.box(0,y,z*(d/2-.006),w,.045,.010,'pine:bb9058',r=.002,seg=1)
  for x in(-1,1):p.box(x*(w/2-.006),y,0,.010,.045,d-.02,'pine:b0854e',r=.002,seg=1)
 for x in(-1,1):
  for z in(-1,1):p.box(x*(w/2-.022),.085,z*(d/2-.022),.024,.165,.024,'pine:a07642',r=.002,seg=1)
 p.box(0,.012,0,w-.02,.01,d-.02,'pine:a87d48',r=0)
def fruit(p,r,f,squash=1):
 w,d=.46,.32;nx,nz=int(w/(r*2.02)),int(d/(r*2.02));R=p.rng
 for l,yy in((0,.10),(1,.10+r*1.45)):
  for i in range(nx-l):
   for j in range(nz-l):f(-w/2+(i+.5+l*.5)*w/nx+(R.random()-.5)*.006,yy+(R.random()-.5)*.008,-d/2+(j+.5+l*.5)*d/nz+(R.random()-.5)*.006,i*nz+j+l*7)
def apple(p,x,y,z,r,c,i):
 q=p.rng;p.lathe(x,y,z,[(0,-r*.82),(r*.42,-r*.9),(r*.82,-r*.55),(r,.0),(r*.93,r*.48),(r*.55,r*.84),(r*.22,r*.8),(0,r*.62)],'enamel:'+c+'/2.2',12,rx=q.random()*.9,rz=q.random()*.9-.4,ry=q.random()*6);p.tube([(x,y+r*.62,z),(x+.003,y+r*1.05,z+.002)],.0016,'plain:4a3420',4)
@prop
def crate_apple(p):crate_box(p);fruit(p,.037,lambda x,y,z,i:apple(p,x,y,z,.036,['b5252c','a81f28','c0452e','b8302a','c9782f'][i%5],i))
@prop
def crate_orange(p):crate_box(p);fruit(p,.037,lambda x,y,z,i:(p.ball(x,y,z,.036,.034,.036,'leather:e0852a',12,7),p.ball(x,y+.033,z,.004,.002,.004,'plain:5d7a35',5,3)))
@prop
def crate_peach(p):crate_box(p);fruit(p,.034,lambda x,y,z,i:p.ball(x,y,z,.033,.032,.033,'wool:%s'%['e2a052','dd8f4a','d9743f'][i%3],12,7))
@prop
def crate_plum(p):crate_box(p);fruit(p,.026,lambda x,y,z,i:p.ball(x,y,z,.025,.024,.026,'enamel:%s/2.6'%['5a2340','4a1c38','6e2a44'][i%3],9,6))
@prop
def crate_mango(p):crate_box(p);fruit(p,.044,lambda x,y,z,i:p.ball(x,y,z,.036,.033,.05,'enamel:%s/2.4'%['d9a441','c9b045','dc8f3a'][i%3],11,7,ry=i*.8))
@prop
def crate_tomato(p):crate_box(p);fruit(p,.034,lambda x,y,z,i:(p.ball(x,y,z,.034,.028,.034,'enamel:%s/1.5'%['c23a26','b8301f','cc5a30'][i%3],12,7),p.box(x,y+.028,z,.022,.002,.022,'plain:4f7a35',r=0,ry=i)))
@prop
def bananas(p):
 for k in range(2):
  for i in range(7):
   a=-.75+i*.25;pts=[(sin(a)*(.02+.10*t)+k*.02,.10+.03*k-.09*(t-.15)**2*4+.02*k,cos(a)*(.02+.15*sin(t*1.9))-.02) for t in[j/7 for j in range(8)]];p.tube(pts,lambda t:.0055+.0125*sin(min(1,max(0,t*1.05))*pi)**.5,'enamel:e3bd3a/3',7)
 p.cyl(0,.12,-.02,.016,.04,'plain:6b5a2a',n=9)
@prop
def basket(p): # cane basket of greens
 p.lathe(0,0,0,[(0,0),(.16,0),(.18,.02),(.215,.16),(.222,.165),(.215,.17),(.2,.155),(.168,.025),(0,.01)],'cane:b98a4c',30)
 for i in range(34):leaf(p,sin(i*2.4)*.12*math.sqrt(i/34),.10,cos(i*2.4)*.12*math.sqrt(i/34),.15,.06,i*2.4,.45+.012*i,'plain:'+['4f7f3a','3f6f34','6a9548'][i%3],.7,3)
@prop
def cauliflower(p):
 for i in range(9):leaf(p,sin(i*.7)*.03,.0,cos(i*.7)*.03,.15,.08,i*.7,.7,'plain:'+['6a9548','7fa85a'][i%2],-.5,4)
 for i in range(26):a=i*2.4;r=.055*math.sqrt(i/26);p.ball(sin(a)*r,.085-r*.5,cos(a)*r,.018,.016,.018,'sugar:f0e8cf',7,4)
# ---- gifts from the hills
@prop
def boat_model(p):
 def hull(a,b):t=a*2-1;w=.028*(1-t*t)**.7;s=b*2-1;return (t*.10,.008+.026*abs(s)**2.2+.012*t*t,s*w)
 p.sheet(hull,14,8,'teak:8a5a34',thick=.002);[p.box(x,.03,0,.012,.003,.044,'pine:c9a06a',r=.001,seg=1) for x in(-.04,.03)];p.tube([(.0,.01,0),(0,.2,0)],.0022,DARK,6);p.sheet(lambda a,b:(.004+.075*a*(1-b),.045+.14*b,.012*sin(a*3)*(1-b)),8,8,'cotton:f3ead6',thick=.0008);p.box(0,.004,0,.16,.008,.05,DARK,r=.002)
@prop
def bell_brass(p):p.lathe(0,0,0,[(.036,0),(.037,.004),(.030,.014),(.024,.045),(.016,.06),(.004,.064),(.006,.07),(0,.074)],BRASS,24);p.tube([(sin(a)*.012,.082+cos(a)*.012,0) for a in[tau*i/14 for i in range(14)]],.0026,BRASS,6,closed=True);p.ball(0,.004,0,.006,.006,.006,BRASS,8,5)
@prop
def box_walnut(p):p.box(0,.032,0,.15,.06,.10,'teak:5a3825',r=.004);p.box(0,.066,0,.156,.012,.106,'teak:6b452c',r=.004);[p.lathe(x,.0722,0,[(0,.0014),(.012,.0012),(.013,0)],BRASS,8,wave=lambda a:.3*cos(a*4)) for x in(-.045,0,.045)];p.box(0,.045,.0515,.016,.02,.003,BRASS,r=.001)
@prop
def globe_snow(p):p.lathe(0,0,0,[(0,0),(.042,0),(.044,.006),(.036,.03),(0,.03)],DARK,22);p.ball(0,.066,0,.042,.042,.042,'glass:dfeef4',20,12);p.lathe(0,.032,0,[(.033,0),(.02,.012),(0,.016)],'sugar:f7f8f8',14);[p.lathe(x,.04,z,[(.010,0),(.006,.012),(.008,.012),(0,.03)],'plain:3f6b3f',8) for x,z in((-.012,.004),(.013,-.004))]
@prop
def vase_paint(p):p.lathe(0,0,0,[(0,0),(.028,0),(.045,.045),(.04,.09),(.018,.12),(.024,.145),(.021,.146),(.014,.12),(0,.11)],'enamel:c9503a*/1.6',24);[p.lathe(0,y,0,[(r,0),(r+.0012,.002),(r+.0012,.007),(r,.009)],BRASS,24) for y,r in((.05,.0446),(.105,.027))]
@prop
def dolls(p):
 for i,(k,c) in enumerate(((1,'c9503a'),(.78,'3f7f5a'),(.6,'d6a244'))):
  with p.at(-.055+i*.055+.006*i,0,.01*i,k=k):p.lathe(0,0,0,[(0,0),(.026,0),(.031,.02),(.027,.05),(.017,.065),(.02,.08),(.014,.098),(0,.102)],'enamel:'+c,18);p.ball(0,.081,.0105,.012,.013,.011,'enamel:f0dfc0',10,6);p.ball(0,.04,.024,.012,.016,.008,'enamel:f3e6c4',10,5)
for i in(0,1,2,10,11):
 def f(p,i=i):
  with p.at(0,.09,0,rx=-.18):
   for e in(-1,1):p.box(0,e*.082,0,.17,.012,.014,TEAK,r=.003);p.box(e*.079,0,0,.012,.156,.014,TEAK,r=.003)
   p.label(0,0,.002,.15,.154,i,layer='prints');p.box(0,0,-.004,.15,.155,.004,DARK,r=0)
  p.box(0,.05,-.05,.03,.1,.004,DARK,r=.001,rx=.5)
 S['photo_%d'%i]=f
@prop
def keyrings(p):
 p.box(0,.17,0,.3,.34,.012,'pine:c39a66',r=.004);p.box(0,.006,.02,.3,.012,.12,'pine:b08050',r=.003)
 for i in range(5):
  for j in range(3):x=-.115+i*.0575;y=.29-j*.095;p.tube([(x,y,.006),(x,y,.02),(x,y+.006,.024)],.0016,CHROME,4);p.tube([(x+sin(a)*.010,y-.012+cos(a)*.012,.019) for a in[tau*k/10 for k in range(10)]],.0012,CHROME,4,closed=True);p.box(x,y-.043,.019,.022,.036,.005,'enamel:%s'%['c9503a','3f7f5a','d6a244','2f5a78','8a5aa0'][(i+j*2)%5],r=.004)
# ---- workshop
@prop
def oil_can(p):p.box(0,.12,0,.16,.22,.09,'plastic:d6a244*',r=.014,seg=3);p.cyl(-.045,.24,0,.017,.03,'plastic:1f2123',n=14);p.tube([(.0,.228,0),(.01,.255,0),(.055,.255,0),(.065,.2,0)],.011,'plastic:d6a244*',8);p.label(0,.105,.0455,.12,.12,6)
@prop
def battery(p):p.box(0,.09,0,.24,.17,.17,'plastic:1d2022',r=.006);p.box(0,.185,0,.245,.025,.175,'plastic:2b2f31',r=.006);[p.cyl(e*.085,.205,.05,.011,.022,'steel:9a9a96',n=12) for e in(-1,1)];[p.cyl(-.07+i*.028,.2,-.03,.009,.008,'plastic:b8322a',n=10) for i in range(6)];p.label(0,.09,.0855,.2,.12,13)
@prop
def compressor(p):
 p.lathe(0,.33,0,[(0,-.42),(.10,-.41),(.17,-.36),(.17,.36),(.10,.41),(0,.42)],'enamel:3f5872',28,rx=pi/2);p.lathe(0,.62,-.16,[(0,-.13),(.1,-.13),(.1,.13),(0,.13)],'enamel:2b2f31',20,rx=pi/2)
 for i in range(9):p.box(0,.6,.12+i*.018,.17-.004*abs(i-4),.2,.006,'steel:8d9496',r=.001,seg=1)
 for z in(-.3,.3):p.lathe(.0,.075,z,[(.03,-.2),(.075,-.2),(.075,-.155),(.03,-.155)],'plastic:1d1f20',18,rz=pi/2);p.lathe(.0,.075,z,[(.03,.155),(.075,.155),(.075,.2),(.03,.2)],'plastic:1d1f20',18,rz=pi/2);p.box(0,.11,z,.3,.05,.03,'enamel:3f5872',r=.004)
 p.tube([(-.13,.45,-.35),(-.13,.75,-.5),(.13,.75,-.5),(.13,.45,-.35)],.012,CHROME,8);p.cyl(.1,.53,.28,.028,.02,'enamel:f0ece0',n=18,rx=pi/2);p.tube([(.05,.7,.1),(.12,.66,.15),(.15,.5,.1)],.007,'steel:b08a50',6)
@prop
def drum_oil(p):p.lathe(0,0,0,[(0,.01),(.27,.01),(.285,0),(.29,.01),(.285,.02),(.28,.28),(.29,.29),(.29,.31),(.28,.32),(.28,.56),(.29,.57),(.29,.59),(.28,.6),(.28,.84),(.29,.85),(.285,.87),(.27,.86),(0,.86)],'enamel:2f6f8c/2',36);p.cyl(.12,.87,.05,.03,.02,CHROME,n=14);p.tube([(0,.86,-.1),(0,1.2,-.1),(0,1.26,-.02),(0,1.24,.14),(0,1.12,.17)],.014,CHROME,9);p.tube([(0,1.2,-.1),(.0,1.28,-.3)],.009,CHROME,7)
@prop
def jack_trolley(p):p.box(0,.075,0,.22,.06,.6,'enamel:c23a2a',r=.012);[p.cyl(x*.115,.05,z,.05,.028,'steel:6d7476',n=18,rz=pi/2) for x in(-1,1) for z in(-.24,.24)];p.box(0,.15,.12,.06,.03,.3,'enamel:c23a2a',r=.006,rx=-.35);p.cyl(0,.215,.24,.045,.02,'steel:6d7476',n=18);p.tube([(0,.1,-.27),(0,.75,-.62)],.016,'steel:8d9496',9);p.tube([(-.08,.76,-.625),(.08,.76,-.625)],.017,'plastic:1f2123',9)
@prop
def vice(p):p.box(0,.03,0,.14,.06,.16,'enamel:35506a',r=.01);p.box(0,.1,.03,.13,.1,.05,'enamel:35506a',r=.012);p.box(0,.1,-.045,.13,.1,.05,'enamel:35506a',r=.012);[p.box(0,.155,z,.13,.018,.02,'steel:9aa0a2',r=.002) for z in(.012,-.026)];p.cyl(0,.08,.13,.013,.16,CHROME,n=12,rx=pi/2);p.tube([(-.09,.08,.2),(.09,.08,.2)],.006,CHROME,7);[p.ball(e*.09,.08,.2,.010,.010,.010,CHROME,8,5) for e in(-1,1)]
@prop
def tools_wall(p): # 1.2 m of spanners, pliers and drivers on a board
 p.box(0,0,0,1.24,.72,.018,'pine:c0a070',r=.004)
 for i in range(9):
  h=.13+i*.022;x=-.52+i*.075;y=.28-h/2;p.box(x,y,.016,.013,h,.006,CHROME,r=.002,seg=1);p.lathe(x,y-h/2-.008,.016,[(.007,-.003),(.016,-.003),(.016,.003),(.007,.003)],CHROME,12,rx=pi/2);[p.box(x+e*.011,y+h/2+.012,.016,.009,.028,.007,CHROME,r=.002,rz=-e*.3) for e in(-1,1)]
 for i in range(5):x=.22+i*.075;p.cyl(x,.2,.02,.0035,.14,CHROME,n=8);p.lathe(x,.10,.02,[(0,-.05),(.012,-.045),(.014,0),(.011,.035),(.006,.04),(0,.04)],'plastic:'+['c9402f','d6a244','2f4b66','c9402f','3f7f4a'][i],10)
 for i in range(3):
  x=-.46+i*.16
  for e in(-1,1):p.tube([(x+e*.004,-.1,.018),(x+e*.022,-.18,.018),(x+e*.02,-.27,.018)],.008,'plastic:'+['b8322a','2f5a78','b8322a'][i],7);p.box(x+e*.007,-.07,.018,.011,.06,.01,CHROME,r=.003,rz=e*.1)
 p.tube([(.05,-.2,.02),(.5,-.2,.02)],.008,CHROME,8);p.box(.09,-.2,.025,.05,.09,.03,CHROME,r=.005);p.box(.3,-.08,.016,.42,.03,.005,CHROME,r=.001);p.box(.53,-.08,.018,.1,.07,.02,DARK,r=.01)
