import sys,ssl,bpy as b,addon_utils,json,pathlib,math
P=pathlib.Path
def offline(event,args):
 if event in {'socket.connect','socket.getaddrinfo','subprocess.Popen','os.system'}:raise RuntimeError('Offline Blender qualification: blocked '+event)
sys.addaudithook(offline)
original=ssl._create_default_https_context
try:b.ops.preferences.addon_enable(module='rokoko')
finally:ssl._create_default_https_context=original
assert addon_utils.check('rokoko')[1]
assert addon_utils.check('rigify')[1]
b.ops.object.select_all(action='SELECT');b.ops.object.delete()
scene=b.context.scene
def load(name):
 path=next(P('local').rglob(name+'.glb'))
 old=set(b.data.objects)
 assert b.ops.import_scene.gltf(filepath=str(path.absolute()))=={'FINISHED'}
 objs=set(b.data.objects)-old
 arm=next(x for x in objs if x.type=='ARMATURE')
 mesh=max((x for x in objs if x.type=="MESH"),key=lambda x:len(x.data.vertices))
 print('IMPORT',name,arm.name,len(arm.data.bones),len(mesh.data.vertices))
 return arm,mesh,objs
src,sm,items=load('UAL1_Standard')
clip=next(a for a in b.data.actions if 'Walk_Loop' in a.name)
print('CLIP',clip.name,clip.frame_range)
for track in list(src.animation_data.nla_tracks):src.animation_data.nla_tracks.remove(track)
src.animation_data.action=clip
target,mesh,own=load('Mannequin_F')
target.animation_data_clear()
scene.rsl_retargeting_armature_source=src
scene.rsl_retargeting_armature_target=target
print('MAP',b.ops.rsl.build_bone_list())
mapped={i.bone_name_source:i.bone_name_target for i in scene.rsl_retargeting_bone_list if i.bone_name_target}
print(len(mapped),list(mapped.items())[:8])
assert len(mapped)>=15
print('RETARGET',b.ops.rsl.retarget_animation())
assert target.animation_data.action
print('BAKED',target.animation_data.action.name,target.animation_data.action.frame_range)
import numpy as np
a=target.animation_data.action
scene.frame_start,scene.frame_end=map(round,a.frame_range)
for obj in items:
 if obj.name in b.data.objects:b.data.objects.remove(obj,do_unlink=True)
b.ops.object.select_all(action='DESELECT')
for obj in own:obj.select_set(True)
b.context.view_layer.objects.active=target
def sample(i):
 scene.frame_set(i)
 obj=mesh.evaluated_get(b.context.evaluated_depsgraph_get())
 v=np.empty(len(obj.data.vertices)*3,dtype='f')
 obj.data.vertices.foreach_get('co',v)
 assert np.isfinite(v).all()
 return v.reshape(-1,3)
start=sample(scene.frame_start)
motion=[float(np.max(np.linalg.norm(sample(i)-start,axis=1))) for i in range(scene.frame_start,scene.frame_end+1)]
assert max(motion)>0.03 and len(motion)>10
scene.frame_set(scene.frame_start)
b.context.preferences.filepaths.save_version=0
assert b.ops.wm.save_as_mainfile(filepath=str(P('assets/Retarget.blend').absolute()))=={'FINISHED'}
assert b.ops.export_scene.gltf(filepath=str(P('assets/Walk.glb').absolute()),export_format='GLB',use_selection=True,export_animation_mode='ACTIVE_ACTIONS',export_force_sampling=True,export_frame_range=True)=={'FINISHED'}
before=set(b.data.actions)
load('UAL2_Standard')
other=sorted(act.name for act in set(b.data.actions)-before)
assert len(other)>30
P('proof/retarget.json').write_text(json.dumps(dict(version=b.app.version_string,addon='Rokoko 1.4.4',clip='Walk_Loop',destination='Mannequin_F',source='UAL1_Standard',mapping=mapped,vertices=len(start),frameMaxDisplacement=motion,fps=scene.render.fps,library2=other),indent=2))
