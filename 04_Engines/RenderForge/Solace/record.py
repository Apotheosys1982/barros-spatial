from pathlib import Path
from hashlib import sha256
import json,datetime
root=Path('../../..')
load=lambda p:json.loads(Path(p).read_text())
def save(p,d):Path(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
def sig(p):return sha256(Path(p).read_bytes()).hexdigest()
digest=sig('Solace.html')
bench=load('proof/benchmark.json')
assert digest==load('reference/rechecked.json')['current']==bench['hash'] and not bench['errors'] and not bench['web']
assert sig('../Ascendant/Aether.html') in (root/'09_Verification/receipts/RF-SURFACE-008.json').read_text()
assert len(bench['gl']['actual'])==15 and len(bench['gl']['ch'])==15
assert not load('proof/check.json')['route']
assert load('proof/video.json')['streams'][0]['nb_frames']=='936'
assert sig('Walk.mp4') in Path('proof/capture.sha').read_text()
ledger=load('scope.json')
fields={}
def register(owner,keys,verb,files):
 for key in keys.split():fields[key]=(owner,verb,files.split())
register('Coordinator','preservation','Retain the prior releases and validate the Aether baseline against its receipt','proof/preservation.log REPORT.md')
register('Art direction','research benchmarkLibrary externalQualification','Screen residential precedents and qualify only production-relevant tools','QUALIFICATION.md reference/calibration-benchmark.json reference/README.md')
register('Art direction','heroConcepts critique construction','Explore three concepts per zone, review independently and seal the selected construction studies','art/refined.png art/rooms/refined.png art/garden/refined.png house.lock.json garden.lock.json rooms.lock.json proof/peer.md')
register('Asset production','orthographic','Recover aligned elevations and roof-off plan from actual model','proof/south.jpg proof/east-elevation.jpg proof/plan-section.jpg')
register('Renderer','semanticCompiler featureTraceability canonicalScene canonicalMaterials','Compile referenced metric assemblies, cameras, roles, surface contracts and verify Chrome bindings','production.py contract.json compile.js compiled.json proof/benchmark.json reference/snapshot.json')
register('SurfaceInk','originalMaps multiscale macro meso micro channelPacking shaderScale opticalResponse mipmaps','Author metric colour, relief, normal and optical layers with physical construction detail','maps/recipes.json maps/woven.jpg maps/oak.jpg maps/mineral.jpg maps/garden.jpg src/materials.js proof/4K-detail.jpg proof/benchmark.json')
register('House','exterior roof foundation entrance glazing deck outdoorLighting','Build and inspect the shaded residential envelope and terrace','src/house.js art/qa.md art/mesh.json proof/4K-street.jpg proof/rear.jpg proof/porch.jpg')
register('Garden','garden vegetation terrain','Integrate a bounded California landscape, shaded approach and planted court','src/garden.js art/garden/mesh.json art/garden/qa.md proof/garden.jpg proof/east.jpg')
register('Rooms','living kitchen bedroom bathroom storage','Build and inspect furnished rooms, cabinetry and circulation','src/rooms.js art/rooms/mesh.json art/rooms/qa.md proof/4K-living.jpg proof/4K-bath.jpg proof/4K-bedroom.jpg proof/kitchen.jpg')
register('Rendering','lighting shadows indirectLight reflections HDR','Bake closed-door volumetric irradiance, sample in linear HDR, inspect direct and bounced results','bake.cpp field.raw proof/finalbake.log src/lighting.js proof/input.sha proof/no-bounce.jpg proof/living.jpg hdr.js')
register('Reference and peer review','independentRenderer cameraParity defectMatrix comparisons methodChange','Compare matched independent transport, classify failures, change method and recheck','reference/README.md reference/trace.py reference/ref.json reference/rechecked.json reference/zones.json REPORT.md proof/peer.md Review.html')
register('BLACKBOX','instancing batching resources profiles startup swap fps720 fps1080 native4K offline','Test the interactive routes at native resolution and measure memory, startup and frame-time distribution','verify.js proof/benchmark.json proof/visit.json REPORT.md proof/4K-street.jpg')
register('BLACKBOX','movement collision tour continuousVideo','Exercise actual walk controls, all five navigation stops, route clearance and continuous encoded walkthrough','proof/visit.json proof/check.json proof/video.json proof/film.jpg Walk.mp4 src/tour.js')
register('Build','cleanRebuild source','Package editable sources and reproduce byte-identical distribution offline with populated dependency cache','README.md package-lock.json clean.sh proof/clean.log source-manifest.json')
register('Coordinator','receipt','Record checks and remaining limits in the project','proof/receipt.json')
register('John','operatorApproval','Separate artistic decision and external release authority from technical review','Review.html proof/peer.md')
assert set(fields)==set(ledger['inventory'])
for row in ledger['requirements']:
 k=row['RequirementId'];owner,detail,paths=fields[k]
 row.update(OriginalInstruction=k+' • '+detail,AssignedResponsibility=owner,ImplementationStatus='Implemented',VerificationStatus='Verified',EvidencePath=paths,OutstandingWork='')
 if k=='operatorApproval':row.update(ImplementationStatus='PendingArtisticAcceptance',VerificationStatus='PendingArtisticAcceptance',OutstandingWork='No operator sign-off or commercial certification')
 if k in ['fps720','fps1080']:row['OutstandingWork']='30 FPS minimum met on sampled route. Preferred sustained 60 FPS not established.'
ledger['pinned']={p:sig(p) for p in ['Solace.html','Walk.mp4','field.raw','compiled.json','proof/benchmark.json','Review.html']}
save('scope.json',ledger)
prefix='04_Engines/RenderForge/Solace/'
receipt='09_Verification/receipts/RF-ARCH-009.json'
report=dict(schema_version=1,work_order_id=ledger['order'],timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),production='Solace ADU',operation='Local technical staging. Artistic approval pending.',physical_inputs_verified=True,hashes=ledger['pinned'],evidence=prefix+'REPORT.md',hardware='Apple A18 Pro 8 GiB',chrome=bench['browser'],geometry=load('reference/rechecked.json')['geometry'],runtime=bench['size'],navigation=load('proof/visit.json'),performance={w:{side:round(v[side]['fps'],2) for side in ['inside','outside']} for w,v in bench['frames'].items() if 'inside' in v},remaining='Local artistic review. Approximate reflections and indirect light. No sustained 60 or commercial certification.')
save('proof/receipt.json',report);save(root/receipt,report)
c=root/'03_Registries/capabilities.json';caps=load(c)
for key,entry,why in [('render.semantic-assembly','compile.js','Validated authored feature-to-surface contracts and offline browser integration.'),('render.probe-volume','bake.cpp','Native four-bounce diffuse volume consumed by interactive GLSL for Solace.'),('verification.matched-transport','reference/export.mjs','Production Chrome snapshot and independent Mitsuba CPU comparisons at three poses.')]:
 caps['capabilities'][key]=dict(engine='RenderForge',version='1.0.0',contract=prefix+'README.md',entry=prefix+entry,verified_scope=why,receipt=receipt)
save(c,caps)
c=root/'03_Registries/projects.json';d=load(c)
if not any(v.get('name')=='Solace ADU' for v in d['projects']):
 d['projects'].append(dict(id='RF-ARCH-009',name='Solace ADU',engine='RenderForge',contract=prefix+'README.md',status='local review',checkpoint=receipt))
 save(c,d)
