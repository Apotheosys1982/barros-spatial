import json,hashlib,sys
from pathlib import Path as P
def hashfile(name): return hashlib.sha256(P(name).read_bytes()).hexdigest()
items={'original':('Preserve Ridge and Kinetic art, game and publication','proof/preserve.log'),'cube':('Remove amber block and disk','flow.js proof/contact.jpg'),'response':('Fictional light response','proof/flow.json proof/response.jpg'),'motion':('Character anticipation, independent wrist, follow through','proof/pulse.jpg proof/flow.json'),'continuity':('Continuous projected pulse handoff','nova.js proof/flow.json'),'gesture':('Thumb controls and zoom','proof/phone/gestures.json'),'offline':('Standalone play through, desktop and phone','proof/loop.json proof/phone/mission.json'),'review':('Animation review clip','Motion.mp4'),'handoff':('Source and checks','WHITEOUT-source.zip REVIEW.md'),'art':('Operator artistic decision','Motion.mp4'),'real':('Real weapon operating research and procedure','REVIEW.md')}
items.update({
 'follow':('Drop the claw, restore human taper and return to base','follow/art.lock.json proof/throw-strip.jpg proof/grip.json'),
 'grips':('Integrated gloved reference poses for orb and black bank','grip/hold.png grip/art.lock.json proof/overview.jpg'),
 'release':('Separate follow through and controlled handoff','grip/release.png proof/grip.json'),
 'magic':('Palm receives a fictional crystal that extinguishes as the fingers close','proof/palm-strip.jpg proof/grip.json'),
 'black':('Black sleeve, glove, and slim black pack','motion/black.png proof/overview.jpg power/art.lock.json'),
 'anatomy':('Keep source left-palm orientation and interpolate the fist','proof/hand.json proof/palm-strip.jpg proof/glove-review.jpg motion/landmarks.js'),
 'fingers':('Finger and wrist variation','proof/flow.json fingers.js'),
 'field':('Glowing ball and area response','proof/orb.json proof/field.jpg'),
 'balance':('Recovery window at empty','proof/flow.json'),
 'clean':('Independent rebuild from archive','proof/clean.log'),
})
items.update({
 'arc':('Use operator arm crops for artwork and throw rhythm','arc/spec.md arc/art.lock.json proof/arc.json'),
 'hybrid':('All three black forearm poses from approved strip and short moving exposure','arc/pose.js proof/arc.jpg Throw.mp4'),
 'return':('No lingering claw, clean base recovery','proof/grip.json'),
})
items['backswing']=('Angle back, fully exit left and return to the approved forward throw','arc/take.js proof/visibility.json proof/windup.jpg Throw.mp4')
closing='close' in sys.argv
rows=[]
for id,(task,files) in items.items():
 status='Implemented' if closing else 'Pending'
 verify,work=('Verified','') if closing else ('Pending','Inspect')
 if id=='art':status=verify='Pending';work='Operator review'
 if id=='real':status='Excluded';verify='Excluded';work='Real weapon use is outside the fictional animation scope'
 rows.append(dict(RequirementId=id,OriginalInstruction=task,AssignedResponsibility='WHITEOUT',ImplementationStatus=status,VerificationStatus=verify,OutstandingWork=work,BlockerWhereApplicable='',EvidencePath=files.split()))
P('scope.json').write_text(json.dumps(dict(order='RF-GAME-014D-Windup',continues=['RF-GAME-014D-Arc'],build='WHITEOUT.html',inventory=list(items),requirements=rows,pinned={n:hashfile(n) for n in ['WHITEOUT.html','WHITEOUT-source.zip','Motion.mp4','Throw.mp4','REVIEW.md']} if closing else {}),indent=2))
P('../../../00_MissionControl/latest-scope').write_text('04_Engines/RenderForge/Whiteout-Windup/scope.json\n')
