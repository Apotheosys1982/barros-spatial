"""Import an archive to isolated Blender scene, keep mesh intact, capture matched inspection views."""
import bpy,sys,json,numpy as np,math
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
src=Path(args[0]).resolve()
out=Path(__file__).resolve().parent/'inspection'
name=src.stem
bpy.ops.wm.read_factory_settings(use_empty=True)
assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(src))
scene=bpy.context.scene
bpy.context.view_layer.update()
obs=[o for o in scene.objects if o.type=='MESH']
boxes=np.array([list(o.matrix_world@Vector(p)) for o in obs for p in o.bound_box])
origin=Vector((boxes.min(0)+boxes.max(0))*.5)
extent=boxes.max(0)-boxes.min(0)
H=float(extent[2])
rep={'bounds':extent.tolist(),'textures':[list(i.size) for i in bpy.data.images if i.size[0]],'materials':len(bpy.data.materials),'blender':bpy.app.version_string,'meshes':[]}
for o in obs:
 m=o.data
 v=np.empty(len(m.vertices)*3,dtype='f')
 m.vertices.foreach_get('co',v)
 assert np.isfinite(v).all()
 rep['meshes'].append({'uv':len(m.uv_layers),'vertices':len(m.vertices),'faces':len(m.polygons),'finite':True})
print(str(rep)[:500],flush=True)
(out/(name+'-import.json')).write_text(json.dumps(rep,indent=2))
if name!='Supernova' and not (out/(name+'.blend')).exists():
 bpy.ops.file.pack_all()
 bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+'.blend')),compress=False)
# Matched neutral studio. Identical ortho scale and lights relative to subject height.
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.use_denoising=True
scene.cycles.max_bounces=1
scene.render.film_transparent=True
scene.render.image_settings.file_format='PNG'
scene.view_settings.view_transform='Standard'
scene.world=bpy.data.worlds.new('Ambient')
scene.world.color=(.65,.70,.78)
scene.render.resolution_percentage=100
scene.render.resolution_x=440
scene.render.resolution_y=770
def aim(o,target):
 o.rotation_euler=(target-o.location).to_track_quat('-Z','Y').to_euler()
from mathutils import Matrix
R=Matrix.Rotation(math.radians(float(args[1])),3,'Z')
for x,y,z,e in [(-1,-1.6,1.5,53),(1,-.85,.35,18),(.25,.9,1.2,37)]:
 bpy.ops.object.light_add(type='AREA',location=origin+(R@Vector((x,y,z)))*H)
 l=bpy.context.object
 l.data.energy=H*H*e
 l.data.shape='DISK'
 l.data.size=1.15*H
 aim(l,origin)
bpy.ops.object.camera_add()
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=H*1.06
cam.data.clip_start=.001
cam.data.clip_end=1000
scene.render.use_persistent_data=True
for view,deg in [('front',0),('rear',180),('side',90),('oblique',36)]:
 a=math.radians(deg+float(args[1]))
 cam.location=origin+Vector((math.sin(a),-math.cos(a),0))*H*2
 aim(cam,origin)
 scene.render.filepath=str(out/(name+'-'+view+'.png'))
 bpy.ops.render.render(write_still=True)
