import {menuPrep} from './menu-prep.js'
import {coast,duration} from '../../../../MotionForge/FinishForge/finish.mjs'
import {finishFor} from './state.js'
import {hurdles,overlaps,approachSpeed} from './hurdles.js'
import {showFinish} from './finish.js'
import {cameraPanel,rideLens} from './cameras.js'
import {expert} from './showcase.js'
import {gallery} from './trails.js'
import {onGold,crossing} from './air.js'
import {lipsFor} from './route.js'
import {gestures,padNames} from './swipe.js'
import {casting} from './casting.js'
import {names} from './flow.js'
import {director} from './cinema.js'
import {race,personalBest,raceTime,clock} from './ghost.js'
import {courses} from './route.js'
import {start,runner,finish,reversal,gatesFor,limit} from './state.js'
import {view} from './view.js'
import {soundscape} from './audio.js'
const $=id=>document.getElementById(id)
const inputs=new Map(),store='barros.supernova.MF-ALP-014',audio=soundscape()
const settings=['paceMode','music','lensLive','distance','raceGhost','assist','surface','sound','steady','speedOn','warm','diag','sensitivity']
let flipQueued=0,spinQueued=0,grabQueued=false,savedTrace=null,back=false,jumpQueued=false;let gl,sim=runner(),active=false,demo=false,serial=Date.now(),last=0,seen,flashUntil=0,request,drag,steer=0
let frames=[],events=[],lastInput,latencies=[],option={},autoSave=0
const reading=()=>Object.fromEntries(settings.map(id=>[id,$(id).type==='checkbox'?$(id).checked:$(id).value]))
const prep=menuPrep(()=>gl&&!active&&!document.hidden&&!$('menu').hidden&&!$('menu').classList.contains('casting')&&$('studio').hidden)
let lastWarm,rideCamera='chase',manualCamera=false
const camera=cameraPanel(()=>{
 if(!active)return false
 cancelAnimationFrame(request);clear();audio.mute()
 return true
},()=>{
 if(!active)return
 if(option.sound)audio.play()
 last=performance.now();request=requestAnimationFrame(frame)
},id=>{
 rideCamera=id;manualCamera=true
 $('lensLive').value=id;option.lensLive=option.lens=id
 camera.display(id);persist()
})
function stage(){
 if(gl&&!active&&!$('menu').hidden)prep.stage(gl,chosen,dual.current,reading())
}
const dual=window.dual=casting(()=>gl,id=>{
  $('variant').closest('.pick').hidden=id==='female'
  $('wrist').hidden=id==='female'||$('variant').value==='base'
  $('samplePose').hidden=id!=='female'&&$('variant').value==='base'
  $('part').hidden=id==='female'||$('variant').value!=='base'
  if(sim.state.ticks&&!sim.state.complete)$('resume').textContent='Resume '+(sim.state.athlete==='female'?'her':'his')+' run'
  if($('sound').checked&&window.AudioContext)audio.prepare()
  stage()
 })
const cinema=director(()=>gl,reading,audio,store+'.last',()=>chosen,prep,stage)
function styleBest(id,pace=$('paceMode').value){try{return Number(localStorage.getItem(store+'.style.'+pace+'.'+id))||0}catch{return 0}}
let tucked=false,guideRun=null,combo=[],lastMove=-Infinity
const showTrail=gallery(id=>{select(id);persist()})
const padPulses=[]
const pad=$('swipe'),center=pad.querySelector('b')
const cancelPad=gestures(pad,code=>{
 if(!active)return
 receipt()
 padPulses.push(code)
})
function showTuck(on){
 tucked=on
 showStance(false)
}
function showStance(braking){
 const label=$('stance')
 const text=braking?'Brake':tucked?'Tuck':''
 if(label.textContent===text)return
 label.textContent=text
 label.hidden=!text
 label.toggleAttribute('data-brake',braking)
}
let chosen='crown',session=null,verdict=''
function select(id,update=true){
 chosen=id
 stage()
 $('duelFilm').hidden=$('paceMode').value!=='expert'
 const best=personalBest(id,$('paceMode').value)
 showTrail(id)
 $('pb').textContent=best?'Best  '+clock(best.time)+'  ·  '+best.score+'/'+gatesFor({course:id}).length:'No time yet'
 $('gates').textContent=best?'Race again':'Time attack'
 $('freestyle').title='Freestyle best  '+styleBest(id)+' pts'
 if(update)$('note').textContent=({crown:'Expert · Grind either rail on the glacier. Cliff at 3,700 m.',air:'Two crevasses. Jump on gold for +0.35 s of air.',ridge:'Carve through the switchbacks.',basin:'Find a fast line in deep powder.',park:'Link grabs and flips off the kickers.',kestrel:'Ride the high ridge at speed.'}[id])+' +2 s per missed gate. Freestyle best  '+styleBest(id)+' pts.'
 if(sim.state.ticks&&!sim.state.complete)$('resume').textContent='Resume '+(sim.state.athlete==='female'?'her':'his')+' run · '+courses[sim.state.course]
}

function persist(){
 try{
  localStorage.setItem(store,JSON.stringify({crownEdition:true,chosen,demo,tucked,practice:!!sim.state.practice,tape:!sim.state.complete?session?.checkpoint():null,options:reading(),tracks:gl?.save(),checkpoint:sim.state.ticks&&!sim.state.complete?sim.serialize():null}))
 }catch{}
}
function refresh(){
 option=reading();option.lens=option.lensLive;$('dial').hidden=!option.speedOn;$('debug').hidden=!option.diag
 if(!sim.state.practice&&!sim.state.ticks&&sim.state.surface!==option.surface){
  const state=JSON.parse(sim.serialize());state.q.surface=option.surface;sim.restore(JSON.stringify(state))
 }
}
function clear(){
 cancelPad();padPulses.length=0;combo=[];lastMove=-Infinity;$('combo').hidden=true
 flipQueued=spinQueued=0;grabQueued=jumpQueued=false;back=false;inputs.clear();steer=0;drag=null
 document.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))
}
function begin(mode,watch=false){
 if(!gl)return
 const ready=prep.take(chosen)
 lastWarm=ready?{course:ready.course,steps:ready.steps,longest:ready.longest}:null
 camera.dismiss();endRoll();clear();option.back=false;if(mode!=='resume')demo=watch
 if(mode!=='resume'){
  const versus=mode==='versus'
  sim=runner({...start(versus?'gates':mode,++serial,watch?'Mountain':$('surface').value,chosen,watch?'expert':$('paceMode').value),athlete:dual.current,versus,practice:watch});gl.reset()
  session=race(sim.state,null,ready);verdict=''
  frames=[];events=[];latencies=[];flashUntil=0
 }
 chosen=sim.state.course
 showTuck(mode==='resume'?tucked:sim.state.tucked)
 guideRun=demo?expert(chosen,sim.state.athlete,sim.state.revision):null
 $('pace').hidden=sim.state.mode!=='gates'
 refresh()
 if(mode!=='resume')manualCamera=false
 rideCamera=demo&&!manualCamera?'director':option.lensLive
 camera.display(rideCamera)
 sim.resume();active=true
 $('menu').hidden=true;$('ride').hidden=false
 $('options').hidden=true;$('guide').hidden=false
 if(option.sound)audio.play()
 last=performance.now();cancelAnimationFrame(request);request=requestAnimationFrame(frame)
}
function pause(){
 if(!active)return
 camera.dismiss();active=false;sim.suspend();cancelAnimationFrame(request);clear();audio.mute(sim.state.complete)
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
 if(demo){demo=false;rideCamera=option.lensLive;camera.display(rideCamera);showTuck(sim.state.tucked);flash('Your turn · Practice')}
 lastInput={at:performance.now(),tick:sim.state.ticks}
}
function key(id,code){
 if(!active)return
 receipt()
 if(code==='KeyW'||code==='ArrowUp'){showTuck(!tucked);return}
 if(id!=null)inputs.set(id,code)
 if(code==='Space'){jumpQueued=true;return}
 const labels={KeyZ:'Front flip',KeyX:'Backflip',KeyG:'Weddle',KeyF:'Indy',KeyB:'Melon',KeyN:'Stalefish',KeyQ:'↶ 360°',KeyE:'↷ 360°'}
 if(!labels[code])return
 const q=sim.state,now=performance.now()
 if(now-lastMove>1300||q.cool>.01)combo=[]
 const kind=['KeyZ','KeyX'].includes(code)?'flip':['KeyQ','KeyE'].includes(code)?'spin':'grab'
 const dir=code==='KeyE'?1:-1
 const double=kind==='spin'&&combo.some(m=>m.code===code)
 if(kind==='spin')spinQueued=dir*(double?2:1)
 if(kind==='flip')flipQueued=code==='KeyZ'?1:-1
 if(kind==='grab')grabQueued=labels[code]
 lastMove=now
 combo=combo.filter(m=>m.kind!==kind)
 combo.push({kind,code,label:double?labels[code].replace('360','720'):labels[code]})
 $('combo').hidden=false
 $('combo').textContent=combo.map(m=>m.label).join(' + ')
}
const keys=['KeyZ','KeyX','KeyF','KeyG','KeyB','KeyN','KeyQ','KeyE','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyS','Space']
addEventListener('keydown',e=>{
 if(camera.open)return
 if(active&&e.code==='KeyC'&&!e.repeat){e.preventDefault();camera.show();return}
 if(rolling&&$('finishScreen').hidden){if(e.code==='Escape'||e.code==='Space')$('skipFinish').click();return}
 if(e.repeat||$('menu').classList.contains('casting'))return
 if(!$('finishScreen').hidden){
  if(e.code==='Escape')$('finishMenu').click()
  return
 }
 if(cinema.active){
  if(e.code==='Escape')cinema.exit()
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();$('roll').click()}
  return
 }
 if(e.code==='Escape'){if(!$('studio').hidden){exitStudio();return}if(active)pause();else if(!$('resume').hidden)begin('resume');return}
 if(!active)return
 if(e.code==='KeyV'){receipt();back=true;return}
 if(e.code==='KeyR'){begin(sim.state.versus?'versus':sim.state.mode);return}
 if(keys.includes(e.code)){e.preventDefault();key(e.code,e.code)}
})
addEventListener('keyup',e=>{if(e.code==="KeyV")back=false;if(inputs.delete(e.code))receipt()})
// A tap is decided on release. Crossing the movement threshold permanently
// turns this contact into a drag, even if the thumb returns to its start.
const tapMs=260,slop=10
function trackMotion(e){
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>slop)drag.moved=true
}
addEventListener('pointerdown',e=>{
 if(!active||camera.open||drag||e.button!==0||e.target.closest('button,#swipe,#cameraPanel'))return
 e.preventDefault()
 e.target.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,at:e.timeStamp,
       left:e.clientX<innerWidth/2,moved:false,brake:false}
 receipt()
})
addEventListener('pointermove',e=>{
 if(e.pointerId!==drag?.id)return
 for(const point of e.getCoalescedEvents?.()||[])trackMotion(point)
 trackMotion(e)
 if(!drag.moved)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 const range=Math.min(innerWidth*.22,155)
 steer=limit(Math.sign(dx)*Math.max(0,Math.abs(dx)-slop)/(range-slop),-1,1)
 // Ignore normal thumb arc. Hysteresis keeps braking steady while carving.
 const pull=limit(innerHeight*.105,42,70)
 drag.brake=dy>(drag.brake?pull*.58:pull)
 receipt()
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])addEventListener(name,e=>{
 if(e.pointerId!==drag?.id)return
 trackMotion(e)
 const tap=active&&name==='pointerup'&&drag.left&&!drag.moved&&e.timeStamp-drag.at<=tapMs
 drag=null;steer=0
 if(tap){receipt();showTuck(!tucked)}
})
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else stage()})
function frame(now){
 if(!active)return
 const t=performance.now(),dt=Math.max(0,now-last);last=now
 const held=(...codes)=>codes.some(k=>Array.from(inputs.values()).includes(k))
 const direction=Number(held('KeyD','ArrowRight'))-Number(held('KeyA','ArrowLeft'))
 const u=demo?guideRun.command:{flip:flipQueued||(+held('KeyZ')-held('KeyX')),spin:spinQueued||(+held('KeyE')-held('KeyQ')),grab:grabQueued||(held('KeyG')?'Weddle':held('KeyF')?'Indy':held('KeyB')?'Melon':held('KeyN')?'Stalefish':''),assist:option.assist,steer:limit((direction||steer)*Number(option.sensitivity),-1,1),
 tuck:tucked,brake:!!drag?.brake||held('KeyS','ArrowDown'),jump:jumpQueued||held('Space')}
 const beforeTick=sim.state.ticks;sim.advance(dt/1000,demo?u:()=>padPulses.length?{...u,pad:padPulses.shift()}:u,(s,input)=>{
  if(!s.height&&s.cool)padPulses.length=0
  gl.sample(s);session?.step(s,input);if(session?.challenger)gl.sampleRival(session.challenger)});if(sim.state.ticks!==beforeTick){jumpQueued=grabQueued=false;spinQueued=flipQueued=0}
 const q=sim.state,logic=performance.now()
 for(const e of sim.drain()){
  events.push(e);if(events.length>256)events.shift()
  if(e.name==='HurdleCleared')flash('Hurdle cleared')
  if(e.name==='Boost')flash('⚡  Speed boost')
  if(e.name==='JumpStarted'){combo=[];$('combo').hidden=true}
  if(e.name==='TrickStarted'){
   if(now-lastMove>1300)combo=[]
   combo.push({label:e.label})
   combo=combo.slice(-3);lastMove=now
   $('combo').hidden=false
   $('combo').textContent=combo.map(m=>m.label).join(' + ')
  }
  if(e.name==='LandingCompleted'&&e.points&&e.moves)flash([...e.moves].slice(-3).map(i=>padNames[i]).join(' + ')+' +'+e.points)
  if(e.name==='LandingCompleted'&&e.points&&!e.moves)flash((e.flip>0?'Front flip  ':e.flip<0?'Back flip  ':'')+(e.turns?Math.abs(e.turns)*360+'° ':'')+(e.grab?e.grabName+' ':'')+'  +'+e.points)
  if(e.name==='ChallengeCompleted'&&!q.height)flash('Clean pass   +1')
  if(e.name==='GateMissed')flash('Missed gate')
  if(e.name==='RecoveryInitiated')flash('Steer toward the centre')
 }
 const centerText=q.height?'Flip':'Jump'
 if(center.textContent!==centerText)center.textContent=centerText
 const highlight=q.layers?[q.layers.pitch.code,q.layers.yaw.code,q.layers.hand.code].filter(Boolean).join(''):''
 if(pad.dataset.hit!==String(highlight)){
  pad.dataset.hit=highlight
  Array.from(pad.children).forEach((el,i)=>el.classList.toggle('hit',highlight.includes(String([6,2,7,4,2,5,8,3,9][i]))))
 }
 if(q.padAir&&q.tooLate&&!highlight){
  $('combo').hidden=false;$('combo').textContent='Landing'
 }else if(now-lastMove>1300||!q.height&&q.cool)$('combo').hidden=true
 if(demo&&tucked!==q.tucked)showTuck(q.tucked)
 showStance(q.brake>.36)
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
  $('split').textContent=demo?'Expert · '+q.hits+(q.hits===1?' boost':' boosts'):!ghost?(session.best?'Best  '+clock(session.best.time):'Setting a time'):
   ghost.complete?'Ghost finished':Math.abs(delta)<.5?'Ghost alongside':Math.abs(delta).toFixed(1)+' m '+(delta>0?'ahead':'behind')
 }
 seen=gl.draw(q,{...option,...rideLens(q,option,rideCamera,back)})
 $('look').textContent=demo?'Take control':back||rideCamera==='reverse'?'Downhill':'Look back'
 $('points').textContent=q.style+' PTS'
 const line=lipsFor(q.course,q.revision),idx=line.findIndex(s=>s>q.s),toLip=line[idx]-q.s
 const ready=q.revision>=6&&!q.height&&onGold(toLip)
 const cue=$('popCue')
 cue.hidden=!(q.revision>=6&&(q.pop||(!q.height&&toLip<=Math.max(q.v*1.08,23))))
 cue.textContent=ready?'Jump now':toLip<1?'':(q.course==='air'&&crossing(idx)?'Crevasse':'Ramp')+'  ·  '+Math.ceil(toLip)+' m'
 const hurdle=hurdles(q).find(([,s])=>s>q.s)
 const distance=(hurdle?.[1]??Infinity)-q.s
 const rate=approachSpeed(q)
 const incoming=!q.height&&hurdle&&distance<Math.max(30,rate*1.35)&&distance<toLip&&overlaps(hurdle[0],q)
 const hop=incoming&&distance/rate>=.25&&distance/rate<=.74
 if(incoming){
  cue.hidden=false
  cue.textContent=hop?'Jump hurdle':'Hurdle  ·  '+Math.ceil(distance)+' m'
 }
 $('swipe').classList.toggle('ready',hop||ready&&!q.pop)
 $('air').hidden=!q.height&&!q.grind
 if(q.grind)$('air').textContent='50-50 grind  ·  '+Math.floor(q.s-q.railStart)+' m'
 if(q.height)$('air').textContent=(!q.padAir&&q.flip&&q.turns?Math.abs(q.turns)*360+'° + ':'')+q.phase+'   /   '+q.height.toFixed(1)+' m'
 $('sector').textContent=Math.abs(q.bank)>.17?'Bank turn':q.segment
 $('height').textContent=Math.round(q.drop)+' m ↓'
 $('progress').style.width=Math.min(100,q.s*100/finishFor(q))+'%'

 const submission=performance.now()
 if(lastInput&&q.ticks>lastInput.tick){
   latencies.push([logic-lastInput.at,submission-lastInput.at]);lastInput=null
   if(latencies.length>800)latencies.shift()
 }
 if(frames.length<130000)frames.push([dt,logic-t,submission-t])
 $('speed').textContent=Math.round(q.v/.44704)
 $('phase').textContent=q.boost>0?'Boost  '+q.boost.toFixed(1)+'s':q.phase?q.phase:q.brake>.36?'Braking':tucked?'Tucked':['Left • 2','Left • 1','Glide','Right • 1','Right • 2'][seen.phase]
 $('meter').firstChild.style.left=(44+44*q.edge)+'px'
 const gates=gatesFor(q),next=gates[q.gate]
 $('goal').textContent=q.mode==='gates'?q.score+' / '+gates.length+'  ·  '+(next?(q.x<next.x-1?'→ ':q.x>next.x+1?'← ':'↑ ')+Math.ceil(next.s-q.s)+' m':'Finish'):q.mode==='freestyle'?'Freestyle   /   '+q.chain+' linked':Math.floor(q.s)+' m   ·   '+q.snow
 $('district').hidden=q.course!=='crown'
 $('district').textContent=q.segment
 if(q.course==='crown'&&q.s>1160&&q.s<1242){cue.hidden=false;cue.textContent='← Grind rails →'}
 if(q.course==='crown'&&!q.height&&q.s<3700&&q.s>3580&&toLip>23){cue.hidden=false;cue.textContent='Cliff  ·  '+Math.ceil(toLip)+' m'}
 cue.classList.toggle('perfect',!!q.pop)
 if(q.pop){cue.hidden=false;cue.textContent='Perfect pop  +0.35 s'}
 $('feedback').hidden=now>flashUntil||!!q.height
 if(q.ticks-q.missedAt<108){$('feedback').hidden=false;$('feedback').textContent='Clipped hurdle'}
 if(option.diag)$('debug').textContent='3D SKIN  '+seen.bones+' BONES\nTRAVEL '+(q.heading*57.296).toFixed(1)+'°\nBOARD  '+(q.yaw*57.296).toFixed(1)+'°\nCAMERA '+(seen.heading*57.296).toFixed(1)+'°\n'+(q.height?'AIR '+q.height.toFixed(2)+' m':'CONTACT')
 if(now-autoSave>4000){persist();autoSave=now}
 if(q.complete){
  if(session&&!q.practice)cinema.keep({lap:session.tape(q),opponent:session.best,challenger:session.cpu})
  if(q.mode==='freestyle'){
   const pb=styleBest(q.course,q.pace)
   verdict='Best  '+Math.max(pb,q.style)
   if(!q.practice&&q.style>pb)try{localStorage.setItem(store+'.style.'+q.pace+'.'+q.course,q.style);verdict='New freestyle best'}catch{verdict='Storage full'}
  }else verdict=q.practice?'Practice · '+q.hits+(q.hits===1?' boost':' boosts'):session?.finish(q)||''
  if(q.versus){
   const diff=raceTime(q)-session.cpu.time
   verdict=(diff===0?'Tie':(diff<0?'Victory':'Rival wins')+' by '+Math.abs(diff).toFixed(2)+' s')+' · '+verdict
  }
  active=false;sim.suspend();clear();persist();$('ride').hidden=true;$('resume').hidden=true
  rollResult(q)

 }else request=requestAnimationFrame(frame)
}
let rolling=false
function endRoll(){
 rolling=false;cancelAnimationFrame(request);$('skipFinish').hidden=true
}
function rollResult(line){
 const watch=demo,elapsed={t:0},base=performance.now()
 const mode=line.versus?'versus':line.mode
 const title=watch?'Autopilot':line.versus?'Versus':line.mode==='gates'?'Time attack':line.mode==='free'?'Free descent':'Freestyle'
 let previous=0,presented=false,stamp=base
 rolling=true
 const skip=$('skipFinish');skip.hidden=option.steady
 skip.onclick=()=>{elapsed.t=duration}
 function menu(){
  endRoll();audio.mute();$('menu').hidden=false;$('menu').classList.remove('title');select(line.course)
 }
 function step(now){
  if(!rolling)return
  const delta=Math.min(.1,(now-stamp)*.001);stamp=now
  elapsed.t+=Math.max(0,delta)
  let t=elapsed.t
  if(option.steady&&t>1.2&&t<duration)t=elapsed.t=duration
  const n=Math.round(120*t)
  for(let j=Math.max(previous+1,n-15);j<=n;j++)gl.sample(coast(line,j/120))
  previous=n
  const q=coast(line,t),others=session.beyond(line.ticks+n)
  if(!option.raceGhost)others.ghost=null
  seen=gl.draw(q,{...option,...others,back:false})
  if(option.sound&&!presented)audio.update(q,option.music)
  if(t>=duration&&!presented){
   skip.hidden=true;presented=true;audio.mute(true)
   showFinish(line,title,menu,()=>{menu();begin(mode,watch)},!line.practice&&line.ticks<=36000?()=>{menu();$('lastRun').click()}:null,verdict,'Retry','Replay')
  }
  request=requestAnimationFrame(step)
 }
 request=requestAnimationFrame(step)
}
$('versus').onclick=()=>begin('versus')
$('freestyle').onclick=()=>begin('freestyle');$('free').onclick=()=>begin('free');$('gates').onclick=()=>begin('gates')
$('resume').onclick=()=>begin('resume');$('reversal').onclick=()=>begin('gates',true)
$('prefs').onclick=()=>{$('options').hidden=!$('options').hidden;$('guide').hidden=!$('options').hidden}
$('pause').onclick=pause
$('look').onpointerdown=e=>{e.preventDefault();$('look').setPointerCapture(e.pointerId);back=!demo;receipt()}
$('look').onlostpointercapture=()=>{back=false}
try{
 const data=JSON.parse(localStorage.getItem(store))
 if(data){
  if(data.crownEdition&&Object.hasOwn(courses,data.chosen))chosen=data.chosen
  if(data.checkpoint){demo=!!data.demo;savedTrace=data.tracks;sim.restore(data.checkpoint);tucked=data.tucked??sim.state.tucked;if(sim.state.mode!=='free'||sim.state.revision>=8)session=race(sim.state,data.tape);$('resume').hidden=false;$('resume').textContent='Continue'}
  for(const k of settings)if(data.options[k]!=null)$(k)[$(k).type==='checkbox'?'checked':'value']=data.options[k]
 }
}catch{}
select(chosen)
refresh()
settings.forEach(id=>$(id).onchange=()=>{refresh();if(id==='paceMode')select(chosen);else if(id==='surface'||id==='raceGhost')stage();persist()})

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
 const q={...start(),height:['M01','S01'].includes(poseID)?.32:0,athlete:dual.current,edge,heading:edge*.54,yaw:edge*.56,compress:Number($('load').value)*.01}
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
 window.alpine={cinema,inspect:()=>({active,demo,state:sim.state,ghost:session?.ghost,challenger:session?.challenger,seen,events}),times:()=>({frames,latencies,warm:prep.status()||lastWarm}),
  lifecycle:async()=>{prep.cancel();pause();gl.dispose();gl=null;await mount()},
  renderInspection:(q,o)=>gl.draw(q,{...option,...o}),sample:(q,steps=[])=>{for(const r of steps)gl.sample(r);return gl.draw(q,option)}}
}
$('variant').onchange=async()=>{if(!gl)return;prep.cancel();savedTrace=gl.save();gl.dispose();gl=null;await mount()}
mount().catch(e=>{window.gameFailed?.();$('note').textContent='WebGL startup failed. Open this file in a hardware-accelerated browser. '+e.message;console.error(e)})
addEventListener('pagehide',e=>{cinema.exit();pause();if(!e.persisted){audio.dispose();gl?.dispose()}})
