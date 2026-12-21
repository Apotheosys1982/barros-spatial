import bpy,bmesh,json,collections
from pathlib import Path
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
assert 'FINISHED' in bpy.ops.import_scene.fbx(filepath=str(root/'archive/p2.fbx'))
results=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 m=o.data
 b=bmesh.new()
 b.from_mesh(m)
 d=dict(vertices=len(b.verts),polygons=len(b.faces),sides=dict(collections.Counter(len(f.verts) for f in b.faces)),uv=len(m.uv_layers),nonManifoldEdges=sum(not e.is_manifold for e in b.edges),tinyFaces=sum(f.calc_area()<1e-12 for f in b.faces),materials=len(m.materials),dimensions=list(o.dimensions))
 bmesh.ops.remove_doubles(b,verts=list(b.verts),dist=max(o.dimensions)*1e-6)
 d.update(afterVirtualWeldNonManifold=sum(not e.is_manifold for e in b.edges))
 results.append(d)
 b.free()
assert results
print(results)
(root/'inspection/quad.json').write_text(json.dumps(dict(meshes=results,textures=[list(i.size) for i in bpy.data.images]),indent=2))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(root/'inspection/p2-quads.blend'))
