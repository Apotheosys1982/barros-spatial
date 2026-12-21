"""Cross-check release evidence against the frozen application before cataloging."""
from pathlib import Path as P
import hashlib, json, os, sys, zipfile, datetime
def read(p):
 return json.loads(P(p).read_text())
def digest(path):
 h=hashlib.sha256()
 with open(path,'rb') as f:
  for block in iter(lambda:f.read(1048576),b''):h.update(block)
 return h.hexdigest()
def save(p,v):
 p=P(p)
 q=p.with_suffix('.new')
 q.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
 os.replace(q,p)
base='Solstice.html'
sha=digest(base)
assert P('proof/freeze.sha').read_text().split()[0]==sha
dist=['Solstice.html','Solstice-compact.html','RenderForge-Solstice.zip','Solstice-modular.zip','Walk.mp4','Review.html','RESULTS.md']
archive='Verification-tools.zip'
scripts='tests/edge-flight.mjs tests/profile-motion.mjs tests/route-pair.mjs tests/metadata.py tests/trim.mjs tests/postflight.sh tests/review.mjs gaussian/spark.mjs gaussian/spark.md gaussian/interchange.mjs evidence11.py transfer11.py report11.py receipt11.py register11.py proof/decisions.md proof/independent.md proof/transfer.json proof/sizing.json proof/qualify.sh'.split()
if '--check' in sys.argv:
 record=read('BLACKBOX.json')
 assert record['release']==sha
 for file,key in record['hashes'].items():assert digest(file)==key,file
 assert digest('BLACKBOX.json')==digest('../../../09_Verification/receipts/RF-CEILING-011.json')
 print('Verified',len(record['hashes']),'recorded SHA-256 values and receipt mirror.')
 sys.exit()
if '--prepare' in sys.argv:
 # Changes to audit tooling are deliberately separate from the reproduced source.
 with zipfile.ZipFile(archive+'.new','w',compression=zipfile.ZIP_DEFLATED) as z:
  for f in scripts:z.write(f)
 with zipfile.ZipFile(archive+'.new') as z:assert z.testzip() is None
 os.replace(archive+'.new',archive)
 save('BLACKBOX.json',dict(release=sha,status='Checking local gallery links before sealing'))
 sys.exit()
e=read('proof/endurance.json')
r=read('proof/restore.json')
v=read('proof/viewer.json')
ref=read('reference/holdout-results.json')
d=read('reference/development-results.json')
a=read('proof/semantic/correspondence.json')
z=read('proof/resources.json')
t=read('proof/edge.json')
g=read('gaussian/proof/comparison.json')
o=next(x for x in d if x['id']=='orchard')
mv=read('proof/profile-motion.json')
assert mv['versions']['modular']['peak']==0 and mv['frames']==936
assert all(digest('modular/'+k)==val for k,val in mv['modules'].items())
for v1 in mv['versions'].values():assert digest(v1['build']['file'])==v1['build']['hash']
assert sha==e['hash']==r['cold']['sha256']==r['warm']['sha256']==t['build']['hash']==a['build']==g['test_build']
assert sha==read('proof/latest/benchmark.json')['hash']==read('optics/transport.json')['output']==read('proof/Solstice-compile.json')['output']
assert sha==read('gaussian/proof/runtime.json')['build']['hash']==read('reference/flight.json')['source']
assert e['environment'][:4]==[1920,1080,1,4] and e['samples'][-1]['seconds']>=900
assert not e['errors'] and not any(s['gl'] or s['contextsLost'] for s in e['samples'])
assert len(ref)==4 and all(x['build']==sha==x['path_origin'] and not x['cacheHit'] for x in ref)
assert len(d)==5 and all(x['build']==sha and x['cacheHit'] for x in d)
assert g['independent_source']==o['path_origin'] and g['geometry']==o['geometry'] and g['mesh_rt_difference']==0
assert not t['error'] and all(row['clear'] for row in t['runs']['pane']['rows'])
assert not v['errors'] and [x['width'] for x in v['checks']]==[1360,390]
for view in v['checks']:
 assert view['total']<=view['width'] and len(view['shots'])==10
assert len(a['rows'])==39 and not a['flags']
assert not z['cases']['errors'] and len(z['cases']['pairs'])==66 and not any(x['n'] for x in z['cases']['pairs'])
assert all(not row['mae'] for k,row in z['compression'].items() if k.startswith('local-'))
for f in [base,'Solstice-compact.html']:
 sm=read('proof/'+P(f).stem+'-smoke.json')
 assert sm['hash']==digest(f) and not sm['bad']
assert r['result']=='pass' and digest(dist[2])==r['archive']['sha256'] and r['cold']['hits']==0 and r['warm']['allStagesReused']
assert r['variant']['smoke']['result']=='pass'
assert all(read('proof/receipt-recheck.json').values()) and len(read('proof/receipt-recheck.json'))==207
assert P('proof/preservation.log').read_text().count(': OK')==704
assert read('proof/art-invalidation.json')['restored']['output']==sha
proof=dict(release=sha,production='Solace Garden Residence / Solstice',preservation={'compared':704,'continuityReceipt':207},authoringFeatures=len(a['rows']),reference={'fresh':len(ref),'coarse':sum(x['seed_convergence']['coarse'] for x in ref),'fine':sum(x['seed_convergence']['fine'] for x in ref),'matchedDevelopmentInputs':len(d),'groveTraceFrom':g['independent_source'],'groveTraceInputKey':o['key']},offline=dist[:2],reproduction=r['result'],endurance=e['tiers']['900'],zones=e['result']['zones'],route='proof/routes.json',galleryWidths=[x['width'] for x in v['checks']],operatorAccepted=False)
save('proof/validation.json',proof)
if '--validate' in sys.argv:
 print('Validated current builds and comparable evidence')
 sys.exit()
ledger=read('scope.json')
alerts={x['RequirementId']:x['OutstandingWork'] for x in ledger['requirements'] if x['OutstandingWork']}
assert 'Missing or stale\n0\n' in P('proof/ack.log').read_text() and 'Alerts acknowledged' in P('proof/ack.log').read_text()
assert 'Outstanding\n'+str(len(alerts))+'\n' in P('proof/ack.log').read_text()
assert len(set(ledger['inventory']))==len(ledger['requirements'])==187
assert all(digest(f)==h for f,h in ledger['pinned'].items())
files=set(dist+scripts+[archive,'scope.json','reconciliation.json','proof/ack.log','proof/final.log','proof/validation.json','proof/qualify.log','proof/edge.json','proof/qualify.sh','proof/postflight.log','proof/freeze.sha','proof/viewer.json','proof/receipt-recheck.json'])
for row in ledger['requirements']:files.update(row['EvidencePath'])
for pattern in ['modular/*','proof/latest/*','proof/viewer-*.jpg','reference/*-path.png','reference/*-rt.png','reference/*-snapshot.json','textile/solstice/*','gaussian/proof/*','optics/*.png','proof/semantic/index.html','proof/semantic/*.png','core/*.js','src/*.js','scenes/*.json','tests/*.js','tests/*.mjs','*.js','package*.json','../V2/proof/latest/*.jpg']:
 for f in P('.').glob(pattern):
  if f.is_file():files.add(str(f))
record=dict(schema_version='1.1',work_order_id=ledger['order'],order=ledger['order'],revision=ledger['revision'],createdUTC=datetime.datetime.now(datetime.timezone.utc).isoformat(),relativeTo='04_Engines/RenderForge/Ceiling',release=sha,status='Technical candidate with open qualifications',requirements=len(ledger['requirements']),alerts=alerts,summary=proof,
disposition={
 'investigated':'KTX2, GLB, TSL, Spark, PlayCanvas compressed PLY, trim layouts, float precision, lighting alternatives. See proof/decisions.md.',
 'designed':'Authored construction contracts, SurfaceInk textiles and a localized grove beyond the walking boundary.',
 'implemented':'Engine and assembly changes in the source archive. Verification scripts added separately.',
 'integrated':'WebGL2, HDR, mesh and compressed canopy choices, adaptive transport samples, scheduled culling and retention, local planar optics and cloth.',
 'executed':'Offline Chrome walkthrough, matched route timings, optical flight, CPU reconstruction and clean compile.',
 'verified':'See summary for matching release identifiers. Estimates and method limits are in RESULTS.md.',
 'independentlyEvaluated':'Four fresh Mitsuba views, reused development paths, independent agent visual review, separate archive restore and parameter variation.',
 'blocked':'Metal compiler unavailable for the local training route. Missing historical phone close-up prevents exact attribution.',
 'deferred':'Training stack, full texture residency, hybrid lightmap atlas, additional interchange candidates, dynamic indirect lighting. See proof/decisions.md and alerts.',
 'operatorAccepted':False,'AAAEquivalence':False},hashes={f:digest(f) for f in sorted(files)})
for f in ['BLACKBOX.json','../../../09_Verification/receipts/RF-CEILING-011.json']:save(f,record)
print(len(record['hashes']),'artifacts sealed.',len(alerts),'open items.')
