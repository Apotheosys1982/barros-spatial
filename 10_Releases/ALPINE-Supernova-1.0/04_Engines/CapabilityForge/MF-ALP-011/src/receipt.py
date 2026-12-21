from pathlib import Path as P
import hashlib,json,subprocess
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def save(p,obj):P(p).write_text(json.dumps(obj,indent=2)+'\n')
def read(p):return json.loads(P(p).read_text())
base='../MF-ALP-010/'
m=read('proof/measurements.json')
assert len(m)==13
q=read('proof/qa.json')
assert q['gates']==15 and set(q['seen'])==set(m)
assert len(q['spin'])==15
assert read('proof/Run.json')==read(base+'proof/Run.json')
assert len(read('proof/Run.json')['ticks'])==1484
for name in ('P06.glb','P06.bin'):
 assert sha('lab/atlas/'+name)==sha(base+'lab/atlas/'+name)
assert read('proof/P06-fit.json')==read(base+'proof/P06-fit.json')
assert sha('lab/src/state.js')==sha(base+'lab/src/state.js')
assets={k:{s:sha(path+'lab/atlas/'+k+'.glb') for s,path in [('original',base),('evaluated','')]} for k in m}
assert sum(a['original']==a['evaluated'] for a in assets.values())==1
s=read('proof/switches.json')
assert len(s)==len(q['switches'])-1
def gap(key):return sum(row[key][0] for row in s)/len(s)
def bounds(key,field):
 v=[r[key][field] for r in m.values()]
 return [min(v),max(v)]
metrics={label:dict(meanSwitchMM=gap(label),helmetRadius=bounds(label,'shellRadius'),boardSection=bounds(label,'deckWidth'),hoodSpan=bounds(label,'hood')) for label in ['before','after']}
assert gap('after')<gap('before') and bounds('after','shellRadius')[1]<.151
movies={}
for f in ['proof/PoseAtlas.mp4','proof/PoseAtlas-Phone.mp4','proof/Compare.mp4']:
 streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration,nb_frames','-of','json',f]))['streams']
 assert streams[0]['codec_name']=='h264' and streams[1]['codec_name']=='aac' and int(streams[0]['nb_frames'])==1484
 movies[f]=streams
save('BLACKBOX.json',dict(order='MF-ALP-011',inputs=assets,operatorAcceptance='pending',tripoCreditsUsed=0,scope='Matched replay • 13 whole meshes • independent UV islands',offlineChromeLoadMs=q['loadMs'],sampledGates=q['gates'],metrics=metrics,switchesImproved=sum(x['after'][0]<x['before'][0] for x in s),switches=len(s),movies=movies,limitations='Surface proxies include motion and sampling. Distinct materials and silhouettes remain. No sustained FPS claim.'))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert P(p).is_file() and P(p).stat().st_size,p
 rows.append(dict(RequirementId='MF11.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('Authority','Preserve PA10 and use its held Weddle as the unchanged artistic anchor','src/baseline.py lab/atlas/P06.glb','proof/authority.txt BLACKBOX.json')
row('MotionForge','Separate anatomical landmarks and pose height in an equipment-relative solver','../../MotionForge/identity_lock.py ../../MotionForge/identity_lock.md src/lock.py','proof/solver.txt proof/measurements.json')
row('BlenderForge','Adjust body, hood, gloves, boot stations, board and helmet locally in editable pose assets','Supernova-Identity.blend src/blend_lock.py src/export.py','proof/blender.log proof/summary.txt proof/Compare63.jpg proof/Compare-54.jpg')
row('RenderForge','Recalculate transition displacements and stabilize cuff and fabric color','src/bridge.py lab/src/poses.js lab/src/palette.js lab/src/cuff.js','proof/residuals.json proof/switches.json proof/landing.jpg')
row('Game','Run all 13 states including carving, loading, jumping, grabs, contact and recovery','lab/ALPINE.html src/qa.mjs src/switches.mjs','proof/qa.json proof/Run.json proof/PoseAtlas-Phone.mp4 proof/Compare.mp4')
row('Review','Preserve identity at every pose and switch','README.md','proof/Compare0.jpg proof/landing.jpg proof/Compare.mp4','Compare hood, panel boundaries, hand volume, deck artwork and landing in motion. Independent surfaces still differ.','Artistic acceptance reserved for John.','Operator')
files={p for r in rows for p in r['ImplementationLocation']+r['EvidencePath']}
for directory in ['src','lab','proof']:
 files.update(str(f) for f in P(directory).rglob('*') if f.is_file() and f.suffix!='.pyc' and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-011 • ALPINE Identity Lock',continues='MF-ALP-010',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
