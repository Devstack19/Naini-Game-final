import bpy,os,math,sys,random
from mathutils import Vector as V
from math import sin,cos,pi
D=bpy.data;sc=bpy.context.scene
base=os.path.dirname(os.path.dirname(os.path.realpath(__file__)))
assets=base+'/app/src/main/assets/'
def group(o):return o.users_collection[0].name[:2]
if 'export' in sys.argv:
 for o in sc.objects:
  if o.type!='MESH':continue
  if group(o) in ['01','02','03','04'] or o.name.startswith(('Scooter','Coach •','Canvas luggage','Chai shop')):o.select_set(True)
  else:o.select_set(False)
 for m in D.materials:
  if not m.node_tree or m.name.startswith('Paint •'):continue
  n=m.node_tree.nodes.get('Principled BSDF')
  if n:
   for l in list(m.node_tree.links):
    if l.to_node==n:m.node_tree.links.remove(l)
   n.inputs[0].default_value=m.diffuse_color
 bpy.ops.export_scene.gltf(filepath=assets+'stand.glb',use_selection=True,export_apply=False,export_yup=True,export_animations=False,export_cameras=False,export_lights=False,export_materials='EXPORT')
 sys.exit(0)
random.seed(98)
def load(name,linear=False):
 im=D.images.load(name,check_existing=True)
 if linear:im.colorspace_settings.name='Non-Color'
 return im
def surf(m,tex,scale,amt):
 t=m.node_tree;n=t.nodes.new;L=t.links.new;p=t.nodes.get('Principled BSDF')
 a=n('ShaderNodeTexCoord');a.location=(-1680,-800)
 u=n('ShaderNodeVectorMath');u.operation='SCALE';u.inputs[3].default_value=scale;u.location=(-1450,-800);L(a.outputs['Object'],u.inputs[0])
 def image(mtype,y):
  b=n('ShaderNodeTexImage');b.image=load(assets+tex+'-'+mtype+'.jpg',mtype!='Diffuse');b.projection='BOX';b.projection_blend=.16;b.location=(-1190,y);L(u.outputs[0],b.inputs[0]);return b.outputs[0]
 diff=image('Diffuse',-520);rough=image('Rough',-820)
 mix=n('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=amt;mix.location=(-340,-580)
 orig=p.inputs[0]
 if orig.is_linked:L(orig.links[0].from_socket,mix.inputs[1])
 else:mix.inputs[1].default_value=m.diffuse_color
 L(diff,mix.inputs[2]);L(mix.outputs[0],orig)
 bu=n('ShaderNodeBump');bu.location=(-75,-750);bu.inputs[0].default_value=amt*.67;bu.inputs[1].default_value=.041 if tex=='plaster' else .014
 L(diff,bu.inputs['Height']);L(bu.outputs[0],p.inputs['Normal'])
 if amt>.4:L(rough,p.inputs['Roughness'])
for m in D.materials:
 if not m.node_tree or not m.node_tree.nodes.get('Principled BSDF'):continue
 if m.name.startswith('Bitumen'):
  surf(m,'asphalt',.264,.86)
 elif m.name.startswith(('Split fieldstone','Limewash','Aged cement','Pale butter','Limestone','Mint','Terracotta','Ochre','Shadow mortar','Teak')):surf(m,'plaster',.325,.49)
 elif m.name.startswith(('Hillside','Soil','Himalayan oak')):surf(m,'forest',.192,.76)
 elif m.name.startswith(('Porcelain','Indigo','Ivory taxi','Rubber','Oxide','Green roofing')):surf(m,'plaster',.32,.173)
 elif m.name.startswith('Wool'):surf(m,'plaster',2,.298)
 elif m.name.startswith('Reflection'):
  p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Roughness'].default_value=.066;p.inputs['Metallic'].default_value=.56;p.inputs['Coat Weight'].default_value=.56
nt=sc.world.node_tree;tex=nt.nodes.new('ShaderNodeTexEnvironment');tex.image=load(base+'/data/sky.hdr');bg=nt.nodes.get('Background');nt.links.new(tex.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.68
for li in D.lights:
 if li.type=='SUN':li.energy=4.2;li.angle=.062;li.color=(1,.837,.682)
# Tailor coats and trousers, reduce head sizes, soften body silhouettes and add accessories.
for o in list(sc.objects):
 if not o.name.startswith('Traveller'):continue
 me=o.data;v=me.vertices
 cx=sum(a.co.x for a in v)/len(v);cy=sum(a.co.y for a in v)/len(v)
 # Head and neck give a more reliable local axis than luggage
 top=[a.co for a in v if a.co.z>1.576]
 cx=sum(a.x for a in top)/len(top);cy=sum(a.y for a in top)/len(top)
 slim=random.uniform(.785,.917)
 for a in v:
  z=a.co.z;f=slim if z<1.51 else .865
  if .83<z<1.32:f*=.92
  a.co.x=cx+(a.co.x-cx)*f;a.co.y=cy+(a.co.y-cy)*f
  if z>1.51:a.co.z=1.51+(z-1.51)*.844
 for p in me.polygons:
  if len(p.vertices)==4:p.use_smooth=True
 if random.random()<.34:
  for off,r in [(0,.098),(-.115,.074),(-.205,.048)]:
   bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=12,location=(cx,cy+.056,1.64*o.scale.z+off))
   h=bpy.context.object;h.name='Hair • gathered';h.scale=(r,r,.112);h.data.materials.append(D.materials['Hair'])
for m in D.materials:
 if m.name.startswith('Skin'):
  p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Subsurface Weight'].default_value=.13;p.inputs['Subsurface Scale'].default_value=.012
for o in sc.objects:
 if o.type=='CAMERA':o.data.dof.aperture_fstop=2.1
sc.frame_set(2)
sc.view_settings.look='AgX - Medium High Contrast'
sc.render.filepath=base+'/Tallital-Daylight.png'
sc.cycles.samples=64;sc.cycles.adaptive_threshold=.019
c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.refresh_devices()
for d in c.devices:d.use=d.type=='OPTIX'
sc.cycles.device='GPU'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=base+'/Tallital-Daylight.blend',compress=True)
bpy.ops.render.render(write_still=True)
