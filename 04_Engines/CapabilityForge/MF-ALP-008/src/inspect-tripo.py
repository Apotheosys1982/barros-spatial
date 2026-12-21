from pathlib import Path as P
import bpy,math,json
bpy.ops.wm.read_factory_settings(use_empty=True)
directory=P.cwd()
fits=json.loads(P('lab/src/alignment.json').read_text())
result={}
for key,base in [('triple','Three'),('pair','Two')]:
 f=fits[key]
 bpy.ops.import_scene.gltf(filepath=str(directory/f'masters/{base}.glb'))
 o=next(x for x in bpy.context.selected_objects if x.type=='MESH')
 o.name='Weddle • '+base+' views'
 from mathutils import Matrix,Vector
 c=f['center']
 o.matrix_world=Matrix.Rotation(.20,4,'X')@Matrix.Rotation(f['yaw'],4,'Z')@Matrix.Scale(f['scale'],4)@Matrix.Translation(Vector((-c[0],c[2],-c[1])))@o.matrix_world
 if key=='pair':o.location.y-=2.2
 result[key]=dict(dimensions=list(o.dimensions),faces=len(o.data.polygons),materials=len(o.data.materials))
 bpy.ops.object.select_all(action='DESELECT')
a=bpy.data.images.load(str(directory/'art/sleeve.png'));a.name='Reference only • shoulder and wrist';a.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(directory/'masters/Tripo-Study.blend'))
P('proof/inspection.json').write_text(json.dumps(result,indent=2))
