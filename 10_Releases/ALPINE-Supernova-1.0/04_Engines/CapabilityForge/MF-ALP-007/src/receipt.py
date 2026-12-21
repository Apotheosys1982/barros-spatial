from pathlib import Path as P
import hashlib,json
def sha(f):return hashlib.sha256(P(f).read_bytes()).hexdigest()
def save(p,obj):P(p).write_text(json.dumps(obj,indent=2)+'\n')
def qa(key):return json.loads(P('lab/proof/'+key+'.json').read_text())
files={'lab/ALPINE.html':'ALPINE-Cinema.html','proof/ALPINE-Cinema.mp4':'ALPINE-Cinema.mp4','proof/ALPINE-Cinema-Phone.mp4':'ALPINE-Cinema-Phone.mp4'}
delivery={f:sha(f) for f in files}
for p,f in files.items():assert sha(P.home()/'Desktop'/f)==delivery[p]
assert sha('lab/control/D.glb')==sha('../MF-ALP-006/lab/control/D.glb')
assert sha('../MF-ALP-006/lab/ALPINE.html')==sha(P.home()/'Desktop/ALPINE-Switchback.html')
assert not qa('browser')['errors'] and not qa('browser')['requests'] and len(qa('browser')['samples'])==24
assert qa('playback')['livePreserved'] and qa('playback')['imported']
assert qa('cut')['frames']==963 and not qa('cut')['errors']
assert len(qa('modes')['scenarios'])==12
assert all(max(row['max'])<.90 for row in qa('framing').values())
b=qa('run-1280-900');m=b['metrics']
assert b['app']==sha('lab/ALPINE.html') and not b['errors'] and b['samples'][-1]['at']-b['samples'][0]['at']>=900000
host=[json.loads(line) for line in P('lab/proof/host-900.jsonl').read_text().splitlines()]
forest=qa('forest')['pairs']
result=dict(order='MF-ALP-007',desktop=delivery,rider=sha('lab/control/D.glb'),interval=m['interval'],fps=m['fps'],laps=len(m['laps']),rssMiB=max(s['rssKiB'] for s in host)/1024,forestTriangleReduction=[min(s['reduction'] for s in forest),max(s['reduction'] for s in forest)],contact=qa('contact'),regression=qa('ik'),acceptance='Shoulder pinch flagged by operator. See MF-ALP-008. Artistic approval pending.')
save('BLACKBOX.json',result)
rows=[]
def row(section,label,impl,evidence,openWork='',why='',owner="ALPINE"):
 loc=impl.split();files=evidence.split()
 for p in loc+files:assert P(p).is_file() and P(p).stat().st_size,p
 rows.append(dict(RequirementId='MF07.%02d'%(1+len(rows)),Section=section,OriginalInstruction=label,AssignedResponsibility=owner,ImplementationLocation=loc,ImplementationStatus='Partial' if openWork else 'Implemented',VerificationStatus='Pending' if openWork else 'Verified',EvidencePath=files,OutstandingWork=openWork,BlockerWhereApplicable=why))
row('P0','Preserve Switchback Ridge and recover test race commands','lab/tools/recover.mjs','archive/Switchback-006.zip archive/Recovered-006.json BLACKBOX.json')
row('P1','Pressure, shoulder and hip posture, rig and semantic grab targets','lab/src/grips.js lab/src/athlete.js lab/src/kinematics.js ../../MotionForge/attachments.mjs','lab/proof/ik.json lab/proof/skin.json lab/proof/park.json lab/proof/contact.json lab/proof/palm.json lab/proof/roll.json')
row('P2','Six cameras with two live choices, independent replay and 720 highlight','lab/src/lenses.js lab/src/view.js lab/tools/capture.mjs','lab/proof/framing.json lab/proof/cut.json proof/ALPINE-Cinema.mp4')
row('P3','Extract deterministic recording, ghost, seeking, scoring, import and export','../../ReplayForge/timeline.mjs lab/src/cinema.js lab/src/ghost.js lab/src/state.js','lab/proof/ghost.json lab/proof/reuse.json lab/proof/playback.json lab/proof/modes.json')
row('P4','Terrain variation, tree tiers, station and trail identities','lab/src/route.js lab/src/forest.js lab/src/destination.js lab/src/ground.glsl','lab/proof/forest.json lab/proof/modes.json lab/proof/trail-basin.jpg lab/proof/trail-park.jpg')
row('P5','Adaptive score, ambient wind, contact, carving, powder and landing','lab/src/audio.js ../../GameAudioForge/Alpine/score.py','proof/media.json ../../GameAudioForge/Alpine/README.md proof/ALPINE-Cinema-Phone.mp4')
row('P6','Desktop and touch controls, independent regression and endurance test','lab/tools/bench.mjs lab/tools/browser.mjs lab/tools/independent.mjs src/benchmark.py','lab/proof/browser.json lab/proof/run-1280-900.json lab/proof/host-900.jsonl BLACKBOX.json README.md')
row('Approval','Artistic acceptance','README.md','lab/proof/hero.jpg proof/ALPINE-Cinema.mp4','Review the shoulder correction and continuity in MF-ALP-008','Operator reported sleeve pinch in close shots','Operator')
files={p for row in rows for p in row['ImplementationLocation']+row['EvidencePath']}
files.update(['lab/package.json','lab/package-lock.json','lab/THREE-LICENSE.txt','lab/ALPINE.html'])
for path in ['src','lab/src','lab/tools','lab/control','lab/references','lab/proof','proof']:
 files.update(str(f) for f in P(path).rglob('*') if f.is_file() and not f.name.startswith(('scope-','.')))
save('scope.json',dict(order='MF-ALP-007 • ALPINE / Freestyle Cinema',continues='MF-ALP-006',build='lab/ALPINE.html',inventory=[r['RequirementId'] for r in rows],requirements=rows,pinned={f:sha(f) for f in sorted(files)}))
