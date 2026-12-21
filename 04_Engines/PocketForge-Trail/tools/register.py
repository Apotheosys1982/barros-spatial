from pathlib import Path
import hashlib,json,sys,re
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
A=['Recovery.md evidence/preservation.sha','art.json art.lock.json art/direction.md art/pixels.md','src/app.js','src/sprites.js data/characters.json','src/scene.js src/art.js','src/scene.js','src/world.js tools/world.mjs','study/qa.md','data/world.json src/art.js','src/game.js','src/audio.js','dist/Lanternwood.html','src/editor.js dist/Editor.html','Handbook.md','Measurements.md','BLACKBOX.md','README.md']
report=Path('status.json')
status=json.loads(report.read_text()) if report.exists() else {}
req=[];stack=[];phase=-1
for line,x in enumerate(Path('Blueprint.txt').read_text().splitlines(),1):
 if line<1 or not x.strip():continue
 n=len(x)-len(x.lstrip());s=x.strip()
 if n==2:phase=int(s[5:7]) if s.startswith('Phase') else -1
 if line>=1156:phase=-1
 while stack and stack[-1][0]>=n:stack.pop()
 if s.endswith(':') and line<1156:
  stack.append((n,s[:-1]));continue
 key='PF.%04d'%line
 links,why=status.get(str(phase),[[], 'Pending evidence'])
 paths=['Blueprint.txt']+links
 title='/'.join(t for _,t in stack)
 for pattern,note in status.get('limits',[]):
  if re.search(pattern,title+' '+s,re.I):why=note;break
 loc=A[phase].split() if phase>=0 else ['Blueprint.txt']
 req.append(dict(RequirementId=key,OriginalInstruction=s,Section=title,AssignedResponsibility='PocketForge / '+str(phase),ImplementationLocation=loc,ImplementationStatus='Qualified in part' if why else 'Implemented',VerificationStatus='Partial' if why else 'Verified',EvidencePath=list(dict.fromkeys(paths+[p for p in loc if Path(p).is_file()])),OutstandingWork=why,BlockerWhereApplicable=''))
pins={str(p):sha(p) for p in sorted(Path('.').rglob('*')) if p.is_file() and 'node_modules' not in p.parts and not p.name.startswith('.') and p.suffix not in ['.zip','.log','.pyc'] and p.name not in ['scope.json','SHA256SUMS']}
Path('scope.json').write_text(json.dumps(dict(order='PF-PIXELDIORAMA-001',continues='FG-PERF-002 / isolated new game',build='dist/Lanternwood.html',inventory=[r['RequirementId'] for r in req],requirements=req,pinned=pins),indent=1))
print(len(req),'addresses',len(pins),'pins')
