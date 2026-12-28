# Small portraits of everybody who can be called, written to, paid or played, from the same figures the game draws.
# Usage: python tools/blender/faces.py [first,second]   Writes app/src/main/assets/faces.webp and src/faces.json. Needs Pillow.
import sys,os,math,json,tempfile
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,castio
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));GAME=os.path.join(HERE,'..','..');CELL,COLS=176,6
cast=castio.info()['cast'];names=[c['name'] if isinstance(c,dict) else c for c in (cast if isinstance(cast,list) else [{'name':k} for k in cast])]
if len(sys.argv)>1:names=sys.argv[1].split(',')
BACK=[(.20,.30,.34),(.36,.26,.20),(.22,.31,.22),(.33,.24,.31),(.38,.33,.20),(.20,.24,.36)]
work=tempfile.mkdtemp();sheet=Image.new('RGB',(COLS*CELL,math.ceil(len(names)/COLS)*CELL))
for k,n in enumerate(names):
 bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;W=bpy.data.worlds.new('w');sc.world=W;W.use_nodes=True;b=W.node_tree.nodes['Background'];b.inputs[0].default_value=(.72,.80,.90,1);b.inputs[1].default_value=.40
 o,c,v,i=castio.scene(n);o.rotation_euler.z=math.radians(16);eye=c['eye'][1]
 bpy.ops.mesh.primitive_plane_add(size=6,location=(0,1.6,eye),rotation=(math.pi/2,0,0));m=bpy.data.materials.new('b');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*BACK[k%len(BACK)],1);m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=1;bpy.context.object.data.materials.append(m)
 for at,e,s in [((1.3,-1.8,eye+1.0),46,1.1),((-1.6,-1.2,eye+.2),12,1.4),((-.7,1.1,eye+.9),30,.5)]:
  L=bpy.data.lights.new('s','AREA');L.energy=e;L.size=s;l=bpy.data.objects.new('s',L);l.location=at;d=(bpy.data.objects[o.name].location.x-at[0],-at[1],eye-at[2]);import mathutils;l.rotation_euler=mathutils.Vector(d).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(l)
 C=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',C);bpy.context.collection.objects.link(cam);sc.camera=cam;C.lens=112;cam.location=(0,-1.32,eye+.005);cam.rotation_euler=(math.radians(88.6),0,0)
 sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.cycles.max_bounces=4;sc.render.resolution_x=sc.render.resolution_y=CELL*2;sc.view_settings.view_transform='AgX';sc.view_settings.exposure=-.05;sc.view_settings.look='AgX - Medium High Contrast'
 p=os.path.join(work,n+'.png');sc.render.filepath=p;bpy.ops.render.render(write_still=True);sheet.paste(Image.open(p).convert('RGB').resize((CELL,CELL),Image.LANCZOS),(k%COLS*CELL,k//COLS*CELL))
out=os.path.join(GAME,'app/src/main/assets/faces.webp') if len(sys.argv)<2 else os.environ.get('OUT','faces.png');sheet.save(out,quality=88)
if len(sys.argv)<2:json.dump({'cols':COLS,'rows':math.ceil(len(names)/COLS),'names':names},open(os.path.join(GAME,'src/faces.json'),'w'))
print('FACES',len(names),os.path.getsize(out))
