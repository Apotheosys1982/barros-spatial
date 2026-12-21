import bpy,json
from pathlib import Path as P
bpy.ops.wm.open_mainfile(filepath=str(P('../MF-ALP-003/masters/Supernova.blend').resolve()))
o=bpy.data.objects['Jacket']
r=bpy.data.objects['MotionTargets']
stats={}
for g in o.vertex_groups:
 weights=[k.weight for v in o.data.vertices for k in v.groups if k.group==g.index and k.weight>.001]
 if weights:stats[g.name]=[len(weights),sum(w>.99 for w in weights)]
data=dict(name=o.name,verts=len(o.data.vertices),faces=len(o.data.polygons),weights=stats,modifiers=[[m.name,m.type,getattr(m,'use_deform_preserve_volume',None)] for m in o.modifiers],boneCount=len(r.data.bones),keys=o.data.shape_keys is not None)
P('proof/blender.json').write_text(json.dumps(data,indent=2));print(data)
