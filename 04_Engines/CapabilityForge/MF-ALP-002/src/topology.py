import bpy,bmesh,json,sys,numpy as np
from pathlib import Path
report={}
for file in Path('local/small').glob('*.glb'):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(file.resolve()))
 o=next(o for o in bpy.data.objects if o.type=='MESH')
 b=bmesh.new();b.from_mesh(o.data)
 d={'vertices':len(b.verts),'faces':len(b.faces),'uv':len(o.data.uv_layers),'zeroArea':sum(x.calc_area()<1e-12 for x in b.faces),'open':sum(e.is_boundary for e in b.edges)}
 bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=1e-6)
 d['afterSeamWeld']={'incidence':dict(__import__('collections').Counter(len(e.link_faces) for e in b.edges)),'vertices':len(b.verts),'edgesOtherThanTwoFaces':sum(not e.is_manifold for e in b.edges),'nonContiguous':sum(not e.is_contiguous for e in b.edges)}
 report[file.stem]=d;b.free()
Path('proof/topology.json').write_text(json.dumps(report,indent=2))
