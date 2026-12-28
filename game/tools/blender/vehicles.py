# Models the vehicles from curves and solids and writes app/src/main/assets/ride-<name>.glb with three levels of detail.
# blender -b --factory-startup -P tools/blender/vehicles.py -- [names] [--preview dir]
# Blender axes: x right, y forward, z up. The exporter turns that into the game's x right, y up, -z forward.
import bpy,bmesh,sys,os,math,json
import numpy as np
from mathutils import Vector,Matrix
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);import cabins;OUT=os.path.join(HERE,'..','..','app','src','main','assets')
sin,cos,pi,tau=math.sin,math.cos,math.pi,math.tau
# finish: colour, roughness, metalness, glow (0 none, 1 head lamp, 2 tail and brake, 3 indicator, 4 paint, 5 glass, 6 dial, 7 red and 8 blue beacon)
BLACK=((.018,.018,.02),.55,0,0);RUBBER=((.022,.022,.023),.92,0,0);CHROME=((.86,.87,.88),.12,1,0);STEEL=((.48,.49,.5),.34,1,0);DARK=((.05,.052,.055),.42,.7,0);CLOTH=((.10,.095,.09),.95,0,0);LEATHER=((.055,.035,.025),.55,0,0);BEIGE=((.36,.31,.24),.85,0,0);UNDER=((.008,.008,.009),.9,0,0)
LAMP=((.95,.95,.92),.12,0,1);TAIL=((.42,.012,.012),.16,0,2);AMBER=((.75,.22,.02),.18,0,3);PAINT=((1,1,1),.35,.2,4);GLASS=((.03,.04,.045),.04,0,5);DIAL=((.02,.02,.022),.2,0,6);PLATE=((.86,.86,.84),.5,0,0);TAXI=((.92,.62,.05),.5,0,0);ALLOY=((.55,.56,.58),.28,.95,0)
parts=[]
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
 for c in(bpy.data.meshes,bpy.data.curves,bpy.data.materials):
  for x in list(c):c.remove(x)
 parts.clear()
def make(V,F,name='part'):
 me=bpy.data.meshes.new(name);me.from_pydata([tuple(v) for v in V],[],F);me.validate();me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def fix(o):
 bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(o.data);bm.free();return o
def add(o,finish,node='body',smooth=35,mirror=False):
 o['node']=node;o['finish']=json.dumps(finish);o['smooth']=smooth;parts.append(o)
 if mirror:
  d=o.copy();d.data=o.data.copy();bpy.context.collection.objects.link(d)
  for v in d.data.vertices:v.co.x*=-1
  d.data.flip_normals();parts.append(d)
 return o
def only(o):bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def mod(o,kind,**k):
 only(o);m=o.modifiers.new('m',kind)
 for a,b in k.items():setattr(m,a,b)
 bpy.ops.object.modifier_apply(modifier=m.name);return o
def dup(o):d=o.copy();d.data=o.data.copy();bpy.context.collection.objects.link(d);return d
def drop(*a):
 for o in a:bpy.data.objects.remove(o)
def cut(a,b,op='DIFFERENCE',keep=False,least=.35):
 # A solver sometimes throws the whole body away; then the next one tries. Hollowing out a slab rightly removes nearly all of it: least=0.
 before=a.data.copy();size=lambda m:sum(p.area for p in m.polygons);was=size(before)
 for solver in('EXACT','MANIFOLD','FLOAT'):
  mod(a,'BOOLEAN',operation=op,object=b,solver=solver)
  if op=='INTERSECT' and len(a.data.polygons) or op!='INTERSECT' and size(a.data)>was*least and len(a.data.polygons):break
  print('RETRY',op,solver,len(a.data.polygons));a.data=before.copy()
 bpy.data.meshes.remove(before)
 if not keep:drop(b)
 return a
# ---- solids
def grid(rows,close_u=True,caps=True):
 n=len(rows[0]);V=[p for r in rows for p in r];F=[]
 for i in range(len(rows)-1):
  for j in range(n if close_u else n-1):F.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
 if caps:F.append(tuple(range(n))[::-1]);F.append(tuple((len(rows)-1)*n+j for j in range(n)))
 return fix(make(V,F))
def lathe(profile,n=40,axis='x',at=(0,0,0),closed=False):
 # profile: (distance along the axis, radius)
 rows=[]
 for i in range(n):
  a=i/n*tau;r=[]
  for h,q in profile:r.append({'x':(h,q*cos(a),q*sin(a)),'y':(q*cos(a),h,q*sin(a)),'z':(q*cos(a),q*sin(a),h)}[axis])
  rows.append([Vector(p)+Vector(at) for p in r])
 m=len(profile);V=[p for r in rows for p in r];F=[]
 for i in range(n):
  for j in range(m if closed else m-1):F.append((i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j))
 return fix(make(V,F))
def box(x,y,z,sx,sy,sz,bev=.01,seg=2,rot=None):
 bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
 if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(sx,sy,sz)*.49),segments=seg,affect='EDGES',profile=.5)
 if rot:bmesh.ops.rotate(bm,cent=(0,0,0),matrix=rot,verts=bm.verts)
 bmesh.ops.translate(bm,vec=(x,y,z),verts=bm.verts);me=bpy.data.meshes.new('box');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('box',me);bpy.context.collection.objects.link(o);return o
def rx(a):return Matrix.Rotation(a,3,'X')
def ry(a):return Matrix.Rotation(a,3,'Y')
def rz(a):return Matrix.Rotation(a,3,'Z')
def ball(x,y,z,sx,sy,sz,n=20,e=1,rot=None):
 # superellipsoid; e<1 is boxier
 rows=[];f=lambda v:math.copysign(abs(v)**e,v)
 for i in range(1,n//2):
  a=-pi/2+i/(n//2)*pi;rows.append([Vector((f(cos(a))*f(cos(b))*sx,f(cos(a))*f(sin(b))*sy,f(sin(a))*sz)) for b in [j/n*tau for j in range(n)]])
 o=grid(rows)
 if rot:o.data.transform(rot.to_4x4())
 o.data.transform(Matrix.Translation((x,y,z)));return o
def smoothpath(P,n=6,loop=False):
 P=[Vector(p) for p in P];out=[];m=len(P)
 for i in range(m if loop else m-1):
  g=lambda k:P[k%m] if loop else P[max(0,min(m-1,k))];a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
  for j in range(n):t=j/n;out.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-3*c+d-a)*t**3))
 if not loop:out.append(P[-1])
 return out
def tube(P,r,n=10,step=6,loop=False,flat=1):
 P=smoothpath(P,step,loop) if len(P)>2 or loop else [Vector(p) for p in P];R=r if callable(r) else lambda t:r;rows=[];up=None;m=len(P)
 for i,p in enumerate(P):
  d=((P[(i+1)%m]-P[i-1]) if loop else (P[min(i+1,m-1)]-P[max(i-1,0)])).normalized()
  if up is None:up=Vector((0,0,1)) if abs(d.z)<.9 else Vector((0,1,0))
  s=d.cross(up).normalized();up=s.cross(d).normalized();q=R(i/max(1,m-1));rows.append([p+s*cos(a)*q+up*sin(a)*q*flat for a in [j/n*tau for j in range(n)]])
 if loop:
  V=[p for w in rows for p in w];return fix(make(V,[(i*n+j,i*n+(j+1)%n,((i+1)%m)*n+(j+1)%n,((i+1)%m)*n+j) for i in range(m) for j in range(n)]))
 return grid(rows)
def prism(poly,axis,a,b):
 # polygon in the plane across the axis, extruded from a to b. x: (y,z), y: (x,z), z: (x,y)
 f={'x':lambda p,h:(h,p[0],p[1]),'y':lambda p,h:(p[0],h,p[1]),'z':lambda p,h:(p[0],p[1],h)}[axis];n=len(poly);V=[f(p,a) for p in poly]+[f(p,b) for p in poly]
 return fix(make(V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]))
def soften(poly,r=.05,n=4):
 out=[];P=[Vector(p) for p in poly]
 for i,p in enumerate(P):
  a,b=P[i-1],P[(i+1)%len(P)];u=(a-p);v=(b-p);k=min(r,u.length*.45,v.length*.45);s=p+u.normalized()*k;e=p+v.normalized()*k
  for j in range(n+1):t=j/n;out.append(tuple((s*(1-t)+p*t)*(1-t)+(p*(1-t)+e*t)*t))
 return out
def text(s,size,at,rot,extrude=.0008):
 c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=extrude;c.align_x='CENTER';c.align_y='CENTER';c.resolution_u=2;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);only(o);bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.data.transform(rot.to_4x4());o.data.transform(Matrix.Translation(at));return o
def lerp(a,b,t):return a+(b-a)*t
def inset(poly,d):
 # Move an outline in (or out, if negative) by a fixed distance.
 P=[Vector(p) for p in poly];n=len(P);area=sum(P[i].x*P[(i+1)%n].y-P[(i+1)%n].x*P[i].y for i in range(n));k=1 if area>0 else -1;out=[]
 for i in range(n):
  a=(P[i]-P[i-1]);b=(P[(i+1)%n]-P[i]);a=a.normalized() if a.length>1e-7 else b.normalized();b=b.normalized() if b.length>1e-7 else a;m=Vector((-a.y-b.y,a.x+b.x))*k;m=m.normalized() if m.length>1e-6 else Vector((0,0));out.append(tuple(P[i]+m*d))
 return out
def curve(K,x):
 # smooth keyed curve: [(x,value)...]
 if x<=K[0][0]:return K[0][1]
 for (a,u),(b,v) in zip(K,K[1:]):
  if x<=b:t=(x-a)/(b-a);t=t*t*(3-2*t);return u+(v-u)*t
 return K[-1][1]
# ---- wheels
def wheel(node,r,w,rim,at,style='alloy',side=1):
 k=r-rim;P=[(-w*.36,rim-.004),(-w*.5,rim+k*.18),(-w*.53,rim+k*.5),(-w*.49,rim+k*.80),(-w*.40,r-.006),(-w*.33,r)]
 for g in(-.17,0,.17):P+=[(w*(g-.045),r+.0015),(w*(g-.03),r-.009),(w*(g+.03),r-.009),(w*(g+.045),r+.0015)]
 P+=[(w*.33,r),(w*.40,r-.006),(w*.49,rim+k*.80),(w*.53,rim+k*.5),(w*.5,rim+k*.18),(w*.36,rim-.004)]
 t=lathe(P,64);
 # tread blocks and shoulder sipes
 for v in t.data.vertices:
  q=math.hypot(v.co.y,v.co.z)
  if q>r-.007:
   a=math.atan2(v.co.z,v.co.y)/tau*64
   if int(round(a))%2:s=(r-.006)/q if abs(v.co.x)>w*.2 else (r-.0015)/q;v.co.y*=s;v.co.z*=s
 add(t,RUBBER,node,50);add(lathe([(-w*.37,rim-.002),(-w*.40,rim+.006),(-w*.36,rim+.004),(-w*.30,rim-.018),(w*.05,rim-.03),(w*.30,rim-.018),(w*.36,rim+.004),(w*.40,rim+.006),(w*.37,rim-.002)],48),ALLOY if style!='steel' else STEEL,node,50)
 f=side*w*.30
 if style in('alloy','sport'):
  n=5 if style=='alloy' else 7
  for i in range(n):
   a=i/n*tau
   for d in((-.17,.17) if style=='alloy' else (0,)):
    rows=[]
    for q in range(6):
     t_=q/5;R=lerp(.045,rim-.012,t_);b=a+d*(t_**.7);c=Vector((f+side*(-.018+.022*(t_*(1-t_)*4)**.5-.010*t_),R*cos(b),R*sin(b)));s=Vector((0,-sin(b),cos(b)))*(lerp(.021,.013,t_) if style=='alloy' else lerp(.026,.019,t_));rows.append([c-s,c+s,c+s*.8-Vector((side*.026,0,0)),c-s*.8-Vector((side*.026,0,0))])
    add(grid(rows),ALLOY,node,40)
  add(lathe([(f-side*.03,.004),(f-side*.03,.062),(f-side*.004,.060),(f+side*.004,.050),(f+side*.006,.030),(f+side*.012,.028),(f+side*.013,.001)],28),ALLOY,node,40)
  for i in range(5):a=(i+.5)/5*tau;add(lathe([(f-side*.002,.001),(f-side*.002,.0085),(f+side*.010,.008),(f+side*.011,.001)],6,'x',(0,.040*cos(a),.040*sin(a))),DARK,node)
 elif style=='steel':
  add(lathe([(f-side*.05,.001),(f-side*.05,.07),(f-side*.02,.075),(f-side*.015,rim*.55),(f-side*.045,rim*.78),(f-side*.03,rim-.01)],40),STEEL,node,40)
  for i in range(8):a=i/8*tau;add(lathe([(f-side*.02,.001),(f-side*.02,.012),(f+side*.004,.011),(f+side*.005,.001)],6,'x',(0,.105*cos(a),.105*sin(a))),DARK,node)
 elif style=='spoke':
  add(lathe([(-.055,.016),(-.055,.044),(-.045,.046),(-.04,.03),(.04,.03),(.045,.046),(.055,.044),(.055,.016)],24),STEEL,node,40)
  for i in range(36):
   a=i/36*tau;b=a+(.42 if i%4<2 else -.42);s=1 if i%2 else -1;add(tube([(s*.047,.042*cos(a),.042*sin(a)),(s*.012,(rim-.015)*cos(b),(rim-.015)*sin(b))],.0021,4),CHROME,node)
 if style!='spoke':
  add(lathe([(-side*.012,.001),(-side*.012,.052),(-side*.006,.055),(-side*.006,rim*.80),(side*.012,rim*.80),(side*.012,.052),(side*.02,.05),(side*.02,.001)],40),STEEL,node,40)
 return dict(node=node,at=at,r=r,w=w)
# ---- cars
def car(S):
 L,W,H=S['L']/2,S['W']/2,S['H'];belt=S['belt'];r=S['r'];yf,yr=S['axles'];nose,tail=S['nose'],S['tail']
 top=lambda y,g=0:curve(S['top'],y/L)+g
 def sills(y,g=0):return curve([(-1,.30),(-.72,.215),(.72,.205),(1,.27)],y/L)-g
 def shell(g=0,ny=56,nz=44):
  rows=[]
  for i in range(ny+1):
   t=-1+2*i/ny;y=math.copysign(1-(1-abs(t))**1.9,t)*(L+g) if abs(t)>.0 else 0;q=abs(y)/(L+g);n=S.get('plan',5.5);e=max(.0,1-q**n)**(1/n);e=max(e,.02) if q<1 else .02
   # the plan narrows a little to nose and tail
   w=(W+g)*e*(1-.05*max(0,q-.45)*(1.6 if y>0 else 1.1));ev=max(.05,1-q**14)**(1/9);hi,lo=top(y,g),sills(y,g);c=(hi+lo)/2;h=(hi-lo)/2*ev;row=[]
   for j in range(nz):
    a=j/nz*tau;ca,sa=cos(a),sin(a);m=7 if sa>0 else 9;x=math.copysign(abs(ca)**(2/m),ca);z=math.copysign(abs(sa)**(2/(5.2 if sa>0 else 6)),sa);zz=c+h*z;v=(zz-lo)/(hi-lo+1e-6)
    side=1-.055*max(0,.30-v)*2-.07*max(0,v-.62)**1.1*1.4+.014*math.exp(-((zz-S['crease'])/.028)**2)-.010*math.exp(-((zz-S['crease']+.10)/.07)**2)
    flare=.016*sum(math.exp(-((y-k)/(r*1.25))**2)*math.exp(-((zz-r*1.1)/.22)**2) for k in(yf,yr));zz+=.018*(1-(abs(x)))*(sa>0)*(1-abs(x)**2)
    row.append(Vector((x*(w*side+flare*(abs(x)>.8)),y,zz)))
   rows.append(row)
  return grid(rows)
 # glasshouse as stacked plan sections
 A=S['cabin'] # windscreen base y, top y, rear top y, rear base y
 def house(g=0,nu=12,nv=56,lo=0):
  rows=[]
  for i in range(nu+6):
   u=min(1,i/nu);z=lerp(belt-.10+lo,H-.055,u) if i<=nu else H-.055+[.022,.038,.049,.055,.0555][i-nu-1];k=1 if i<=nu else [.955,.86,.62,.25,.02][i-nu-1];uu=(z-belt)/(H-belt);uu=max(uu,0);y0=lerp(A[0],A[1],uu**.96)+g;y1=lerp(A[3],A[2],uu**1.05)-g;hw=lerp(S['wb'],S['wt'],max(0,uu)**1.15)+g;cy,hy=(y0+y1)/2,(y0-y1)/2;row=[]
   for j in range(nv):a=j/nv*tau;ca,sa=cos(a),sin(a);n=4.2 if sa>0 else 5;x=math.copysign(abs(ca)**(2/6),ca);y=math.copysign(abs(sa)**(2/n),sa);row.append(Vector((x*hw*k,cy+y*hy*(1-(1-k)*.8),z+(g if i>nu else 0)+.012*(1-x*x)*(i>=nu-1))))
   rows.append(row)
  return grid(rows)
 zt=H-.115;yA=lambda z:lerp(A[0],A[1],max(0,(z-belt)/(H-belt))**.96);yC=lambda z:lerp(A[3],A[2],max(0,(z-belt)/(H-belt))**1.05);zb=belt+.035;B=S['pillar'];hwz=lambda z:lerp(S['wb'],S['wt'],max(0,(z-belt)/(H-belt))**1.15)
 side=[soften([(yA(zb)-.27,zb),(yA(zt)-.185,zt),(B+.032,zt),(B+.032,zb)],.035),soften([(B-.032,zb),(B-.032,zt),(yC(zt)+S['c'][0],zt),(yC(zb)+S['c'][1],zb)],.04)]
 if S.get('quarter'):q=S['quarter'];side.append(soften([(yC(zb)+q[0],zb+.02),(yC(zt)+q[1],zt),(yC(zt)+q[2],zt-.02),(yC(zb)+q[3],zb+.04)],.03))
 front=soften([(-hwz(zb)+.100,belt+.005),(-hwz(zt)+.088,H-.085),(hwz(zt)-.088,H-.085),(hwz(zb)-.100,belt+.005)],.06);rz0=belt+S.get('rear0',.09);rear=soften([(-hwz(rz0)+.10,rz0),(-hwz(zt)+.10,H-.10),(hwz(zt)-.10,H-.10),(hwz(rz0)-.10,rz0)],.07);mid=(A[1]+A[2])/2
 def openings(g=0):
  out=[]
  for p in side:
   c=Vector((sum(a[0] for a in p)/len(p),sum(a[1] for a in p)/len(p)));q=[tuple(c+(Vector(a)-c)*(1+g/ .3)) for a in p];out+=[prism(q,'x',.30,1.4),prism(q,'x',-1.4,-.30)]
  gg=lambda P:[(a*(1+g/.6),belt+(b-belt)*(1+g/.45)) for a,b in P];out+=[prism(gg(front),'y',mid+.35,L+1),prism(gg(rear),'y',-L-1,mid-.35)];return out
 solid=lambda g=0:cut(shell(g),house(g),'UNION')
 # room for the people inside
 def cabin():
  c=house(-.045);y0,y1=A[0]-.17,max(A[3]+.13,-L*.80);tub=box(0,(y0+y1)/2,(belt+.24)/2,(W-.17)*2,y0-y1,belt-.38,.05);return cut(c,tub,'UNION')
 body=solid();cut(body,cabin())
 for o in openings():cut(body,o)
 arches=lambda R,d0=W-.27,d1=W+.3:[lathe([(s*d0,.001),(s*d0,R),(s*d1,R),(s*d1,.001)],56,'x',(0,y,r)) for y in(yf,yr) for s in(-1,1)]
 for o in arches(r+.052):cut(body,o)
 door0=soften([(yA(zb)-.02+S.get('door0',0),.29),(yA(belt)+.0+S.get('door0',0),belt-.05),(yA(zb)-.10,belt+.02),(yA(zt)-.045,H-.075),(B,H-.075),(B,.29)],.05,3);leaf=lambda g,s:prism(inset(door0,g),'x',s*.45,s*1.4);DOOR={1:'door0',-1:'door1'}
 for s in(1,-1):d=dup(body);cut(d,leaf(.0022,s),'INTERSECT');cut(body,leaf(-.0022,s));add(d,PAINT,DOOR[s])
 # shut lines: thin cuts that expose a dark inner skin a few millimetres down
 w_=.0042
 def seam(poly,axis,a,b,closed=True):
  P=[Vector(p) for p in poly];n=len(P);V=[];F=[]
  for i in range(n if closed else n-1):
   p,q=P[i],P[(i+1)%n];d=(q-p)
   if d.length<1e-4:continue
   m=Vector((-d.y,d.x)).normalized()*w_/2;e=d.normalized()*w_/2;o=prism([tuple(p-e-m),tuple(q+e-m),tuple(q+e+m),tuple(p-e+m)],axis,a,b);yield o
 k=yr+r+.075
 door1=soften([(B,.29),(B,H-.075),(yC(zt)+S['c'][0]-.05,H-.075),(yC(zb)+S['c'][1]-.05,belt-.02),(k,r+.32),(k+.02,.29)],.06,3);cutters=[]
 for d in(door1,):
  for s in(-1,1):cutters+=list(seam(d,'x',s*.45,s*1.4))
 hood=[(-W*.80,L*.99),(-W*.83,A[0]+.10),(-W*.60,A[0]+.035),(W*.60,A[0]+.035),(W*.83,A[0]+.10),(W*.80,L*.99)];cutters+=list(seam(soften(hood,.06,3),'z',nose-.02,belt+.25,False))
 zl=S.get('gate',.50);cutters+=list(seam(soften([(-W*.62,belt-.02),(-W*.66,zl+.04),(-W*.60,zl),(W*.60,zl),(W*.66,zl+.04),(W*.62,belt-.02)],.05,3)[3:-3],'y',-L-1,-L+.20,False))
 from mathutils.bvhtree import BVHTree
 skin=BVHTree.FromObject(body,bpy.context.evaluated_depsgraph_get())
 for c in cutters:cut(body,c)
 # Keep only what lies on the original skin: the deep groove walls are never seen.
 bm=bmesh.new();bm.from_mesh(body.data);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.delete(bm,geom=[f for f in bm.faces if (skin.find_nearest(f.calc_center_median())[3] or 0)>.008],context='FACES');bm.to_mesh(body.data);bm.free()
 inner=solid(-.007);cut(inner,cabin())
 for o in openings(-.004)+arches(r+.045)+[leaf(-.010,s) for s in(1,-1)]:cut(inner,o)
 add(body,PAINT);add(inner,UNDER)
 # ---- conforming parts: a grown copy of the body, cropped to an outline
 def patch(p,g,finish,mirror=False,holes=(),back=.05,smooth=35,node='body'):
  o=solid(g);cut(o,p,'INTERSECT')
  if back:
   i=solid(-back);cut(o,i,least=0)
  for h in holes:cut(o,h)
  return add(o,finish,node,smooth,mirror)
 for q,o in enumerate(openings(.010)):
  g=solid(-.012);cut(g,o,'INTERSECT');i=solid(-.017);cut(g,i,least=0);add(g,GLASS,{0:'door0',1:'door1'}.get(q,'body'))
 # cladding round the arches and along the sills
 ring=lambda y,s:lathe([(s*(W-.2),r+.040),(s*(W+.2),r+.040),(s*(W+.2),r+S['clad']),(s*(W-.2),r+S['clad'])],56,'x',(0,y,r),True)
 if S['clad']>.05:
  for y in(yf,yr):patch(ring(y,1),.007,BLACK,True,[box(0,y,-.36,4,4,1.18,0)] )
  patch(box(W,(yf+yr)/2,.265,.5,yf-yr-2*r-.10,.13,0),.008,BLACK,True)
  patch(box(0,L,.30,3,.62,.20,0),.007,BLACK,False,arches(r+.05));patch(box(0,-L,.33,3,.62,.24,0),.007,BLACK,False,arches(r+.05))
 # ---- face: lamps, grille, intake
 lamp=soften(S['lamp'],.02,3);front_=lambda P,d=.62:prism(P,'y',L-d,L+.4)
 # the headlamp is a tray let into the wing, with a reflector for each bulb behind its own lens
 SILVER=((.58,.59,.61),.24,.9,0);tray=solid(.05);cut(tray,front_(lamp),'INTERSECT');cut(tray,solid(-.040),least=0);tray2=dup(tray);tray2.data.transform(Matrix.Diagonal((-1,1,1,1)));tray2.data.flip_normals()
 for o in(body,inner):
  for q in(tray,tray2):cut(o,q,keep=True)
 drop(tray,tray2);patch(front_(lamp),-.0385,SILVER,True,back=.046);wall=solid(.0015);cut(wall,front_(lamp),'INTERSECT');cut(wall,front_(inset(lamp,.0045)),least=0);cut(wall,solid(-.039),least=0);add(wall,SILVER,mirror=True);wall=solid(.004);cut(wall,front_(inset(lamp,-.004)),'INTERSECT');cut(wall,front_(inset(lamp,.003)),least=0);cut(wall,solid(-.004),least=0);add(wall,BLACK,mirror=True);cx=sum(p[0] for p in lamp)/len(lamp);cz=sum(p[1] for p in lamp)/len(lamp)
 ref=solid(.0);tree=BVHTree.FromObject(ref,bpy.context.evaluated_depsgraph_get())
 def on(x,z,s=1):h=tree.ray_cast(Vector((x,s*4,z)),Vector((0,-s,0)));return (h[0],h[1]) if h[0] else (Vector((x,s*L,z)),Vector((0,s,0)))
 def onside(y,z):h=tree.ray_cast(Vector((3,y,z)),Vector((-1,0,0)));return (h[0],h[1]) if h[0] else (Vector((W,y,z)),Vector((1,0,0)))
 def lean(o,p,n,k=.5):
  # turn a round part made about the y axis part of the way towards the panel it sits in, and put it there
  d=(Vector((0,1 if n.y>0 else -1,0))*(1-k)+n*k).normalized();o.data.transform(Matrix.Translation(p)@Vector((0,1 if n.y>0 else -1,0)).rotation_difference(d).to_matrix().to_4x4());return o
 for dx in S['bulbs']:
  p,n=on(cx+dx,cz);R=S.get('bulb',.046);p=p+Vector((0,-.030,0));add(lean(lathe([(.020,R+.006),(.024,R+.004),(.022,R),(.008,R*.80),(-.006,R*.45),(-.010,.001)],36,'y'),p,n,.35),CHROME,mirror=True,smooth=50);add(lean(ball(0,.004,0,R*.30,.016,R*.30,18),p,n,.35),LAMP,mirror=True)
  add(lean(lathe([(.021,R-.001),(.026,R*.8),(.029,R*.45),(.030,.001)],30,'y'),p,n,.35),((.80,.83,.86),.05,.55,1),mirror=True,smooth=70)
 xo=max(q[0] for q in lamp);p,n=on(xo-.055,cz+.01);add(lean(ball(0,-.028,0,.026,.012,.030,18,.8),p,n,.6),AMBER,mirror=True)
 patch(front_(soften(S['drl'],.006,2)),.0105,((.95,.96,1),.2,0,1),True,back=.008);patch(front_(soften(S['grille'],.03,3)),.004,UNDER,back=.03)
 gx=[p[0] for p in S['grille']];gz=[p[1] for p in S['grille']];n=0 if S.get('slots') else S.get('bars',4)
 for i in range(S.get('slots',0)): # upright bars of body colour with dark gaps
  x=lerp(min(gx)+.02,max(gx)-.02,i/(S['slots']-1));q,_=on(x,(min(gz)+max(gz))/2);add(box(x,q.y+.004,(min(gz)+max(gz))/2,.052,.022,max(gz)-min(gz)-.01,.009),PAINT)
 for i in range(n):
  z=lerp(min(gz)+.018,max(gz)-.018,i/(n-1));hw=max(gx)*(.96 if S.get('straight') else lerp(.86,.98,i/(n-1)));P=[on(lerp(-hw,hw,j/12),z)[0]+Vector((0,.007,0)) for j in range(13)];add(tube(P,.0062,8,2),CHROME if S.get('chrome',True) else BLACK)
 patch(front_(soften(S['intake'],.03,3)),.0095,UNDER,back=.03);p,_=on(0,(min(gz)+max(gz))/2);add(lathe([(-.012,.040),(.002,.040),(.007,.037),(.006,.031),(.001,.030)],36,'y',tuple(p+Vector((0,.012,0)))),CHROME);add(prism([(-.024,-.012),(-.008,.014),(0,.003),(.008,.018),(.024,-.012)],'y',p.y+.010,p.y+.018),CHROME).data.transform(Matrix.Translation((0,0,p.z)))
 for i in range(3):
  z=S['intake'][0][1]+.03+i*.03;hw=max(q[0] for q in S['intake'])*.9;add(tube([on(lerp(-hw,hw,j/8),z)[0]+Vector((0,.011,0)) for j in range(9)],.0035,6,2),BLACK)
 p,n=on(S['fog'][0],S['fog'][1]);add(lean(lathe([(-.02,.047),(.008,.049),(.010,.041),(-.004,.036)],28,'y'),p,n,.9),BLACK,mirror=True);add(lean(lathe([(-.003,.037),(.004,.030),(.007,.014),(.0075,.001)],24,'y'),p,n,.9),LAMP,mirror=True,smooth=70)
 # ---- tail
 rear_=lambda P,d=.34:prism(P,'y',-L-.4,-L+d);t=soften(S['rear'],.02,3);patch(rear_(t),.006,TAIL,True,back=.03);patch(rear_(soften(S['ind'],.012,2)),.0085,AMBER,True,back=.02);patch(rear_(soften(S['rev'],.012,2)),.0085,((.8,.8,.8),.15,0,0),True,back=.02)
 for x in(W*.62,):p,_=on(x,.335,-1);add(box(p.x,p.y+.002,p.z,.13,.02,.035,.006),TAIL,mirror=True)
 # ---- plates
 for s,z in((1,S['plate'][0]),(-1,S['plate'][1])):
  p,_=on(0,z,s);y=p.y+s*.014;f=TAXI if S.get('taxi') else PLATE;add(box(0,y,z,.50,.012,.115,.004),f);add(box(0,y-s*.004,z,.52,.012,.135,.006),BLACK);add(text(S['number'],.071,(0,y+s*.0068,z-.002),(rz(pi) if s>0 else Matrix.Identity(3))@rx(pi/2)),((.01,.01,.01),.6,0,0))
 # ---- handles, mirrors, wipers, rails, aerial
 for y in(B+.13,yr+r+.20 if S.get('handle1') is None else S['handle1']):
  p,_=onside(y,S['crease']+.055);add(tube([(p.x-.012,y+.085,p.z),(p.x+.026,y+.062,p.z),(p.x+.030,y,p.z),(p.x+.026,y-.062,p.z),(p.x-.012,y-.085,p.z)],.0105,8,4,flat=.7),CHROME if S.get('chrome',True) else PAINT,mirror=True);add(ball(p.x-.012,y,p.z,.016,.055,.024,14),UNDER,mirror=True)
  if y>B:
   for o,k_ in zip(parts[-4:],('door0','door1','door0','door1')):o['node']=k_
 my,mz=yA(zb)-.14,belt+.085;q,_=onside(my-.03,belt-.05);add(tube([(q.x-.03,my-.03,belt-.05),(q.x+.03,my-.01,belt-.01),(W+.03,my+.005,mz-.03),(W+.06,my+.01,mz-.02)],.022,8,4,flat=.6),BLACK,mirror=True);add(ball(W+.115,my+.015,mz,.112,.062,.072,22,.62),PAINT,mirror=True);add(ball(W+.115,my-.036,mz,.094,.016,.056,18,.5),((.7,.72,.74),.03,1,0),mirror=True);add(box(W+.19,my+.045,mz,.05,.03,.012,.005),AMBER,mirror=True)
 for i,o in enumerate(parts[-8:]):o['node']=('door0','door1')[i%2]
 for x0,x1 in((-.52,.02),(.05,.56)):
  q=lambda x,z:Vector((x,yA(z)+.005-(abs(x)/S['wb'])**4*.16,z));add(tube([q(x0+.12,belt-.015)+Vector((0,.05,0)),q((x0+x1)/2,belt+.045),q(x1,belt+.075)],.006,6,4),BLACK);add(tube([q(x0+.10,belt+.035),q(x1+.06,belt+.105)],.005,5),BLACK)
 if S.get('rails'):
  x=S['wt']-.045;add(tube([(x,A[1]-.28,H-.03),(x,A[1]-.36,H+.028),(x,(A[1]+A[2])/2,H+.036),(x,A[2]+.24,H+.028),(x,A[2]+.16,H-.03)],.014,10,6,flat=.7),((.35,.36,.37),.35,.9,0),mirror=True)
 add(prism([(A[2]+.26,H-.005),(A[2]+.14,H+.055),(A[2]+.10,H+.055),(A[2]+.09,H-.005)],'x',-.012,.012),BLACK)
 if S.get('taxi'):add(box(0,mid+.15,H+.075,.42,.14,.10,.03,3),((.95,.75,.15),.35,0,3));add(text('TAXI',.085,(0,mid+.225,H+.073),rz(pi)@rx(pi/2)),((.02,.02,.02),.6,0,0));add(text('TAXI',.085,(0,mid+.075,H+.073),rx(pi/2)),((.02,.02,.02),.6,0,0))
 # ---- the inside of the cabin is in cabins.py
 fy,fz,ry_=S['seat'];dy=yA(belt)-.36;st=Vector((.36,dy-.26,belt-.045));tl=.42 # the wheel leans this far from upright
 ringp=[(cos(a)*.182,0,sin(a)*.182) for a in [i/36*tau for i in range(36)]];o=tube(ringp,.0145,12,1,True);add(o,((.028,.027,.027),.55,0,10),'steer',60)
 HUB=((.032,.032,.034),.6,0,10);SPOKE=((.30,.31,.32),.35,.85,0) if not S.get('taxi') else HUB
 add(ball(0,.010,-.004,.066,.026,.056,24,.62),HUB,'steer',60);add(lathe([(-.017,.001),(-.0165,.016),(-.013,.018)],24,'y',(0,0,-.002)),CHROME,'steer')
 for a in(.12,pi-.12,-pi/2):
  d=Vector((cos(a),0,sin(a)));n=Vector((-sin(a),0,cos(a)));rows=[]
  for u_ in(0,.25,.5,.75,1):c=d*lerp(.045,.176,u_)+Vector((0,.014-.012*u_,0));w=n*lerp(.024,.012,u_**.7);e=Vector((0,.006,0));rows.append([c-w-e*.5,c-e,c+w-e*.5,c+w*.8+e,c-w*.8+e])
  add(grid(rows),SPOKE,'steer',50)
 for s in(-1,1):add(box(s*.098,-.002,.012,.044,.010,.017,.004,2),((.018,.018,.019),.5,0,0),'steer')
 cabins.fit(globals(),S,dict(solid=solid,W=W,L=L,H=H,belt=belt,A=A,B=B,yA=yA,hwz=hwz,house=house,openings=openings,leaf=leaf,DOOR=DOOR,zb=zb,zt=zt,side=side,st=st,front=(A[0]+A[3])/2+.12+(A[0]-A[3]-1.0)/2))
 # ---- underside
 add(box(0,0,.225,W*1.56,L*1.75,.05,.01),UNDER)
 for y in(yf,yr):add(tube([(-W+.12,y,r),(W-.12,y,r)],.035,10),DARK);add(box(0,y,r+.12,W*1.35,.62,.30,.05),UNDER)
 add(tube([(W*.45,-L+.55,.22),(W*.5,-L+.16,.21),(W*.5,-L-.015,.215)],.027,12),STEEL);tw=S.get('tyre',.205);wx=W-tw*.5-.012;wheels=[]
 for i,(x,y) in enumerate(((-wx,yf),(wx,yf),(-wx,yr),(wx,yr))):wheels.append(wheel(f'wheel{i}',r,tw,S['rim'],(x,r,-y),S.get('wheel','alloy'),1 if x>0 else -1) if i<2 else dict(at=(x,r,-y),r=r,w=tw))
 for i,(x,y) in enumerate(((-wx,yf),(wx,yf))):add(box(x*.93,y-.115,r+.02,.06,.07,.14,.015),((.45,.02,.02),.4,.2,0))
 if S.get('police'):
  # White patrol car: blue band with a red line, lettering that follows the panels, and a roof beacon.
  blue=((.015,.05,.30),.32,.1,0);red=((.50,.02,.02),.32,.1,0);y0,y1=yf-r-.10,yr+r+.10
  for z,h,f in((belt-.225,.10,blue),(belt-.155,.022,red)):
   for s in(1,-1):
    o=solid(.0035);cut(o,box(s*W,(yf+yr)/2+.1,z,.6,yf-yr+1.7,h,0),'INTERSECT');cut(o,solid(-.02))
    for a in arches(r+.055):cut(o,a)
    d=dup(o);cut(d,leaf(.0022,s),'INTERSECT');cut(o,leaf(-.0022,s));add(d,f,DOOR[s]);add(o,f)
  def letter(t_,size,y,z,s,node,f):
   o=text(t_,size,(0,0,0),rz(s*pi/2)@rx(pi/2))
   for v in o.data.vertices:q,_=onside(y+v.co.y,z+v.co.z);v.co=Vector((s*(q.x+.0035),y+v.co.y,z+v.co.z))
   add(o,f,node,60)
  for s in(1,-1):letter('POLICE',.155,(yA(zb)+B)/2-.10,belt-.42,s,DOOR[s],blue);letter('112',.12,(B+k)/2+.02,belt-.40,s,'body',red);letter('UTTARAKHAND',.052,(yA(zb)+B)/2-.10,belt-.30,s,DOOR[s],((.03,.03,.03),.5,0,0))
  o=text('POLICE',.17,(0,0,0),rz(pi));ref2=BVHTree.FromObject(ref,bpy.context.evaluated_depsgraph_get())
  for v in o.data.vertices:h=ref2.ray_cast(Vector((v.co.x,L*.70+v.co.y,3)),Vector((0,0,-1)))[0];v.co=Vector((v.co.x,L*.70+v.co.y,(h.z if h else nose)+.0035))
  add(o,blue,'body',60);bz=H+.055;by=mid+.12
  add(box(0,by,bz-.035,1.16,.24,.035,.012),BLACK);add(box(0,by,bz+.035,.20,.22,.09,.02,3),((.75,.76,.78),.2,.3,0))
  for s,g in((1,7),(-1,8)):add(box(s*.335,by,bz+.035,.46,.23,.10,.035,4),((.55,.01,.012) if g==7 else (.012,.05,.60),.10,0,g))
  add(tube([(.42,-L+.35,H-.12),(.42,-L+.20,H+.75)],.004,6),BLACK)
 drop(ref);hipx=.36;hinge=[[round(s*(W-.05),4),0,round(-(yA(zb)-.03+S.get('door0',0)),4)] for s in(1,-1)]
 return dict(kind='car',half=[W+.02,L],height=H,wheels=[dict(at=w['at'],r=w['r'],w=w['w'],mesh=i%2) for i,w in enumerate(wheels)],steer=dict(at=[st.x,st.z,-st.y],tilt=tl,r=.182),hip=[hipx,fz+.10,-(fy-.10)],feet=[[hipx-.10,.34,-(dy-.16)],[hipx+.13,.34,-(dy-.18)]],lamps=[[cx,cz,-on(cx,cz)[0].y]],tail=[[sum(p[0] for p in t)/len(t),sum(p[1] for p in t)/len(t),L]],exhaust=[W*.5,.215,L+.02],mass=S['mass'],doors=hinge,handle=[W+.03,S['crease']+.055,-(B+.13)])
SUV=dict(L=3.995,W=1.79,H=1.64,belt=1.045,r=.332,rim=.216,axles=(1.255,-1.245),nose=.93,tail=.95,crease=.80,plan=5.2,top=[(-1,.86),(-.90,1.00),(-.6,1.045),(.28,1.045),(.46,1.02),(.78,.965),(.93,.90),(1,.80)],cabin=(1.02,.26,-1.60,-1.93),wb=.80,wt=.605,pillar=-.18,c=(.36,.30),quarter=(.24,.30,.10,.10),clad=.115,seat=(.12,.60,-.72),mass=1180,
 lamp=[(.44,.755),(.80,.72),(.86,.80),(.84,.865),(.47,.835)],bulbs=(-.085,.05),drl=[(.45,.845),(.85,.875),(.85,.862),(.45,.832)],grille=[(-.43,.66),(-.45,.83),(.45,.83),(.43,.66)],intake=[(-.52,.35),(-.46,.50),(.46,.50),(.52,.35)],fog=(.68,.47),rear=[(.56,.80),(.60,1.0),(.89,1.03),(.90,.84)],ind=[(.60,.90),(.61,.94),(.89,.96),(.89,.92)],rev=[(.58,.82),(.59,.86),(.76,.875),(.76,.835)],plate=(.56,.70),number='UK 04 AB 2712',rails=True,gate=.50)
TAXI_=dict(L=3.70,W=1.655,H=1.66,belt=1.03,r=.295,rim=.185,axles=(1.215,-1.185),nose=.92,tail=.95,crease=.78,plan=4.8,top=[(-1,.88),(-.93,1.0),(-.6,1.03),(.36,1.03),(.52,1.01),(.80,.955),(.94,.88),(1,.78)],cabin=(1.13,.52,-1.60,-1.78),wb=.755,wt=.60,pillar=-.10,c=(.36,.30),quarter=(.22,.28,.12,.09),clad=0,seat=(.22,.60,-.62),mass=880,taxi=True,wheel='steel',chrome=False,straight=True,bars=3,tyre=.165,
 lamp=[(.42,.70),(.74,.68),(.78,.86),(.70,.90),(.44,.80)],bulbs=(0,),drl=[(.44,.79),(.69,.885),(.69,.875),(.44,.78)],grille=[(-.36,.69),(-.38,.77),(.38,.77),(.36,.69)],intake=[(-.48,.33),(-.44,.48),(.44,.48),(.48,.33)],fog=(.62,.44),rear=[(.66,.72),(.67,1.02),(.80,1.03),(.81,.74)],ind=[(.67,.88),(.67,.94),(.80,.95),(.80,.89)],rev=[(.67,.80),(.67,.85),(.80,.86),(.80,.81)],plate=(.56,.80),number='UK 04 TA 0786',gate=.52)
SEDAN=dict(L=4.10,W=1.735,H=1.515,belt=.955,r=.302,rim=.194,axles=(1.26,-1.19),nose=.84,tail=.93,crease=.74,plan=4.8,top=[(-1,.86),(-.94,.965),(-.72,1.0),(-.55,.975),(.30,.955),(.48,.935),(.80,.865),(.94,.79),(1,.70)],cabin=(1.10,.28,-1.02,-1.56),wb=.78,wt=.565,pillar=-.16,c=(.32,.40),clad=0,seat=(.10,.54,-.72),mass=1020,wheel='sport',rear0=.055,gate=.52,gate_in=-.1,tyre=.18,
 lamp=[(.44,.655),(.76,.64),(.84,.76),(.74,.775),(.47,.725)],bulbs=(-.05,.06),drl=[(.46,.722),(.80,.772),(.80,.762),(.46,.712)],grille=[(-.38,.56),(-.42,.72),(.42,.72),(.38,.56)],intake=[(-.50,.30),(-.46,.43),(.46,.43),(.50,.30)],fog=(.66,.41),rear=[(.52,.74),(.54,.90),(.85,.92),(.86,.76)],ind=[(.54,.82),(.55,.86),(.85,.87),(.85,.83)],rev=[(.53,.755),(.535,.79),(.70,.80),(.70,.765)],plate=(.47,.66),number='UK 04 AF 5140')
def bus():
 # Hill roadways bus: coach-built box, sliding windows, roof carrier and ladder.
 L,W,H=4.1,1.16,2.92;r=.46;yf,yr=2.35,-2.25
 def hull(g):
  rows=[]
  close=(.02,.14,.28,.42,.56,.70,.84,.94) # nose and tail close in rings, see pickup()
  for t,k in[(-1,k) for k in close]+[(-1+2*i/40,1) for i in range(41)]+[(1,k) for k in close[::-1]]:
   y=math.copysign(1-(1-abs(t))**2.1,t)*(L+g);q=abs(y)/(L+g);e=max(.03,1-q**14)**(1/9);row=[]
   for j in range(48):
    a=j/48*tau;ca,sa=cos(a),sin(a);x=math.copysign(abs(ca)**(2/11),ca);z=math.copysign(abs(sa)**(2/9),sa);zz=1.66+(1.26+g)*z*e*k;x*=k;tum=1-.045*max(0,(zz-1.5)/1.4)**1.3;row.append(Vector((x*(W+g)*e*tum,y+(.0 if y<0 else -.16*max(0,(zz-1.45)/1.4)**1.4)*(q>.5),zz+.03*(1-x*x)*(sa>0))))
   rows.append(row)
  return grid(rows)
 body=hull(0);cut(body,hull(-.05));holes=[];z0,z1=1.62,2.36;xs=[3.05,2.10,1.18,.26,-.66,-1.58,-2.50,-3.42]
 for i,y in enumerate(xs):
  for s in(-1,1):
   if s<0 and i==0:continue
   holes.append(prism(soften([(y+.41,z0),(y+.41,z1),(y-.41,z1),(y-.41,z0)],.06),'x',s*.8,s*1.5))
 door=soften([(3.52,.62),(3.52,2.40),(2.72,2.40),(2.72,.62)],.06);holes.append(prism(door,'x',-1.5,-.8));wind=soften([(-1.0,1.50),(-.96,2.50),(.96,2.50),(1.0,1.50)],.10);holes.append(prism(wind,'y',L-.6,L+1));back=soften([(-.78,1.66),(-.74,2.36),(.74,2.36),(.78,1.66)],.08);holes.append(prism(back,'y',-L-1,-L+.5))
 for h in holes:cut(body,h)
 arch=lambda R:[lathe([(s*(W-.34),.001),(s*(W-.34),R),(s*(W+.3),R),(s*(W+.3),.001)],48,'x',(0,y,r)) for y in(yf,yr) for s in(-1,1)]
 for a in arch(r+.075):cut(body,a)
 add(body,PAINT)
 def patch(p,g,f,mirror=False,holes=(),back=.03):
  o=hull(g);cut(o,hull(-back));cut(o,p,'INTERSECT') # hollow first: a slab hollowed last loses so much that cut() takes it for a failure
  for h in holes:cut(o,h)
  add(o,f,mirror=mirror);return o
 band=((.045,.20,.12),.4,.1,0);patch(box(0,0,1.02,4,9,.40,0),.004,band,holes=arch(r+.075));patch(box(0,0,1.50,4,9,.05,0),.0045,((.62,.42,.05),.4,.1,0))
 for i,y in enumerate(xs):
  for s in(-1,1):
   if s<0 and i==0:continue
   x=s*(W*.985);add(prism(soften([(y+.415,z0-.005),(y+.415,z1+.005),(y-.415,z1+.005),(y-.415,z0-.005)],.06),'x',x-s*.034,x-s*.028),GLASS);add(box(x-s*.022,y,(z0+z1)/2,.022,.028,z1-z0,.004),DARK)
   for z in(z0+.14,z0+.28):add(tube([(x-s*.012,y+.41,z),(x-s*.012,y-.41,z)],.007,6),STEEL)
   P=soften([(y+.415,z0-.005),(y+.415,z1+.005),(y-.415,z1+.005),(y-.415,z0-.005)],.06);add(tube([(x-s*.004,a,b) for a,b in P],.012,6,1,True),BLACK)
 g=hull(-.012);cut(g,prism([(a*1.01,1.5+(b-1.5)*1.01) for a,b in wind],'y',L-.7,L+1),'INTERSECT');cut(g,hull(-.018),least=0);add(g,GLASS);g=hull(-.012);cut(g,prism(back,'y',-L-1,-L+.6),'INTERSECT');cut(g,hull(-.018),least=0);add(g,GLASS)
 add(box(0,L-.115,2.0,.03,.03,1.0,.006),BLACK);add(prism(door,'x',-W+.02,-W+.05),((.05,.21,.13),.45,.1,0));add(box(-W+.012,3.12,1.95,.03,.60,.70,.03),GLASS);add(box(-W+.0,3.12,1.52,.03,.02,1.75,.004),BLACK)
 y=L+.012
 for x in(-.80,.80):
  for dx,rr in((0,.092),(-.19*(1 if x>0 else -1),.070)):add(lathe([(-.05,rr+.012),(.012,rr+.014),(.016,rr),(.004,rr*.9)],28,'y',(x+dx,y-.01,1.10)),CHROME);add(ball(x+dx,y-.004,1.10,rr*.9,.03,rr*.9,20),LAMP)
  add(box(x*1.24,y-.05,1.12,.07,.10,.15,.02),AMBER)
 for i in range(5):add(box(0,y-.004,.96+i*.06,.98,.02,.018,.005),CHROME)
 add(box(0,L+.05,.60,2.24,.16,.24,.05,3),((.05,.05,.052),.5,.3,0));add(box(0,-L-.04,.62,2.24,.14,.22,.05,3),((.05,.05,.052),.5,.3,0));add(box(0,L-.17,2.70,1.62,.10,.24,.04),((.02,.02,.02),.5,0,0));add(text('हल्द्वानी - नैनीताल' if False else 'HALDWANI - NAINITAL',.14,(0,L-.112,2.70),rz(pi)@rx(pi/2)),((.95,.72,.15),.4,0,3))
 for x in(-.96,.96):
  for z,f in((1.05,TAIL),(1.20,AMBER),(.90,((.8,.8,.8),.2,0,0))):add(box(x,-L-.012,z,.15,.03,.12,.02),f)
 for s,yy,z in((1,L+.135,.60),(-1,-L-.115,.80)):add(box(0,yy,z,.52,.012,.13,.004),TAXI);add(text('UK 04 PA 0394',.072,(0,yy+s*.007,z),(rz(pi) if s>0 else Matrix.Identity(3))@rx(pi/2)),((.01,.01,.01),.6,0,0))
 # roof carrier, ladder, mirrors
 for x in(-.86,.86):add(tube([(x,1.6,3.16),(x,-3.4,3.16)],.018,8),STEEL)
 for i in range(9):yy=1.6-i*.625;add(tube([(-.86,yy,3.16),(.86,yy,3.16)],.013,6),STEEL);[add(tube([(x,yy,2.90),(x,yy,3.16)],.013,6),STEEL) for x in(-.86,.86)]
 for x in(.45,.80):add(tube([(x,-L-.07,.95),(x,-L-.08,2.75),(x,-L+.30,3.10)],.015,8),STEEL)
 for i in range(8):add(tube([(.45,-L-.08,1.05+i*.23),(.80,-L-.08,1.05+i*.23)],.012,6),STEEL)
 for s in(-1,1):add(tube([(s*(W-.05),L-.30,2.45),(s*(W+.20),L+.10,2.42),(s*(W+.22),L+.12,2.30)],.014,8),BLACK);add(box(s*(W+.22),L+.11,2.08,.19,.06,.36,.025),BLACK);add(box(s*(W+.22),L+.075,2.08,.16,.006,.32,.01),((.7,.72,.74),.03,1,0))
 # seats and floor
 add(box(0,0,.98,2.14,8.0,.06,.01),UNDER);add(box(0,0,.62,1.7,7.4,.34,.03),UNDER)
 cabins.fit_bus(globals(),W,L)
 add(box(0,L-.40,1.34,2.0,.38,.32,.06,3),((.030,.030,.032),.66,0,10));st=Vector((.62,3.36,1.63));add(tube([(cos(i/28*tau)*.24,0,sin(i/28*tau)*.24) for i in range(28)],.016,8,1,True),BLACK,'steer',60);[add(tube([(0,.01,0),(cos(a)*.235,.0,sin(a)*.235)],.013,6),BLACK,'steer') for a in(.3,pi-.3,-pi/2)];add(tube([tuple(st),(.62,3.6,1.35)],.03,8),BLACK)
 wh=[]
 for i,(x,yy) in enumerate(((-W+.15,yf),(W-.15,yf),(-W+.17,yr),(W-.17,yr))):wh.append(wheel(f'wheel{i}',r,.26 if i<2 else .30,.285,(x,r,-yy),'steel',1 if x>0 else -1))
 for yy in(yf,yr):add(tube([(-W+.2,yy,r),(W-.2,yy,r)],.06,10),DARK);add(box(0,yy,r+.22,1.5,1.2,.4,.05),UNDER)
 return dict(kind='bus',half=[W+.02,L+.1],height=3.2,wheels=[dict(at=w['at'],r=w['r'],w=w['w']) for w in wh],steer=dict(at=[st.x,st.z,-st.y],tilt=.75,r=.24),hip=[.62,1.40,-2.90],feet=[[.50,1.05,-3.40],[.76,1.05,-3.42]],lamps=[[.80,1.10,-L-.02]],tail=[[.96,1.05,L]],exhaust=[-.6,.4,L],mass=7400)
def bike(adv=False):
 # A classic single: teardrop tank, finned engine, wire wheels.
 r=.335;yf,yr=.70,-.69;rim=.25
 # frame
 F=((.02,.02,.021),.4,.3,0)
 add(tube([(0,.44,.90),(0,.30,.86),(0,-.05,.80),(0,-.28,.74),(0,-.36,.52),(0,-.28,.34)],.017,10,5),F);add(tube([(0,.45,.86),(0,.30,.52),(0,.22,.34),(0,.02,.27),(0,-.28,.30)],.018,10,5),F)
 for s in(-1,1):add(tube([(s*.05,-.12,.78),(s*.105,-.42,.755),(s*.11,-.80,.76)],.012,8,4),F);add(tube([(s*.05,-.26,.33),(s*.085,-.45,.335),(s*.088,yr,r)],.016,8,4),F);add(tube([(s*.075,-.34,.42),(s*.11,-.62,.74)],.010,6),F)
 # tank: teardrop, knee pads, badge, cap
 rows=[]
 for i in range(25):
  t=i/24;y=lerp(.40,-.20,t);w=(.176 if adv else .150)*(sin(pi*min(1,t*1.02+.04)**.72)**.62)*(1-(.34 if adv else .18)*t);h=(.158 if adv else .125)*(sin(pi*min(1,t+.05)**.74)**.55);c=(.935-.095*t if adv else .905-.055*t);row=[]
  for j in range(28):a=j/28*tau;ca,sa=cos(a),sin(a);z=math.copysign(abs(sa)**.85,sa);row.append(Vector((math.copysign(abs(ca)**.80,ca)*w*(1-.12*max(0,-sa)),y,c+h*(z if sa>0 else z*.62))))
  rows.append(row)
 tank=grid(rows);add(tank,PAINT,smooth=60);
 for s in(-1,1) if not adv else ():add(ball(s*.138,.02,.895,.012,.115,.055,20,.8),RUBBER);add(box(s*.142,.215,.925,.006,.13,.026,.003),((.75,.55,.18),.25,1,0))
 add(lathe([(0,.030),(.010,.031),(.014,.026),(.015,.001)],24,'z',(0,.16,1.034 if adv else 1.018)),CHROME)
 # seat: sprung rider saddle and pillion pad
 if adv:add(ball(0,-.34,.865,.150,.215,.062,28,.62),LEATHER,smooth=70);add(ball(0,-.68,.905,.140,.205,.060,28,.62),LEATHER,smooth=70);add(box(0,-.55,.815,.19,.58,.05,.02),F)
 else:add(ball(0,-.33,.835,.145,.185,.055,26,.78),LEATHER,smooth=70);add(ball(0,-.63,.875,.115,.150,.045,24,.72),LEATHER,smooth=70);add(box(0,-.62,.825,.20,.26,.03,.012),F)
 for s in(-1,1) if not adv else ():
  P=[(s*.085,-.40+.0*i,.0) for i in range(2)];add(tube([(s*.085+cos(i*.9)*.016,-.44+sin(i*.9)*.016,.755+i*.0022) for i in range(26)],.0035,5,1),CHROME)
 # engine: crankcase, finned barrel and head, covers
 E=((.30,.30,.31),.38,.9,0);add(ball(0,.045,.36,.105,.165,.115,26,.72),E);add(ball(0,-.125,.375,.095,.125,.095,24,.72),E)
 for s in(-1,1):add(lathe([(0,.095),(s*.030,.092),(s*.042,.070),(s*.046,.001)],30,'x',(s*.088,.055,.355)),((.62,.63,.64),.20,1,0),smooth=50);add(lathe([(0,.070),(s*.028,.066),(s*.036,.045),(s*.038,.001)],26,'x',(s*.086,-.13,.375)),((.62,.63,.64),.2,1,0),smooth=50)
 tilt=rx(-.10)
 for i in range(11):
  z=.475+i*.0185;w=.082+(.012 if i>6 else 0);o=box(0,.085+i*.0015,z,w*2,w*1.95,.0062,.003,1);add(o,((.20,.20,.21),.5,.8,0) if i<7 else E)
 add(lathe([(0,.058),(.20,.058)],20,'z',(0,.09,.46)),DARK);add(box(0,.10,.69,.115,.13,.05,.018,3),E);add(tube([(.055,.12,.46),(.06,.125,.68)],.009,8),CHROME);add(box(.0,-.055,.585,.075,.13,.085,.02),DARK)
 # exhaust with a long peashooter silencer
 if adv:
  # Pipe under the engine guard and a silencer that climbs clear of streams and stones.
  add(tube([(.03,.18,.63),(.05,.30,.58),(.085,.325,.42),(.112,.20,.29),(.122,-.05,.29),(.150,-.24,.44),(.165,-.40,.58)],.0195,14,8),((.52,.48,.43),.24,1,0),smooth=60);add(tube([(.165,-.38,.565),(.178,-.52,.645),(.186,-.86,.735)],lambda t:.030+.018*min(1,t*5),20,8),((.10,.10,.105),.42,.8,0),smooth=60);add(tube([(.186,-.85,.733),(.188,-.90,.746)],.040,18),STEEL,smooth=60);add(box(.225,-.60,.67,.006,.22,.055,.003,1,rx(-.25)),STEEL)
  # Bash plate, crash bars, spot lamps.
  add(box(0,.13,.225,.21,.42,.010,.004),STEEL);add(box(0,.335,.30,.21,.012,.17,.004,1,rx(-.32)),STEEL)
  for s in(-1,1):add(tube([(s*.06,.33,.74),(s*.20,.28,.72),(s*.255,.20,.60),(s*.245,.17,.44),(s*.10,.20,.29)],.0125,10,6),F);add(tube([(s*.245,.19,.52),(s*.16,.06,.40)],.010,8),F);add(lathe([(-.03,.024),(.005,.042),(.022,.043),(.024,.036)],22,'y',(s*.235,.31,.70)),DARK);add(lathe([(.020,.036),(.024,.001)],22,'y',(s*.235,.31,.70)),LAMP);add(tube([(s*.235,.27,.70),(s*.235,.24,.70)],.008,6),F)
  # Two aluminium cases on their frame, a rolled mat under straps and the rack behind the seat.
  ALU=((.60,.61,.62),.34,1,0)
  for s in(-1,1):
   add(tube([(s*.10,-.42,.80),(s*.155,-.50,.80),(s*.158,-.92,.80),(s*.158,-.92,.52),(s*.155,-.50,.52),(s*.11,-.42,.60)],.0085,8,3),F);X=s*.262 if s<0 else s*.300
   add(box(X,-.70,.635,.185,.40,.30,.022,3),ALU);add(box(X,-.70,.800,.197,.412,.036,.014,2),ALU)
   for y in(-.58,-.82):add(box(X+s*.0985,y,.775,.008,.030,.060,.003),DARK);add(box(X,y,.820,.10,.018,.012,.004),DARK)
   for z in(.56,.63,.70):add(box(X+s*.0935,-.70,z,.004,.30,.012,.002),ALU)
   for y in(-.51,-.89):
    for z in(.50,.77):add(ball(X+s*.076,y,z,.024,.022,.024,10),DARK)
  for x in(-.10,-.035,.035,.10):add(tube([(x,-.84,.880),(x,-1.02,.892)],.0075,6),F)
  add(tube([(-.115,-.86,.880),(.115,-.86,.880)],.0085,6),F);add(tube([(-.115,-1.02,.892),(.115,-1.02,.892)],.0085,6),F)
  add(tube([(-.20,-.935,.955),(.20,-.935,.955)],.062,22),((.10,.14,.075),.92,0,10),smooth=60)
  for x in(-.11,.11):add(tube([(x,-.935+cos(a)*.066,.955+sin(a)*.066) for a in [i/14*tau for i in range(15)]],.0065,6,1,flat=2.2),BLACK)
 else:add(tube([(.03,.18,.63),(.045,.30,.60),(.085,.335,.44),(.115,.20,.29),(.125,-.05,.275),(.135,-.25,.30)],.0195,14,8),((.70,.66,.60),.14,1,0),smooth=60);add(tube([(.135,-.22,.297),(.145,-.36,.318),(.15,-.62,.352),(.152,-.90,.386),(.152,-.985,.396)],lambda t:.022+.024*min(1,t*4)*(1-.45*max(0,(t-.8)/.2)),18,8),CHROME,smooth=60)
 # side boxes, chain guard, battery
 for s in(-1,1):add(ball(s*.095,-.27,.60,.038,.125,.105,22,.62),PAINT,smooth=60);add(box(s*.128,-.27,.61,.004,.09,.02,.001),((.75,.55,.18),.25,1,0))
 add(tube([(-.085,-.12,.395),(-.085,-.40,.40),(-.085,-.70,.385)],.022,8,4,flat=1.6),F);add(lathe([(-.004,.075),(.004,.075),(.004,.03),(-.004,.03)],36,'x',(-.082,yr,r),True),STEEL)
 # mudguards
 def guard(node,cy,cz,a0,a1,R,w,f=PAINT):
  rows=[]
  for i in range(25):
   a=lerp(a0,a1,i/24);n=Vector((0,cos(a),sin(a)));row=[]
   for j in range(9):b=-1+2*j/8;row.append(Vector((0,cy,cz))+n*(R-.022*b*b)+Vector((b*w,0,0)))
   for j in range(8,-1,-1):b=-1+2*j/8;row.append(Vector((0,cy,cz))+n*(R-.004-.022*b*b)+Vector((b*(w-.003),0,0)))
   rows.append(row)
  add(grid(rows),f,node,60)
 guard('body',yr,r,.62,3.05,.385,.075);
 for s in(-1,1) if not adv else ():add(tube([(s*.078,-.52,.70),(s*.095,-.78,.70),(s*.085,-.98,.62)],.008,6,4),CHROME)
 # tail lamp, plate, indicators, carrier
 p=Vector((0,yr+cos(2.62)*.40,r+sin(2.62)*.40));add(ball(0,p.y-.030,p.z+.03,.042,.032,.042,20),TAIL);add(lathe([(-.03,.043),(.022,.046),(.024,.040)],22,'y',(0,p.y-.01,p.z+.03)),CHROME)
 for s in(-1,1):add(tube([(0,p.y+.02,p.z+.02),(s*.13,p.y-.01,p.z+.04)],.007,6),CHROME);add(ball(s*.15,p.y-.012,p.z+.04,.028,.026,.028,16),AMBER)
 add(box(0,p.y-.065,p.z-.095,.20,.006,.115,.003),PLATE,);add(text('UK 04\nAC 1947',.048,(0,p.y-.0695,p.z-.095),Matrix.Identity(3)@rx(pi/2)),((.01,.01,.01),.6,0,0))
 # stand and pegs
 for s in(-1,1):add(tube([(s*.09,-.06,.29),(s*.245,-.06,.292)],.011,8),STEEL);add(tube([(s*.17,-.06,.293),(s*.25,-.06,.295)],.017,10),RUBBER);add(tube([(s*.10,-.42,.40),(s*.215,-.44,.40)],.011,8),RUBBER)
 add(tube([(-.10,.06,.30),(-.18,.10,.285),(-.20,.20,.28)],.008,6,4),CHROME)
 # ---- steering assembly, built about the head axis at its lower end
 rake=.46;ax=Vector((0,-sin(rake),cos(rake)));foot=Vector((0,yf,r));head=foot+ax*.56+Vector((0,-.052,0));N='fork';P_=lambda u,x=0,f=0:tuple(foot+ax*u+Vector((x,f*cos(rake)-.052*(u>.0),f*sin(rake))))
 for s in(-1,1):
  add(tube([P_(-.015,s*.092,.03),P_(.30,s*.092)],.026,14,3),((.55,.56,.57),.25,.95,0),N,60);add(tube([P_(.28,s*.092),P_(.62,s*.092)],.0185,12),CHROME,N,60);add(tube([P_(.40,s*.092),P_(.56,s*.092)],.030,14),PAINT,N,60)
 for u in(.40,.625):add(box(*P_(u),.25,.075,.028,.012,2,rx(rake)),F,N)
 add(tube([P_(.38),P_(.64)],.024,12),F,N)
 h=P_(.50,0,.115);add(ball(h[0],h[1]-.035,h[2],.092,.085,.092,26),PAINT,N,60);add(lathe([(-.012,.090),(.018,.097),(.030,.093),(.022,.084)],32,'y',h),CHROME,N,60);add(ball(h[0],h[1]+.018,h[2],.083,.022,.083,24),LAMP,N,60);add(tube([(cos(a)*.092+h[0],h[1]+.035-.022*max(0,sin(a)),h[2]+sin(a)*.092) for a in [i/14*pi for i in range(15)]],.007,6,1),CHROME,N)
 add(lathe([(0,.045),(.03,.047),(.034,.040),(.030,.001)],26,'z',P_(.665,0,.01)),CHROME,N,50);add(lathe([(.0315,.038),(.032,.001)],22,'z',P_(.666,0,.01)),DIAL,N)
 bar=lambda s:[P_(.655,s*.05,-.02),P_(.72,s*.15,-.015),P_(.755,s*.25,-.055),P_(.755,s*.375,-.13)]
 for s in(-1,1):
  B=bar(s);add(tube([P_(.655,0,-.02)]+B,.0115,10,5),CHROME,N,60);a,b=Vector(B[2]),Vector(B[3]);add(tube([tuple(lerp(a,b,.10)),tuple(b+(b-a)*.06)],.0175,12),RUBBER,N,60)
  add(tube([tuple(lerp(a,b,-.02)+Vector((0,.045,-.004))),tuple(lerp(a,b,.95)+Vector((0,.060,-.010)))],.0055,6),CHROME,N);add(box(*tuple(lerp(a,b,-.05)+Vector((0,.01,0))),.055,.045,.04,.01),F,N)
  m=Vector(lerp(a,b,.02));add(tube([tuple(m),tuple(m+Vector((s*.045,.02,.10))),tuple(m+Vector((s*.075,.03,.155)))],.005,6,4),CHROME,N);c=m+Vector((s*.085,.03,.195));add(lathe([(-.012,.050),(.006,.054),(.014,.040),(.017,.001)],24,'y',tuple(c)),CHROME,N,60);add(lathe([(-.0125,.001),(-.0125,.047)],20,'y',tuple(c)),((.7,.72,.74),.03,1,0),N)
  add(tube([P_(.46,s*.09,.05),P_(.46,s*.165,.06)],.006,6),CHROME,N);q=P_(.46,s*.182,.06);add(ball(*q,.026,.026,.026,16),AMBER,N)
 if adv:
  # A high beak in place of a mudguard, a tall screen, and shields before the hands.
  rows=[]
  for i in range(17):t=i/16;w=.075*(1-.62*t**1.7);rows.append([Vector((b*w,lerp(.46,1.00,t),lerp(.80,.735,t)+.035*sin(t*pi)-.020*b*b)) for b in [-1+j/5 for j in range(11)]]+[Vector((b*w*.94,lerp(.46,1.00,t),lerp(.80,.735,t)+.035*sin(t*pi)-.020*b*b-.006)) for b in [1-j/5 for j in range(11)]])
  add(grid(rows),PAINT,N,60);guard(N,yf,r,.75,2.1,.372,.062,BLACK);rows=[]
  for i in range(15):t=i/14;rows.append([Vector((sin(a)*(.150-.020*t+.018*sin(t*pi)),.64-.15*t-.055*(1-cos(a))*2.0,.905+.40*t-.02*abs(a)*t)) for a in [(-1+j/8)*1.05 for j in range(17)]])
  add(grid(rows),((.10,.12,.13),.08,0,5),N,60)
  for s in(-1,1):add(tube([(s*.06,.50,.86),(s*.075,.60,.93),(s*.080,.57,1.03)],.006,6,4),BLACK,N)
 else:guard(N,yf,r,.15,2.72,.378,.068)
 for s in(-1,1) if adv else ():
  B=bar(s);a,b=Vector(B[2]),Vector(B[3]);rows=[]
  for i in range(11):t=i/10;c_=lerp(a,b,.02+1.04*t)+Vector((0,.085*sin(min(1,t*1.12)*pi*.86)**.6+.012,-.012));rows.append([c_+Vector((0,.012*cos(q)-.010*abs(sin(q)),.052*sin(q)*(1-.35*t))) for q in [j/10*tau for j in range(10)]])
  add(grid(rows),BLACK,N,60)
 for s in(-1,1) if not adv else ():add(tube([P_(.02,s*.085,.02),tuple(foot+Vector((s*.074,cos(2.3)*.365,sin(2.3)*.365)))],.006,6),CHROME,N)
 add(tube([P_(.60,.05,.03),P_(.42,.13,.09),P_(.10,.11,.02)],.0045,5,5),BLACK,N)
 wh=[wheel('wheel0',r,.10,rim,(0,r,-yf),'spoke'),wheel('wheel1',r,.115,rim-.01,(0,r,-yr),'spoke')]
 for nd,s in(('wheel0',-1),('wheel1',1)):add(lathe([(s*.052,.135),(s*.056,.135),(s*.056,.072),(s*.052,.072)],36,'x',(0,0,0),True),STEEL,nd)
 # fork pieces were laid out in place: move them to the pivot
 piv=head
 for o in parts:
  if o['node']==N:o.data.transform(Matrix.Translation(-piv))
 g=[bar(s) for s in(-1,1)];grip=[lerp(Vector(b[2]),Vector(b[3]),.52)-piv for b in g];c=lambda v:[round(v.x,4),round(v.z,4),round(-v.y,4)]
 return dict(kind='bike',half=[.40,1.03],height=1.15,wheels=[dict(at=w['at'],r=w['r'],w=w['w']) for w in wh],fork=dict(at=c(piv),rake=rake),grips=[c(x) for x in grip],hip=[0,.965,.30],feet=[[-.205,.375,.045],[.205,.375,.045]],lamps=[c(Vector(h)-Vector((0,0,0)))],tail=[[0,round(p.z+.03,3),round(-p.y+.06,3)]],exhaust=[.152,.40,1.0],mass=195)
def trail():
 # The same single, dressed for the high tracks.
 i=bike(True);i.update(half=[.42,1.06],height=1.34,hip=[0,.995,.30],mass=205);return i
def scooter():
 r=.255;yf,yr=.64,-.60;F=((.03,.03,.032),.5,.2,0)
 # step-through body: rear shell, floor, leg shield
 add(ball(0,-.44,.61,.165,.43,.19,34,.70),PAINT,smooth=70);add(ball(0,-.16,.47,.135,.13,.20,26,.62),PAINT,smooth=70);add(ball(0,-.44,.42,.105,.30,.10,24,.7),F,smooth=70);add(ball(0,-.47,.815,.150,.36,.060,30,.68),LEATHER,smooth=70);add(box(0,.17,.325,.33,.56,.075,.03,3),PAINT);add(box(0,.17,.366,.28,.50,.014,.005),RUBBER)
 rows=[]
 for i in range(17):
  t=i/16;k=max(.05,1-t**7)**.5*max(.3,1-(1-t)**9)**.5;z=lerp(.30,.97,t);y=.44+.075*sin(t*pi*.6)-.13*t*t;w=lerp(.215,.145,t**1.4)*(1-.08*sin(t*pi))*k;rows.append([Vector((math.copysign(abs(cos(a))**.6,cos(a))*w,y+sin(a)*(.040+.075*(1-abs(cos(a)))*(sin(a)>0))*k,z)) for a in [j/24*tau for j in range(24)]])
 add(grid(rows),PAINT,smooth=70)
 from mathutils.bvhtree import BVHTree
 shell_=dup(parts[0]);skin_=BVHTree.FromObject(shell_,bpy.context.evaluated_depsgraph_get());side_=lambda y,z,s,d=0:Vector((s*((skin_.ray_cast(Vector((1,y,z)),Vector((-1,0,0)))[0] or Vector((.12,y,z))).x+d),y,z));drop(shell_)
 # the cowl over the engine: its edge, three slots, a name in chrome and the lock
 for s in(-1,1):
  P=soften([(-.12,.49),(-.17,.70),(-.40,.755),(-.72,.70),(-.80,.60),(-.66,.485),(-.38,.462)],.09,4);add(tube([tuple(side_(a,b,s,.0006)) for a,b in P],.0032,6,1,True),((.01,.01,.01),.8,0,0))
  for j in range(4):add(tube([tuple(side_(-.60-j*.028-.010*q,.545+q*.020,s,.0012)) for q in range(5)],.0052,6,1),((.012,.012,.013),.8,0,0))
  add(box(*side_(-.33,.655,s,.002),.006,.150,.017,.002),CHROME);add(tube([tuple(side_(-.15-i*.09,.735-.004*i,s,.0015)) for i in range(7)],.0045,6,1),CHROME);add(lathe([(0,.012),(s*.006,.011),(s*.007,.001)],16,'x',tuple(side_(-.22,.60,s,-.001))),CHROME)
  add(tube([(s*(.150-.03*max(0,(i-10)/3)**2*.4),-.13-i*.052,.822) for i in range(14)],.0032,6,1),((.55,.50,.42),.6,0,0)) # piping along the saddle
 # kick start, stand, cooling cowl, shock absorber
 add(tube([(.115,-.30,.33),(.165,-.31,.35),(.170,-.20,.42),(.172,-.12,.50)],.0085,8,4),CHROME);add(tube([(.160,-.12,.505),(.225,-.12,.505)],.011,10),RUBBER)
 for s in(-1,1):add(tube([(s*.09,-.30,.30),(s*.12,-.40,.16),(s*.16,-.42,.13)],.010,8,3),F)
 add(lathe([(-.03,.085),(-.045,.080),(-.05,.060),(-.050,.001)],30,'x',(-.115,-.42,.36)),((.09,.09,.095),.55,.2,10));[add(box(-.167,-.42,.36+q*.018,.004,.115-abs(q)*.012,.006,.001),F) for q in(-3,-2,-1,0,1,2,3)]
 for i in range(9):add(lathe([(-.004,.026),(.004,.026),(.004,.018),(-.004,.018)],16,'z',(-.105,-.62-i*.003,.37+i*.022),True),CHROME)
 # ribs on the footboard, a bag hook, the glove box in the leg shield, its rim
 for j in range(9):add(box(0,-.03+j*.045,.3755,.26,.012,.006,.002),RUBBER)
 add(box(0,.405,.70,.23,.030,.24,.020,3),F);add(box(0,.387,.72,.18,.006,.14,.010,2),((.045,.045,.048),.6,0,10));add(lathe([(0,.010),(-.006,.009),(-.007,.001)],14,'y',(0,.384,.775)),CHROME);add(tube([(0,.39,.86),(0,.355,.850),(0,.350,.825),(0,.365,.815)],.005,6,3),CHROME)
 for s in(-1,1):add(tube([(s*.115,-.76,.80),(s*.125,-.90,.83),(s*.05,-.985,.835)],.011,8,5),CHROME)
 add(ball(0,-.838,.655,.092,.034,.050,24,.6),TAIL);add(ball(0,-.832,.655,.099,.030,.057,24,.6),CHROME);add(box(0,-.868,.592,.17,.020,.030,.008,2),F)
 for s in(-1,1):add(ball(s*.115,-.80,.655,.038,.035,.036,16),AMBER);add(ball(s*.145,.485,.70,.034,.03,.045,16),AMBER)
 add(box(0,-.875,.50,.20,.006,.11,.003),PLATE);add(text('UK 04\nX 8021',.046,(0,-.8795,.50),rx(pi/2)),((.01,.01,.01),.6,0,0));add(tube([(.13,-.10,.27),(.15,-.40,.27),(.155,-.72,.31)],lambda t:.022+.026*min(1,t*3),14,6),((.10,.10,.105),.4,.8,0),smooth=60);add(ball(-.10,-.45,.31,.075,.22,.085,22,.7),DARK)
 def guard(node,cy,cz,a0,a1,R,w):
  rows=[]
  for i in range(19):a=lerp(a0,a1,i/18);n=Vector((0,cos(a),sin(a)));rows.append([Vector((0,cy,cz))+n*(R-.05*b*b)+Vector((b*w,0,0)) for b in [-1+j/4 for j in range(9)]]+[Vector((0,cy,cz))+n*(R-.004-.05*b*b)+Vector((b*(w-.003),0,0)) for b in [1-j/4 for j in range(9)]])
  add(grid(rows),PAINT,node,60)
 rake=.44;N='fork';foot=Vector((0,yf,r));ax=Vector((0,-sin(rake),cos(rake)));piv=foot+ax*.46;P=lambda u,x=0,f=0:tuple(foot+ax*u+Vector((x,f,0)))
 guard(N,yf,r,-.1,2.7,.305,.078);[add(tube([P(-.01,s*.075),P(.22,s*.07)],.02,10),DARK,N) for s in(-1,1)];add(tube([P(.18),P(.86)],.024,12),F,N)
 add(ball(0,yf-.36,1.02,.115,.095,.085,26,.72),PAINT,N,70);h=(0,yf-.275,1.015);add(ball(0,yf-.283,1.015,.094,.036,.061,28,.75),CHROME,N,60);add(ball(*h,.085,.035,.052,26,.75),LAMP,N,60);add(ball(0,yf-.415,1.080,.082,.040,.024,22,.6,rx(.5)),((.03,.03,.032),.5,0,10),N);add(box(0,yf-.424,1.100,.115,.050,.004,.002,1,rx(.5)),DIAL,N);[add(box(cos(a)*.040,yf-.426+sin(a)*.020*.88,1.1035+sin(a)*.020*.48,.0018,.008,.0012,0,1,rx(.5)),((.9,.9,.86),.5,0,6),N) for a in [i/8*pi for i in range(9)]];add(box(.010,yf-.426,1.1035,.0022,.034,.0014,0,1,rx(.5)@rz(-.5)),((.8,.10,.02),.4,0,6),N)
 for s in(-1,1):add(ball(s*.118,yf-.315,1.010,.026,.026,.026,16),AMBER,N)
 for s in(-1,1):add(tube([(s*.12,yf-.37,1.035),(s*.06,yf-.30,.94),(s*.035,yf-.24,.80)],.0045,6,4),BLACK,N);gr=[]
 for s in(-1,1):
  a,b=Vector((s*.10,yf-.38,1.045)),Vector((s*.345,yf-.445,1.06));add(tube([tuple(a),tuple(b)],.012,8),CHROME,N);add(tube([tuple(lerp(a,b,.45)),tuple(b+(b-a)*.04)],.0175,12),RUBBER,N,60);add(tube([tuple(lerp(a,b,.40)+Vector((0,.045,0))),tuple(b+Vector((0,.055,-.005)))],.005,6),CHROME,N);m=lerp(a,b,.35);add(tube([tuple(m),tuple(m+Vector((s*.05,.02,.17)))],.005,6),CHROME,N);add(ball(m.x+s*.06,m.y+.02,m.z+.20,.055,.014,.04,18,.8),BLACK,N);add(ball(m.x+s*.06,m.y+.006,m.z+.20,.047,.004,.033,16,.8),((.7,.72,.74),.03,1,0),N);gr.append(lerp(a,b,.72)-piv)
 for o in parts:
  if o['node']==N:o.data.transform(Matrix.Translation(-piv))
 wh=[wheel('wheel0',r,.088,.168,(0,r,-yf),'steel',1),wheel('wheel1',r,.096,.168,(0,r,-yr),'steel',1)];c=lambda v:[round(v.x,4),round(v.z,4),round(-v.y,4)]
 return dict(kind='bike',half=[.36,.92],height=1.1,wheels=[dict(at=w['at'],r=w['r'],w=w['w']) for w in wh],fork=dict(at=c(piv),rake=rake),grips=[c(x) for x in gr],hip=[0,.955,.34],feet=[[-.10,.455,-.12],[.10,.455,-.12]],lamps=[c(Vector(h))],tail=[[0,.655,.87]],exhaust=[.155,.31,.76],mass=110)
BUILD={'suv':lambda:car(SUV),'police':lambda:car(POLICE),'erick':lambda:erick(),'pickup':lambda:pickup(),'taxi':lambda:car(TAXI_),'sedan':lambda:car(SEDAN),'bus':bus,'bike':bike,'trail':trail,'scooter':scooter}
POLICE={**SUV,'police':True,'number':'UK 04 GA 0112','L':4.10}
def erick():
 # The battery rickshaw that now works the Mall: open sides, fringed canopy, two benches face to face.
 r=.215;yf,yr=1.02,-.62;G=((.05,.05,.052),.5,.4,0);N='fork';W=.50
 add(box(0,-.28,.36,.94,1.95,.07,.025,3),PAINT);add(box(0,-.28,.40,.88,1.88,.015,.004),RUBBER);add(box(0,.72,.40,.80,.46,.06,.02),PAINT)
 # cowl
 rows=[]
 for i in range(15):
  t=i/14;z=lerp(.36,1.04,t);w=lerp(.40,.455,t)*(1-.10*sin(t*pi));y=1.02+.10*sin(t*pi*.7)-.10*t;rows.append([Vector((math.copysign(abs(cos(a))**.5,cos(a))*w,y-.20+math.copysign(abs(sin(a))**.7,sin(a))*(.20 if sin(a)>0 else .02),z)) for a in [j/32*tau for j in range(32)]])
 add(grid(rows),PAINT,smooth=60);add(lathe([(-.05,.085),(.010,.096),(.022,.097),(.026,.092),(.018,.085)],36,'y',(0,1.165,.80)),CHROME,smooth=50);add(lathe([(.016,.085),(.026,.066),(.032,.036),(.034,.001)],32,'y',(0,1.165,.80)),LAMP,smooth=70)
 for s in(-1,1):add(ball(s*.27,1.095,.80,.045,.03,.035,16),AMBER);add(ball(s*.42,-1.265,.62,.03,.02,.06,14),TAIL)
 # frame, canopy, windscreen
 for s in(-1,1):
  add(tube([(s*.418,.858,.96),(s*.436,.850,1.40),(s*.44,.80,1.74)],.016,10),CHROME);add(tube([(s*.47,.22,.40),(s*.465,.20,1.05),(s*.45,.18,1.75)],.016,10),CHROME);add(tube([(s*.47,-1.22,.40),(s*.465,-1.22,1.10),(s*.45,-1.20,1.75)],.016,10),CHROME);add(tube([(s*.47,.20,.86),(s*.47,-1.22,.86)],.012,8),CHROME);add(box(s*.47,-.50,.62,.018,1.40,.40,.006),PAINT);add(box(s*.481,-.50,.66,.004,1.20,.10,.001),((.80,.62,.08),.45,.1,0))
 roof=[]
 for i in range(13):
  t=i/12;y=lerp(.98,-1.34,t);d=.03*sin(t*pi);roof.append([Vector((x*(.52),y,1.76+d+.07*(1-abs(x)**2.4)+(-.05 if q else 0))) for x,q in [(-1+j/8,0) for j in range(17)]]+[Vector((x*.515,y,1.742+d+.065*(1-abs(x)**2.4))) for x in [1-j/8 for j in range(17)]])
 add(grid(roof),((.10,.22,.42),.75,0,0),smooth=60)
 for s in(-1,1):
  V=[];F=[]
  for j in range(59):y=lerp(.96,-1.32,j/58);V+=[(s*.522,y,1.762),(s*.526,y,1.762-(.052 if j%2 else .085))]
  add(make(V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(58)]),((.78,.56,.10),.8,0,0))
 add(prism(soften([(-.43,1.06),(-.42,1.70),(.42,1.70),(.43,1.06)],.05),'y',.862,.868),GLASS);add(tube([(-.43,.885,1.05),(.43,.885,1.05)],.012,8),CHROME)
 # benches
 for y,b,k in((.52,.36,0),(-.98,-1.18,1),(.03,.17,1)):
  w=.80 if k else .46;R_=Matrix(((1,0,0),(0,0,1 if b<y else -1),(0,1,0)));cabins.pad(globals(),w,.38,.085,cabins.at(0,y,.655),cabins.CART['side'],cabins.CART['mid'],bolster=.006,split=.92,ribs=0 if not k else 4,n=(26,14));cabins.pad(globals(),w,.38,.050,cabins.at(0,b-(.02 if b<y else -.02),.97,R_),cabins.CART['side'],cabins.CART['mid'],bolster=.006,split=.92,ribs=4,n=(26,14),back=.02);add(box(0,y,.52,.70 if k else .40,.30,.26,.02),G)
 cabins.garland(globals(),(-.42,.835,1.655),(.42,.835,1.655),.11,33,.0125);add(tube([(-.436,.835,1.665),(.436,.835,1.665)],.010,8),CHROME);add(tube([(-.458,.192,1.42),(.458,.192,1.42)],.011,8),CHROME);add(tube([(-.452,-1.205,1.66),(.452,-1.205,1.66)],.012,8),CHROME)
 for s in(-1,1):add(tube([(s*.30,-1.205,1.66),(s*.30,-1.185,1.60)],.010,6,2),CHROME)
 for s in(-1,1):add(lathe([(0,.055),(-.03,.052),(-.034,.046),(-.022,.040),(-.030,.001)],24,'y',(s*.30,-1.150,1.585)),((.03,.03,.032),.6,0,0))
 add(box(0,-1.262,.72,.90,.02,.40,.008),PAINT);add(text('NAINITAL  E-RICKSHAW',.062,(0,-1.2745,.82),rx(pi/2)),((.85,.70,.12),.5,0,0));add(box(0,-1.275,.47,.30,.008,.10,.003),TAXI);add(text('UK 04 ER 2207',.040,(0,-1.2805,.47),rx(pi/2)),((.01,.01,.01),.6,0,0))
 add(tube([(-.36,yr,r),(.36,yr,r)],.024,10),DARK);add(box(0,yr,r+.10,.60,.40,.10,.03),G);add(ball(0,yr,r,.09,.09,.09,16),DARK)
 # handlebar and front wheel on one pivot
 piv=Vector((0,yf-.16,1.0));P=lambda x,y,z:tuple(Vector((x,y,z))-piv);gr=[];rake=.28
 for s in(-1,1):
  add(tube([P(s*.07,yf,r),P(s*.07,yf-.05,.44)],.016,10),DARK,N);a,b=Vector(P(s*.10,yf-.19,1.05)),Vector(P(s*.31,yf-.30,1.05));add(tube([P(0,yf-.17,1.03),tuple(a),tuple(b)],.012,10,5),CHROME,N);add(tube([tuple(lerp(a,b,.4)),tuple(b+(b-a)*.04)],.0175,12),RUBBER,N);gr.append(lerp(a,b,.75))
 add(tube([P(0,yf-.05,.44),P(0,yf-.17,1.03)],.018,10),DARK,N);add(box(*P(0,yf-.17,1.07),.18,.075,.055,.015,3),((.03,.03,.032),.6,0,10),N);add(box(*P(0,yf-.212,1.076),.10,.004,.032,.002),DIAL,N);[add(box(*P(-.03+i*.02,yf-.2145,1.076),.012,.002,.018,.001),((.2,.8,.35) if i<3 else (.8,.4,.05),.4,0,6),N) for i in range(4)]
 wh=[wheel('wheel0',r,.085,.125,(0,r,-yf),'steel',1),wheel('wheel2',r,.09,.125,(-.40,r,-yr),'steel',-1),wheel('wheel3',r,.09,.125,(.40,r,-yr),'steel',1)];w=[dict(at=q['at'],r=q['r'],w=q['w']) for q in wh];c=lambda v:[round(v.x,4),round(v.z,4),round(-v.y,4)]
 return dict(kind='trike',half=[.54,1.30],height=1.84,wheels=[w[0],{**w[0],'mesh':9},w[1],w[2]],fork=dict(at=c(piv),rake=rake),grips=[c(x) for x in gr],hip=[0,.80,-.46],feet=[[-.15,.43,-.86],[.15,.43,-.86]],lamps=[[0,.80,-1.2]],tail=[[.42,.62,1.27]],exhaust=[0,.3,1.3],mass=420)
def pickup():
 # Small goods carrier: blunt cab, planked bed, whatever the bazaar ordered today.
 r=.27;yf,yr=1.12,-1.05;W=.74;L=1.88
 def cab(g):
  rows=[]
  # both ends close in rings, so that the bent front is made of small faces a windscreen can be cut from
  close=(.02,.14,.28,.42,.56,.70,.84,.94)
  for t,k in[(-1,k) for k in close]+[(-1+2*i/28,1) for i in range(29)]+[(1,k) for k in close[::-1]]:
   y=1.16+math.copysign(1-(1-abs(t))**2,t)*(.70+g);q=abs(t);e=max(.05,1-abs(math.copysign(1-(1-abs(t))**2,t))**12)**(1/8);row=[]
   for j in range(44):
    a=j/44*tau;ca,sa=cos(a),sin(a);x=math.copysign(abs(ca)**(2/9),ca);z=math.copysign(abs(sa)**(2/8),sa);zz=1.09+(.77+g)*z*e*k;x*=k;tum=1-.10*max(0,(zz-1.05)/.8)**1.2;lean=.42*max(0,(zz-1.02)/.85)**1.25;row.append(Vector((x*(W+g)*e*tum,y-lean*max(0,(y-1.16)/.7),zz)))
   rows.append(row)
  return grid(rows)
 body=cab(0);cut(body,cab(-.045));wind=soften([(-.60,1.10),(-.55,1.68),(.55,1.68),(.60,1.10)],.07);sidew=soften([(1.52,1.12),(1.28,1.68),(.66,1.68),(.66,1.12)],.05);holes=[prism(wind,'y',1.30,3),prism(sidew,'x',.4,1.4),prism(sidew,'x',-1.4,-.4),prism(soften([(-.48,1.20),(-.48,1.62),(.48,1.62),(.48,1.20)],.05),'y',.2,.75)]
 arch=lambda R:[lathe([(s*.42,.001),(s*.42,R),(s*1.2,R),(s*1.2,.001)],44,'x',(0,y,r)) for y in(yf,yr) for s in(-1,1)]
 for h in holes+arch(r+.055):cut(body,h)
 add(body,PAINT)
 for h in(prism([(a*1.02,1.1+(b-1.1)*1.02) for a,b in wind],'y',1.30,3),prism(inset(sidew,-.012),'x',.4,1.4),prism(inset(sidew,-.012),'x',-1.4,-.4)):g=cab(-.012);cut(g,h,'INTERSECT');cut(g,cab(-.017),least=0);add(g,GLASS)
 for s in(-1,1):
  P=soften([(1.60,.42),(1.56,1.10),(1.29,1.72),(.60,1.72),(.60,.42)],.05,3);tree=None;add(tube([(s*(W+.0035-.10*W*max(0,(b-1.05)/.8)**1.2),a,b) for a,b in P],.0035,5,1,True),UNDER)
  add(box(s*(W+.012),.74,1.0,.02,.12,.022,.006),BLACK);add(tube([(s*(W-.03),1.60,1.12),(s*(W+.13),1.70,1.22)],.010,8),BLACK);add(box(s*(W+.15),1.70,1.32,.13,.05,.22,.025),BLACK);add(box(s*(W+.15),1.673,1.32,.11,.006,.19,.01),((.7,.72,.74),.03,1,0))
  add(lathe([(-.04,.085),(.012,.088),(.016,.078),(.004,.070)],26,'y',(s*.50,L-.035,.80)),CHROME);add(ball(s*.50,L-.030,.80,.072,.030,.072,20),LAMP);add(box(s*.655,L-.075,.80,.07,.07,.11,.02),AMBER)
  add(box(s*.60,-1.94,.60,.16,.03,.09,.01),TAIL);add(box(s*.44,-1.94,.60,.10,.03,.09,.01),AMBER)
 add(box(0,L-.03,.50,1.44,.12,.17,.04,3),((.05,.05,.052),.6,0,0));add(box(0,L-.02,.95,.74,.02,.07,.01),BLACK);add(box(0,L+.034,.50,.46,.01,.11,.003),TAXI);add(text('UK 04 CB 6613',.066,(0,L+.040,.50),rz(pi)@rx(pi/2)),((.01,.01,.01),.6,0,0))
 # bed
 BD=((.10,.23,.34),.55,.1,0);WD=((.30,.17,.08),.85,0,0);add(box(0,-.76,.62,1.48,2.34,.07,.01),BD);add(box(0,-.76,.665,1.40,2.26,.02,.004),WD)
 for s in(-1,1):
  for z in(.76,.87,.98):add(box(s*.725,-.76,z,.026,2.32,.085,.006),BD)
  for y in(.36,-.38,-1.12,-1.86):add(box(s*.745,y,.86,.03,.05,.40,.006),((.75,.55,.08),.5,.1,0))
 for z in(.76,.87,.98):add(box(0,-1.92,z,1.44,.026,.085,.006),BD);add(box(0,.39,z,1.44,.026,.085,.006),BD)
 add(tube([(-.70,.40,1.02),(-.70,.40,1.55),(.70,.40,1.55),(.70,.40,1.02)],.018,8,5),((.75,.55,.08),.5,.1,0));add(text('HORN  PLEASE',.085,(0,-1.9345,.87),rx(pi/2)),((.90,.72,.12),.5,0,0));add(box(0,-1.94,.46,.46,.01,.11,.003),TAXI);add(text('UK 04 CB 6613',.066,(0,-1.946,.46),rx(pi/2)),((.01,.01,.01),.6,0,0))
 # load: sacks, crates and gas cylinders
 for i,(x,y,z,a) in enumerate(((-.42,.05,.80,.1),(-.38,-.32,.80,-.1),(-.44,-.70,.80,.05),(-.40,-.12,.98,.2),(-.42,-.52,.98,-.15))):add(ball(x,y,z,.26,.19,.105,20,.72,rz(a)),((.55,.47,.32),.95,0,0))
 for x,y,z in((.36,.08,.82),(.36,-.38,.82),(.36,-.14,1.11)):add(box(x,y,z,.46,.40,.26,.008),WD);[add(box(x+q*.12-.12,y,z+.13,.08,.34,.05,.03,3),((.62,.20,.05),.6,0,0)) for q in range(3)]
 for x in(-.45,-.12,.21,.54):add(lathe([(0,.12),(.03,.155),(.40,.155),(.48,.10),(.50,.04)],24,'z',(x,-1.60,.68)),((.50,.05,.04),.45,.3,0),smooth=50);add(lathe([(.49,.085),(.56,.085),(.56,.078),(.49,.078)],20,'z',(x,-1.60,.68),True),((.50,.05,.04),.45,.3,0))
 # wheel housings inside the cab, wipers
 for s in(-1,1):
  add(lathe([(s*.435,.001),(s*.435,r+.058),(s*.71,r+.058)],40,'x',(0,yf,r)),((.045,.045,.048),.75,0,10),smooth=50)
  gl=cab(-.004);from mathutils.bvhtree import BVHTree;T_=BVHTree.FromObject(gl,bpy.context.evaluated_depsgraph_get());drop(gl);Q=[]
  for x,z in((s*.30+.22,1.105),(s*.30+.02,1.17),(s*.30-.20,1.235)):h=T_.ray_cast(Vector((x,3,z)),Vector((0,-1,0)))[0];Q.append((x,h.y+.014,z))
  add(tube(Q,.0065,6,4),BLACK);add(tube([(Q[0][0],Q[0][1]-.01,1.10),(Q[1][0],Q[1][1]+.016,1.165)],.008,6),BLACK)
 # cab fittings
 add(box(0,1.35,.42,1.30,.95,.05,.01),UNDER);cabins.fit_pickup(globals());st=Vector((.34,1.36,1.06));add(tube([(cos(i/24*tau)*.175,0,sin(i/24*tau)*.175) for i in range(24)],.013,8,1,True),BLACK,'steer',60);[add(tube([(0,.01,0),(cos(a)*.17,0,sin(a)*.17)],.011,6),BLACK,'steer') for a in(.2,pi-.2,-pi/2)];add(tube([tuple(st),(.34,1.55,.92)],.022,8),BLACK)
 add(box(0,-.3,.50,.70,3.0,.12,.02),UNDER);wh=[]
 for i,(x,y) in enumerate(((-.62,yf),(.62,yf),(-.62,yr),(.62,yr))):wh.append(wheel(f'wheel{i}',r,.16,.165,(x,r,-y),'steel',1 if x>0 else -1))
 for y in(yf,yr):add(tube([(-.6,y,r),(.6,y,r)],.035,10),DARK)
 return dict(kind='car',half=[W+.03,1.94],height=1.86,wheels=[dict(at=w['at'],r=w['r'],w=w['w']) for w in wh],steer=dict(at=[st.x,st.z,-st.y],tilt=.7,r=.175),hip=[.34,.92,-.78],feet=[[.24,.48,-1.36],[.46,.48,-1.38]],lamps=[[.50,.80,-L-.02]],tail=[[.6,.6,1.95]],exhaust=[-.4,.3,1.9],mass=1150)
# ---- the showroom: four cars from the same tools, each with parts of its own
RIDGE=dict(L=3.96,W=1.80,H=1.86,belt=1.16,r=.390,rim=.225,axles=(1.23,-1.21),nose=1.10,tail=1.0,crease=.92,plan=10,top=[(-1,1.02),(-.95,1.13),(-.6,1.16),(.34,1.16),(.46,1.15),(.86,1.12),(.95,1.09),(1,1.0)],cabin=(.86,.56,-1.70,-1.86),wb=.80,wt=.695,pillar=-.16,c=(.42,.40),quarter=(.30,.33,.09,.09),clad=.150,seat=(-.04,.70,-.80),mass=1650,chrome=False,rear0=.10,tyre=.245,bulb=.080,slots=7,
 lamp=[(.62+.112*cos(i/14*tau),.930+.112*sin(i/14*tau)) for i in range(14)],bulbs=(0,),drl=[(.50,.780),(.74,.780),(.74,.768),(.50,.768)],grille=[(-.44,.80),(-.44,1.02),(.44,1.02),(.44,.80)],intake=[(-.46,.50),(-.46,.62),(.46,.62),(.46,.50)],fog=(.66,.56),rear=[(.70,.76),(.70,1.02),(.82,1.02),(.82,.76)],ind=[(.71,.93),(.71,1.0),(.81,1.0),(.81,.93)],rev=[(.71,.78),(.71,.84),(.81,.84),(.81,.78)],plate=(.62,.58),number='UK 04 AJ 4400',gate=.62)
NAINA=dict(L=3.80,W=1.73,H=1.495,belt=.965,r=.314,rim=.215,axles=(1.225,-1.225),nose=.86,tail=.95,crease=.75,plan=4.5,top=[(-1,.78),(-.93,.925),(-.6,.970),(.34,.965),(.52,.935),(.80,.865),(.94,.78),(1,.67)],cabin=(1.12,.36,-1.34,-1.72),wb=.775,wt=.580,pillar=-.13,c=(.36,.34),quarter=(.23,.27,.11,.10),clad=.075,seat=(.14,.54,-.66),mass=980,wheel='sport',chrome=False,bars=3,tyre=.195,
 lamp=[(.42,.665),(.76,.665),(.83,.79),(.74,.80),(.45,.715)],bulbs=(-.03,.07),drl=[(.43,.705),(.80,.796),(.80,.784),(.43,.693)],grille=[(-.36,.60),(-.40,.665),(.40,.665),(.36,.60)],intake=[(-.56,.28),(-.50,.47),(.50,.47),(.56,.28)],fog=(.70,.41),rear=[(.50,.76),(.56,.90),(.84,.92),(.84,.76)],ind=[(.57,.84),(.58,.875),(.83,.885),(.83,.845)],rev=[(.53,.775),(.54,.81),(.70,.815),(.70,.775)],plate=(.50,.60),number='UK 04 AK 0909',gate=.52)
HIMADRI=dict(L=4.74,W=1.90,H=1.765,belt=1.115,r=.372,rim=.262,axles=(1.44,-1.42),nose=1.02,tail=1.0,crease=.86,plan=6.0,top=[(-1,.92),(-.93,1.08),(-.6,1.115),(.28,1.115),(.46,1.10),(.80,1.045),(.94,.98),(1,.86)],cabin=(1.26,.50,-2.02,-2.27),wb=.845,wt=.655,pillar=-.10,c=(.74,.70),quarter=(.64,.66,.10,.11),clad=.060,seat=(.24,.64,-.74),mass=1890,rails=True,tyre=.235,bars=5,
 lamp=[(.50,.86),(.84,.84),(.91,.925),(.86,.955),(.52,.925)],bulbs=(-.09,.0,.085),drl=[(.50,.80),(.88,.80),(.88,.788),(.50,.788)],grille=[(-.44,.70),(-.47,.95),(.47,.95),(.44,.70)],intake=[(-.60,.36),(-.55,.52),(.55,.52),(.60,.36)],fog=(.74,.47),rear=[(.50,.93),(.52,1.03),(.92,1.05),(.93,.90)],ind=[(.72,.965),(.72,.995),(.91,1.005),(.91,.97)],rev=[(.53,.945),(.54,.98),(.68,.985),(.68,.945)],plate=(.60,.72),number='UK 04 AL 7007',gate=.56)
KINGFISHER=dict(L=4.36,W=1.85,H=1.335,belt=.885,r=.336,rim=.250,axles=(1.31,-1.27),nose=.74,tail=.90,crease=.69,plan=4.0,top=[(-1,.80),(-.95,.90),(-.78,.925),(-.5,.90),(.24,.885),(.42,.865),(.72,.815),(.92,.755),(1,.64)],cabin=(1.06,.14,-.78,-1.72),wb=.765,wt=.530,pillar=-.34,c=(.24,.50),clad=0,seat=(.06,.37,-.76),mass=1390,wheel='sport',chrome=False,bars=2,rear0=.045,tyre=.235,bulb=.036,
 lamp=[(.46,.535),(.78,.555),(.83,.635),(.74,.640),(.49,.580)],bulbs=(-.07,.02,.09),drl=[(.47,.520),(.79,.541),(.79,.531),(.47,.510)],grille=[(-.30,.445),(-.38,.520),(.38,.520),(.30,.445)],intake=[(-.62,.24),(-.56,.40),(.56,.40),(.62,.24)],fog=(.74,.35),rear=[(.14,.755),(.16,.80),(.86,.815),(.87,.745)],ind=[(.68,.765),(.68,.785),(.86,.795),(.86,.77)],rev=[(.50,.765),(.50,.783),(.64,.788),(.64,.768)],plate=(.43,.60),number='UK 04 AM 1000',gate=.50)
def spare(r,w,rim,at):
 # a road wheel turned to face backwards and let into the body
 n=len(parts);wheel('body',r,w,rim,(0,0,0),'alloy',1);M=Matrix.Translation(at)@Matrix.Rotation(-pi/2,4,'Z')
 for o in parts[n:]:o.data.transform(M)
def ridge():
 i=car(RIDGE);L=RIDGE['L']/2;W=RIDGE['W']/2;H=RIDGE['H'];F=((.03,.03,.032),.45,.4,0)
 spare(.355,.215,.215,(.04,-L-.125,.985));add(box(.04,-L-.02,.985,.20,.10,.20,.02),F)
 add(box(0,L+.055,.60,1.50,.13,.17,.03,3),F);add(tube([(-.42,L+.10,.66),(-.40,L+.13,.90),(.40,L+.13,.90),(.42,L+.10,.66)],.026,12,6),F,smooth=60)
 for s in(-1,1):
  add(tube([(s*.56,L+.115,.60),(s*.56,L+.175,.595),(s*.50,L+.175,.595),(s*.50,L+.115,.60)],.013,8,4),((.55,.03,.02),.4,.2,0));add(box(s*(W+.045),.02,.335,.13,1.62,.045,.018),F);add(box(s*(W+.045),.02,.36,.10,1.50,.006,.002),RUBBER)
  add(lathe([(-.02,.052),(.012,.055),(.018,.046)],24,'y',(s*.27,L+.13,.80)),DARK);add(lathe([(.013,.047),(.019,.001)],24,'y',(s*.27,L+.13,.80)),LAMP)
 add(tube([(W-.02,.92,1.02),(W+.035,.88,1.12),(W+.03,.80,1.30),(W-.045,.62,H-.02),(W-.055,.58,H+.10)],.032,12,6),F,smooth=60);add(box(W-.055,.60,H+.14,.10,.12,.09,.02),F)
 x=RIDGE['wt']-.05;y0,y1=.36,-1.50
 for s in(-1,1):
  add(tube([(s*x,y0,H+.09),(s*x,y1,H+.09)],.014,8),F)
  for y in(y0-.05,(y0+y1)/2,y1+.05):add(tube([(s*x,y,H-.01),(s*x,y,H+.09)],.012,8),F)
 for q in range(8):y=lerp(y0,y1,q/7);add(tube([(-x,y,H+.09),(x,y,H+.09)],.010,6),F)
 add(box(0,y0+.03,H+.135,1.0,.05,.055,.012),F)
 for q in range(8):add(box(-.42+q*.12,y0+.057,H+.135,.095,.006,.036,.003),LAMP)
 add(box(-.30,-1.12,H+.175,.17,.34,.15,.03,3),((.16,.20,.07),.55,.1,0));add(box(.18,-1.10,H+.135,.44,.40,.07,.02),((.30,.20,.10),.8,0,0))
 i['half']=[W+.10,L+.20];i['height']=H+.1;return i
def naina():
 i=car(NAINA);L=NAINA['L']/2;W=NAINA['W']/2;H=NAINA['H']
 # spoiler over the back window, twin pipes in a diffuser, red pinstripe on the sill
 rows=[]
 for k in range(13):x=-1+k/6;y=-1.36-.10*(1-x*x*.4);rows.append([Vector((x*.52,y+.10,H-.045)),Vector((x*.52,y-.02,H-.016)),Vector((x*.52,y-.17,H-.040)),Vector((x*.52,y-.16,H-.058)),Vector((x*.52,y-.02,H-.050))])
 add(grid(rows),PAINT,smooth=60);add(box(0,-L-.012,.315,.86,.07,.13,.02),UNDER)
 for s in(-1,1):
  add(lathe([(-.05,.034),(.03,.036),(.032,.030),(-.03,.028)],24,'y',(s*.34,-L-.055,.300)),CHROME)
  add(box(s*(W-.02),.0,.285,.07,1.62,.020,.004),((.55,.02,.015),.35,.1,0))
 return i
def himadri():
 i=car(HIMADRI);L=HIMADRI['L']/2;W=HIMADRI['W']/2
 # chrome along the doors, side steps, twin tail pipes, a light bar across the tail
 for s in(-1,1):add(box(s*(W+.012),-.05,.335,.12,2.05,.030,.012),STEEL);add(box(s*(W+.006),.02,.505,.016,1.78,.018,.004),CHROME);add(box(s*.52,-L+.035,.300,.17,.13,.045,.014),CHROME)
 add(box(0,-L-.006,.985,1.02,.030,.026,.008),TAIL);return i
def kingfisher():
 i=car(KINGFISHER);L=KINGFISHER['L']/2;W=KINGFISHER['W']/2
 # ducktail, diffuser with fins, four pipes, blades along the sill
 rows=[]
 for k in range(15):x=-1+k/7;y=-L+.10+.10*x*x;rows.append([Vector((x*.74,y+.16,.900)),Vector((x*.74,y+.02,.935+.012*(1-x*x))),Vector((x*.74,y-.075,.972+.014*(1-x*x))),Vector((x*.74,y-.080,.955)),Vector((x*.74,y+.02,.895))])
 add(grid(rows),PAINT,smooth=60);add(box(0,-L+.040,.270,1.02,.14,.14,.02),UNDER)
 add(box(0,L-.13,.215,1.02,.24,.016,.005),BLACK)
 for q in range(5):add(box(-.24+q*.12,-L-.01,.255,.010,.12,.11,.003),BLACK)
 for s in(-1,1):
  for d in(.0,.095):add(lathe([(-.05,.038),(.03,.040),(.032,.034),(-.03,.030)],24,'y',(s*(.36+d),-L-.02,.285)),((.30,.30,.31),.18,1,0))
  add(box(s*(W-.005),.0,.215,.10,1.86,.022,.006),BLACK);
 return i
def motor(kind):
 # Two more motorcycles: 'racer' leans over its tank behind a fairing, 'cruiser' sits long and low behind a big twin.
 R=kind=='racer';F=((.02,.02,.021),.4,.3,0);ALU=((.50,.51,.52),.28,1,0);E=((.30,.30,.31),.38,.9,0)
 r,yf,yr,rim=(.305,.70,-.69,.215) if R else (.335,.90,-.74,.220)
 def loft(S,f=PAINT,node='body',n=28,e=.8,smooth=70):
  # sections along the machine: y, half width, middle height, half height
  rows=[]
  for i in range(33):
   t=i/32*(len(S)-1);k=min(len(S)-2,int(t));q=t-k;g=lambda a:S[max(0,min(len(S)-1,a))];v=[.5*((2*g(k)[c])+(g(k+1)[c]-g(k-1)[c])*q+(2*g(k-1)[c]-5*g(k)[c]+4*g(k+1)[c]-g(k+2)[c])*q*q+(3*g(k)[c]-3*g(k+1)[c]+g(k+2)[c]-g(k-1)[c])*q**3) for c in range(4)];w,h=max(.004,v[1]),max(.004,v[3])
   rows.append([Vector((math.copysign(abs(cos(a))**e,cos(a))*w,v[0],v[2]+math.copysign(abs(sin(a))**e,sin(a))*h)) for a in [j/n*tau for j in range(n)]])
  return add(grid(rows),f,node,smooth)
 def guard(node,cy,cz,a0,a1,q,w,f=PAINT):
  rows=[]
  for i in range(25):a=lerp(a0,a1,i/24);n=Vector((0,cos(a),sin(a)));rows.append([Vector((0,cy,cz))+n*(q-.030*b*b)+Vector((b*w,0,0)) for b in [-1+j/4 for j in range(9)]]+[Vector((0,cy,cz))+n*(q-.004-.030*b*b)+Vector((b*(w-.003),0,0)) for b in [1-j/4 for j in range(9)]])
  add(grid(rows),f,node,60)
 if R:
  # twin spars, swinging arm, engine
  for s in(-1,1):add(tube([(s*.045,.42,.84),(s*.125,.28,.76),(s*.130,-.02,.60),(s*.105,-.16,.42)],.026,12,6,flat=1.5),ALU,smooth=60);add(tube([(s*.095,-.16,.40),(s*.105,-.42,.38),(s*.095,yr,r)],.024,12,5,flat=1.4),ALU,smooth=60);add(tube([(s*.075,-.18,.72),(s*.080,-.52,.79),(s*.045,-.86,.87)],.013,8,4),F)
  add(ball(0,.10,.42,.145,.215,.150,26,.62),E);add(box(0,.20,.58,.27,.17,.17,.03,3,rx(-.45)),E)
  # tank, saddle, tail unit
  loft([(.33,.03,.86,.02),(.27,.120,.885,.075),(.12,.158,.900,.105),(-.06,.140,.872,.090),(-.20,.075,.820,.050),(-.25,.02,.800,.02)]);loft([(-.17,.09,.800,.020),(-.30,.150,.812,.034),(-.46,.140,.835,.034),(-.52,.09,.858,.020)],LEATHER)
  loft([(-.34,.060,.765,.035),(-.50,.125,.800,.070),(-.70,.108,.862,.062),(-.90,.060,.915,.032),(-.98,.020,.930,.012)]);loft([(-.50,.085,.862,.020),(-.62,.100,.895,.032),(-.76,.072,.925,.020)],LEATHER)
  # fairing: nose, sides that sweep under the engine, screen, lamps
  loft([(.86,.012,.800,.012),(.80,.085,.822,.050),(.66,.150,.870,.090),(.48,.185,.880,.110),(.32,.172,.850,.085),(.20,.150,.800,.03)])
  for s in(-1,1):
   rows=[]
   for i in range(17):
    t=i/16;top=(lerp(.60,.02,t),lerp(.865,.715,t**.8));bot=(lerp(.34,-.20,t),lerp(.40,.225,min(1,t*1.8)));rows.append([Vector((s*(.178-.030*(2*q-1)**2-.055*max(0,q-.72)/.28-.018*t+.012*sin(q*9)),lerp(top[0],bot[0],q),lerp(top[1],bot[1],q))) for q in [j/12 for j in range(13)]])
   o=grid(rows,False,False);mod(o,'SOLIDIFY',thickness=.006);add(o,PAINT,smooth=60)
   add(tube([(s*.184,.36,.70),(s*.187,.20,.62),(s*.180,.06,.50),(s*.165,-.06,.36)],.011,8,6,flat=.5),BLACK)
   o=ball(s*.078,.775,.838,.062,.050,.024,22,.7,ry(-s*.30)@rz(-s*.50));add(o,LAMP,smooth=60);add(ball(s*.078,.766,.841,.071,.050,.032,22,.7,ry(-s*.30)@rz(-s*.50)),BLACK,smooth=60)
   add(tube([(s*.150,.56,.965),(s*.215,.53,1.02),(s*.262,.52,1.045)],.007,6,4),BLACK);add(ball(s*.292,.52,1.050,.060,.020,.034,20,.7),BLACK);add(ball(s*.292,.508,1.050,.051,.012,.027,18,.7),((.7,.72,.74),.03,1,0));add(ball(s*.176,.60,.835,.016,.040,.012,14),AMBER);add(ball(s*.075,-.90,.850,.040,.016,.012,14),AMBER)
  rows=[]
  for i in range(15):t=i/14;rows.append([Vector((sin(a)*(.135-.040*t),lerp(.700,.440,t)-.070*(1-cos(a))*2,.938+.150*sin(t*pi*.5)-.050*(1-cos(a))*2)) for a in [(-1+j/8)*1.2 for j in range(17)]])
  add(grid(rows,False,False),((.08,.10,.11),.05,0,5),smooth=70)
  # belly pan, pipe and stubby silencer
  loft([(.24,.06,.300,.04),(.10,.135,.270,.065),(-.14,.130,.255,.055),(-.26,.06,.270,.030)]);add(tube([(.05,.24,.52),(.08,.31,.42),(.09,.20,.24),(.10,-.14,.215),(.13,-.30,.30)],.022,14,8),((.52,.48,.43),.24,1,0),smooth=60);add(tube([(.145,-.28,.30),(.165,-.40,.36),(.185,-.66,.45)],lambda t:.030+.026*min(1,t*4),20,8),((.13,.13,.135),.34,.9,0),smooth=60);add(tube([(.184,-.65,.446),(.187,-.69,.460)],.046,20),STEEL)
  add(tube([(.0,-.94,.910),(.0,-1.02,.74)],.014,8),F);add(box(0,-1.035,.70,.18,.006,.11,.003),PLATE);add(text('UK 04\nAN 4000',.046,(0,-1.0395,.70),rx(pi/2)),((.01,.01,.01),.6,0,0));add(ball(0,-.965,.922,.050,.030,.016,18,.7),TAIL)
  for s in(-1,1):add(tube([(s*.10,-.26,.42),(s*.235,-.27,.425)],.011,8),ALU)
  add(tube([(-.10,.02,.25),(-.17,.06,.225),(-.19,.17,.22)],.008,6,4),STEEL)
 else:
  add(tube([(0,.50,.80),(0,.30,.79),(0,-.10,.68),(0,-.34,.52),(0,-.36,.34)],.019,10,5),F);add(tube([(0,.52,.76),(0,.42,.44),(0,.34,.26),(0,.0,.215),(0,-.34,.26)],.020,10,5),F)
  for s in(-1,1):add(tube([(s*.05,-.32,.33),(s*.115,-.50,.33),(s*.120,yr,r)],.019,8,4),F);add(tube([(s*.05,-.14,.66),(s*.130,-.44,.60),(s*.140,-.90,.66),(s*.120,-1.05,.70)],.015,8,5),CHROME);add(tube([(s*.125,-.62,r+.08),(s*.140,-.52,.60)],.026,12),CHROME)
  # a wide tank, a deep saddle and a stepped pillion, a backrest
  loft([(.47,.03,.80,.02),(.40,.130,.815,.080),(.22,.185,.830,.115),(.02,.165,.800,.095),(-.13,.085,.745,.055),(-.18,.02,.730,.02)]);loft([(-.13,.09,.690,.030),(-.28,.185,.690,.060),(-.46,.190,.715,.065),(-.54,.12,.760,.045)],LEATHER);loft([(-.50,.10,.775,.030),(-.66,.130,.790,.040),(-.84,.110,.790,.030)],LEATHER)
  add(tube([(-.105,-.84,.70),(-.105,-.98,.98),(-.06,-1.02,1.10),(.06,-1.02,1.10),(.105,-.98,.98),(.105,-.84,.70)],.010,8,5),CHROME);add(ball(0,-.985,1.02,.095,.030,.085,22,.7),LEATHER)
  add(box(0,.14,.945,.075,.30,.010,.004),CHROME);add(lathe([(0,.040),(.012,.042),(.016,.034),(.017,.001)],26,'z',(0,.20,.945)),CHROME)
  # the twin: crankcase, two finned barrels leaning apart, round air cleaner
  add(ball(0,.06,.335,.120,.225,.120,26,.72),E);add(ball(0,-.21,.345,.105,.120,.095,22,.72),E)
  for a in(-.42,.42):
   M=Matrix.Translation((0,.07,.38))@Matrix.Rotation(-a,4,'X')
   for i in range(11):o=box(0,0,.075+i*.019,.180+(.02 if i>7 else 0),.165,.0065,.003,1);o.data.transform(M);add(o,((.16,.16,.17),.5,.8,0) if i<8 else ALU)
   o=lathe([(0,.062),(.26,.062)],20,'z');o.data.transform(M);add(o,DARK);o=ball(0,0,.295,.092,.085,.034,22,.7);o.data.transform(M);add(o,CHROME)
  add(lathe([(0,.085),(.045,.088),(.056,.070),(.060,.001)],30,'x',(.090,.06,.565)),CHROME,smooth=50)
  for s in(-1,1):add(lathe([(0,.100),(s*.030,.097),(s*.042,.074),(s*.046,.001)],30,'x',(s*.095,.02,.330)),((.62,.63,.64),.2,1,0),smooth=50)
  for q,z in((0,.300),(1,.215)):add(tube([(.07,.24-.30*q,.55),(.13,.30-.30*q,.44),(.165,.20-.22*q,z+.03),(.170,-.20,z)],.023,14,8),CHROME,smooth=60);add(tube([(.170,-.18,z),(.178,-.40,z),(.182,-1.0,z+.02)],lambda t:.026+.018*min(1,t*4),20,8),CHROME,smooth=60)
  # leather bags with buckles, valanced guards
  for s in(-1,1):
   add(box(s*.250,-.74,.545,.15,.40,.27,.045,4),((.10,.045,.020),.62,0,10));add(box(s*.255,-.74,.660,.165,.415,.060,.022,3),((.085,.036,.016),.6,0,10))
   for y in(-.62,-.86):add(box(s*.333,y,.56,.006,.030,.24,.002),((.05,.022,.010),.6,0,0));add(box(s*.338,y,.50,.006,.040,.030,.003),CHROME)
   add(tube([(s*.10,.30,.30),(s*.29,.34,.315)],.012,8),CHROME);add(tube([(s*.20,.33,.312),(s*.31,.345,.318)],.020,12),RUBBER)
  guard('body',yr,r,.55,3.25,.390,.100);p=Vector((0,yr+cos(2.75)*.40,r+sin(2.75)*.40));add(ball(0,p.y-.02,p.z+.03,.050,.032,.036,20),TAIL);add(box(0,p.y-.035,p.z-.09,.20,.006,.115,.003),PLATE);add(text('UK 04\nAP 1200',.048,(0,p.y-.0395,p.z-.09),rx(pi/2)),((.01,.01,.01),.6,0,0))
  for s in(-1,1):add(tube([(0,p.y+.03,p.z+.03),(s*.15,p.y+.02,p.z+.05)],.007,6),CHROME);add(ball(s*.17,p.y+.015,p.z+.05,.030,.028,.030,16),AMBER)
  add(tube([(-.10,.10,.24),(-.20,.16,.20),(-.22,.28,.20)],.009,6,4),CHROME)
 # ---- what turns with the bars
 rake=.42 if R else .60;ax=Vector((0,-sin(rake),cos(rake)));foot=Vector((0,yf,r));N='fork';off=-.030 if R else -.060;Q=.50 if R else .62;head=foot+ax*Q+Vector((0,off,0));P=lambda u,x=0,f=0:tuple(foot+ax*u+Vector((x,f*cos(rake)+off*(u>0),f*sin(rake))))
 X=.098 if R else .112
 for s in(-1,1):add(tube([P(-.02,s*X,.02),P(.30,s*X)],.024 if R else .029,14,3),((.62,.40,.10),.25,.9,0) if R else CHROME,N,60);add(tube([P(.24,s*X),P(Q+.08,s*X)],.030 if R else .021,14),((.08,.08,.085),.3,.8,0) if R else CHROME,N,60)
 for u in(Q-.16,Q+.05):add(box(*P(u),X*2+.07,.070,.030,.012,2,rx(rake)),F if R else CHROME,N)
 if R:
  gr=[(P(Q+.03,s*.115),P(Q+.02,s*.330,-.115)) for s in(-1,1)];guard(N,yf,r,.35,2.35,.335,.066);add(box(*P(Q+.12,0,.03),.13,.02,.075,.008,2,rx(-.5)),DIAL,N)
 else:
  h=P(Q-.06,0,.13);add(ball(h[0],h[1]-.045,h[2],.100,.105,.100,28),CHROME,N,60);add(lathe([(-.012,.098),(.018,.105),(.030,.101),(.022,.092)],32,'y',h),CHROME,N,60);add(ball(h[0],h[1]+.018,h[2],.091,.022,.091,24),LAMP,N,60)
  gr=[]
  for s in(-1,1):A_=[P(Q+.07,s*.05,-.02),P(Q+.20,s*.14,-.02),P(Q+.24,s*.30,-.14),P(Q+.20,s*.43,-.30)];add(tube([P(Q+.07,0,-.02)]+A_,.0125,10,6),CHROME,N,60);gr.append((A_[2],A_[3]));add(ball(*P(Q-.06,s*.175,.10),.030,.028,.030,16),AMBER,N);add(tube([P(Q-.06,s*X,.06),P(Q-.06,s*.165,.09)],.007,6),CHROME,N)
  guard(N,yf,r,-.15,2.75,.388,.086);add(lathe([(0,.045),(.03,.047),(.034,.040),(.035,.001)],26,'z',P(Q+.09,0,.05)),CHROME,N,50)
 for s,(a,b) in zip((-1,1),gr):
  a,b=Vector(a),Vector(b);add(tube([tuple(a),tuple(b)],.0115,10),F if R else CHROME,N,60);add(tube([tuple(lerp(a,b,.42)),tuple(b+(b-a)*.05)],.0178,12),RUBBER,N,60);add(tube([tuple(lerp(a,b,.35)+Vector((0,.045,0))),tuple(b+Vector((0,.055,-.008)))],.0055,6),STEEL,N);add(box(*tuple(lerp(a,b,.34)),.050,.045,.040,.010),F,N)
  if not R:m=lerp(a,b,.30);add(tube([tuple(m),tuple(m+Vector((s*.03,.03,.14)))],.005,6),CHROME,N);add(lathe([(-.012,.052),(.006,.056),(.014,.040),(.017,.001)],24,'y',tuple(m+Vector((s*.04,.035,.18)))),CHROME,N,60);add(lathe([(-.0125,.001),(-.0125,.049)],20,'y',tuple(m+Vector((s*.04,.035,.18)))),((.7,.72,.74),.03,1,0),N)
 add(tube([P(Q,.05,.03),P(Q*.6,.13,.06),P(.10,.115,.03)],.0048,6,5),BLACK,N)
 wh=[wheel('wheel0',r,.120 if R else .130,rim,(0,r,-yf),'sport' if R else 'alloy'),wheel('wheel1',r,.180 if R else .170,rim,(0,r,-yr),'sport' if R else 'alloy')]
 for nd,ss in(('wheel0',(-1,1) if R else (-1,)),('wheel1',(1,))):
  for s in ss:add(lathe([(s*.066,.150),(s*.071,.150),(s*.071,.080),(s*.066,.080)],40,'x',(0,0,0),True),STEEL,nd)
 for s in((-1,1) if R else (-1,)):q=P(.10,s*.074,-.12);add(box(*q,.040,.055,.095,.014,2,rx(rake)),((.60,.42,.10),.3,.8,0) if R else STEEL,N)
 for o in parts:
  if o['node']==N:o.data.transform(Matrix.Translation(-head))
 c=lambda v:[round(v[0],4),round(v[2],4),round(-v[1],4)];hold=[c(lerp(Vector(a),Vector(b),.68)-head) for a,b in gr];W_=[dict(at=w['at'],r=w['r'],w=w['w']) for w in wh]
 if R:return dict(kind='bike',half=[.36,1.04],height=1.12,wheels=W_,fork=dict(at=c(head),rake=rake),grips=hold,hip=[0,.945,.34],feet=[[-.195,.475,.27],[.195,.475,.27]],lamps=[[0,.838,-.80]],tail=[[0,.922,.99]],exhaust=[.187,.46,.70],mass=172)
 return dict(kind='bike',half=[.44,1.20],height=1.18,wheels=W_,fork=dict(at=c(head),rake=rake),grips=hold,hip=[0,.845,.34],feet=[[-.27,.390,-.34],[.27,.390,-.34]],lamps=[[0,round(h[2],3),round(-h[1]-.02,3)]],tail=[[0,round(p.z+.03,3),round(-p.y+.04,3)]],exhaust=[.182,.32,1.02],mass=265)
BUILD.update(ridge=ridge,naina=naina,himadri=himadri,kingfisher=kingfisher,racer=lambda:motor('racer'),cruiser=lambda:motor('cruiser'))
def finish(name,info):
 nodes={}
 for o in parts:nodes.setdefault((o['node'],{4:'paint',5:'glass'}.get(json.loads(o['finish'])[3],'trim')),[]).append(o)
 made=[]
 for (node,kind),group in nodes.items():
  for o in group:
   f=json.loads(o['finish']);me=o.data;only(o);bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
   for a in list(me.color_attributes):me.color_attributes.remove(a)
   c=me.color_attributes.new('Color','BYTE_COLOR','CORNER');n=len(me.loops);c.data.foreach_set('color',np.tile(np.array([*f[0],1.],np.float32),n));s=me.attributes.new('_surf','FLOAT_VECTOR','POINT');s.data.foreach_set('vector',np.tile(np.array([f[1],f[2],f[3]],np.float32),len(me.vertices)));me.color_attributes.active_color_index=0;me.color_attributes.render_color_index=0
   bpy.ops.object.shade_smooth();me.set_sharp_from_angle(angle=math.radians(o['smooth'])) if hasattr(me,'set_sharp_from_angle') else None
   while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
   me.materials.clear()
  only(group[0]);[o.select_set(True) for o in group];bpy.ops.object.join();j=bpy.context.object;bm=bmesh.new();bm.from_mesh(j.data);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-5);bmesh.ops.triangulate(bm,faces=bm.faces);bmesh.ops.dissolve_degenerate(bm,dist=1e-5,edges=bm.edges);bm.to_mesh(j.data);bm.free()
  for l,k in enumerate((1,.24,.05)):
   d=dup(j) if l else j;t=len(j.data.polygons) if l==0 else base
   if l==0:base=t
   if l and t>40:mod(d,'DECIMATE',ratio=max(k,20/t))
   fixed=d.data.validate(verbose=False);bm=bmesh.new();bm.from_mesh(d.data);bad=[f for f in bm.faces if f.calc_area()<1e-10];bmesh.ops.delete(bm,geom=bad,context='FACES_ONLY');bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS');bm.to_mesh(d.data);bm.free();d.data.validate();d.data.update()
   d.name=f'{node}.{kind}.{l}';d.data.name=d.name;m=bpy.data.materials.get(kind) or bpy.data.materials.new(kind);d.data.materials.clear();d.data.materials.append(m);made.append(d);print(name,d.name,len(d.data.polygons))
 w=info['wheels'];info['name']=name
 bpy.ops.object.select_all(action='DESELECT')
 for o in made:o.select_set(True)
 e=bpy.data.objects.new('info',None);bpy.context.collection.objects.link(e);e['ride']=json.dumps(info);e.select_set(True)
 # the editable model: three levels of detail, each part under its own name, colours painted on the points
 for m in bpy.data.materials:
  if m.name in('paint','trim','glass'):m.use_nodes=True;n=m.node_tree.nodes.get('painted') or m.node_tree.nodes.new('ShaderNodeVertexColor');n.name='painted';n.layer_name='Color';m.node_tree.links.new(n.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
 b=os.path.join(HERE,'..','..','blender');os.makedirs(b,exist_ok=True);b=os.path.abspath(os.path.join(b,f'ride-{name}.blend'))
 if os.path.exists(b):os.replace(b,b+'1') # the last version stays beside it
 for o in made:o.hide_viewport=o.hide_render=not o.name.endswith('.0')
 bpy.ops.wm.save_as_mainfile(filepath=b,compress=True,copy=True)
 for o in made:o.hide_viewport=o.hide_render=False;o.select_set(True) # hiding an object also deselects it
 e.select_set(True);assert all(o.select_get() for o in made)
 bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,f'ride-{name}.glb'),export_format='GLB',use_selection=True,export_apply=True,export_attributes=True,export_extras=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_materials='EXPORT',export_animations=False,export_yup=True)
 print('BUILT',name,os.path.getsize(os.path.join(OUT,f'ride-{name}.glb'))//1024,'kB');return made
def preview(name,made,info,folder,tint):
 extra=[];doors=[]
 def hinge(o,d):a=info['doors'][int(o.name[4])];o.matrix_world=Matrix.Translation((a[0],-a[2],0))@Matrix.Rotation(math.radians(d),4,'Z')@Matrix.Translation((-a[0],a[2],0))
 for o in made:
  if not o.name.endswith('.0'):o.hide_render=True;continue
  node,kind,_=o.name.split('.');wh=info['wheels']
  if node.startswith('wheel'):
   a=wh[int(node[5])]['at'];o.location=(a[0],-a[2],a[1])
   if len(wh)==4 and 'mesh' in wh[0] and int(node[5])<2:q=dup(o);b=wh[int(node[5])+2]['at'];q.location=(b[0],-b[2],b[1]);extra.append(q)
  if node=='steer':a=info['steer']['at'];o.location=(a[0],-a[2],a[1]);o.rotation_euler=(-info['steer']['tilt'],0,0)
  if node=='fork':a=info['fork']['at'];o.location=(a[0],-a[2],a[1])
  if node.startswith('door'):doors.append(o);hinge(o,38 if node[4]=='0' else 0)
  m=bpy.data.materials.new(o.name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
  if kind=='paint':b.inputs['Base Color'].default_value=(*tint,1);b.inputs['Roughness'].default_value=.3;b.inputs['Metallic'].default_value=.3;b.inputs['Coat Weight'].default_value=1
  elif kind=='glass':b.inputs['Base Color'].default_value=(.02,.03,.03,1);b.inputs['Roughness'].default_value=.03;b.inputs['Alpha'].default_value=.45
  else:
   v=nt.nodes.new('ShaderNodeVertexColor');nt.links.new(v.outputs[0],b.inputs['Base Color']);a=nt.nodes.new('ShaderNodeAttribute');a.attribute_name='_surf';s=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(a.outputs['Vector'],s.inputs[0]);nt.links.new(s.outputs[0],b.inputs['Roughness']);nt.links.new(s.outputs[1],b.inputs['Metallic'])
  o.data.materials.clear();o.data.materials.append(m)
 for q in extra:q.data.materials.clear();q.data.materials.append(bpy.data.objects[q.name[:13]].data.materials[0])
 sc=bpy.context.scene;bpy.ops.mesh.primitive_plane_add(size=60);g=bpy.context.object;m=bpy.data.materials.new('g');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.22,.22,.22,1);g.data.materials.append(m)
 w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;n=w.node_tree;hd=os.path.join(HERE,'..','..','raw','hdri');h=[f for f in os.listdir(hd) if f.endswith(('.hdr','.exr'))] if os.path.isdir(hd) else []
 if h:t=n.nodes.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load(os.path.join(hd,h[0]));n.links.new(t.outputs[0],n.nodes['Background'].inputs[0])
 else:
  t=n.nodes.new('ShaderNodeTexSky')
  for k_ in('MULTIPLE_SCATTERING','NISHITA'):
   try:t.sky_type=k_;break
   except TypeError:pass
  t.sun_elevation=.75;t.sun_rotation=2.2;t.sun_disc=False;n.nodes['Background'].inputs[1].default_value=.16;n.links.new(t.outputs[0],n.nodes['Background'].inputs[0]);l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=.01;so=bpy.data.objects.new('sun',l);so.rotation_euler=(.75,.25,.6);sc.collection.objects.link(so)
 sc.render.engine='CYCLES';sc.cycles.samples=SAMPLES;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX'
 try:
  p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices();[setattr(d,'use',True) for d in p.devices];sc.cycles.device='GPU' if any(d.type=='OPTIX' for d in p.devices) else 'CPU'
 except Exception:sc.cycles.device='CPU'
 sc.render.resolution_x,sc.render.resolution_y=SIZE;cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));cam.data.clip_start=.02;sc.collection.objects.link(cam);sc.camera=cam;L=info['half'][1]
 views=[(None,a,e) for a,e in((.65,.22),(pi-.65,.28),(pi/2,.10))]
 if info['kind']=='car' and 'doors' in info:hx,hz,hy=info['hip'];hy=-hy;views+=[('cabin',(.02,hy-.52,hz+.62),(0,hy+1.2,hz+.12)),('driver',(-hx*.2,hy-.02,hz+.60),(hx*.75,hy+1.0,hz+.22)),('seats',(0,hy+.62,hz+.62),(0,hy-1.0,hz+.02)),('cowl',(1.9,info['half'][1]+.5,1.75),(.62,.85,1.0)),('face',(.9,info['half'][1]+1.5,1.0),(.25,info['half'][1]-.3,.7))]
 views+={'bus':[('aisle',(0,-3.6,2.35),(0,3,1.5)),('wheelhouse',(.05,L-2.3,2.35),(.45,L-.4,1.45))],'pickup':[('driver',(-.1,.72,1.62),(.12,1.6,1.02)),('bench',(.45,1.50,1.60),(-.1,.8,.95))],'erick':[('seat',(0,-1.0,1.45),(0,1,.9))]}.get(name,[])
 for i,(kind,a,e) in enumerate(views):
  if ONLY and str(i) not in ONLY:continue
  if kind:[hinge(o,0) for o in doors];cam.location=a;to=Vector(e);cam.data.lens=45 if kind in('cowl','face') else 19;sc.view_settings.exposure=0 if kind in('cowl','face') else 1.3
  else:d=L*3.1+1.2;cam.location=(sin(a)*d,cos(a)*d,.6+e*d);to=Vector((0,0,info['height']*.42));cam.data.lens=50;sc.view_settings.exposure=0
  cam.rotation_euler=(to-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.filepath=os.path.join(folder,f'{name}-{i}.png');bpy.ops.render.render(write_still=True)
if __name__=='__main__':
 a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];folder=None
 get=lambda k,d:(lambda i:(a.pop(i),a.pop(i))[1])(a.index(k)) if k in a else d
 SAMPLES=int(get('--spp',48));SIZE=[int(v) for v in get('--size','960x600').split('x')];ONLY=get('--views','')
 if '--preview' in a:i=a.index('--preview');folder=a[i+1];del a[i:i+2]
 for n in a or BUILD:
  clear();info=BUILD[n]();made=finish(n,info)
  if folder:preview(n,made,info,folder,{'suv':(.30,.02,.025),'taxi':(.75,.75,.73),'sedan':(.05,.09,.16),'bus':(.75,.70,.58),'bike':(.02,.05,.035),'trail':(.42,.13,.035),'scooter':(.10,.18,.30),'police':(.8,.8,.8),'erick':(.10,.30,.16),'pickup':(.72,.66,.45),'ridge':(.13,.17,.07),'naina':(.65,.05,.02),'himadri':(.02,.03,.05),'kingfisher':(.01,.16,.30),'racer':(.55,.02,.02),'cruiser':(.10,.01,.015)}[n])
