import bpy as b, numpy as np, json,math,random
from mathutils import Vector,Matrix
from pathlib import Path as P
sc=b.context.scene
b.ops.object.select_all(action='SELECT');b.ops.object.delete()
def load(id):
 before=set(sc.objects)
 b.ops.import_scene.gltf(filepath=str(P('local/small/'+id+'.glb').resolve()))
 o=next(o for o in sc.objects if o not in before and o.type=='MESH')
 m=o.matrix_world.copy()
 o.parent=None;o.matrix_world=Matrix.Identity(4);o.data.transform(m)
 o.name=id
 return o
def coords(o):
 v=np.empty(len(o.data.vertices)*3,'f')
 o.data.vertices.foreach_get('co',v)
 return v.reshape(-1,3)
def setv(o,a):
 o.data.vertices.foreach_set('co',np.ascontiguousarray(a,'f').flatten())
 o.data.update()
def contour(o):
 a=coords(o)
 print(o.name,'bounds',a.min(0),a.max(0))
 a=(a-a.min(0))/np.ptp(a[:,2])
 a[:,:2]-=a[:,:2].max(0)/2
 for h in np.arange(.025,1,.05):
  v=a[abs(a[:,2]-h)<.014]
  if not len(v):continue
  print(round(h,2),' '.join(str(round(float(k),3)) for k in [*v.min(0)[:2],*v.max(0)[:2],*np.mean(v[:,:2],axis=0)]))
