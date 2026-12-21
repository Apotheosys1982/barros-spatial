import bpy,numpy as np
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
def zup(p):return np.ascontiguousarray(p[:,[0,2,1]]*[1,-1,1],np.float32)
for path in sorted(Path('local').glob('???.npz')):
 k=path.stem
 a=np.load(path)
 p,t,uv=a['p'],a['t'],a['uv']
 m=bpy.data.meshes.new(k)
 m.from_pydata(zup(p).tolist(),[],t.tolist())
 m.update()
 indices=np.empty(len(m.loops),np.int32)
 m.loops.foreach_get('vertex_index',indices)
 uv[:,1]=1-uv[:,1]
 m.uv_layers.new(name='Tripo').data.foreach_set('uv',uv[indices].flatten())
 m.polygons.foreach_set('use_smooth',np.ones(len(t),bool))
 mat=bpy.data.materials.new(k+' | Source PBR')
 mat.use_nodes=True
 nodes=mat.node_tree.nodes;link=mat.node_tree.links.new
 shader=nodes.get('Principled BSDF')
 for j,suffix in enumerate(['jpg','jpg','png']):
  tex=nodes.new('ShaderNodeTexImage');tex.location=(-720,320-360*j)
  im=bpy.data.images.load(str(Path(f'local/{k}-{j}.{suffix}').absolute()))
  im.pack();tex.image=im
  if j:im.colorspace_settings.name='Non-Color'
  if j==0:link(tex.outputs[0],shader.inputs['Base Color'])
  if j==1:
   sep=nodes.new('ShaderNodeSeparateColor');sep.location=(-360,-40);link(tex.outputs[0],sep.inputs[0])
   link(sep.outputs[1],shader.inputs['Roughness']);link(sep.outputs[2],shader.inputs['Metallic'])
  if j==2:
   nm=nodes.new('ShaderNodeNormalMap');nm.location=(-360,-390)
   link(tex.outputs[0],nm.inputs['Color']);link(nm.outputs[0],shader.inputs['Normal'])
 m.materials.append(mat)
 ob=bpy.data.objects.new(k+' | '+('Weddle master' if k=='P06' else 'Identity'),m)
 scene.collection.objects.link(ob)
 ob.shape_key_add(name='PA10 registered')
 if k!='P06':
  for title,delta in zip(['01 Proportions','02 Garment ease','03 Equipment fit'],a['fields']):
   key=ob.shape_key_add(name=title,from_mix=False)
   key.data.foreach_set('co',zup(p+delta).ravel());key.value=1.
 bpy.context.view_layer.update()
 evaluated=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
 q=np.empty_like(p,dtype='f');evaluated.vertices.foreach_get('co',q.ravel())
 q=q[:,[0,2,1]]*[1,1,-1]
 assert abs(q-(p+a['fields'].sum(0))).max()<.000002
 np.save('local/'+k+'.npy',q)
 ob.hide_set(k!='P06');ob.hide_render=k!='P06'
 if k=='P06':ob.select_set(True);bpy.context.view_layer.objects.active=ob
 print('Evaluated',k,len(q),flush=True)
for area in bpy.context.screen.areas:
 if area.type=='VIEW_3D':
  area.spaces.active.region_3d.view_location=(0,0,.74)
  area.spaces.active.region_3d.view_distance=2.95
  area.spaces.active.shading.color_type='TEXTURE'
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Supernova-Identity.blend').absolute()),compress=True)
