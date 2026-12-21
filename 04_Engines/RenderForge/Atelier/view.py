from pathlib import Path
import base64
root=Path('evidence')
pages={'Rebuild':('old-front','front'),'Reverse':('old-reverse','reverse'),'Detail':('old-chair','chair'),'Lounge':('no-bounce','bounce'),'Chair':('seat-off','seat-on'),'Sampling':('bounce','offline')}
def img(n):
 if (root/(n+'.jpg')).exists():return 'data:image/jpeg;base64,'+base64.b64encode((root/(n+'.jpg')).read_bytes()).decode()
 return 'data:image/png;base64,'+base64.b64encode((root/(n+'.png')).read_bytes()).decode()
import json
source={key:img(key) for pair in pages.values() for key in pair}
Path('Compare.html').write_text("""<!doctype html><meta charset=utf-8><title>Aether · RenderForge lighting review</title>
<style>body{background:#0e1014;color:#efe8de;font:15px system-ui;margin:3vh auto;width:min(96vw,145vh)}header,footer{display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin:12px 0}strong{font:26px Georgia;margin-right:auto}button{border:1px solid #777;background:transparent;color:inherit;padding:8px 13px;border-radius:6px;cursor:pointer}button.active{background:#ffd393;color:#201811}main{position:relative;aspect-ratio:16/9}img{position:absolute;inset:0;width:100%}i{position:absolute;height:100%;width:2px;background:#fff}input{flex:1;accent-color:#ffc882}small{color:#c6b8a9}</style>
<header><strong>Aether Observatory</strong><span id=tabs></span></header>
<main id=mainBox><img id=rightImg><img id=leftImg><i id=line></i></main>
<footer><span id=l></span><input aria-label="Comparison position" id=slider type=range min=0 max=100 value=50><span id=r></span></footer>
<small>Drag to compare. First three views change the complete rendering pipeline. GI pairs lock exposure at 1.08. Sampling uses identical lighting.</small>
<script>const images="""+json.dumps(source)+""",pages="""+json.dumps(pages)+"""
function draw(){line.style.left=slider.value+'%';leftImg.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)'}
for(const [key,pair] of Object.entries(pages)){
 const b=document.createElement('button');tabs.append(b);b.textContent=key
 b.onclick=()=>{for(const btn of tabs.children)btn.classList.toggle('active',btn===b)
 mainBox.style.aspectRatio=pair[0].startsWith("old")?"5/3":"16/9";leftImg.src=images[pair[0]];rightImg.src=images[pair[1]]
 if(pair[0].startsWith('old')){l.textContent='Summit';r.textContent='Atelier';return}
 l.textContent=key==='Sampling'?'Realtime':'Bounce off';r.textContent=key==='Sampling'?'Offline 16 offsets':'Bounce on'}
}
slider.oninput=draw;draw();tabs.children[0].click()
</script>""")
