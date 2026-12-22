import {V,rad,poses,byId,library,profiles,sequences,limits,rest,evaluate,path,sample,serialize,clamp,digitKey,handStudy,smooth} from './motion.js'
import {angles,modes,renderer} from './ink.js'
import {exportsFor,canvas} from './export.js'
const $=id=>document.getElementById(id)
const glyph={split:'M3 4h18v16H3zM12 3v18',export:'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',home:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',cube:'M12 2 2.8 7v10L12 22l9.2-5V7ZM3 7l9 5 9-5M12 12v10',loop:'M3 11V9a3 3 0 0 1 3-3h14l-3-3m3 3-3 3M21 13v2a3 3 0 0 1-3 3H4l3 3m-3-3 3-3',pan:'M2 12h20M12 2v20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',plus:'M5 12h14M12 5v14',minus:'M5 12h14',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',close:'M5 5l14 14M5 19 19 5',tune:'M3 7h9m4 0h5M3 17h5m4 0h9M12 4v6m-4 4v6',time:'M12 3a9 9 0 1 1-.01 0M12 7v5l4 2',back:'M5 5v14M18 5v14L8 12Z',next:'M19 5v14M6 5v14l10-7Z'}
const icon=k=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="${k==='play'?'currentColor':'none'}" stroke="currentColor" stroke-width="${k==='pause'?3:1.7}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyph[k]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(b=>{b.insertAdjacentHTML('afterbegin',icon(b.dataset.i));if(b.title)b.setAttribute('aria-label',b.title)})
const names=s=>s.replace(/([a-z])([A-Z])/g,'$1 $2')
const fill=(id,opts)=>$(id).replaceChildren(...opts.map(([k,v])=>new Option(v,k)))
const d=$('draw'),ink=renderer(),sheet=exportsFor(ink),ctx=d.getContext('2d'),tmp=canvas(1,1)
const narrow=matchMedia('(max-width:680px),(max-height:510px)')
function responsive(){const label=document.querySelector('.profile');if(narrow.matches)$('profileSlot').append(label);else $('inspect').before(label)}
responsive();narrow.onchange=responsive
let p,list,mode=1,state,view,playing=false,sequence=false,percent=0,interval=.95,loop=true,comparison='',pan=false,edits={},lastMap={},autoFrame=true,dirty=true
let hands={},studySide='',transition=null
const opts=()=>({edits,hands,profile:$('profile').value||null,correct:$('correct').checked})
const dur=()=>interval*(list.length-1)
const current=()=>sequence?(state.t<.5?state.a:state.b):p
const frame=()=>{state=sequence?sample(list,percent,opts()):evaluate(p,p,0,opts());dirty=true}
const progress=(el,t)=>el.style.setProperty('--v',(100*t)+'%')
const layout=()=>{const r=Math.min(devicePixelRatio||1,2);return [Math.max(2,Math.round(d.clientWidth*r)),Math.max(2,Math.round(d.clientHeight*r))]}
function fit(reset=false){
 const [w,h]=layout(),ratio=w/h/(comparison?2:1)
 const yaw=reset?0:view?.yaw??0,tilt=reset?0:view?.tilt??0
 if(studySide){view=ink.handView(state,studySide,yaw,tilt,ratio);dirty=true;autoFrame=true;return}
 view=ink.fit(state,yaw,tilt,ratio)
 if(sequence||comparison==='rest'){
  const yoga=p.family==='Yoga'
  view.ctr.set(0,yoga?1.05:1.03,yoga?.26:0)
  view.span=Math.max(2.34,(yoga?2.32:1.96)/ratio)
 }
 if(comparison)view.span*=1.09
 dirty=true;autoFrame=true
}
function render(){
 const [w,h]=layout()
 if(d.width!==w||d.height!==h){d.width=w;d.height=h;if(autoFrame)fit()}
 const cw=comparison?Math.floor(w/2):w
 if(tmp.width!==cw||tmp.height!==h){tmp.width=cw;tmp.height=h}
 const row=(s,m,x)=>{
  const g=tmp.getContext('2d')
  const spec=studySide?{...view,ctr:ink.handView(s,studySide).ctr.add(view.offset||V())}:view
  const map=ink.draw(g,s,m,spec,cw,h,$('joint').value)
  ctx.drawImage(tmp,x,0)
  return map
 }
 if(comparison){
  const first=comparison==='rest'?rest:comparison==='correct'?{...state,correction:0}:state
  const left=comparison==='skeleton'?2:comparison==='structure'?1:mode
  const right=['skeleton','structure'].includes(comparison)?0:mode
  row(first,left,0);lastMap=row(state,right,cw)
 }else lastMap=row(state,mode,0)
 const q=current(),sec=percent*dur()
 $('time').textContent=sec.toFixed(2);$('duration').textContent=dur().toFixed(2)+' s';$('seek').value=percent;progress($('seek'),percent)
 $('current').textContent=sequence&&state.t>.015&&state.t<.985?state.a.name+' → '+state.b.name:q.name
 $('active').textContent=names(opts().profile||q.profile)+' · '+modes[mode]
 $('handInfo').hidden=!studySide&&!state.blocked.length
 const c=state.contacts.find(c=>c.joint===studySide+'Wrist')
 $('handInfo').textContent=state.blocked.length?'Edit blocked · digits would intersect':c?Object.values(c.digits).filter(d=>d.engaged).length+' / 5 digit targets · '+(c.result.locked?'Wrist locked':'Wrist released'):'15 digit joints · 5 fingertips'
 dirty=false
}
const stop=()=>{playing=false;$('play').innerHTML=icon('play');$('play').title='Play';$('play').ariaLabel='Play'}
function show(x,refit=false){
 const first=!sequence
 sequence=true;percent=clamp(x);frame()
 if(first||refit)fit()
}
function play(){
 if(playing)return stop()
 show(percent>=1?0:percent)
 playing=true;$('play').innerHTML=icon('pause');$('play').title='Pause';$('play').ariaLabel='Pause'
}
function axes(){
 const k=$('joint').value,lim=limits(k)
 const titles=digitKey(k)?['Spread','Oppose','Flex']:k.endsWith('Elbow')?['Bend','Roll','—']:k.endsWith('Wrist')?['Deviation','—','Flex']:null
 $('axes').replaceChildren()
 lim.forEach((l,i)=>{
  const el=document.createElement('label');el.className=titles?'axis digit':'axis'
  const v=edits[k]?.[i]||0
  el.innerHTML=`<span>${titles?.[i]||'XYZ'[i]}</span><input aria-label="${names(k)} ${titles?.[i]||'XYZ'[i]}" type="range" id="axis${i}" min="${-l}" max="${l}" value="${v}" ${l?'':'disabled'}><output>${l?v+'°':'—'}</output>`
  const a=el.querySelector('input');progress(a,l?(v/l+1)/2:0)
  a.oninput=()=>{stop();(edits[k]??=[0,0,0])[i]=+a.value;el.lastChild.textContent=a.value+'°';progress(a,(+a.value/l+1)/2);frame()}
  $('axes').append(el)
 })
 dirty=true
}
function select(q){
 stop();sequence=false;p=q;edits={};hands={};transition=null;$('gesture').value='';percent=0
 $('family').value=p.family
 const all=library(p.family)
 fill('pose',all.map(k=>[k.id,k.name]));$('pose').value=p.id
 $('count').textContent=all.length+' poses'
 fill('profile',[['','Auto · '+names(p.profile)],...Object.keys(profiles).map(k=>[k,names(k)])])
 list=path(p.family,p)
 if(!list.some(item=>item.id===p.id))list=[list[0],p,list[0]]
 const ix=list.findIndex(item=>item.id===p.id)
 percent=Math.max(ix,0)/(list.length-1)
 $('ticks').innerHTML=list.map((q,i)=>`<i style="left:${100*i/(list.length-1)}%"></i>`).join('')
 axes();frame();fit()
}
function pass(i){
 mode=i;for(const b of $('passes').children)b.ariaPressed=String(+b.dataset.mode===i)
 dirty=true
}
fill('gesture',[['','Auto'],...handStudy.map(k=>[k,names(k)])])
function handFocus(side){
 studySide=side;$('hand').value=side
 $('gesture').value=typeof hands[side]==='string'?hands[side]:''
 $('joint').value=side?side+'IndexMCP':'Cervical'
 if(side) $('camera').value='Front'
 axes();fit(true)
}
$('hand').onchange=e=>handFocus(e.target.value)
$('gesture').onchange=e=>{
 const to=e.target.value
 if(!studySide)handFocus('Left')
 $('gesture').value=to
 const side=studySide,old=hands[side]
 for(const k of Object.keys(edits))if(k.startsWith(side)&&digitKey(k))delete edits[k]
 stop();axes();transition=null
 if(!to)delete hands[side]
 else{
  const c=state.contacts.find(c=>c.joint===side+'Wrist')
  const from=typeof old==='string'?old:c?.kind==='grip'?'SnowboardEdgeGrip':c?'FlatPalmContact':'OpenHand'
  transition={side,from,to,start:performance.now()}
 }
 frame()
}
fill('joint',Object.keys(rest.nodes).filter(k=>!k.endsWith('Tip')).map(k=>[k,names(k)]));$('joint').value='Cervical'
fill('camera',Object.keys(angles).concat('Orbit').map(k=>[k,k]))
fill('family',Object.keys(sequences).map(k=>[k,k==='Snowboard'?'Snowboarding':k]))
$('pose').onchange=e=>select(byId[e.target.value]);$('family').onchange=e=>select(library(e.target.value)[0])
$('passes').onclick=e=>{if(e.target.dataset.mode)pass(+e.target.dataset.mode)}
$('profile').onchange=()=>{frame();if(autoFrame)fit()}
$('joint').onchange=axes;$('correct').onchange=frame
$('reset').onclick=()=>{edits={};hands={};transition=null;$('gesture').value='';$('correct').checked=true;$('profile').value='';axes();frame();fit()}
$('inspect').onclick=()=>$('edit').classList.add('open');$('close').onclick=()=>$('edit').classList.remove('open')
$('home').onclick=()=>{$('camera').value='Front';if(studySide)handFocus('');else fit(true)}
$('camera').onchange=e=>{if(e.target.value==='Orbit')return;view.yaw=angles[e.target.value];view.tilt=0;fit()}
function zoom(z){autoFrame=false;view.span=clamp(view.span*z,.17,12);dirty=true}
$('plus').onclick=()=>zoom(.8);$('minus').onclick=()=>zoom(1.25)
$('pan').onclick=()=>{$('pan').ariaPressed=String(pan=!pan)}
$('play').onclick=play;$('restart').onclick=()=>show(0,true)
$('seek').oninput=e=>{stop();show(+e.target.value)}
$('loop').onclick=()=>{$('loop').ariaPressed=String(loop=!loop)}
function step(i){stop();show(percent+i/(30*dur()))}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1)
let fingers=new Map(),start
const dist=()=>{const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
d.onpointerdown=e=>{d.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);start=fingers.size===1?e:null}
d.onpointermove=e=>{
 const old=fingers.get(e.pointerId)
 if(!old)return
 const r=fingers.size===2?dist():0;fingers.set(e.pointerId,e)
 if(r&&dist()>0)zoom(r/dist())
 else {
  const x=e.x-old.x,y=e.y-old.y
  if(pan||e.shiftKey||e.buttons===2){
   const center=studySide?(view.offset??=V()):view.ctr;center.add(V(-x*Math.cos(view.yaw*rad),y,x*Math.sin(view.yaw*rad)).multiplyScalar(view.span/d.clientHeight));autoFrame=false
  }else{
   view.yaw-=x*.47;view.tilt=clamp(view.tilt+y*.37,-86,86);$('camera').value='Orbit'
   if(autoFrame)fit()
  }
 }
 dirty=true
}
d.oncontextmenu=e=>e.preventDefault()
d.onpointercancel=e=>{fingers.delete(e.pointerId);start=null}
d.onpointerup=e=>{
 fingers.delete(e.pointerId)
 if(mode!==2||!start||Math.hypot(e.x-start.x,e.y-start.y)>5||comparison)return
 const r=d.getBoundingClientRect(),scale=d.width/r.width
 let target,best=20*scale
 for(const [k,[x,y]] of Object.entries(lastMap)){
  const z=Math.hypot((e.x-r.x)*scale-x,(e.y-r.y)*scale)
  if(z<best){target=k;best=z}
 }
 if(target?.endsWith('Tip'))target=target.slice(0,-3)+(target.includes('Thumb')?'IP':'DIP');if(target){$('joint').value=target;axes();if(narrow.matches)$('inspect').click()}
}
d.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0015))}
window.addEventListener('keydown',e=>{
 if($('modal').open||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return
 if(e.code==='Space'){e.preventDefault();play()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(e.key==='ArrowLeft'?-1:1)
 if(e.key==='Escape')$('close').click()
})
const modal=$('modal')
function menu(title,items,choose){
 $('title').textContent=title;$('options').replaceChildren()
 for(const [id,label] of Object.entries(items)){
  const b=document.createElement('button');b.textContent=label;b.id='item-'+id
  b.onclick=()=>{modal.close();choose(id)};$('options').append(b)
 }
 modal.showModal()
}
$('timing').onclick=()=>{
 menu('Time between poses',{},()=>{})
 $('options').innerHTML='<label>Transition duration<select id="interval"></select></label><p>Use the arrow keys to step one frame or the space bar to play. Drag to orbit, shift-drag to pan.</p>'
 fill('interval',[.5,.75,.95,1.25,1.5,2,3,4].map(v=>[v,v+' s']))
 $('interval').value=interval;$('interval').onchange=e=>{interval=+e.target.value;dirty=true}
}
function compare(id){
 comparison=id==='off'?'':id
 const cap=$('captions');cap.hidden=!comparison
 if(comparison){
  const labels={rest:['Neutral','Current'],correct:['Linear blend','Corrected'],skeleton:['Skeletal','Silhouette'],structure:['Structural','Silhouette']}[id]
  cap.firstChild.textContent=labels[0];cap.lastChild.textContent=labels[1]
  if(id==='correct'){$('correct').checked=true;frame()}
 }
 $('compare').ariaPressed=String(!!comparison);fit()
}
$('compare').onclick=()=>menu('Compare',{off:'Single view',rest:'Neutral and current',correct:'Before and after correction',skeleton:'Skeletal and silhouette',structure:'Structural and silhouette'},compare)
function definition(){
 const value=serialize(state,current(),library(p.family),opts().profile)
 return {...value,edits,hands,volumeCorrection:state.correction,sequence:sequence?{from:state.a.id,to:state.b.id,t:state.t,progress:percent}:null}
}
function save(kind){
 const a=document.createElement('a'),json=kind==='pose'||kind==='points'
 const out=json?new Blob([JSON.stringify(kind==='pose'?definition():{pose:current().id,units:'m',landmarks:definition().landmarks},null,2)],{type:'application/json'}):sheet(kind,state,p,mode,view.yaw,list,9,view.tilt)
 if(studySide&&['single','views','passes'].includes(kind)){
  const grid=out.getContext('2d'),cols=kind==='single'?1:3,rows=kind==='views'?2:1,w=out.width/cols,h=out.height/rows
  for(let j=0;j<cols*rows;j++){
   const el=canvas(w,h),yaw=kind==='views'?Object.values(angles)[j]:view.yaw
   ink.draw(el.getContext('2d'),state,kind==='passes'?j:mode,ink.handView(state,studySide,yaw,kind==='views'?0:view.tilt,w/h),w,h)
   grid.drawImage(el,j%cols*w,Math.floor(j/cols)*h)
  }
 }
 const url=json?URL.createObjectURL(out):out.toDataURL()
 a.href=url;a.download=current().id+'-'+kind+(json?'.json':'.png');a.click()
 if(json)setTimeout(()=>URL.revokeObjectURL(url),30000)
}
$('export').onclick=()=>{stop();menu('Export reference',{single:'Current angle · PNG',views:'Six views · PNG',passes:'Three passes · PNG',family:'Posture family · PNG',sequence:'Sequence · PNG',pose:'Posture definition · JSON',points:'Landmarks · JSON'},save)}
select(poses[0]);$('loading').remove()
let stamp=performance.now(),startTime=stamp,ticks=0
function loopFrame(now){
 if(transition){
  const {from,to,start,side}=transition,x=clamp((now-start)/760)
  hands[side]=x<.5?{from,to:'OpenHand',mix:smooth(x*2)}:{from:'OpenHand',to,mix:smooth(2*x-1)}
  if(x===1){hands[side]=to;transition=null}
  frame()
 }
 if(playing) {
  let t=percent+Math.min(.08,(now-stamp)/1000)*Number($('speed').value)/dur()
  if(t>=1){if(loop)t%=1;else{stop();t=1}}
  show(t)
 }
 if(dirty){render();ticks++}
 if(now-startTime>700){
  $('fps').textContent=playing?Math.round(1000*ticks/(now-startTime))+' FPS':'Paused'
  startTime=now;ticks=0
 }
 stamp=now;requestAnimationFrame(loopFrame)
}
new ResizeObserver(()=>{dirty=true;if(autoFrame)fit()}).observe(d)
render()
window.foundation={handStudy,handFocus,ink,sheet,select,pass,compare,show,stop,render,frame,fit,definition,poses,evaluate,sample,path,angles,canvas,rest,get state(){return state},get view(){return view},get list(){return list},get t(){return percent}}
requestAnimationFrame(loopFrame)
