import {start,runner,reversal,gates,limit} from './state.js'
import {view} from './view.js'
import {soundscape} from './audio.js'
const $=id=>document.getElementById(id)
const inputs=new Map(),store='barros.supernova.MF-ALP-005',audio=soundscape()
const settings=['assist','surface','sound','steady','speedOn','warm','diag','sensitivity']
let spinQueued=0,grabQueued=false,savedTrace=null,back=false,jumpQueued=false;let gl,sim=runner(),active=false,demo=false,serial=Date.now(),last=0,seen,flashUntil=0,request,drag,steer=0
let frames=[],events=[],lastInput,latencies=[],option={},autoSave=0
const reading=()=>Object.fromEntries(settings.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))
function persist(){
 try{
  localStorage.setItem(store,JSON.stringify({options:reading(),tracks:gl?.save(),checkpoint:sim.state.ticks&&!sim.state.complete?sim.serialize():null}))
 }catch{}
}
function refresh(){
 option=reading();$('dial').hidden=!option.speedOn;$('debug').hidden=!option.diag
 if(sim.state.surface!==option.surface){
  const state=JSON.parse(sim.serialize());state.q.surface=option.surface;sim.restore(JSON.stringify(state))
 }
}
function clear(){
 spinQueued=0;grabQueued=jumpQueued=false;back=false;inputs.clear();steer=0;drag=null
 document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))
}
function begin(mode,watch=false){
 if(!gl)return
 clear();option.back=false;demo=watch
 if(mode!=='resume'){
  sim=runner(start(mode,++serial,$('surface').value));gl.reset()
  frames=[];events=[];latencies=[];flashUntil=0
 }
 refresh();sim.resume();active=true
 $('menu').hidden=true;$('ride').hidden=false
 $('options').hidden=true;$('guide').hidden=false
 if(option.sound)audio.play()
 last=performance.now();cancelAnimationFrame(request);request=requestAnimationFrame(frame)
}
function pause(){
 if(!active)return
 active=false;sim.suspend();cancelAnimationFrame(request);clear();audio.mute()
 $('menu').classList.remove('title');$('menu').hidden=false;$('ride').hidden=true
 const q=sim.state
 $('note').textContent=(q.complete?'Finish   ·   '+q.score+' of 10 gates   ·   '+q.style+' style':'Paused   ·   '+Math.floor(q.s)+' m')+'   /   '+(q.ticks/120).toFixed(1)+' s'
 $('resume').hidden=q.complete;persist()
}
function flash(text){
 $('feedback').textContent=text;flashUntil=performance.now()+880
}
function receipt(){
 if(demo){demo=false;flash('Manual control')}
 lastInput={at:performance.now(),tick:sim.state.ticks}
}
function key(id,code){
 if(!active)return
 if(code==='Space')jumpQueued=true
 if(code==='KeyG'||code==='KeyF')grabQueued=code==='KeyF'?'Indy':'Weddle'
 if(code==='KeyQ'||code==='KeyE')spinQueued=code==='KeyE'?1:-1
 receipt();inputs.set(id,code)
}
const keys=['KeyF','KeyG','KeyQ','KeyE','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','Space']
addEventListener('keydown',e=>{
 if(e.repeat)return
 if(e.code==='Escape'){if(!$('studio').hidden){exitStudio();return}if(active)pause();else if(!$('resume').hidden)begin('resume');return}
 if(!active)return
 if(e.code==='KeyV'){back=true;return}
 if(e.code==='KeyR'){begin(sim.state.mode);return}
 if(keys.includes(e.code)){e.preventDefault();key(e.code,e.code)}
})
addEventListener('keyup',e=>{if(e.code==="KeyV")back=false;if(inputs.delete(e.code))receipt()})
document.querySelectorAll('[data-key]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key(e.pointerId,b.dataset.key);b.classList.add('on')}
 b.onlostpointercapture=e=>{b.classList.remove('on');inputs.delete(e.pointerId)}
})
addEventListener('pointerdown',e=>{
 if(!active||e.target.closest('button')||drag)return
 drag={x:e.clientX,id:e.pointerId};receipt()
})
addEventListener('pointermove',e=>{
 if(e.pointerId!==drag?.id)return
 steer=limit((e.clientX-drag.x)/Math.min(innerWidth*.22,180),-1,1);receipt()
})
for(const name of ['pointerup','pointercancel'])addEventListener(name,e=>{
 if(drag?.id===e.pointerId){drag=null;steer=0}
 inputs.delete(e.pointerId)
})
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function frame(now){
 if(!active)return
 const t=performance.now(),dt=Math.max(0,now-last);last=now
 const held=(...codes)=>codes.some(k=>Array.from(inputs.values()).includes(k))
 const direction=Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft'))
 const u={spin:spinQueued||(+held('KeyE')-held('KeyQ')),grab:grabQueued||(held('KeyG')?'Weddle':held('KeyF')?'Indy':''),assist:option.assist,steer:demo?reversal(Math.min(9.95,(sim.state.ticks%1440)/120)):limit((direction||steer)*Number(option.sensitivity),-1,1),
 tuck:held('KeyW','ArrowUp')||demo&&sim.state.ticks%1440>=1120&&sim.state.ticks%1440<1260,brake:held('KeyS','ArrowDown')||demo&&sim.state.ticks%1440>=1290,jump:jumpQueued||held('Space')||demo&&sim.state.ticks%1440>=515&&sim.state.ticks%1440<540}
 const beforeTick=sim.state.ticks;sim.advance(dt/1000,u,gl.sample);if(sim.state.ticks!==beforeTick){jumpQueued=grabQueued=false;spinQueued=0}
 const q=sim.state,logic=performance.now()
 for(const e of sim.drain()){
  events.push(e);if(events.length>256)events.shift()
  if(e.name==='LandingCompleted'&&e.points)flash((e.turns?Math.abs(e.turns)*360+'° ':'')+(e.grab?e.grabName+' ':'')+'  +'+e.points)
  if(e.name==='ChallengeCompleted'&&!q.height)flash('Clean pass   +1')
  if(e.name==='GateMissed')flash('Missed gate')
  if(e.name==='RecoveryInitiated')flash('Steer toward the centre')
 }
 audio.update(q)
 option.back=back
 seen=gl.draw(q,option)
 $('look').textContent=back?'Downhill':'Look back'
 $('points').textContent=q.style+' PTS'
 $('air').hidden=!q.height
 if(q.height)$('air').textContent=q.phase+'   /   '+q.height.toFixed(1)+' m'
 $('sector').textContent=q.segment
 $('height').textContent=Math.round(q.drop)+' m ↓'
 $('progress').style.width=Math.min(100,q.s/4.59)+'%'

 const submission=performance.now()
 if(lastInput&&q.ticks>lastInput.tick){
   latencies.push([logic-lastInput.at,submission-lastInput.at]);lastInput=null
   if(latencies.length>800)latencies.shift()
 }
 if(frames.length<130000)frames.push([dt,logic-t,submission-t])
 $('speed').textContent=Math.round(q.v*3.6)
 $('phase').textContent=q.phase?q.phase:q.brake>.36?'Braking':['Left • 2','Left • 1','Glide','Right • 1','Right • 2'][seen.phase]
 $('meter').firstChild.style.left=(44+44*q.edge)+'px'
 const next=gates[q.gate]
 $('goal').textContent=q.mode==='gates'?q.score+' / 10  ·  '+(next?(q.x<next.x-1?'→ ':q.x>next.x+1?'← ':'↑ ')+Math.ceil(next.s-q.s)+' m':'Finish'):demo?'Reversal demo':Math.floor(q.s)+' m   ·   '+q.snow
 $('feedback').hidden=now>flashUntil||!!q.height
 if(option.diag)$('debug').textContent='3D SKIN  '+seen.bones+' BONES\nTRAVEL '+(q.heading*57.296).toFixed(1)+'°\nBOARD  '+(q.yaw*57.296).toFixed(1)+'°\nCAMERA '+(seen.heading*57.296).toFixed(1)+'°\n'+(q.height?'AIR '+q.height.toFixed(2)+' m':'CONTACT')
 if(now-autoSave>4000){persist();autoSave=now}
 if(q.complete)pause();else request=requestAnimationFrame(frame)
}
$('free').onclick=()=>begin('free');$('gates').onclick=()=>begin('gates')
$('resume').onclick=()=>begin('resume');$('reversal').onclick=()=>begin('free',true)
$('prefs').onclick=()=>{$('options').hidden=!$('options').hidden;$('guide').hidden=!$('options').hidden}
$('pause').onclick=pause
$('look').onpointerdown=e=>{e.preventDefault();$('look').setPointerCapture(e.pointerId);back=true}
$('look').onlostpointercapture=()=>{back=false}
try{
 const data=JSON.parse(localStorage.getItem(store))
 if(data){
  if(data.checkpoint){savedTrace=data.tracks;sim.restore(data.checkpoint);$('resume').hidden=false;$('resume').textContent='Continue'}
  for(const k of settings)if(data.options[k]!=null)$(k)[$(k).type==='checkbox'?'checked':'value']=data.options[k]
 }
}catch{}
refresh()
settings.forEach(id=>$(id).onchange=()=>{refresh();persist()})

let orbit=null,deck=false
function studio(){
 if(!gl)return
 $('menu').hidden=true;$('studio').hidden=false
 const edge=Number($('bank').value)*.01
 const q={...start(),edge,heading:edge*.54,yaw:edge*.56,compress:Number($('load').value)*.01}
 const r=gl.draw(q,{...option,inspector:true,az:Number($('az').value),deck,part:$('part').value})
 $('studio').dataset.bones=r.bones
}
function exitStudio(){
 deck=false;$('deck').textContent='Deck view';$('part').value=''
 $('menu').hidden=false;$('studio').hidden=true;orbit=null
 gl.draw(sim.state,option)
}
$('inspect').onclick=studio;$('exitStudio').onclick=exitStudio
for(const name of ['az','bank','load'])$(name).oninput=studio
$('deck').onclick=()=>{$('part').value='';deck=!deck;$('az').value=deck?-90:-36;$('deck').textContent=deck?'Rider view':'Deck view';studio()}
addEventListener('pointerdown',e=>{
 if(!$('studio').hidden&&e.target.tagName==='CANVAS')orbit={id:e.pointerId,x:e.clientX,az:Number($('az').value)}
})
addEventListener('pointermove',e=>{
 if(orbit?.id!==e.pointerId)return
 $('az').value=((orbit.az-(e.clientX-orbit.x)*.6+3780)%360)-180;studio()
})
for(const type of ['pointerup','pointercancel'])addEventListener(type,()=>orbit=null)
async function mount(){
 const first=performance.now()
 const selector=$('variant')
 selector.disabled=true
 gl=await view(selector.value)
 if(savedTrace){gl.restore(savedTrace);savedTrace=null}
 selector.disabled=false
 $('variantName').textContent=selector.selectedOptions[0].text
 $('part').replaceChildren(new Option('Whole rider',''),...gl.parts.map(n=>new Option(n,n)))
 $('part').hidden=selector.value!=='D'
 $('part').onchange=()=>{deck=false;$('deck').textContent='Deck view';studio()}
 window.loadMs=performance.now()-first
 seen=gl.draw(sim.state,option)
 $('modelStats').textContent=(seen.triangles/1000).toFixed(1)+'k tris'
 glReady()
}
function glReady(){
 window.alpine={inspect:()=>({active,demo,state:sim.state,seen,events}),times:()=>({frames,latencies}),
  lifecycle:async()=>{pause();gl.dispose();gl=null;await mount()},
  sample:(q,steps=[])=>{for(const r of steps)gl.sample(r);return gl.draw(q,option)}}
}
$('variant').onchange=async()=>{if(!gl)return;savedTrace=gl.save();gl.dispose();gl=null;await mount()}
mount().catch(e=>{$('note').textContent='WebGL startup failed. Open this file in a hardware-accelerated browser. '+e.message;console.error(e)})
addEventListener('pagehide',e=>{pause();if(!e.persisted){audio.dispose();gl?.dispose()}})
