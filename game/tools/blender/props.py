# Builds the props of one set and writes a part of it: python tools/blender/props.py home 1/4 <work dir> [names...]
# Then: python tools/blender/props.py home join <work dir>  puts the parts into blender/props-home.blend,
# and node tools/pack.mjs home <work dir> welds, quantises and packs them into app/src/main/assets/props-home.glb
import sys,os,importlib,time,json,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy
from shape import *
a=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:];name,part,work=a[:3];only=a[3:];os.makedirs(work,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;sc.unit_settings.system='METRIC'
if part=='join':
 i=1;x=0;row=0
 while os.path.exists(f'{work}/{name}-{i}.blend'):i+=1
 have=set()
 for j in range(i-1,0,-1): # a model built again in a later part takes the place of the earlier one
  with bpy.data.libraries.load(f'{work}/{name}-{j}.blend') as (src,dst):dst.objects=[o for o in src.objects if o not in have];have|=set(src.objects)
  for o in dst.objects:
   if o:sc.collection.objects.link(o)
 m=bpy.data.materials.new('painted');m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Color';m.node_tree.links.new(n.outputs[0],m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
 for i,o in enumerate(sorted([o for o in bpy.data.objects if not o.name.endswith('-glass')],key=lambda o:o.name)):
  o.location=(i%12*2.6,-(i//12)*2.8,0);o.data.materials.append(m);g=bpy.data.objects.get(o.name+'-glass')
  if g:g.location=o.location;g.data.materials.append(m)
 p=os.path.join(GAME,'blender');os.makedirs(p,exist_ok=True);f=os.path.join(p,f'props-{name}.blend')
 if os.path.exists(f):os.replace(f,f+'1') # the last version stays beside it
 bpy.ops.wm.save_as_mainfile(filepath=f,compress=True);print('saved',f,os.path.getsize(f)//1024,'kB',len(bpy.data.objects),'objects');sys.exit()
S=importlib.import_module('props_'+name).S;k,n=map(int,part.split('/'));names=[x for x in S if not only or x in only];made=[]
for q in names[k-1::n]:
 t=time.time();P=Prop(q);S[q](P);o=P.build(ao=20);made+=o;print(f'{q:16s}{sum(len(f)-2 for f in P.F):7d} tris {time.time()-t:.1f}s',flush=True)
for m in list(bpy.data.meshes):
 if not m.users:bpy.data.meshes.remove(m)
bpy.ops.wm.save_as_mainfile(filepath=f'{work}/{name}-{k}.blend',compress=True)
bpy.ops.object.select_all(action='DESELECT')
for o in made:o.select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{work}/{name}-{k}.glb',export_format='GLB',use_selection=True,export_apply=True,export_attributes=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_active_vertex_color_when_no_material=True,export_materials='NONE',export_animations=False,export_yup=True)
