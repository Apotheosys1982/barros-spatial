import json
from pathlib import Path as P
p=P("README.md")
s=p.read_text().replace('WHITEOUT · Ashera','WHITEOUT · Arc').replace('successor to Flow','successor to Ashera').replace('sh review-frames.sh\n','sh review-frames.sh\nnode arc-test.mjs\nsh arc/replay.sh\n').replace('start with follow/pose.js','start with arc/take.js, arc/pose.js, arc/carry.js').replace('The empty follow-through uses follow/open.webp','The empty follow-through uses arc/arm.webp')
p.write_text(s+"""
## Arc inspection

Run arc-test.mjs after motion.sh. The timing is based on the third arm motion in a 30 Hz recording. The runtime uses continuous time and does not require the recording. The handoff clock is frame 175 in the reconstruction, with view units in screen heights. The final carry adjustment in anchor() changes vertical placement only, ending by the first 60 Hz open-hand key. The hand and the sphere share that adjustment. Keep the free object's origin tied to anchor(175).

The original studio frames under arc/ are the locked visual review. They precede the final vertical adjustment. Use the images from review-frames.sh and arc/replay.sh for the current game. To repeat the standalone study, redirect its output directory to a fresh location before running. The parent repo is optional for the archive build. The art gate validation and baseline integrity checks use the parent repo.
""")
p=P("capability.json")
d=json.loads(p.read_text())
d.update(identifier='renderforge.whiteout.arc',version='1.5.1',boundary='Local only. Shorter open wrist study approved. No physical phone or release qualification.')
d['modules']['carry'].update(entry='arc/carry.js')
d['modules']['throw']=dict(entry='arc/pose.js',path='arc/take.js',test='arc-test.mjs',scope='Cuff registration, three-phase open glove, separate depth and silhouette, arm-only exposure')
d['full']+=' && node arc-test.mjs && sh arc/replay.sh'
p.write_text(json.dumps(d,indent=2))
p=P('verify-flow.sh')
s=p.read_text().replace('python3 ../../../09_Verification/art_gate.py arc/art.json --through 5','if test -f ../../../09_Verification/art_gate.py; then python3 ../../../09_Verification/art_gate.py arc/art.json --through 5; fi')
p.write_text(s)
