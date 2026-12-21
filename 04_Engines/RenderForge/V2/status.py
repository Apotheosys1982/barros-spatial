"""RF-CORE-010 local evidence map. Review decisions remain human-readable."""
from pathlib import Path
import hashlib,json,re
read=lambda f: json.loads(Path(f).read_text())
sha=lambda p:hashlib.sha256(Path(p).read_bytes()).hexdigest()
doc=read('scope.json')
assert doc['order']=='RF-CORE-010'
doc.update(build='Continuity.html',pinned={fn:sha(fn) for fn in ['Continuity.html','Solace-V2.html','Courtyard.html','RenderForge-V2.zip']})
mapping={}
def link(owner,ids,files):
 for key in ids.split():
  assert key in doc['inventory'] and key not in mapping,key
  mapping[key]=owner,files.split()
link('Core','recovery duplication shared-interfaces compatibility','README.md engine.js core/ir.js tests/library.js proof/catalog.json')
link('Preservation','preservation','proof/immutable.sha proof/preserved.log')
link('Spatial IR','IR-version authority validation','scenes/schema.json scenes/continuity.json core/ir.js studio/kit-check.json')
link('Spatial IR','dependency-propagation canonical-targets','compile.js core/native.js core/kit.js proof/Courtyard-smoke.json reference/holdout-results.json')
link('Build','DAG CAS invalidation atomic-replace','core/cache.js compile.js proof/cache.json proof/captures.json')
link('Build','cold unchanged material-edit geometry-edit lighting-edit camera-edit corruption parity acceleration','tests/cache.js proof/cache.json proof/parity.json')
link('Correspondence','annotations segmentation correspondence feature-registry visibility missing-feature-localization review','tests/semantic.md tests/semantic.js tests/semantic-lattice.js proof/semantic/correspondence.json proof/semantic/index.html')
link('LookForge','SurfaceInk hero-artwork multiscale','materials/tiers.json materials/oak.png materials/boucle.png materials/look.js materials/README.md')
link('LookForge','optical-materials packing','src/materials.js src/lighting.js proof/latest/benchmark.json materials/metrics.json')
link('LookForge','light-sweep grazing-angle distances','materials/native-raking.jpg materials/native-right.jpg materials/native-boucle-grazing.jpg materials/native-distant.jpg')
link('LookForge','licensed-fixture','THREE-LICENSE.txt materials/testbed.mjs reference/calibration-bias.json reference/swatch-results.json')
link('Mitsuba','Mitsuba progressive tiers convergence independent-seeds linear-color detail-crop development','reference/README.md reference/trace.py reference/suite.json reference/development-results.json reference/weave-path.json reference/millwork-path.json proof/challenge/joinery-path.json')
link('Blind evaluation','held-out-poses held-out-light','reference/holdout.lock reference/holdout.sha reference/holdout-results.json reference/holdout-regions.json proof/latest/regression.json proof/challenge/plan.sha proof/challenge/reflection-path.json proof/refine/center-path.json')
link('Blind evaluation','held-out-motion','reference/flight.json reference/blind-flight.png proof/mirror-path.sha proof/smooth-optics.json')
link('Verification','diagnostics','tests/passes.js proof/passes/manifest.json proof/passes/final.png Review.html')
link('Independent review','artistic-QA','reference/independent-review.md proof/latest/visual-review.md Review.html')
link('Native transport','validity probe-visibility leaks boundary-density texture-transport light-states direct-indirect','bake.cpp core/native.js core/probes.js src/lighting.js proof/Continuity-smoke.json proof/probe-audit.json proof/latest/no-bounce.jpg proof/latest/living.jpg')
link('Optics','mirror','core/fade.js core/optics.js proof/optics.json proof/smooth-optics.json proof/passes/offAxis-new.png proof/challenge/reflection-path.json proof/refine/center-path.json')
link('Optics','parallax local-probes glazing classification','src/lighting.js core/optics.js proof/captures.json reference/independent-review.md RESULTS.md')
link('Interchange','gltf meshoptimizer','core/encode.js core/decode.js proof/interop/windows.glb proof/interop/report.json proof/endurance.json')
link('Interchange','KTX2 Basis','tests/interchange.js proof/interop/report.json proof/interop/oak.ktx2')
link('Interchange','secondary-candidates','RESULTS.md')
link('Interchange','WebGPU TSL','tests/backends.js proof/interop/backends.json proof/interop/webgpu.png')
link('Assembly kit','kit dimension window finish furniture terrace dependency-rebuild','engine.js studio/kit-review.md studio/kit-check.json proof/catalog.json scenes/courtyard.json proof/Courtyard-compile.json proof/court-check.json Courtyard.html')
link('Assembly kit','stairs second-storey','core/levels.js tests/loft.js proof/levels.json proof/section.jpg')
link('Integration','Solace-revision daylight bedding cabinets bath landscape comparisons','Continuity.html Review.html proof/latest/street.jpg proof/latest/bedroom.jpg proof/latest/kitchen.jpg proof/latest/bath.jpg proof/latest/living.jpg')
link('Interaction','controls guided offline','check.js proof/latest-check.json proof/latest-plan.jpg proof/Continuity-smoke.json Walk.mp4 proof/film.json')
link('Performance','startup rapid-15 route-60 sustained-300 stability-900 percentiles memory swap GPU','tests/endurance.js proof/endurance.json proof/resources.json')
link('Performance','native4K','verify.js proof/latest/benchmark.json proof/latest/4K-street.jpg proof/latest/4K-living.jpg proof/latest/4K-detail.jpg')
link('Rehydration','rehydration variants timing reuse','proof/rehydration/geometry-check.json proof/rehydration/retry-check.json proof/final-restore/archive.sha256 proof/restore.json')
link('Rehydration','skill package','README.md skill/SKILL.md proof/source.sha RenderForge-V2.zip')
link('Verification','scope receipt','BLACKBOX.json RESULTS.md')
link('Operator','acceptance','Review.html Continuity.html')
assert set(mapping)==set(doc['inventory'])
openItems={
 'convergence':'Coarse convergence passed for the three blind views. Native pixel noise still exceeds the threshold. Restrict interpretation to stable scales.',
 'leaks':'Opaque partition constraints were tested. Thin surfaces, doors and unmodeled occlusion still need wider validation.',
 'glazing':'Thin-pane transmission and box projection remain approximations. Reference glass and reflected brightness differ.',
 'landscape':'Fine grasses still look stiff. Inspect planting silhouettes at close range.',
 'Solace-revision':'Screen openings show UV stretch at native 4K. Retain tested release and require a fresh evaluation on any geometry edits.',
 'daylight':'Reference comparisons still show opposite entry and bathroom biases. No lighting parity claim.',
 'secondary-candidates':'MaterialX, OpenUSD, OpenImageIO and xatlas screened only. No adoption or runtime qualification.',
 'acceptance':'Awaiting operator visual decision on Continuity.'}
for t,k in [(15,'rapid-15'),(60,'route-60'),(300,'sustained-300'),(900,'stability-900')]:
 fps=read('proof/endurance.json')['tiers'][str(t)]['fps']
 if fps<30:openItems[k]=f'{fps:.2f} FPS at 1080p below 30 FPS requirement on this interval.'
for r in doc['requirements']:
 k=r['RequirementId'];owner,files=mapping[k]
 status='Audited' if k=='secondary-candidates' else 'Implemented'
 test='PendingArtisticAcceptance' if k=='acceptance' else 'Verified'
 if k in openItems and k!='acceptance':test='Audited'
 r.update(AssignedResponsibility=owner,EvidencePath=files,ImplementationStatus=status,VerificationStatus=test,OutstandingWork=openItems.get(k,''),BlockerWhereApplicable='')
Path('scope.json').write_text(json.dumps(doc,indent=2)+'\n')
