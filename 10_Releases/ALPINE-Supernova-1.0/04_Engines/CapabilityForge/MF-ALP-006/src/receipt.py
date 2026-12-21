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
files={'lab/ALPINE.html':'ALPINE-Switchback.html','proof/Switchback.mp4':'ALPINE-Switchback.mp4','proof/ALPINE-Grabs.mp4':'ALPINE-Grabs.mp4'}
delivery={name:check(path,Path.home()/'Desktop'/name) for path,name in files.items()}
q=qa('inputs')['finishState']['inspection']
landings=[e for e in q['events'] if e['name']=='LandingCompleted']
assert [e['grabName'] for e in landings]==['Weddle','','Weddle','Indy']
assert q['state']['score']==15 and q['state']['style']==2100
b=qa('browser')
assert len(b['samples'])==24 and not b['errors'] and not b['requests']
assert len(qa('trick-inputs'))==48 and len(qa('park')['tests'])==10
assert min(d['minDown'] for r in qa('palm') for d in r['data'].values())>.98
r=qa('race')
k=qa('course')
assert not r['errors'] and not k['errors'] and k['finish']['state']['score']==10
assert r['best']['state']['score']==15 and q['state']['ticks']<r['best']['state']['ticks']
assert k['paused']['ghost']==k['restored']['ghost'] and k['switched']['ghost']==None
assert qa('ik')['delta']==0
save('BLACKBOX.json',dict(order='MF-ALP-006',desktop=delivery,rider=check('lab/control/D.glb','../MF-ALP-005/lab/control/D.glb'),reference=check('proof/ALPINE-Grabs.mp4','../MF-ALP-005/proof/Grabs.mp4'),first=r['best']['state']['ticks']/120,second=q['state']['ticks']/120,gates=15,style=q['state']['style'],solver=sha('../../MotionForge/two-bone.mjs'),regression=qa('ik'),replay=qa('ghost'),acceptance='Local gameplay study. Operator decision pending.'))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert Path(p).is_file() and Path(p).stat().st_size,p
 rows.append(dict(RequirementId='MF06.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('01','Keep Kestrel, add a separate selectable descent with more twists and turns','lab/src/route.js lab/src/state.js lab/src/view.js lab/src/forest.js lab/src/index.html','lab/proof/menu.jpg lab/proof/course.json lab/proof/ghost.json proof/Switchback.mp4')
row('02','Race the previous best with course-specific recordings and a live animated ghost','lab/src/ghost.js lab/src/pacer.js lab/src/main.js lab/tools/record.mjs','lab/proof/race.json lab/proof/inputs.json lab/proof/return.jpg proof/Switchback.mp4')
row('03','Check recording fidelity, slower and faster results, reload, pause, resume, ghost toggle and course isolation','lab/tools/ride.mjs lab/tools/browser.mjs lab/tools/ghost.mjs','lab/proof/ghost.json lab/proof/course.json lab/proof/browser.json')
row('04','Preserve the existing grabs for inspection and extract reusable MotionForge inverse kinematics','lab/src/kinematics.js lab/src/athlete.js lab/tools/ik.mjs','lab/proof/ik.json lab/proof/palm.json proof/ik-contract.md proof/ALPINE-Grabs.mp4 BLACKBOX.json')
row('05','Provide local playable, replay and instructions','lab/ALPINE.html src/export.sh','README.md proof/Switchback.json BLACKBOX.json')
row('06','Retain operator review of grab style and new course','README.md','proof/ALPINE-Grabs.mp4 proof/Switchback.mp4','Operator approval pending','John Barros retains artistic authority','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
files.update(['lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt'])
for path in ['src','lab/src','lab/tools','lab/control','lab/references','lab/proof','proof']:
 files.update(str(f) for f in Path(path).rglob('*') if f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-006 • ALPINE / Switchback Ridge',continues='MF-ALP-005',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
