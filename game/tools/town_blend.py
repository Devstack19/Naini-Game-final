"""Build a packed, editable Blender view of the mobile world at metre scale."""
import bpy, json, pathlib, math, collections
import numpy as np
from mathutils import Matrix, Vector
base=pathlib.Path(__file__).resolve().parents[1]
assets=base/'app/src/main/assets'
data=json.loads((base/'build/scene.json').read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
sc.render.engine='CYCLES'
sc.view_settings.look='AgX - Medium High Contrast'
sc.cycles.samples=20
sc.cycles.use_denoising=True
sc.render.resolution_x=1920;sc.render.resolution_y=1080
sc.world=bpy.data.worlds.new('Kumaon daylight')
sc.world.use_nodes=True
tree=sc.world.node_tree
sky=tree.nodes.new('ShaderNodeTexEnvironment');sky.image=bpy.data.images.load(str(base/'data/sky.hdr'))
tree.links.new(sky.outputs[0],tree.nodes.get('Background').inputs[0]);tree.nodes.get('Background').inputs[1].default_value=.43
def mat(kind):
 m=bpy.data.materials.new(kind);m.use_nodes=True
 N=m.node_tree.nodes;L=m.node_tree.links.new;p=N.get('Principled BSDF')
 p.inputs['Roughness'].default_value=.79
 attr=N.new('ShaderNodeAttribute');attr.attribute_name='Tint';attr.location=(-650,100)
 if kind=='lake':
  p.inputs[0].default_value=(.012,.102,.097,1)
  p.inputs['Roughness'].default_value=.174
  noise=N.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=1.7
  tex=N.new('ShaderNodeTexCoord');L(tex.outputs['Object'],noise.inputs['Vector'])
  bump=N.new('ShaderNodeBump');L(noise.outputs[0],bump.inputs['Height']);bump.inputs['Strength'].default_value=.33;bump.inputs['Distance'].default_value=.098
  L(bump.outputs[0],p.inputs['Normal'])
  return m
 L(attr.outputs[0],p.inputs[0])
 tex={'oak':'oak.png','road':'asphalt-Diffuse.jpg','wall':'plaster-Diffuse.jpg'}.get(kind,kind)
 if (assets/tex).is_file():
  t=N.new('ShaderNodeTexImage');t.location=(-670,-140);t.image=bpy.data.images.load(str(assets/tex),check_existing=True)
  mix=N.new('ShaderNodeMixRGB');mix.location=(-300,65);mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.48 if kind=='wall' else 1.
  L(attr.outputs[0],mix.inputs[1]);L(t.outputs[0],mix.inputs[2]);L(mix.outputs[0],p.inputs[0])
  if kind=='oak':L(t.outputs[1],p.inputs['Alpha'])
  if kind=='forest-Diffuse.jpg':
   mix.inputs[0].default_value=.68
   mix.inputs[1].default_value=(.115,.224,.107,1.)
   L(t.outputs[0],mix.inputs[2])
   col=N.new('ShaderNodeMixRGB');col.blend_type='MULTIPLY';col.inputs[0].default_value=.86
   L(mix.outputs[0],col.inputs[1]);col.inputs[2].default_value=(.12,.37,.16,1)
   noise=N.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=.019;noise.inputs['Detail'].default_value=7
   tc=N.new('ShaderNodeTexCoord');L(tc.outputs['Object'],noise.inputs['Vector'])
   blend=N.new('ShaderNodeValToRGB');L(noise.outputs[0],blend.inputs[0])
   blend.color_ramp.elements[0].position=.28;blend.color_ramp.elements[0].color=(.012,.027,.013,1)
   blend.color_ramp.elements[1].position=.69;blend.color_ramp.elements[1].color=(.103,.117,.046,1)
   L(blend.outputs[0],p.inputs[0])
   b=N.new('ShaderNodeBump');b.inputs['Strength'].default_value=.68;b.inputs['Distance'].default_value=9
   L(noise.outputs[0],b.inputs['Height']);L(b.outputs[0],p.inputs['Normal'])
  if kind=='wall':
   uv=N.new('ShaderNodeTexCoord');se=N.new('ShaderNodeSeparateXYZ');L(uv.outputs['UV'],se.inputs[0])
   def op(code,a,b=0):
    n=N.new('ShaderNodeMath');n.operation=code;L(a,n.inputs[0])
    if isinstance(b,(int,float)):n.inputs[1].default_value=b
    else:L(b,n.inputs[1])
    return n.outputs[0]
   def pane(v):return op('LESS_THAN',op('ABSOLUTE',op('SUBTRACT',op('FRACT',v),.5)),.28)
   mask=op('MULTIPLY',op('MULTIPLY',pane(se.outputs[0]),pane(se.outputs[1])),op('GREATER_THAN',se.outputs[1],0))
   glass=N.new('ShaderNodeMixRGB');L(mask,glass.inputs[0]);L(mix.outputs[0],glass.inputs[1]);glass.inputs[2].default_value=(.036,.071,.088,1);L(glass.outputs[0],p.inputs[0])
 return m
def color(c):
 return [((int(c[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]]
groups=collections.defaultdict(lambda:collections.defaultdict(list))
for i,kind,tint,matrix in data['models']:
 if kind=='surface' and matrix[13]<-20:continue
 groups[kind][i].append((tint,matrix))
for kind,models in groups.items():
 verts=[];faces=[];uv=[];tint=[];offset=0
 for i,instances in models.items():
  geo=data['geometry'][i];v=np.array(geo['v']).reshape(-1,3)
  f=np.array(geo['f'] or list(range(len(v))),dtype=np.int32).reshape(-1,3)
  ms=np.array([m for c,m in instances]).reshape(-1,4,4)
  pos=(v@ms[:,:3,:3]+ms[:,3:4,:3]).reshape(-1,3)
  if kind=='oak':
   centers=ms[:,3,:3][:,None,:]
   pos=((pos.reshape(len(ms),len(v),3)-centers)*[1.62,1.4,1.62]+centers).reshape(-1,3)
   pos[:,1]+=4.2
  pos=pos[:,[0,2,1]];pos[:,1]*=-1
  verts.append(pos)
  faces.append((f[None,:,:]+np.arange(len(instances))[:,None,None]*len(v)+offset).reshape(-1,3))
  offset+=len(pos)
  uv.append(np.tile(np.array(geo['uv']).reshape(-1,2),(len(instances),1)) if geo['uv'] else np.zeros((len(pos),2)))
  tint.append(np.array(geo['c']).reshape(-1,3) if geo['c'] else np.repeat([color(c) for c,m in instances],len(v),axis=0))
 v=np.vstack(verts);f=np.vstack(faces);uv=np.vstack(uv);tint=np.vstack(tint)
 mesh=bpy.data.meshes.new(kind)
 mesh.vertices.add(len(v));mesh.vertices.foreach_set('co',v.astype('f').ravel())
 mesh.loops.add(f.size);mesh.loops.foreach_set('vertex_index',f.astype('i').ravel())
 mesh.polygons.add(len(f));mesh.polygons.foreach_set('loop_start',np.arange(0,f.size,3,dtype='i'))
 mesh.update()
 u=mesh.uv_layers.new();u.data.foreach_set('uv',uv[f.ravel()].astype('f').ravel())
 layer=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
 layer.data.foreach_set('color',np.column_stack((tint,np.ones(len(tint)))).astype('f').ravel())
 mesh.materials.append(mat(kind))
 obj=bpy.data.objects.new({'wall':'Hillside building footprints','surface':'Street furniture, people and landmarks','oak':'Woodland','lake':'Naini Lake','road':'Street network','forest-Diffuse.jpg':'SRTM terrain','asphalt-Diffuse.jpg':'Walking paths'}.get(kind,kind),mesh)
 sc.collection.objects.link(obj)
 print(kind,len(v),len(f),flush=True)
bpy.ops.import_scene.gltf(filepath=str(assets/'stand.glb'))
axis=Matrix.Rotation(math.pi/2,4,'X')
matrix=axis@Matrix(np.array(data['stand']).reshape(4,4).T.tolist())@axis.inverted()
for obj in bpy.context.selected_objects:
 if not obj.parent:obj.matrix_world=matrix@obj.matrix_world
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.object.light_add(type='SUN',location=(0,0,500))
sun=bpy.context.object;sun.data.energy=2.3;sun.data.angle=.05;sun.rotation_euler=(.71,.4,-.21)
def camera(name,loc,target,lens):
 bpy.ops.object.camera_add(location=loc)
 cam=bpy.context.object;cam.name=name;cam.data.lens=lens;cam.data.clip_end=7500
 cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler()
 return cam
camera('Tallital guest house',(-64,44,2.6),(-86,25,3.3),33)
sc.camera=camera('Nainital basin',(860,-1130,1600),(-429,610,32),43)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.clip_end=10000;area.spaces.active.region_3d.view_perspective='CAMERA'
  area.spaces.active.shading.color_type='VERTEX'
for filename in ['CDLA-Permissive-2.0.txt','THREE-LICENSE.txt']:
 bpy.data.texts.load(str(assets/filename),internal=True)
note=bpy.data.texts.new('Map credits')
note.write('Roads and water © OpenStreetMap contributors, ODbL 1.0, openstreetmap.org/copyright. Buildings from Microsoft Global ML Building Footprints under CDLA Permissive 2.0. Elevations from AWS Terrain Tiles. Textures from Poly Haven. This model is an interpretation. See game/README.md for sources.')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Nainital.blend'),compress=True)




