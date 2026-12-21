from pathlib import Path
import bpy,json
data={}
root=Path.cwd()
for id in ['cat','sofa','house','quilt']:
 data[id]={}
 for suffix in ['blend','glb']:
  path=str(root/'trial'/(id+'.'+suffix))
  bpy.ops.wm.read_factory_settings(use_empty=True)
  if suffix=='glb':bpy.ops.import_scene.gltf(filepath=path)
  else:bpy.ops.wm.open_mainfile(filepath=path,load_ui=False,use_scripts=False)
  lost=[i.name for i in bpy.data.images if i.source=='FILE' and not i.packed_file and i.filepath and not Path(bpy.path.abspath(i.filepath)).exists()]
  result={'meshes':len(bpy.data.meshes),'images':len(bpy.data.images),'missing':lost,'bones':sum(len(a.bones) for a in bpy.data.armatures),'actions':len(bpy.data.actions)}
  print('CHECK',id,suffix,result)
  data[id][suffix]=result
  assert result['meshes'] and not lost
  if id=='cat':assert result['bones']==20 and result['actions']
(root/'proof/reopen.json').write_text(json.dumps(data,indent=2))
