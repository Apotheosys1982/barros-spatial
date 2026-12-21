"""Run in isolated Blender. Cross-check the saved animated study without modifying it."""
from pathlib import Path
import bpy, hashlib, json, numpy as np
root=Path(__file__).resolve().parent
file=root/'trial/control/Supernova.blend'
before=hashlib.sha256(file.read_bytes()).hexdigest()
bpy.ops.wm.open_mainfile(filepath=str(file))
s=bpy.context.scene
obj=bpy.data.objects['Supernova']
rig=bpy.data.objects['MotionTargets']
assert obj.find_armature()==rig and len(rig.data.bones)==24 and rig.animation_data.action
assert len([o for o in s.objects if o.type=='MESH'])==2
colors=[list(im.size) for im in bpy.data.images if im.packed_file]
assert [1024,1024] in colors
assert s.frame_end>s.frame_start
out=dict(sha256=before,vertices=len(obj.data.vertices),polygons=len(obj.data.polygons),
         materials=[m.name for m in obj.data.materials],textures=colors,rig=rig.name,
         bones=len(rig.data.bones),fps=s.render.fps/s.render.fps_base,start=s.frame_start,end=s.frame_end)
buf=np.zeros(3*len(obj.data.vertices),dtype=np.float32)
moving=0
for i in range(s.frame_start,s.frame_end+1):
    s.frame_set(i)
    verts=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.vertices
    assert len(verts)*3==len(buf)
    verts.foreach_get('co',buf)
    assert np.isfinite(buf).all()
    if i==s.frame_start: rest=buf.copy()
    if np.max(np.abs(buf-rest))>0.01:moving+=1
assert moving>0 and hashlib.sha256(file.read_bytes()).hexdigest()==before
out.update(framesMovingOver1cm=moving,finite=True,unchanged=True)
(root/'proof/inspection.json').write_text(json.dumps(out,indent=2))
print(out)
