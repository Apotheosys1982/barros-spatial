import json,hashlib
from pathlib import Path
def read(p):return json.loads(Path(p).read_text())
def sha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def save(p,d):Path(p).write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
lines=Path('proof/skill.txt').read_text().splitlines()
for line in lines[1:]:
 digest,file=line.split()
 assert sha(Path.home()/'.codex/skills/tripo-studio-mcp'/file)==digest
assert 'enabled: true' in Path('proof/registered.txt').read_text()
for p in [Path('../MeshForge'),Path('../MeshForge-V0.2')]:
 ledger=read(p/'scope.json')
 for f,h in ledger['pinned'].items():assert sha(p/f)==h, f
inv=read('proof/inventory.json')
assert inv['authStatus']=='oAuth'
reads=read('proof/reads.json')
for tool,key in [('tripo_list_model_assets','models'),('tripo_list_model_tasks','tasks')]:
 assert reads[tool]['success'] and key in reads[tool]['responseKeys']
versions={'tripo_image_to_model':'v3.5-20261108','tripo_multiview_to_model':'v3.5-20261108','tripo_smart_low_poly_model':'P-v4.0-20261209'}
catalog=read('local/catalog.json')
details={}
for tool,v in versions.items():
 assert tool in inv['tools']
 details[tool]=catalog[tool]['inputSchema']['properties']['model_version']['description']
 assert v in details[tool]
save('proof/versions.json',details)
save('BLACKBOX.json',dict(order='MeshForge V0.4',publisherCommit=lines[0],verifiedSkillFiles=4,account=inv,registered=True,advertisedVersions=versions,verifiedTaskVersions=[],accountReads=reads,balance=read("proof/studio.json"),submittedTasks=0,artworkUploads=0,creditsSpent=0,master=None,runtime=None,previousBaselinesVerified=True,legacyProduction=False,artisticAcceptance='pending'))
rows=[]
def row(label,impl,proof,reason=''):
 rows.append(dict(RequirementId='MF04.%02d'%(len(rows)+1),Section='Supernova',OriginalInstruction=label,AssignedResponsibility='MeshForge',ImplementationLocation=impl.split(),ImplementationStatus='Partial' if reason and impl else 'Pending' if reason else 'Implemented',VerificationStatus='Pending' if reason else 'Verified',EvidencePath=proof.split(),OutstandingWork=label if reason else '',BlockerWhereApplicable=reason))
quote='Confirm paid plan, allowances and final price before submission.'
asset='Original HD Mission Control views required.'
model='No eligible master or runtime asset yet.'
row('Install official Tripo Studio MCP and skill','check.py receipt.py','proof/skill.txt proof/resource.json proof/registered.txt')
row('Authorize existing personal account','check.py readcheck.py','proof/inventory.json proof/reads.json')
row('Verify live MCP schema for H3.5 and P2.0 retopology','check.py receipt.py','proof/versions.json proof/inventory.json')
row('Read balance and check account quote before generation','README.md','proof/studio.json',quote)
row('Estimate base and optional processing costs','README.md','README.md')
row('Verify HD art and submit isolated views for H3.5 only','','BLACKBOX.json',asset)
row('Archive verified master and inspect anatomy, helmet, gloves and garments','','BLACKBOX.json',model)
row('Evaluate P2 retopology and export optimized asset with detail and normal bakes','','BLACKBOX.json',model)
row('Refine in BlenderForge and qualify continuous reversal and trailing view','','BLACKBOX.json',model)
row('Integrate and benchmark offline RenderForge playback','','BLACKBOX.json',model)
row('Keep legacy archived, preserve builds and avoid unauthorized charges','receipt.py','BLACKBOX.json')
row('Obtain operator artistic acceptance and full BLACKBOX evidence before recording a qualified skill','receipt.py','BLACKBOX.json',model)
files=['readcheck.py','proof/versions.json','proof/studio.json','proof/reads.json','receipt.py','README.md','check.py','Connect Tripo.command','BLACKBOX.json','proof/skill.txt','proof/registered.txt','proof/resource.json','proof/inventory.json','../MeshForge-V0.2/scope.json']
save('scope.json',dict(order='MeshForge V0.4',continues='MeshForge V0.2',build='README.md',inventory=[i['RequirementId'] for i in rows],requirements=rows,pinned={p:sha(p) for p in files}))
