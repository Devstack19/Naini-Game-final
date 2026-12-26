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
# suit, hair, shoes, brow, garments made here (inner to outer), skin sources
CAST={
 'hero':dict(m=face(1,.52,.47,.62,.62),suit='male_casualsuit05',hair='short01',shoes='shoes02',brow='eyebrow010',make=['muffler','pack']),
 'dev':dict(m=face(1,.66,.6,.5,.5),suit='male_casualsuit03',hair='short04',shoes='shoes01',brow='eyebrow006',make=['vest']),
 'meera':dict(m=face(0,.66,.6,.45,.42),suit=None,hair='braid01',shoes='shoes03',brow='eyebrow002',make=['salwar','kurta','shawl']),
 'kabir':dict(m=face(1,.57,.5,.66,.52),suit='male_worksuit01',hair='short02',shoes='shoes04',brow='eyebrow010',make=['beanie']),
 'leela':dict(m=face(0,.74,.64,.42,.4),suit=None,hair='bob01',shoes='shoes03',brow='eyebrow001',make=['salwar','kurta','cardigan']),
 'tara':dict(m=face(0,.5,.44,.5,.5),suit='male_casualsuit05',hair='ponytail01',shoes='shoes06',brow='eyebrow004',make=['muffler']),
 'elder':dict(m=face(1,.86,.52,.42,.42),suit='male_elegantsuit01',hair='short04',shoes='shoes04',brow='eyebrow009',make=['vest','topi']),
 'youth':dict(m=face(1,.46,.4,.55,.56),suit='male_casualsuit01',hair='short01',shoes='shoes05',brow='eyebrow006',make=['sweater','beanie']),
 'visitor':dict(m=face(1,.56,.6,.5,.56),suit='male_casualsuit05',hair='short03',shoes='shoes05',brow='eyebrow007',make=['beanie']),
 'aunt':dict(m=face(0,.72,.66,.4,.38),suit=None,hair='bob01',shoes='shoes03',brow='eyebrow003',make=['skirt','sweater','shawl']),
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
def garment(name,base,J):
 # base: the whole body mesh with its fitted helper shells (tights, skirt), which already follow this figure.
 o=evaluated(base,False);o.name=name;tights=group_mask(o,'helper-tights');skirt=group_mask(o,'helper-skirt');co=verts(o)
 hip=J['pelvis'].z;knee=J['calf_l'].z;ankle=J['foot_l'].z;waist=J['spine_02'].z;neck=J['neck_01'];head=J['head'];chest=J['spine_03'].z
 arm=weight_of(o,['upperarm_l','upperarm_r','lowerarm_l','lowerarm_r','hand_l','hand_r']);fore=weight_of(o,['lowerarm_l','lowerarm_r','hand_l','hand_r'])
 along=lambda p,s:(p-J['lowerarm_'+s]).dot((J['hand_'+s]-J['lowerarm_'+s]).normalized())/(J['hand_'+s]-J['lowerarm_'+s]).length
 low=lambda f:min(v.co.z for v in f.verts);inside=lambda f,m:all(m[v.index] for v in f.verts)
 kind=UPPER
 def sleeve(f,reach):return all(fore[v.index]<.5 or along(v.co,'l' if v.co.x>0 else 'r')<reach for v in f.verts)
 if name in('sweater','cardigan'):
  bottom=hip-.03 if name=='sweater' else hip-.16
  keep_faces(o,lambda f:inside(f,tights) and low(f)>bottom and sleeve(f,.95) and f.calc_center_median().z<neck.z+.035);offset(o,.016 if name=='sweater' else .024,.007,9);kind=OVER if name=='cardigan' else UPPER
 elif name=='vest':
  keep_faces(o,lambda f:inside(f,tights) and low(f)>hip-.08 and all(arm[v.index]<.42 for v in f.verts) and f.calc_center_median().z<neck.z+.05);offset(o,.03,.004,12);kind=OVER
 elif name in('kurta','skirt'):
  long=name=='skirt';cut=(ankle+.07) if long else knee-.09
  if long:keep_faces(o,lambda f:inside(f,skirt) and low(f)>cut)
  else:keep_faces(o,lambda f:(inside(f,skirt) and low(f)>cut) or (inside(f,tights) and low(f)>hip+.02 and sleeve(f,.9) and f.calc_center_median().z<neck.z+.02))
  offset(o,lambda p:.012+.02*max(0,min(1,(hip-p.z)*2.2)),.006,10,(1,1,.18));kind=LOWER if long else UPPER
 elif name=='salwar':
  keep_faces(o,lambda f:inside(f,tights) and max(v.co.z for v in f.verts)<hip+.1 and low(f)>ankle+.03 and all(arm[v.index]<.01 for v in f.verts));offset(o,lambda p:.012+.022*max(0,1-abs(p.z-(ankle+knee)/2-.06)*3.2),.008,11);kind=LOWER
 elif name=='shawl':
  keep_faces(o,lambda f:inside(f,tights) and low(f)>waist-.03+.05*math.sin(f.calc_center_median().x*9) and all(fore[v.index]<.35 for v in f.verts) and f.calc_center_median().z<neck.z+.045);smooth(o,3,.5);offset(o,lambda p:.036+.02*max(0,min(1,(chest-p.z)*3)),.02,6.5,(1.3,1,.32));kind=OVER
 elif name in('beanie','topi'):
  body=group_mask(o,'body');top=max(v[2] for v,b in zip(co,body) if b);eye=J['eye'];tilt=.38
  line=lambda p:p.z-(eye.z+.038)+(-(p.y-eye.y))*-tilt*.55
  keep_faces(o,lambda f:inside(f,body) and all(line(v.co)>0 for v in f.verts) and all(abs(v.co.x)<.2 for v in f.verts));smooth(o,14,.6);offset(o,.017);kind=HAIR+10
  if name=='topi':
   c=np.array([v.co for v in o.data.vertices]);mid=c.mean(0);r=np.hypot(c[:,0]-mid[0],c[:,1]-mid[1]).max()
   for v in o.data.vertices:
    d=Vector((v.co.x,v.co.y-mid[1],0));t=max(0,min(1,(v.co.z-mid[2]+.03)/.05));k=(d.length/r);v.co.z=min(v.co.z+.012+.03*t,top+.035);
    if d.length>1e-4:
     w=d.normalized();ell=1/math.sqrt((w.x/.088)**2+(w.y/.108)**2);n=w*(ell*min(1,k*1.35));v.co.x=n.x*.55+v.co.x*.45;v.co.y=mid[1]+n.y*.55+(v.co.y-mid[1])*.45
  else:
   for v in o.data.vertices:v.co.z+=.018*max(0,min(1,(v.co.z-eye.z-.05)/.08));
 elif name=='muffler':
  bpy.data.objects.remove(o);me=bpy.data.meshes.new(name);V=[];F=[];n=44;m=10;c=neck+Vector((0,-.004,.022))
  for i in range(n):
   a=i/n*math.tau;w=.02+.006*math.sin(a*3+.6);h=.036+.005*math.sin(a*2);R=.083+.012*math.cos(a+math.pi/2)**2;y=.012*math.sin(a+math.pi/2)
   for j in range(m):
    b=j/m*math.tau;r=R+w*math.cos(b)*(1+.13*math.sin(a*9+b*2));V.append((c.x+math.cos(a)*r,c.y+math.sin(a)*r*1.06,c.z+y+h*math.sin(b)+.006*math.sin(a*5)))
  F=[(i*m+j,((i+1)%n)*m+j,((i+1)%n)*m+(j+1)%m,i*m+(j+1)%m) for i in range(n) for j in range(m)]
  me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
  for g,w in(('spine_03',.55),('neck_01',.45)):o.vertex_groups.new(name=g).add(range(len(V)),w,'REPLACE')
  kind=OVER
 elif name=='pack':
  # A day pack: rounded body, front pocket, top handle and two shoulder straps laid over the jacket.
  bpy.data.objects.remove(o);import bmesh
  bm=bmesh.new();back=J['spine_03'].y+.155;cz=(chest+waist)/2-.005
  def slab(x,y,z,sx,sy,sz,bev):
   r=bmesh.ops.create_cube(bm,size=1);v=r['verts'];bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=v);e=list({e for q in v for e in q.link_edges});g=bmesh.ops.bevel(bm,geom=e,offset=bev,segments=3,affect='EDGES',profile=.6);vv={q for f in g['faces'] for q in f.verts}|{q for q in v if q.is_valid}
   for q in vv:q.co+=Vector((x,y,z))
  slab(0,back+.075,cz,.29,.14,.42,.05);slab(0,back+.155,cz-.07,.23,.05,.2,.022);slab(0,back+.075,cz+.225,.09,.022,.022,.009)
  me=bpy.data.meshes.new(name);bm.to_mesh(me);bm.free();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);kind=OVER
  for g,w in(('spine_03',.7),('spine_02',.3)):o.vertex_groups.new(name=g).add(range(len(me.vertices)),w,'REPLACE')
 if name in('sweater','cardigan','vest','kurta','shawl','skirt','beanie','topi','salwar'):
  apply(o,'SUBSURF',levels=1,render_levels=1);apply(o,'SOLIDIFY',thickness=.007,offset=-1,use_rim_only=True,use_rim=True)
 unwrap(o);o['kind']=kind;o['tex']=name;return o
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
 dg=bpy.context.evaluated_depsgraph_get();trees=[BVHTree.FromObject(o,dg) for o in outers];cov=[any((lambda h:h[0] is not None)(t.ray_cast(v.co-v.normal*.004,v.normal,reach)) for t in trees) for v in inner.data.vertices]
 near=list(cov)
 for e in inner.data.edges:
  a,b=e.vertices
  if not cov[a] or not cov[b]:near[a]=near[b]=False
 keep_faces(inner,lambda f:not all(near[v.index] for v in f.verts))
def export(name,pieces,bones,J):
 out={};meta=[]
 for k,o in enumerate(pieces):
  for l,ratio in enumerate((1 if name=='hero' or o.name in('low-poly','eyelashes02','eyelashes03') else .62,.24,.06)):
   d=o.copy();d.data=o.data.copy();bpy.context.collection.objects.link(d);bpy.ops.object.select_all(action='DESELECT');tri=sum(len(p.vertices)-2 for p in d.data.polygons)
   if ratio<1 and tri>60:apply(d,'DECIMATE',ratio=max(ratio,24/tri),use_collapse_triangulate=True)
   me=d.data;me.calc_loop_triangles();n=len(me.vertices);co=verts(d);no=np.array([v.normal for v in me.vertices]);uv=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
   loops=np.array([t.loops for t in me.loop_triangles]);vi=np.empty(len(me.loops),int);me.loops.foreach_get('vertex_index',vi)
   gi={d.vertex_groups[b].index:i for i,b in enumerate(bones) if b in d.vertex_groups};J4=np.zeros((n,4),np.uint8);W4=np.zeros((n,4))
   for v in me.vertices:
    w=sorted(((g.weight,gi[g.group]) for g in v.groups if g.group in gi and g.weight>1e-4),reverse=True)[:4]or[(1,bones.index('head'))];s=sum(x[0] for x in w)
    for q,(a,b) in enumerate(w):J4[v.index,q]=b;W4[v.index,q]=a/s
   key=f'{k}_{l}_';out|={key+'v':co,key+'n':no,key+'uv':uv,key+'tri':loops,key+'vi':vi,key+'j':J4,key+'w':W4};bpy.data.objects.remove(d)
  meta.append(dict(name=o.name,kind=int(o['kind']),tex=o['tex'],tris=[len(out[f'{k}_{l}_tri']) for l in range(3)]))
 out['joints']=np.array([J[b] for b in bones]);out['eye']=np.array(J['eye']);np.savez(os.path.join(OUT,name+'.npz'),**out);json.dump(dict(pieces=meta,bones=bones,parents=[-1 if not PARENT[b] or PARENT[b]=='Root' else bones.index(PARENT[b]) for b in bones]),open(os.path.join(OUT,name+'.json'),'w'));print('BUILT',name,[m['name']+':'+'/'.join(map(str,m['tris'])) for m in meta],flush=True)
PARENT={}
def build(name):
 c=CAST[name];reset();base=HumanService.create_human(mask_helpers=True,detailed_helpers=True,extra_vertex_groups=True,feet_on_ground=True,scale=.1,macro_detail_dict=c['m']);rig=HumanService.add_builtin_rig(base,'game_engine')
 A=os.path.join;sex='male' if c['m']['gender'] else 'female'
 parts=[(A(DATA,'eyes','low-poly','low-poly.mhclo'),'Eyes',EYE),(A(DATA,'eyebrows',c['brow'],c['brow']+'.mhclo'),'Eyebrows',HAIR),(A(DATA,'eyelashes','eyelashes0'+('2' if sex=='male' else '3'),'eyelashes0'+('2' if sex=='male' else '3')+'.mhclo'),'Eyelashes',HAIR),(A(DATA,'hair',c['hair'],c['hair']+'.mhclo'),'Hair',HAIR),(A(DATA,'clothes',c['shoes'],c['shoes']+'.mhclo'),'Clothes',SHOE)]
 if c['suit']:parts.append((A(DATA,'clothes',c['suit'],c['suit']+'.mhclo'),'Clothes',UPPER))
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
 eyes=verts(pieces[0]);J['eye']=Vector(eyes.mean(0));made=[garment(n,base,J) for n in c['make']]
 body=evaluated(base);body['kind']=SKIN;body['tex']='skin';body.name='body'
 hands=weight_of(body,[b for b in bones if b.startswith(('lowerarm','hand','index','middle','ring','pinky','thumb'))]);top=J['spine_03'].z+.075
 keep_faces(body,lambda f:all(v.co.z>top or hands[v.index]>.5 for v in f.verts))
 order=[body]+pieces[5:]+made
 for i,o in enumerate(order):
  if o.get('tex') in('pack','beanie','topi'):continue
  hide(o,[q for q in order[i+1:] if q.get('tex') not in('pack','muffler')])
 hat=[o for o in made if o.get('tex') in('beanie','topi')]
 if hat:
  hide(pieces[3],hat,.12);rim=min(v.co.z for v in hat[0].data.vertices);keep_faces(pieces[3],lambda f:max(v.co.z for v in f.verts)<rim+.075)
 if 'pack' in c['make']:order.append(strap(pieces[5],J))
 # Jeans and jacket share one mesh: split the kinds by height at the export step.
 export(name,[body]+pieces[:5]+order[1:],bones,J)
names=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [];[build(n) for n in names or CAST]
