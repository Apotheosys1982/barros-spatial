import json, hashlib, datetime, subprocess, zipfile
from pathlib import Path as P
root=P('../../..').resolve()
base='04_Engines/CapabilityForge/MF-ALP-012/'
ref='09_Verification/receipts/MF-ALP-012.json'
def read(p):return json.loads(P(p).read_text())
def write(p,v):P(p).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
def sha(p):return hashlib.sha256(P(p).read_bytes()).hexdigest()
def reg(id):return root/'03_Registries'/(id+'.json')
site=read('proof/deploy.json')
assert site['site_name']=='alpine-supernova'
meta=read('proof/social.json')
assert len(meta)==2
for mode in ['app','live']:
 d=read('proof/'+mode+'.json')
 assert d['run']['active'] and d['run']['ticks']>0 and not d['errors'] and not d['intro'][2]
assert read('proof/touch.json')['replayPose']=='P06'
app=P.home()/'Desktop'/'ALPINE.app'
subprocess.run(['codesign','--verify','--strict',str(app)],check=True)
for p in P('web').iterdir():
 if p.name!='_headers':assert sha(p)==sha(app/'Contents/Resources'/p.name)
for p in P('lab/src').iterdir():
 if p.is_file() and p.name not in ('index.html','main.js'):assert sha(p)==sha('../MF-ALP-011/lab/src/'+p.name)
assert sha('local/frozen.html')==sha('../MF-ALP-011/lab/ALPINE.html')
assert len(read('proof/skills.json'))==13
with zipfile.ZipFile('BARROS-Spatial-Skill-Pack-V1.zip') as z:
 assert z.testzip()==None
 for skill in read('proof/skills.json'):
  sk='.agents/skills/'+skill['name']+'/SKILL.md'
  assert z.read(sk)==(root/sk).read_bytes()
inv=read('proof/archive.json')
assert sha(root/inv['path']/'inventory.json')==inv['sha256']
doc=dict(order='MF-ALP-012',version='1.0.0',title='ALPINE — Supernova Edition',status='Reference milestone accepted by John Barros and published by request. Further ALPINE Tripo spending suspended.',deployment=site,video='692 frames, 1280x720, muted, 30 fps',runtime={p.name:sha(p) for p in P('web').iterdir()},frozen011=sha('../MF-ALP-011/lab/ALPINE.html'),archive=inv,skillPack=sha('BARROS-Spatial-Skill-Pack-V1.zip'),tripoCreditsThisRelease=0,open=['Jacket volume and hem, glove and hood silhouettes, panel and board graphics','P08 to P09 pose switch still visible','Sustained 60 FPS and physical mobile hardware unqualified'],evidence={p.name:sha(p) for p in P('proof').glob('*.json')},next='Preserve reference. No further athlete changes or Tripo spend in this work order.')
write('BLACKBOX.json',doc);write(root/ref,doc)
skills=read(reg('skills'))
for s in read('proof/skills.json'):
 if not any(old['name']==s['name'] for old in skills['skills']):
  skills['skills'].append(dict(name=s['name'],version='1.0.0',path='.agents/skills/'+s['name']+'/SKILL.md',authored=True,registered='repository-native',discoverable=False,invoked=False,evidence=base+'proof/skills.json'))
write(reg('skills'),skills)
caps=read(reg('capabilities'))
for key,engine,entry,verify,label in [
 ('motionforge.poseatlas','MotionForge',base+'lab/src/poses.js',base+'../MF-ALP-011/src/qa.mjs','13 example poses, 20 fitted edges and a 15-gate matched replay. Visible transitions remain.'),
 ('motionforge.character-identity-lock','MotionForge','04_Engines/MotionForge/identity_lock.py',base+'../MF-ALP-011/src/switches.py','Equipment-relative fit on Supernova. 48 measured switches. Transfer to other sports untested.'),
 ('renderforge.alpine-intro','RenderForge',base+'src/boot.js',base+'src/check.mjs','Local and hosted video menu, manual pause and race start in Chrome. Phone layout emulated.'),
 ('replayforge.alpine-capture','ReplayForge',base+'src/takes.mjs',base+'src/extra.mjs','Recorded tick/lens selection and 30 fps offline replay film. No timing qualification.')]:
 verify=str((root/verify).resolve().relative_to(root))
 assert (root/verify).exists() and (root/entry).exists()
 caps['capabilities'][key]=dict(engine=engine,version='1.0.0',contract=base+'README.md',entry=entry,verification=verify,receipt=ref,verified_scope=label)
write(reg('capabilities'),caps)
pr=read(reg('projects'))
if not any(x['id']==doc['order'] for x in pr['projects']):pr['projects'].append(dict(id=doc['order'],name=doc['title'],engine='RenderForge',contract=base+'README.md',status='frozen reference',checkpoint=ref))
write(reg('projects'),pr)
events=root/'12_BlackBox/events.jsonl'
if not any(json.loads(l).get('work_order_id')==doc['order'] for l in events.read_text().splitlines() if l.strip()):
 event=dict(schema_version=1,timestamp=datetime.datetime.now(datetime.timezone.utc).isoformat(),work_order_id=doc['order'],operation='ALPINE 1.0 reference freeze, motion menu, desktop and public Netlify release',method='Local replay capture, CLI deployment, offline and live Chrome checks, APFS snapshot and SHA-256 verification',input_references=[base.replace('012','011')+'BLACKBOX.json'],artifacts=[ref,base+'SKILLS.md',inv['path']+'/inventory.json'],observed_results=[site['url'],str(inv['count'])+' files verified','13 repository skills validated',*doc['open']],errors=['Exact alpine handle unavailable','Injected Netlify badge intercepted pause'],corrective_actions=['Used alpine-supernova','Disabled project badge and retested production'],next_authorized_action=doc['next'],execution_environment='MacBook Neo, Chrome, Netlify CLI 27.1.1',verification_status='published reference')
 with events.open('a') as f:f.write(json.dumps(event)+'\n')
rows=[]
def row(label,files,proof):
 rows.append(dict(RequirementId='MF12.%02d'%(len(rows)+1),Section='Reference production',OriginalInstruction=label,AssignedResponsibility='BARROS Spatial',ImplementationLocation=files.split(),ImplementationStatus='Implemented',VerificationStatus='Verified',EvidencePath=proof.split(),OutstandingWork='',BlockerWhereApplicable=''))
row('Desktop launcher first, offline play','src/launch.applescript src/app.sh web/index.html','proof/app.json proof/touch.json')
row('Menu video overlaid with usable game controls','src/menu.css src/boot.js src/takes.mjs web/descent.mp4','proof/live-desktop.jpg proof/live-mobile.jpg proof/app.json')
row('Publish through the Netlify CLI, alpine unavailable so use alpine-supernova','src/publish.sh web/index.html','proof/deploy.json proof/live.json')
row('Publish large social preview image and metadata','src/card.mjs web/alpine-card.jpg','proof/social.json')
row('Freeze artwork, models, settings and prior experiments privately','src/archive.py README.md','proof/archive.json ../../../10_Releases/ALPINE-Supernova-1.0/inventory.json')
row('Document pose transitions, deferred defects and no further Tripo expenditure','README.md lab/src/flow.js lab/src/poses.js','BLACKBOX.json')
row('Record capabilities and evidence','src/freeze.py','../../../09_Verification/receipts/MF-ALP-012.json')
row('Extract 13 BARROS Spatial skills','SKILLS.md src/skills.py BARROS-Spatial-Skill-Pack-V1.zip','proof/skills.json')
files={p for r in rows for p in r['ImplementationLocation']+r['EvidencePath']}
for folder in ['src','web','proof','lab']:
 files.update(str(p) for p in P(folder).rglob('*') if p.is_file() and not p.name.startswith(('scope-','.')))
for skill in read('proof/skills.json'):files.add('../../../.agents/skills/'+skill['name']+'/SKILL.md')
write('scope.json',dict(order='MF-ALP-012 • ALPINE 1.0 freeze and release',continues='MF-ALP-011',build='web/index.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
(root/'00_MissionControl/latest-scope').write_text(base+'scope.json\n')
