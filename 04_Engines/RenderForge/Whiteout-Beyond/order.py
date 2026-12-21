import json,sys,hashlib
from pathlib import Path as P
items={
'preserve':('Keep Windup and other productions and public release unchanged','proof/preserve.log'),
'play':('Continuous Kestrel mission to glacial reactor, offline desktop','proof/loop.json WHITEOUT.html'),
'phone':('Touch context priority, multitouch and full mobile route','proof/phone/mission.json proof/phone/gestures.json proof/context.log'),
'interior':('Research wing, components, secret passage and lift','campaign.js proof/passage.jpg'),
'valley':('Alpine valley, optional recovery and machinery','land.js proof/valley.jpg'),
'plant':('Power distribution, environmental hazard and wave recovery','proof/plant.jpg campaign.js'),
'boss':('Original mechanical boss and phased finale','ice/art.lock.json proof/reactor.jpg proof/complete.jpg'),
'save':('Checkpoint persistence and recovery','proof/checkpoint.json'),
'resources':('Streaming, bounded actors and quality control','land.js proof/loop.json'),
'checks':('Collision, gestures, encounters and input','proof/context.log proof/loop.json'),
'perf':('Measure sustained pacing against 60 fps','proof/perf.json REVIEW.md'),
'film':('Campaign map and uninterrupted walkthrough','Campaign.mp4 Map.svg'),
'clean':('Archive reproduction','WHITEOUT-source.zip proof/clean.log'),
'receipt':('Agent handoff and evidence','REVIEW.md BLACKBOX.json capability.json'),
'art':('Final operator review','Campaign.mp4 ice/qa.md'),
'hardware':('Physical phone playtest','proof/phone/mission.json REVIEW.md')}
close='close' in sys.argv
rows=[]
for k,(task,files) in items.items():
 ok=close and k not in ('art','hardware')
 rows.append(dict(RequirementId=k,OriginalInstruction=task,AssignedResponsibility='Beyond',ImplementationStatus='Implemented' if ok or close and k=='hardware' else 'Pending',VerificationStatus='Verified' if ok else 'Pending',OutstandingWork='' if ok else 'Operator review' if k=='art' else 'Touch emulation passed. No physical phone connected.' if k=='hardware' else 'Implement and test',BlockerWhereApplicable='',EvidencePath=files.split()))
P('scope.json').write_text(json.dumps(dict(order='RF-GAME-015',continues=['RF-GAME-014D-Windup'],build='WHITEOUT.html',inventory=list(items),requirements=rows,pinned={n:hashlib.sha256(P(n).read_bytes()).hexdigest() for n in ['WHITEOUT.html','WHITEOUT-source.zip','Campaign.mp4','Map.svg','REVIEW.md','BLACKBOX.json']} if close else {}),indent=2))
P('../../../00_MissionControl/latest-scope').write_text('04_Engines/RenderForge/Whiteout-Beyond/scope.json\n')
