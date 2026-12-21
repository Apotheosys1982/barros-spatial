import {renderer,camera,studio,load} from './recipes/view.js'
const $=s=>document.querySelector(s)
const data={
 cat:['Tabby','Frontier Ground','Silver tabby','Keep the live rig for gameplay','The 20-bone walk keeps the sampled joints aligned and batches the body into three material groups. Its file is larger. The clip captures a single gait and omits the live torso and tail deformation.'],
 sofa:['Sofa','Aether','Velvet sofa','Use for portable upholstery','The Blender version adds a slight crown to the cushions and reshapes the arms. The Sculta version is a smaller, simpler blockout. Keep the procedural sofa when the scene already builds it from code.'],
 quilt:['Quilt','Solace — Arroyo','Terracotta coverlet','Use simulation for fold studies','Gravity draws in the corners and deepens the folds. The stitched top and woven maps come from Arroyo. This trial relaxes an already shaped quilt. The hem still needs an in-room fit check.'],
 house:['Cottage','Lanternwood','Woodland cottage','Keep the instanced village','The cottage retains its pixel edges after a sampler correction. Select Batched to compare the existing material grouping with the Blender export. Both reduce submissions to the same level.']
}
const r=renderer(),stage=$('#stage'),canvas=r.domElement
canvas.tabIndex=0;canvas.setAttribute('aria-label','Synchronized 3D views');stage.append(canvas)
r.setPixelRatio(Math.min(devicePixelRatio,2));r.setScissorTest(true)
let id,scenes,assets,play=true,t=0,yaw=0,pitch=0,zoom=1,dirty=true,serial=0
const labels={base:'Source',packed:'Batched',sculta:'Sculta'}
const cmp=$('#compare')
function reset(){yaw=pitch=0;zoom=1;dirty=true}
function release(scenes){for(const scene of scenes||[])scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.shadow?.dispose();o.skeleton?.dispose();for(const v of Object.values(o.material||{}))if(v?.isTexture)v.dispose()})}
async function compare(){
 const seq=++serial
 const left=cmp.value==='sculta'?'trial/sculta':cmp.value+'/'+id,right='trial/'+id
 const a=await Promise.all([left,right].map(key=>load('data:model/gltf-binary;base64,'+files[key])))
 const newScenes=a.map(m=>studio(m,a[0]))
 if(seq!==serial){release(newScenes);return}
 release(scenes);assets=a;scenes=newScenes;dirty=true
 $('#colA').textContent=$('#nameA').textContent=labels[cmp.value]
 const rows=[['GLB size',(_,k)=>(files[k].length*.75/1024).toFixed(1)+' KiB'],['Triangles',s=>s.tris.toLocaleString('en-US')],['Added draw calls',(_,k)=>bench[k].calls],['Frame p95',(_,k)=>bench[k].p95.toFixed(1)+' ms']]
 $('tbody').innerHTML=rows.map(([name,fn])=>'<tr><td>'+name+'</td><td>'+fn(a[0].stats,left)+'</td><td>'+fn(a[1].stats,right)+'</td></tr>').join('')
 document.body.dataset.ready=id+'-'+cmp.value
}
function show(key){
 id=key;reset();t=0
 for(const b of $('nav').children)b.setAttribute('aria-pressed',b.dataset.key===key)
 const [short,origin,title,call,note]=data[key]
 for(const [k,v] of Object.entries({title,origin,call,note}))$('#'+k).textContent=v
 cmp.replaceChildren(...Object.keys(labels).filter(x=>x==='base'||x==='packed'&&['house','sofa'].includes(id)||x==='sculta'&&id==='sofa').map(x=>new Option(labels[x],x)))
 cmp.disabled=cmp.options.length===1
 $('#motion').hidden=id!=='cat';compare()
}
for(const k in data){const b=document.createElement('button');b.dataset.key=k;b.textContent=data[k][0];b.onclick=()=>show(k);$('nav').append(b)}
cmp.onchange=compare;$('#reset').onclick=reset
function scale(n){zoom=Math.max(.65,Math.min(3.5,zoom*n));dirty=true}
$('#plus').onclick=()=>scale(1.2);$('#minus').onclick=()=>scale(.83)
$('#motion').onclick=e=>{play=!play;e.target.textContent=play?'Pause':'Play'}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.002))}
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
function turn(x,y){yaw-=x;pitch=Math.max(-.6,Math.min(.92,pitch+y));dirty=true}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))turn(e.movementX*.012,e.movementY*.009)}
canvas.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();turn((e.key==='ArrowRight')*.18-(e.key==='ArrowLeft')*.18,(e.key==='ArrowUp')*.14-(e.key==='ArrowDown')*.14)}}
function size(){r.setSize(stage.clientWidth,stage.clientHeight,false);dirty=true}
new ResizeObserver(size).observe(stage);size()
let last=performance.now()
function render(now){
 requestAnimationFrame(render)
 if(id==='cat'&&play){t=(t+Math.min(.06,(now-last)/1000))%1;dirty=true}
 last=now
 if(!scenes||!dirty)return
 const col=matchMedia('(max-width:760px)').matches,w=stage.clientWidth/(col?1:2),h=stage.clientHeight/(col?2:1),cam=camera(id,w/h,yaw,pitch,zoom)
 for(let i=0;i<2;i++){
  const x=col?0:i*w,y=col?(1-i)*h:0
  r.setViewport(x,y,w,h);r.setScissor(x,y,w,h);assets[i].pose(t);r.render(scenes[i],cam)
 }
 dirty=false
}
show('cat');requestAnimationFrame(render)
