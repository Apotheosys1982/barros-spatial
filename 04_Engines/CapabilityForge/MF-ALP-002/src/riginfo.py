import bpy,collections
bpy.ops.wm.open_mainfile(filepath=str(__import__('pathlib').Path('inputs/rig.blend').resolve()))
r=bpy.data.objects['MotionTargets']
for b in r.data.bones:print(b.name,*[round(v,3) for v in b.head_local])
o=bpy.data.objects['Supernova']
print([m.name for m in o.data.materials],o.data.uv_layers.keys(),o.data.color_attributes.keys())
for g in ['BoardRoot','LeftBinding','RightBinding']:
 data=[v for v in o.data.vertices if any(o.vertex_groups[w.group].name==g for w in v.groups)]
 print(g,len(data),[(round(min(v.co[i] for v in data),4),round(max(v.co[i] for v in data),4)) for i in range(3)])
print('actions',[(x.name,list(x.frame_range)) for x in bpy.data.actions][:5])
