from pathlib import Path as P
import hashlib,json
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def save(p,obj):P(p).write_text(json.dumps(obj,indent=2)+'\n')
import subprocess
def read(p):return json.loads(P(p).read_text())
keys='P01 G01 G02 P02 P03 P04 P05 P06 P07 P08 P09 P10 I01'.split()
assets={}
for k in keys:
 r=read('art/'+k+'.json')
 assert sha(r['src'])==r['sha256']
 for obj in r['assets'].values():assert sha(obj['file'])==obj['sha256']
 if k!='P06':
  task=read('proof/'+k+'.json')
  assert task['status']=='success' and task['model_version']=='v3.5-20261108'
  assert read('proof/'+k+'-glb.json')['status']=='success'
  for line in P('proof/'+k+'.sha').read_text().splitlines():
   digest,f=line.split(None,1);assert digest==sha(f),f
 else:
  task=read('../MF-ALP-008/proof/triple.json')
  assert sha('masters/P06.glb')==sha('../MF-ALP-008/masters/Three.glb')
  assert sha('archive/P06.glb')==sha('../MF-ALP-008/archive/triple.glb')
 assets[k]=dict(reference=r,source=task,master=sha('archive/'+k+'.glb'),playable=sha('lab/atlas/'+k+'.glb'),geometry=read('proof/blender.json')[k])
save('manifest.json',assets)
qa=read('proof/qa.json')
assert len(qa['spin'])==15 and qa['gates']==15 and set(qa['seen'])==set(keys)
assert set(read('proof/Run.json')['poses'])==set(keys)
assert any(x['ghost'] for x in qa['modes']['atlas'])
assert sha('lab/control/D.glb')==sha('../MF-ALP-008/lab/control/D.glb')
assert sha('lab/ALPINE.html')==sha(P.home()/'Desktop/ALPINE-PoseAtlas.html')
assert len(read('proof/residuals.json'))==20
movies={}
for m,n in [('Recovery',240),('Right-Wrist',240),('PoseAtlas',1484),('PoseAtlas-Phone',1484)]:
 f='proof/'+m+'.mp4'
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,nb_frames,duration,width,height','-of','json',f]))
 assert int(info['streams'][0]['nb_frames'])==n
 assert sha(f)==sha(P.home()/('Desktop/ALPINE-'+m+'.mp4'))
 movies[m]=info['streams']
save('BLACKBOX.json',dict(order='MF-ALP-010',scope='Local PoseAtlas review',runtime=sha('lab/ALPINE.html'),previousWeddle=assets['P06']['master'],distinctPoses=13,newJobs=12,studio=read('proof/credits.json'),video=movies,connectedMeshes=13,verifiedReplayTicks=3933,turnTests=15,gates=qa['gates'],artisticAcceptance='Pending John',limitations='See README. Switches are visible. No sustained frame rate qualification.'))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert P(p).is_file() and P(p).stat().st_size,p
 rows.append(dict(RequirementId='MF10.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('Art','Use ImageGen sheets for the entire athlete based on the selected Weddle','art/review.md art/ground.md art/indy.md src/crop.cjs','manifest.json Supernova-References.zip')
row('Reconstruction','Reconstruct full poses with Tripo and preserve masters','src/jobs.py src/queue.py src/indy.sh','manifest.json proof/credits.json masters/Supernova-Atlas.blend')
row('Clean','Remove the detached arm and verify all playable meshes','src/islands.py src/runtime.mjs lab/tools/check.mjs src/connected.py','proof/connected.txt proof/build-check.txt proof/Recovery.jpg proof/Recovery.mp4')
row('Cuff','Stabilize the right wrist and review close up','lab/src/cuff.js lab/src/poses.js','proof/Right-Wrist.mp4 proof/wrist-before.jpg proof/wrist-after.jpg')
row('Motion','Replace the full body in both turns, crouch, jump, hold, recovery and Indy','src/bridge.py src/fit.py lab/src/flow.js lab/src/view.js','proof/qa.json proof/residuals.json proof/orbit.jpg proof/matched.jpg')
row('Game','Play and compare the same run while retaining older editions','lab/src/main.js lab/src/pacer.js lab/src/cinema.js lab/ALPINE.html','proof/PoseAtlas.mp4 proof/PoseAtlas-Phone.mp4 BLACKBOX.json')
row('Review','Judge full action against selected P06','README.md','proof/Recovery-Orbit.jpg proof/matched.jpg','Review motion and switch continuity','Visual approval reserved to John','Operator')
files={p for r in rows for p in r['ImplementationLocation']+r['EvidencePath']}
files.update(['lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt'])
for directory in ['art','archive','masters','src','lab/src','lab/atlas','lab/tools','lab/control','lab/references','proof']:
 files.update(str(f) for f in P(directory).rglob('*') if f.is_file() and f.suffix!='.pyc' and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-010 • ALPINE PoseAtlas',continues='MF-ALP-008',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
