import {padNames} from './swipe.js'
import {newDuel} from './duel.js'
import {follow,coast,duration} from '../../../../MotionForge/FinishForge/finish.mjs'
import {raceTime} from './ghost.js'
import {showFinish,hideFinish} from './finish.js'
import {names} from './flow.js'
import {replay,clock} from './ghost.js'
import {directed,expert} from './showcase.js'
const $=id=>document.getElementById(id)
// Replay controls move independently of the playback clock and camera.
function replayBars(screen){
 const bars=screen.querySelectorAll('.cutbar')
 let start=null
 function collapse(hidden){
  screen.classList.toggle('unobstructed',hidden)
  for(const bar of bars)bar.inert=hidden
 }
 screen.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){start=null;return}
  if(e.button!==0||e.target.closest('input,button,select'))return
  screen.setPointerCapture(e.pointerId)
  start={id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 screen.addEventListener('pointerup',e=>{
  if(start?.id!==e.pointerId)return
  const dx=e.clientX-start.x,dy=e.clientY-start.y
  start=null
  if(Math.abs(dy)>=36&&Math.abs(dy)>Math.abs(dx)*1.25)collapse(dy<0)
 })
 for(const type of ['lostpointercapture','pointercancel'])screen.addEventListener(type,e=>{
  if(start?.id===e.pointerId)start=null
 })
 window.addEventListener('keydown',e=>{
  if(screen.hidden||screen.inert||e.target.closest('input,select')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   e.preventDefault()
   collapse(e.key==='ArrowUp')
  }
 })
 return ()=>{start=null;collapse(false)}
}
export function director(render,settings,audio,storage,trail,prep,stage){
 let source,tape,main,rival,cpu,prev=0,cursor=0,live,playing=false,stamp,raf,q,shot,target
 const resetBars=replayBars($('cinema'))
 let recent,end=0,idle=0,pairShots=new Map()
 function ending(on){
  $('cinema').classList.toggle('ending',on)
  $('skipFinish').hidden=!on
  if(on)$('skipFinish').onclick=()=>seek(end)
 }
 try{recent=JSON.parse(localStorage.getItem(storage))}catch{}
 function labels(){ $('lastRun').hidden=!recent }
 labels()
 function keep(data){
  if(data.lap.ticks>36000||!data.lap.inputs.length)return
  recent=data;labels()
  try{localStorage.setItem(storage,JSON.stringify(data))}catch{}
 }
 function seek(tick,lens=$('lens').value){
  if(!live)return
  const gl=render()
  tick=Math.max(0,Math.min(Math.round(tick),end))
  const post=tick>main.ticks
  if(tick<end&&!$('finishScreen').hidden)hideFinish()
  if(tick<prev){gl.reset();main.at(0);cpu?.at(0);prev=0}
  const opt=settings(),line=main.at(Math.min(tick,main.ticks),gl.sample)
  const elapsed=(tick-main.ticks)/120
  if(post)for(let j=Math.max(prev+1,main.ticks+1,tick-170);j<=tick;j++)gl.sample(coast(line,(j-main.ticks)/120))
  q=post?coast(line,elapsed):line
  prev=tick;cursor=tick
  const ghost=follow(rival,tick),challenger=follow(cpu,tick,gl.sampleRival)
  const direction=lens==='director'?directed(q,opt.steady):{lens,back:lens==='reverse'}
  if(source==='Expert duel'&&lens==='director'&&!opt.steady){
   if(!q.height)direction.lens='duel'
   else if(challenger&&pairShots.has(q.rampId)){
    direction.lens='pair';direction.back=false;direction.pairAngle=pairShots.get(q.rampId)
   }
  }
  const draw={...opt,method:$('method').value,distance:1,...direction,challenger,ghost:cpu||lens==='duel'||lens==='pair'?ghost:null}
  shot=gl.draw(q,draw)
  ending(post&&tick<end)
  $('scrub').value=tick
  $('stamp').textContent=clock(tick/120)+'  /  '+clock(end/120)
  const trick=q=>q?.grind?'50-50':q?.grab>.45?q.grabbing:''
  const highlight=source==='Expert duel'?[trick(q)&&'F '+trick(q),trick(challenger)&&'M '+trick(challenger)].filter(Boolean).join(' · '):trick(q)
  $('move').textContent=highlight|| (source==='Expert duel'?'F / M   '+(Math.abs(q.s-challenger.s)<.4?'Even':(q.s>challenger.s?'F':'M')+' +'+Math.abs(q.s-challenger.s).toFixed(1)+' m'):shot.activePose?shot.activePose+' · '+names[shot.activePose]:q.phase||q.segment)
  if(playing&&opt.sound)audio.update(q,opt.music)
  if(tick===end&&$('finishScreen').hidden){
   play(false);resetBars()
   const rivalTime=cpu?raceTime(cpu.at(cpu.ticks)):0
   const diff=raceTime(line)-rivalTime
   const winner=diff<0?line.athlete:tape.challenger?.athlete
   const msg=cpu?(diff===0?'Tie':(winner==='female'?'Female':'Male')+' wins by '+Math.abs(diff).toFixed(2)+' s'):''
   showFinish(line,source,exit,()=>{seek(0);play(true)},()=>{
    seek(Math.max(0,main.ticks-480));$('roll').focus({preventScroll:true})
   },msg)
   let age=0,now=performance.now()
   const settle=t=>{
    if(!live||$('finishScreen').hidden||playing)return
    age+=Math.min(.12,(t-now)*.001);now=t
    if(line.complete)gl.draw(coast(line,duration+age),{...draw,challenger:follow(cpu,end+120*age)})
    idle=requestAnimationFrame(settle)
   }
   cancelAnimationFrame(idle);idle=requestAnimationFrame(settle)
  }
  return {q,shot}
 }
 function advance(now){
  const next=cursor+Math.min(100,Math.max(0,now-stamp))*.12*Number($('rate').value)
  stamp=now;seek(next);cursor=next
  if(playing)raf=requestAnimationFrame(advance)
 }
 function play(on){
  cancelAnimationFrame(raf);playing=on
  $('roll').textContent=on?'Pause':'Play'
  if(on){
   if(cursor>=end)seek(0)
   if(settings().sound)audio.play()
   stamp=performance.now();raf=requestAnimationFrame(advance)
  }else audio.mute(q?.complete)
 }
 function open(data,highlight,auto=false,ready=null){
  if(!render()||live||$('menu').hidden)return
  source=auto&&data.challenger?'Expert duel':auto?'Expert film':'Replay'
  tape=data
  try{
   prep.cancel();main=ready?.main||replay(data.lap);rival=data.opponent?replay(data.opponent):null;cpu=data.challenger?ready?.cpu||replay(data.challenger):null
  }catch{$('note').textContent='This run could not be read.';return}
  const jumps=main.events.filter(e=>e.name==='LandingCompleted'&&e.points)
  pairShots.clear()
  // Lock the angle for a whole jump, including scrubbing and passes.
  if(source==='Expert duel')for(const e of jumps){
   if(e.lip<0)continue
   const apex=e.tick-Math.round(e.seconds*60),a=main.at(apex),b=cpu.at(apex)
   const dx=b.x-a.x,dz=a.s-b.s
   if(Math.abs(dz)<12)pairShots.set(e.lip,Math.atan2(-dz*(dx<0?-1:1),Math.abs(dx)+.8))
  }
  target=jumps.sort((a,b)=>b.points-a.points)[0]
  $('bestAir').hidden=$('apex').hidden=!target
  $('bestAir').textContent=target?.moves?'↺ '+[...target.moves].slice(0,3).map(i=>padNames[i]).join(' → ')+(target.moves.length>3?' …':''):target?('↺ '+[target.turns?Math.abs(target.turns)*360+'°':'',target.flip>0?'Front flip':target.flip<0?'Back flip':'',target.grabName].filter(Boolean).join(' ')):''
  end=main.ticks+(main.at(main.ticks).complete?Math.round(duration*120):0);$('scrub').max=end
  $('lens').value=auto?'director':highlight?'hero':'chase';$('rate').value=highlight?'.35':'1'
  $('duel').disabled=false
  live=render().save();render().reset();prev=0;main.at(0);cpu?.at(0)
  resetBars()
  $('cinema').classList.toggle('steady',settings().steady)
  $('menu').hidden=true;$('cinema').hidden=false
  seek(highlight&&target?start():0);play(true)
 }
 function start(){return Math.max(0,target.tick-Math.round(target.seconds*120)-64)}
 function exit(){
  if(!live)return
  cancelAnimationFrame(idle);ending(false);hideFinish();play(false);audio.mute();$('cinema').hidden=true;resetBars();$('menu').hidden=false
  render().reset();render().restore(live);live=main=rival=cpu=tape=null;stage()
 }
 $('loadLap').onclick=()=>$('fileLap').click()
 $('fileLap').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
   if(file.size>4000000)throw Error()
   const data=JSON.parse(await file.text())
   if(!data?.lap||data.opponent&&data.opponent.course!==data.lap.course)throw Error()
   open(data,false)
  }catch{$('note').textContent='Open a JSON run saved in Freestyle Cinema.'}
 }
 $('duelFilm').onclick=()=>{
  const course=trail(),ready=prep.take(course)?.duel
  open(ready?.data||newDuel(course),false,true,ready)
 }
 $('cinemaDemo').onclick=()=>{
  const athlete=window.dual.current
  const ready=prep.take(trail())
  const lap=expert(trail(),athlete).lap
  open({lap},false,true,ready?.athlete===athlete?ready.film:null)
 }
 $('lastRun').onclick=()=>open(recent,false)
 $('closeCut').onclick=exit
 $('roll').onclick=()=>play(!playing)
 $('apex').onclick=()=>{play(false);seek(target.tick-Math.floor(target.seconds*60))}
 $('bestAir').onclick=()=>{seek(start());$('rate').value='.35';play(true)}
 $('scrub').oninput=e=>{play(false);seek(+e.target.value)}
 $('method').onchange=$('lens').onchange=()=>seek(cursor)
 $('exportLap').onclick=()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(tape)],{type:'application/json'}))
  a.download='ALPINE-'+q.course+'-'+main.ticks+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 window.addEventListener('resize',()=>{if(live&&!playing)requestAnimationFrame(()=>seek(cursor))})
 document.addEventListener('visibilitychange',()=>{if(live&&document.hidden)play(false)})
 return {keep,exit,seek,play,get end(){return end},get active(){return !!live},get state(){return q},get events(){return main?.events},
  print:async(ticks,fps)=>{const track=replay(tape.lap);return audio.print(ticks.map(t=>follow(track,t)),fps)}}
}
