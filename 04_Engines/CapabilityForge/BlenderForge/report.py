import json,hashlib,struct,statistics,math
from pathlib import Path as P
def read(p):return json.loads(P(p).read_text())
def digest(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def glb(p):
 raw=P(p).read_bytes()
 n=struct.unpack_from('<I',raw,12)[0]
 assert raw[:4]==b'glTF' and struct.unpack_from('<I',raw,8)[0]==len(raw)
 return json.loads(raw[20:20+n]),raw[n+28:]
def images(p):
 m,b=glb(p)
 def key(img):
  v=m['bufferViews'][img['bufferView']]
  i=v.get('byteOffset',0)
  return hashlib.sha256(b[i:i+v['byteLength']]).hexdigest()
 return sorted(map(key,m.get('images',[])))
def compare(i):
 f='trial/'+i+'.glb';g='rerun/'+i+'.glb'
 a,u=glb(f);b,v=glb(g)
 if digest(f)==digest(g):return {'sameBytes':True}
 assert a==b and len(u)==len(v)
 fields={}
 for part in a['meshes']:
  for prim in part['primitives']:
   for k,j in {**prim['attributes'],'index':prim['indices']}.items():
    acc=a['accessors'][j];ref=a['bufferViews'][acc['bufferView']]
    start=ref.get('byteOffset',0);end=start+ref['byteLength']
    if u[start:end]!=v[start:end]:
     assert k=='TEXCOORD_0' and acc['componentType']==5126
     err=max(abs(x[0]-y[0]) for x,y in zip(struct.iter_unpack('<f',u[start:end]),struct.iter_unpack('<f',v[start:end])))
     assert err<=1e-6
     fields[k]=max(err,fields.get(k,0))
 return {'sameBytes':False,'maxDelta':fields}
data=read('proof/runtime.json');geom=read('proof/geometry.json')
assert len(data['log'])==24 and not data['errors']
jobs=sorted({r['job'] for r in data['log']})
bench={}
def p95(a):return sorted(a)[math.ceil(.95*len(a))-1]
for job in jobs:
 rows=[r for r in data['log'] if r['job']==job]
 assert len(rows)==2 and all(r['width']==1280 and r['height']==720 and len(r['frames'])==90 for r in rows)
 frames=sum([r['frames'] for r in rows],[]);cpu=sum([r['cpu'] for r in rows],[])
 assert rows[0]['calls']==rows[1]['calls']
 bench[job]=dict(fps=1000/statistics.mean(frames),median=statistics.median(frames),p95=p95(frames),cpuMedian=statistics.median(cpu),calls=rows[0]['calls']-next(r['calls'] for r in data['log'] if r['job']=='empty'),bytes=0 if job=='empty' else P(job+'.glb').stat().st_size)
print('job,bytes,added draws,fps,p95,cpu median')
for job,b in bench.items():print(job,b['bytes'],b['calls'],round(b['fps'],2),round(b['p95'],2),b['cpuMedian'])
checks={}
for i in [*geom,'sculta']:
 checks[i]=compare(i)
 if i!='sculta':
  before=images('base/'+i+'.glb');after=images('trial/'+i+'.glb')
  checks[i].update(textureFiles=len(before),matchedImageHashes=before==after)
  assert geom[i]['trial']['materials']==geom[i]['base']['materials']
assert all(s['magFilter']==9728 for s in glb('trial/house.glb')[0]['samplers'])
assert geom['sofa']['trial']['tris']<geom['sofa']['base']['tris']
assert geom['cat']['trial']['bones']==20
assert read('trial/quilt.json')['verticesOver1mm']>100
assert all(x['watertight'] and x['consistent_winding'] and not x['non_manifold_edges'] for x in read('trial/sculta.json')['parts'].values())
samples=geom['cat']['samples']
assert len(samples)==30 and all(s['n']==20 and s['max']<1e-5 for s in samples)
checks['cat']['maxJointDeltaM']=max(s['max'] for s in samples)
checks['cat']['maxBoundsDeltaM']=max(abs(x-y) for s in samples for x,y in zip(*s['bounds']))
print(checks)
P('proof/summary.json').write_text(json.dumps(dict(bench=bench,replay=checks,agentCredits=None,authorTimeSaved=None),indent=2))
