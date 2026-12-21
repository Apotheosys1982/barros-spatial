from pathlib import Path as P
import json
p=P('follow/art.json')
d=json.loads(p.read_text())
for g in d['gates'][2:5]:g['status']='pass'
d['gates'][3].update(texture='open.webp',detailRender='leave.jpg')
d['gates'][4].update(hero='empty.jpg',alternate='normal.jpg')
p.write_text(json.dumps(d,indent=2))
for f,repls in {
'package.py':[("['grip','motion'","['follow','grip','motion'")],
'preserve.sh':[('power grip;','power grip follow;')],
'verify-flow.sh':[('sh grip/inspect.sh','sh follow/inspect.sh')],
'flow-scope.py':[("items.update({","""items.update({
 'follow':('Drop the claw, restore human taper and return to base','follow/art.lock.json proof/throw-strip.jpg proof/grip.json'),""")],
'motion.mjs':[(' const frames=a=>',''' const resting=trace.find(q=>q.i>last&&q.phase==='rest')
 assert(resting.i-last<=14 && resting.i-last>3)
 assert(trace.slice(last+1,resting.i).every(q=>!q.prop&&(!q.grip||q.grip.cell===2)))
 const frames=a=>'''),('firstFree:released.i','firstFree:released.i,baseHand:resting.i')],
'README.md':[('WHITEOUT · Flow','WHITEOUT · Ashera'),('successor to Kinetic','successor to Flow'),('to reload','to reset ammo'),('For the current hand animation, start with flow.js','For the current hand animation, start with follow/pose.js, flow.js'),('Finger motion for the separate orb and pack poses lives in fingers.js.', 'Each carry pose includes its prop. The empty follow-through uses follow/open.webp and hands off to the original resting layer. The legacy finger rig applies to the transition glove.')],
'review-frames.sh':[('179 190 198','179 190 202')],
}.items():
 p=P(f);s=p.read_text()
 for a,b in repls:s=s.replace(a,b)
 p.write_text(s)
