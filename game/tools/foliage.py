import bpy,math,os
from mathutils import Vector
s=bpy.context.scene
c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.refresh_devices()
for d in c.devices:d.use=d.type=='OPTIX'
s.cycles.device='GPU'
s.timeline_markers.clear()
o=bpy.data.objects.get('Oak • 00')
for a in s.objects:
 if a.type=='MESH':a.hide_render=a!=o
o.location=(0,0,0);o.rotation_euler.z=.32;o.scale=(1,1,1)
s.camera.data.type='ORTHO';s.camera.data.ortho_scale=14.5
s.camera.data.dof.use_dof=False
s.camera.location=(0,-22,6.04);s.camera.rotation_euler=(math.pi/2,0,0)
s.render.resolution_x=s.render.resolution_y=1024
s.render.film_transparent=True;s.render.image_settings.color_mode='RGBA';s.cycles.samples=16
s.render.filepath=os.path.abspath('game/app/src/main/assets/oak.png')
bpy.ops.render.render(write_still=True)
s.render.film_transparent=False;o.hide_render=True;s.camera.data.type='PANO';s.camera.data.panorama_type='EQUIRECTANGULAR'
s.render.image_settings.file_format='JPEG';s.render.resolution_x=2048;s.render.image_settings.color_mode='RGB';s.cycles.samples=2
s.render.filepath=os.path.abspath('game/app/src/main/assets/clouds.jpg')
bpy.ops.render.render(write_still=True)
