from pathlib import Path
import json,hashlib
def read(p):return json.loads(Path(p).read_text())
def sha(p):
 with open(p,'rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def save(p,obj):Path(p).write_text(json.dumps(obj,indent=2)+'\n')
proof='lab/proof/'
def qa(s):return read(proof+s+'.json')
run=qa('run-1280-60')
assert run['app']==sha('lab/ALPINE.html')
host=[json.loads(x) for x in Path('lab/proof/host-60.jsonl').read_text().splitlines()]
r=qa('inputs')
finish=r['finishState']['inspection']['state']
assert finish['score']==10 and finish['complete']
assert len(qa('jump'))==12 and not qa('browser')['errors'] and not qa('browser')['requests']
assert len(qa('comparison')['renders'])==44 and not qa('comparison')['errors']
assert qa('exchange')['../masters/Supernova-Motion.glb']['peakMarkerM']<1e-4
assert read('proof/contact.json')['rigidPeakM']<1e-4
assert not run['errors'] and run['metrics']['seconds']>=60
desktop=Path.home()/'Desktop'
copies={file:sha(file) for file,title in [('lab/ALPINE.html','Timberline.html'),('proof/Timberline.mp4','Timberline.mp4'),('proof/Jump.mp4','Jump Slow Motion.mp4')] if sha(file)==sha(desktop/('ALPINE — '+title))}
assert len(copies)==3
save('BLACKBOX.json',dict(order='MF-ALP-003',status='Local playable study. Independent art review and operator acceptance pending.',priorMaster=sha('../MF-ALP-002/masters/Supernova.blend'),tripoJobs=0,copies=copies,gateSeconds=finish['ticks']/120,gateScore=finish['score'],jumps=sum(1 for m in ('movement','finishState') for e in r[m]['inspection']['events'] if e['name']=='LandingCompleted'),technical={'animation':qa('exchange')['../masters/Supernova-Motion.glb']['peakMarkerM'],'peakEquipmentDriftM':read('proof/contact.json')['rigidPeakM'],'testCases':len(qa('jump')),'offlineSamples':len(qa('browser')['samples']),'matchedRenders':44},performance=dict(method=run['scenario'],limits='One minute at 1280x720 after warm-up. Browser timing only. RSS summed across child processes can count shared pages more than once.',system=run['gpu'],memory=run['memoryBytes'],metrics=run['metrics'],peakSampledProcessGroupRSSKiB=max(x['rssKiB'] for x in host),power=host[0])))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner='MeshForge'):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert Path(p).is_file() and Path(p).stat().st_size,p
 rows.append(dict(RequirementId='MF03.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('01','Preserve the existing Supernova assembly and baseline without new reconstruction','src/refit.py','BLACKBOX.json masters/Supernova.blend')
row('02','Press jump to crouch, push off on the snow, open in flight, absorb and recover. Preserve steer and save.','lab/src/state.js lab/tools/jump.mjs','lab/proof/jump.json lab/proof/state.json proof/Jump.mp4')
row('03','Adjust the hem, knee weights, upper body, asymmetric arm balance and board attitude','src/refit.py lab/src/kinematics.js','proof/contact.json lab/proof/skin.json lab/proof/exchange.json masters/Supernova-Motion.glb')
row('04','Show a short daytime run with moving nearby landmarks and distant alpine scenery','lab/src/forest.js lab/src/main.js masters/Timberline.png','lab/proof/D-glide.png lab/proof/inputs.json proof/Timberline.mp4')
row('05','Check the chase view, ground contact, cut tracks, spray and returned shadow','lab/src/view.js lab/src/audio.js','lab/proof/D-air.png lab/proof/D-land.png lab/proof/browser.json')
row('06','Retain local playable, video and performance evidence','src/delivery.sh src/verify.sh lab/ALPINE.html','proof/Timberline.json proof/Jump.json lab/proof/run-1280-60.json lab/proof/host-60.jsonl README.md')
row('07','Evaluate the study for artistic acceptance','ART.md','lab/proof/comparison.json lab/proof/D-crouch.png lab/proof/D-spring.png lab/proof/D-air.png proof/Jump.mp4','Independent review and John Barros approval pending','Preserve the existing artistic baseline until accepted','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
for path in ['src','lab/src','lab/tools','lab/control','lab/references','masters','lab/proof','proof']:
 files.update(str(f) for f in Path(path).glob('*') if f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-003 • Supernova / Timberline',continues='MF-ALP-002',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
