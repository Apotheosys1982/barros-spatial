from pathlib import Path
from base64 import b64encode
import json,html
out=Path('comparison.html')
ev=Path('evidence')
old=Path('../Frontier-Recreation/evidence')
def url(f):
 return 'data:image/jpeg;base64,'+b64encode(f.read_bytes()).decode()
sections=[]
def add(label,left,right,note):
 sections.append((label,url(left),url(right),note))
for view,title in [('overview','Garden overview'),('pool','Swimming pool'),('kitchen','Kitchen and living room'),('roof-garden','Roof garden'),('park','Playground')]:
 add(title,ev/f'Frontier-Recreation-{view}.jpg',ev/f'Frontier-Performance-{view}.jpg','Matched 1280 × 800 camera preset · daylight · autonomous actors can move between captures')
for view,title in [('editor','Room designer'),('bird','Bluebird rooftop')]:
 add(title,ev/f'Frontier-Recreation-{view}.jpg',ev/f'Frontier-Performance-{view}.jpg','1280 × 800 · same action sequence · active gameplay with autonomous animation')
for j,r in enumerate(json.loads((ev/'portals.json').read_text())['rooms'],1):
 name='room-%02d.jpg'%j
 add(r['inside']['name'],old/name,ev/name,'1120 × 700 · same doorway and walk command · animation and clock can differ')
out.write_text("""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Frontier Ground · Comparison album</title>
<style>
*{box-sizing:border-box}body{color:#14392e;background:#faf6ea;font:16px/1.5 system-ui;margin:0 auto;padding:2em 0;width:min(94%,1200px)}
header,nav,footer{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
header{border-bottom:1px solid #bcbba2;padding-bottom:12px;text-transform:uppercase;letter-spacing:.16em;font-size:12px;font-weight:650}
h1{font:600 clamp(32px,5vw,62px)/1.1 Georgia;margin:24px 0 16px}p{margin:8px 0 15px}
select,button{color:inherit;background:transparent;padding:10px 14px;font:600 15px system-ui;border-radius:30px;border:1px solid #8a9484;cursor:pointer}
button:hover,button:focus-visible{background:#184635;color:white}select{max-width:68vw}
figure{margin:15px 0;position:relative;overflow:hidden;background:#0d2e25;border-radius:14px;--cut:50%}
img{display:block;width:100%;user-select:none}#revised{position:absolute;inset:0;clip-path:inset(0 0 0 var(--cut))}
label{position:absolute;top:12px;left:12px;padding:4px 10px;background:#0c2f29df;color:white;border-radius:14px;font-size:12px}
label.end{left:auto;right:12px}#divider{position:absolute;top:0;bottom:0;width:2px;left:var(--cut);background:#fffce6;pointer-events:none;box-shadow:0 0 8px #2338}
input{accent-color:#1a553e;display:block;width:100%;height:28px;cursor:ew-resize}small{font-size:13px}
footer{margin:14px 0}.arrows{display:flex;gap:8px}figure{touch-action:pan-y;cursor:ew-resize}
</style>
<header><span>Barros Spatial</span><span>FG-PERF-002 · visual inspection</span></header>
<h1>Frontier Ground</h1><p>Drag across a frame to compare the two builds. Use the arrows to visit five camera presets, two activities and all twelve treehouses.</p>
<nav><select id="choose" aria-label="Camera"></select><b id="counter"></b><div class="arrows"><button id="prev" aria-label="Previous view">←</button><button id="next" aria-label="Next view">→</button></div></nav>
<figure><img alt="Recreation and Imagination" id="base" draggable="false"><img alt="Performance revision" id="revised" draggable="false"><div id="divider"></div><label>Recreation</label><label class="end">Performance</label></figure>
<input type="range" min="0" max="100" value="50" aria-label="Compare before and after">
<footer><small id="note"></small><button id="center">Center split</button></footer>
<script>
const frames="""+json.dumps(sections).replace('</','<\\/')+"""
const q=s=>document.querySelector(s), f=q('figure'), select=q('select'), slider=q('input')
frames.forEach((a,i)=>select.add(new Option(a[0],i)))
function show(i){i=(i+frames.length)%frames.length;select.value=i;const [name,a,b,note]=frames[i];q('#base').src=a;q('#revised').src=b;q('#note').textContent=note;q('#counter').textContent=(i+1)+' / '+frames.length}
function cut(n){slider.value=n;f.style.setProperty('--cut',slider.value+'%')}
function move(e){const box=f.getBoundingClientRect();cut(100*(e.clientX-box.left)/box.width)}
f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);move(e)}
f.onpointermove=e=>{if(f.hasPointerCapture(e.pointerId))move(e)}
slider.oninput=()=>cut(slider.value)
q('#prev').onclick=()=>show(+select.value-1)
q('#next').onclick=()=>show(+select.value+1)
q('#center').onclick=()=>cut(50)
select.onchange=()=>show(+select.value)
show(0)
</script></html>""")
