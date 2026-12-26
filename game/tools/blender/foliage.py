"""Turn the scanned trees and plants in raw/models into game assets.

  blender -b --factory-startup -P tools/blender/foliage.py -- trees|plants

trees   For each species: eight-view impostors (colour, normal), leaf-cluster cards and a light trunk mesh.
plants  Decimated ferns, shrubs, grass, rocks and street props in raw/out/*.glb
"""
import bpy,json,math,pathlib,sys
import numpy as np
from mathutils import Vector
base=pathlib.Path(__file__).resolve().parents[2];raw=base/'raw/models';out=base/'raw/out';out.mkdir(exist_ok=True)
what=sys.argv[sys.argv.index('--')+1:]
def fresh(n):bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(raw/n/(n+'.gltf')))
def comps(n,e):
 p=np.arange(n)
 while True:
  a=p[e[:,0]];b=p[e[:,1]];m=np.minimum(a,b);q=p.copy();np.minimum.at(q,a,m);np.minimum.at(q,b,m);q=q[q];q=q[q]
  if (q==p).all():return p
  p=q
def arr(c,k,n,w=1,t=np.float32):a=np.empty(len(c)*w,t);c.foreach_get(k,a);return a.reshape(-1,w) if w>1 else a
def setup():
 s=bpy.context.scene;s.render.engine='CYCLES';p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.refresh_devices()
 for d in p.devices:d.use='NVIDIA' in d.name
 s.cycles.device='GPU';s.cycles.samples=24;s.cycles.use_denoising=False;s.cycles.max_bounces=0;s.cycles.transparent_max_bounces=48;s.render.film_transparent=True;s.render.use_persistent_data=True
 s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.world=bpy.data.worlds.new('w')
 c=bpy.data.cameras.new('c');c.type='ORTHO';o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;c.clip_end=500;return s,o
def wire(mode):
 """Swap every material for a flat readout of its colour, camera-space normal or occlusion."""
 for m in bpy.data.materials:
  if not m.use_nodes:continue
  t=m.node_tree;b=next((n for n in t.nodes if n.type=='BSDF_PRINCIPLED'),None)
  if not b:continue
  o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL')
  for n in [n for n in t.nodes if n.name.startswith('X-')]:t.nodes.remove(n)
  new=lambda k,i:(lambda n:(setattr(n,'name','X-'+i),n)[1])(t.nodes.new(k))
  e=new('ShaderNodeEmission','e');mix=new('ShaderNodeMixShader','m');clear=new('ShaderNodeBsdfTransparent','t');al=b.inputs['Alpha']
  if al.is_linked:t.links.new(al.links[0].from_socket,mix.inputs[0])
  else:mix.inputs[0].default_value=al.default_value
  t.links.new(clear.outputs[0],mix.inputs[1]);t.links.new(e.outputs[0],mix.inputs[2]);t.links.new(mix.outputs[0],o.inputs['Surface'])
  if mode=='color':
   c=b.inputs['Base Color'];a=new('ShaderNodeAmbientOcclusion','a');a.inputs['Distance'].default_value=AO;a.samples=8
   if c.is_linked:t.links.new(c.links[0].from_socket,a.inputs['Color'])
   else:a.inputs['Color'].default_value=c.default_value
   k=new('ShaderNodeMix','k');k.data_type='RGBA';k.inputs[0].default_value=.72;t.links.new(a.inputs['Color'].links[0].from_socket if c.is_linked else a.outputs[0],k.inputs[6]);t.links.new(a.outputs[0],k.inputs[7]);t.links.new(k.outputs[2],e.inputs[0])
  else:
   g=new('ShaderNodeNewGeometry','g');join=new('ShaderNodeCombineXYZ','j');B=bpy.context.scene.camera.matrix_world.to_3x3()
   for i in range(3):
    d=new('ShaderNodeVectorMath','d%d'%i);d.operation='DOT_PRODUCT';d.inputs[1].default_value=B.col[i];t.links.new(g.outputs['Normal'],d.inputs[0]);r=new('ShaderNodeMath','r%d'%i);r.operation='MULTIPLY_ADD';r.inputs[1].default_value=.5;r.inputs[2].default_value=.5;t.links.new(d.outputs['Value'],r.inputs[0]);t.links.new(r.outputs[0],join.inputs[i])
   t.links.new(join.outputs[0],e.inputs[0])
def shot(s,path,mode,w,h):
 s.view_settings.view_transform='Standard' if mode=='color' else 'Raw';s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=str(path);bpy.ops.render.render(write_still=True)
AO=1
TREES=[('deodar','fir_tree_01','fir_tree_01_a_LOD0',('twig',),1.0),('fir','fir_tree_01','fir_tree_01_b_LOD0',('twig',),1.0),('slim','fir_tree_01','fir_tree_01_c_LOD0',('twig',),1.0),('young','fir_sapling_medium','fir_sapling_medium_a_LOD0',('twigs',),1.0),('oak','tree_small_02','tree_small_02_LOD0',('leaves',),2.7,[(2.2,.86),(4.3,.74)]),('broad','island_tree_02','island_tree_02_LOD0',('leaves',),3.0,[(1.9,.9)])]
def trees():
 global AO
 info=[]
 for name,src,obj,leafy,grow,*more in TREES:
  if len(what)>1 and name not in what[1:]:continue
  fresh(src)
  for o in list(bpy.context.scene.objects):
   if o.name!=obj:bpy.data.objects.remove(o)
  o=bpy.data.objects[obj];o.location=(0,0,0)
  if more:
   for turn,k in more[0]:
    c=o.copy();c.data=o.data.copy();c.rotation_mode='XYZ';c.rotation_euler=(0,0,turn);c.scale=(k,k,k);bpy.context.scene.collection.objects.link(c);c.select_set(True)
   o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.join()
  me=o.data;s,cam=setup()
  v=arr(me.vertices,'co',0,3);lo,hi=v.min(0),v.max(0);H=hi[2];R=np.abs(v[:,:2]).max();size=max(H*1.02,R*2.04);AO=H*.10
  # impostors
  for mode in ('color','normal'):
   if mode=='color':wire(mode)
   for k in range(8):
    a=k*math.pi/4;cam.data.ortho_scale=size;cam.location=(math.cos(a)*200,math.sin(a)*200,size/2-.01*H);cam.rotation_euler=(math.pi/2,0,a+math.pi/2);bpy.context.view_layer.update()
    if mode=='normal':wire(mode)
    shot(s,out/f'{name}-{mode}-{k}.png',mode,512,512)
  # leaf clusters: the densest pieces of foliage become reusable cards
  n=len(me.polygons);mi=arr(me.polygons,'material_index',0,1,np.int32);leaf=np.array([any(l in m.name for l in leafy) for m in me.materials])[mi];cen=arr(me.polygons,'center',0,3);area=arr(me.polygons,'area',0)
  step=H*(.075 if grow<2 else .13);cell=np.floor(cen/step).astype(np.int64);key=cell[:,0]*1000003+cell[:,1]*1009+cell[:,2];lk=key[leaf];lc=cen[leaf];la=area[leaf];u,inv=np.unique(lk,return_inverse=True);tot=np.bincount(inv,la);mid=np.stack([np.bincount(inv,la*lc[:,i])/np.maximum(tot,1e-9) for i in range(3)],-1)
  keep=tot>np.percentile(tot,30);order=np.argsort(-tot);mid_k=mid[keep];tot_k=tot[keep]
  print(name,'height',round(float(H),2),'clusters',len(mid_k),flush=True)
  picks=[];axis=lambda p:np.array([p[0],p[1],0])/max(1e-6,math.hypot(p[0],p[1]))
  for i in order:
   if all(np.linalg.norm(mid[i]-mid[j])>step*2.5 for j in picks) and math.hypot(*mid[i][:2])>R*.25:picks.append(i)
   if len(picks)==6:break
  hide=bpy.data.materials.new('hide');hide.use_nodes=True;t=hide.node_tree;t.nodes.clear();a=t.nodes.new('ShaderNodeBsdfTransparent');b=t.nodes.new('ShaderNodeOutputMaterial');t.links.new(a.outputs[0],b.inputs[0]);me.materials.append(hide);H0=len(me.materials)-1
  for j,i in enumerate(picks):
   near=(np.linalg.norm(cen-mid[i],axis=1)<step*.95)&leaf;idx=np.where(near,mi,H0).astype(np.int32);me.polygons.foreach_set('material_index',idx);me.update()
   d=axis(mid[i]);view=Vector((d[0]*.55-d[1]*.7,d[1]*.55+d[0]*.7,.46)).normalized();cam.data.ortho_scale=step*2.1;cam.location=Vector(mid[i])+view*120;cam.rotation_euler=view.to_track_quat('Z','Y').to_euler();bpy.context.view_layer.update()
   for mode in ('color','normal'):wire(mode);shot(s,out/f'{name}-card{j}-{mode}.png',mode,256,256)
  me.polygons.foreach_set('material_index',mi);me.update()
  # trunk and limbs, thinned
  bpy.context.view_layer.objects.active=o;o.select_set(True);import bmesh
  bm=bmesh.new();bm.from_mesh(me);bm.faces.ensure_lookup_table();bmesh.ops.delete(bm,geom=[f for f,l in zip(bm.faces,leaf) if l],context='FACES');bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00005);t2=bpy.data.meshes.new('trunk');bm.to_mesh(t2);bm.free();o2=bpy.data.objects.new('trunk',t2);bpy.context.scene.collection.objects.link(o2);e=np.empty(len(t2.edges)*2,np.int32);t2.edges.foreach_get('vertices',e)
  c=comps(len(t2.vertices),e.reshape(-1,2));vv=arr(t2.vertices,'co',0,3);u,inv,cnt=np.unique(c,return_inverse=True,return_counts=True);span=np.zeros(len(u))
  for k in range(3):
   mn=np.full(len(u),1e9);mx=np.full(len(u),-1e9);np.minimum.at(mn,inv,vv[:,k]);np.maximum.at(mx,inv,vv[:,k]);span=np.maximum(span,mx-mn)
  good=span[inv]>H*(.09 if grow<2 else .26);bm=bmesh.new();bm.from_mesh(t2);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v,g in zip(bm.verts,good) if not g],context='VERTS');bm.to_mesh(t2);bm.free()
  bpy.context.view_layer.objects.active=o2;faces=len(t2.polygons);m=o2.modifiers.new('d','DECIMATE');m.ratio=min(1,2200/max(1,faces))
  for turn in range(6):
   bpy.context.view_layer.update();ev=o2.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();ev.calc_loop_triangles()
   if len(ev.loop_triangles)<3200:break
   m.ratio*=.6
  print('kept islands',int((span>0).sum()),flush=True);tv=arr(ev.vertices,'co',0,3);tn=arr(ev.vertices,'normal',0,3);tri=arr(ev.loop_triangles,'vertices',0,3,np.int32)
  info.append({'name':name,'height':round(float(H*grow),3),'radius':round(float(R*grow),3),'size':round(float(size*grow),3),'step':round(float(step*grow),3),'clusters':[[round(float(x*grow),2) for x in p]+[round(float(a/tot_k.max())**.5,2)] for p,a in zip(mid_k,tot_k)],'trunk':{'p':[round(float(x*grow),3) for x in tv.ravel()],'n':[round(float(x),2) for x in tn.ravel()],'i':tri.ravel().tolist()}})
  print(name,'trunk',len(tri),'triangles from',faces,flush=True);(out/f'tree-{name}.json').write_text(json.dumps(info[-1]))
PLANTS={'fern':('fern_02',['fern_02_b','fern_02_c'],700),'shrub':('shrub_02',['shrub_02_a','shrub_02_c'],900),'tuft':('grass_medium_02',['grass_medium_02_d','grass_medium_02_e'],420),'tall':('grass_medium_01',['grass_medium_01_tall_a_LOD0','grass_medium_01_mid_a_LOD0'],260),
 'mossrock':('rock_moss_set_01',['rock_moss_set_01_rock01','rock_moss_set_01_rock04','rock_moss_set_01_rock06'],900),'stone':('rock_moss_set_02',['rock_moss_set_02_rock11','rock_moss_set_02_rock13'],420),'crag':('rock_face_01',['rock_face_01'],2600),'aircon':('exterior_aircon_unit',['exterior_aircon_unit'],700),'covered':('covered_car',None,99999)}
def plants():
 for name,(src,objs,limit) in PLANTS.items():
  if len(what)>1 and name not in what[1:]:continue
  fresh(src);keep=[]
  for o in list(bpy.context.scene.objects):
   if o.type!='MESH' or objs and o.name not in objs:bpy.data.objects.remove(o);continue
   if objs:o.location=(0,0,0)
   keep.append(o)
  for o in keep:
   n=len(o.data.polygons)
   if n>limit:m=o.modifiers.new('d','DECIMATE');m.ratio=limit/n
  for i in bpy.data.images:
   if i.size[0]>512:i.scale(512,512)
  bpy.ops.export_scene.gltf(filepath=str(out/f'{name}.glb'),export_apply=True,export_image_format='JPEG',export_jpeg_quality=82,export_animations=False,export_yup=True)
  print(name,[(o.name,len(o.data.polygons)) for o in keep],round((out/f'{name}.glb').stat().st_size/1e3),'kB',flush=True)
{'trees':trees,'plants':plants}[what[0]]()
