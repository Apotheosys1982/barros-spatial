from pathlib import Path
import json,hashlib,datetime,zipfile
def j(p):return json.loads(Path(p).read_bytes())
def save(p,d):Path(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
root=Path('../../..')
folder='04_Engines/RenderForge/V2/'
receiptPath='09_Verification/receipts/RF-CORE-010.json'
caps={
 'renderforge.spatial-ir':('1.0.0','core/ir.js','Solace courtyard family. Metre-based document validation and propagation across 15 assemblies.'),
 'renderforge.incremental':('2.0.0-rc1','compile.js','Single-writer store with digest recovery, camera-only output refresh and conservative rebake for transport edits.'),
 'renderforge.assembly-kit':('2.0.0-rc1','engine.js','Shared assembly instances and pose-dependent collision data for whole groups. Partial selections require a fresh collision review.'),
 'renderforge.correspondence':('2.0.0-rc1','tests/semantic.js','33 annotated features, object and finish checks, four fault controls and one calibrated screen-aperture detector.'),
 'renderforge.look-development':('1.0.0-rc1','materials/testbed.mjs','Oak and textile masters, swept direct light, calibrated geometry and isotropic bronze fallback.'),
 'renderforge.irradiance-pair':('2.0.0-rc1','core/probes.js','Two native states with six directional lobes, distance gating and kit-specific partitions.'),
 'renderforge.planar-vanity':('2.0.0-rc1','core/fade.js','Front-facing Solace vanity, planar reflection fading to local capture.'),
 'renderforge.progressive-reference':('2.0.0-rc1','reference/suite.py','Independent matched CPU path tracing. Progressive crops and coarse stochastic comparisons.')}
reg=root/'03_Registries/capabilities.json'
registry=j(reg)
for key,(version,entry,scope) in caps.items():
 assert Path(entry).is_file()
 rec=dict(engine='RenderForge',version=version,contract=folder+'README.md',entry=folder+entry,verified_scope=scope,receipt=receiptPath)
 assert registry['capabilities'].get(key,rec)==rec
 registry['capabilities'][key]=rec
p=j('scope.json')
assert all(sha(fn)==s for fn,s in p['pinned'].items())
assert all(Path(f).is_file() for r in p['requirements'] for f in r['EvidencePath'] if f!='BLACKBOX.json')
r=j('proof/resources.json')
a=j('proof/film.json')['streams'][0]
assert int(a['nb_read_frames'])==936 and a['avg_frame_rate']=='24/1'
assert not j('proof/review.json')['errors']
for row in j('proof/parity.json').values():assert row['expected']==row['rebuilt']
assert sha('RenderForge-V2.zip')==Path('proof/source.sha').read_text().split()[0]
assert Path('proof/preserved.log').read_text().count(': OK')==4
catalog=j('proof/catalog.json')['builds']
extra={n:j('proof/challenge/'+n+'-path.json')['shots'][0]['passes'][-1] for n in ['reflection','joinery']}
extra.update({n:j(f'proof/{directory}/{n}-path.json')['shots'][0]['passes'][-1] for directory,n in [('refine','center'),('strata','strata')]})
c=j('proof/cache.json')
files=set(f for row in p['requirements'] for f in row['EvidencePath'])|set(p['pinned'])|{'scope.json','proof/review.json','proof/probe-audit.json','proof/challenge/execute.py','proof/challenge/plan.json','proof/resources.py','proof/replay.sh','proof/review.mjs','proof/parity.mjs','proof/finalize.py','status.py'}
files.update(str(f) for f in Path('proof/final-restore').glob('*') if f.is_file())
for k in ['challenge','refine','strata']:
 files.update(str(f) for f in Path('proof/'+k).glob('*') if f.is_file())
files.update(['proof/isolate.mjs','proof/isolation.json','proof/probe-audit.mjs','proof/restore.py','proof/latest/film.jpg'])
files.discard('BLACKBOX.json')
for k in ['Review.html','proof/review.json','proof/isolation.json','proof/latest/visual-review.md']:assert Path(k).is_file()
report=dict(schema_version=1,work_order_id=p['order'],timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),production='Solace Garden Residence · Continuity',operation='Isolated local staging. Open issues below. Artistic decision reserved to operator.',base=folder,primary=p['build'],hashes={name:sha(name) for name in sorted(files)},preserved=Path('proof/preserved.log').read_text().splitlines(),registration=list(caps),subjects={k:{opt:v[opt] for opt in ['area','barriers','meshCount','frame']} for k,v in catalog.items()},correspondence=len(j('proof/semantic/correspondence.json')['rows']),holdout=j('reference/holdout-results.json'),replay=j('proof/latest/regression.json'),extraTests=extra,performance=r,cachePreview={'coldMS':c['cold']['ms'],'warmMS':c['warm']['ms'],'ratio':c['ratio']},independentRestore=j('proof/restore.json'),film=a,scopeSize=len(p['requirements']),unresolved={v['RequirementId']:v['OutstandingWork'] for v in p['requirements'] if v['OutstandingWork']},operatorApproval=False,externalRelease=False)
save('BLACKBOX.json',report)
save(root/receiptPath,report)
original=reg.read_text()
old=j(reg)['capabilities']
if len(old)!=len(registry['capabilities']):
 idx=original.rindex('  }')
 assert json.loads(original[:idx].rstrip() + ',\n'+',\n'.join('    '+json.dumps(k)+': '+json.dumps(registry['capabilities'][k],indent=2).replace('\n','\n    ') for k in caps if k not in old)+'\n'+original[idx:])==registry
 reg.write_text(original[:idx].rstrip() + ',\n'+',\n'.join('    '+json.dumps(k)+': '+json.dumps(registry['capabilities'][k],indent=2).replace('\n','\n    ') for k in caps if k not in old)+'\n'+original[idx:])
print('Evidence files',len(files),'rows',len(p['requirements']),'alerts',report['unresolved'])
