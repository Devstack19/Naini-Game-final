# Works out the light in the furnished rooms with Cycles, from the layouts that tools/bake.cjs wrote down.
# python tools/blender/bake.py <work dir> [ids...] [--spp 32] [--size n] [--save]     --save keeps the lit room as <id>.blend
# Writes light-<id>-a.jpg (daylight), light-<id>-b.jpg (lamps), light-<id>.bin (both light grids) and src/lights.json.
import bpy,sys,os,json,time,fcntl
import numpy as np
from math import pi
from mathutils import Vector,Matrix
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.dirname(os.path.dirname(HERE));ASSETS=os.path.join(GAME,'app/src/main/assets')
args=sys.argv[1:]
def opt(k,d):
 if k in args:i=args.index(k);v=args[i+1];del args[i:i+2];return type(d)(v)
 return d
def flag(k):
 if k in args:args.remove(k);return True
SPP=opt('--spp',32);SIZE_=opt('--size',0);THREADS=opt('--threads',0);SAVE=flag('--save');work=args.pop(0)
LAYERS=[l['metal'] for l in json.load(open(os.path.join(GAME,'src/kit.json')))['layers']]
# Colour of the lamps by the use of the room, linear.
def kelvin(k):
 t=k/100;r=1.0;g=min(1,max(0,(99.47*np.log(t)-161.12)/255));b=1 if t>=66 else max(0,(138.52*np.log(t-10)-305.04)/255);return [c**2.2 for c in(r,g,b)]
WARM={'hospital':4600,'school':4000,'chemist':4500,'sweets':3500,'kirana':3700,'fruit':3700,'books':3300,'gifts':3100,'wool':3200,'garage':4200,'cinema':3000}
# The eye, like a camera, gets used to the light of a room: colours are given as seen by one set to 3300 K.
def seen(k):c=[a/b for a,b in zip(kelvin(k),kelvin(3300))];n=.2126*c[0]+.7152*c[1]+.0722*c[2];return [v/n for v in c]
def mesh(name,V,F,cols=None,uv=None,emit=None):
 me=bpy.data.meshes.new(name);me.vertices.add(len(V));me.vertices.foreach_set('co',np.asarray(V,'f').ravel());F=np.asarray(F,'i');k=F.shape[1]
 me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype='i'));me.update(calc_edges=True)
 if cols is not None:a=me.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(cols,'f').ravel())
 if uv is not None:l=me.uv_layers.new(name='lm');l.data.foreach_set('uv',np.asarray(uv,'f')[F.ravel()].ravel())
 o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def material(name,glow):
 m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputMaterial');c=t.nodes.new('ShaderNodeVertexColor');c.layer_name='c'
 if glow:e=t.nodes.new('ShaderNodeEmission');e.name='glow';t.links.new(c.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],out.inputs[0])
 else:d=t.nodes.new('ShaderNodeBsdfDiffuse');t.links.new(c.outputs[0],d.inputs[0]);t.links.new(d.outputs[0],out.inputs[0])
 im=t.nodes.new('ShaderNodeTexImage');im.name='to';t.nodes.active=im;return m
def bake(o,mat,img,spp,margin):
 s=bpy.context.scene;s.cycles.samples=spp;s.render.bake.margin=margin;mat.node_tree.nodes['to'].image=img;mat.node_tree.nodes.active=mat.node_tree.nodes['to']
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},use_clear=True);a=np.empty(img.size[0]*img.size[1]*4,'f');img.pixels.foreach_get(a);return a.reshape(img.size[1],img.size[0],4)[...,:3].copy()
def clean(a,work,rects):
 # Blender's denoiser takes the grain out of the picture of light. A colour for every patch keeps neighbours apart.
 n=a.shape[0];keep=bpy.context.scene;s=bpy.data.scenes.new('clean');img=bpy.data.images.new('grain',n,n,float_buffer=True,is_data=True);q=np.ones((n,n,4),'f');q[...,:3]=a;img.pixels.foreach_set(q.ravel());img.update()
 g=np.zeros((n,n,4),'f');g[...,3]=1;rng=np.random.default_rng(4);z=n/rects[1]
 for x,y,w,h in rects[0]:g[int(y*z):int(np.ceil((y+h)*z)),int(x*z):int(np.ceil((x+w)*z)),:3]=rng.uniform(.15,1,3)
 ids=bpy.data.images.new('ids',n,n,float_buffer=True,is_data=True);ids.pixels.foreach_set(g.ravel());ids.update()
 t=bpy.data.node_groups.new('clean','CompositorNodeTree');s.compositing_node_group=t;s.render.compositor_device='CPU';t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor');i=t.nodes.new('CompositorNodeImage');i.image=img;d=t.nodes.new('CompositorNodeDenoise');o=t.nodes.new('NodeGroupOutput');t.links.new(i.outputs[0],d.inputs[0]);j=t.nodes.new('CompositorNodeImage');j.image=ids;t.links.new(j.outputs[0],d.inputs['Albedo']);t.links.new(d.outputs[0],o.inputs[0])
 cam=bpy.data.objects.new('eye',bpy.data.cameras.new('eye'));s.collection.objects.link(cam);s.camera=cam;r=s.render;r.engine='CYCLES';s.cycles.samples=1;r.resolution_x=r.resolution_y=n;r.resolution_percentage=100;r.image_settings.file_format='OPEN_EXR';r.image_settings.color_depth='32';r.filepath=f'{work}/clean-{os.getpid()}.exr';bpy.ops.render.render(write_still=True,scene=s.name)
 e=bpy.data.images.load(r.filepath);e.colorspace_settings.name='Non-Color';q=np.empty(n*n*4,'f');e.pixels.foreach_get(q);bpy.data.images.remove(e);bpy.data.images.remove(img);bpy.data.images.remove(ids);bpy.data.scenes.remove(s);os.remove(r.filepath);return np.maximum(q.reshape(n,n,4)[...,:3],0)
def room(id):
 t0=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.max_bounces=7;s.cycles.diffuse_bounces=6;s.cycles.use_adaptive_sampling=False;s.cycles.sample_clamp_indirect=4;s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
 if THREADS:s.render.threads_mode='FIXED';s.render.threads=THREADS
 d=json.load(open(f'{work}/{id}.json'));rd=lambda k,t:np.fromfile(f'{work}/{id}.{k}',t)
 P=rd('pos','f4').reshape(-1,3)[:,[0,2,1]];C=rd('col','u2').reshape(-1,4)[:,:3]/65535;S=rd('skin','u1').reshape(-1,4);L=rd('lm','u2').reshape(-1,2)/65535;I=rd('idx','u4').reshape(-1,3)
 SIZE=SIZE_ or d['size'];W,H,D=d['W'],d['H'],d['D'];temp=seen(d.get('kelvin') or WARM.get(d['layout']) or WARM.get(d['kind']) or 3000);glow=(S[:,2]>30)&(S[:,2]<102);metal=np.array(LAYERS)[np.minimum(S[:,0]//8,len(LAYERS)-1)]
 E=np.clip(C,0,1)**.6;C=np.where(glow[:,None],E*(16**np.clip(S[:,1]/127.5-1,0,1))[:,None],np.clip(C,0,.86)); # a strip of light marked /2 is sixteen times as strong as a shade
 C4=np.c_[np.where(metal[:,None]>.5,C*.55+.1,C),np.ones(len(C))];matt=material('matt',False);hot=material('hot',True);wall=material('walls',False)
 def part(name,tri,m,uv=False):
  if not len(tri):return None
  u,inv=np.unique(tri,return_inverse=True);o=mesh(name,P[u],inv.reshape(-1,3),C4[u],L[u] if uv else None);o.data.materials.append(m);return o
 lit=L[I[:,0]].any(1);g=glow[I[:,0]];slabs=part('slabs',I[lit&~g],wall,True);part('things',I[~lit&~g],matt);part('lamps',I[g],hot)
 # The shell, and whatever is still built from plain blocks.
 V=[];F=[];K=[]
 for x,y,z,w,h,k,a,t,c in d['boxes']:
  if c is None or (abs(x)>W/2+1.5 or z<-1.5):continue
  M=Matrix.Translation((x,z,y))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(t,4,'X');n=len(V);col=[((c>>e&255)/255)**2.2 for e in(16,8,0)]+[1]
  for q in range(8):V.append(M@Vector(((q&1)-.5,(q>>1&1)-.5,(q>>2)-.5))*1 if False else M@Vector((((q&1)-.5)*w,((q>>1&1)-.5)*k,((q>>2)-.5)*h)));K.append(col)
  F+=[[n+i for i in f] for f in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5))]
 if V:mesh('shell',[tuple(v) for v in V],F,np.clip(K,0,.8)).data.materials.append(matt)
 # Outside: an even sky, a paler street, darker slopes across the road.
 w=bpy.data.worlds.new('sky');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=next(n for n in nt.nodes if n.type=='BACKGROUND');geo=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');ramp=nt.nodes.new('ShaderNodeValToRGB');add=nt.nodes.new('ShaderNodeMath');add.operation='MULTIPLY_ADD';add.inputs[1].default_value=.5;add.inputs[2].default_value=.5
 nt.links.new(geo.outputs['Generated'],sep.inputs[0]);nt.links.new(sep.outputs[2],add.inputs[0]);nt.links.new(add.outputs[0],ramp.inputs[0]);nt.links.new(ramp.outputs[0],bg.inputs[0]);e=ramp.color_ramp;e.elements[0].position=0;e.elements[0].color=(.34,.32,.29,1);e.elements[1].position=1;e.elements[1].color=(.92,.97,1.05,1)
 for p,c in((.49,.34),(.51,.40),(.60,.55),(.66,1)):q=e.elements.new(p);q.color=(c,c,c,1)
 bulbs=[]
 for x,y,z,k in d['lamps']:
  l=bpy.data.lights.new('lamp','POINT');l.color=temp;l.shadow_soft_size=.07;l.energy=46*(k/.34)**.5;l.use_nodes=False;o=bpy.data.objects.new('lamp',l);o.location=(x,z,y);s.collection.objects.link(o);bulbs.append(o)
 for b in d['beams']: # {at:[u,y,v],to:[u,y,v],power,angle,size,sx,sy,color}
  kind='AREA' if b.get('sx') else 'SPOT';l=bpy.data.lights.new('beam',kind);l.color=seen(b.get('k',3000));l.energy=b['power'];u,y,v=b['at'];tx,ty,tz=b['to']
  if kind=='SPOT':l.spot_size=b.get('angle',50)*pi/180;l.spot_blend=.75;l.shadow_soft_size=.03
  else:l.shape='RECTANGLE';l.size=b['sx'];l.size_y=b['sy']
  o=bpy.data.objects.new('beam',l);o.location=(u,v,y);o.rotation_euler=(Vector((tx,tz,ty))-o.location).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(o);bulbs.append(o)
 # Six little cards at every point of the grid, unseen by everything else, catch the light from each side.
 n=[max(3,round(W/.42)),max(4,round(H/.36)),max(3,round(D/.42))];N=n[0]*n[1]*n[2]*6;side=int(np.ceil(np.sqrt(N)));V=[];F=[];uv=[];axes=[((0,1,0),(0,0,1),(1,0,0)),((0,0,1),(1,0,0),(0,1,0))]
 dirs=[Vector(v) for v in((1,0,0),(-1,0,0),(0,0,1),(0,0,-1),(0,1,0),(0,-1,0))];i=0
 for f,dn in enumerate(dirs):
  a=dn.orthogonal().normalized()*.012;b=dn.cross(a).normalized()*.012
  for z in range(n[2]):
   for y in range(n[1]):
    for x in range(n[0]):
     c=Vector((((x+.5)/n[0]-.5)*W,(z+.5)/n[2]*D,(y+.5)/n[1]*H));m=len(V);V+=[c-a-b,c+a-b,c+a+b,c-a+b];F.append((m,m+1,m+2,m+3));X,Y=i%side,i//side;uv+=[(X/side,Y/side),((X+1)/side,Y/side),((X+1)/side,(Y+1)/side),(X/side,(Y+1)/side)];i+=1
 cards=mesh('cards',[tuple(v) for v in V],F,np.ones((len(V),4)),uv);cm=material('card',False);cards.data.materials.append(cm)
 for k in('camera','diffuse','glossy','transmission','volume_scatter','shadow'):setattr(cards,'visible_'+k,False)
 cards.visible_camera=False;info={'n':n,'hash':d['hash']};grid=[]
 img=bpy.data.images.new('lm',SIZE,SIZE,float_buffer=True,is_data=True);small=bpy.data.images.new('grid',side,side,float_buffer=True,is_data=True)
 for pas,tag in(('day','a'),('lamp','b')):
  day=pas=='day';bg.inputs[1].default_value=1 if day else 0;hot.node_tree.nodes['glow'].inputs[1].default_value=0 if day else 4.2
  for o in bulbs:o.hide_render=day
  a=bake(slabs,wall,img,SPP,8) if slabs else np.zeros((SIZE,SIZE,3),'f');a=clean(a*np.minimum(1,5/np.maximum(a.max(2,keepdims=True),1e-6)),work,(d['rects'],d['size']));used=a.max(2)[a.max(2)>1e-4];top=float(max(.02,np.percentile(used,99.6))) if len(used) else 1.
  from PIL import Image
  Image.fromarray((np.sqrt(np.clip(a[::-1]/top,0,1))*255+.5).astype('u1')).save(f'{ASSETS}/light-{id}-{tag}.jpg',quality=88,subsampling=0);info[pas+'Map']=round(top,5)
  v=bake(cards,cm,small,SPP*6,0).reshape(-1,3)[:N].reshape(6,n[2],n[1],n[0],3);grid.append(np.minimum(v,4))
 # Points buried inside furniture hold no light of their own and take it from their neighbours.
 both=[g.sum((0,4)) for g in grid];bad=(both[1]<.12*np.median(both[1]))&(both[0]<.12*np.median(both[0])+1e-5)
 blob=b''
 for g,pas in zip(grid,('day','lamp')):
  ok=~bad
  for _ in range(8):
   if ok.all():break
   s_=np.zeros_like(g);c=np.zeros(ok.shape)
   for ax in range(3):
    for sh in(-1,1):
     o2=np.roll(ok,sh,ax);idx=[slice(None)]*3;idx[ax]=0 if sh==1 else -1;o2[tuple(idx)]=False;s_+=np.roll(g,sh,ax+1)*o2[None,...,None];c+=o2
   new=~ok&(c>0);g[:,new]=s_[:,new]/c[new][None,:,None];ok|=new
  top=float(np.percentile(g,99.8));info[pas]=round(top,5);blob+=(np.sqrt(np.clip(g/top,0,1))*255+.5).astype('u1').tobytes()
 open(f'{ASSETS}/light-{id}.bin','wb').write(blob)
 with open(os.path.join(GAME,'src/lights.json'),'r+') as f:
  fcntl.flock(f,fcntl.LOCK_EX);j=json.load(f);j[id]=info;f.seek(0);f.truncate();f.write('{\n'+',\n'.join(json.dumps(k)+':'+json.dumps(j[k],separators=(',',':')) for k in sorted(j))+'\n}\n')
 if SAVE:
  for o in bulbs:o.hide_render=False
  bg.inputs[1].default_value=1;bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{work}/{id}.blend'),compress=True)
 print('LIT',id,f'{time.time()-t0:.0f}s',n,info,'buried',int(bad.sum()),flush=True)
for id in args or sorted(f[:-5] for f in os.listdir(work) if f.endswith('.json')):room(id)
