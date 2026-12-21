import bpy,addon_utils,json
b=bpy
b.ops.preferences.addon_enable(module='rigify')
assert addon_utils.check('rigify')[1]
b.ops.wm.save_userpref()
b.ops.object.select_all(action='SELECT');b.ops.object.delete()
b.ops.object.armature_human_metarig_add()
meta=b.context.object
assert b.ops.pose.rigify_generate()=={'FINISHED'}
rig=b.data.objects['rig']
bones=[x.name for x in rig.data.bones if x.use_deform]
print('RIG',len(rig.data.bones),len(bones),flush=True)
b.ops.object.select_all(action='DESELECT')
b.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,location=(0,0,1.235))
mesh=b.context.object
mesh.name='Weight fixture';mesh.scale=(.17,.105,.29)
b.ops.object.transform_apply(location=False,rotation=False,scale=True)
rig.select_set(True);b.context.view_layer.objects.active=rig
b.ops.object.parent_set(type='ARMATURE_AUTO')
weights=[sum(g.weight for g in v.groups) for v in mesh.data.vertices]
assert min(weights)>.01 and any(m.type=='ARMATURE' and m.object==rig for m in mesh.modifiers)
def verts():
 b.context.view_layer.update()
 return [v.co.copy() for v in mesh.evaluated_get(b.context.evaluated_depsgraph_get()).data.vertices]
before=verts()
ctrl=rig.pose.bones['chest']
ctrl.rotation_mode='XYZ'
for f,x in [(1,0),(13,.38),(25,0)]:
 ctrl.rotation_euler[0]=x;ctrl.keyframe_insert('rotation_euler',frame=f)
b.context.scene.frame_set(13)
delta=max((x-y).length for x,y in zip(before,verts()))
assert delta>.005
b.context.scene.frame_end=25
b.ops.wm.save_as_mainfile(filepath=str(__import__('pathlib').Path('assets/Control.blend').resolve()),compress=True)
json.dump(dict(version=b.app.version_string,bones=len(rig.data.bones),deform=len(bones),weighted=len(weights),peakMotion=delta),open('proof/rigify.json','w'))
