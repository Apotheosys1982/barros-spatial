"""Repose the packed MF-ALP-002 rig without touching the source archive."""
from pathlib import Path
import bpy,json,math
from mathutils import Vector,Matrix
path=Path.cwd()
bpy.ops.wm.open_mainfile(filepath=str((path/'../MF-ALP-002/masters/Supernova.blend').resolve()))
scene=bpy.context.scene
rig=bpy.data.objects['MotionTargets']
arm=rig.data
rig.animation_data_clear()
for action in list(bpy.data.actions):bpy.data.actions.remove(action)
keys=json.loads(Path('lab/control/motion.json').read_text())['frames']
# Take in the shell below the waist along its own depth axis. Exclude the sleeves.
o=bpy.data.objects['Jacket']
forward=Vector((math.cos(.34),math.sin(.34),0))
pelvis=Vector(keys[0]['Pelvis'])
affected=0
for v in o.data.vertices:
 if v.co.z>.946 or not any(o.vertex_groups[g.group].name=='Pelvis' and g.weight>.8 for g in v.groups):continue
 t=min(1,(.946-v.co.z)/.17)
 u=t*t*(3-2*t)
 center=pelvis+forward*((v.co.z-.84)*.30)
 depth=(v.co-center).dot(forward)
 v.co-=forward*(u*depth*(.155 if depth<0 else .055))
 affected+=1
print('FITTED',affected)
assert affected>50
o.data.update()
# Broaden the transition in the articulated trouser knees, keeping existing cuff weights.
pants=bpy.data.objects['Pants']
for side in ['Left','Right']:
 thigh=pants.vertex_groups[side+'Hip'];shin=pants.vertex_groups[side+'Knee']
 for v in pants.data.vertices:
  w={g.group:g.weight for g in v.groups}
  a,b=w.get(thigh.index,0),w.get(shin.index,0)
  if a*b>0 and a+b>.96:
   f=a/(a+b)
   blend=.54*f+.46*(2/math.pi)*math.asin(math.sqrt(f))
   thigh.add([v.index],blend*(a+b),'REPLACE')
   shin.add([v.index],(1-blend)*(a+b),'REPLACE')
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
for marker in scene.timeline_markers:
 if marker.name in ['Prepare','Takeoff','Air','Land','Recover landing']:
  marker.frame=1+round(30*dict(zip(['Prepare','Takeoff','Air','Land','Recover landing'],[12.52,12.63,13.08,13.62,13.92]))[marker.name])
under=bpy.data.objects['Athlete – fitted underlayer']
bpy.ops.wm.save_as_mainfile(filepath=str(path/'masters/Supernova.blend'))
bpy.data.objects.remove(under,do_unlink=True)
for o in scene.objects:
 if o.type=='MESH':
  print('bounds',o.name,list(o.dimensions))
target=str(path/'lab/control/D.glb')
def export(target,animated):
 bpy.ops.export_scene.gltf(filepath=target,export_format='GLB',export_animations=animated,export_skins=True,export_rest_position_armature=True,export_yup=True,export_extras=False,export_materials='EXPORT',export_def_bones=False)
export(target,False)
export(str(path/'masters/Supernova-Motion.glb'),True)
