# Builds the cast with MPFB (MakeHuman, CC0 assets) and writes raw/out/people/<name>.npz for tools/people.py.
# BLENDER_USER_RESOURCES=raw/blender blender -b -P tools/blender/people.py -- [names]
import bpy,sys,os,json,math
import numpy as np
from mathutils import Vector,noise
from mathutils.bvhtree import BVHTree
from bl_ext.user_default.mpfb.services.humanservice import HumanService
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','..')
DATA=os.path.join(ROOT,'raw','blender','extensions','.user','user_default','mpfb','data');OUT=os.path.join(ROOT,'raw','out','people');os.makedirs(OUT,exist_ok=True)
SKIN,UPPER,LOWER,HAIR,SHOE,EYE,OVER=range(7)
def face(g,age,weight=.5,muscle=.5,height=.5,prop=.55,race=(.25,.62,.13),cup=.45):return dict(gender=g,age=age,muscle=muscle,weight=weight,proportions=prop,height=height,cupsize=cup,firmness=.55,race=dict(asian=race[0],caucasian=race[1],african=race[2]))
# Worn from the inside out. Fitted pieces are cut from the suits; draped ones are made here on the body's helper shells.
SOURCE={'jeans':('male_casualsuit05','legs'),'trouser':('male_elegantsuit01','legs'),'khaki':('male_casualsuit01','legs'),'jacket':('male_casualsuit05','main'),'inner':('male_casualsuit05','rest'),'shirt':('male_casualsuit03','top'),'uniform':('male_casualsuit01','top'),
 'blazer':('male_elegantsuit01','top'),'knit':('male_casualsuit02','top'),'gilet':('male_casualsuit02','top'),'puffer':('male_casualsuit02','top'),'cardigan':('male_casualsuit05','main')}
SLOT={'jacket':1,'knit':1,'puffer':1,'blazer':1,'kurta':1,'sari':1,'pallu':1,'uniform':1,'gilet':2,'cardigan':2,'shawl':2,'muffler':2,'beanie':2,'turban':2,'shirt':2,'inner':0,'jeans':3,'trouser':3,'khaki':3,'salwar':3,'skirt':3}
MAKER={'jeans','trouser','khaki','jacket','inner','shirt','uniform','blazer'} # keep the texture they came with
def person(m,hair,shoes,brow,*wear):return dict(m=m,hair=hair,shoes=shoes,brow=brow,wear=wear)
CAST={
 'hero':person(face(1,.52,.47,.62,.62),'short01','shoes02','eyebrow010','jeans','inner','jacket','muffler','pack'),
 'dev':person(face(1,.66,.6,.5,.5),'short04','shoes01','eyebrow006','trouser','shirt','gilet'),
 'meera':person(face(0,.66,.6,.45,.42),'braid01','shoes03','eyebrow002','salwar','kurta','shawl'),
 'kabir':person(face(1,.57,.5,.66,.52),'short02','shoes04','eyebrow010','jeans','knit','gilet','beanie'),
 'leela':person(face(0,.74,.64,.42,.4),'bob01','shoes03','eyebrow001','salwar','kurta','cardigan'),
 'tara':person(face(0,.5,.44,.5,.5),'ponytail01','shoes06','eyebrow004','jeans','inner','jacket','muffler'),
 'elder':person(face(1,.86,.52,.42,.42),'short04','shoes04','eyebrow009','trouser','knit','blazer','topi'),
 'youth':person(face(1,.46,.4,.55,.56),'short01','shoes05','eyebrow006','jeans','knit','beanie'),
 'visitor':person(face(1,.56,.6,.5,.56),'short03','shoes05','eyebrow007','jeans','puffer','beanie'),
 'aunt':person(face(0,.72,.66,.4,.38),'bob01','shoes03','eyebrow003','knit','sari','pallu','cardigan'),
 'police':person(face(1,.6,.5,.66,.62),'short01','shoes01','eyebrow010','khaki','uniform','cap'),
 'policewoman':person(face(0,.56,.48,.58,.56),'ponytail01','shoes01','eyebrow002','khaki','uniform','cap'),
 'singh':person(face(1,.62,.62,.58,.6),'short01','shoes04','eyebrow010','trouser','shirt','gilet','beard','turban'),
 'lhamo':person(face(0,.64,.55,.5,.4,.55,(.82,.12,.06)),'braid01','shoes04','eyebrow003','knit','skirt','apron'),
 'boatman':person(face(1,.6,.4,.68,.44),'short04','shoes02','eyebrow006','khaki','uniform','muffler'),
 'porter':person(face(1,.7,.4,.62,.38,.5,(.42,.46,.12)),'short01','shoes02','eyebrow009','khaki','shirt','cardigan','topi'),
 'nisha':person(face(0,.48,.42,.45,.52),'long01','shoes05','eyebrow002','jeans','puffer','muffler'),
 'rohan':person(face(1,.5,.44,.55,.6),'short02','shoes06','eyebrow007','jeans','inner','jacket'),
 'didi':person(face(0,.54,.5,.46,.46),'ponytail01','shoes03','eyebrow004','salwar','kurta','gilet'),
}
def reset():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete()
 for c in (bpy.data.meshes,bpy.data.armatures,bpy.data.materials,bpy.data.images):
  for x in list(c):c.remove(x)
def evaluated(o,masks=True):
 old=[(m,m.show_viewport) for m in o.modifiers]
 for m in o.modifiers:
  if m.type=='ARMATURE' or m.type=='SUBSURF' or (m.type=='MASK' and not masks):m.show_viewport=False
 bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=bpy.data.meshes.new_from_object(e,preserve_all_data_layers=True,depsgraph=dg)
 for m,v in old:m.show_viewport=v
 n=bpy.data.objects.new(o.name+'.flat',me);n.matrix_world=o.matrix_world
 for g in o.vertex_groups:n.vertex_groups.new(name=g.name)
 bpy.context.collection.objects.link(n);return n
def keep_faces(o,test):
 import bmesh
 bm=bmesh.new();bm.from_mesh(o.data);dead=[f for f in bm.faces if not test(f)];bmesh.ops.delete(bm,geom=dead,context='FACES');loose=[v for v in bm.verts if not v.link_faces];bmesh.ops.delete(bm,geom=loose,context='VERTS');bm.to_mesh(o.data);bm.free()
def verts(o):a=np.empty(len(o.data.vertices)*3);o.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
def group_mask(o,name):
 i=o.vertex_groups[name].index;return np.array([any(g.group==i and g.weight>.01 for g in v.groups) for v in o.data.vertices])
def weight_of(o,names):
 idx={o.vertex_groups[n].index for n in names if n in o.vertex_groups};return np.array([sum(g.weight for g in v.groups if g.group in idx) for v in o.data.vertices])
def apply(o,kind,**k):
 bpy.context.view_layer.objects.active=o;o.select_set(True);m=o.modifiers.new('x',kind)
 for a,b in k.items():setattr(m,a,b)
 bpy.ops.object.modifier_apply(modifier=m.name)
def offset(o,d,folds=0,scale=7,squash=(1,1,.45)):
 me=o.data;n=[v.normal.copy() for v in me.vertices]
 for v,a in zip(me.vertices,n):
  k=d(v.co) if callable(d) else d
  if folds:p=Vector((v.co.x*squash[0],v.co.y*squash[1],v.co.z*squash[2]))*scale;k+=folds*(noise.noise(p)+.5*noise.noise(p*2.1+Vector((7,3,1))))
  v.co+=a*k
def smooth(o,n,f=.5,where=None):
 import bmesh
 bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table()
 for _ in range(n):
  new=[(v,v.co.lerp(sum((e.other_vert(v).co for e in v.link_edges),Vector())/len(v.link_edges),f)) for v in bm.verts if not v.is_boundary and (where is None or where(v.co))]
  for v,c in new:v.co=c
 bm.to_mesh(o.data);bm.free()
def unwrap(o):
 for u in list(o.data.uv_layers):o.data.uv_layers.remove(u)
 o.data.uv_layers.new(name='UVMap');bpy.ops.object.select_all(action='DESELECT');bpy.context.view_layer.objects.active=o;o.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(72),island_margin=.012,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
def slice_(o,co,no,test=None,own=False):
 # A straight cut: everything on the side the normal points to goes.
 import bmesh
 bm=bmesh.new();bm.from_mesh(o.data);F=[f for f in bm.faces if test is None or test(f if own else f.calc_center_median())];geom=F+list({e for f in F for e in f.edges})+list({v for f in F for v in f.verts})
 bmesh.ops.bisect_plane(bm,geom=geom,dist=1e-5,plane_co=co,plane_no=no,clear_outer=True);bm.to_mesh(o.data);bm.free()
def parts(o):
 n=len(o.data.vertices);p=list(range(n))
 def find(a):
  while p[a]!=a:p[a]=p[p[a]];a=p[a]
  return a
 for e in o.data.edges:p[find(e.vertices[0])]=find(e.vertices[1])
 return np.array([find(i) for i in range(n)])
def take(o,which,J):
 # One garment out of a one-piece suit.
 co=verts(o);R=parts(o);ids,size=np.unique(R,return_counts=True)
 if len(ids[size>12])==1:belt=J['pelvis'].z+.075;keep_faces(o,lambda f:(f.calc_center_median().z<belt)==(which=='legs'));return o
 legs=[r for r in ids if co[R==r,2].min()<.35];rest=[(s,r) for r,s in zip(ids,size) if r not in legs];main=max(rest)[1];want={'legs':set(legs),'top':{r for _,r in rest},'main':{main},'rest':{r for _,r in rest if r!=main}}[which]
 ok=np.array([r in want for r in R]);keep_faces(o,lambda f:ok[f.verts[0].index]);return o
def nearest_weights(o,src):
 from mathutils.kdtree import KDTree
 co=verts(src);k=KDTree(len(co));[k.insert(c,i) for i,c in enumerate(co)];k.balance();o.vertex_groups.clear();[o.vertex_groups.new(name=g.name) for g in src.vertex_groups]
 for v in o.data.vertices:
  acc={};near=k.find_n(v.co,6);tot=sum(1/(d+.004) for _,_,d in near)
  for _,i,d in near:
   for g in src.data.vertices[i].groups:acc[g.group]=acc.get(g.group,0)+g.weight/(d+.004)/tot
  for g,w in acc.items():
   if w>.004:o.vertex_groups[g].add([v.index],w,'REPLACE')
def sheet(name,P,loop=False):
 # A grid of points becomes cloth.
 n,m=len(P),len(P[0]);V=[p for r in P for p in r];F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m if loop else m-1)]
 me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def rays(objs):
 dg=bpy.context.evaluated_depsgraph_get();T=[BVHTree.FromObject(o,dg) for o in objs]
 def hit(o,d,far=9):
  best=None
  for t in T:
   h=t.ray_cast(o,d,far)
   if h[0] is not None and (best is None or h[3]<best[3]):best=h
  return best
 return hit
def tube(name,top,skirt,z0,z1,J,flare=.03,pleat=.010,count=26,front=0,off=.016):
 # Cloth falling from the waist: the top ring sits on the garment above, the rest follows the skirt shell and folds deeper as it falls.
 bare=top.copy();bare.data=top.data.copy();bpy.context.collection.objects.link(bare);aw=weight_of(bare,[k+q for k in('upperarm_','lowerarm_','hand_') for q in'lr']);keep_faces(bare,lambda f:all(aw[v.index]<.3 for v in f.verts));A=rays([bare]);bpy.data.objects.remove(bare);B=rays([skirt]);n=96;c=J['pelvis'];rows=max(8,int((z0-z1)/.04));P=[]
 for i in range(rows+1):
  t=i/rows;z=z0+(z1-z0)*t;r=[]
  for j in range(n):
   a=j/n*math.tau;d=Vector((math.sin(a),-math.cos(a),0));p=Vector((0,c.y,z))+d*1.2;h=B(p,-d);g=A(Vector((0,c.y,max(z,z0+.004)))+d*1.2,-d);R0=1.2-g[3] if g else .16;R1=(1.2-h[3] if h else R0)+off;r.append((R0,R1))
  P.append(r)
 R=np.array(P);k=np.arange(rows+1)/rows
 for i in range(1,rows+1):R[i,:,1]=np.maximum(R[i,:,1],R[i-1,:,1]*.985)
 for _ in range(5):R[...,1]=(R[...,1]*2+np.roll(R[...,1],1,1)+np.roll(R[...,1],-1,1))/4
 out=[]
 for i in range(rows+1):
  t=k[i];w=min(1,t*rows/3);z=z0+(z1-z0)*t;row=[]
  for j in range(n):
   a=j/n*math.tau;fr=max(0,math.cos(a))**6*front;amp=pleat*(.15+.85*t)*min(1,t*4)*(1+.4*math.sin(a*3+1));f=math.sin(a*count+2.2*math.sin(a*2)+t*.7)*amp+math.sin(a*62)*fr*.012*min(1,t*6)
   rad=R[i,j,0]*(1-w)+R[i,j,1]*w+flare*t*t+f;row.append((math.sin(a)*rad,c.y-math.cos(a)*rad,z+.006*math.sin(a*count*.5)*t))
  out.append(row)
 o=sheet(name,out,True);nearest_weights(o,skirt);return o
def garment(name,base,J,worn,sources):
 # base: the whole body mesh with its fitted helper shells (tights, skirt), which already follow this figure.
 hip=J['pelvis'].z;knee=J['calf_l'].z;ankle=J['foot_l'].z;waist=J['spine_02'].z;neck=J['neck_01'];head=J['head'];chest=J['spine_03'].z;eye=J['eye'];kind=UPPER
 arm_=lambda s:(J['upperarm_'+s],(J['lowerarm_'+s]-J['upperarm_'+s]).normalized());fore_=lambda s:(J['lowerarm_'+s],J['hand_'+s]-J['lowerarm_'+s])
 def shell(groups,test):
  o=evaluated(base,False);o.name=name;m=np.zeros(len(o.data.vertices),bool)
  for g in groups:m|=group_mask(o,g)
  keep_faces(o,lambda f:all(m[v.index] for v in f.verts) and test(f));return o
 if name in SOURCE:
  f,which=SOURCE[name];o=take(sources(f),which,J);o.name=name
  if name in('knit','gilet','puffer','cardigan'):
   apply(o,'SUBSURF',levels=1,render_levels=1);o.data.materials.clear()
   if name!='knit':
    smooth(o,2)
   if name=='gilet':
    for s,k in(('l',1),('r',-1)):
     a,d=arm_(s);w=weight_of(o,['upperarm_'+s,'lowerarm_'+s,'hand_'+s]);slice_(o,a+d*.035,Vector((d.x,0,d.z*.35)),lambda f:max(w[v.index] if v.index<len(w) else 1 for v in f.verts)>.12,True);w=weight_of(o,['upperarm_'+s,'lowerarm_'+s,'hand_'+s]);keep_faces(o,lambda f:all(w[v.index]<.75 for v in f.verts))
   grow={'knit':.006,'gilet':.024,'puffer':.026,'cardigan':.007}[name];offset(o,lambda p:grow*(1-.35*max(0,min(1,(p.z-neck.z+.03)/.05))),.0025,7)
   if name in('puffer','gilet'):
    n=[v.normal.copy() for v in o.data.vertices]
    for v,q in zip(o.data.vertices,n):v.co+=q*.006*(math.sqrt(abs(math.sin((v.co.z+abs(v.co.x)*.35)/.074*math.pi)))-.6)
   apply(o,'SOLIDIFY',thickness=.009,offset=-1,use_rim_only=True,use_rim=True);unwrap(o)
  kind={'jeans':LOWER,'trouser':LOWER,'khaki':LOWER,'gilet':OVER,'cardigan':OVER}.get(name,UPPER)
 elif name in('kurta','salwar'):
  if name=='kurta':
   o=shell(['helper-tights'],lambda f:f.calc_center_median().z>waist-.12)
   for s in'lr':
    a,d=fore_(s);k=1 if s=='l' else -1;slice_(o,a+d*.93,d.normalized(),lambda p,k=k,a=a:p.x*k>abs(a.x)-.04)
   slice_(o,neck+Vector((0,0,.012)),Vector((0,-.62,1)),lambda p:abs(p.x)<.15);slice_(o,Vector((0,0,waist-.03)),Vector((0,0,-1)),lambda p:abs(p.x)<.3 and p.z<waist+.05);smooth(o,7,.5,lambda p:abs(p.x)<.2);apply(o,'SUBSURF',levels=1,render_levels=1)
   offset(o,lambda p:.017+.006*max(0,min(1,(abs(p.x)-.2)*5)),.0035,8);skirt=shell(['helper-skirt'],lambda f:True);t=tube('kurta',o,skirt,waist-.026,knee-.07,J,.035,.007,14);bpy.data.objects.remove(skirt)
   bpy.ops.object.select_all(action='DESELECT');t.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
  else:
   o=shell(['helper-tights'],lambda f:f.calc_center_median().z<hip-.01 and abs(f.calc_center_median().x)<.32);slice_(o,Vector((0,0,ankle+.035)),Vector((0,0,-1)));smooth(o,5);apply(o,'SUBSURF',levels=1,render_levels=1);offset(o,lambda p:.012+.026*math.exp(-((p.z-(ankle+knee)/2)/.17)**2)-.006*max(0,1-(p.z-ankle-.035)/.04),.005,10);kind=LOWER
  apply(o,'SOLIDIFY',thickness=.006,offset=-1,use_rim_only=True,use_rim=True);unwrap(o)
 elif name in('sari','skirt'):
  skirt=shell(['helper-skirt'],lambda f:True);top=worn['knit'];o=tube(name,top,skirt,waist-.01,ankle+.02,J,.05 if name=='skirt' else .03,.012,18 if name=='skirt' else 9,.0 if name=='skirt' else 1,.012);bpy.data.objects.remove(skirt);apply(o,'SOLIDIFY',thickness=.006,offset=-1,use_rim_only=True,use_rim=True);unwrap(o);kind=LOWER
 elif name=='apron':
  # A striped Tibetan apron over the skirt.
  hit=rays([worn['skirt']]);P=[]
  for i in range(16):
   t=i/15;z=waist-.03-(waist-.03-knee+.16)*t;row=[]
   for j in range(17):
    u=(j/16-.5)*2;a=u*(.95-.12*t);d=Vector((math.sin(a),-math.cos(a),0));h=hit(Vector((0,J['pelvis'].y,z))+d*1.2,-d);row.append(h[0]+d*.012)
   P.append(row)
  o=sheet(name,P);nearest_weights(o,worn['skirt']);smooth(o,2);apply(o,'SOLIDIFY',thickness=.005,offset=-1,use_rim_only=True,use_rim=True);unwrap(o);kind=OVER
 elif name=='pallu':
  # The loose end of a sari: across the chest, over the left shoulder and down the back.
  body=[worn[k] for k in('knit','cardigan','sari') if k in worn];bare=[]
  for q in body:
   c=q.copy();c.data=q.data.copy();bpy.context.collection.objects.link(c);aw=weight_of(c,['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r']);keep_faces(c,lambda f:all(aw[v.index]<.62 for v in f.verts));bare.append(c)
  hit=rays(bare);c=Vector((.02,J['spine_03'].y+.01,chest+.01));tilt=Vector((.86,0,-.5)).normalized();P=[];n=40;m=17
  for i in range(n):
   t=i/(n-1);a=-2.05+4.35*t;u=Vector((0,-1,0));v=tilt.cross(u)*-1;row=[]
   d=(u*math.cos(a)+v*math.sin(a));d=Vector((d.x,d.y,d.z));wide=.115+.05*max(0,t-.55)
   for j in range(m):
    w=(j/(m-1)-.5)*2;p=c+tilt*w*wide;h=hit(p+d*1.4,-d);q=(h[0] if h else p+d*.2);row.append(q+d*(.013+.005*math.sin(j*1.75+t*3)))
   P.append(row)
  A=np.array([[list(q) for q in r] for r in P])
  for _ in range(4):A[1:-1]=(A[1:-1]*2+A[2:]+A[:-2])/4;A[:,1:-1]=(A[:,1:-1]*2+A[:,2:]+A[:,:-2])/4
  o=sheet(name,[[tuple(q) for q in r] for r in A]);nearest_weights(o,bare[0]);[bpy.data.objects.remove(q) for q in bare];apply(o,'SOLIDIFY',thickness=.004,offset=0,use_rim_only=True,use_rim=True);unwrap(o);kind=OVER
 elif name=='shawl':
  # Around the shoulders and upper arms: the outline from outside, relaxed so it hangs across the gaps.
  under=[worn[k] for k in worn if k in('kurta','knit','cardigan')];hit=rays(under);n=88;rows=17;z0=neck.z+.012;z1=J['lowerarm_l'].z-.02;R=np.zeros((rows,n));c=J['spine_03']
  for i in range(rows):
   z=z0+(z1-z0)*i/(rows-1)
   for j in range(n):
    a=j/n*math.tau;d=Vector((math.sin(a),-math.cos(a),0));h=hit(Vector((0,c.y,z))+d*1.2,-d);R[i,j]=1.2-h[3] if h else 0
  R[R<=0]=.09
  for i in range(1,rows):R[i]=np.maximum(R[i],R[i-1])
  for _ in range(26):S_=(R*2+np.roll(R,1,1)+np.roll(R,-1,1))/4;R=np.maximum(R-.012,S_)
  for _ in range(3):R[1:-1]=(R[1:-1]*2+R[2:]+R[:-2])/4
  P=[]
  for i in range(rows):
   t=i/(rows-1);row=[]
   for j in range(n):
    a=j/n*math.tau;rr=R[i,j]+.012+.012*t*math.sin(a*11+math.sin(a*3)*2+t*2)+.004*math.sin(a*23);row.append((math.sin(a)*rr,c.y-math.cos(a)*rr,z0+(z1-z0)*t-.06*t*max(0,math.cos(a))+.012*math.sin(a*5)*t))
   P.append(row)
  o=sheet(name,P,True);nearest_weights(o,under[-1]);apply(o,'SUBSURF',levels=1,render_levels=1);apply(o,'SOLIDIFY',thickness=.006,offset=0,use_rim_only=True,use_rim=True);unwrap(o);kind=OVER
 elif name in('beanie','topi','cap','turban'):
  o=evaluated(base,False);bod=group_mask(o,'body');co=verts(o);top=co[bod][:,2].max();skull=co[bod&(co[:,2]>eye.z+.03)&(np.abs(co[:,0])<.14)];bpy.data.objects.remove(o)
  band=skull[(skull[:,2]<eye.z+.075)];cy=(band[:,1].min()+band[:,1].max())/2;ax=np.abs(band[:,0]).max();ay=(band[:,1].max()-band[:,1].min())/2;n=56;tau=math.tau
  def dome(rows,f):return sheet(name,[[f(j/n*tau,i/(rows-1)) for j in range(n)] for i in range(rows)],True)
  # a: angle from the face, t: rim to crown. The rim sits lower at the back.
  low=lambda a,front,back:eye.z+front+(back-front)*(.5-.5*math.cos(a))
  if name=='beanie':
   H=top+.030
   def f(a,t):
    z0=low(a,.052,-.004);k=1 if t<.22 else math.cos((t-.22)/.78*math.pi/2)**.62;z=z0+(H-z0)*(t/.22*.26 if t<.22 else .26+.74*math.sin((t-.22)/.78*math.pi/2));g=.014+(.006 if t<.2 else 0);return (math.sin(a)*(ax+g)*k,cy-math.cos(a)*(ay+g)*k+.008*(1-k),z)
   o=dome(26,f)
  elif name=='topi':
   H=top+.022
   def f(a,t):
    z0=low(a,.058,.020);h=H+.018*math.cos(a)*1-.012*math.cos(2*a)
    if t<.62:k=t/.62;g=.011-.004*k;return (math.sin(a)*(ax+g),cy-math.cos(a)*(ay+g),z0+(h-z0)*k)
    k=(t-.62)/.38;r=1-k;return (math.sin(a)*(ax+.007)*r,cy-math.cos(a)*(ay+.007)*r,h-.022*math.sin(k*math.pi*.5)*abs(math.cos(a))**.5*(1 if k>.1 else k*10))
   o=dome(22,f)
  elif name=='cap':
   H=eye.z+.105
   def f(a,t):
    z0=low(a,.050,.032);up=max(0,math.cos(a))
    if t<.3:k=t/.3;return (math.sin(a)*(ax+.012),cy-math.cos(a)*(ay+.012),z0+.040*k)
    if t<.62:k=(t-.3)/.32;g=.012+.026*math.sin(k*math.pi/2);return (math.sin(a)*(ax+g),cy-math.cos(a)*(ay+g+.004*up),z0+.040+(.030+.034*up)*k)
    k=(t-.62)/.38;r=1-k;return (math.sin(a)*(ax+.038)*r,cy-math.cos(a)*(ay+.038+.004*up)*r,z0*0+low(a,.050,.032)*(1-k)+(eye.z+.041)*k+.070+.034*up*(1-k)+.030*math.sin(k*math.pi/2)+.004*math.sin(k*math.pi)*1)
   o=dome(30,f);P=[]
   for i in range(7):
    t=i/6;P.append([(math.sin(u)*(ax+.013+.004*t),cy-math.cos(u)*(ay+.013+.056*t*math.cos(u*1.25)**.8),eye.z+.053-.030*t*math.cos(u*1.25)-.012*t*t) for u in[(j/22-.5)*2*1.12 for j in range(23)]])
   v=sheet('visor',P);apply(v,'SOLIDIFY',thickness=.003,offset=0);bpy.ops.object.select_all(action='DESELECT');v.select_set(True);o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
  else:
   # Wound cloth: overlapping bands that rise to a crest at the front.
   H=top+.055
   def f(a,t):
    fr=max(0,math.cos(a));z0=low(a,.048,-.012)+.016*fr*fr;b=t*6.5+abs(math.sin(a/2))*3.6*(1-t);lay=abs(math.sin(b*math.pi))**.6;k=math.cos(max(0,t-.28)/.72*math.pi/2)**.55;g=.030+.016*math.sin(min(1,t*1.5)*math.pi)+.010*lay;h=H-.022*(1-math.cos(a))*.5
    return (math.sin(a)*(ax+g)*k,cy+.008-math.cos(a)*(ay+g)*k,z0+(h-z0)*math.sin(t*math.pi/2)+.004*lay)
   o=dome(58,f)
  o.vertex_groups.new(name='head').add(range(len(o.data.vertices)),1,'REPLACE')
  if name in('beanie','topi'):apply(o,'SOLIDIFY',thickness=.005,offset=-1,use_rim_only=True,use_rim=True)
  unwrap(o);kind=HAIR+10
 elif name=='beard':
  chin=J['neck_01'];o=evaluated(base,False);o.name=name;b=group_mask(o,'body')
  def on(p):
   dz=eye.z-p.z;x=abs(p.x);return dz>.046+(.036 if x<.034 and dz<.094 else 0)*0+.0 and dz<.155 and p.y<head.y+.025 and not(x<.026 and .062<dz<.086 and p.y<head.y-.05) and (dz>.088 or x>.030 or dz<.066)
  keep_faces(o,lambda f:all(b[v.index] for v in f.verts) and on(f.calc_center_median()));apply(o,'SUBSURF',levels=1,render_levels=1);offset(o,lambda p:.004+.014*max(0,min(1,(eye.z-p.z-.07)/.05)),.003,60);unwrap(o);kind=HAIR+10
 elif name=='muffler':
  me=bpy.data.meshes.new(name);V=[];F=[];n=60;m=14;c=neck+Vector((0,-.004,.022))
  for i in range(n):
   a=i/n*math.tau;w=.021+.006*math.sin(a*3+.6);h=.037+.006*math.sin(a*2);R=.084+.012*math.cos(a+math.pi/2)**2;y=.012*math.sin(a+math.pi/2)
   for j in range(m):
    b=j/m*math.tau;fold=1+.16*math.sin(a*2+b*3)+.07*math.sin(a*13+b*2);r=R+w*math.cos(b)*fold;V.append((c.x+math.cos(a)*r,c.y+math.sin(a)*r*1.06,c.z+y+h*math.sin(b)*(.94+.06*fold)+.005*math.sin(a*5)))
  F=[(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)]
  # The loose end hangs down the front.
  over=[worn[k] for k in worn if k in('jacket','puffer','uniform','knit')];hit=rays(over) if over else None;b=len(V);k=0
  for i in range(15):
   t=i/14;z=c.z-.012-.30*t;row=[]
   for j in range(7):
    u=(j/6-.5)*2;x=.045+.034*u+.012*math.sin(t*4);h=hit(Vector((x,-1.2,z)),Vector((0,1,0))) if hit else None;yy=(h[0].y if h else c.y-.1)-.010-.004*math.sin(j*2.1+t*3)
    if t<.12:yy=min(yy,c.y-.106)
    V.append((x,yy,z))
  F+=[(b+i*7+j,b+i*7+j+1,b+(i+1)*7+j+1,b+(i+1)*7+j) for i in range(14) for j in range(6)]
  me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
  for g,w in(('spine_03',.55),('neck_01',.45)):o.vertex_groups.new(name=g).add(range(n*m),w,'REPLACE')
  o.vertex_groups['spine_03'].add(range(n*m,len(V)),1,'REPLACE');unwrap(o);kind=OVER
 elif name=='pack':
  # A day pack: rounded body, front pocket, top handle and two shoulder straps laid over the jacket.
  import bmesh
  bm=bmesh.new();back=J['spine_03'].y+.155;cz=(chest+waist)/2-.005
  def slab(x,y,z,sx,sy,sz,bev):
   r=bmesh.ops.create_cube(bm,size=1);v=r['verts'];bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=v);e=list({e for q in v for e in q.link_edges});g=bmesh.ops.bevel(bm,geom=e,offset=bev,segments=3,affect='EDGES',profile=.6);vv={q for f in g['faces'] for q in f.verts}|{q for q in v if q.is_valid}
   for q in vv:q.co+=Vector((x,y,z))
  slab(0,back+.075,cz,.29,.14,.42,.05);slab(0,back+.155,cz-.07,.23,.05,.2,.022);slab(0,back+.075,cz+.225,.09,.022,.022,.009)
  me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);unwrap(o);kind=OVER
  for g,w in(('spine_03',.7),('spine_02',.3)):o.vertex_groups.new(name=g).add(range(len(me.vertices)),w,'REPLACE')
 o.name=name;o['kind']=kind;o['tex']=name;o['slot']=SLOT.get(name,0);return o
def tuck(hair,hat,J):
 # Hair goes inside the hat instead of through it, and what the hat hides goes altogether.
 c=Vector((0,J['head'].y+.0,J['eye'].z+.02));hit=rays([hat]);deep=[False]*len(hair.data.vertices)
 for v in hair.data.vertices:
  d=v.co-c;l=d.length
  if l<1e-4:continue
  h=hit(c,d/l)
  if h is not None:
   if l>h[3]-.007:v.co=c+d/l*(h[3]-.008)
   deep[v.index]=hit(c,(v.co-Vector((0,0,.022))-c).normalized()) is not None
 keep_faces(hair,lambda f:not all(deep[v.index] for v in f.verts))
def strap(coat,J):
 # Straps follow the jacket surface: rays from outside find it.
 tree=BVHTree.FromObject(coat,bpy.context.evaluated_depsgraph_get());V=[];F=[];chest=J['spine_03'];waist=J['spine_02'].z
 for s in(-1,1):
  path=[]
  for i in range(19):
   t=i/18;a=math.pi*(-.40+1.62*t);d=Vector((0,-math.cos(a-.35),math.sin(a-.35)));o=Vector((s*(.105+.022*math.sin(t*math.pi)),chest.y,chest.z-.03));h=tree.ray_cast(o+d*.6,-d)
   if h[0] and h[0].z>waist+(.02 if h[0].y<chest.y else -.01):path.append((h[0]+h[1]*.008,h[1]))
  b=len(V)
  for i,(p,n) in enumerate(path):
   q=path[min(i+1,len(path)-1)][0]-path[max(i-1,0)][0];side=q.cross(n).normalized()*.024;V+=[p-side-n*.012,p-side+n*.004,p+side+n*.004,p+side-n*.012]
   if i:
    for j in range(3):F.append((b+i*4-4+j,b+i*4-3+j,b+i*4+1+j,b+i*4+j))
 me=bpy.data.meshes.new('strap');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('strap',me);bpy.context.collection.objects.link(o)
 for g in coat.vertex_groups:o.vertex_groups.new(name=g.name)
 co=verts(coat);from mathutils.kdtree import KDTree;k=KDTree(len(co));[k.insert(c,i) for i,c in enumerate(co)];k.balance()
 for v in me.vertices:
  for g in coat.data.vertices[k.find(v.co)[1]].groups:o.vertex_groups[g.group].add([v.index],g.weight,'REPLACE')
 unwrap(o);o['kind']=OVER;o['tex']='pack';return o
def hide(inner,outers,reach=.09):
 # Drop what the outer layers cover, so cloth never pokes through when the figure moves.
 if not outers:return
 dg=bpy.context.evaluated_depsgraph_get();trees=[BVHTree.FromObject(o,dg) for o in outers];cov=[any(t.ray_cast(v.co-v.normal*.004,v.normal,reach)[0] is not None or t.ray_cast(v.co,-v.normal,.04)[0] is not None for t in trees) for v in inner.data.vertices]
 near=list(cov)
 for e in inner.data.edges:
  a,b=e.vertices
  if not cov[a] or not cov[b]:near[a]=near[b]=False
 keep_faces(inner,lambda f:not all(near[v.index] for v in f.verts))
def export(name,pieces,bones,J):
 out={};meta=[]
 for k,o in enumerate(pieces):
  for l,ratio in enumerate((1 if name=='hero' or o.name in('low-poly','eyelashes02','eyelashes03') else .8,.24,.055)):
   d=o.copy();d.data=o.data.copy();bpy.context.collection.objects.link(d);bpy.ops.object.select_all(action='DESELECT');tri=sum(len(p.vertices)-2 for p in d.data.polygons)
   if ratio<1 and tri>60:apply(d,'DECIMATE',ratio=max(ratio,24/tri),use_collapse_triangulate=True)
   me=d.data;me.calc_loop_triangles();n=len(me.vertices);co=verts(d);no=np.array([v.normal for v in me.vertices]);uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
   loops=np.array([t.loops for t in me.loop_triangles]);vi=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',vi)
   gi={d.vertex_groups[b].index:i for i,b in enumerate(bones) if b in d.vertex_groups};J4=np.zeros((n,4),np.uint8);W4=np.zeros((n,4))
   for v in me.vertices:
    w=sorted(((g.weight,gi[g.group]) for g in v.groups if g.group in gi and g.weight>1e-4),reverse=True)[:4]or[(1,bones.index('head'))];s=sum(x[0] for x in w)
    for q,(a,b) in enumerate(w):J4[v.index,q]=b;W4[v.index,q]=a/s
   key=f'{k}_{l}_';out|={key+'v':co,key+'n':no,key+'uv':uv,key+'tri':loops,key+'vi':vi,key+'j':J4,key+'w':W4};bpy.data.objects.remove(d)
  meta.append(dict(name=o.name,kind=int(o['kind']),slot=int(o.get('slot',0)),tex=o['tex'],tris=[len(out[f'{k}_{l}_tri']) for l in range(3)]))
 out['joints']=np.array([J[b] for b in bones]);out['eye']=np.array(J['eye']);np.savez(os.path.join(OUT,name+'.npz'),**out);json.dump(dict(pieces=meta,bones=bones,parents=[-1 if not PARENT[b] or PARENT[b]=='Root' else bones.index(PARENT[b]) for b in bones]),open(os.path.join(OUT,name+'.json'),'w'));print('BUILT',name,[m['name']+':'+'/'.join(map(str,m['tris'])) for m in meta],flush=True)
PARENT={}
def build(name):
 c=CAST[name];reset();base=HumanService.create_human(mask_helpers=True,detailed_helpers=True,extra_vertex_groups=True,feet_on_ground=True,scale=.1,macro_detail_dict=c['m']);rig=HumanService.add_builtin_rig(base,'game_engine')
 A=os.path.join;sex='male' if c['m']['gender'] else 'female'
 parts=[(A(DATA,'eyes','low-poly','low-poly.mhclo'),'Eyes',EYE),(A(DATA,'eyebrows',c['brow'],c['brow']+'.mhclo'),'Eyebrows',HAIR),(A(DATA,'eyelashes','eyelashes0'+('2' if sex=='male' else '3'),'eyelashes0'+('2' if sex=='male' else '3')+'.mhclo'),'Eyelashes',HAIR),(A(DATA,'hair',c['hair'],c['hair']+'.mhclo'),'Hair',HAIR),(A(DATA,'clothes',c['shoes'],c['shoes']+'.mhclo'),'Clothes',SHOE)]
 got=[]
 for f,t,kind in parts:
  o=HumanService.add_mhclo_asset(f,base,asset_type=t,subdiv_levels=0,material_type='MAKESKIN');got.append((o,kind,os.path.relpath(f,DATA).replace('\\','/')))
 bpy.context.view_layer.update();bones=[]
 def walk(b):
  if b.name!='Root':bones.append(b.name)
  PARENT[b.name]=b.parent.name if b.parent else '';[walk(x) for x in b.children]
 [walk(b) for b in rig.data.bones if not b.parent]
 J={b.name:rig.matrix_world@b.head_local for b in rig.data.bones}
 for o in[base]+[g[0] for g in got]:
  if o.type=='MESH' and o.matrix_world!=rig.matrix_world:pass
 pieces=[]
 for o,kind,src in got:
  f=evaluated(o);f['kind']=kind;f['tex']=src;f.name=src.split('/')[1];f.data.transform(f.matrix_world);f.matrix_world.identity();pieces.append(f)
 eyes=verts(pieces[0]);J['eye']=Vector(eyes.mean(0))
 def suit(n):
  o=HumanService.add_mhclo_asset(A(DATA,'clothes',n,n+'.mhclo'),base,asset_type='Clothes',subdiv_levels=0,material_type='MAKESKIN');bpy.context.view_layer.update();f=evaluated(o);f.data.transform(f.matrix_world);f.matrix_world.identity();return f
 worn={}
 for n in c['wear']:
  o=garment(n,base,J,worn,suit);worn[n]=o
  if n in MAKER:o['tex']='clothes/'+SOURCE[n][0]+'/'+SOURCE[n][0]+'.mhclo'
 made=list(worn.values());body=evaluated(base);body['kind']=SKIN;body['tex']='skin';body.name='body'
 hands=weight_of(body,[b for b in bones if b.startswith(('lowerarm','hand','index','middle','ring','pinky','thumb'))]);top=J['spine_03'].z+.075
 keep_faces(body,lambda f:all(v.co.z>top or hands[v.index]>.5 for v in f.verts))
 loose=('pack','beanie','topi','cap','turban','beard','muffler','apron','pallu');order=[body]+made
 for i,o in enumerate(order):
  if o.name.split('.')[0] in loose:continue
  hide(o,[q for q in order[i+1:] if q.name.split('.')[0] not in loose])
 hat=next((worn[k] for k in('beanie','topi','cap','turban') if k in worn),None)
 if hat:tuck(pieces[3],hat,J)
 # Long hair lies on the coat, not inside it.
 back=rays([o for o in made if o.name.split('.')[0] in('jacket','puffer','uniform','knit','kurta','gilet','cardigan','shawl')])
 for v in pieces[3].data.vertices:
  if v.co.z<J['neck_01'].z+.02 and v.co.y>J['neck_01'].y-.02:
   h=back(Vector((v.co.x,v.co.y+1,v.co.z)),Vector((0,-1,0)))
   if h and v.co.y<h[0].y+.012:v.co.y=h[0].y+.012+max(-.004,(v.co.y-h[0].y)*.12)
 if 'pack' in worn:order.append(strap(worn['jacket'],J))
 # Jeans and jacket share one mesh: split the kinds by height at the export step.
 export(name,[body]+pieces[:5]+order[1:],bones,J)
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];[build(n) for n in names or CAST]
