group('09   /   Cameras and light')
worldsky=bpy.data.worlds.new('Kumaon daylight');sc.world=worldsky;worldsky.use_nodes=True
nt=worldsky.node_tree
bg=nt.nodes.get('Background')
sky=nt.nodes.new('ShaderNodeTexSky');sky.sun_elevation=.48;sky.sun_rotation=2.32;sky.altitude=1850;sky.air_density=1.4
sky.sun_disc=False
nt.links.new(sky.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.175
sun=bpy.data.lights.new('Winter sun','SUN');sun.energy=6.45;sun.angle=.077;sun.color=(1,.799,.563)
S=obj('Winter sun',sun);S.rotation_euler=V((.64,.714,-.721)).to_track_quat('-Z','Y').to_euler()
def camera(name,p,target,lens):
 d=bpy.data.cameras.new(name);o=obj(name,d);o.location=p;o.rotation_euler=(V(target)-V(p)).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.clip_end=2000;return o
cams=[camera('01  /  Tallital',(-18.6,-30,4.62),(-.8,4.7,8.25),29.5),camera('02  /  Haldwani departure',(-17.2,-13.7,1.6),(-6.5,.3,3.08),37),camera('03  /  Across the square',(18,-33,14.6),(-1,3,8.67),29.7)]
sc.camera=cams[0]
sc.frame_start=1;sc.frame_end=3
for i,cam in enumerate(cams):
 marker=sc.timeline_markers.new(cam.name,frame=i+1);marker.camera=cam
 cam.data.dof.use_dof=True;cam.data.dof.focus_distance=[36,14.2,41][i];cam.data.dof.aperture_fstop=[1.75,2.9,2.4][i]
sc.render.filepath='//Tallital_Render_'
sc.cycles.preview_samples=16
sc.cycles.use_preview_denoising=True
sc['Project']='Tallital, Nainital | A street study • inferred dimensions, artistic reconstruction'
sc['Views']='Frames 1, 2, 3 • forecourt, departures, elevated'
sc.frame_set(1)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['0']
sc.render.resolution_x=3840;sc.render.resolution_y=2160;sc.cycles.samples=128
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  sp=area.spaces.active;sp.region_3d.view_distance=41;sp.region_3d.view_location=(0,4,6);sp.region_3d.view_camera_zoom=12;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='MATERIAL';sp.clip_end=2000;sp.shading.show_cavity=True;sp.shading.cavity_type='WORLD'
print('SCENE',len(bpy.data.objects),sum(len(m.polygons) for m in bpy.data.meshes),flush=True)
if 'save' in args:
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.file.pack_all()
 bpy.ops.wm.save_as_mainfile(filepath=root+'/Tallital.blend',compress=True)
for a in args:
 if not a.isdigit():continue
 j=int(a);sc.frame_set(j+1);sc.camera=cams[j]
 final='final' in args
 res=([3840,2560,2560] if final else [1088,960,1088])[j]
 sc.render.resolution_x=res;sc.render.resolution_y=res*9//16
 sc.cycles.samples=80 if final else 5
 sc.cycles.adaptive_threshold=.018 if final else .1
 sc.render.filepath=root+('/' if final else '/proofs/')+['Tallital','Departure','Square'][j]+'.png'
 bpy.ops.render.render(write_still=True)






