import json,hashlib
from pathlib import Path as P
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
paths=['../Whiteout-Ridge/WHITEOUT.html','../Whiteout-Ridge/WHITEOUT-source.zip','../Whiteout-Ridge/BLACKBOX.json','../Photo/Arroyo.html','../Ascendant/Aether.html','../V2/Continuity.html','../../../10_Releases/Whiteout-Netlify-Ridge/deploy.json']+[str(p) for p in P('../../../10_Releases/Whiteout-Netlify-Ridge/public').iterdir()]
if not P('baseline.json').exists():
 for p in paths:assert P(p).is_file(),p
 P('baseline.json').write_text(json.dumps({p:sha(P(p)) for p in paths},indent=2))
for p,h in json.load(open('baseline.json')).items():assert sha(P(p))==h,p
print('Preserved',len(paths),'files')
if P('scope.json').exists():quit()
groups={'preserve':'Ridge Netlify Arroyo Ascendant core environment artwork offline compact','art':'concept review projections visualQA gallery acceptance','motion':'ownership tapDrag sustain cancel focus sensitivity mirror tutorial accessibility conflict device','pose':'rest layered contact cell reset counter scope secondary gait pause recovery','robots':'identity states cracks flicker malfunction audio sparks pool plasma recovery','world':'rapier collapse floor rotate sleep walls nudge traversal checkpoint bounded','director':'shared seven variations signal events difficulty pacing replay win','mix':'recordings positional distance sync voices categories','test':'matched mission sustained peak physics mobile rendering clean','delivery':'html source video receipt report handoff registry reproduce scope'}
rows=[dict(RequirementId=g+'.'+k,OriginalInstruction=k,AssignedResponsibility=g,ImplementationStatus='Pending',VerificationStatus='Pending',OutstandingWork='verify',BlockerWhereApplicable='',EvidencePath=['kinetic/brief.md']) for g,keys in groups.items() for k in keys.split()]
P('scope.json').write_text(json.dumps(dict(order='RF-GAME-014D',continues=['RF-GAME-014C'],build='WHITEOUT.html',pinned={},inventory=[r['RequirementId'] for r in rows],requirements=rows),indent=2))
P('../../../00_MissionControl/latest-scope').write_text('04_Engines/RenderForge/Whiteout-Kinetic/scope.json\n')
