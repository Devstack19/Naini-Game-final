# Shared modelling helpers for the props: everything is written in the game's axes (x right, y up, z towards the
# front of the object, metres) and turned into Blender's axes when the mesh is made.
import bpy,bmesh,math,os,json,random
import numpy as np
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from contextlib import contextmanager
sin,cos,pi,tau,hyp=math.sin,math.cos,math.pi,math.tau,math.hypot
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.join(HERE,'..','..')
KIT=json.load(open(os.path.join(GAME,'src','kit.json')));LAYERS={l['name']:i for i,l in enumerate(KIT['layers'])};SIZES=[l['size'] for l in KIT['layers']]
def linear(h):
 c=[((h>>s)&255)/255 for s in(16,8,0)];return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def mat_of(m):
 # 'teak:7a5236', with * to let the game paint it, and /k to scale the roughness. 'glass' goes into a mesh of its own.
 paint='*' in m;m=m.replace('*','');k=1.
 if '/' in m:m,q=m.split('/');k=float(q)
 n,c=(m.split(':')+['ffffff'])[:2];glow=n=='glow';return dict(layer=LAYERS.get(n,0),color=linear(int(c,16)),paint=1. if paint else 0.,rough=k,glass=n=='glass',glow=glow,name=n)
class Prop:
 def __init__(s,name):s.name=name;s.V=[];s.F=[];s.U=[];s.M=[];s.C=[];s.S=[];s.stack=[Matrix()];s.lit=False;s.rng=random.Random(name)
 @contextmanager
 def at(s,x=0,y=0,z=0,ry=0,rx=0,rz=0,k=1):
  s.stack.append(s.stack[-1]@Matrix.Translation((x,y,z))@Matrix.Rotation(ry,4,'Y')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(rz,4,'Z')@Matrix.Scale(k,4))
  try:yield s
  finally:s.stack.pop()
 # Add a piece. V is n*3 in local axes. The texture is laid on in metres from the side each face looks to, its grain along the longest side.
 def add(s,V,F,m,grain=None,uv=None,smooth=True,colors=None):
  V=np.asarray(V,float);m=mat_of(m) if isinstance(m,str) else m;n0=len(s.V);T=s.stack[-1];size=np.ptp(V,axis=0);order=list(np.argsort(-size)) if grain is None else [grain]+[a for a in np.argsort(-size) if a!=grain];off=(s.rng.random()*3,s.rng.random()*3);k=SIZES[m['layer']]
  s.V+=[tuple(T@Vector(v)) for v in V];flip=T.determinant()<0
  for i,f in enumerate(F):
   a=np.zeros(3)
   for j in range(len(f)):p,q=V[f[j]],V[f[(j+1)%len(f)]];a+=np.cross(p,q)
   if uv is not None:c=[tuple(uv[j]) for j in f]
   else:
    d=int(np.argmax(np.abs(a)));ax=[x for x in order if x!=d];c=[((V[j][ax[1]]+off[0])/k,(V[j][ax[0]]+off[1])/k) for j in f]
   if flip:f=f[::-1];c=c[::-1]
   s.F.append([n0+j for j in f]);s.U.append(c);s.M.append(m);s.S.append(smooth);s.C.append(None if colors is None else colors[i] if len(colors)==len(F) else None)
  return s
 def box(s,x,y,z,w,h,d,m,r=.004,seg=2,ry=0,rx=0,rz=0,taper=1):
  r=min(r,w*.45,h*.45,d*.45);bm=bmesh.new();bmesh.ops.create_cube(bm,size=1)
  for v in bm.verts:v.co=Vector((v.co.x*w*(taper if v.co.y<0 else 1),v.co.y*h,v.co.z*d*(taper if v.co.y<0 else 1)))
  if r>0:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=r,segments=seg,profile=.5,affect='EDGES')
  bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.verts.index_update();V=[v.co[:] for v in bm.verts];F=[[v.index for v in f.verts] for f in bm.faces];bm.free()
  with s.at(x,y,z,ry,rx,rz):s.add(V,F,m)
  return s
 def lathe(s,x,y,z,prof,m,n=20,ry=0,rx=0,rz=0,sx=1,sz=1,wave=None):
  V=[];F=[];rows=len(prof)
  for i in range(n):
   a=tau*i/n
   for r,h in prof:q=r*(1+(wave(a) if wave else 0));V.append((sin(a)*q*sx,h,cos(a)*q*sz))
  for i in range(n):
   j=(i+1)%n
   for k in range(rows-1):
    a,b,c,d=i*rows+k,j*rows+k,j*rows+k+1,i*rows+k+1
    if prof[k][0]<1e-6:F.append([a,c,d])
    elif prof[k+1][0]<1e-6:F.append([a,b,c])
    else:F.append([a,b,c,d])
  used=sorted({i for f in F for i in f});new={o:i for i,o in enumerate(used)}
  V=[V[i] for i in used];F=[[new[i] for i in f] for f in F]
  # The poles share one point.
  key={};last=[]
  for i,v in enumerate(V):
   q=tuple(round(c,6) for c in v)
   if abs(v[0])<1e-6 and abs(v[2])<1e-6:last.append(key.setdefault(q,i))
   else:last.append(i)
  F=[[last[i] for i in f] for f in F];F=[f for f in F if len(set(f))==len(f)]
  with s.at(x,y,z,ry,rx,rz):s.add(V,F,m,grain=1)
  return s
 def cyl(s,x,y,z,R,h,m,r=.002,n=20,R2=None,**k):
  R2=R if R2 is None else R2;r=min(r,h*.4,R*.4,max(R2,1e-3)*.4 if R2 else r);p=[(0,-h/2),(R-r,-h/2),(R,-h/2+r),(R2,h/2-r),(max(R2-r,0),h/2),(0,h/2)];return s.lathe(x,y,z,[q for i,q in enumerate(p) if i==0 or q!=p[i-1]],m,n,**k)
 def ball(s,x,y,z,a,b,c,m,n=14,rows=8,**k):return s.lathe(x,y,z,[(sin(pi*i/rows)*1,-cos(pi*i/rows)*b) for i in range(rows+1)],m,n,sx=a,sz=c,**k)
 def tube(s,pts,r,m,n=8,closed=False,cap=True):
  P=[Vector(p) for p in pts];N=len(P);V=[];F=[];up=None
  for i,p in enumerate(P):
   t=((P[(i+1)%N]-P[i-1]) if closed else P[min(i+1,N-1)]-P[max(i-1,0)]).normalized()
   if up is None:up=Vector((0,1,0)) if abs(t.y)<.9 else Vector((1,0,0))
   up=(up-t*up.dot(t)).normalized();side=t.cross(up);R=r(i/(N-1)) if callable(r) else r
   for k in range(n):a=tau*k/n;V.append(p+up*cos(a)*R+side*sin(a)*R)
  for i in range(N if closed else N-1):
   for k in range(n):a=i*n+k;b=i*n+(k+1)%n;c=(i+1)%N*n+(k+1)%n;d=(i+1)%N*n+k;F.append([a,b,c,d])
  if cap and not closed:F+=[list(range(n))[::-1],[(N-1)*n+k for k in range(n)]]
  V=[tuple(v) for v in V];bm=bmesh.new();q=[bm.verts.new(v) for v in V]
  for f in F:bm.faces.new([q[i] for i in f])
  bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.verts.index_update();F=[[v.index for v in f.verts] for f in bm.faces];bm.free();return s.add(V,F,m)
 # A stuffed cushion: full in the middle, thin at the seam, corners pulled in a little.
 def pad(s,x,y,z,w,h,d,m,n=10,puff=.5,pinch=.06,pipe=None,dent=None,ry=0,rx=0,rz=0,flat=0):
  V=[];F=[];idx={}
  def edge(t):return max(0,1-abs(t)**(2+puff*3))**puff
  for q in(1,-1):
   for i in range(n+1):
    for j in range(n+1):
     a=sin((i/n-.5)*pi) if puff<.9 else i/n*2-1;b=sin((j/n-.5)*pi) if puff<.9 else j/n*2-1;rim=i in(0,n) or j in(0,n)
     if rim and q<0:idx[q,i,j]=idx[1,i,j];continue
     c=1-pinch*(a*a*b*b);t=0 if rim else edge(a)*edge(b);hh=h/2*t*q
     if q<0 and flat:hh*=1-flat
     if dent and q>0:hh-=dent[2]*math.exp(-((a*w/2-dent[0])**2+(b*d/2-dent[1])**2)/dent[3]**2)
     idx[q,i,j]=len(V);V.append((a*w/2*c,hh,b*d/2*c))
  for q in(1,-1):
   for i in range(n):
    for j in range(n):f=[idx[q,i,j],idx[q,i,j+1],idx[q,i+1,j+1],idx[q,i+1,j]];F.append(f if q>0 else f[::-1])
  with s.at(x,y,z,ry,rx,rz):
   s.add(V,F,m,grain=0)
   if pipe:
    ring=[V[idx[1,i,0]] for i in range(n)]+[V[idx[1,n,j]] for j in range(n)]+[V[idx[1,i,n]] for i in range(n,0,-1)]+[V[idx[1,0,j]] for j in range(n,0,-1)];s.tube(ring,pipe[0],pipe[1],5,closed=True)
  return s
 # A surface from a function of (a,b) in 0..1. Thick ones get a back and a rim.
 def sheet(s,fn,na,nb,m,thick=0,color=None,closed=False,uv=None,both=False):
  V=[fn(i/na,j/nb) for i in range(na+1) for j in range(nb+1)];W=nb+1;F=[[i*W+j,i*W+j+1,(i+1)*W+j+1,(i+1)*W+j] for i in range(na) for j in range(nb)];U=[uv(i/na,j/nb) for i in range(na+1) for j in range(nb+1)] if uv else None
  if thick or both:
   A=np.array(V,float);N=np.zeros_like(A)
   for f in F:
    q=np.cross(A[f[1]]-A[f[0]],A[f[3]]-A[f[0]])
    for i in f:N[i]+=q
   N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);B=A-N*max(thick,.0008);o=len(V);V=V+[tuple(b) for b in B];F=F+[[o+i for i in f[::-1]] for f in F]
   if U:U=U+U
   rim=[i*W for i in range(na)]+[na*W+j for j in range(nb)]+[i*W+nb for i in range(na,0,-1)]+[j for j in range(nb,0,-1)]
   for i,a in enumerate(rim):b=rim[(i+1)%len(rim)];F.append([a,b,o+b,o+a])
  cs=None
  if color:cs=[linear(color(sum(divmod(i%((na+1)*W),W)[0] for i in f)/len(f)/na,sum(divmod(i%((na+1)*W),W)[1] for i in f)/len(f)/nb)) for f in F]
  return s.add(V,F,m,uv=U,colors=cs)
 # Flat outline pushed out along y (or stood up with a turn), with softened rims.
 def slab(s,x,y,z,outline,h,m,r=.003,seg=1,ry=0,rx=0,rz=0,holes=None):
  bm=bmesh.new();f=bm.faces.new([bm.verts.new((a,-h/2,b)) for a,b in outline]);e=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,h,0),verts=[v for v in e['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
  if r:
   rim=[q for q in bm.edges if abs(q.verts[0].co.y-q.verts[1].co.y)<1e-6];bmesh.ops.bevel(bm,geom=rim,offset=min(r,h*.45),segments=seg,profile=.5,affect='EDGES')
  bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]);bm.verts.index_update();V=[v.co[:] for v in bm.verts];F=[[v.index for v in f.verts] for f in bm.faces];bm.free()
  with s.at(x,y,z,ry,rx,rz):s.add(V,F,m)
  return s
 def label(s,x,y,z,w,h,cell,n=4,layer='labels',ry=0,rx=0,rz=0,bend=0,color='ffffff'):
  # A printed picture from the label sheet: cell counts along rows from the top left.
  i,j=cell%n,cell//n;e=.004;u0,u1,v1,v0=(i+e)/n,(i+1-e)/n,1-(j+e)/n,1-(j+1-e)/n;k=6 if bend else 1;V=[];U=[];F=[]
  for a in range(k+1):
   t=a/k-.5
   for b in(0,1):
    if bend:an=t*w/bend;V.append((sin(an)*bend,(b-.5)*h,cos(an)*bend-bend))
    else:V.append((t*w,(b-.5)*h,0))
    U.append((u0+(u1-u0)*a/k,v0+(v1-v0)*b))
  for a in range(k):F.append([a*2,a*2+2,a*2+3,a*2+1])
  with s.at(x,y,z,ry,rx,rz):s.add(V,F,f'{layer}:{color}',uv=U)
  return s
 # ---- finishing: one mesh with paint, layer, roughness, tint flag and ambient occlusion per corner
 def build(s,sharp=38,ao=20,reach=.35,ground=True):
  out=[];ground=ground and min(v[1] for v in s.V)>-.02 # pictures, mirrors and lamps are measured from their middle, not from a floor
  G=np.array([(x,-z,y) for x,y,z in s.V])
  tree=BVHTree.FromPolygons([tuple(v) for v in G],s.F) if ao else None
  for glass in(False,True):
   ids=[i for i,m in enumerate(s.M) if m['glass']==glass]
   if not ids:continue
   used=sorted({v for i in ids for v in s.F[i]});new={o:i for i,o in enumerate(used)};me=bpy.data.meshes.new(s.name+('-glass' if glass else ''));me.from_pydata([tuple(G[v]) for v in used],[],[[new[v] for v in s.F[i]] for i in ids]);me.update()
   uv=me.uv_layers.new(name='uv');uv.data.foreach_set('uv',[c for i in ids for q in s.U[i] for c in q]);me.polygons.foreach_set('use_smooth',[s.S[i] for i in ids]);me.set_sharp_from_angle(angle=math.radians(sharp))
   col=me.color_attributes.new('Color','FLOAT_COLOR','CORNER');skin=me.attributes.new('_SKIN','FLOAT_VECTOR','CORNER');occ=me.attributes.new('_OCC','FLOAT','CORNER')
   light=occlusion(tree,me,ao,reach,ground) if tree and not glass else np.ones(len(me.vertices));cc=[];ss=[];oo=[]
   for p,i in zip(me.polygons,ids):
    m=s.M[i];c=s.C[i] or m['color']
    for v in p.vertices:cc+=[*c,1.];ss+=[(m['layer']+.5)/32,m['rough']/2,.5*m['paint']+(.25 if m['glow'] else 0)];oo.append(float(light[v]))
   col.data.foreach_set('color',cc);skin.data.foreach_set('vector',ss);occ.data.foreach_set('value',oo);me.color_attributes.active_color=col;o=bpy.data.objects.new(me.name,me);bpy.context.collection.objects.link(o)
   if not glass:q=o.modifiers.new('n','WEIGHTED_NORMAL');q.keep_sharp=True;q.weight=60
   if s.lit and not glass: # patches for the room's picture of light, laid out flat
    l=me.uv_layers.new(name='lm');me.uv_layers.active=l;bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    # Slats, metal and lamps are too thin for a patch: they stay at 0,0 and are lit from the grid.
    l.data.foreach_set('uv',[0.]*(2*len(l.data)));fine=[s.M[i]['name'] in('walnut','steel','enamel','glow') for i in ids];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='DESELECT');bpy.ops.object.mode_set(mode='OBJECT');me=o.data
    for q,f in zip(me.polygons,fine):q.select=not f
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.012,area_weight=.3,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT');me.uv_layers.active=me.uv_layers['uv'];me.uv_layers['uv'].active_render=True
   out.append(o)
  s.out=out;return out
def occlusion(tree,me,n,reach,ground):
 g=pi*(3-math.sqrt(5));D=[(math.sqrt((i+.5)/n)*cos(i*g),math.sqrt((i+.5)/n)*sin(i*g),math.sqrt(1-(i+.5)/n)) for i in range(n)];out=np.ones(len(me.vertices))
 for v in me.vertices:
  N=v.normal;a=Vector((1,0,0)) if abs(N.x)<.8 else Vector((0,1,0));t=N.cross(a).normalized();b=N.cross(t);p=v.co+N*.004;hit=0
  for x,y,z in D:
   d=t*x+b*y+N*z;h=tree.ray_cast(p,d,reach)
   if h[0] is not None:hit+=1-h[3]/reach*.7
   elif ground and d.z<0 and p.z+d.z*reach<0:hit+=1-p.z/(-d.z)/reach*.7
  out[v.index]=1-hit/n
 # A corner under a metal cap would darken the whole panel it belongs to. Such a corner takes the shade a little way into the panel instead.
 fixed=0.
 for f in me.polygons:
  if f.area<.004:continue
  low=[v for v in f.vertices if out[v]<.42]
  if not low:continue
  N=f.normal;a=Vector((1,0,0)) if abs(N.x)<.8 else Vector((0,1,0));t=N.cross(a).normalized();b=N.cross(t)
  for v in low:
   q=0
   for way in(.18,.38,.55): # three places, in case a strap or a handle sits on one of them
    p=me.vertices[v].co.lerp(f.center,way)+N*.004;hit=0
    for x,y,z in D:
     d=t*x+b*y+N*z;h=tree.ray_cast(p,d,reach)
     if h[0] is not None:hit+=1-h[3]/reach*.7
     elif ground and d.z<0 and p.z+d.z*reach<0:hit+=1-p.z/(-d.z)/reach*.7
    q=max(q,1-hit/n)
   if q>out[v]+.2:fixed+=f.area*(q-out[v])/len(f.vertices);out[v]=q*.9
 if fixed>.002:print('  shade',me.name,round(fixed,4),flush=True)
 return np.maximum(out,.22) # deep corners stay readable
def drape(V,F,cols,frames=60,pins=None,air=1.,stiff=8,mass=.35,thick=.008,quality=7):
 # Let a cloth fall on the given solids: V, F in game axes, cols a list of (V,F). Returns the settled points.
 sc=bpy.context.scene;sc.gravity=(0,0,-9.81);made=[]
 def obj(V,F,name):
  me=bpy.data.meshes.new(name);me.from_pydata([(x,-z,y) for x,y,z in V],[],F);me.update();o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);made.append(o);return o
 for i,(a,b) in enumerate(cols):
  o=obj(a,b,'solid%d'%i);m=o.modifiers.new('c','COLLISION');o.collision.thickness_outer=thick;o.collision.cloth_friction=22
 c=obj(V,F,'cloth')
 if pins:
  g=c.vertex_groups.new(name='pin');g.add(pins,1,'ADD')
 m=c.modifiers.new('cloth','CLOTH');q=m.settings;q.quality=quality;q.mass=mass;q.tension_stiffness=q.compression_stiffness=stiff*2;q.shear_stiffness=stiff;q.bending_stiffness=.4;q.air_damping=air;m.collision_settings.distance_min=thick;m.collision_settings.use_self_collision=False;m.collision_settings.collision_quality=3
 if pins:q.vertex_group_mass='pin'
 m.point_cache.frame_start=1;m.point_cache.frame_end=frames;sc.frame_start=1;sc.frame_end=frames
 for f in range(1,frames+1):sc.frame_set(f)
 e=c.evaluated_get(bpy.context.evaluated_depsgraph_get());W=[(v.co.x,v.co.z,-v.co.y) for v in e.data.vertices]
 for o in made:bpy.data.objects.remove(o)
 sc.frame_set(1);return W
def cloth(P,V,F,m,thick=.006,colors=None,rim=None):
 # A settled cloth as a thing with two sides.
 A=np.array(V,float);N=np.zeros_like(A);edges={}
 for f in F:
  q=np.cross(A[f[1]]-A[f[0]],A[f[-1]]-A[f[0]])
  for i in f:N[i]+=q
  for i in range(len(f)):
   e=(f[i],f[(i+1)%len(f)]);k=tuple(sorted(e));edges[k]=None if k in edges else e
 N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9);n=len(V);B=A-N*thick;R=[[e[1],e[0],n+e[0],n+e[1]] for e in edges.values() if e];G=[*F,*[[n+i for i in f[::-1]] for f in F],*R]
 P.add([*map(tuple,A),*map(tuple,B)],G,m,colors=[*colors,*colors,*[colors[0]]*len(R)] if colors else None)
def grid(w,d,na,nb,y,wob=0,rng=None):
 rng=rng or random.Random(4);V=[((i/na-.5)*w,y+(rng.random()-.5)*wob,(j/nb-.5)*d) for i in range(na+1) for j in range(nb+1)];W=nb+1;return V,[[i*W+j,i*W+j+1,(i+1)*W+j+1,(i+1)*W+j] for i in range(na) for j in range(nb)]
def block(x,y,z,w,h,d,r=.05,seg=3):
 P=Prop('t');P.box(x,y,z,w,h,d,'plain',r=r,seg=seg);return P.V,P.F
