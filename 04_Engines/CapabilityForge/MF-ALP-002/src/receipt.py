from pathlib import Path
import json,hashlib
def read(p):return json.loads(Path(p).read_text())
def sha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def save(p,obj):Path(p).write_text(json.dumps(obj,indent=2)+'\n')
proof='lab/proof/'
def qa(s):return read(proof+s+'.json')
def evidence(s):return read('proof/'+s+'.json')
geom=evidence('geometry')
for k,v in geom.items():assert sha(k)==v['sha256'],k
assets=read('Assets.json')
for t in ('sources','assets'):
 for x in assets[t].values():assert sha(x['file'])==x['sha256']
assert len(assets['assets'])==24 and len(assets['sources'])==4
credits=evidence('credits')
assert credits['observedDebit']==credits['observedBalance'][0]-credits['observedBalance'][-1]==560
assert len(credits['jobs'])==8
for k in credits['jobs']:
 assert evidence(k)['status']=='success' and evidence(k)['model_version']=='v3.5-20261108'
 assert evidence(k+'-glb')['status']=='success'
 assert all(Path('inspection/'+k+'-'+angle+'.png').is_file() for angle in ('front','rear','side','other'))
 assert Path('components/'+k+'.glb').exists()
 assert read('inspection/'+k+'-import.json')['meshes'][0]['finite']
assert qa('skin')['bones']==24 and qa('skin')['badNormals']==0 and len(qa('skin')['samples'])==192
assert qa('skin')['weightError']<1e-4 and qa('skin')['bindError']<1e-4
assert qa('exchange')['../masters/Supernova-Motion.glb']['peakMarkerM']<1e-4
assert evidence('reopen')['verifiedPackedSources']==24 and evidence('reopen')['worstDistanceM']<1e-4
assert len(evidence('contact')['poses'])==19 and evidence('contact')['rigidPeakM']<1e-4
assert evidence('replay')['exchangeError']<1e-4
assert not qa('browser')['errors'] and not qa('browser')['requests'] and len(qa('browser')['samples'])==18
assert not qa('comparison')['errors'] and len(qa('comparison')['renders'])==32
assert len(qa('variants')['metrics'])==4 and not qa('variants')['errors']
assert not qa('review')['errors'] and len(qa('review')['paths'])==2
assert qa('inputs')['finishState']['inspection']['state']['score']==10
assert qa('quartet')['frames']==360 and not qa('quartet')['errors']
run=qa('run-1280-905')
assert run['app']==sha('lab/ALPINE.html') and run['metrics']['seconds']>=900 and not run['errors']
assert sha(Path.home()/'Desktop/ALPINE — Component Lab.html')==run['app']
assert sha('lab/control/A.glb')==sha('../../PerceptualForge/ALPINE/control/Supernova.glb')
assert sha('lab/control/B.glb')==sha('../MeshForge/trial/control/Supernova.glb')
assert sha('inputs/previous.glb')==sha('../MeshForge-V0.4/local/decoded/p2.glb')
assert sha('inputs/rig.blend')==sha('../../PerceptualForge/ALPINE/control/Supernova.blend')
checks=['references and crops match archive','H3.5 returned task versions and eight as-received exports','packed Blender sources and animation targets','finite exchange and skinned motion','rigid deck-space stability','three viewport tests, offline, remount and restore','10 gates, 32 matched states, 360 four-view frames','recorded 900+ seconds on current HTML','comparison inputs preserved','scratch rebuild','desktop entry and review gallery']
receipt=dict(order='MF-ALP-002',status='Technical checks passed for a private playable study. Production hold.',artisticApproval='Pending John',checks=checks,appSHA256=run['app'],frame=run['metrics'],creditDelta=credits['observedDebit'],limitations='ART.md',evidence='scope.json',sourceMaps=evidence('reopen')['verifiedPackedSources'],rebuild=evidence('replay'),benchmarkReached60=run['metrics']['fps']>=60)
save('BLACKBOX.json',receipt)
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner='MeshForge'):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert Path(p).is_file() and Path(p).stat().st_size,p
 rows.append(dict(RequirementId='MF02.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('01–02','Recover architecture and preserve prior builds, previous trial and controls','src/baseline.py knowledge/contract.md','BLACKBOX.json proof/C-fit.json proof/base.txt')
row('03','Archive immutable rider, equipment, component and anatomy sources','authority.md','Assets.json proof/lock')
row('04','Separate and inspect native crops, record orientation, derivation and pose consistency','src/crops.cjs src/previous.cjs src/print.cjs','manifest.json Assets.json proof/crops.txt')
row('05','Confirm live H3.5 support and produce four-view anatomy through Studio MCP','src/jobs.py src/check.py','proof/catalog.json proof/inventory.json proof/body.json inspection/body-import.json')
row('05','Review anatomy and deformation topology before fitting a joint-controlled body','src/topology.py src/base.py','proof/topology.json ART.md inspection/body-rear.png','Refine local joint topology for production','Residual edge incidence and uncalibrated input poses')
for name in ('helmet','goggles','jacket','pants','glove','boot','binding'):
 row('06','Independently reconstruct, inspect and preserve '+name,'src/jobs.py src/inspect.py','archive/'+name+'.glb inspection/'+name+'-front.png proof/'+name+'.json')
row('06','Transfer supplied print to curved snowboard and fit handed variants','src/print.cjs src/gear.py','masters/Snowboard.glb lab/proof/deck.png')
row('07','Record entitlement, observed credit delta, task durations and qualified versions','src/acquisition.py','proof/credits.json proof/processing.json')
row('08','Shared armature, garment skinning, rigid equipment anchors and editable source maps','src/base.py src/assemble.py src/pack.py','masters/Supernova.blend proof/reopen.json proof/contact.json',owner='BlenderForge')
row('08','Correct intersections and garment clearance','src/slices.py src/contact.py','ART.md proof/contact.json proof/sleeves/D-left.png lab/proof/D-left.png','Inspect and refine remaining closures and waist under compression','Joint overlap and intersections require artistic review')
row('09','Continuous turn depths, cruise, tuck, brake, jump, balance, compression and recovery','lab/src/kinematics.js lab/src/state.js','proof/reopen.json lab/proof/kinematics.json lab/proof/skin.json masters/Supernova-Motion.glb')
row('09','Interrupt turns, steer, take over demo, save and restore and finish gate mode','lab/src/main.js','lab/proof/browser.json lab/proof/inputs.json lab/proof/state.json')
row('10','Trailing downhill camera and independent horizon, both steering directions','lab/src/view.js','lab/proof/comparison.json lab/proof/D-right.png lab/proof/D-left.png')
row('11','Preserve original textures and test separate runtime material response','src/pack.py lab/src/athlete.js','proof/source-textures.json lab/proof/D-warm.png lab/proof/D-glide.png','Review textile, lens and fastener fidelity','Small details share maps and the visor uses an approximation')
row('12','Export skinned GLB and verify all clip markers and runtime bounds','src/normalize.py lab/tools/exchange.mjs','lab/proof/exchange.json lab/proof/skin.json proof/geometry.json proof/assembly-notes.json')
row('12–13','Offline interactive RenderForge specimen, four matching riders, orbit, components and review','lab/ALPINE.html Review.html','lab/proof/variants.json lab/proof/review.json lab/proof/part-Jacket.png',owner='RenderForge')
row('14','Measure time, hardware, load, memory estimates, disposal, draw cost and sustained frame statistics','src/benchmark.py lab/tools/bench.mjs','Performance.md lab/proof/host-905.jsonl lab/proof/run-1280-905.json proof/performance.json')
if run['metrics']['fps']<60:row('14','Provisional mean 60 FPS objective','lab/src/renderforge.js','Performance.md','Retain measured shortfall','Measured mean below 60 FPS')
row('15','Supply directly comparable views and continuous recordings','lab/tools/record.mjs lab/tools/quartet.mjs','lab/proof/Movement.mp4 lab/proof/Four-riders.mp4 proof/matched-0.png proof/matched-4.png')
row('15','John reviews and accepts the visual result before production use','Review.html','ART.md','Await explicit artistic decision','Operator review pending',owner='Operator')
row('16','Preserve the local package, launchers, receipts and rehydration evidence','src/offline.sh src/selftest.sh','proof/replay.json BLACKBOX.json README.md')
row('17','Register reusable production, assembly and verification knowledge','knowledge/contract.md knowledge/meshforge-athlete/SKILL.md','proof/skill.txt proof/registration.json')
row('18','Retain the private qualification scope and recording of open limitations','authority.md','ART.md BLACKBOX.json')
files={s for row in rows for s in row['ImplementationLocation']+row['EvidencePath']}
for name in ['src','lab/src','lab/tools','lab/control','inputs','components','masters','sources','crops','knowledge']:
 for file in Path(name).rglob('*'):
  if file.is_file() and '__pycache__' not in str(file):files.add(str(file))
save('scope.json',dict(order='MF-ALP-002 • Supernova',continues='MeshForge V0.4 Trial01',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
print('Checks',len(checks),'rows',len(rows),'files',len(files))
