"""Fit the photographed neural surface to the existing ALPINE rest skeleton. No generated body geometry."""
import bpy,bmesh,math,json
from mathutils import Vector as V
from pathlib import Path
root=Path(__file__).resolve().parent.parent
lab=root/'../../PerceptualForge/ALPINE'
out=root/'local/C'
bpy.ops.wm.open_mainfile(filepath=str(root/'inputs/rig.blend'))
scene=bpy.context.scene
rig=bpy.data.objects['MotionTargets']
rig.data.pose_position='REST'
scene.frame_set(1)
P={b.name:b.head_local.copy() for b in rig.data.bones}
gear=bpy.data.objects['Supernova']
gear.name='ALPINE • deck bindings boots'
def trim(obj,drop):
 bm=bmesh.new()
 bm.from_mesh(obj.data)
 bmesh.ops.delete(bm,geom=[v for v in bm.verts if drop(v)],context='VERTS')
 bm.to_mesh(obj.data);bm.free()
# Retain only rigid equipment from ALPINE. No prior body, head or garment faces.
keep={'BoardRoot','LeftBinding','RightBinding'}
assert all(v.groups for v in gear.data.vertices)
discard={v.index for v in gear.data.vertices if any(gear.vertex_groups[g.group].name not in keep for g in v.groups if g.weight>0)}
trim(gear,lambda v:v.index in discard)
assert max(v.co.z for v in gear.data.vertices)<.34
bpy.ops.import_scene.gltf(filepath=str(root/'inputs/previous.glb'))
obj=next(m for m in scene.objects if m.type=='MESH' and m!=gear)
obj.name='Supernova'
bpy.context.view_layer.update()
from mathutils import Matrix
obj.data.transform(Matrix.Rotation(-math.pi/2,4,"Z")@obj.matrix_world);obj.matrix_world.identity()
verts=obj.data.vertices
minZ=min(v.co.z for v in verts)
height=max(v.co.z for v in verts)-minZ
assert height>.95
# Remove scan shoe interiors obstructing the existing fitted binding/boot assembly.
trim(obj,lambda v:v.co.z<minZ+height*.09)
for k in P:obj.vertex_groups.new(name=k)
def mix(a,b,t):return a*(1-t)+b*t
def smooth(a,b,x):
 t=max(0,min(1,(x-a)/(b-a)))
 return t*t*(3-2*t)
def curve(h,points):
 for i in range(1,len(points)):
  t0,p0=points[i-1];t1,p1=points[i]
  if h<=t1 or i==len(points)-1:return mix(p0,p1,(h-t0)/(t1-t0))
def combine(a,b,t):
 p,w=a;q,u=b
 return mix(p,q,t),{k:w.get(k,0)*(1-t)+u.get(k,0)*t for k in w.keys()|u.keys()}
def frame(t):return V((math.cos(t),math.sin(t),0)),V((-math.sin(t),math.cos(t),0))
def body(x,h,z):
 angle=.43+.39*smooth(.43,.75,h)
 f,l=frame(angle)
 c=curve(h,[(.4,P['Pelvis']-V((0,0,.085))),(.458,P['Pelvis']),(.734,P['Chest']),(.807,P['Neck']-V((0,0,.026))),(.91,P['Head'])])
 p=c+l*(x*1.79)+f*(z+.016+.035*smooth(.6,.81,h))*1.82
 w=smooth(.5,.735,h)
 f,l=frame(1.23)
 skull=P['Head']+l*x*1.82+f*(z+.036)*1.82+V((0,0,(h-.918)*1.83))
 return combine((p,{'Pelvis':1-w,'Chest':w}),(skull,{'Head':1}),smooth(.803,.89,h))
def limb(x,h,z,s,arm):
 side='Left' if s==1 else 'Right'
 if arm:
  a,b,c=[side+i for i in ('Shoulder','Elbow','Wrist')]
  H,M,L=.735,.606,.473
  offset=curve(h,[(.39,.185),(.47,.191),(.56,.175),(.61,.157),(.68,.134),(.74,.114)])
  depth=curve(h,[(.397,.044),(.56,.003),(.72,-.035)])
  scale=1.74
 else:
  a,b,c=[side+i for i in ('Hip','Knee','Ankle')]
  H,M,L=.458,.258,.051
  offset=curve(h,[(.075,.101),(.16,.102),(.25,.091),(.36,.073),(.46,.061)])
  depth=curve(h,[(.07,.001),(.21,-.012),(.32,.002),(.45,-.011)])
  scale=1.76
 t=smooth(M-.062,M+.062,h)
 center=curve(h,[(L,P[c]),(M,P[b]),(H,P[a])])
 axis=mix((P[b]-P[c]).normalized(),(P[a]-P[b]).normalized(),t).normalized()
 _,l=frame(.53 if arm else .19)
 if not arm:l=frame(.17*s)[1]
 f=l.cross(axis).normalized()
 l=axis.cross(f).normalized()
 pos=center+(l*(x-s*offset)+f*(z-depth))*scale
 if arm:return pos,{a:t,b:1-t}
 bottom=1-smooth(.113,.197,h)
 # Seat the cuff in the existing boot at the binding, across the entire opening.
 shoeF,shoeL=frame(.29 if s==1 else -.16)
 cuff=P[c]+shoeL*((x-s*offset)*1.60)+shoeF*((z-depth)*1.46-.012)+V((0,0,.016+(h-.09)*1.65))
 pos=mix(pos,cuff,bottom)
 return pos,{a:t,b:(1-t)*(1-bottom),c:bottom}
for v in obj.data.vertices:
 x,y,h=v.co.x/height+.004,-v.co.y/height,(v.co.z-minZ)/height
 s=1 if x>0 else -1
 lat=abs(x)
 point=body(x,h,y)
 if h<.516:
  point=combine(point,limb(x,h,y,s,False),1-smooth(.386,.502,h))
 if .38<h<.83 and lat>.05:
  split=curve(h,[(.39,.151),(.485,.14),(.58,.121),(.63,.106),(.73,.084),(.81,.08)])
  width=.007+.046*smooth(.60,.71,h)
  t=smooth(split-width,split+width,lat)*(1-smooth(.681,.79,h))
  point=combine(point,limb(x,h,y,s,True),t)
 v.co=point[0]
 weights=sorted([(w,k) for k,w in point[1].items() if w>1e-5],reverse=True)[:4]
 total=sum(w for w,k in weights)
 for w,k in weights:obj.vertex_groups[k].add([v.index],w/total,'REPLACE')
# Average only coincident seam copies and immediate neighbours. Keep the registration fixed.
from collections import defaultdict
bypos=defaultdict(list)
for v in obj.data.vertices:bypos[tuple(round(c,5) for c in v.co)].append(v.index)
near=defaultdict(list)
for edge in obj.data.edges:
 i,j=edge.vertices
 near[i].append(j);near[j].append(i)
for iteration in range(3):
 coords=[v.co.copy() for v in obj.data.vertices]
 for ids in bypos.values():
  pos=coords[ids[0]]
  if pos.z<.24:continue
  nbs=[coords[j] for i in ids for j in near[i]]
  if nbs:
   q=pos.lerp(sum(nbs,V())/len(nbs),.44 if pos.z>=.77 else .3)
   for i in ids:obj.data.vertices[i].co=q
obj.parent=rig;obj.modifiers.new('Supernova Motion','ARMATURE').object=rig
bpy.context.view_layer.objects.active=obj
obj.select_set(True)
if obj.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
for poly in obj.data.polygons:poly.use_smooth=True
obj.data.update()
rig.data.pose_position='POSE';scene.frame_set(1)
bpy.context.view_layer.update()
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Supernova.blend'))
for mat in gear.data.materials:
 tree=mat.node_tree
 for link in list(tree.nodes.get('Principled BSDF').inputs['Base Color'].links):tree.links.remove(link)
bpy.ops.export_scene.gltf(filepath=str(out/'Supernova.glb'),export_format='GLB',export_animations=False,export_skins=True,export_rest_position_armature=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_extras=False,export_materials='EXPORT',export_def_bones=False)
(root/'proof/C-fit.json').write_text(json.dumps(dict(bodyFaces=len(obj.data.polygons),gearFaces=len(gear.data.polygons),bones=len(rig.data.bones),maxGearZ=max(v.co.z for v in gear.data.vertices),removedVertices=len(discard)),indent=2))
