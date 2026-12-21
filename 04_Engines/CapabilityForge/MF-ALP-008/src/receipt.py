from pathlib import Path as P
import hashlib,json
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def save(p,obj):P(p).write_text(json.dumps(obj,indent=2)+'\n')
import subprocess
def read(p):return json.loads(P(p).read_text())
refs=read('triple.json')['assets']
assert {v['file'] for v in refs.values()}=={'art/front.png','art/back.png','art/side.png'}
assert all(sha(v['file'])==v['sha256'] for v in refs.values())
for key in ['triple','weddle']:
 job=read('proof/'+key+'.json')
 assert job['status']=='success' and job['model_version']=='v3.5-20261108'
assert sha('lab/control/D.glb')==sha('../MF-ALP-007/lab/control/D.glb')
assert sha('../MF-ALP-007/lab/ALPINE.html')==sha(P.home()/'Desktop/ALPINE-Cinema.html')
assert not read('lab/proof/compare.json')['errors']
assert read('lab/proof/continuous.json')['liveRestored']
assert len(read('proof/framing.json')['bounds'])==20
assert read('lab/proof/corrected-palm.json')[0]['data']['Weddle']['minDown']>.98
for name in ['Phone','Comparison']:
 meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=nb_frames','proof/Weddle-'+name+'.mp4']))
 assert int(meta['streams'][0]['nb_frames'])==582
assert read('proof/credits.json')['observedTotal']==140
save('BLACKBOX.json',dict(order='MF-ALP-008',scope='Replay comparison. No automatic live replacement.',inputs=refs,technical='verified for isolated comparison',approval='pending',recommendation='B for continuity, C as held visual target. Reject hard cut.',credits=read('proof/credits.json'),models={p:sha(p) for p in ['archive/triple.glb','archive/weddle.glb','masters/Three.glb','lab/control/D.glb','lab/ALPINE.html']},continuous=[dict(method=x['id'],frames=len(x['tick']),heldSamples=len(x['active'])) for x in read('lab/proof/continuous.json')['samples']],transitions=read('proof/transitions.json')))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert P(p).is_file() and P(p).stat().st_size,p
 rows.append(dict(RequirementId='MF08.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('Views','Check posture and equipment registration before using three full views','art/registration.md src/threeviews.py','art/Weddle.png triple.json art.lock.json art/standalone.md')
row('Reconstruction','Preserve both Tripo results and cost evidence','src/jobs.py src/reduce.mjs src/fit.py','archive/triple.glb archive/weddle.glb proof/credits.json proof/triple.json proof/weddle.json proof/triple-reduce.json')
row('Blender','Use close-up only as inspection reference','src/inspect-tripo.py src/posed.py','masters/Tripo-Study.blend masters/Weddle.blend art/sleeve.png proof/inspection.json proof/isolated.json proof/framing.json')
row('Correction','Compare the original with a continuous right sleeve corrective','lab/src/volume.js lab/tools/sculpt.mjs lab/src/kinematics.js','lab/proof/sculpt.json lab/proof/corrected-palm.json proof/volume-hero.jpg proof/base-hero.jpg')
row('Replay','Compare Weddle using matched views, lighting, timing and a live-speed replay','lab/src/poses.js lab/src/cinema.js lab/tools/compare-hold.mjs lab/tools/continuity.mjs','lab/proof/continuous.json lab/proof/compare.json proof/Weddle-Comparison.mp4 proof/Weddle-Phone.mp4 proof/transitions.json')
row('Preservation','Keep gameplay animation unchanged and stage separately','lab/src/view.js src/stage.sh','BLACKBOX.json README.md lab/control/D.glb')
row('Decision','Operator artistic review','README.md','lab/proof/triple-hero.jpg lab/proof/volume-hero.jpg','Review B continuity and C silhouette','Hard cut visible at both ends. Live game retains A.','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
files.update(['art.json','manifest.json','lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt','lab/ALPINE.html'])
for path in ['art','archive','masters','src','lab/src','lab/tools','lab/control','lab/references','lab/proof','proof']:
 files.update(str(f) for f in P(path).rglob('*') if f.suffix!='.pyc' and f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-008 • ALPINE Weddle study',continues='MF-ALP-007',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
