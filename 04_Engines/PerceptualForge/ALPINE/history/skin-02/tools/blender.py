"""Import movement targets as an editable control-only skeleton. No render and no geometry."""
import bpy, json, sys
from pathlib import Path
from mathutils import Vector, Matrix
here=Path(__file__).resolve().parent.parent
motion=json.loads((here/'control/motion.json').read_text())
keys=motion['frames']
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.fps=motion['fps']
scene.frame_start=1
scene.frame_end=len(keys)
arm=bpy.data.armatures.new('SupernovaControls')
rig=bpy.data.objects.new('MotionTargets',arm)
bpy.context.collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
parents={'BoardRoot':None,'Nose':'BoardRoot','Tail':'BoardRoot','RailA':'BoardRoot','RailB':'BoardRoot',
         'Pelvis':'BoardRoot','Chest':'Pelvis','Neck':'Chest','Head':'Neck','Gaze':'Head'}
aim={'BoardRoot':'Nose','Pelvis':'Chest','Chest':'Neck','Neck':'Head','Head':'Gaze'}
for side in ['Left','Right']:
    parents.update({side+'Binding':'BoardRoot',side+'Hip':'Pelvis',side+'Knee':side+'Hip',
                    side+'Ankle':side+'Knee',side+'Shoulder':'Chest',side+'Elbow':side+'Shoulder',side+'Wrist':side+'Elbow'})
    for a,b in [('Hip','Knee'),('Knee','Ankle'),('Shoulder','Elbow'),('Elbow','Wrist')]:
        aim[side+a]=side+b
def transform(frame,k):
    start=Vector(frame[k])
    y=(Vector(frame[aim[k]])-start).normalized() if k in aim else Vector((0,1,0))
    # Preserve rail bank in the board basis. Other links use a stable secondary axis.
    if k in ['BoardRoot','LeftBinding','RightBinding','LeftAnkle','RightAnkle','RailA','RailB','Nose','Tail']:
        y=(Vector(frame['Nose'])-Vector(frame['Tail'])).normalized()
        x=(Vector(frame['RailB'])-Vector(frame['RailA'])).normalized()
    else:
        ref=Vector((0,0,1)) if k=='Head' else Vector((0,1,0)) if k in aim else Vector((0,0,1))
        x=y.cross(ref).normalized()
    z=x.cross(y).normalized()
    return Matrix.Translation(start) @ Matrix((x,y,z)).transposed().to_4x4()
for k,parent in parents.items():
    bone=arm.edit_bones.new(k)
    bone.head=keys[0][k]
    bone.tail=keys[0][aim[k]] if k in aim else bone.head+Vector((0,.06,0))
    bone.align_roll(transform(keys[0],k).to_3x3().col[2])
    if parent:bone.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
rest={b.name:b.matrix_local.copy() for b in arm.bones}
prev={}
for f,frame in enumerate(keys,1):
    transforms={k:transform(frame,k) for k in parents}
    for k,parent in parents.items():
        pb=rig.pose.bones[k]
        m=rest[k].inverted()@(rest[parent]@transforms[parent].inverted() if parent else Matrix.Identity(4))@transforms[k]
        loc,rot,scale=m.decompose()
        if k in prev and prev[k].dot(rot)<0:rot.negate()
        prev[k]=rot.copy()
        pb.location=loc
        pb.rotation_quaternion=rot
        for attr in ('location','rotation_quaternion'):pb.keyframe_insert(data_path=attr,frame=f)
rig.animation_data.action.name='ReversalCompressionJumpBrake'
scene.frame_set(1)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
out=here/'control'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Targets.blend'))
bpy.ops.wm.open_mainfile(filepath=str(out/'Targets.blend'))
peak=0
for f,frame in enumerate(keys,1):
    bpy.context.scene.frame_set(f)
    pose=bpy.data.objects['MotionTargets'].pose
    for k in parents:peak=max(peak,(pose.bones[k].head-Vector(frame[k])).length)
assert peak<.0001,peak
bpy.ops.export_scene.gltf(filepath=str(out/'Targets.glb'),export_format='GLB',export_animations=True,
                         export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True,
                         export_yup=True,export_extras=False,export_skins=True)
(here/'proof/blender.json').write_text(json.dumps(dict(blender=bpy.app.version_string,targets=len(parents),
    keys=len(keys),peakPositionErrorM=peak,meshes=len(bpy.data.meshes),status='Control motion only. No model, image or skin.'),indent=2))
