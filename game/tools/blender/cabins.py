# The inside of the vehicles: roof lining, shaped seats, a moulded dashboard with its instruments, door cards, pedals, belts and mats.
# Used by vehicles.py, whose helpers arrive as `k`. Axes as there: x right (the driver's side), y forward, z up.
# Finishes 9 and 10 are woven cloth and grained plastic; the game draws their fine texture itself (src/gfx/rides.js).
import math
from mathutils import Vector,Matrix
sin,cos,pi,tau,exp=math.sin,math.cos,math.pi,math.tau,math.exp
def cloth(*c):return (c,.94,0,9)
def grain(*c,r=.66):return (c,r,0,10)
CHROME=((.86,.87,.88),.12,1,0);SATIN=((.42,.43,.44),.38,.9,0);DARK=grain(.022,.022,.024);SOFT=((.030,.030,.032),.75,0,0);DIAL=((.012,.012,.014),.18,0,6);INK=((.9,.9,.86),.5,0,6);RED=((.62,.03,.02),.4,0,0);RUB=((.020,.020,.021),.9,0,0);HOLE=((.004,.004,.004),.95,0,0);MIRROR=((.7,.72,.74),.03,1,0)
# What each model is trimmed with: dashboard top, dashboard lower half and door cards, inlay, seat sides, seat middle, lining, carpet.
TRIM={'suv':dict(top=grain(.026,.026,.028),low=grain(.050,.050,.054),inlay=((.30,.31,.32),.32,.85,0),side=((.045,.044,.045),.52,0,10),mid=cloth(.115,.112,.110),lining=cloth(.46,.45,.42),carpet=cloth(.040,.040,.042)),
 'taxi':dict(top=grain(.050,.050,.053),low=grain(.36,.32,.25),inlay=grain(.30,.265,.20),side=((.33,.285,.21),.55,0,10),mid=cloth(.37,.125,.085),lining=cloth(.52,.49,.43),carpet=cloth(.070,.064,.058)),
 'sedan':dict(top=grain(.045,.038,.032),low=grain(.42,.36,.27),inlay=((.20,.095,.040),.28,0,0),side=((.46,.39,.29),.50,0,10),mid=((.40,.335,.245),.58,0,9),lining=cloth(.56,.53,.47),carpet=cloth(.120,.105,.085)),
 'police':dict(top=grain(.026,.026,.028),low=grain(.050,.050,.054),inlay=grain(.080,.080,.085),side=((.10,.085,.055),.55,0,10),mid=cloth(.20,.175,.115),lining=cloth(.46,.45,.42),carpet=cloth(.040,.040,.042))}
def pad(k,w,l,t,M,side,mid,node='body',bolster=.030,crown=.016,split=.60,ribs=0,taper=0,n=(26,22),back=None,sq=9):
 """A sewn cushion: w across, l long, t thick, lying on its back; M sets it in place. Raised edges, seams, and pleats across the middle."""
 nx,ny=n;top=[];low=[];h=lambda u,v:max(.0,1-abs(u)**sq)**.30*max(.0,1-abs(v)**sq)**.30
 X=[-1+2*i/nx for i in range(nx+1)];X=[math.copysign(1-(1-abs(u))**1.35,u) for u in X];Y=[-1+2*j/ny for j in range(ny+1)];Y=[math.copysign(1-(1-abs(v))**1.35,v) for v in Y]
 near=min(range(len(X)),key=lambda i:abs(X[i]-split)) if split<1 else None
 if near is not None:
  X[near]=split;X[nx-near]=-split
 for v in Y:
  a=[];b=[]
  for u in X:
   q=h(u,v);z=t*q+crown*(1-u*u)*(1-v*v)+bolster*exp(-((abs(u)-.82)/.13)**2)*(1-abs(v)**6)
   if split<1:z-=.011*exp(-((abs(u)-split)/.022)**2)*(1-abs(v)**8)
   if ribs and abs(u)<split:z+=.005*(abs(sin((v+1)/2*ribs*pi))**.6-1)*(1-abs(v)**8)
   e=1-taper*(v+1)/2;a.append(Vector((u*w/2*e*(1-.012*(1-q)),v*l/2,z)));b.append(Vector((u*w/2*e*(1-.05*(1-q)),v*l/2*.985,0 if back is None else -back*q)))
  top.append(a);low.append(b)
 m=nx+1;Vt=[M@p for r in top for p in r]+[M@p for r in low for p in r];N=m*(ny+1);A=[];B=[];U=[]
 for j in range(ny):
  for i in range(nx):
   f=(j*m+i,j*m+i+1,(j+1)*m+i+1,(j+1)*m+i);c=abs((X[i]+X[i+1])/2);(B if c<split and abs((Y[j]+Y[j+1])/2)<.93 else A).append(f);U.append(tuple(N+q for q in f[::-1]))
 rim=[j*m for j in range(ny,0,-1)]+[i for i in range(nx)]+[j*m+nx for j in range(ny)]+[ny*m+i for i in range(nx,0,-1)]
 A+=[(rim[i],rim[i-1],N+rim[i-1],N+rim[i]) for i in range(len(rim))]
 def some(F,f):
  if not F:return
  used=sorted({i for q in F for i in q});at={i:n_ for n_,i in enumerate(used)};k['add'](k['make']([Vt[i] for i in used],[tuple(at[i] for i in q) for q in F]),f,node,60)
 if back is None:U=[tuple(N+q for q in rim)] # flat underneath, and never seen
 some(A,side);some(B,mid if split<1 else side);some(U,DARK if back is None else side)
def at(x,y,z,R=None):return Matrix.Translation((x,y,z))@(R.to_4x4() if R else Matrix.Identity(4))
def upright(lean,x=0):
 # local y runs up the backrest, local z towards the front of the car
 return Matrix(((1,0,0),(0,-sin(lean),cos(lean)),(0,cos(lean),sin(lean))))
def bucket(k,x,y,z,w,T,head=True,plain=False):
 add,box,tube=k['add'],k['box'],k['tube'];tilt=k['rx'](.09)
 pad(k,w,.52,.115,at(x,y+.02,z-.085,tilt),T['side'],T['mid'],ribs=0 if plain else 5,bolster=.034)
 L=.16;R=upright(L);pad(k,w*.97,.62,.085,at(x,y-.265,z+.270,R),T['side'],T['mid'],ribs=0 if plain else 6,bolster=.044,taper=.16,back=.045)
 up=lambda s,f=0:Vector((x,y-.265,z+.270))+R@Vector((0,s,f))
 # moulded shell and map pocket behind, recliner knob, rails
 p=up(-.02,-.050);add(box(x,p.y,p.z,w*.80,.014,.50,.006,2,k['rx'](L)),DARK);p=up(-.10,-.066);add(box(x,p.y,p.z,w*.62,.012,.24,.005,2,k['rx'](L)),T['mid'])
 for s in(-1,1):
  add(box(x+s*w*.36,y-.02,z-.165,.030,.56,.045,.006),SATIN);add(box(x+s*w*.47,y-.10,z-.085,.022,.34,.085,.010,3),DARK)
 add(k['lathe']([(0,.026),(.020,.026),(.026,.020),(.027,.001)],18,'x',(x+math.copysign(w*.485,x),y-.20,z-.075)),DARK)
 if head:
  a=up(.315);b=up(.42)
  for s in(-1,1):add(tube([(x+s*.065,a.y,a.z),(x+s*.065,b.y,b.z)],.006,8),CHROME)
  pad(k,w*.52,.175,.050,at(x,up(.435).y,up(.435).z,R),T['side'],T['mid'],bolster=0,crown=.022,split=.74,n=(14,12),back=.050,sq=5)
def fit(k,S,c):
 """Everything inside a car. `c` carries the numbers and cutters that shaped its body."""
 add,box,tube,ball,lathe,prism,soften,cut,dup,grid,make,text,rx,ry,rz,lerp=[k[n] for n in 'add box tube ball lathe prism soften cut dup grid make text rx ry rz lerp'.split()]
 T=TRIM['police' if S.get('police') else 'taxi' if S.get('taxi') else 'sedan' if S['H']<1.6 else 'suv'];W,L,H,belt,A,B=c['W'],c['L'],c['H'],c['belt'],c['A'],c['B'];yA,hwz,house,openings,leaf,DOOR=[c[n] for n in 'yA hwz house openings leaf DOOR'.split()];zb,zt=c['zb'],c['zt']
 fy,fz,ry_=S['seat'];dy=yA(belt)-.36;hw=S['wb']-.050
 # ---- lining of the roof and the pillars, cut wherever there is glass or a door
 li=house(-.050);cut(li,box(0,0,belt+1.0-.03,6,12,2.0,0),'INTERSECT');cut(li,house(-.056,12,56,-.02))
 for o in openings(.012):cut(li,o)
 for s in(1,-1):d=dup(li);cut(d,leaf(.0,s),'INTERSECT');cut(li,leaf(-.002,s));add(d,T['lining'],DOOR[s],50)
 add(li,T['lining'],'body',50)
 # rubber round the panes, lying on the lining
 from mathutils.bvhtree import BVHTree
 hs=house(-.046);skin=BVHTree.FromObject(hs,k['bpy'].context.evaluated_depsgraph_get())
 for i,o in enumerate(c['side']):
  Q=[]
  for a_,b_ in k['inset'](o,-.010):h=skin.ray_cast(Vector((.2,a_,b_)),Vector((1,0,0)))[0];Q.append((h.x if h else hwz(b_)-.046,a_,b_))
  for s in(1,-1):add(tube([(s*x,a_,b_) for x,a_,b_ in Q],.0065,6,1,True),RUB,DOOR[s] if i==0 else 'body',60)
 k['drop'](hs)
 # ---- dashboard: one outline swept across the car, higher over the instruments, fuller in the middle
 prof=[(.345,-.070),(.27,-.030),(.16,-.012),(.05,-.008),(-.03,-.012),(-.070,-.024),(-.088,-.048),(-.094,-.085),(-.098,-.125),(-.100,-.160),(-.090,-.190),(-.060,-.240),(-.010,-.300),(.050,-.345),(.150,-.370),(.330,-.380)]
 path=[tuple(p) for p in k['smoothpath']([(a,b,0) for a,b in prof],3)];np_=len(path);nx=48
 from mathutils.bvhtree import BVHTree as Tree_
 hull_=c['solid'](-.024);hull=Tree_.FromObject(hull_,k['bpy'].context.evaluated_depsgraph_get());k['drop'](hull_)
 def within(p): # never out through the wing or the scuttle
  q,n,_,_=hull.find_nearest(p);return q if q and (p-q).dot(n)>0 else p
 def face(x,i):
  a,b=path[i][0],path[i][1];t=i/(np_-1);g=exp(-((x-.36)/.155)**4);m=exp(-(x/.150)**4);lip=exp(-((a+.02)/.075)**2)*(b>-.10);z=b+.046*g*lip-.010*(1-g)*lip*abs(x)
  y=a-.030*g*exp(-((b+.02)/.05)**2)-.040*m*exp(-((b+.15)/.16)**4)+.05*max(0,abs(x)/hw-.80)**1.2*(a<.1);return within(Vector((x,dy+y,belt+z)))
 X=[lerp(-hw,hw,i/nx) for i in range(nx+1)]
 for a,b,f in((0,18,T['top']),(18,28,T['inlay']),(28,np_-1,T['low'])):
  V=[face(x,i) for x in X for i in range(a,b+1)];m=b-a+1;add(k['fix'](make(V,[(p*m+q,p*m+q+1,(p+1)*m+q+1,(p+1)*m+q) for p in range(nx) for q in range(m-1)])),f,'body',50)
 for a,b in((18,18),(28,28)):add(tube([tuple(face(x,a)+Vector((0,-.001,0))) for x in X[1:-1:2]],.0022,5,2),HOLE)
 for s in(-1,1):add(make([face(s*hw,i) for i in range(np_)],[tuple(range(np_))]),T['low'])
 spot=lambda x,i,d=.0:face(x,i)+Vector((0,-d,0))
 # instruments under their hood
 q=Vector((.36,dy-.110,belt+.004));rows=[]
 for i in range(19):
  a=pi*i/18;rows.append([Vector((q.x+cos(a)*.150*e,q.y+f,q.z-.030+sin(a)*.082*e)) for f,e in((.055,1.0),(-.036,1.05),(-.040,1.015),(.055,.95))])
 add(grid(rows,True,True),T['top'],'body',50);add(box(q.x,q.y+.028,q.z+.004,.272,.010,.092,.004,2,rx(-.10)),((.010,.010,.011),.22,0,0))
 for s,R_,n,turn in((-1,.040,9,2.3),(1,.040,7,1.0)):
  o=Vector((q.x+s*.066,q.y+.020,q.z+.004));add(lathe([(0,R_+.004),(-.004,R_+.003),(-.004,R_-.001),(0,R_-.001)],36,'y',tuple(o),True),CHROME)
  add(lathe([(.001,.001),(.001,R_-.002)],32,'y',tuple(o)),DIAL)
  for i in range(n):a=lerp(pi*1.22,-pi*.22,i/(n-1));add(box(o.x+cos(a)*R_*.82,o.y-.002,o.z+sin(a)*R_*.82,.0022,.0014,.0085,0,1,ry(pi/2-a)),INK)
  a=pi*1.22-turn;add(box(o.x+cos(a)*R_*.36,o.y-.004,o.z+sin(a)*R_*.36,.0026,.0014,R_*.78,0,1,ry(pi/2-a)),((.8,.10,.02),.4,0,6));add(lathe([(0,.0055),(-.006,.005),(-.0065,.001)],14,'y',tuple(o)),DARK)
 add(box(q.x,q.y+.019,q.z-.004,.040,.003,.052,.002),DIAL)
 for i,g in enumerate(((.05,.5,.08),(.7,.35,.02),(.6,.03,.02))):add(box(q.x-.012+i*.012,q.y+.016,q.z+.033,.007,.002,.005,.001),(g,.4,0,0))
 # air vents: a frame, a dark throat, slats and a thumb wheel
 def vent(x,i,w=.105,h=.052):
  o=spot(x,i,.004);t_=.10;add(box(o.x,o.y+.004,o.z,w,.020,h,.009,3,rx(t_)),SOFT);add(box(o.x,o.y-.006,o.z,w-.014,.004,h-.014,.003,1,rx(t_)),HOLE)
  for j in range(4):add(box(o.x,o.y-.0075,o.z-h*.5+.013+j*(h-.024)/3,w-.016,.009,.0024,0,1,rx(.45)),SATIN if j==1 else DARK)
  for j in range(3):add(box(o.x+(j-1)*w*.27,o.y-.004,o.z,.0022,.008,h-.016,0),DARK)
  add(box(o.x+w*.40,o.y-.009,o.z,.006,.008,.022,.002),SATIN)
 for x in(-.060,.060):vent(x,20,.108,.050)
 for x in(-hw+.10,hw-.095):vent(x,20,.100,.052)
 # centre stack
 o=spot(0,25,.002);basic=S.get('taxi') or S.get('police')
 if basic: # a radio with a lit window, two knobs and a row of keys
  add(box(0,o.y,o.z,.190,.018,.056,.005,2),SOFT);add(box(0,o.y-.0095,o.z+.010,.092,.002,.020,.002),DIAL);add(text('AIR FM 100.5',.0105,(0,o.y-.011,o.z+.010),rx(pi/2)),INK)
  for j in range(6):add(box(-.041+j*.0165,o.y-.010,o.z-.014,.0125,.004,.008,.001),SATIN)
  for s in(-1,1):add(lathe([(.004,.014),(-.016,.0125),(-.018,.010),(-.018,.001)],22,'y',(s*.075,o.y-.008,o.z)),SATIN)
 else: # a touch screen showing the way round the lake
  add(box(0,o.y-.002,o.z+.004,.212,.016,.122,.006,3),((.012,.012,.013),.16,0,0));add(box(0,o.y-.011,o.z+.006,.184,.002,.098,.002),((.035,.055,.060),.2,0,6));add(tube([(-.05,o.y-.013,o.z-.025),(-.055,o.y-.013,o.z+.02),(-.01,o.y-.013,o.z+.038),(.035,o.y-.013,o.z+.018),(.028,o.y-.013,o.z-.022),(-.012,o.y-.013,o.z-.032)],.0014,4,5,True),((.10,.55,.75),.4,0,6));add(ball(.034,o.y-.013,o.z+.010,.004,.002,.004,8),((.9,.35,.05),.4,0,6))
  for j in range(5):add(box(-.076+j*.038,o.y-.011,o.z-.052,.012,.002,.005,.001),INK)
 o=spot(0,31,.0)
 for x in(-.062,0,.062):add(lathe([(.012,.0235),(-.004,.0235),(-.006,.021)],26,'y',(x,o.y,o.z)),SATIN);add(lathe([(.0,.0195),(-.017,.0175),(-.019,.015),(-.019,.001)],26,'y',(x,o.y-.002,o.z)),SOFT);add(box(x,o.y-.022,o.z+.010,.0022,.002,.010,0),INK)
 o=spot(.0,27,.001);add(prism([(-.009,-.007),(.009,-.007),(0,.009)],'y',o.y-.006,o.y+.004),RED).data.transform(Matrix.Translation((0,0,o.z)))
 # glove box, its catch and the edge of the airbag lid
 u0,u1=-hw+.10,-.175
 add(tube([tuple(face(u0,30)),tuple(face(u1,30)),tuple(face(u1,36)),tuple(face(u1+-.02,41)),tuple(face(u0+.02,41)),tuple(face(u0,36))],.0022,5,1,True),HOLE);o=spot((u0+u1)/2,31,.003);add(box(o.x,o.y,o.z-.008,.085,.012,.020,.005,2),SOFT)
 add(tube([tuple(face(x,i)+Vector((0,0,.0006))) for x,i in((u0,8),(u1,8),(u1,14),(u0,14))],.0013,4,1,True),HOLE)
 # column, stalks and key
 st=c['st'];add(tube([tuple(st+Vector((0,.015,-.006))),tuple(st+Vector((0,.12,-.055))),tuple(st+Vector((0,.24,-.12)))],lambda t:.034+.012*t,14,4),DARK,smooth=60)
 for s in(-1,1):p=st+Vector((s*.03,.055,-.02));add(tube([tuple(p),tuple(p+Vector((s*.07,-.006,.012))),tuple(p+Vector((s*.135,-.016,.020)))],lambda t:.0055+.0035*t,8,4),SOFT,smooth=60);add(tube([tuple(p+Vector((s*.118,-.0135,.018))),tuple(p+Vector((s*.137,-.0165,.0205)))],.0098,8),SATIN)
 p=st+Vector((.045,.085,-.055));add(lathe([(0,.015),(.010,.014),(.011,.001)],16,'x',tuple(p)),SATIN);add(box(p.x+.026,p.y,p.z,.030,.004,.016,.002),SATIN);add(lathe([(-.001,.013),(.001,.013),(.001,.010),(-.001,.010)],18,'y',(p.x+.036,p.y,p.z-.014),True),CHROME);add(box(p.x+.037,p.y,p.z-.050,.020,.005,.045,.003),RED)
 # pedals on their arms
 for x,w_,h_ in((.255,.050,.060),(.350,.058,.056),(.462,.040,.105)):
  yy=dy+.015;add(tube([(x,yy+.13,.56),(x,yy+.10,.44),(x,yy+.025,.375)],.008,6,3),SATIN);add(box(x,yy,.365,w_,.014,h_,.004,2,rx(-.5)),RUB)
  for j in range(4):add(box(x,yy-.008-j*.0+(j-1.5)*h_*.10,.365+(j-1.5)*h_*.19,w_*.8,.005,.005,.001,1,rx(-.5)),SATIN if x>.4 else SOFT)
 # ---- floor, carpet, ribbed mats
 y0,y1=dy+.02,A[3]+.10;add(box(0,(A[0]+A[3])/2,.250,W*1.80,A[0]-A[3]-.2,.045,.01),T['carpet'])
 yf_=(fy+.33+dy)/2-.02
 for x in(-.38,.38):
  for y,l in((yf_,.42),(ry_+.33,.26)):
   add(box(x,y,.279,.40,l,.012,.005,2),RUB)
   for j in range(int(l/.045)):add(box(x,y-l/2+.035+j*.045,.2865,.33,.012,.005,.001),RUB)
 # ---- console: tray, gear lever in its gaiter, handbrake, cup
 cy=dy-.40;top_=fz-.055;add(box(0,cy,(top_+.27)/2,.190,.74,top_-.27,.028,3),T['low']);add(box(0,cy+.02,top_+.001,.150,.66,.008,.003,2),DARK)
 gy=dy-.235;add(lathe([(0,.052),(.012,.050),(.030,.036),(.050,.026),(.068,.017),(.080,.012)],20,'z',(0,gy,top_)),((.030,.028,.027),.7,0,10),smooth=60);add(lathe([(-.002,.058),(.004,.058),(.006,.052)],28,'z',(0,gy,top_+.002)),SATIN)
 add(tube([(0,gy,top_+.07),(0,gy-.010,top_+.155)],.0062,10),CHROME);add(ball(0,gy-.013,top_+.182,.023,.025,.032,18,.85),SOFT);add(ball(0,gy-.013,top_+.206,.013,.014,.008,14),SATIN)
 by=cy-.10;add(tube([(.030,by-.12,top_+.010),(.030,by+.05,top_+.050),(.030,by+.13,top_+.066)],.0095,10,4),SOFT,smooth=60);add(tube([(.030,by+.02,top_+.043),(.030,by+.125,top_+.065)],.0145,12),((.035,.034,.033),.6,0,10));add(tube([(.030,by+.128,top_+.0655),(.030,by+.142,top_+.0685)],.0062,8),CHROME)
 for y in(cy+.045,):add(lathe([(0,.036),(.006,.040),(.008,.038),(.006,.033),(-.02,.031),(-.02,.001)],26,'z',(-.030,y,top_+.004)),SATIN if not basic else SOFT)
 if basic:o=Vector((-.030,cy+.045,top_-.010));add(lathe([(0,.024),(.010,.031),(.135,.031),(.150,.026),(.170,.012),(.186,.012)],20,'z',tuple(o)),((.30,.42,.46),.10,0,0),smooth=50);add(lathe([(.184,.0145),(.202,.0145),(.203,.001)],16,'z',tuple(o)),((.03,.12,.45),.5,0,0));add(lathe([(.050,.0316),(.100,.0316)],20,'z',tuple(o)),((.10,.28,.62),.5,0,0))
 # ---- seats
 bucket(k,.36,fy,fz,.50,T);bucket(k,-.36,fy,fz,.50,T);rw=min(W*1.52,1.30);R=upright(.20)
 pad(k,rw,.50,.125,at(0,ry_+.01,fz-.085,rx(.08)),T['side'],T['mid'],ribs=5,bolster=.012,split=.90,n=(34,18))
 pad(k,rw,.60,.085,at(0,ry_-.265,fz+.265,R),T['side'],T['mid'],ribs=6,bolster=.012,split=.90,taper=.08,n=(34,20),back=.03)
 for x in(-.215,.215):add(tube([tuple(Vector((x*.99,ry_-.265,fz+.265))+R@Vector((0,s,.093+.015*(1-(s/.3)**2)))) for s in(-.26,-.13,0,.13,.26)],.0028,5,3),HOLE)
 for x in(-.42,.42):p=Vector((x,ry_-.265,fz+.265))+R@Vector((0,.385,0));pad(k,.25,.15,.045,at(x,p.y,p.z,R),T['side'],T['mid'],bolster=0,split=.74,n=(12,10),back=.045,sq=5);[add(tube([(x+s*.05,p.y+.010,p.z-.11),(x+s*.05,p.y,p.z-.04)],.0055,6),CHROME) for s in(-1,1)]
 # ---- belts: webbing from the pillar to the sill, buckles by the console
 def strap(P,w=.023):
  P=[Vector(p) for p in k['smoothpath'](P,5)];V=[]
  for i,p in enumerate(P):d=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();n=d.cross(Vector((1,0,0)));n=n.normalized() if n.length>1e-4 else Vector((0,1,0));w_=n*w;V+=[p-w_,p+w_,p+w_+Vector((-.0014,0,0)),p-w_+Vector((-.0014,0,0))]
  n=len(P);return k['fix'](make(V,[(i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j) for i in range(n-1) for j in range(4)]))
 web=cloth(.030,.030,.032)
 for s in(-1,1):
  z1=H-.24;x1=hwz(z1)-.066;add(box(s*(x1+.004),B-.055,z1,.018,.050,.075,.006,2),DARK);add(strap([(s*(x1-.012),B-.055,z1+.02),(s*(x1-.014),B-.056,(z1+fz)/2+.10),(s*(W-.215),B-.060,fz+.02),(s*(W-.205),B-.050,.34)]),web,smooth=60);zz=(z1+fz)/2+.02;add(box(s*(lerp(x1,W-.2,.5)-.020),B-.057,zz,.006,.055,.070,.003),SATIN)
  add(tube([(s*.105,fy-.17,fz-.13),(s*.110,fy-.155,fz+.01)],.0075,8),SOFT);add(box(s*.112,fy-.150,fz+.040,.030,.020,.062,.005,2),SOFT);add(box(s*.112,fy-.150,fz+.070,.020,.013,.006,.002),RED)
 # ---- door cards, on the doors and beside the back seat
 yb0,yb1=B-.03,max(A[3]+.16,-L*.74);f=min(c['front'],yA(zb)-.16)
 for s in(-1,1):
  for y1_,y0_,node in((f-.01,B+.035,DOOR[s]),(yb0,yb1,'body')):
   m=(y0_+y1_)/2;l=y1_-y0_;x=W-.150;R=Matrix(((0,0,-s),(1,0,0),(0,1,0)))
   if l<.25:continue
   pad(k,l,belt-.335,.018,at(s*x,m,(belt+.315)/2,R),T['low'],T['mid'],node,bolster=0,crown=0,split=2,n=(20,14));pad(k,l*.72,.17,.016,at(s*(x-.016),m-.02,belt-.165,R),T['low'],T['mid'],node,bolster=0,crown=.010,split=.95,n=(16,10))
   add(box(s*(x-.010),m,belt-.022,.060,l,.030,.010,3),T['top'],node);add(box(s*(x-.038),m-.05,belt-.265,.070,l*.58,.046,.018,4),T['top'],node);add(box(s*(x-.040),m-.05+l*.12,belt-.243,.030,.13,.010,.004,2),HOLE,node)
   e=Vector((s*(x-.020),y1_-.12,belt-.105));add(box(e.x,e.y,e.z,.012,.105,.042,.006,3),SOFT,node);add(tube([tuple(e+Vector((-s*.008,.036,0))),tuple(e+Vector((-s*.020,.010,.002))),tuple(e+Vector((-s*.018,-.032,.002)))],.0062,8,4,flat=1.5),CHROME,node,60)
   if basic or node=='body': # a winder
    o=Vector((s*(x-.022),m+l*.10,belt-.355));add(lathe([(0,.022),(-s*.010,.020),(-s*.012,.001)],20,'x',tuple(o)),SOFT,node);add(tube([tuple(o+Vector((-s*.012,0,0))),tuple(o+Vector((-s*.020,-.050,-.026))),tuple(o+Vector((-s*.022,-.082,-.040)))],.0065,8,4),SATIN,node);add(tube([tuple(o+Vector((-s*.018,-.082,-.040))),tuple(o+Vector((-s*.044,-.082,-.040)))],.0095,10),SOFT,node)
   else:
    for j in range(2):add(box(s*(x-.040),m-.05+l*.20-j*.032,belt-.238,.020,.022,.009,.003,2),SOFT,node)
   # pocket and speaker
   add(box(s*(x-.022),m-.03,.415,.034,l*.66,.115,.012,3),T['low'],node);add(box(s*(x-.022),m-.03,.4735,.022,l*.62,.006,.001),HOLE,node)
   if l>.6:
    o=Vector((s*(x-.020),y1_-.135,.455));add(lathe([(0,.074),(-s*.010,.072),(-s*.011,.064),(-s*.004,.060),(-s*.007,.001)],32,'x',tuple(o)),SOFT,node);[add(lathe([(-s*.0065,q_),(-s*.0095,q_+.002),(-s*.0065,q_+.004)],28,'x',tuple(o)),DARK,node) for q_ in(.012,.024,.036,.048)]
 # ---- overhead: visors, mirror, lamp, grab handles
 zv=H-.118;yv=yA(zv)-.150
 for s in(-1,1):pad(k,.33,.135,.012,at(s*.31,yv+.030,zv+.012,rx(.36)@Matrix(((1,0,0),(0,1,0),(0,0,1)))),T['lining'],T['lining'],bolster=0,crown=.002,split=2,n=(14,8),back=.010);add(tube([(s*.135,yv+.092,zv+.034),(s*.485,yv+.092,zv+.034)],.0045,6),SOFT)
 zm=H-.178;ym=yA(zm)-.095;add(tube([(0,yA(H-.10)-.035,H-.098),(0,ym+.012,zm+.016)],.0075,8),SOFT);add(ball(0,ym,zm,.122,.016,.036,24,.55),SOFT,smooth=60);add(ball(0,ym-.0125,zm,.112,.005,.028,22,.5),MIRROR,smooth=60)
 mid=(A[1]+A[2])/2;add(box(0,mid+.28,H-.068,.14,.085,.020,.008,3),((.62,.60,.54),.4,0,0));add(box(0,mid+.28,H-.0795,.105,.055,.004,.002),((.80,.78,.70),.25,0,0))
 for s in(-1,1):
  for y in(mid+.10,ry_+.16):x=hwz(H-.13)-.085;add(tube([(s*(x+.020),y+.085,H-.112),(s*x,y+.065,H-.128),(s*x,y-.065,H-.128),(s*(x+.020),y-.085,H-.112)],.0075,8,4),T['lining'],smooth=60)
 if S.get('taxi'): # marigolds and a lemon with chillies on the mirror, a prayer card and a cloth on the dashboard
  for i in range(23):
   a=pi*i/22;add(ball(cos(a)*.066,ym-.020,zm-.034-sin(a)*.088,.0092,.0092,.0092,8),((.86,.33,.015) if i%4 else (.90,.60,.03),.85,0,0))
  add(tube([(.095,ym-.012,zm-.02),(.095,ym-.012,zm-.145)],.0010,4),INK);add(ball(.095,ym-.012,zm-.098,.0125,.0125,.0155,14),((.72,.62,.05),.45,0,0))
  for j in range(4):add(tube([(.095,ym-.012,zm-.060-j*.007),(.095+(.022 if j%2 else -.022),ym-.012,zm-.068-j*.007)],lambda t:.0034*(1-t*.7),6),((.05,.22,.03),.4,0,0))
  o=face(-.02,9);add(box(o.x,o.y+.02,o.z+.030,.050,.006,.062,.003,2,rx(-.22)),((.72,.50,.12),.3,.8,0));add(text('ॐ' if False else 'OM',.018,(o.x,o.y+.0155,o.z+.031),rx(pi/2-.22)),((.45,.03,.02),.5,0,0))
 if S.get('police'):o=spot(-.115,31,.01);add(box(o.x-.03,o.y,o.z,.12,.04,.040,.006,2),SOFT);add(tube([(o.x,o.y-.02,o.z-.01),(o.x+.02,o.y-.06,o.z-.10),(o.x+.06,o.y-.02,o.z-.09)],.004,6,6),RUB);add(box(o.x-.075,o.y-.026,o.z+.004,.036,.020,.058,.007,3),SOFT)
def bench(k,x,y,z,w,T,lean=.12,h=.58,ribs=5,rail=True,node='body'):
 """A bus or cart seat for two or more: cushion, sprung back, and a rail to hold on to."""
 add,box,tube=k['add'],k['box'],k['tube'];R=upright(lean)
 pad(k,w,.44,.115,at(x,y+.02,z-.06,k['rx'](.05)),T['side'],T['mid'],node,bolster=.012,split=.93,ribs=ribs,n=(22,16))
 pad(k,w,h,.070,at(x,y-.215,z+.06+h/2,R),T['side'],T['mid'],node,bolster=.010,split=.93,ribs=ribs,n=(22,16),back=.03)
 if rail:
  t=Vector((0,y-.215,z+.06+h/2))+R@Vector((0,h/2+.025,-.02));q=w/2-.03;add(tube([(x-q,t.y+.03,t.z-.20),(x-q,t.y,t.z-.02),(x-q+.05,t.y,t.z+.030),(x+q-.05,t.y,t.z+.030),(x+q,t.y,t.z-.02),(x+q,t.y+.03,t.z-.20)],.011,8,4),SATIN,node,60)
def legs(k,x,y,z,w,floor):
 for s in(-1,1):k['add'](k['tube']([(x+s*(w/2-.08),y+.12,floor),(x+s*(w/2-.08),y+.10,z-.04),(x+s*(w/2-.08),y-.14,z-.04),(x+s*(w/2-.08),y-.16,floor)],.012,8,3),SATIN)
def dials(k,o,lean,spec,w=.30,h=.13):
 """A small panel of round instruments facing the driver at o."""
 add,box,lathe,ry,rx,lerp=k['add'],k['box'],k['lathe'],k['ry'],k['rx'],k['lerp'];R=rx(-lean);P=lambda a,b,d=0:o+R@Vector((a,-d,b))
 def put(ob,f):ob.data.transform(at(*o,R));add(ob,f)
 put(box(0,.012,0,w,.026,h,.010,3),SOFT)
 for x,r,n,a in spec:
  put(lathe([(0,r+.004),(-.005,r+.003),(-.005,r-.001),(0,r-.001)],30,'y',(x,-.001,0),True),CHROME);put(lathe([(-.0012,.001),(-.0012,r-.002)],28,'y',(x,0,0)),DIAL)
  for i in range(n):t=lerp(pi*1.2,-pi*.2,i/(n-1));put(box(x+cos(t)*r*.80,-.0022,sin(t)*r*.80,.0024,.0012,r*.2,0,1,ry(pi/2-t)),INK)
  put(box(x+cos(a)*r*.36,-.0040,sin(a)*r*.36,.0028,.0012,r*.74,0,1,ry(pi/2-a)),((.8,.10,.02),.4,0,6));put(lathe([(0,.006),(-.0065,.005),(-.007,.001)],12,'y',(x,0,0)),DARK)
def garland(k,A,B,sag,n,r=.014):
 a,b=Vector(A),Vector(B)
 for i in range(n):t=i/(n-1);p=a.lerp(b,t)+Vector((0,0,-sag*4*t*(1-t)));k['add'](k['ball'](p.x,p.y,p.z,r,r,r,8),((.86,.33,.015) if i%5 else (.90,.60,.03),.85,0,0))
BUS=dict(side=((.055,.075,.10),.50,0,10),mid=cloth(.045,.10,.20));CART=dict(side=((.30,.035,.045),.48,0,10),mid=((.36,.045,.055),.52,0,10));VAN=dict(side=((.045,.044,.045),.52,0,10),mid=cloth(.20,.17,.13))
def fit_bus(k,W,L):
 add,box,tube=k['add'],k['box'],k['tube']
 for i in range(8):
  y=2.05-i*.80
  for s in(-1,1):bench(k,s*.62,y,1.26,.86,BUS);legs(k,s*.62,y,1.24,.86,1.01)
 bench(k,.62,2.93,1.26,.54,VAN,rail=False);legs(k,.62,2.93,1.24,.54,1.01)
 # poles, straps, luggage rack, lamps, chequered floor strip
 for s in(-1,1):
  add(tube([(s*.30,2.5,2.70),(s*.30,-3.7,2.70)],.014,8),SATIN)
  for i in range(7):y=2.0-i*.85;add(tube([(s*.30,y,2.69),(s*.30,y,2.86)],.009,6),SATIN)
  for i in range(9):y=1.8-i*.6;add(tube([(s*.30,y-.012,2.69),(s*.30,y-.03,2.56),(s*.30,y,2.50),(s*.30,y+.03,2.56),(s*.30,y+.012,2.69)],.006,6,3),SOFT)
  for x in(.74,.90,1.03):add(tube([(s*x,2.3,2.47),(s*x,-3.6,2.47)],.008,6),SATIN)
  for i in range(8):y=2.2-i*.82;add(tube([(s*1.06,y,2.60),(s*1.05,y,2.46),(s*.72,y,2.46),(s*.72,y,2.53)],.008,6,2),SATIN)
 for y in(1.6,0,-1.6,-3.2):add(box(0,y,2.855,.16,.62,.030,.010,3),((.62,.62,.58),.35,0,0))
 add(tube([(-.42,2.62,1.02),(-.42,2.62,2.84)],.016,10),SATIN);add(box(0,-.6,1.013,.52,6.6,.010,.003),RUB)
 for i,(x,z) in enumerate(((.86,2.56),(-.80,2.56),(.88,2.56))):
  if i<2:add(box(math.copysign(.88,x),1.2-i*2.2,z,.26,.62,.18,.05,3),(((.10,.13,.07) if i else (.30,.05,.04)),.85,0,9))
 # driver's place
 dials(k,Vector((.62,L-.62,1.54)),.35,((-.075,.055,9,1.0),(.075,.055,7,2.6),(0,.022,5,1.4)),.34,.15)
 for i in range(6):add(k['lathe']([(0,.009),(-.012,.008),(-.013,.001)],12,'y',(.18+i*.045,L-.632,1.45)),SATIN if i%3 else RED)
 add(tube([(.30,L-1.05,1.0),(.29,L-1.03,1.32),(.33,L-1.0,1.52)],.011,8,3),CHROME);add(k['ball'](.335,L-.998,1.555,.030,.030,.034,14),SOFT)
 for x in(.44,.60,.78):add(box(x,L-.66,1.10,.075,.020,.12,.006,2,k['rx'](-.5)),RUB)
 garland(k,(-.86,L-.31,2.44),(.0,L-.27,2.46),.12,34);garland(k,(.0,L-.27,2.46),(.86,L-.31,2.44),.12,34)
 add(box(0,L-.46,1.545,.13,.03,.16,.006,2,k['rx'](-.2)),((.72,.50,.12),.3,.8,0));add(k['ball'](0,L-.335,2.36,.20,.018,.055,24,.6),SOFT);add(k['ball'](0,L-.353,2.36,.185,.006,.046,24,.6),MIRROR)
def fit_pickup(k):
 add,box,tube=k['add'],k['box'],k['tube'];bench(k,0,.82,.80,1.22,VAN,.10,.56,rail=False)
 for x in(-.34,.34):pad(k,.27,.17,.045,at(x,.545,1.475,upright(.10)),VAN['side'],VAN['mid'],bolster=0,split=.74,n=(12,10),back=.045,sq=5)
 rows=[]
 for x in(-.63,-.45,-.25,0,.16,.34,.52,.63):
  g=exp(-((x-.34)/.17)**4);rows.append([Vector((x,y-.03*g*(z>1.0),z+.05*g*(z>1.05))) for y,z in((1.72,.90),(1.70,1.09),(1.50,1.12),(1.44,1.10),(1.425,1.02),(1.45,.93),(1.52,.86))])
 add(k['grid'](rows),TRIM['suv']['top'],smooth=50);dials(k,Vector((.34,1.408,1.075)),.25,((-.055,.042,9,1.2),(.055,.042,7,2.5)),.24,.105)
 add(box(0,1.428,1.02,.17,.02,.05,.004,2),SOFT);add(box(0,1.417,1.026,.08,.002,.018,.001),DIAL)
 for x in(-.055,0,.055):add(k['lathe']([(0,.017),(-.016,.014),(-.017,.001)],16,'y',(x,1.445,.95)),SATIN)
 add(tube([(-.0,1.18,.46),(0,1.16,.78),(.0,1.15,.93)],.010,8,3),CHROME);add(k['ball'](0,1.15,.955,.024,.024,.028,14),SOFT);add(box(0,1.12,.50,.24,.55,.16,.03,2),TRIM['suv']['low'])
 for x in(.24,.34,.45):add(box(x,1.50,.52,.05,.014,.08,.004,2,k['rx'](-.5)),RUB)
 garland(k,(-.09,1.42,1.60),(.09,1.42,1.60),.09,17,.0095);add(k['ball'](0,1.44,1.62,.10,.014,.032,20,.6),SOFT);add(k['ball'](0,1.428,1.62,.092,.005,.026,20,.6),MIRROR)
 for s in(-1,1):R=Matrix(((0,0,-s),(1,0,0),(0,1,0)));pad(k,.80,.42,.018,at(s*.70,1.12,.80,R),TRIM['suv']['low'],VAN['mid'],bolster=0,crown=0,split=2,n=(14,10));add(box(s*.665,1.02,.93,.06,.36,.04,.014,3),TRIM['suv']['top']);add(tube([(s*.675,1.34,.90),(s*.660,1.28,.905),(s*.668,1.22,.90)],.006,8,3),CHROME)
