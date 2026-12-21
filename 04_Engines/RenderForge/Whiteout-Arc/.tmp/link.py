from pathlib import Path as P
p=P('flow.js')
s=p.read_text().replace('gripLayer,pivot','gripLayer').replace('import {radiance}',"""import {createArc} from './arc/pose.js'
import {anchor} from './arc/take.js'
import {radiance}""").replace('const exit=pivot(frame(pulse,handoff))','const exit=anchor(175)').replace('const grips=await gripLayer(root)','const grips=await gripLayer(root),arc=await createArc(root)').replace('grips.set(0,null);','grips.set(0,null);arc(0);').replace('const grip=grips.set(p,f,!!secondary,handoff,zone)','const grip=secondary?arc(p,handoff,zone):grips.set(p,f,false,handoff,zone)').replace('const point=pivot(f)','const point=grip')
p.write_text(s)
s=P('follow/studio.mjs').read_text().replace('follow/','arc/').replace("h.getObjectByName('Authored grips')","h.getObjectByName('Throw sleeve')")
s=s[:s.index('{cell:')]+'''{rest:0,carry:-.218,load:-.29,back:-.37,rise:-.438,peak:-.51,pass:-.54,empty:-.563,leave:-.581,turn:-.599,roll:-.617,drop:-.635,low:-.653,end:-.689,normal:-.78}'''+s[s.index(')){\nconst report'):]
P('arc/studio.mjs').write_text(s)
P('arc/inspect.sh').write_text('''set -eu
node arc/studio.mjs
for i in rest carry load back rise peak pass empty leave turn roll drop low end normal;do cat arc/$i.jpg;done|ffmpeg -loglevel error -y -f image2pipe -vcodec mjpeg -i - -vf 'scale=400:-2,tile=3x5' -q:v 2 -frames:v 1 proof/study.jpg
''')
