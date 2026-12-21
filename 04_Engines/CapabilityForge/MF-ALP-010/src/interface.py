from pathlib import Path as P
import re
def get(f):return (P('lab/src')/f).read_text()
def save(f,s):(P('lab/src')/f).write_text(s)
s=get('view.js')
s=re.sub("import A from .*?import D from", "import D from",s,flags=re.S)
s=s.replace('const models={A,B,C,D}', 'const models={D,atlas:D,cut:D,base:D}')
s=s.replace("const method=which==='D'&&!opt.inspector?opt.method:'base'", "const method=opt.method||which")
s=s.replace('display(q,method)','display(q,method,opt.poseID)').replace("  if(method&&method!=='base')q={...q,corrected:true}","")
s=s.replace('const pose=rider.update', 'const pose=activePose?{}:rider.update')
s=s.replace("if(opt.inspector&&opt.part", "if(!activePose&&opt.inspector&&opt.part")
s=s.replace('bones:rider.bones.length,triangles:rider.triangles','mix:activePose?display.mix:null,bones:activePose?0:rider.bones.length,triangles:activePose?display.triangles:rider.triangles')
s=s.replace('dispose(){rival.dispose()', 'dispose(){display.dispose();rival.dispose()')
s=s.replace('const r=opt.deck?0.58:Math.max(3.53,2.02/cam.aspect)','const r=opt.deck?0.58:Math.max(2.75,2.57/cam.aspect)')
save('view.js',s)
s=get('index.html').replace('Weddle Study','PoseAtlas').replace('Weddle study / 08','PoseAtlas / 10').replace('Compare Weddle','Study the run')
s=re.sub('id="variant">.*?</select>', 'id="variant"><option selected value="atlas">PoseAtlas · Blended</option><option value="cut">PoseAtlas · Direct</option><option value="base">Previous rig</option></select>',s)
s=re.sub('id="method">.*?</select>', 'id="method"><option selected value="atlas">Atlas · Blended</option><option value="cut">Atlas · Direct</option><option value="base">Previous rig</option></select>',s)
s=re.sub('id="note">.*?</p>', 'id="note">Choose a run or inspect each posture in 3D.</p>',s)
s=s.replace('<select aria-label="Component"', '<select id="samplePose" aria-label="Full athlete posture"></select><select aria-label="Component"')
s=s.replace('.pick select,#part{','.pick select,#samplePose,#part{')
s=s.replace('</style>','''#studio .glass{flex-wrap:wrap;max-width:95vw;justify-content:center}#samplePose{pointer-events:auto}#studio [hidden]{display:none!important}#move{min-width:8em}
@media(max-width:700px){.cutbar{max-width:96vw;gap:4px}.cutbar select{max-width:40vw}#studio .glass{padding:7px;gap:5px}#studio input[type=range]{width:86px}}
</style>''')
save('index.html',s)
s="import {names} from './flow.js'\n"+get('main.js').replace('MF-ALP-008','MF-ALP-010')
s=s.replace("let orbit=null,deck=false", """$('samplePose').replaceChildren(new Option('Interactive stance',''),...Object.entries(names).map(([id,name])=>new Option(id+'  ·  '+name,id)))
$('samplePose').onchange=()=>{deck=false;$('deck').textContent='Deck view';studio()}
let orbit=null,deck=false""")
s=s.replace(" const edge=Number($('bank').value)*.01", """ const poseID=$('samplePose').hidden?'':$('samplePose').value
 for(const id of ['bank','load'])$(id).parentElement.hidden=!!poseID
 const edge=poseID?0:Number($('bank').value)*.01""")
s=s.replace('inspector:true,az','inspector:true,poseID,az')
s=s.replace("$('part').hidden=selector.value!=='D'", """$('part').hidden=selector.value!=='base'
 $('samplePose').hidden=!$('part').hidden
 $('method').value=selector.value""")
s=s.replace("sample:(q,steps=[])","renderInspection:(q,o)=>gl.draw(q,{...option,...o}),sample:(q,steps=[])")
save('main.js',s)
s="import {names} from './flow.js'\n"+get('cinema.js').replace("shot.activePose?'Held model'", "shot.activePose?shot.activePose+' · '+names[shot.activePose]")
save('cinema.js',s)
save('ghost.js',get('ghost.js').replace('barros.alpine.ghost.8.','barros.alpine.ghost.10.'))
