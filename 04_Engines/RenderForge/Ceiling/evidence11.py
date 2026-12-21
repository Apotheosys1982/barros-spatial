from pathlib import Path as P
import hashlib,json,os,tempfile
read=lambda p:json.loads(P(p).read_text())
sha=lambda p:hashlib.sha256(P(p).read_bytes()).hexdigest()
def write(p,data):
 p=P(p)
 temp=p.with_name(p.name+'.rf11.tmp')
 temp.write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
 os.replace(temp,p)
root=P('../../..')
current='04_Engines/RenderForge/Ceiling/'
receipt='09_Verification/receipts/RF-CEILING-011.json'
p='scope.json'
ledger=read(p)
build=sha('Solstice.html')
assert build==P('proof/freeze.sha').read_text().split()[0]
rows={
'W01':'reconciliation.json proof/baseline.sha ../V2/BLACKBOX.json',
'W02':'proof/baseline.sha proof/immutable.sha proof/preservation.log proof/receipt-recheck.json',
'W03':'core/ir.js scenes/schema.json scenes/solstice.json generated/Solstice.json proof/semantic/correspondence.json',
'W04':'proof/cache.json tests/isolate.sh compile.js proof/restore.json',
'W05':'core/layout.js core/native.js proof/interop/backends.json proof/mesh.json',
'W06':'proof/mesh.json optics/slab.json proof/latest-check.json proof/latest/regression.json proof/decisions.md',
'W07':'core/streams.js core/residency.js proof/resources.json gaussian/proof/runtime.json',
'W08':'core/residency.js proof/resources.json proof/always-resident.json',
'W09':'src/tour.js core/residency.js proof/resources.json gaussian/proof/runtime.json',
'W10':'core/residency.js proof/resources.json optics/differential.json gaussian/proof/detail.json',
'W11':'proof/mesh.json proof/interop/report.json proof/webp.json proof/resources.json proof/decisions.md',
'W12':'../Ascendant/surface/authority.md art/rooms/refined.png materials/look.js textile/design.md proof/semantic/correspondence.json',
'W13':'materials/look.js src/materials.js textile/calibration.json textile/solstice/report.json proof/independent.md',
'W14':'textile/origin.json textile/contact.json textile/solstice/report.json textile/solstice/approach.mp4 textile/README.md',
'W15':'src/house.js src/rooms.js src/garden.js core/kit.js proof/catalog.json proof/levels.json proof/latest/4K-detail.jpg',
'W16':'bake.cpp optics/slab.json optics/transport.json core/probes.js reference/holdout-results.json',
'W17':'core/pane.js core/optics.js optics/geometry.json optics/differential.json optics/Solstice-shower.png proof/edge.json',
'W18':'hdr.js proof/latest/benchmark.json proof/edge.json reference/flight.json proof/profile-motion.json',
'W19':'reference/suite.json proof/development-first.json reference/trace.py reference/development-results.json reference/holdout-results.json proof/independent.md',
'W20':'reference/holdout.lock reference/holdout.sha reference/flight.json reference/holdout-results.json proof/latest/regression.json proof/independent.md',
'W21':'proof/latest/benchmark.json proof/routes.json proof/endurance.json proof/sizing.json',
'W22':'proof/latest-check.json proof/Solstice-smoke.json proof/Solstice-compact-smoke.json proof/film.json proof/profile-motion.json proof/latest/benchmark.json Walk.mp4 Solstice.html',
'W23':'proof/transfer.json ../../../03_Registries/capabilities.json ../../CapabilityForge/EI/registry.json',
'W24':'proof/restore.json RenderForge-Solstice.zip README.md skill/SKILL.md',
'W25':'Review.html RESULTS.md proof/independent.md proof/viewer.json proof/validation.json receipt11.py',
'G01':'gaussian/README.md gaussian/proof/runtime.json gaussian/proof/capture.json gaussian/proof/comparison.json gaussian/proof/exchange.json gaussian/proof/spark.json proof/decisions.md'
}
carry=dict(zip(ledger['inventory'][-10:],['W19','W16','W17','W11','W15','W16','W15','W21','W21','W25']))
special={'W14.source':'textile/origin.json textile/origin.mjs','W14.attribution':'textile/origin.json textile/README.md','W14.drape':'textile/contact.json textile/solstice/hem.jpg','W14.aliasing':'textile/solstice/report.json textile/README.md','W08.portal':'proof/resources.json core/residency.js','W09.transitions':'proof/resources.json proof/edge.json','W04.artwork':'compile.js materials/pack.py proof/art-invalidation.json','W11.offline-modules':'modular/index.html modular/garden.js modular/house.js modular/rooms.js proof/resources.json','W11.quantization':'proof/packing.json tests/trim.mjs proof/mesh.json','W11.trims':'proof/packing.json tests/trim.mjs proof/decisions.md src/house.js','W11.bytes':'proof/sizing.json proof/resources.json','G01.Spark':'gaussian/spark.md gaussian/proof/spark.json','G01.SuperSplat':'gaussian/proof/exchange.json gaussian/interchange.mjs proof/decisions.md','G01.Apple-silicon':'proof/decisions.md proof/toolchain.log','G01.independent':'gaussian/proof/comparison.json reference/development-results.json reference/blind-D-path.png proof/independent.md','W21.4K':'proof/latest/4K-street.jpg proof/latest/4K-living.jpg proof/latest/4K-bath.jpg proof/latest/4K-bedroom.jpg proof/latest/4K-detail.jpg proof/latest/benchmark.json','W25.operator':'Review.html proof/independent.md'}
pending={
'W09.transitions':'The forced canopy eviction and restore passed the image test. Synchronous decode can still miss a frame when the camera turns unexpectedly. No room texture streaming is qualified.',
'W14.aliasing':'Linen improved at close range. Room-distance average temporal variation increased slightly.',
'W16.hybrid':'Screened the lightmap alternative. A new atlas and dual door-state baking were deferred. Current output uses the probe volume and contact filtering.',
'W11.trims':'Quarter-sheet UV feasibility was measured. Production trim atlasing was withheld to avoid splitting faces and changing scale.',
'W21.1080':'Both measured 1080p runs are below the preferred 60 FPS. The sustained route does not establish a continuous 30 FPS floor.',
'W25.operator':'John retains final artistic acceptance.',
'carry.acceptance':'Continuity remains preserved and separately awaiting its operator decision.',
'carry.convergence':'Native-pixel seed differences remain above the locked threshold. Treat the 49-sample views as broad comparisons only.',
'W19.convergence':'The two-step fine convergence criterion was not reached in the two 8192-sample detail crops.',
'W14.attribution':'The supplied photos show garden examples. The saved olive-linen capture is traced, but an exact match to the absent phone close-up is unconfirmed.',
'carry.daylight':'The blind vanity still shows the largest linear error. Reserve a new validation set before further tuning.',
'carry.glazing':'Thin transmission, static environmental captures and nonrecursive panel reflections remain approximate.',
'carry.leaks':'Opaque fixture checks passed. Three invalid probes per state remain without a same-room replacement.',
'carry.landscape':'Hybrid edge softness remains visible against the skyline. Close vegetation is still partly regular.',
'G01.Apple-silicon':'Local learned training remains unqualified. No Metal compiler on this host. RGB-D fusion operates on CPU.',
'carry.secondary-candidates':'MaterialX, OpenUSD, OpenImageIO and xatlas remain screened only. No adoption or production qualification.',
'W16.dynamic':'Two door states were exercised. Fully dynamic indirect lighting remains outside the qualified model.'}
if P('proof/endurance.json').exists():
 e=read('proof/endurance.json')
 for name,t in [('carry.rapid-15','15'),('carry.route-60','60')]:
  if e.get('tiers',{}).get(t,{}).get('fps',0)<30:pending[name]='No passing 30 FPS mean recorded at '+t+' seconds.'
 if '900' in e.get('tiers',{}) and any(v['interval']['fps']<30 for v in e['samples']):pending['W21.sustained']='Some timed windows below 30 FPS. See the interval series.'
for entry in ledger['requirements']:
 k=entry['RequirementId'];group=carry.get(k,k.split('.')[0]); paths=special.get(k,rows[group]).split()
 present=[name for name in paths if P(name).is_file() and P(name).stat().st_size>0]
 wait='Await '+', '.join(name for name in paths if name not in present) if len(paths)!=len(present) else ''
 if group=='W21' and (not P('proof/endurance.json').exists() or not read('proof/endurance.json').get('result')):wait='Sustained browser test is incomplete.'
 reason=wait or pending.get(k,'')
 state='InProduction' if wait else 'Implemented'
 v='NotStarted' if wait else 'Verified'
 if not wait and reason:
  if k in ['W25.operator','carry.acceptance']:state=v='PendingArtisticAcceptance'
  elif k in ['G01.Apple-silicon','carry.secondary-candidates','W16.hybrid','W11.trims']:state=v='Audited'
  else:v='Implemented'
 entry.update(ImplementationStatus=state,VerificationStatus=v,AssignedResponsibility=group+' '+next(m['workstream'].split()[1] for m in read('reconciliation.json') if m['workstream'].startswith(group)),EvidencePath=present or ['reconciliation.json'],OutstandingWork=reason,BlockerWhereApplicable=reason if k=='G01.Apple-silicon' else '')
ledger['pinned']={f:sha(f) for f in ['Solstice.html','Solstice-compact.html','RenderForge-Solstice.zip','Solstice-modular.zip','Walk.mp4','proof/restore.json','reference/holdout.lock','Review.html','RESULTS.md','proof/endurance.json','proof/routes.json'] if P(f).is_file()}
write(p,ledger)
print(len(ledger['requirements']),'requirements',len([r for r in ledger['requirements'] if r['OutstandingWork']]),'alerts')
