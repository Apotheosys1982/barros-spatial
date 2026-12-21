"""Offline postprocessing of four BARROS fixtures. Run from the BlenderForge root."""
import bpy, sys, time, json, math, bmesh
from mathutils import Vector, Matrix, kdtree
from pathlib import Path
from math import sin,cos,pi
C=bpy.context
O=bpy.ops.object
def select(objects):
 O.select_all(action='DESELECT')
 for o in objects:o.select_set(True)
 C.view_layer.objects.active=objects[0]
def meshlist():
 return sorted([o for o in C.scene.objects if o.type=='MESH'],key=lambda o:o.name)
def join(objs):
 select(objs)
 if len(objs)>1:O.join()
 return objs[0]
def apply(o,mod):
 select([o]);O.modifier_apply(modifier=mod.name)
def mod(o,kind):return o.modifiers.new(kind,kind)
def detached(o):
 m=o.matrix_world.copy();o.parent=None;o.matrix_world=m
def clean():
 for o in list(C.scene.objects):
  if o.type=='EMPTY':bpy.data.objects.remove(o,do_unlink=True)
def sofa():
 # The original frame provides placement, dimensions, and the four finishes.
 out=[]
 for i in range(14):
  source=bpy.data.objects['Mesh_'+str(i)]
  size=source.dimensions.copy()
  bpy.ops.mesh.primitive_cube_add(size=1)
  o=C.object;o.name='Panel_%02d'%i;o.dimensions=size
  O.transform_apply(location=False,rotation=False,scale=True)
  o.matrix_world=source.matrix_world.copy()
  o.data.materials.append(source.data.materials[0])
  bpy.data.objects.remove(source,do_unlink=True)
  b=mod(o,'BEVEL');b.width=([.05,.004,.13]+[.11,.113]*4+[.10,.10,.084])[i];b.segments=3
  apply(o,b)
  if i>=2:
   bm=bmesh.new();bm.from_mesh(o.data)
   # Split long panels twice before padding so the soft face catches light.
   for _ in range(2):
    edges=[e for e in bm.edges if e.calc_length()>.54]
    if edges:bmesh.ops.subdivide_edges(bm,edges=edges,cuts=1,use_grid_fill=True)
   for v in bm.verts:
    x,y,z=[a*2/s for a,s in zip(v.co,size)]
    if 3<=i<=10 and i%2:v.co.z+=.026*z*(1-x*x)*(1-y*y)
    if i in [4,6,8,10,13]:v.co.y+=.026*y*(1-x*x)*(1-z*z)
    if i==2:v.co.y+=.032*x*x
    if i in [11,12]:v.co.z+=.061*(y+.1)*(.5+.5*z)
   bm.to_mesh(o.data);bm.free()
  for p in o.data.polygons:p.use_smooth=True
  apply(o,mod(o,'WEIGHTED_NORMAL'))
  out.append(o)
 clean()
 n=sum(len(o.data.polygons) for o in out)
 o=join(out);o.name='Aether upholstered frame'
 return {'parts':len(out),'facesBeforeBatch':n}
def house():
 # Preserve the editable source hierarchy in the .blend before joining the export copy.
 parts=meshlist()
 for o in parts:detached(o)
 clean()
 module=join(parts);module.name='Lanternwood cottage'
 return {'pieces':len(parts),'slots':len(module.material_slots)}
def cat():
 animated=sorted([o for o in C.scene.objects if o.animation_data and o.animation_data.action],key=lambda o:int(o.name[1:].split('_')[0]))
 A=set(animated)
 def driver(o):
  while o and o not in A:o=o.parent
  return o
 poses=[]
 for i in range(31):
  C.scene.frame_set(i)
  poses.append({o:o.matrix_world.copy() for o in animated})
 C.scene.frame_set(0)
 arm=bpy.data.armatures.new('Frontier');rig=bpy.data.objects.new('Silver',arm)
 C.collection.objects.link(rig);select([rig]);O.mode_set(mode='EDIT')
 for obj in animated:
  bone=arm.edit_bones.new(obj.name);bone.head=poses[0][obj].translation
  bone.tail=bone.head+Vector((0,0,.05))
  par=driver(obj.parent)
  if par:bone.parent=arm.edit_bones[par.name]
 O.mode_set(mode='OBJECT')
 parts=meshlist()
 for o in parts:
  parent=driver(o)
  if not parent:parent=animated[0]
  detached(o)
  o.vertex_groups.new(name=parent.name).add(list(range(len(o.data.vertices))),1,'REPLACE')
 body=join(parts);body.name='Tabby'
 O.transform_apply(location=True,rotation=True,scale=True)
 body.parent=rig;mod(body,'ARMATURE').object=rig
 rest={o:arm.bones[o.name].matrix_local.copy() for o in animated}
 previous={}
 for f,world in enumerate(poses):
  desired={o:world[o]@poses[0][o].inverted()@rest[o] for o in animated}
  for obj in animated:
   pb=rig.pose.bones[obj.name];par=next((a for a in animated if pb.parent and a.name==pb.parent.name),None)
   basis=rest[obj].inverted()@(rest[par]@desired[par].inverted() if par else Matrix.Identity(4))@desired[obj]
   loc,rot,scale=basis.decompose()
   if obj in previous and previous[obj].dot(rot)<0:rot.negate()
   previous[obj]=rot.copy()
   pb.location=loc;pb.rotation_quaternion=rot;pb.scale=scale
   for path in ['location','rotation_quaternion','scale']:pb.keyframe_insert(data_path=path,frame=f)
 clean()
 rig.animation_data.action.name='FrontierStride'
 C.scene.frame_set(0)
 return {'bones':len(arm.bones),'poses':len(poses),'parts':len(parts)}
def quilt():
 # Relax the existing coverlet under gravity. Secure the top, transfer the
 # simulated offsets to the rolled hem and all four cords, then freeze.
 cloth=bpy.data.objects['Mesh_0'];parts=meshlist()
 for o in parts:detached(o)
 clean();cloth.name='Terracotta'
 start=[v.co.copy() for v in cloth.data.vertices]
 kd=kdtree.KDTree(len(start))
 pin=cloth.vertex_groups.new(name='Mattress')
 for i,v in enumerate(start):
  kd.insert(v,i)
  weight=max(0,min(1,(v.z-.56)*20))
  if weight:pin.add([i],weight,'REPLACE')
 kd.balance()
 bpy.ops.mesh.primitive_cube_add(size=1,location=(0,-1.107,.289))
 mattress=C.object;mattress.name='Mattress collision';mattress.dimensions=(1.543,1.966,.578)
 O.transform_apply(location=False,rotation=False,scale=True)
 bevel=mod(mattress,'BEVEL');bevel.width=.085;bevel.segments=4;apply(mattress,bevel)
 mod(mattress,'COLLISION')
 sim=mod(cloth,'CLOTH');sim.settings.quality=5;sim.settings.mass=.28
 sim.settings.vertex_group_mass=pin.name;sim.settings.bending_stiffness=.45
 sim.collision_settings.distance_min=.007
 sim.point_cache.frame_start=1;sim.point_cache.frame_end=10
 C.scene.frame_start=1;C.scene.frame_end=10
 for f in range(1,11):
  C.scene.frame_set(f);C.view_layer.update()
 apply(cloth,sim)
 bpy.data.objects.remove(mattress,do_unlink=True)
 delta=[v.co-start[i] for i,v in enumerate(cloth.data.vertices)]
 for o in parts:
  if o==cloth:continue
  for v in o.data.vertices:
   matches=kd.find_n(v.co,4)
   wt=[1/(d+.001)**2 for pt,i,d in matches]
   v.co+=sum((delta[i]*w for (_,i,_),w in zip(matches,wt)),Vector())/sum(wt)
 for o in parts:
  if o.data.has_custom_normals:
   select([o]);bpy.ops.mesh.customdata_custom_splitnormals_clear()
  for poly in o.data.polygons:poly.use_smooth=True
  o.data.update()
 max_move=max(v.length for v in delta)
 moved=sum(1 for v in delta if v.length>.001)
 assert .001<max_move<.30 and moved>100,(max_move,moved)
 return {'steps':10,'maxDisplacementM':max_move,'verticesOver1mm':moved,'hems':5}
def run(id,folder):
 start=time.perf_counter()
 bpy.ops.wm.read_factory_settings(use_empty=True)
 s=C.scene;s.render.fps=30;s.frame_start=0;s.frame_end=30
 bpy.ops.import_scene.gltf(filepath=str((Path('base')/(id+'.glb')).resolve()))
 s.frame_set(0);C.view_layer.update()
 t=time.perf_counter()
 if id=='house':bpy.ops.wm.save_as_mainfile(filepath=str(folder/'house.blend'))
 stats=globals()[id]()
 if id!='house':bpy.ops.wm.save_as_mainfile(filepath=str(folder/(id+'.blend')))
 m=time.perf_counter()
 out=folder/(id+'.glb')
 bpy.ops.export_scene.gltf(filepath=str(out),export_format='GLB',export_animations=id=='cat',export_animation_mode='SCENE',export_frame_range=True,export_force_sampling=True,export_apply=True,export_yup=True,export_extras=False,export_image_format='AUTO')
 if id=='house':
  # Restore the game sampler after the Blender exporter normalizes texture filters.
  import struct
  data=out.read_bytes()
  size=struct.unpack_from('<I',data,12)[0]
  meta=json.loads(data[20:20+size])
  src=Path('base/house.glb').read_bytes()
  original=json.loads(src[20:20+struct.unpack_from('<I',src,12)[0]])
  assert all(s==original['samplers'][0] for s in original['samplers'])
  meta['samplers']=[original['samplers'][0] for _ in meta['samplers']]
  chunk=json.dumps(meta,separators=(',',':')).encode()
  chunk+=b' '*(-len(chunk)%4)
  result=struct.pack('<I',len(chunk))+b'JSON'+chunk+data[20+size:]
  out.write_bytes(data[:8]+struct.pack('<I',len(result)+12)+result)
 finish=time.perf_counter()
 stats.update(importMs=(t-start)*1000,recipeAndSaveMs=(m-t)*1000,exportMs=(finish-m)*1000,totalMs=(finish-start)*1000,bytes=out.stat().st_size)
 print('RESULT',id,stats,flush=True)
 (folder/(id+'.json')).write_text(json.dumps(stats,indent=2))
args=sys.argv[sys.argv.index('--')+1:]
folder=Path(args[0]).resolve()
for key in (args[1:] or ['sofa','cat','house','quilt']):run(key,folder)
