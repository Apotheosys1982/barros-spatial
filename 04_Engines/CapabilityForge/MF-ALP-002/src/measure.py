from pathlib import Path
import json,struct,sys,hashlib
def describe(path):
 with open(path,'rb') as f:
  magic,version,n,l,typ=struct.unpack('<4sIIII',f.read(20))
  assert magic==b'glTF' and version==2 and path.stat().st_size==n
  d=json.loads(f.read(l))
  assert not any('uri' in b for b in d.get('images',[])+d['buffers'])
  tris=sum(d['accessors'][q['indices']]['count']//3 for m in d['meshes'] for q in m['primitives'])
  f.seek(0)
  return dict(sha256=hashlib.file_digest(f,'sha256').hexdigest(),size=n,triangles=tris,skinCount=len(d.get('skins',[])),skeletons=[len(k['joints']) for k in d.get('skins',[])],maps=len(d.get('images',[])),parts=[m.get('name','') for m in d['materials']],animations=[a.get('name','') for a in d.get('animations',[])])
if __name__=='__main__':
 data={s:describe(Path(s)) for s in sys.argv[1:]}
 Path('proof/geometry.json').write_text(json.dumps(data,indent=2))
 for name,d in data.items():print(name,d['triangles'],d['skeletons'],d['maps'],d['animations'])
