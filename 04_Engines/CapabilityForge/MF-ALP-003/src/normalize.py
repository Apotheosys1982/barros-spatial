"""Move the Blender frame-one time origin to zero for direct playback with the runtime sampler."""
from pathlib import Path
import struct,json
file=Path('masters/Supernova-Motion.glb')
data=file.read_bytes()
size=struct.unpack_from('<I',data,12)[0]
doc=json.loads(data[20:20+size])
raw=bytearray(data[28+size:])
for k in set(x['input'] for x in doc['animations'][0]['samplers']):
 a=doc['accessors'][k]
 b=doc['bufferViews'][a['bufferView']]
 assert a['componentType']==5126 and a['type']=='SCALAR' and a['count'] in (481,2) and b.get('byteStride',4)==4
 start=b.get('byteOffset',0)+a.get('byteOffset',0)
 if a['min']==[0.0]:continue
 assert abs(a['min'][0]-1/30)<1e-7 and abs(a['max'][0]-481/30)<1e-6
 for i in range(a['count']):
  value=16*i/(a['count']-1)
  assert abs(struct.unpack_from('<f',raw,start+i*4)[0]-1/30-value)<.00001
  struct.pack_into('<f',raw,start+i*4,value)
 a.update(min=[0],max=[16])
h=json.dumps(doc,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
file.write_bytes(b'glTF'+struct.pack('<III',2,28+len(h)+len(raw),len(h))+b'JSON'+h+data[20+size:28+size]+raw)
