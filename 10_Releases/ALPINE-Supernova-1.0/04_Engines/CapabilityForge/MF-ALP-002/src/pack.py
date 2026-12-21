# Keep an exact copy of source maps in the editable file, outside game exports.
import hashlib
report=[]
out=path/'local/full'
out.mkdir(exist_ok=True)
for glb in sorted((path/'archive').glob('*.glb')):
 with glb.open('rb') as blob:
  blob.seek(12);n=int.from_bytes(blob.read(4),'little');blob.read(4)
  doc=json.loads(blob.read(n))
  for img in doc['images']:
   r=doc['bufferViews'][img['bufferView']]
   assert not r.get('buffer',0) and not r.get('extensions')
   blob.seek(n+28+r['byteOffset']);data=blob.read(r['byteLength'])
   key='Source_'+glb.stem+'_'+img['name'].split('_')[0]
   file=out/(key+('.png' if img['mimeType']=='image/png' else '.jpg'))
   file.write_bytes(data)
   im=bpy.data.images.load(str(file));im.name=key;im.use_fake_user=True
   if 'Color' not in key:im.colorspace_settings.name='Non-Color'
   im.pack();assert im.packed_file.size==len(data)
   report.append(dict(name=key,size=len(data),sha256=hashlib.sha256(data).hexdigest()))
(path/'proof/source-textures.json').write_text(json.dumps(report,indent=2))
