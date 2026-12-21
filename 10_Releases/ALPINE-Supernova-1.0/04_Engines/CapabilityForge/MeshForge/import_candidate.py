"""Read an ML result and create a separate inspectable studio project. Keep topology and materials."""
import sys,bpy,bmesh,json,math,hashlib
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]).resolve(strict=True)
assert src.name=='Supernova.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(src))
objects=[o for o in bpy.context.scene.objects if o.type=='MESH']
assert len(objects)==1
obj=objects[0];obj.name='Supernova'
bpy.context.view_layer.update()
m=obj.data
bm=bmesh.new()
bm.from_mesh(m)
stats={'sha256':hashlib.sha256(src.read_bytes()).hexdigest(),'blender':bpy.app.version_string,'vertices':len(m.vertices),'polygons':len(m.polygons),'triangles':sum(len(p.vertices)-2 for p in m.polygons),'materials':[mat.name for mat in m.materials],'uv':len(m.uv_layers),'dimensions':list(obj.dimensions),'rig':obj.find_armature() is not None,'splitEdges':sum(e.is_boundary for e in bm.edges)}
bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001)
stats.update(virtualWeldVertices=len(bm.verts),nonmanifoldAfterVirtualWeld=sum(not e.is_manifold for e in bm.edges),looseVertices=sum(not v.link_faces for v in bm.verts))
bm.free()
stats['textures']=[list(node.image.size) for mat in m.materials for node in mat.node_tree.nodes if node.type=='TEX_IMAGE' and node.image]
assert stats['uv']>0 and stats['textures'] and all(math.isfinite(c) for v in m.vertices for c in v.co)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  space=area.spaces.active
  space.shading.type='SOLID';space.shading.color_type='TEXTURE';space.shading.light='FLAT'
  space.overlay.show_overlays=False
  import mathutils
  space.region_3d.view_rotation=mathutils.Vector((0,1,0)).to_track_quat('-Z','Y')
  space.region_3d.view_location=obj.matrix_world @ (sum((mathutils.Vector(c) for c in obj.bound_box),mathutils.Vector())/8)
  space.region_3d.view_distance=2.1*max(obj.dimensions)
  space.region_3d.view_perspective='ORTHO'
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(src.with_suffix('.blend')))
(src.parent/'import.json').write_text(json.dumps(stats,indent=2))
print(stats)
