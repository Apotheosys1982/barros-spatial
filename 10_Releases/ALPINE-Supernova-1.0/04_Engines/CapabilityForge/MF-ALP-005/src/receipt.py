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
files={'lab/ALPINE.html':'ALPINE-Kestrel05.html','proof/Kestrel.mp4':'ALPINE-Kestrel05.mp4','proof/Grabs.mp4':'ALPINE-Grabs.mp4'}
delivery={name:check(path,Path.home()/'Desktop'/name) for path,name in files.items()}
q=qa('inputs')['finishState']['inspection']
landings=[e for e in q['events'] if e['name']=='LandingCompleted']
assert [e['grabName'] for e in landings]==['Weddle','','Weddle','Indy']
assert q['state']['score']==10 and q['state']['style']==2100
b=qa('browser')
assert len(b['samples'])==24 and not b['errors'] and not b['requests']
assert len(qa('trick-inputs'))==48 and len(qa('park')['tests'])==10
assert min(d['minDown'] for r in qa('palm') for d in r['data'].values())>.98
assert max(qa('roll').values())<.3
save('BLACKBOX.json',dict(order='MF-ALP-005',build=delivery,unchangedRider=check('lab/control/D.glb','../MF-ALP-004/lab/control/D.glb'),gateScore=10,style=2100,landings=landings,gloveChecks=qa('palm'),wristMaxStepRadians=qa('roll'),offlineSamples=len(b['samples']),acceptance='Operator review pending'))
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert Path(p).is_file() and Path(p).stat().st_size,p
 rows.append(dict(RequirementId='MF05.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('01','Check the hand positions against coaching references and keep both grabs','README.md lab/src/kinematics.js','lab/proof/park.json proof/Grabs.mp4')
row('02','Prefer the left-hand Weddle for the first and double spin, retain the right-hand Indy','lab/src/state.js lab/tools/record.mjs','lab/proof/inputs.json proof/Kestrel.mp4')
row('03','Allow selection of either grab on approach and in manual play','lab/src/main.js lab/src/index.html lab/tools/browser.mjs lab/tools/trick-inputs.mjs','lab/proof/browser.json lab/proof/trick-inputs.json')
row('04','Open the opposite arm with the palm down for each grab on Supernova','lab/src/athlete.js lab/tools/palm.mjs lab/tools/roll.mjs lab/tools/glove.mjs','proof/glove-basis.png lab/proof/palm.json lab/proof/roll.json proof/Grabs.mp4')
row('05','Keep the prior build, supply playable revision and a slow-motion replay','lab/ALPINE.html lab/tools/grabs.mjs src/delivery.sh','BLACKBOX.json lab/proof/grabs.json proof/Grabs.mp4.json')
row('06','Review athletic style and the airborne poses','README.md','proof/Grabs.mp4','Operator artistic review pending','John Barros retains visual approval','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
files.update(['lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt'])
for path in ['src','lab/src','lab/tools','lab/control','lab/references','lab/proof','proof']:
 files.update(str(f) for f in Path(path).rglob('*') if f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-005 • ALPINE / Kestrel Pass',continues='MF-ALP-004',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
