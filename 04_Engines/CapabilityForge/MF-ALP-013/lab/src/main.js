import {casting} from './casting.js'
import {names} from './flow.js'
import {director} from './cinema.js'
import {race,personalBest,raceTime,clock} from './ghost.js'
import {courses} from './route.js'
import {start,runner,finish,reversal,gatesFor,limit} from './state.js'
import {view} from './view.js'
import {soundscape} from './audio.js'
const $=id=>document.getElementById(id)
const inputs=new Map(),store='barros.supernova.MF-ALP-013',audio=soundscape()
const settings=['paceMode','music','lensLive','distance','raceGhost','assist','surface','sound','steady','speedOn','warm','diag','sensitivity']
let flipQueued=0,spinQueued=0,grabQueued=false,savedTrace=null,back=false,jumpQueued=false;let gl,sim=runner(),active=false,demo=false,serial=Date.now(),last=0,seen,flashUntil=0,request,drag,steer=0
let frames=[],events=[],lastInput,latencies=[],option={},autoSave=0
const reading=()=>Object.fromEntries(settings.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))
const dual=window.dual=casting(()=>gl,id=>{
  $('variant').closest('.pick').hidden=id==='female'
  $('wrist').hidden=id==='female'||$('variant').value==='base'
  $('samplePose').hidden=id!=='female'&&$('variant').value==='base'
  $('part').hidden=id==='female'||$('variant').value!=='base'
  if(sim.state.ticks&&!sim.state.complete)$('resume').textContent='Resume '+(sim.state.athlete==='female'?'her':'his')+' run'
  gl.draw({...start(),athlete:id},{...option,ghost:null,challenger:null})
 })
const cinema=director(()=>gl,reading,audio,store+'.last')
function styleBest(id,pace=$('paceMode').value){try{return Number(localStorage.getItem(store+'.style.'+pace+'.'+id))||0}catch{return 0}}
let chosen='ridge',session=null,verdict=''
function select(id,update=true){
 chosen=id
 const best=personalBest(id,$('paceMode').value)
 for(const key of Object.keys(courses))$(key).setAttribute('aria-pressed',String(key===id))
 $('pb').textContent=best?'Best  '+clock(best.time)+'  ·  '+best.score+'/'+gatesFor({course:id}).length:'No time yet'
 $('gates').textContent=best?'Race again':'Time attack'
 $('freestyle').title='Freestyle best  '+styleBest(id)+' pts'
 if(update)$('note').textContent=({ridge:'Link seven bends through the pines.',basin:'Find a fast line in deep powder.',park:'Carry speed through six groomed jumps.',kestrel:'Ride the open ridge to the station.'}[id])+' +2 s per missed gate. Freestyle best  '+styleBest(id)+' pts.'
 if(sim.state.ticks&&!sim.state.complete)$('resume').textContent='Resume '+(sim.state.athlete==='female'?'her':'his')+' run · '+courses[sim.state.course]
}
for(const id of Object.keys(courses))$(id).onclick=()=>{select(id);persist()}
function persist(){
 try{
  localStorage.setItem(store,JSON.stringify({chosen,tape:!sim.state.complete?session?.checkpoint():null,options:reading(),tracks:gl?.save(),checkpoint:sim.state.ticks&&!sim.state.complete?sim.serialize():null}))
 }catch{}
}
function refresh(){
 option=reading();option.lens=option.lensLive;$('dial').hidden=!option.speedOn;$('debug').hidden=!option.diag
 if(!sim.state.ticks&&sim.state.surface!==option.surface){
  const state=JSON.parse(sim.serialize());state.q.surface=option.surface;sim.restore(JSON.stringify(state))
 }
}
function clear(){
 flipQueued=spinQueued=0;grabQueued=jumpQueued=false;back=false;inputs.clear();steer=0;drag=null
 document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))
}
function begin(mode,watch=false){
 if(!gl)return
 clear();option.back=false;demo=watch
 if(mode!=='resume'){
  const versus=mode==='versus'
  sim=runner({...start(versus?'gates':mode,++serial,$('surface').value,chosen,$('paceMode').value),athlete:dual.current,versus});gl.reset()
  session=mode!=='free'?race(sim.state):null;verdict=''
  frames=[];events=[];latencies=[];flashUntil=0
 }
 chosen=sim.state.course
 $('pace').hidden=sim.state.mode!=='gates'
 refresh();sim.resume();active=true
 $('menu').hidden=true;$('ride').hidden=false
 $('options').hidden=true;$('guide').hidden=false
 if(option.sound)audio.play()
 last=performance.now();cancelAnimationFrame(request);request=requestAnimationFrame(frame)
}
function pause(){
 if(!active)return
 active=false;sim.suspend();cancelAnimationFrame(request);clear();audio.mute(sim.state.complete)
 $('menu').classList.remove('title');$('menu').hidden=false;$('ride').hidden=true
 const q=sim.state
 select(q.course,false)
 $('note').textContent=q.complete&&q.mode==='freestyle'?courses[q.course]+' · '+q.style+' style points · '+verdict:q.complete?courses[q.course]+'  ·  '+clock(raceTime(q))+'  ·  '+verdict+'  /  '+q.score+' of '+gatesFor(q).length+' gates · '+q.style+' style · '+2*(q.gate-q.score)+' s penalty':'Paused  ·  '+courses[q.course]+'  ·  '+Math.floor(q.s)+' m  /  '+clock(q.ticks/120)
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
 if(code==='KeyZ'||code==='KeyX')flipQueued=code==='KeyZ'?1:-1
 if(code==='Space')jumpQueued=true
 if(code==='KeyG'||code==='KeyF')grabQueued=code==='KeyF'?'Indy':'Weddle'
 if(code==='KeyQ'||code==='KeyE')spinQueued=code==='KeyE'?1:-1
 receipt();inputs.set(id,code)
}
const keys=['KeyZ','KeyX','KeyF','KeyG','KeyQ','KeyE','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','Space']
addEventListener('keydown',e=>{
 if(e.repeat||$('menu').classList.contains('casting'))return
 if(cinema.active){
  if(e.code==='Escape')cinema.exit()
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();$('roll').click()}
  return
 }
 if(e.code==='Escape'){if(!$('studio').hidden){exitStudio();return}if(active)pause();else if(!$('resume').hidden)begin('resume');return}
 if(!active)return
 if(e.code==='KeyV'){back=true;return}
 if(e.code==='KeyR'){begin(sim.state.versus?'versus':sim.state.mode);return}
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
 const u={flip:flipQueued||(+held('KeyZ')-held('KeyX')),spin:spinQueued||(+held('KeyE')-held('KeyQ')),grab:grabQueued||(held('KeyG')?'Weddle':held('KeyF')?'Indy':''),assist:option.assist,steer:demo?reversal(Math.min(9.95,(sim.state.ticks%1440)/120)):limit((direction||steer)*Number(option.sensitivity),-1,1),
 tuck:held('KeyW','ArrowUp')||demo&&sim.state.ticks%1440>=1120&&sim.state.ticks%1440<1260,brake:held('KeyS','ArrowDown')||demo&&sim.state.ticks%1440>=1290,jump:jumpQueued||held('Space')||demo&&sim.state.ticks%1440>=515&&sim.state.ticks%1440<540}
 const beforeTick=sim.state.ticks;sim.advance(dt/1000,u,s=>{gl.sample(s);session?.step(s,u);if(session?.challenger)gl.sampleRival(session.challenger)});if(sim.state.ticks!==beforeTick){jumpQueued=grabQueued=false;spinQueued=flipQueued=0}
 const q=sim.state,logic=performance.now()
 for(const e of sim.drain()){
  events.push(e);if(events.length>256)events.shift()
  if(e.name==='Boost')flash('⚡  Speed boost')
  if(e.name==='LandingCompleted'&&e.points)flash((e.flip>0?'Front flip  ':e.flip<0?'Back flip  ':'')+(e.turns?Math.abs(e.turns)*360+'° ':'')+(e.grab?e.grabName+' ':'')+'  +'+e.points)
  if(e.name==='ChallengeCompleted'&&!q.height)flash('Clean pass   +1')
  if(e.name==='GateMissed')flash('Missed gate')
  if(e.name==='RecoveryInitiated')flash('Steer toward the centre')
 }
 if(option.sound)audio.update(q,option.music)
 option.back=back
 option.ghost=option.raceGhost?session?.ghost:null
 option.challenger=session?.challenger
 const gap=q.s-(option.challenger?.s||0)
 $('vsGap').hidden=!q.versus
 if(q.versus)$('vsGap').textContent='Rival   '+(Math.abs(gap)<.5?'alongside':Math.abs(gap).toFixed(1)+' m '+(gap>0?'behind':'ahead'))
 $('dial').classList.toggle('boosting',q.boost>0)
 $('stats').classList.toggle('boosting',q.boost>0)
 if(session){
  $('time').textContent=clock(raceTime(q))
  const ghost=option.ghost,delta=ghost?q.s-ghost.s:0
  $('split').textContent=!ghost?(session.best?'Best  '+clock(session.best.time):'Setting a time'):
   ghost.complete?'Ghost finished':Math.abs(delta)<.5?'Ghost alongside':Math.abs(delta).toFixed(1)+' m '+(delta>0?'ahead':'behind')
 }
 seen=gl.draw(q,option)
 $('look').textContent=back?'Downhill':'Look back'
 $('points').textContent=q.style+' PTS'
 $('air').hidden=!q.height
 if(q.height)$('air').textContent=q.phase+'   /   '+q.height.toFixed(1)+' m'
 $('sector').textContent=q.segment
 $('height').textContent=Math.round(q.drop)+' m ↓'
 $('progress').style.width=Math.min(100,q.s*100/finish)+'%'

 const submission=performance.now()
 if(lastInput&&q.ticks>lastInput.tick){
   latencies.push([logic-lastInput.at,submission-lastInput.at]);lastInput=null
   if(latencies.length>800)latencies.shift()
 }
 if(frames.length<130000)frames.push([dt,logic-t,submission-t])
 $('speed').textContent=Math.round(q.v*3.6)
 $('phase').textContent=q.boost>0?'Boost  '+q.boost.toFixed(1)+'s':q.phase?q.phase:q.brake>.36?'Braking':['Left • 2','Left • 1','Glide','Right • 1','Right • 2'][seen.phase]
 $('meter').firstChild.style.left=(44+44*q.edge)+'px'
 const gates=gatesFor(q),next=gates[q.gate]
 $('goal').textContent=q.mode==='gates'?q.score+' / '+gates.length+'  ·  '+(next?(q.x<next.x-1?'→ ':q.x>next.x+1?'← ':'↑ ')+Math.ceil(next.s-q.s)+' m':'Finish'):q.mode==='freestyle'?'Freestyle   /   '+q.chain+' linked':demo?'Reversal demo':Math.floor(q.s)+' m   ·   '+q.snow
 $('feedback').hidden=now>flashUntil||!!q.height
 if(option.diag)$('debug').textContent='3D SKIN  '+seen.bones+' BONES\nTRAVEL '+(q.heading*57.296).toFixed(1)+'°\nBOARD  '+(q.yaw*57.296).toFixed(1)+'°\nCAMERA '+(seen.heading*57.296).toFixed(1)+'°\n'+(q.height?'AIR '+q.height.toFixed(2)+' m':'CONTACT')
 if(now-autoSave>4000){persist();autoSave=now}
 if(q.complete){
  if(session)cinema.keep({lap:session.tape(q),opponent:session.best,challenger:session.cpu})
  if(q.mode==='freestyle'){
   const pb=styleBest(q.course,q.pace)
   verdict='Best  '+Math.max(pb,q.style)
   if(q.style>pb)try{localStorage.setItem(store+'.style.'+q.pace+'.'+q.course,q.style);verdict='New freestyle best'}catch{verdict='Storage full'}
  }else verdict=session?.finish(q)||''
  if(q.versus){
   const diff=raceTime(q)-session.cpu.time
   verdict=(diff===0?'Tie':(diff<0?'Victory':'Rival wins')+' by '+Math.abs(diff).toFixed(2)+' s')+' · '+verdict
  }
  pause()
 }else request=requestAnimationFrame(frame)
}
$('versus').onclick=()=>begin('versus')
$('freestyle').onclick=()=>begin('freestyle');$('free').onclick=()=>begin('free');$('gates').onclick=()=>begin('gates')
$('resume').onclick=()=>begin('resume');$('reversal').onclick=()=>begin('free',true)
$('prefs').onclick=()=>{$('options').hidden=!$('options').hidden;$('guide').hidden=!$('options').hidden}
$('pause').onclick=pause
$('look').onpointerdown=e=>{e.preventDefault();$('look').setPointerCapture(e.pointerId);back=true}
$('look').onlostpointercapture=()=>{back=false}
try{
 const data=JSON.parse(localStorage.getItem(store))
 if(data){
  if(Object.hasOwn(courses,data.chosen))chosen=data.chosen
  if(data.checkpoint){savedTrace=data.tracks;sim.restore(data.checkpoint);if(sim.state.mode!=='free')session=race(sim.state,data.tape);$('resume').hidden=false;$('resume').textContent='Continue'}
  for(const k of settings)if(data.options[k]!=null)$(k)[$(k).type==='checkbox'?'checked':'value']=data.options[k]
 }
}catch{}
select(chosen)
refresh()
settings.forEach(id=>$(id).onchange=()=>{refresh();if(id==='paceMode')select(chosen);persist()})

$('samplePose').replaceChildren(new Option('Interactive stance',''),...Object.entries(names).map(([id,name])=>new Option(id+'  ·  '+name,id)))
$('samplePose').onchange=()=>{deck=false;$('deck').textContent='Deck view';studio()}
let orbit=null,deck=false,detail=false
function closeDetail(){detail=false;$('wrist').textContent='Right wrist'}
$('wrist').onclick=()=>{
 if(detail)closeDetail()
 else{detail=true;deck=false;$('deck').textContent='Deck view';$('wrist').textContent='Whole rider';$('az').value=54}
 studio()
}
function studio(){
 if(!gl)return
 $('menu').hidden=true;$('studio').hidden=false
 const poseID=$('samplePose').hidden?'':$('samplePose').value
 for(const id of ['bank','load'])$(id).parentElement.hidden=!!poseID
 const edge=poseID?0:Number($('bank').value)*.01
 const q={...start(),athlete:dual.current,edge,heading:edge*.54,yaw:edge*.56,compress:Number($('load').value)*.01}
 const r=gl.draw(q,{...option,inspector:true,poseID,detail,az:Number($('az').value),deck,part:$('part').value})
 $('studio').dataset.bones=r.bones
}
function exitStudio(){
 closeDetail()
 deck=false;$('deck').textContent='Deck view';$('part').value=''
 $('menu').hidden=false;$('studio').hidden=true;orbit=null
 gl.draw(sim.state,option)
}
$('inspect').onclick=studio;$('exitStudio').onclick=exitStudio
for(const name of ['az','bank','load'])$(name).oninput=studio
$('deck').onclick=()=>{closeDetail();$('part').value='';deck=!deck;$('az').value=deck?-90:-36;$('deck').textContent=deck?'Rider view':'Deck view';studio()}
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
 $('part').hidden=selector.value!=='base'
 $('wrist').hidden=$('samplePose').hidden=!$('part').hidden
 $('method').value=selector.value
 $('part').onchange=()=>{deck=false;$('deck').textContent='Deck view';studio()}
 window.loadMs=performance.now()-first
 seen=gl.draw(sim.state,option)
 $('modelStats').textContent=(seen.triangles/1000).toFixed(1)+'k tris'
 const firstLoad=!window.alpine
 glReady();window.gameReady?.()
 if(firstLoad)dual.show()
 else dual.select(dual.current)
}
function glReady(){
 window.alpine={cinema,inspect:()=>({active,demo,state:sim.state,ghost:session?.ghost,challenger:session?.challenger,seen,events}),times:()=>({frames,latencies}),
  lifecycle:async()=>{pause();gl.dispose();gl=null;await mount()},
  renderInspection:(q,o)=>gl.draw(q,{...option,...o}),sample:(q,steps=[])=>{for(const r of steps)gl.sample(r);return gl.draw(q,option)}}
}
$('variant').onchange=async()=>{if(!gl)return;savedTrace=gl.save();gl.dispose();gl=null;await mount()}
mount().catch(e=>{window.gameFailed?.();$('note').textContent='WebGL startup failed. Open this file in a hardware-accelerated browser. '+e.message;console.error(e)})
addEventListener('pagehide',e=>{cinema.exit();pause();if(!e.persisted){audio.dispose();gl?.dispose()}})
