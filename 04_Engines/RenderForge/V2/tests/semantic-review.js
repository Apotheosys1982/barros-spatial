// Minimal local inspection index generated alongside the evidence. No fetch or server.
export default ({rows,nodes,records,resolution,build})=>`<!doctype html>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Solace · Visual correspondence</title>
<style>
*{box-sizing:border-box} body{background:#181c19;color:#eee8dc;font:15px/1.55 system-ui,sans-serif;max-width:1480px;margin:4vw auto;padding:0 4vw}
h1{font:normal clamp(34px,4vw,61px)/1.1 Georgia,serif;margin:13px 0}small,figcaption{color:#c0c6bb}
select,button{font:inherit;background:#252e2a;color:#fff;border:1px solid #627667;padding:.45em .8em;margin:.3em 4px .3em 0;border-radius:6px;max-width:100%}
button{cursor:pointer}section{display:grid;grid-template-columns:1fr 1.2fr;gap:20px}figure{margin:12px 0}
div{position:relative}img,svg{display:block;width:100%}svg{position:absolute;inset:0;height:100%;pointer-events:none}
p{max-width:900px} strong{color:#e8ad7b} @media(max-width:740px){section{grid-template-columns:1fr}}
</style>
<small>BARROS SPATIAL &nbsp; / &nbsp; SOLACE &nbsp; / &nbsp; ${build.slice(0,12)}</small>
<h1>Visual correspondence</h1>
<p>Choose a feature to inspect its marked area in the design and its visible mesh group in the browser. Toggle the ID pass to see occlusions. The two cameras differ. A bounding rectangle may include several parts batched into one mesh.</p>
<select id="item"></select><select id="camera"></select><button id="layers">Show ID pass</button>
<section>
<figure><div><img id="art" alt="Design reference"><svg id="polygon" viewBox="0 0 678 452"></svg></div><figcaption>Locked artwork · manually marked region</figcaption></figure>
<figure><div><img id="shot" alt="Runtime"><svg id="region" viewBox="0 0 ${resolution.join(' ')}"></svg></div><figcaption id="counts"></figcaption></figure>
</section>
<p id="note"></p><p id="lattice"></p><small>Mesh ID coverage establishes visible presence only. The ID pass treats glazing as opaque and excludes sky, reflected geometry and shading.</small>
<script>
const rows=${JSON.stringify(rows)},refs=${JSON.stringify(records)},get=id=>document.getElementById(id)
let ids=false
const item=get('item'),cam=get('camera')
rows.forEach((f,i)=>item.add(new Option(f.zone+' / '+f.id,i)))
function choose(){
 const f=rows[item.value];cam.length=0
 f.views.slice().sort((a,b)=>f.counts[b].pixels-f.counts[a].pixels).forEach(v=>cam.add(new Option(v,v)))
 get('art').src='../../'+refs[f.zone].artwork
 get('polygon').innerHTML='<polygon points="'+f.polygon.join(' ')+'" stroke="#fa6244" stroke-width="2.6" fill="#fa624422"/>'
 get('lattice').innerHTML=f.openings?'The artwork shows '+f.openings.length+' apertures, and the <a style="color:#f8c8a6" href="screenElevation-ids.png">isolated mesh</a> shows '+f.counts.screenElevation.holes+'. Foliage and framing obscure part of the screen in the full scene.':''
 get('note').textContent=f.feature+' · '+f.assembly+' / '+f.material+' · '+f.finding+' · '+f.nodes.join(', ')
 show()
}
function show(){
 const v=cam.value,a=rows[item.value].counts[v]
 get('shot').src=v+(ids?'-ids.png':'.jpg')
 get('layers').textContent=ids?'Show display pass':'Show ID pass'
 get('counts').textContent=a.pixels.toLocaleString()+' visible pixels'+(a.holes!=null?' · '+a.holes+' enclosed openings':'')
 const [x,y,r,b]=a.rectangle||[0,0,0,0]
 get('region').innerHTML=a.pixels?'<rect x="'+x+'" y="'+y+'" width="'+(r-x+1)+'" height="'+(b-y+1)+'" fill="none" stroke="#fa6244" stroke-width="3"/>':''
}
get('layers').onclick=()=>{ids=!ids;show()};item.onchange=choose;cam.onchange=show;choose()
</script>`
