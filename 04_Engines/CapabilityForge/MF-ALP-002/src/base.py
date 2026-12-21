"""Shared ALPINE rig and local component tools. Blender Z up, X across and +Y downhill."""
from pathlib import Path
import bpy, bmesh, math,json,sys,numpy as np,collections
from mathutils import Vector as V,Matrix
path=Path.cwd()
bpy.ops.wm.open_mainfile(filepath=str((path/'inputs/rig.blend').resolve()))
scene=bpy.context.scene
rig=bpy.data.objects['MotionTargets']
rig.data.pose_position='REST'
scene.frame_set(1)
P={b.name:b.head_local.copy() for b in rig.data.bones}
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
bpy.ops.object.select_all(action='DESELECT')
def trim(o,drop):
 b=bmesh.new();b.from_mesh(o.data)
 bmesh.ops.delete(b,geom=[v for v in b.verts if drop(v)],context='VERTS')
 b.to_mesh(o.data);b.free();o.data.update()
def active(o):
 bpy.ops.object.select_all(action='DESELECT')
 bpy.context.view_layer.objects.active=o;o.select_set(True)
def clear(o):
 active(o)
 if o.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
 for f in o.data.polygons:f.use_smooth=True
 o.data.update()
gear=bpy.data.objects['Supernova']
ids={v.index for v in gear.data.vertices if any(gear.vertex_groups[g.group].name=='BoardRoot' for g in v.groups)}
trim(gear,lambda v:v.index not in ids)
gear.name='Deck';m=gear.data
m.materials.clear();mat=bpy.data.materials.new('Snowboard');m.materials.append(mat)
mat.use_nodes=True
nt=mat.node_tree
bs=nt.nodes.get('Principled BSDF');bs.inputs['Roughness'].default_value=.32
tex=nt.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(path/'crops/deck-registered.png'));tex.extension='EXTEND'
nt.links.new(tex.outputs['Color'],bs.inputs['Base Color'])
uv=m.uv_layers.new()
for l in m.loops:
 x,y,z=m.vertices[l.vertex_index].co
 uv.data[l.index].uv=(.5+x/.287,.5+y/1.58)
for p in m.polygons:p.material_index=0
for a in list(m.color_attributes):m.color_attributes.remove(a)
def load(name,ang=90,mirror=False):
 old=set(bpy.data.objects)
 bpy.ops.import_scene.gltf(filepath=str(path/'local/small'/(name+'.glb')))
 bpy.context.view_layer.update()
 o,=[q for q in bpy.data.objects if q not in old and q.type=='MESH']
 o.name=name.title()
 m=o.data
 mat=m.materials[0]
 mat.name=name.title()
 m.transform(Matrix.Rotation(-math.radians(ang),4,'Z')@o.matrix_world)
 o.matrix_world.identity()
 if mirror:
  m.transform(Matrix.Diagonal((-1,1,1,1)));m.flip_normals()
 # Resolve co-located per-UV vertices into one vertex per seam, retaining UVs per loop.
 b=bmesh.new();b.from_mesh(m)
 bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=.000001)
 before=sum(not e.is_manifold for e in b.edges)
 boundaries=[e for e in b.edges if e.is_boundary]
 if boundaries:
  small=bmesh.ops.holes_fill(b,edges=boundaries,sides=5)['faces']
  if small:bmesh.ops.face_attribute_fill(b,faces=small,use_normals=True,use_data=True)
 print('seams',name,before,sum(not e.is_manifold for e in b.edges))
 b.to_mesh(m);b.free();m.update()
 clear(o)
 coords=np.array([v.co[:] for v in m.vertices])
 center=(coords.min(0)+coords.max(0))/2
 size=coords.max(0)-coords.min(0)
 print('source',name,ang,size,flush=True)
 for v in m.vertices:v.co=V(((v.co.x-center[0])/size[0],(center[1]-v.co.y)/size[1],.5+(v.co.z-center[2])/size[2]))
 # coordinates now lateral anatomical left, anterior, height. Destination bases implement world handedness
 for k in P:o.vertex_groups.new(name=k)
 o.parent=rig;o.modifiers.new('ALPINE','ARMATURE').object=rig
 return o
def pose(o,fn):
 for v in o.data.vertices:
  dest,w=fn(*v.co)
  v.co=dest
  weights=sorted([(n,k) for k,n in w.items() if n>1e-6],reverse=True)[:4]
  total=sum(n for n,k in weights)
  for n,k in weights:o.vertex_groups[k].add([v.index],n/total,'REPLACE')
 clear(o)
def frame(a):return V((math.cos(a),math.sin(a),0)),V((-math.sin(a),math.cos(a),0))
Z=V((0,0,1))
def mix(a,b,t):return a+(b-a)*t
def ease(a,b,x):
 t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
def curve(x,ps):
 for (a,p),(b,q) in zip(ps,ps[1:]):
  if x<=b:return mix(p,q,(x-a)/(b-a))
 return mix(p,q,(x-a)/(b-a))
def combine(a,b,t):
 p,w=a;q,u=b
 return mix(p,q,t),{k:w.get(k,0)*(1-t)+u.get(k,0)*t for k in w.keys()|u.keys()}
def finishSkin(o,iterations=3):
 # Smooth weights and positions near the articulated joints, welding only identical UV seam copies virtually.
 groups=collections.defaultdict(list);edges=collections.defaultdict(set)
 for v in o.data.vertices:groups[tuple(round(x,5) for x in v.co)].append(v.index)
 for e in o.data.edges:
  i,j=e.vertices;edges[i].add(j);edges[j].add(i)
 points=[v.co.copy() for v in o.data.vertices]
 weights=[{g.group:g.weight for g in v.groups} for v in o.data.vertices]
 for _ in range(iterations):
  pts=points.copy();wts=weights.copy()
  for ids in groups.values():
   i=ids[0];adj=set.union(*(edges[j] for j in ids))
   if not adj:continue
   a=weights[i]
   kk=set(a).union(*(weights[j].keys() for j in adj))
   if len(kk)==1 and len(ids)==1:continue
   w={k:.52*a.get(k,0)+.48*sum(weights[j].get(k,0) for j in adj)/len(adj) for k in kk}
   q=points[i].lerp(sum((points[j] for j in adj),V())/len(adj),.26)
   for j in ids:pts[j]=q;wts[j]=w
  points=pts;weights=wts
 for v,p,w in zip(o.data.vertices,points,weights):
  v.co=p
  for i in [a.group for a in v.groups]:o.vertex_groups[i].remove([v.index])
  items=sorted(w.items(),key=lambda p:-p[1])[:4]
  for i,x in items:
   if x>1e-6:o.vertex_groups[i].add([v.index],x/sum(n for _,n in items),'REPLACE')
 clear(o)
def torso(x,y,t,hood=False):
 a=.34+.485*ease(0,1,t)
 f,l=frame(a)
 c=mix(P['Pelvis'],P['Chest'],t)
 w=ease(.03,.96,t)
 if hood:
  c=mix(c,P['Neck']+Z*.063,ease(1,1.47,t))
 return c+l*x+f*y,{'Pelvis':1-w,'Chest':w}
def limb(side,h,dx,dy,arm):
 keys=('Shoulder','Elbow','Wrist') if arm else ('Hip','Knee','Ankle')
 a,b,c=[side+k for k in keys];t=ease(.34,.66,h)
 center=curve(h,[(0,P[c]),(.5,P[b]),(1,P[a])])
 axis=mix((P[b]-P[c]).normalized(),(P[a]-P[b]).normalized(),t).normalized()
 s=1 if side=='Left' else -1
 l=frame(.54 if arm else .22*s)[1]
 f=l.cross(axis).normalized();l=axis.cross(f).normalized()
 pos=center+dx*l+dy*f
 if arm:
  w=ease(.22,.78,h)
  return pos,{a:w,b:1-w}
 w=1-ease(.17,.34,h)
 f,l=frame(.29 if s==1 else -.16)
 cuff=P[c]+l*dx+f*dy+Z*(h*.77)
 return mix(pos,cuff,w),{a:t,b:(1-t)*(1-w),c:w}
def sleeves(o):
 # Use actual mesh connectivity to separate sleeve and bodice below the axilla.
 b=bmesh.new();b.from_mesh(o.data)
 remaining={v for v in b.verts if v.co.z<.456};labels={}
 while remaining:
  queue=[remaining.pop()];island=[]
  while queue:
   v=queue.pop();island.append(v)
   for edge in v.link_edges:
    u=edge.other_vert(v)
    if u in remaining:remaining.remove(u);queue.append(u)
  arm=abs(sum(v.co.x for v in island)/len(island))>.27
  for v in island:labels[tuple(v.co)]=float(arm)
 b.free()
 return lambda x,y,h:jacket(x,y,h,labels.get((x,y,h)))
def jacket(x,y,h,label):
 x-=.009
 s=1 if x>0 else -1
 side='Left' if s==1 else 'Right'
 t=curve(h,[(0,-.17),(.22,.2),(.70,1),(.81,1.18),(1,1.45)])
 hem=1-ease(.04,.33,h)
 core=torso(x*(1.012+.047*hem),(y-.015)*(.378+.071*hem),t,True)
 offset=curve(h,[(.04,.46),(.13,.435),(.28,.375),(.4,.32),(.64,.242),(.73,.205)])
 a=limb(side,curve(h,[(.097,0),(.345,.5),(.47,.75),(.705,1)]),(x-s*offset)*1.035,(y+.067)*.423,True)
 split=curve(h,[(0,.31),(.25,.247),(.40,.22),(.55,.181),(.74,.158)])
 span=.022+.062*ease(.435,.62,h)
 weight=ease(split-span,split+span,abs(x))*(1-ease(.61,.80,h))
 if label is not None:weight=mix(label,weight,ease(.405,.461,h))
 return combine(core,a,weight)
def pants(x,y,h):
 s=1 if x>0 else -1
 side='Left' if s==1 else 'Right'
 offset=curve(h,[(0,.333),(.22,.321),(.44,.277),(.64,.198),(.83,.165)])
 k=curve(h,[(0,.08),(.43,.50),(.83,1),(1,1.20)])
 a=limb(side,k,(x-s*offset)*.642,(y+.015*(1-h))*.315,False)
 waist=1-.19*ease(.74,.88,h)
 b=torso(x*.642*waist,(y-.081)*.265*waist,(h-.829)*2.09)
 return combine(a,b,ease(.584,.824,h))
def body(x,y,h):
 s=1 if x>0 else -1
 side='Left' if s==1 else 'Right'
 core=torso(x*.88,y*.237,(h-.53)/.258)
 if h<.58:
  a=limb(side,(h-.061)/.47,(x-s*(.223-.116*ease(.09,.5,h)))*.84,(y+.19*(1-ease(.2,.45,h)))*.238,False)
  core=combine(a,core,ease(.42,.55,h))
 if .38<h<.85:
  a=limb(side,(h-.528)/.253,(x-s*(.448-.228*(h-.53)/.25))*.852,y*.23,True)
  split=.29-.137*(h-.53)/.26
  d=.01+.055*ease(.64,.76,h)
  core=combine(core,a,ease(split-d,split+d,abs(x))*(1-ease(.718,.825,h)))
 f,l=frame(1.23)
 head=P['Head']+l*x*.89+f*(y+.04)*.262+Z*((h-.931)*1.79)
 return combine(core,(head,{'Head':1}),ease(.805,.882,h))
def cloth(o,rough):
 # Retain source maps and use a roughness floor for textile surfaces.
 for mat in o.data.materials:
  b=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
  for channel,value in [('Roughness',rough),('Metallic',0.)]:
   t=b.inputs[channel]
   for link in list(t.links):mat.node_tree.links.remove(link)
   t.default_value=value
  for n in mat.node_tree.nodes:
   if n.type=='NORMAL_MAP':n.inputs['Strength'].default_value=.67
def layers():
 bodyObj=load('body')
 pose(bodyObj,body);finishSkin(bodyObj,2)
 bodyObj.name='Athlete – fitted underlayer'
 # Keep an editable full skinned athlete. Cull occluded underlayers from the visible export.
 inner=bodyObj.copy();inner.data=bodyObj.data.copy();scene.collection.objects.link(inner)
 inner.name='Face and neck';bodyObj.hide_render=True;bodyObj.hide_set(True)
 trim(inner,lambda v:v.co.z<1.31 or abs(v.co.y-P['Head'].y)>.175 or v.co.z>1.599)
 mat=bpy.data.materials.new('Gaiter');mat.use_nodes=True
 mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.008,.013,.029,1)
 inner.data.materials.clear();inner.data.materials.append(mat)
 for name,fn in [('pants',pants),('jacket',jacket)]:
  o=load(name,270)
  pose(o,sleeves(o) if name=='jacket' else fn);finishSkin(o,4);cloth(o,.72 if name=='pants' else .585)
 return bodyObj
