import bpy,math,json
from pathlib import Path as P
from mathutils import Matrix,Vector
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
result={}
convert=Matrix.Rotation(math.pi/2,4,'X')
for i,key in enumerate('P01 G01 G02 P02 P03 P04 P05 P06 P07 P08 P09 P10 I01'.split()):
 f=json.loads(P('proof/'+key+'-fit.json').read_text())
 bpy.ops.import_scene.gltf(filepath=str(P('masters/'+key+'.glb').resolve()))
 o,=[x for x in bpy.context.selected_objects if x.type=='MESH']
 o.name='Supernova • '+key
 frame=Matrix(f['basis']).to_4x4()@Matrix.Translation(-Vector(f['origin']))
 o.matrix_world=Matrix.Translation((i//4*2.6,i%4*2.7,0))@convert@frame@convert.inverted()@o.matrix_world
 o['pose_id']=key;o['space']='Aligned Tripo study, before runtime corrections'
 o['origin_snowboard']=f['origin']
 o.show_name=True
 bpy.context.view_layer.update()
 result[key]=dict(faces=len(o.data.polygons),dimensions=list(o.dimensions),materials=len(o.data.materials),uv=len(o.data.uv_layers))
 assert result[key]['uv'] and result[key]['materials']
 bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(P('masters/Supernova-Atlas.blend').resolve()))
P('proof/blender.json').write_text(json.dumps(result,indent=2))
