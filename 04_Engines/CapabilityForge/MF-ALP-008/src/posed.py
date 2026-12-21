from pathlib import Path as P
import bpy,json
bpy.ops.wm.read_factory_settings(use_empty=True)
def load(name):
 bpy.ops.import_scene.gltf(filepath=str((P('masters')/(name+'.glb')).resolve()),merge_vertices=False)
 return list(bpy.context.selected_objects)
ref=load('Aligned');j=next(x for x in ref if x.name=='Jacket')
target=load('Target');k=next(x for x in target if x.name.startswith('Jacket'))
assert len(j.data.vertices)==len(k.data.vertices)
j.shape_key_add(name='Basis')
key=j.shape_key_add(name='Weddle • Continuous right yoke')
for a,b in zip(key.data,k.data.vertices):a.co=b.co
key.value=1
for x in target:bpy.data.objects.remove(x,do_unlink=True)
for ob in ref:ob.select_set(True)
bpy.context.view_layer.objects.active=j
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(P('masters/Weddle.blend').resolve()))
print('CHECK',len(j.data.vertices),len(j.data.shape_keys.key_blocks))
