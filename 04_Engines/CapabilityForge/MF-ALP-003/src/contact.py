"""Check the fitted assembly in actual exported action poses, isolated Blender process."""
import bpy,json,math
from pathlib import Path
from mathutils.bvhtree import BVHTree
from mathutils import Vector
bpy.ops.wm.open_mainfile(filepath=str(Path('masters/Supernova.blend').resolve()))
scene=bpy.context.scene
mesh={o.name:o for o in scene.objects if o.type=='MESH' and not o.hide_render}
rig=bpy.data.objects['MotionTargets']
report={'method':'Triangle overlap pairs at the named timeline markers. Surface intersections at waist, collar, cuff, goggle strap and boot closures can be intentional. These counts are not penetration depths or a cloth clearance certificate.','poses':{}}
baseline={}
for marker in sorted(scene.timeline_markers,key=lambda m:m.frame):
 scene.frame_set(marker.frame)
 deps=bpy.context.evaluated_depsgraph_get()
 root=rig.pose.bones['BoardRoot'].matrix.inverted()
 row=report['poses'][marker.name]={'frame':marker.frame,'rigidDriftM':{},'deckSpaceZMm':{},'overlapPairs':{},'boundsM':{}}
 trees={}
 for name,o in mesh.items():
  eva=o.evaluated_get(deps);m=eva.data
  verts=[eva.matrix_world@v.co for v in m.vertices]
  m.calc_loop_triangles();triangles=[p.vertices[:] for p in m.loop_triangles]
  trees[name]=BVHTree.FromPolygons(verts,triangles,all_triangles=True)
  row['boundsM'][name]=[[min(v[i] for v in verts),max(v[i] for v in verts)] for i in range(3)]
  if name in ['Deck','Left Boot','Right Boot','Left Binding','Right Binding']:
   local=[root@v for v in verts]
   baseline.setdefault(name,local)
   row['rigidDriftM'][name]=max((a-b).length for a,b in zip(local,baseline[name]))
   row['deckSpaceZMm'][name]=[round(1000*fn(v.z for v in local),2) for fn in (min,max)]
 pairs=[('Pants','Jacket'),('Helmet','Goggles'),('Helmet','Jacket'),('Face and neck','Jacket')]
 for side in ['Left ','Right ']:
  pairs.extend([(side+'Glove','Jacket'),(side+'Boot',side+'Binding'),(side+'Boot','Pants'),(side+'Binding','Deck'),(side+'Glove','Pants'),(side+'Boot','Deck')])
 for a,b in pairs:row['overlapPairs'][a+' x '+b]=len(trees[a].overlap(trees[b]))
report['rigidPeakM']=max(max(v['rigidDriftM'].values()) for v in report['poses'].values())
Path('proof/contact.json').write_text(json.dumps(report,indent=2))
print('POSES',len(report['poses']),report['rigidPeakM'],report['poses']['Glide']['deckSpaceZMm'])
assert report['rigidPeakM']<1e-4 and len(report['poses'])==19
