import bpy
for name in ['cat','sofa','quilt','house']:
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.context.scene.render.fps=30
 bpy.ops.import_scene.gltf(filepath=str(__import__('pathlib').Path('base',name+'.glb').resolve()))
 print('REPORT',name,len(bpy.data.objects),len(bpy.data.materials),len(bpy.data.images),len(bpy.data.actions))
 for o in sorted(bpy.data.objects,key=lambda o:o.name)[:(6 if name!='house' else 2)]:
  print('NODE',o.name,o.type,o.parent and o.parent.name,list(round(v,3) for v in o.dimensions),o.data and len(o.data.vertices) if o.type=='MESH' else '',o.animation_data and o.animation_data.action and o.animation_data.action.frame_range[:])
