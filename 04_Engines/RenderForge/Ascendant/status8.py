from pathlib import Path
import hashlib,json
p=Path('scope.json')
doc=json.loads(p.read_text())
def digest(f):return hashlib.sha256(Path(f).read_bytes()).hexdigest()
groups={
'Recovery':'surface/lineage.json surface/preserved.log surface/authority.md surface/registry.json surface/native.log surface/start.log',
'Doctrine':'surface/SurfaceInk.yaml surface/SKILL.md surface/validation.log surface/registry.json surface/macro.txt',
'Exterior':'crown.js summit.js sockets.js surface/contacts.json surface/exterior/sightline.txt evidence/4K-solstice.jpg evidence/4K-rear.jpg evidence/4K-roof.jpg evidence/4K-buttress.jpg evidence/4K-terrace.jpg',
'Interior':'interior.js surface/interior/audit.md evidence/stations.json evidence/4K-vesper.jpg evidence/salon.jpg evidence/entry.jpg',
'Alpine':'alpine.js mist.glsl surface/alpine/mesh.json surface/contacts.json evidence/4K-range.jpg',
'Material':'surface.js surface/maps/recipes.json gallery.js evidence/blackbox8.json transport.js',
'Graphics':'transport.js engine.js hdr.js evidence/ascendant.json evidence/orders.json evidence/packing.json evidence/blackbox8.json',
'Views':'Review.html views.json evidence/review8.jpg surface/review8.log evidence/blackbox8.json'}
checks={'IndependentVisualReview':'surface/environment-qa.md REPORT.md','ConceptFidelity':'Review.html REPORT.md','GeometryIntegrity':'surface/exterior/mesh.json surface/interior/mesh.json surface/alpine/mesh.json surface/contacts.json','RuntimeMapBindings':'evidence/blackbox8.json','MechanicalOperation':'surface/exterior/sightline.txt evidence/stations.json','CollisionConsistency':'evidence/blackbox8.json evidence/results.json','InteriorNavigation':'evidence/results.json','ExteriorNavigation':'evidence/blackbox8.json','Walkthrough':'Walk.mp4 evidence/video.json evidence/walksheet.jpg','Performance30FPS':'evidence/route.json evidence/route1080.json','Performance60Preferred':'evidence/route.json METRICS.md','Memory':'evidence/meter.json','Preservation':'surface/preserved.log','CleanCompilation':'evidence/clean.log','PackageSource':'Ascendant-Source.zip','OfflineDistribution':'Ascendant-Offline.zip','Receipt':'evidence/receipt.json','ScopeReview':'surface/start.log surface/standalone.log surface/preflight.log','OperatorApproval':'Review.html REPORT.md'}
for r in doc['requirements']:
 k=r['RequirementId'];g,n=k.split('.')
 if g.endswith('Design'):
  z=g[:-6].lower();files=[z+'.lock.json','surface/'+z+'/qa.md','surface/'+z+'/comparison.md','surface/'+z+'/refined.png','surface/'+z+'/hero.jpg',{'interior':'evidence/4K-vesper.jpg','exterior':'evidence/4K-solstice.jpg','alpine':'evidence/4K-range.jpg'}[z]]
  if z=='interior':files+=['surface/interior/light.png']
 elif g=='Checks':files=checks[n].split()
 elif g=='Artwork':
  a='mineral' if n in ['ArchitecturalStone','GeologicalRock','SnowWeathering','Concrete'] else 'cabin' if n in ['Hardwood','Walnut','WovenTextile','Leather'] else 'ornament' if n in ['DecorativeInlay','Ornament'] else 'metal'
  files=['surface/maps/'+a+'.'+ext for ext in ['txt','png','jpg']]+['evidence/blackbox8.json']
 else:files=groups[g].split()
 r.update(ImplementationStatus='Implemented',VerificationStatus='Verified',EvidencePath=files,OutstandingWork='',BlockerWhereApplicable='')
 if n=='HistoricalInkDefinitions':
  r.update(ImplementationStatus='Blocked',VerificationStatus='Audited',OutstandingWork='Recover additional historical macros and acceptance records if supplied. Operator summaries only for eight derivatives.',BlockerWhereApplicable='Full historical authority unavailable in searched records. See surface/authority.md')
 if n=='Performance60Preferred':r.update(VerificationStatus='Audited',OutstandingWork='Preferred 60 FPS not sustained on 400-frame routes. Target of 30 met on both.')
 if n=='OperatorApproval':r.update(VerificationStatus='PendingArtisticAcceptance',OutstandingWork='Operator visual decision on Ascendant and retained Zenith assets.')
doc['pinned']={n:digest(n) for n in ['Aether.html','Review.html','Walk.mp4','lighting.f32','surface/SurfaceInk.yaml','Ascendant-Source.zip','Ascendant-Offline.zip','evidence/blackbox8.json','finish8.sha']}
p.write_text(json.dumps(doc,indent=2))
