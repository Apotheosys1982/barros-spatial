import json,pathlib,hashlib
P=pathlib.Path
d=json.load(open('../V2/BLACKBOX.json'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
order='RF-CEILING-011'
groups="""Reconciliation|README.md|proof/parity.json|recover compare reconcile
Preservation|BLACKBOX.json|proof/immutable.sha|pin thaw-free-recheck
Spatial-IR|core/ir.js|proof/catalog.json|zones materials visibility dependencies representation feature-registration
Compilation|compile.js|proof/cache.json|camera roughness structural artwork corruption deterministic-bake
Platform|core/decode.js|proof/interop/backends.json|typed-data ownership JS-native WASM GLSL backend-decision
Differential|tests/passes.js|proof/interop/report.json|exact-artifacts floats geometry interaction images circuit-breaker
Residency|src/main.js|proof/resources.json|encoded decode upload active dormant evict restore
Visibility|src/tour.js|proof/Continuity-smoke.json|frustum bounds occlusion portal cells instances contributor-safety
Prediction|src/tour.js|proof/latest-check.json|heading history adjacent guide transitions
Perceptual|hdr.js|proof/resources.json|coverage priorities time memory shadow reflection
Compression|core/encode.js|proof/interop/report.json|meshopt indexing quantization KTX Basis GLB trims packed offline-modules bytes
SurfaceInk|materials/README.md|materials/metrics.json|lineage artwork hierarchy artistic-locks
Materials|materials/look.js|reference/swatch-results.json|macro meso micro optics multi-angle
Textiles|src/rooms.js|reference/weave-path.json|source attribution drape seams compression weave sheen sweep motion aliasing cost
Construction|core/kit.js|studio/kit-check.json|screen joints garden terrain parametric high-low
Illumination|bake.cpp|proof/probe-audit.json|native diffuse validity visibility adaptive hybrid leakage dynamic localized
Reflections|core/fade.js|proof/smooth-optics.json|perspective clipping correction roughness resolution selective glass cost
Imaging|hdr.js|proof/latest/benchmark.json|HDR MSAA color filtering movement camera
Reference|reference/trace.py|reference/holdout-results.json|progressive convergence shared-inputs independent-light classification
Holdout|reference/suite.py|reference/flight.json|sealed interior exterior oblique light motion independent-review
Hardware|tests/endurance.js|proof/endurance.json|startup pressure pacing thermal sustained CPU GPU 720 1080 1440 4K
Integration|check.js|proof/latest-check.json|exterior interior kitchen bathroom vegetation ground walkthrough offline profile-controls
Capabilities|engine.js|proof/catalog.json|interfaces registry limitations handoff reuse
Rehydration|source.py|proof/restore.json|package restore edit reproduction instructions
Acceptance|scope.json|RESULTS.md|gallery receipt report review operator
Gaussian|src/garden.js|proof/latest/garden.jpg|Spark SuperSplat Apple-silicon synthetic-multiview original reconstruction compression hybrid depth collision relight mirrors mesh-control independent motion cost decision"""
out=[];matrix=[];b=P('../V2')
for i,line in enumerate(groups.splitlines(),1):
 title,src,ev,steps=line.split('|')
 ident=f'W{i:02}' if i<26 else 'G01'
 group=ident+' '+title
 assert (b/src).exists() and (b/ev).exists(),line
 state='absent' if i in [7,9,26] else 'verified' if i in [1,2,24] else 'partial'
 matrix.append(dict(workstream=group,existing='V2/'+src,status=state,evidence='V2/'+ev,advance=steps.split(),dependsOn=['IR 1.0','WebGL2','V2 asset locks'] if i>2 else ['RF-CORE-010'],preserve='Original artifacts plus V2 behavior and project art locks'))
 for k in steps.split():out.append((ident+'.'+k,group+' / '+k))
for k,v in d['unresolved'].items():out.append(('carry.'+k,v))
P('reconciliation.json').write_text(json.dumps(matrix,indent=2))
P('scope.json').write_text(json.dumps(dict(order=order,revision='4.0',continues=['RF-CORE-010','Gaussian addendum'],build='Solstice.html',inventory=[a for a,b in out],pinned={},requirements=[dict(RequirementId=k,OriginalInstruction=v,AssignedResponsibility='V2',ImplementationStatus='InProduction',VerificationStatus='NotStarted',EvidencePath=['reconciliation.json'],OutstandingWork='Reconcile execution',BlockerWhereApplicable='') for k,v in out]),indent=2))
P('../../../00_MissionControl/latest-scope').write_text('04_Engines/RenderForge/Ceiling/scope.json\n')
