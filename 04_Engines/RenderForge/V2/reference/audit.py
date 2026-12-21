"""Cross-check what made it to the tracer and what the blind perturbations changed."""
from pathlib import Path
import argparse, json, hashlib, os
from collections import Counter
os.chdir(Path(__file__).parent)
load=lambda p:json.loads(Path(p).read_text())
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
parser=argparse.ArgumentParser()
parser.add_argument('--source',default='../Solace-V2.html')
args=parser.parse_args()
frozen=sha(args.source)
assert sha('holdout.lock')==Path('holdout.sha').read_text().split()[0]
conditions=load('holdout.json')
assert conditions==json.loads(Path('holdout.lock').read_text().replace(',.52,',',0.52,'))
base=load('lounge-snapshot.json')
nodes=lambda s:{m['id']:m['list'] for m in s['meshes']}
sun=lambda s:next(m['intensity'] for m in s['lights'] if m['type']=='DirectionalLight')
out={'build':frozen,'by_assembly':Counter(m['assembly'] for m in base['meshes']), 'shots':[]}
for suite,entries in [('development',load('suite.json')['development']),('holdout',conditions['conditions'])]:
 grouped=load(suite+'-results.json')
 assert set(i['id'] for i in grouped)==set(i['id'] for i in entries)
 for e in entries:
  n=e['id']
  scene=load(n+'-snapshot.json')
  p=load(n+'-path.json')
  r=p['shots'][0];cam=scene['cameras'][0]
  assert scene['sourceHash']==frozen and scene['geometryHash']==r['snapshot']==base['geometryHash']
  assert cam==r['camera'] and p['omitted']==[] and scene['skip']==[['Sky','ShaderMaterial']]
  assert p['geometry']==load('lounge-path.json')['geometry']
  assert set(nodes(base))==set(nodes(scene))
  assert scene['materials']==base['materials'] and scene['incident']==base['incident']
  assert set(m['material'] for m in scene['meshes'])==set(k for k,_,_ in p['geometry'])
  assert abs(sun(scene)-sun(base)*e.get('sunFactor',1.))<1e-6
  assert scene['condition']['door']==e.get('door',0.)
  if 'camera' in e:assert e['camera']==[cam['pos'],cam['aim'],cam['fov']]
  b=nodes(base)
  moved=[k for k,v in nodes(scene).items() if v!=b[k]]
  expected=[m['id'] for m in scene['meshes'] if m['name'].startswith('Opening ·')] if e.get('door') else []
  assert moved==expected,(n,moved,expected)
  textured=[m for m in scene['materials'] if m['map']]
  for m in textured:
   assert m['map']['space']=='srgb' and all(m[k]['space']=='' for k in ['normalMap','metalnessMap','roughnessMap'])
   assert m['metalnessMap']['image']==m['roughnessMap']['image']
  out['shots'].append(dict(name=n,transformed=moved,sun=sun(scene),mirror_updates=cam['mirrorRenders'],materials=len(scene['materials']),textured=len(textured),instances=sum(len(m['list']) for m in scene['meshes']),triangles=sum(v[2] for v in p['geometry']),display_adapter_mae=r['display_adapter_MAE'],independent_stability=r['passes'][-1]['seed_comparison']))
assert any(i['mirror_updates'] for i in out['shots'])
Path('correspondence.json').write_text(json.dumps(out,indent=2))
print('Verified build, film and geometry across',len(out['shots']),'production shots.')
