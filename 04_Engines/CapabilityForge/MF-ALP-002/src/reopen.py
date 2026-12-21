import bpy,json,hashlib,math
from pathlib import Path
from mathutils import Vector
p=Path.cwd()
bpy.ops.wm.open_mainfile(filepath=str(p/'masters/Supernova.blend'))
report={}
for i in json.loads((p/'proof/source-textures.json').read_text()):
 im=bpy.data.images[i['name']]
 assert hashlib.sha256(im.packed_file.data).hexdigest()==i['sha256']
report['verifiedPackedSources']=len([d for d in bpy.data.images if d.name.startswith('Source_')])
assert report['verifiedPackedSources']==24
sc=bpy.context.scene
rig=bpy.data.objects['MotionTargets']
kf=json.loads((p/'lab/control/motion.json').read_text())['frames']
report['bones']=len(rig.pose.bones)
report['worstDistanceM']=0
for i,frame in enumerate(kf,1):
 sc.frame_set(i)
 report['worstDistanceM']=max(report['worstDistanceM'],max((rig.pose.bones[k].head-Vector(pos)).length for k,pos in frame.items()))
report['frames']=len(kf)
assert report['worstDistanceM']<.0001
report['timeline']={m.name:m.frame for m in sc.timeline_markers}
sc.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
deck=bpy.data.objects['Deck']
deck.parent=None;deck.modifiers.clear();deck.vertex_groups.clear();deck.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(p/'masters/Snowboard.glb'),use_selection=True,export_format='GLB',export_animations=False)
(p/'proof/reopen.json').write_text(json.dumps(report,indent=2))
