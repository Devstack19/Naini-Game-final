# A quick Cycles contact sheet of the parts in a work folder, for looking over shapes: python tools/blender/preview.py <blend> <out.png> [names]
import bpy,sys,math
from mathutils import Vector
a=sys.argv[1:];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
with bpy.data.libraries.load(a[0]) as (s,d):d.objects=list(s.objects)
names=a[2:];O=sorted([o for o in d.objects if o and not o.name.endswith('-glass') and (not names or o.name in names)],key=lambda o:o.name);G={o.name:o for o in d.objects if o};cols=math.ceil(math.sqrt(len(O)*1.6));m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Color';b=m.node_tree.nodes['Principled BSDF'];m.node_tree.links.new(n.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.45
g=bpy.data.materials.new('g');g.use_nodes=True;g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.25
right,up=Vector((.866,.5,0)),Vector((-.25,.433,.866))
for i,o in enumerate(O):
 for q in(o,G.get(o.name+'-glass')):
  if not q:continue
  sc.collection.objects.link(q);q.data.materials.clear();q.data.materials.append(g if q.name.endswith('-glass') else m)
 bb=[Vector(v) for v in o.bound_box];lo=Vector((min(v[k] for v in bb) for k in range(3)));hi=Vector((max(v[k] for v in bb) for k in range(3)));s=.95/max((hi-lo).length,.01);c=(lo+hi)/2;p=right*(i%cols)*1.02-up*(i//cols)*1.02
 for q in(o,G.get(o.name+'-glass')):
  if q:q.scale=(s,)*3;q.location=p-c*s
rows=math.ceil(len(O)/cols);cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=max(cols,rows)*1.03;mid=right*(cols-1)*.51-up*(rows-1)*.51;f=right.cross(up).normalized();cam.location=mid+f*40;cam.rotation_euler=(f).to_track_quat('Z','Y').to_euler();cam.data.clip_end=200
from mathutils import Matrix
cam.matrix_world=Matrix((( right.x,up.x,f.x,cam.location.x),(right.y,up.y,f.y,cam.location.y),(right.z,up.z,f.z,cam.location.z),(0,0,0,1)))
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));sc.collection.objects.link(l);l.data.energy=3;l.rotation_euler=(.7,.5,.3);l.data.angle=.2
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.68,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.use_denoising=False;sc.cycles.max_bounces=3;W=1500;sc.render.resolution_x=W;sc.render.resolution_y=int(W*rows/cols);sc.render.filepath=a[1];sc.view_settings.view_transform='Standard';bpy.ops.render.render(write_still=True);print([o.name for o in O],cols)
