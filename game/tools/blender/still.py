# Reference pictures of the furnished rooms, rendered by Blender Cycles with the game's own models and surfaces.
# These are not gameplay screenshots: they show what the real-time picture is measured against.
# node tools/bake.cjs <work dir> crest --full     then    python tools/blender/still.py <work dir> <out dir> [views...] [--spp 96] [--size 1920x1080] [--save]
import bpy,sys,os,json,time
import numpy as np
from math import pi,radians
from mathutils import Vector,Matrix
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.join(HERE,'..','..');ASSETS=os.path.join(GAME,'app/src/main/assets');args=sys.argv[1:]
def opt(k,d):
 if k in args:i=args.index(k);v=args[i+1];del args[i:i+2];return type(d)(v)
 return d
SPP=opt('--spp',96);RX,RY=map(int,opt('--size','1920x1080').split('x'));SAVE='--save' in args and not args.remove('--save');work,out=args[:2];want=args[2:]
KIT=json.load(open(os.path.join(GAME,'src/kit.json')));N=len(KIT['layers'])
# view: room, eye and target as (u,y,v) in room metres, lens in mm, hour of the picture
VIEWS=json.load(open(os.path.join(HERE,'stills.json')))
def kelvin(k):
 t=k/100;g=min(1,max(0,(99.47*np.log(t)-161.12)/255));b=1 if t>=66 else max(0,(138.52*np.log(t-10)-305.04)/255);return [c**2.2 for c in(1.0,g,b)]
def seen(k):c=[a/b for a,b in zip(kelvin(k),kelvin(3900))];n=.2126*c[0]+.7152*c[1]+.0722*c[2];return [v/n for v in c]
def crops():
 from PIL import Image
 for n in('color','normal'):
  im=Image.open(f'{ASSETS}/kit-{n}.jpg').convert('RGB');c=im.size[0]//KIT['cols']
  for i in range(N):x,y=i%KIT['cols']*c,i//KIT['cols']*c;im.crop((x,y,x+c,y+c)).save(f'{work}/k-{n}-{i}.png')
def surface(i):
 m=bpy.data.materials.new(KIT['layers'][i]['name']);m.use_nodes=True;t=m.node_tree;n=t.nodes;L=t.links.new;b=next(q for q in n if q.type=='BSDF_PRINCIPLED')
 def image(k,data):q=n.new('ShaderNodeTexImage');q.image=bpy.data.images.load(f'{work}/k-{k}-{i}.png');q.image.colorspace_settings.name='Non-Color' if data else 'sRGB';return q
 col,nor=image('color',False),image('normal',True);vc=n.new('ShaderNodeVertexColor');vc.layer_name='c'
 def math(op,a,c):q=n.new('ShaderNodeVectorMath');q.operation=op;L(a,q.inputs[0]);(q.inputs[1].__setattr__('default_value',c) if isinstance(c,tuple) else L(c,q.inputs[1]));return q.outputs[0]
 L(math('MINIMUM',math('MULTIPLY',math('MULTIPLY',col.outputs[0],vc.outputs[0]),(2,2,2)),(.88,.88,.88)),b.inputs['Base Color'])
 sep=n.new('ShaderNodeSeparateColor');L(nor.outputs[0],sep.inputs[0]);k=n.new('ShaderNodeAttribute');k.attribute_name='k';r=n.new('ShaderNodeMath');r.operation='MULTIPLY';L(sep.outputs[2],r.inputs[0]);L(k.outputs['Fac'],r.inputs[1]);L(r.outputs[0],b.inputs['Roughness'])
 join=n.new('ShaderNodeCombineColor');L(sep.outputs[0],join.inputs[0]);L(sep.outputs[1],join.inputs[1]);join.inputs[2].default_value=1;nm=n.new('ShaderNodeNormalMap');nm.inputs[0].default_value=1;L(join.outputs[0],nm.inputs[1]);L(nm.outputs[0],b.inputs['Normal'])
 b.inputs['Metallic'].default_value=KIT['layers'][i]['metal'];return m
def simple(name,kind):
 m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;n=t.nodes;n.clear();L=t.links.new;o=n.new('ShaderNodeOutputMaterial');vc=n.new('ShaderNodeVertexColor');vc.layer_name='c'
 if kind=='hot':e=n.new('ShaderNodeEmission');e.inputs[1].default_value=4.2;L(vc.outputs[0],e.inputs[0]);L(e.outputs[0],o.inputs[0])
 elif kind=='matt':d=n.new('ShaderNodeBsdfDiffuse');L(vc.outputs[0],d.inputs[0]);L(d.outputs[0],o.inputs[0])
 else: # a thin sheet: tinted, clear, mirror-like at a slant
  a=n.new('ShaderNodeBsdfTransparent');d=n.new('ShaderNodeBsdfTranslucent');g=n.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.03;f=n.new('ShaderNodeFresnel');f.inputs[0].default_value=1.45;x=n.new('ShaderNodeMixShader');y=n.new('ShaderNodeMixShader');L(vc.outputs[0],d.inputs[0]);L(vc.outputs[1],x.inputs[0]);L(a.outputs[0],x.inputs[1]);L(d.outputs[0],x.inputs[2]);L(f.outputs[0],y.inputs[0]);L(x.outputs[0],y.inputs[1]);L(g.outputs[0],y.inputs[2]);L(y.outputs[0],o.inputs[0])
 return m
def mesh(name,V,F,col,uv=None,nor=None,k=None):
 me=bpy.data.meshes.new(name);me.vertices.add(len(V));me.vertices.foreach_set('co',np.asarray(V,'f').ravel());F=np.asarray(F,'i');q=F.shape[1];me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,q,dtype='i'))
 if uv is not None:l=me.uv_layers.new(name='kit');l.data.foreach_set('uv',np.asarray(uv,'f')[F.ravel()].ravel())
 a=me.color_attributes.new('c','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.asarray(col,'f').ravel())
 if k is not None:a=me.attributes.new('k','FLOAT','POINT');a.data.foreach_set('value',np.asarray(k,'f'))
 me.update(calc_edges=True)
 if nor is not None:me.polygons.foreach_set('use_smooth',np.ones(len(F),bool));me.normals_split_custom_set_from_vertices(np.asarray(nor,'f'))
 o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def room(id):
 bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=SPP;s.cycles.use_denoising=True;s.cycles.max_bounces=9;s.cycles.diffuse_bounces=6;s.cycles.transparent_max_bounces=12;s.cycles.sample_clamp_indirect=5;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.caustics_reflective=s.cycles.caustics_refractive=False
 s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';r=s.render;r.resolution_x=RX;r.resolution_y=RY;r.resolution_percentage=100
 d=json.load(open(f'{work}/{id}.json'));rd=lambda k,t:np.fromfile(f'{work}/{id}.{k}',t);W=d['W']
 P=rd('pos','f4').reshape(-1,3)[:,[0,2,1]];Q=rd('nor','f4').reshape(-1,3)[:,[0,2,1]];C=rd('col','u2').reshape(-1,4)/65535;K=rd('skin','u1').reshape(-1,4);T=rd('uv','f4').reshape(-1,2);I=rd('idx','u4').reshape(-1,3);I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,2]!=I[:,0])];layer=np.minimum(K[:,0]//8,N-1);glow=(K[:,2]>30)&(K[:,2]<102)
 def part(name,tri,m,c):
  if len(tri):u,inv=np.unique(tri,return_inverse=True);o=mesh(name,P[u],inv.reshape(-1,3),c[u],T[u],Q[u],K[u,1]/127.5);o.data.materials.append(m)
 g=glow[I[:,0]];E=C.copy();E[:,:3]=np.clip(C[:,:3],0,1)**.6*(16**np.clip(K[:,1]/127.5-1,0,1))[:,None];part('lamps',I[g],simple('hot','hot'),E)
 for i in range(N):part(KIT['layers'][i]['name'],I[~g&(layer[I[:,0]]==i)],surface(i),C)
 if os.path.exists(f'{work}/{id}.gpos') and d.get('glass',True):G=rd('gpos','f4').reshape(-1,3)[:,[0,2,1]];o=mesh('glass',G,rd('gidx','u4').reshape(-1,3),rd('gcol','u2').reshape(-1,4)/65535);o.data.materials.append(simple('glass','glass'))
 V=[];F=[];H=[]
 for x,y,z,w,h,k,a,t,c in d['boxes']:
  if c is None or(abs(x)>W/2+1.5 or z<-1.5):continue
  M=Matrix.Translation((x,z,y))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(t,4,'X');n=len(V)
  for q in range(8):V.append(M@Vector((((q&1)-.5)*w,((q>>1&1)-.5)*k,((q>>2)-.5)*h)));H.append([((c>>e&255)/255)**2.2*.8 for e in(16,8,0)]+[1])
  F+=[[n+i for i in f] for f in((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5))]
 if V:mesh('shell',[tuple(v) for v in V],F,H).data.materials.append(simple('matt','matt'))
 w=bpy.data.worlds.new('sky');s.world=w;w.use_nodes=True;nt=w.node_tree;bg=next(n for n in nt.nodes if n.type=='BACKGROUND');co=nt.nodes.new('ShaderNodeTexCoord');se=nt.nodes.new('ShaderNodeSeparateXYZ');rp=nt.nodes.new('ShaderNodeValToRGB');ad=nt.nodes.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=ad.inputs[2].default_value=.5
 nt.links.new(co.outputs['Generated'],se.inputs[0]);nt.links.new(se.outputs[2],ad.inputs[0]);nt.links.new(ad.outputs[0],rp.inputs[0]);nt.links.new(rp.outputs[0],bg.inputs[0]);e=rp.color_ramp;e.elements[0].position=0;e.elements[0].color=(.10,.14,.14,1);e.elements[1].position=1;e.elements[1].color=(.30,.48,.86,1)
 for p,c in((.495,(.16,.24,.24,1)),(.505,(.11,.16,.13,1)),(.56,(.20,.27,.24,1)),(.585,(.80,.86,.92,1)),(.70,(.52,.70,.95,1))):e.elements.new(p).color=c # the lake, the slope across it, haze and sky
 bulbs=[]
 for x,y,z,k in d['lamps']:l=bpy.data.lights.new('lamp','POINT');l.color=seen(3000);l.shadow_soft_size=.07;l.energy=46*(k/.34)**.5;o=bpy.data.objects.new('lamp',l);o.location=(x,z,y);bulbs.append(o)
 for b in d['beams']:
  kind='AREA' if b.get('sx') else 'SPOT';l=bpy.data.lights.new('beam',kind);l.color=seen(b.get('k',3000));l.energy=b['power']
  if kind=='SPOT':l.spot_size=radians(b.get('angle',50));l.spot_blend=.75;l.shadow_soft_size=.03
  else:l.shape='RECTANGLE';l.size=b['sx'];l.size_y=b['sy']
  u,y,v=b['at'];tx,ty,tz=b['to'];o=bpy.data.objects.new('beam',l);o.location=(u,v,y);o.rotation_euler=(Vector((tx,tz,ty))-o.location).to_track_quat('-Z','Y').to_euler();bulbs.append(o)
 for o in bulbs:s.collection.objects.link(o);o.visible_camera=False
 sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN'));sun.data.angle=radians(1.2);sun.data.color=(1,.87,.70);sun.rotation_euler=Vector((-.35,.8,-.42)).to_track_quat('-Z','Y').to_euler();s.collection.objects.link(sun)
 cam=bpy.data.objects.new('eye',bpy.data.cameras.new('eye'));s.collection.objects.link(cam);s.camera=cam;cam.data.clip_start=.02;return s,bg,sun,cam
crops();last=None
for name,v in VIEWS.items():
 if want and name not in want or not os.path.exists(f"{work}/{v['room']}.pos"):continue
 t0=time.time()
 if last!=v['room']:s,bg,sun,cam=room(v['room']);last=v['room']
 night=v.get('night',False);bg.inputs[1].default_value=.02 if night else 3.2;sun.data.energy=0 if night else 5
 u,y,q=v['eye'];a,b,c=v['to'];cam.location=(u,q,y);cam.rotation_euler=(Vector((a,c,b))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.lens=v.get('lens',24);s.view_settings.exposure=v.get('exposure',-1.2)
 s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=90;s.render.filepath=os.path.abspath(f'{out}/cycles-{name}.jpg');bpy.ops.render.render(write_still=True);print('STILL',name,f'{time.time()-t0:.0f}s',flush=True)
 if SAVE:bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f"{work}/still-{v['room']}.blend"),compress=True)
