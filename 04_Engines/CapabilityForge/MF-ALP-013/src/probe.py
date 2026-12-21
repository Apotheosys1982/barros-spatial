import bpy as b,pathlib,json
f=next(pathlib.Path('../../MotionForge/Inventory-001/local/Q2').rglob('Mannequin_F.glb'))
b.ops.import_scene.gltf(filepath=str(f.resolve()))
a=next(o for o in b.data.objects if o.type=='ARMATURE')
j={bone.name:[round(x,4) for x in a.matrix_world@bone.head_local] for bone in a.data.bones}
json.dump(dict(joints=j,meshes=[len(o.data.vertices) for o in a.children if o.type=='MESH']),open('proof/mannequin.json','w'),indent=1)
print({k:v for k,v in j.items() if 'finger' not in k and ('_l' not in k and '_r' not in k or any(n in k for n in ['arm_l','hand_l','calf_l','thigh_l','foot_l']))})
