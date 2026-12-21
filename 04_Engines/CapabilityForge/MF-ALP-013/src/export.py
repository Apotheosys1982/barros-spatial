# Turn each absolute joint delta into a local animation in Blender bone space.
from mathutils import Quaternion
b.context.view_layer.update()
sc.render.fps=30
tracks=json.load(open('local/frames.json'))
sc.frame_start=1;sc.frame_end=len(tracks)
prev={}
for i,(factor,positions) in enumerate(tracks,1):
 matrices={}
 for name,j in joints.items():
  x,y,z,qx,qy,qz,qw=positions[name]
  pb=rig.pose.bones[name]
  rest=pb.bone.matrix_local
  mat=Quaternion((qw,qx,-qz,qy)).to_matrix().to_4x4()@rest
  mat.translation=(x,-z,y)
  matrices[name]=mat
  rel=rest.inverted()@mat if not pb.parent else rest.inverted()@pb.parent.bone.matrix_local@matrices[pb.parent.name].inverted()@mat
  pb.location=rel.translation
  quat=rel.to_quaternion()
  if name in prev and quat.dot(prev[name])<0:quat.negate()
  prev[name]=quat
  pb.rotation_mode='QUATERNION';pb.rotation_quaternion=quat
  pb.keyframe_insert('location',frame=i,group=name)
  pb.keyframe_insert('rotation_quaternion',frame=i,group=name)
 key.value=factor;key.keyframe_insert('value',frame=i)
for k,i in [('Cruise',1),('Carve',15),('Reverse',45),('Tuck',72),('Preload',86),('Weddle',104),('Landing',121),('Brake',145),('Indy',254)]:sc.timeline_markers.new(k,frame=i)
rig.animation_data.action.name='Supernova • Carve, Weddle and Indy'
sc.frame_set(1)
