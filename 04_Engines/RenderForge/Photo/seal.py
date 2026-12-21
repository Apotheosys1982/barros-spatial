"""Validate local evidence, record unresolved scope and issue a private receipt."""
import hashlib,json,sys,zipfile
from pathlib import Path as P
def j(name):return json.loads(P(name).read_text())
def hashfile(name):
 h=hashlib.sha256()
 with open(name,'rb') as f:
  for b in iter(lambda:f.read(1048576),b''):h.update(b)
 return h.hexdigest()
def save(file,d):P(file).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
mirror=P('../../../09_Verification/receipts/RF-PHOTO-012.json')
if '--check' in sys.argv:
 doc=j('BLACKBOX.json')
 assert hashfile(mirror)==hashfile('BLACKBOX.json')
 for k,v in doc['hashes'].items():assert hashfile(k)==v,k
 print('Private receipt verified including',len(doc['hashes']),'files')
 sys.exit(0)
full=hashfile('Arroyo.html');small=hashfile('Arroyo-compact.html')
assert full==P('proof/freeze.sha').read_text().split()[0]==P('reference/holdout.build').read_text().strip()
assert small==P('proof/compact.sha').read_text().split()[0]
assert hashfile('reference/holdout.lock')==P('reference/holdout.sha').read_text().split()[0]
old=hashfile('../Ceiling/Solstice.html')
assert old==P('proof/solstice.sha').read_text().split()[0]
assert 'Verified' in P('proof/previous.log').read_text()
frames={}
for folder,key in [('before',old),('rt',full),('compact',small),('4k',full)]:
 q=j('proof/'+folder+'/frames.json')
 assert q['build']['hash']==key
 for k,row in q['frames'].items():
  assert not row['error'] and row['size'][:2]==row['size'][2:]
  if folder=='4k':assert row['size']==[3840,2160]*2
 frames[folder]=q['frames']
for k,v in frames['before'].items():
 assert v['camera']==frames['rt'][k]['camera']==frames['compact'][k]['camera'],k
assert len(frames['before'])==15
assert frames['rt']['glass']['facade']['active'] and not frames['rt']['probe']['facade']['active']
assert not frames['rt']['living']['facade']['active']
for edition,key in [('Arroyo',full),('Arroyo-compact',small)]:
 report=j('proof/'+edition+'-smoke.json')
 assert not report['bad'] and report['hash']==key and not any(v for _,v in report['poses'])
 assert j('proof/recovered.json')[edition]['sha256']==key
 assert j('proof/'+edition+'-compile.json')['output']==key
for k in ['native','compact']:
 x=j('proof/'+k+'-check.json')
 assert not x['route'] and not x['errors'] and x['z']<1.38
assert all(j('proof/'+z+'-revision.log')['verifiedThrough']==5 for z in ['house','garden','rooms'])
assert j('proof/stage/checks.json')['build']['hash']==full
assert j('proof/semantic/correspondence.json')['flags']==[]
ref=j('reference/holdout-results.json')+j('reference/development-results.json')
assert len(ref)==4 and all(k['build']==k['path_origin']==full for k in ref)
fl=j('reference/flight.json')
assert fl['source']==full and not fl['bad'] and not fl['errors'] and not fl['jumps']
g=j('gaussian/proof/comparison.json')
assert g['matches'] and g['mesh_rt_difference']==0 and g['test_build']==full
m=j('proof/profile-motion.json')
assert m['versions']['modular']['peak']==0 and m['frames']==936
for item in m['versions'].values():
 f=item['build'];assert hashfile(f['file'])==f['hash']
assert all(hashfile('modular/'+k)==v for k,v in m['modules'].items())
r=j('proof/resources.json')
assert all(not a['n'] for a in r['cases']['pairs']) and r['cases']['sleep']['state']=='evicted' and r['cases']['prefetch']['templates']
assert all(v['peak']==0 for k,v in r['compression'].items() if k.startswith('local-'))
assert j('proof/film.json')['streams'][0]['nb_frames']=='936'
assert not j('proof/viewer.json')['errors']
assert j('proof/recovered.json')['archive']==hashfile('RenderForge-Arroyo.zip')
routes=j('proof/routes.json')
assert len(routes)==5 and all(not x['gl'] and hashfile(x['run']['file'])==x['run']['hash'] for x in routes)
proof={
 'art':'brief.md proof/references.sha proof/semantic/correspondence.json proof/stage/independent.md',
 'day':'src/lighting.js core/day.js proof/bake.log reference/development-results.json',
 'glass':'core/facade.js proof/edge.json proof/rt/frames.json reference/holdout-results.json',
 'plants':'src/garden.js gaussian/runtime.js proof/rt/lawn.jpg gaussian/proof/comparison.json',
 'finish':'src/materials.js src/house.js proof/rt/threshold.jpg proof/rt/stucco.jpg proof/stage/compare.md',
 'site':'src/context.js proof/rt/east.jpg proof/rt/garden.jpg',
 'camera':'hdr.js proof/4k/frames.json proof/edge.json proof/profile-motion.json',
 'verify':'proof/blind.md proof/panel/critique.md reference/holdout-results.json reference/flight.json RESULTS.md',
 'production':'Arroyo.html Arroyo-compact.html Review.html proof/resources.json proof/routes.json proof/recovered.json proof/film.json proof/previous.log RenderForge-Arroyo.zip'}
pending={
 'art.provenance':'Reference origin remains unverified. Locally supplied files are hashed and excluded from production.',
 'day.sky':'Authored angular sky and gradient incident field differ. Retain as an approximation.',
 'glass.transmission':'Normal-incidence surrogate only. Resolve regional brightness, absorption and grazing-angle response.',
 'plants.lawn':'Bent tips improve density. Stiff close grass and exposed underlayer remain.',
 'finish.paving':'Reduce remaining stone pit repetition on steps.',
 'finish.wood':'Side knots and board joints remain visible in the critique.',
 'camera.stability':'Film and motion tests performed. Grass-height silhouette and leaf shimmer remain open.',
 'verify.physical':'Coarse seed repeatability passed. Native-pixel convergence remains open in all four comparisons.',
 'production.performance':'Short matched timings only. Frame tails, sustained heat and memory-pressure guarantees remain open.',
 'production.operator':'John retains artistic acceptance and publication authority.'}
ledger=j('scope.json')
for row in ledger['requirements']:
 k=row['RequirementId']
 if k.startswith('011.'):continue
 row.update(ImplementationStatus='Pending' if k=='production.operator' else 'Implemented',VerificationStatus='Partial' if k in pending else 'Verified',OutstandingWork=pending.get(k,''),EvidencePath=proof[k.split('.')[0]].split())
ledger['pinned']={p:hashfile(p) for p in ['Arroyo.html','Arroyo-compact.html','../Ceiling/Solstice.html','Review.html','RenderForge-Arroyo.zip','Walk.mp4','RESULTS.md']}
save('scope.json',ledger)
record=dict(work_order_id='RF-PHOTO-012',status='Private operator review. No publication or certification.',release=full,earlier=old,compact=small,operatorAccepted=False,physical=ref,hardware='Local Apple A18 Pro 8 GiB, Chrome headless',routes=routes,outstanding=[x['RequirementId'] for x in ledger['requirements'] if x['OutstandingWork']])
files=set(ledger['pinned'])|{'scope.json','seal.py','proof/blind.md','proof/panel/critique.md'}
for pat in ['*.js','*.cpp','src/*','core/*','tests/*','scenes/arroyo.json','arroyo-*.json','modular/*','gaussian/*.js','gaussian/proof/*.json','reference/*.json','reference/*.py','reference/*.mjs','reference/*.lock','reference/*.png','proof/*.json','proof/*.sha','proof/stage/*','proof/semantic/correspondence.json','proof/qualification.md','proof/previous.log','proof/pressure.log','proof/prepare.log','proof/bake.log','proof/panel/rt/*']+['proof/'+x+'/*' for x in frames]:
 files.update(str(p) for p in P('.').glob(pat) if p.is_file())
record['hashes']={f:hashfile(f) for f in sorted(files)}
save('BLACKBOX.json',record)
save(mirror,record)
print('Checked',len(files),'files and',len(ledger['requirements']),'scope records')
