"""Headless BlenderForge import check. No export, model modification or image rendering."""
import bpy,sys,hashlib,json,struct,math
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]).resolve(strict=True)
if src.suffix.lower()!='.glb' or src.stat().st_size>128*1024*1024: raise ValueError('Require a self-contained GLB under 128 MiB')
raw=src.read_bytes()
magic,version,size,n,kind=struct.unpack_from('<4sIII4s',raw)
if (magic,version,size,kind)!=(b'glTF',2,len(raw),b'JSON'):raise ValueError('Invalid glTF 2 container')
doc=json.loads(raw[20:20+n])
for item in doc.get('buffers',[])+doc.get('images',[]):
 if 'uri' in item: raise ValueError('Require embedded binary buffer views without external URIs')
report={'file':src.name,'sha256':hashlib.sha256(raw).hexdigest(),'bytes':size,'images':len(doc.get('images',[])),
 'animations':len(doc.get('animations',[])),'skins':len(doc.get('skins',[])),'meshes':[]}
del raw,doc
bpy.ops.wm.read_factory_settings(use_empty=True)
assert 'FINISHED' in bpy.ops.import_scene.gltf(filepath=str(src))
for ob in bpy.context.scene.objects:
 if ob.type!='MESH': continue
 m=ob.data
 assert len(m.polygons) and all(math.isfinite(c) for v in m.vertices for c in v.co)
 report['meshes'].append(dict(name=ob.name,vertices=len(m.vertices),triangles=sum(len(p.vertices)-2 for p in m.polygons),
             materials=[mat.name for mat in m.materials if mat],uvLayers=len(m.uv_layers),dimensions=list(ob.dimensions),
             hasRig=ob.find_armature() is not None))
assert report['meshes']
assert hashlib.sha256(src.read_bytes()).hexdigest()==report['sha256']
print('INSPECTION '+json.dumps(report))
