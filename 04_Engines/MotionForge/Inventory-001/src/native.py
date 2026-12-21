import bpy as b,json,addon_utils
from pathlib import Path
C=b.context
S=C.scene
b.ops.object.select_all(action='SELECT')
b.ops.object.delete()
assert addon_utils.check('rigify')[1]
b.ops.mesh.primitive_grid_add(x_subdivisions=8,y_subdivisions=8)
mesh=C.object
g=mesh.vertex_groups.new(name='Test')
g.add([0],.75,'REPLACE')
assert g.weight(0)==.75
mesh.shape_key_add(name='Basis')
key=mesh.shape_key_add(name='Lift')
key.data[0].co.z=.2
key.value=.5
def z(obj,i):
 C.view_layer.update()
 return obj.evaluated_get(C.evaluated_depsgraph_get()).data.vertices[i].co.z
lift=z(mesh,0)
assert abs(lift-.1)<1e-4
tree=b.data.node_groups.new('Offset','GeometryNodeTree')
for d in ['INPUT','OUTPUT']:tree.interface.new_socket(name='Geometry',in_out=d,socket_type='NodeSocketGeometry')
a=tree.nodes.new('NodeGroupInput')
op=tree.nodes.new('GeometryNodeSetPosition')
op.inputs['Offset'].default_value=(0,0,.3)
out=tree.nodes.new('NodeGroupOutput')
tree.links.new(a.outputs[0],op.inputs[0])
tree.links.new(op.outputs[0],out.inputs[0])
mesh.modifiers.new('Offset','NODES').node_group=tree
offset=z(mesh,0)
assert abs(offset-.4)<1e-4
for f in (1,11):
 mesh.location.x=(f-1)/10
 mesh.keyframe_insert('location',frame=f)
ad=mesh.animation_data
act=ad.action
ad.action=None
track=ad.nla_tracks.new()
for shift in [1,11]:
 strip=track.strips.new("Play",shift,act)
 strip.action_slot=act.slots[0]
S.frame_end=21
def xpos(f):
 S.frame_set(f)
 return mesh.matrix_world.translation.x
xs=[xpos(i) for i in (1,6,10,12,16,20)]
print(xs)
assert xs[2]>xs[3] and xs[4]>xs[3]
assert b.ops.object.paths_calculate(display_type='RANGE',range='SCENE')=={'FINISHED'}
points=len(mesh.motion_path.points)
assert points>10
S.frame_set(1)
b.ops.mesh.primitive_grid_add(x_subdivisions=8,y_subdivisions=8)
cloth=C.object
cloth.modifiers.new('Gravity','CLOTH')
zs=[]
for i in range(1,7):
 S.frame_set(i)
 zs.append(z(cloth,5))
assert zs[-1]<zs[0]-.01
Path('proof/native.json').write_text(json.dumps(dict(shapeKeyZ=lift,geoNodesZ=offset,vertexGroup=g.weight(0),nlaStripPositions=xs,motionPathPoints=points,clothZ=zs),indent=2))
