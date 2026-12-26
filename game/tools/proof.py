import bpy,pathlib
sc=bpy.context.scene
base=pathlib.Path(__file__).resolve().parents[1]
assert len(sc.objects)>30
assert len(bpy.data.objects['Naini Lake'].data.polygons)==138
assert not [x.name for x in bpy.data.images if x.source=='FILE' and not x.packed_file]
sc.render.resolution_percentage=90
sc.cycles.samples=14
sc.cycles.max_bounces=3
sc.render.filepath=str(base/'checks/Nainital-basin.png')
sc.render.image_settings.file_format='PNG'
print('Packed scene check passed',len(sc.objects),'objects')
bpy.ops.render.render(write_still=True)


