from pathlib import Path as P
from datetime import datetime,timezone
from hashlib import sha256
import json,subprocess,sys
def read(path):return json.loads(P(path).read_text())
def digest(path):return sha256(P(path).read_bytes()).hexdigest()
def save(path,value):P(path).write_text(json.dumps(value,indent=2)+'\n')
src=P('../..')
inputs=['Frontier-Party/src/'+n+'.js' for n in ['cat-rig','silver-tabby','feline-face','cat-yarn']]
inputs+=['RenderForge/Aether/'+n for n in ['world.json','retreat.js','engine.js','compile.js','Aether.html']]
inputs+=['MotionForge/swim-stroke.js','Frontier-Party/dist/index.html','RenderForge/Photo/Arroyo.html','PocketForge-Grove/dist/Lanternwood.html','PocketForge-Grove/src/art.js','PocketForge-Grove/src/scene.js','RenderForge/Photo/src/rooms.js','RenderForge/Photo/src/materials.js','RenderForge/Photo/materials/look.js','RenderForge/Photo/maps/recipes.json']
inputs+=[d+'/package-lock.json' for d in ['WorldForge','Frontier-Party','RenderForge/Aether','RenderForge/Photo','PocketForge-Grove','ScultaForge']]
inputs+=[str(p.relative_to(src)) for d in ['maps','materials'] for p in sorted((src/'RenderForge/Photo'/d).glob('*.png'))]
pins=''.join(digest(src/p)+'  '+str(src/p)+'\n' for p in inputs)
if not P('inputs.sha256').exists():P('inputs.sha256').write_text(pins)
assert pins==P('inputs.sha256').read_text(),'Source revision mismatch'
assert not read('recipes.json')['production']
assert len(read('proof/viewer.json')['tabs'])==7 and not read('proof/viewer.json')['errors']
assert len(read('proof/reopen.json'))==4
assert len(read('proof/summary.json')['bench'])==12
assert len(read('proof/aether.json')['results'])==4 and not read('proof/aether.json')['errors']
for f in P('base').glob('*.glb'):
 assert digest(f)==digest('local/rebase/'+f.name)
assert '68UA947AUU' in P('proof/acquire.log').read_text()
assert 'Blender 4.5.18 LTS' in P('proof/acquire.log').read_text()
flags=read('proof/summary.json')['replay']
assert all(i['matchedImageHashes'] for i in flags.values() if 'matchedImageHashes' in i)
assert read('proof/tabby-motion.json')['sampledMeshes']==61
assert digest('local/blender-4.5.18-macos-arm64.dmg')==P('blender.sha256').read_text().split()[0]
print('Local fixture review checks passed')
if '--record' not in sys.argv:sys.exit()
rows=[]
def add(area,objective,impl,proof,pending=''):
 r=dict(RequirementId='BF.01.%02d'%(1+len(rows)),Section=area,OriginalInstruction=objective,AssignedResponsibility='CapabilityForge',ImplementationLocation=impl.split(),ImplementationStatus='Implemented',VerificationStatus='Pending' if pending else 'Verified',EvidencePath=proof.split(),OutstandingWork=pending,BlockerWhereApplicable='')
 for file in r['EvidencePath']+r['ImplementationLocation']:assert P(file).stat().st_size,file
 rows.append(r)
add('Acquisition','Keep a project-local background backend and verify the distribution','acquire.sh blend.sh blender.sha256','proof/acquire.log proof/start.txt')
add('Baseline','Recover the existing methods, include ScultaForge where relevant and preserve prior titles','baseline.mjs recipes/sofa.sculta','inputs.sha256 base/baseline.json packed/baseline.json trial/sculta.json proof/base-repeat.log')
for f,label in [('sofa','Curved furniture and panel optimization'),('cat','Animal articulation and sampled skeletal movement'),('quilt','Residential folds, seams and cloth simulation'),('house','Modular architecture and materials')]:
 add(f,label,'recipes/qualify.py',f'base/{f}.glb trial/{f}.blend trial/{f}.glb trial/{f}.json proof/{f}-front.jpg proof/{f}-detail.jpg')
add('Fidelity','Check visual, material, texture, movement and geometry differences','inspect.mjs live-check.mjs','proof/geometry.json proof/tabby-motion.json proof/attempt1/house-front.jpg proof/summary.json README.md')
add('Performance','Compare offline host rendering and identify limits','benchmark.mjs aether.mjs bridge.mjs','proof/runtime.json proof/aether.json proof/aether-trial-sofa.jpg proof/live-trial-house.jpg proof/no-clear/aether-trial-sofa.jpg')
add('Production','Record processing time, resource and agent accounting availability','run.sh report.py','proof/trial-blender.log proof/rerun-blender.log proof/trial-pressure.txt proof/trial-sculta.log proof/summary.json')
add('Reproduction','Preserve replay evidence, commands, editable workflows and candidate decisions','verify.py recipes/reopen.py README.md recipes.json','proof/reopen.json proof/summary.json rerun/sofa.glb rerun/quilt.glb rerun/cat.glb rerun/house.glb')
add('Inspection','Provide side-by-side comparison with synchronized inspection','review.html review.js recipes/view.js package.mjs check-view.mjs','BlenderForge.html proof/viewer.json proof/mobile.jpg proof/review-cat-base.jpg')
add('Review','Keep candidate status until artistic and production evidence supports promotion','recipes.json','README.md proof/tabby-motion.json','Independent and operator visual review pending. Savings unknown. No deployment or promotion.')
pinset={p for r in rows for p in r['ImplementationLocation']+r['EvidencePath']}
save('scope.json',dict(order='BF-QUAL-001',continues='BS-CAP-001',build='BlenderForge.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={p:digest(p) for p in sorted(pinset)}))
root='04_Engines/CapabilityForge/BlenderForge/'
receipt=dict(schema_version=1,timestamp=datetime.now(timezone.utc).isoformat(),work_order_id='BF-QUAL-001',work_order_revision='1.0.0',environment='Local Apple A18 Pro, 8 GiB, macOS arm64, Chrome 159.0.8154.108, Blender 4.5.18 LTS',operation='BlenderForge development backend comparison. Local study identifier only.',method='Reconstruct existing designs, measure expanded GLBs and alternatives in isolated offline browser builds, compare two Blender exports and reopen the assets.',input_references=[root+'inputs.sha256',root+'blender.sha256'],artifacts=[root+p for p in ['BlenderForge.html','README.md','recipes.json','proof/summary.json','scope.json']],observed_results=['4 original fixtures, two export runs, 7 review modes. Three Blender GLBs byte-identical, one within UV tolerance.','Candidate only. Unmeasured author labor and agent consumption. Live body deformation absent.'],errors=['First browser loader and rig attempts failed. Initial house sampler blurred the pixel finish and Aether retained stale depth.'],corrective_actions=['Normalized source texture inputs, retained pivots through rig assembly, restored original sampler and cleared the direct test pass. Reran technical checks.'],status='passed',checks=['Scoped technical trial only','Reference and output inspection','Reopen and numeric replay','Short local render timing'],next_authorized_action='Retain candidate recipes and original production backends. Await review before promotion.')
save('proof/receipt.json',receipt)
save('../../../09_Verification/receipts/BF-QUAL-001.json',receipt)
