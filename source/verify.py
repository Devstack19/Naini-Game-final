import bpy
s=bpy.context.scene
cams=[o for o in s.objects if o.type=='CAMERA']
images=[img for img in bpy.data.images if img.source=='FILE' and img.type=='IMAGE']
print('Embedded lettering',len(images),[im.name for im in images if not im.packed_file])
assert len(images)==23 and all(im.packed_file for im in images)
assert len(cams)==3 and len(s.objects)>400
for i in range(1,4):
 s.frame_set(i)
 print(s.frame_current,s.camera.name,s.render.resolution_x,s.render.resolution_y)
 assert s.camera.name.startswith(str(i).zfill(2))
print('Verified')

