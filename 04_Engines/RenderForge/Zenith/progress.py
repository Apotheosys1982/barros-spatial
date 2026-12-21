from inventory import *
from art_gate import validate
import hashlib
D=Path('scope.json')
doc=json.loads(D.read_text())
def load(p):return json.loads(Path(p).read_text())
def digest(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def ok(p):return Path(p).is_file() and Path(p).stat().st_size>0
system=[
 'bake.cpp export.js scene.json lighting.f32 evidence/input.sha evidence/rebake.log evidence/orders.json transport.glsl transport.js evidence/change.json evidence/bounce.png evidence/no-bounce.png evidence/probes.png',
 'finish.js evidence/mesh.json standalone.md evidence/stone.jpg evidence/chair.jpg evidence/fire.jpg',
 'evidence/notes.txt evidence/glazing-maps.png evidence/console-maps.png evidence/telescope-maps.png evidence/shelves-maps.png evidence/pendant-maps.png textures/study.png design/lounge/hide.png design/lounge/stone.png design/library/stone.png',
 'engine.js localReflection.glsl evidence/window.jpg evidence/reverse.jpg evidence/deck.jpg evidence/reflections.json',
 'hdr.js evidence/radiance.json evidence/offline.png reference.js',
 'evidence/run.log evidence/radiance3840.png evidence/change.json evidence/radiance.json',
 'evidence/independent.md evidence/old-front.jpg evidence/front.jpg evidence/east.jpg evidence/unlit.jpg evidence/shades.jpg Review.html evidence/review.log',
 'hdr.js evidence/ridge.jpg evidence/old-summit.jpg evidence/summit.jpg sky.glsl',
 'evidence/movement.json evidence/stations.json evidence/results.json evidence/walk.txt Walk.mp4',
 'evidence/tour-previous.json evidence/tour-current.json evidence/meter.json REPORT.md',
 'evidence/preserved.log parts.sha',
 'compile.js evidence/verify.log evidence/clean.log package-lock.json',
 'scope.py scope-tests.py evidence/scope-tests.log']
keys=dict(zip('sofa chair table hearth shelves telescope console pendant glazing wall'.split(),'1234567890'))
for i,k in enumerate(['Multi-agent production and independent review','Universal completion rule and executable deployment','Compare offline and interactive output at matched exposure','Inspect controlled material and illumination changes','Verify latest build, preserve evidence and report limitations'],14):
 if 'system.'+str(i) not in doc['inventory']:
  doc['inventory'].append('system.'+str(i))
  doc['requirements'].append(dict(RequirementId='system.'+str(i),OriginalInstruction=k,AssignedResponsibility='coordinator',BlockerWhereApplicable=''))
system+=['design/library/qa.md design/lounge/qa.md design/instruments/qa.md design/envelope/qa.md evidence/independent.md','scope.py evidence/rule.txt evidence/scope-tests.log','reference.js evidence/bounce.png evidence/offline.png evidence/change.json','evidence/reflections.json evidence/material-on.jpg evidence/material-off.jpg evidence/no-bounce.png evidence/bounce.png','evidence/clean.log REPORT.md Review.html Aether.html']
for name,key in keys.items():
 f=('authority' if name=='sofa' else name)+'.json'
 data=load(f)
 if name!='sofa':
  data['gates'][5]=dict(status='pending',playable='Aether.html',room=f'evidence/key{key}.jpg',performance='evidence/route.json',assessment='REPORT.md',operatorApproval='operator.md')
  Path(f).write_text(json.dumps(data,indent=2))
 validate(f,5)
for r in doc['requirements']:
 n,j=r['RequirementId'].split('.');j=int(j)
 if n=='system':files=system[j-1].split()
 else:
  f=('authority' if n=='sofa' else n)+'.json';d=load(f);g=d['gates']
  files=[
   [pair[0] for pair in d['candidates'].values()]+[g[0]['brief']],
   [g[0]['refinement'],g[0]['decision'],*d['reviews'].values()],
   [g[1]['front'],g[1]['side'],g[1]['construction'],g[1]['specification'],f.replace('.json','.lock.json')],
   [g[2]['model'],g[2]['meshCheck'],g[2]['comparison']],
   [g[3]['detailRender'],g[3]['channels'],g[3]['assessment'],f'evidence/{n}-maps.png' if ok(f'evidence/{n}-maps.png') else g[3]['texture']],
   [g[4]['hero'],g[4]['alternate'],g[3]['detailRender']],
   [g[4]['comparison'],g[4]['qa'],g[0]['refinement']],
   ['Aether.html','evidence/stations.json',f'evidence/key{keys[n]}.jpg','evidence/route.json'],
   [f,f'evidence/key{keys[n]}.jpg',g[4]['hero']]][j-1]
 pending=n!='system' and j==9
 missing=[k for k in files if not ok(k)]
 r.update(ImplementationStatus='PendingArtisticAcceptance' if pending else 'InProduction' if missing else 'Implemented',VerificationStatus='PendingArtisticAcceptance' if pending else 'InProduction' if missing else 'Verified',EvidencePath=list(dict.fromkeys(files)),OutstandingWork='Operator decision open for '+titles[n] if pending else 'Check '+', '.join(missing) if missing else '')
doc['pinned']={p:digest(p) for p in sorted({'scope.py',*[x for r in doc['requirements'] for x in r['EvidencePath']]}) if ok(p)}
D.write_text(json.dumps(doc,indent=2))
