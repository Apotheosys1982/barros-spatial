import {compile,surfaces,catalog,object} from './world.js'
import {stage,climates} from './scene.js'
import {moduleFor} from './game.js'
import data from '../data/world.json'
import css from './editor.css'
document.body.innerHTML=`<style>${css}</style><div id="studio">
<header><b>✧ PocketForge</b><span style="color:#90afba">World editor</span><button id="new" class="push">New</button><button id="save">Save</button><button id="load">Load</button><button id="import">Import</button><input hidden type=file id="file" accept=".json"><button id="export">Export</button><button id="play" class="go">▶ Playtest</button></header>
<aside><h3>Terrain</h3><div class="soil"></div><label>Elevation · m<input id="height" type=number min="-6" max="6" step=".1" value="0"></label><div class="two"><button id="raise">Set height</button><button id="block">Walkability</button></div><h3 style="margin-top:20px">Object library</h3><input id="search" placeholder="Find an asset…" type=search><div id="library"></div></aside>
<section><div class="flex" id="tabs"><button id="pick">Select</button><button id="undo">↶ Undo</button><button id="redo">↷ Redo</button><label class="flex"><input type=checkbox id="snap" checked>Snap</label><button id="view" class="push">3D view</button></div><div class="flex"><select id="maps" aria-label="Area"></select><button id="add">＋</button><select id="mode" aria-label="Lighting"></select></div><div id="surface"><canvas id="map"></canvas></div><div class="flex"><span id="choice"></span><span id="cursor" class="push"></span></div></section>
<aside><h3>Spatial preview</h3><canvas id="preview"></canvas><div id="inspector"></div></aside><footer><span id="status"></span><span id="counts" class="push"></span></footer></div>`
const $=s=>document.getElementById(s),clone=structuredClone,canvas=$('map'),ctx=canvas.getContext('2d'),colors={path:'#d4a46c',stone:'#88858c',grass:'#527854',water:'#286d89',brick:'#aa5f49',wood:'#935e42',bridge:'#e9bb79'}
let world=clone(data),idx=0,selected=null,tool='pick',value=null,undo=[],redo=[],wide=false,drag,view=stage($('preview')),cache={},old=null,valid=false,game,focus=[0,1,0],serial=0,hover,stamp=0
const current=()=>world.maps[idx],picked=()=>current().objects.find(o=>o.id===selected)
function status(t,err=false){$('status').textContent=t;$('status').className=err?'error':''}
function button(parent,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b);return b}
function opt(el,items,v){el.replaceChildren();for(let k of items){const [name,id]=Array.isArray(k)?k:[k,k];el.add(new Option(name,id,false,String(v)===String(id)))}}
function setTool(k,v){
 tool=k;value=v
 document.querySelectorAll('#studio button').forEach(b=>b.classList.toggle('on',b.id===k||b.dataset.asset===v||b.dataset.tile===v))
 $('choice').textContent=({pick:'Select or drag an object',paint:'Paint · '+v,place:'Place · '+v,block:'Toggle walkability',raise:'Set terrain height'})[k]
}
for(let k of surfaces){let el=button(document.querySelector('.soil'),k,()=>setTool('paint',k));el.dataset.tile=k;let tile=document.createElement('i');tile.style.background=colors[k];el.prepend(tile)}
function library(){
 let el=$('library');el.replaceChildren()
 for(let cat of new Set(Object.values(catalog).map(a=>a[0]))){
  let names=Object.keys(catalog).filter(k=>catalog[k][0]===cat&&k.includes($('search').value.toLowerCase()))
  if(!names.length)continue
  let h=document.createElement('h4');h.textContent=cat;el.append(h)
  let wrap=document.createElement('div');wrap.className='catalog';el.append(wrap)
  for(let k of names){
   let b=button(wrap,k,()=>setTool('place',k));b.dataset.asset=k;b.title=k
   let img=document.createElement('img');img.alt='';if(cache[k])img.src=cache[k];b.prepend(img)
  }
 }
}
$('search').oninput=library;library()
for(let k of ['pick','raise','block'])$(k).onclick=()=>setTool(k)
function snapshot(){return {world:clone(world),idx,selected}}
function mark(){undo.push(snapshot());if(undo.length>48)undo.shift();redo=[]}
function restore(a,b){if(!a.length)return;b.push(snapshot());let v=a.pop();world=v.world;idx=v.idx;selected=v.selected;refresh()}
$('undo').onclick=()=>restore(undo,redo);$('redo').onclick=()=>restore(redo,undo)
function newid(k){let id;do{id=k+'-'+(++serial)}while(current().objects.find(o=>o.id===id));return id}
function fresh(){
 const m={id:'meadow'+(world.maps.length+1),name:'Untitled meadow',w:17,h:13,spawn:[0,4],tiles:Array.from({length:221},()=>({kind:'grass',y:0})),objects:[],light:'golden'}
 world.maps.push(m);idx=world.maps.length-1;selected=null;return m
}
$('new').onclick=()=>{mark();world={version:1,id:'field-'+Date.now(),name:'My woodland',maps:[],profile:'PixelDiorama'};world.start=fresh().id;refresh()}
$('add').onclick=()=>{mark();fresh();refresh()}
$('maps').onchange=()=>{idx=+$('maps').value;selected=null;refresh()}
$('mode').onchange=()=>{mark();current().light=$('mode').value;refresh()}
$('view').onclick=()=>{wide=!wide;$('view').textContent=wide?'Map view':'3D view';canvas.hidden=wide
 const preview=$('preview');preview.className=wide?'coverbox':'';preview.style.height=wide?'100%':'';preview.style.aspectRatio=wide?'auto':'';if(wide)$('surface').append(preview);else $('inspector').before(preview)
 refresh()}
function field(root,name,source,key,options,def=''){
 let label=document.createElement('label');label.textContent=name
 let v=source[key]??def,num=typeof v==='number',arr=Array.isArray(v)
 let input=document.createElement(options?'select':key==='text'?'textarea':'input');input.dataset.key=key
 if(options)opt(input,options,v)
 else{if(num){input.type='number';input.step='any'}input.value=arr?JSON.stringify(v):v}
 input.onchange=()=>{
  let result=input.value
  try{if(arr)result=JSON.parse(result);if(num){if(result.trim()===''||!isFinite(+result))throw Error(name);result=+result}}
  catch{return status('Check '+name+' format',true)}
  mark();if(result===''||arr&&result.length===0)delete source[key];else source[key]=result
  if(key==='id'&&source!==current())selected=result
  refresh()
 }
 label.append(input);root.append(label)
}
function inspector(){
 const i=$('inspector'),m=current(),o=picked();i.innerHTML='<h3>Inspector</h3>'
 const add=(tag,t,cl='')=>{let a=document.createElement(tag);a.className=cl;a.textContent=t;i.append(a);return a}
 if(!o){
  field(i,'Location name',m,'name');field(i,'Spawn [x,z]',m,'spawn')
  let id=add('p','Map ID · '+m.id+'  /  '+m.w+' × '+m.h)
  button(i,world.start===m.id?'Opening map':'Make opening map',()=>{mark();world.start=m.id;refresh()})
  add('p','Choose a terrain brush, then draw on the map. Place an asset, switch to Select and drag to move. Turn off Snap for fine positioning. A diamond marks your arrival.');return
 }
 add('div',o.asset,'');field(i,'Identifier',o,'id');field(i,'Asset',o,'asset',Object.keys(catalog))
 let two=add('div','','two')
 for(let [k,t] of Object.entries({x:'X',z:'Z',scale:'Scale',rotation:'Yaw °',radius:'Collision radius',light:'Light power'}))field(two,t,o,k,null,k==='light'?1:0)
 field(i,'Action label',o,'label');field(i,'Dialogue',o,'text')
 field(i,'Destination',o,'to',[['None',''],...world.maps.map(m=>[m.name,m.id])])
 if(o.to)field(i,'Arrival [x,z]',o,'arrive',null,[])
 if(catalog[o.asset][0]==='Characters')field(i,'Schedule [[x,z],…]',o,'schedule',null,[])
 for(let k of ['need','grant','lock','again','action'])field(i,k,o,k)
 let row=add('div','','flex')
 button(row,'Duplicate',()=>{mark();const copy={...clone(o),x:Math.min(m.w>>1,o.x+1),id:newid(o.asset)};m.objects.push(copy);selected=copy.id;refresh()})
 button(row,'Remove',()=>{mark();m.objects.splice(m.objects.indexOf(o),1);selected=null;refresh()})
}
function bounds(){
 const m=current(),w=canvas.clientWidth||640,h=canvas.clientHeight||440
 return {w,h,s:Math.min((w-18)/m.w,(h-18)/m.h)}
}
function draw(){
 if(wide)return
 const m=current(),{w,h,s}=bounds()
 canvas.width=w*2;canvas.height=h*2;ctx.scale(2,2);ctx.translate(w/2,h/2)
 const tile=(x,z,S)=>ctx.fillRect((x-.5)*s,(z-.5)*s,S,S)
 for(let i=0;i<m.tiles.length;i++){
  let x=i%m.w-(m.w>>1),z=Math.floor(i/m.w)-(m.h>>1),t=m.tiles[i]
  ctx.fillStyle=colors[t.kind];tile(x,z,s-.65)
  ctx.fillStyle=t.y>0?'#ffebb2':'#112133';ctx.globalAlpha=Math.min(.47,Math.abs(t.y)*.42);tile(x,z,s-.65);ctx.globalAlpha=1
  if(t.walk===false){ctx.fillStyle='#30162aaa';tile(x,z,s-.65);ctx.fillStyle='#ffa783';ctx.fillText('×',s*x-3,s*z+3)}
 }
 for(let o of m.objects){
  let size=Math.max(.64,(o.radius*1.85||.8)*o.scale)*s
  ctx.save();ctx.translate(o.x*s,o.z*s);ctx.rotate(o.rotation*Math.PI/180)
  ctx.beginPath();ctx.arc(0,0,size*.61,0,Math.PI*2);ctx.fillStyle=o.to?'#f9ca6c':o.label?'#aee6c2':'#182830dd';ctx.fill()
  const img=document.querySelector('[data-asset="'+o.asset+'"] img')||icons[o.asset]
  if(img?.naturalWidth)ctx.drawImage(img,-size*.5,-size*.5,size,size)
  else{ctx.fillStyle='white';ctx.fillText(o.asset.charAt(0),-3,4)}
  if(o.id===selected){ctx.lineWidth=2;ctx.strokeStyle='#ffdf75';ctx.strokeRect(-size*.7,-size*.7,size*1.4,size*1.4)}
  ctx.restore()
 }
 ctx.fillStyle='#fff2bf';ctx.font='bold 20px Georgia';ctx.fillText('✦',m.spawn[0]*s-9,m.spawn[1]*s+7)
 if(hover){ctx.strokeStyle='#ffed9a';ctx.lineWidth=2;ctx.strokeRect((hover.i-.5)*s,(hover.j-.5)*s,s,s)}
}
function at(e){
 let rect=canvas.getBoundingClientRect(),{w,h,s}=bounds(),x=+( (e.clientX-rect.x-w/2)/s).toFixed(2),z=+((e.clientY-rect.y-h/2)/s).toFixed(2),i=Math.round(x),j=Math.round(z),m=current()
 if(Math.abs(i)>m.w>>1||Math.abs(j)>m.h>>1)return null
 return {x,z,i,j,k:(j+(m.h>>1))*m.w+i+(m.w>>1)}
}
function stroke(p){
 if(!p||!drag||drag.k===p.k&&tool!=='pick')return
 drag.k=p.k;const m=current(),t=m.tiles[p.k],snap=$('snap').checked,x=snap?p.i:p.x,z=snap?p.j:p.z
 if(tool==='paint')t.kind=value
 if(tool==='raise')t.y=+$('height').value
 if(tool==='block')t.walk=t.walk===false
 if(tool==='pick'&&picked()&&drag.moved)Object.assign(picked(),{x,z})
 if(tool==='place'&&!drag.once){drag.once=true;selected=newid(value);m.objects.push(object(value,x,z,selected))}
 draw()
}
canvas.onpointerdown=e=>{
 let p=at(e);if(!p)return
 canvas.setPointerCapture(e.pointerId);drag={sx:e.clientX,sz:e.clientY}
 if(tool==='pick'){
  selected=current().objects.slice().reverse().find(o=>Math.hypot(o.x-p.x,o.z-p.z)<Math.max(.48,o.scale*o.radius))?.id
 }else mark()
 stroke(p)
}
canvas.onpointermove=e=>{
 hover=at(e)
 if(hover)$('cursor').textContent='X '+hover.x+'   Z '+hover.z
 if(drag&&!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sz)>4){drag.moved=true;if(tool==='pick'&&picked())mark()}
 if(drag)stroke(hover);else draw()
}
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;refresh()}
function refresh(){
 let m=current();$('undo').disabled=!undo.length;$('redo').disabled=!redo.length
 opt($('maps'),world.maps.map((a,i)=>[a.name,i]),idx);opt($('mode'),Object.keys(climates),m.light)
 $('counts').textContent=m.tiles.length+' tiles  /  '+m.objects.length+' objects'
 try{
  const area=compile(world).maps.get(m.id)
  view.load(area,{zoom:wide?.82:.62,dof:false,lights:2})
  let o=picked();focus=o?[o.x,area.floor(o.x,o.z)+1,o.z]:[0,1,0]
  if(o)view.opt.zoom=wide?1.3:1.1
  valid=true;status('✓ Valid world   ·   '+area.nav.size+' navigable tiles')
 }catch(e){valid=false;status(e.message,true)}
 for(let id of ['play','save','export'])$(id).disabled=!valid
 inspector();draw();preview()
}
function preview(){
 if(!valid||game)return
 let [x,z]=current().spawn
 view.draw(.05,[{id:'player',x,z}],{},focus)
}
new ResizeObserver(()=>{draw();preview()}).observe($('surface'))
setInterval(()=>{if(!document.hidden)preview()},90)
const key='pf.editor.v1'
$('save').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(world));status('Saved in this browser')}catch{status('Storage unavailable. Use Export.',true)}}
function read(raw){
 try{if(!raw)throw Error('No saved world');let v=JSON.parse(raw);compile(v);mark();world=v;idx=0;selected=null;refresh()}
 catch(e){status(e.message,true)}
}
$('load').onclick=()=>read(localStorage.getItem(key))
$('import').onclick=()=>$('file').click()
$('file').onchange=async e=>{if(e.target.files[0])read(await e.target.files[0].text());e.target.value=''}
$('export').onclick=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(world)],{type:'application/json'}));a.download='PocketForge.world.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
$('play').onclick=()=>{
 const host=document.body.appendChild(document.createElement('main'));$('studio').hidden=true;$('studio').style.display='none'
 const v=clone(world);v.start=current().id;game=moduleFor(host,v,{storage:null,onExit(){game.Dispose();host.remove();game=null;$('studio').hidden=false;$('studio').style.display='';refresh()}}).Initialize()
 game.Activate()
}
const icons={}
setTool('pick');refresh()
async function thumbs(){
 const tiny=document.createElement('canvas');tiny.style.cssText='position:absolute;left:-200px;width:90px;height:90px';document.body.append(tiny)
 const a=stage(tiny)
 for(let k in catalog){
  await new Promise(requestAnimationFrame)
  const m={W:4,H:4,room:true,spawn:[0,0],floor:()=>0,tile:()=>({kind:'wood',y:0}),w:9,h:9,objects:[object(k,0,0,'item')],byId:new Map(),light:'golden'}
  let h=catalog[k][0]==='Landmarks'||['tree','blossom'].includes(k)?5.9:k==='bookcase'?2.7:2.14
  m.byId.set('item',m.objects[0]);a.load(m,{lights:1,zoom:7.9/h,dof:false,shadows:false})
  a.draw(0,[{id:'player',x:9,z:0}],{},[0,h*.36,0])
  let src=cache[k]=tiny.toDataURL(),img=icons[k]=new Image();img.src=src
  const el=document.querySelector('[data-asset="'+k+'"] img');if(el)el.src=src
 }
 a.dispose();tiny.remove();draw()
}
thumbs()
window.editor={get world(){return world},get preview(){return view},get game(){return game},get selected(){return selected},bounds,read}
