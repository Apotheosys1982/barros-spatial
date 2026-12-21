from pathlib import Path
import hashlib,json
def sha(f):
 with open(f,'rb') as fd:
  h=hashlib.sha256()
  for b in iter(lambda:fd.read(1024*1024),b''):h.update(b)
  return h.hexdigest()
def save(p,obj):Path(p).write_text(json.dumps(obj,indent=2)+'\n')
def qa(key):return json.loads(Path('lab/proof/'+key+'.json').read_text())
def check(path,expected):
 assert sha(path)==sha(expected),path
 return sha(path)
models={str(f):check(f,Path('../MF-ALP-003')/f) for f in [*Path('lab/control').glob('*.glb'),*Path('lab/references').glob('*')]}
for f in Path('lab/src/kestrel').rglob('*'):
 if f.is_file():
  models[str(f)]=check(f,Path('../../RenderForge/Whiteout-Ridge')/f.relative_to('lab/src/kestrel'))
delivery={f:check(f,Path.home()/'Desktop'/('ALPINE-'+name)) for f,name in [('lab/ALPINE.html','Kestrel.html'),('proof/Kestrel.mp4','Kestrel.mp4'),('proof/Air.mp4','Air.mp4')]}
run=qa('run-1280-60')
assert run['app']==sha('lab/ALPINE.html') and not run['errors']
host=[json.loads(x) for x in Path('lab/proof/host-60.jsonl').read_text().splitlines()]
movie=qa('inputs')
r=movie['finishState']['inspection']
q=r['state']
land=[e for e in r['events'] if e['name']=='LandingCompleted']
assert q['complete'] and q['score']==10 and q['style']==2100 and q['height']==0
assert [e['turns'] for e in land]==[1,-1,2,1]
assert [e['grab'] for e in land]==[True,False,True,True]
assert not qa('course')['errors'] and qa('course')['finish']['state']['score']==10
assert not qa('browser')['errors'] and not qa('browser')['requests']
assert len(qa('browser')['samples'])==21 and len(qa('trick-inputs'))==48
tests=qa('park')['tests']
assert len(tests)==10 and all(t['score']==10 and min(e['peak'] for e in t['landings'])>1 for t in tests)
save('BLACKBOX.json',dict(order='MF-ALP-004',status='Local playable study. Independent art review and John Barros approval pending.',unchanged=models,tripoJobs=0,desktop=delivery,recordedRun=dict(input='Automated key events on the live game',gateScore=q['score'],style=q['style'],dropM=q['drop'],simSeconds=q['ticks']/120,landings=land,compositorFrames=movie['received'],encodedFrames=movie['frames']),technical=dict(surfaceRuns=len(tests),manualOverrideRuns=len(qa('trick-inputs')),maxGripProxyErrorMetres=max(t['maxGripProxyErrorMetres'] for t in tests),offlineSamples=len(qa('browser')['samples'])),performance=dict(method=run['scenario'],limitations='One minute at 1280x720 after warm-up. Browser timing only. RSS summed across child processes can count shared pages more than once.',system=run['gpu'],memory=run['memoryBytes'],metrics=run['metrics'],peakSampledProcessGroupRSSKiB=max(x['rssKiB'] for x in host),power=host[0])))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert Path(p).is_file() and Path(p).stat().st_size,p
 rows.append(dict(RequirementId='MF04.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('01','Archive Timberline intact and reuse Supernova and the daylight artwork without reconstruction','lab/control/D.glb lab/references/daylight.jpg','archive/Timberline-003.zip proof/provenance.sha256 BLACKBOX.json')
row('02','Ride a downhill course with changing grade, raised takeoffs, landing slopes and snow banks','lab/src/route.js lab/src/state.js lab/src/forest.js','lab/proof/course.json lab/proof/park.json proof/Kestrel.mp4')
row('03','Give the trail irregular tree cover, nearby parallax and a destination that approaches','lab/src/forest.js lab/src/destination.js lab/src/kestrel/station.js','proof/station-check.txt lab/proof/course-169.jpg lab/proof/course-385.jpg lab/proof/course-457.jpg proof/Kestrel.mp4')
row('04','Vary groomed, powder, rippled and packed snow. Leave a persistent cut, break it in flight and kick snow out from the edge','lab/src/ground.glsl lab/src/snow.js lab/src/view.js','lab/proof/course-117.jpg lab/proof/course-91.jpg lab/proof/park.json lab/proof/browser.json proof/Kestrel.mp4')
row('05','Crouch, spring, pull the board toward the trailing glove, extend the opposite arm, reach and absorb','lab/src/kinematics.js lab/src/athlete.js lab/src/view.js','proof/Air.mp4 lab/proof/jump.json lab/proof/park.json lab/proof/skin.json')
row('06','Carry speed over four jumps. Spin both directions and land a double on the third. Keep the camera facing the line','lab/src/state.js lab/src/view.js lab/tools/record.mjs','lab/proof/inputs.json lab/proof/Movement.mp4 proof/Air.mp4')
row('07','Keep steering live, allow manual tricks, award landing points, and retain pause and resume','lab/src/main.js lab/src/index.html lab/tools/browser.mjs lab/tools/trick-inputs.mjs lab/tools/park.mjs','lab/proof/browser.json lab/proof/state.json lab/proof/trick-inputs.json lab/proof/park.json')
row('08','Deliver an offline course with gate scoring, game capture, slow motion and a one-minute browser performance check','src/benchmark.py src/delivery.sh lab/ALPINE.html lab/tools/bench.mjs','proof/Kestrel.mp4.json proof/Air.mp4.json lab/proof/run-1280-60.json lab/proof/host-60.jsonl README.md BLACKBOX.json')
row('09','Review the revised terrain, powder and athletic animation against the supplied direction','ART.md','authority/1-Photo-1.jpg authority/2-Photo-2.jpg authority/3-Photo-3.jpg authority/4-Photo-4.jpg proof/Kestrel.mp4 proof/Air.mp4','Independent art review and operator acceptance pending','Only John Barros can approve the revision','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
files.update(['lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt'])
for path in ['src','lab/src','lab/tools','lab/control','lab/references','lab/proof','proof']:
 files.update(str(f) for f in Path(path).rglob('*') if f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-004 • ALPINE / Kestrel Pass',continues='MF-ALP-003',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
