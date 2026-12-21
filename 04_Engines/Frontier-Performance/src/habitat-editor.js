import * as T from 'three'
import {categories,catalog,roomName,tones,bounds,footprint} from './habitat-layout.js'

const css=`
#habitat-ui{--hf:min(274px,36vw);position:fixed;inset:0;color:#453428;z-index:99990;isolation:isolate;touch-action:none;font:600 13px/1.3 system-ui;cursor:crosshair}
#habitat-ui .design{position:absolute;right:max(env(safe-area-inset-right),9px);top:9px;bottom:9px;width:var(--hf);border-radius:19px;overflow:auto;scrollbar-width:thin;background:#fcf6e9;box-shadow:0 4px 25px #24132d33;pointer-events:auto;touch-action:pan-y;cursor:auto}
#habitat-ui .design>section{padding:0 12px 12px}
#habitat-ui h2{font:700 21px/1.1 Georgia,serif;letter-spacing:-.03em}
#habitat-ui .hfHead{padding:13px 12px;background:#fcf6e9;position:sticky;top:0;display:flex;align-items:center;justify-content:space-between;gap:5px;z-index:1}
#habitat-ui small{display:block;font:800 10px/1.6 system-ui;letter-spacing:.12em;text-transform:uppercase;color:#7d634e}
#habitat-ui button,#habitat-ui select{min-height:36px;background:#f0e4d3;color:#402f26;border:1px solid #d6c8b2;border-radius:10px;font:700 12px system-ui;cursor:pointer;padding:6px 8px}
#habitat-ui button:hover{background:#ffdb87}
#habitat-ui button:disabled{opacity:.44;cursor:default}
#habitat-ui button.key{background:#204d46;color:white;border:none}
#habitat-ui div.hfRow{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;align-items:center}
#habitat-ui div.hfRow>*{flex:1}
#habitat-ui select{width:100%;margin-bottom:7px}
#habitat-ui .library{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;padding-bottom:10px}
#habitat-ui .library button{display:grid;justify-items:center;gap:3px;background:#fffaf3;line-height:1.2}
#habitat-ui .library button:hover{border-color:#247869}
#habitat-ui .library img{height:57px;max-width:100%;object-fit:contain}
#habitat-ui .status{position:absolute;top:12px;left:calc((100% - var(--hf) - 10px)/2);transform:translateX(-50%);max-width:calc(100% - var(--hf) - 38px);width:max-content;border-radius:20px;background:#17332ee6;color:white;padding:8px 15px;text-align:center;pointer-events:none}
#habitat-ui .status.bad{background:#af352f}
#habitat-ui .selection{position:absolute;pointer-events:none;border:2.5px solid #65fdbf;box-shadow:0 0 0 1px #163f3955;border-radius:7px;background:#65fdbf20}
#habitat-ui .selection.bad{border-color:#ff664e;background:#ec3b3433}
#habitat-ui .swatches{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:8px 0}
#habitat-ui .swatches button{padding:0;min-height:27px;border-color:#b7986b}
#habitat-ui .swatches .current{box-shadow:inset 0 0 0 2px white,inset 0 0 0 4px #53342f}
#habitat-ui input{width:100%;accent-color:#0e7254}
#habitat-ui .commands{display:flex;gap:5px;flex-wrap:wrap;position:absolute;left:max(env(safe-area-inset-left),10px);bottom:max(env(safe-area-inset-bottom),10px);max-width:calc(100% - var(--hf) - 30px)}
#habitat-ui .commands button{box-shadow:0 3px 13px #163f3955}
@media(max-height:540px){#habitat-ui{--hf:min(220px,35vw);font-size:12px}#habitat-ui h2{font-size:16px}#habitat-ui .library img{height:37px}#habitat-ui .hfHead{padding:8px}#habitat-ui button{min-height:33px}#habitat-ui .library button{padding:4px}}
@media(orientation:portrait){#habitat-ui{--hf:0px}#habitat-ui .design{top:54%;width:auto;left:8px;bottom:8px}#habitat-ui .library{grid-template-columns:repeat(3,1fr)}#habitat-ui .commands{bottom:47%}}
`
export function mountDesigner(ctx){
 const {signal,camera}=ctx
 const style=document.createElement('style')
 style.textContent=css
 const root=document.createElement('div')
 root.id='habitat-ui';root.hidden=true
 root.innerHTML=`<div class="planMask" hidden style="pointer-events:none;position:absolute;box-shadow:0 0 0 200vmax #d9d7c8;border:4px solid #fcf6e9;border-radius:10px"></div><div class="selection" hidden></div><div class="status" role="status"></div>
 <div class="commands"><button data-c="undo">Undo</button><button data-c="redo">Redo</button><button class="key" data-c="place">Place</button><button data-c="cancel">Cancel</button></div>
 <aside class="design" aria-label="Room designer"><div class="hfHead"><div><small>Creator · Interiors</small><h2></h2></div><button class="key" data-c="close">Done</button></div>
 <section><div class="modify" hidden>
 <small class="name"></small>
 <div class="hfRow"><button data-c="rotate">Rotate</button><button data-c="finish">Finish</button><button data-c="remove">Remove</button></div>
 <div class="swatches">${tones.map((c,i)=>'<button data-hue="'+i+'" aria-label="'+['Apricot','Teal','Honey','Lilac','Paprika','Linen','Lagoon','Cedar'][i]+'" style="background:'+c+'"></button>').join('')}</div>
 <div class="brightness" hidden><button data-c="previewLight">Light on</button><input type="range" aria-label="Brightness" min=".1" max="1" step=".05"></div></div>
 <select aria-label="Furniture category">${categories.map(s=>'<option>'+s+'</option>').join('')}</select>
 <div class="library"></div>
 <div class="hfRow"><button data-c="save">Export</button><button data-c="read">Import</button><button data-c="reset">Reset</button></div>
 <input type="file" accept=".json" hidden><small class="editTip">R rotate · Esc cancel</small>
 </section></aside>`
 document.head.append(style);document.body.append(root)
 const $=s=>root.querySelector(s)
 const command=s=>$('[data-c="'+s+'"]')
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 const thumbs=new Map()
 let drag,resetUntil=0
 function populate(){
  const lib=$('.library');lib.replaceChildren()
  for(const piece of Object.values(catalog)){
   if(piece.category!==$('select').value)continue
   const btn=document.createElement('button')
   btn.dataset.part=piece.kind
   if(!thumbs.has(piece.kind)&&ctx.renderer)thumbs.set(piece.kind,ctx.makeThumb(piece.kind,ctx.renderer))
   if(thumbs.has(piece.kind)){const img=new Image();img.src=thumbs.get(piece.kind);img.alt='';btn.append(img)}
   btn.append(piece.name)
   lib.append(btn)
  }
 }
 $('select').onchange=populate
 const file=$('[type=file]')
 file.onchange=async()=>{
  try{
   if(file.files[0].size>60000)throw Error()
   ctx.api.import(await file.files[0].text())
  }catch{draw('Choose a small room JSON')}
  file.value=''
 }
 root.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {part,hue,c}=button.dataset,api=ctx.api
  if(part){
   api.preview(part,undefined,undefined,!!ctx.picked)
   $('.design').scrollTop=0
  }else if(hue)api.tint(+hue)
  else if(c==='read')file.click()
  else if(c==='save'){
   const a=document.createElement('a')
   a.download='Frontier-'+roomName(ctx.i)+'.json'
   a.href=URL.createObjectURL(new Blob([api.export()],{type:'application/json'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
  }else if(c==='reset'&&Date.now()>resetUntil){
   resetUntil=Date.now()+4000;draw('Tap Reset again for this room only')
  }else if(c){api[c]();resetUntil=0}
 }
 $('[type=range]').oninput=e=>ctx.api.previewLight(+e.target.value)
 function key(e){
  if(!ctx.active||e.target.tagName==='INPUT'&&e.key!=='Escape')return
  if(e.key==='Tab')return
  const code=e.key.toLowerCase(),api=ctx.api
  const cmd=code==='escape'?(ctx.picked?'cancel':'close'):code==='r'?'rotate':code==='enter'?'place':
   code==='delete'||code==='backspace'?'remove':(e.ctrlKey||e.metaKey)&&code==='z'?(e.shiftKey?'redo':'undo'):null
  e.stopImmediatePropagation()
  if(cmd){e.preventDefault();api[cmd]()}
  if(ctx.picked&&code.startsWith('arrow')){
   const {x,z}=ctx.picked
   e.preventDefault()
   api.move(x+.05*((code==='arrowright')-(code==='arrowleft')),z+.05*((code==='arrowdown')-(code==='arrowup')))
  }
 }
 window.addEventListener('keydown',key,{capture:true,signal})
 function hit(e){
  const pt=new T.Vector3()
  plane.constant=-ctx.floor
  ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
  return ray.ray.intersectPlane(plane,pt)
 }
 root.onpointerdown=e=>{
  if(e.target!==root||drag)return
  const p=hit(e)
  if(!p)return
  if(!ctx.trial){
   const all=ctx.state.items.filter(item=>{
    const [l,t,r,b]=footprint(item)
    return p.x>=l-.04&&p.x<=r+.04&&p.z>=t-.04&&p.z<=b+.04
   })
   const item=all.find(m=>catalog[m.kind].layer!=='mat')||all[0]
   if(!item){if(ctx.picked)ctx.api.move(p.x,p.z);return}
   ctx.api.select(item.id);$('.design').scrollTop=0
  }else ctx.api.move(p.x,p.z)
  drag={id:e.pointerId,x:ctx.picked.x-p.x,z:ctx.picked.z-p.z}
  root.setPointerCapture(e.pointerId)
 }
 root.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return
  const p=hit(e)
  if(p)ctx.api.move(p.x+drag.x,p.z+drag.z)
 }
 root.onpointerup=root.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null}
 function draw(msg){
  const m=ctx.picked,err=ctx.problem()
  const status=$('.status')
  status.classList.toggle('bad',!!err)
  status.textContent=err||msg||(m?'Drag to move • choose a new piece to replace':'Select a furnishing or add one below')
  command('undo').disabled=!ctx.state.undo.length;command('redo').disabled=!ctx.state.redo.length
  command('cancel').hidden=!m;command('place').hidden=!ctx.trial
  $('.modify').hidden=!m;$('.selection').hidden=!m
  $('.selection').classList.toggle('bad',!!err)
  if(!m)return
  const c=catalog[m.kind]
  $('.name').textContent=c.name+(m.native?' • Original':'')
  command('rotate').disabled=c.layer==='wall';command('remove').hidden=!ctx.state.items.some(t=>t.id===m.id)
  command('finish').textContent=m.finish?'Satin':'Natural'
  $('.brightness').hidden=c.category!=='Lights'
  command('previewLight').textContent=m.on?'Light on':'Light off'
  $('[type=range]').value=m.level
  for(const button of root.querySelectorAll('[data-hue]'))button.classList.toggle('current',+button.dataset.hue===m.tint)
 }
 function frame(){
  const [l,t,r,b]=bounds(ctx.i)
  const panel=$('.design').getBoundingClientRect()
  const w=innerWidth,h=innerHeight,side=w>h?Math.max(110,panel.left-12):w,height=(w>h?h:panel.top)-95
  const units=Math.max((r-l+1)/side,(b-t+1)/Math.max(100,height))
  camera.fov=24;camera.aspect=w/h
  const d=units*h*.5/Math.tan(Math.PI/15)
  camera.position.set((l+r)/2+units*(w-side)/2,d+ctx.floor,(t+b)/2+units*((h-height)/2-44))
  camera.near=d-2.71;camera.far=d+.12
  camera.rotation.set(-Math.PI/2,0,0,'YXZ');camera.updateProjectionMatrix();camera.updateMatrixWorld()
  const mask=$('.planMask')
  mask.hidden=ctx.i!==-1
  if(!mask.hidden){
   const a=new T.Vector3(l-.20,ctx.floor,t-.19).project(camera),z=new T.Vector3(r+.19,ctx.floor,b+.19).project(camera)
   Object.assign(mask.style,{left:(1+a.x)*w*.5+'px',top:(1-a.y)*h*.5+'px',width:(z.x-a.x)*w*.5+'px',height:(a.y-z.y)*h*.5+'px'})
  }
  if(ctx.picked){
   const [x,y,u,v]=footprint(ctx.picked)
   const project=(x,z)=>new T.Vector3(x,ctx.floor,z).project(camera)
   const a=project(x,y),d=project(u,v)
   Object.assign($('.selection').style,{left:(1+a.x)*w*.5+'px',top:(1-a.y)*h*.5+'px',width:(d.x-a.x)*w*.5+'px',height:(a.y-d.y)*h*.5+'px'})
  }
 }
 return {
  open(){root.hidden=false;$('.editTip').textContent=matchMedia('(pointer:coarse)').matches?'Tap · Drag to move':'R rotate · Esc cancel';$('.design').scrollTop=0;$('h2').textContent=roomName(ctx.i);populate();frame()},
  close(){drag=null;root.hidden=true},
  dispose(){root.remove();style.remove()},frame,draw
 }
}
