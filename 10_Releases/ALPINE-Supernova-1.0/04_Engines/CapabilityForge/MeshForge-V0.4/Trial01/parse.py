import sys,struct,json,hashlib
from pathlib import Path
root=Path(__file__).parent
for src in sys.argv[1:]:
 p=Path(src)
 with p.open('rb') as f:
  assert struct.unpack('<4sII',f.read(12))==(b'glTF',2,p.stat().st_size)
  size,typ=struct.unpack('<I4s',f.read(8))
  assert typ==b'JSON'
  doc=json.loads(f.read(size))
  pos=f.tell()+8
  items=[a for m in doc['meshes'] for a in m['primitives']]
  tris=sum(doc['accessors'][a['indices']]['count']//3 for a in items)
  vertices=sum(doc['accessors'][a['attributes']['POSITION']]['count'] for a in items)
  out=dict(bytes=p.stat().st_size,sha256=hashlib.file_digest(f.seek(0) or f,'sha256').hexdigest(),triangles=tris,vertices=vertices,primitives=len(items),skins=len(doc.get('skins',[])),extensions=doc.get('extensionsUsed',[]),materials=len(doc['materials']),maps=[],attributes=list(items[0]['attributes']),channels=[list(m.get('pbrMetallicRoughness',{}))+[k for k in m if 'Texture' in k] for m in doc['materials'][:3]])
  for image in doc.get('images',[]):
   assert 'uri' not in image
   v=doc['bufferViews'][image['bufferView']]
   f.seek(pos+v.get('byteOffset',0))
   d=f.read(32)
   out['maps'].append([image['mimeType'],v['byteLength'],struct.unpack('>II',d[16:24]) if d[:4]==b'\x89PNG' else None])
  print(p.name,str(out)[:820])
  (root/'inspection'/(p.stem+'.json')).write_text(json.dumps(out,indent=2)+'\n')
