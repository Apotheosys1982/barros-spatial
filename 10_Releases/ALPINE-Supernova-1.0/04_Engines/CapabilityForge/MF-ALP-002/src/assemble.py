from pathlib import Path
exec(Path('src/base.py').read_text())
under=layers()
if Path('src/gear.py').exists():exec(Path('src/gear.py').read_text())
for n,t in [('Glide',0),('Shallow L',1.5),('Moderate L',2),('Deep L',2.85),('Recover',3.6),('Neutral',4.8),('Shallow R',5.45),('Moderate R',6),('Deep R',7),('Recover R',7.8),('Cruise',9),('Tuck L',10),('Tuck R',11),('Prepare',12.3),('Takeoff',12.44),('Air',12.85),('Land',13.3),('Recover landing',13.57),('Brake',14.1)]:scene.timeline_markers.new(n,frame=round(t*30)+1)
scene.frame_set(1)
rig.data.pose_position='POSE'
bpy.context.view_layer.update()
if 'anim' in sys.argv:exec(Path('src/pack.py').read_text())
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(path/'masters/Supernova.blend'))
bpy.data.objects.remove(under,do_unlink=True)
for o in scene.objects:
 if o.type=='MESH':
  print('bounds',o.name,list(o.dimensions))
target=str(path/'lab/control/D.glb')
def export(target,animated):
 bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_animations=animated,export_skins=True,export_rest_position_armature=True,export_yup=True,export_extras=False,export_materials='EXPORT',export_def_bones=False)
export(target,False)
if 'anim' in sys.argv:export(str(path/'masters/Supernova-Motion.glb'),True)
