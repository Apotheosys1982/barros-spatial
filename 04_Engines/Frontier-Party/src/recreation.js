import {createBounce} from './bounce.js'
import {createParty} from './party.js'
import {createHabitatForge} from './habitat-forge.js'
import {recreationForge} from './recreation-forge.js'

const {min,max,hypot,sin,cos}=Math,limit=(x,b)=>min(b,max(-b,x))
const dist=(p,q)=>hypot(p[0]-q[0],p[2]-q[2])
const sounds={land:'thump',bounce:'spring',party:'pop',score:'points',splash:'npcSplash',paw:'claw',hop:'hop',roll:'sand',place:'wood',invalid:'count',select:'ui',switch:'switch',toy:'toy',enter:'door'}
export function mountRecreation(state,camera,canvas,renderer,audio){
 const {scene,terrain,navigation:nav,assets,abort:{signal}}=state,solids=nav.solids
 const host=canvas.parentElement,ui=document.createElement('div')
 ui.id='outings'
 ui.innerHTML=`<button id="outings-open">Outings</button>
 <section hidden><b>Recreation &amp; Imagination</b><small>Choose a destination</small>
 <button data-trip="mat">Garden trampoline</button><button data-trip="court">Kitten court</button><button data-trip="perch">Bluebird rooftop</button>
 <select aria-label="Choose a treehouse"></select><button data-trip="nest">Visit treehouse</button>
 <button data-trip="home">Decorate the villa</button>
 <small>Move with WASD or drag left. Look with the mouse or drag right. Use E or tap the prompt. Change animals in Menu.</small></section>
 <button id="rec-use" hidden></button><button id="rec-extra" hidden></button><button id="rec-hop">Jump</button><output hidden></output>`
 host.append(ui)
 const find=s=>ui.querySelector(s),menu=find('section'),prompt=find('#rec-use'),extra=find('#rec-extra'),toast=find('output')
 let notice=0,player=null,back=null,travel=null,delay=0,reset=true,backYaw=0,backPitch=0,action,more,ambience=0
 const say=s=>{toast.textContent=s;notice=2.1;toast.hidden=false}
 const sound=(id,pos)=>audio.play(sounds[id]||'ui',pos,.87,.91+Math.random()*.18)
 const touches=new Map()
 function clear(){touches.clear();Object.assign(nav.touch,{forward:0,strafe:0,jump:false,ascend:false})}
 const hf=createHabitatForge({scene,camera,canvas,navigation:nav,assets,signal,renderer,sound,onEdit:v=>{
  clear();host.classList.toggle('decorating',v);if(!v)canvas.focus({preventScroll:true})
 }})
 const bounce=createBounce({scene,terrain,solids,sound}),party=createParty({scene,terrain,camera,solids,signal,sound,canvas,onMode:enabled=>{clear();nav.maskSandPlayer(enabled)}})
 const director=recreationForge(state,bounce,hf,sound),{profiles,homes}=director
 homes.forEach((_,i)=>find('select').add(new Option(hf.roomName(i),i)))
 const eligible=()=>!state.escape?.active&&!state.versus.active
 const current=()=>profiles.find(a=>a.id===(nav.avatar==='cat'?nav.coat:nav.avatar))
 const jumping=()=>player&&bounce.has(player.id)
 const occupied=()=>hf.index>=0||jumping()||party.active||hf.editing
 function freeScene(){
  if(hf.index<0)return
  for(const a of profiles)if(a.root.parent===hf.scene)scene.add(a.root)
  hf.leave()
 }
 const land=i=>{const [x,y,z]=homes[i];return [x,terrain.heightAt(x,z)+.035,z+1.49]}
 function release(){
  party.stop()
  if(player){
   player.controlled=false;player.age=0
   if(jumping())player.left=6
   else if(hf.index>=0)director.roomPlan(player)
   else {
    player.pos=nav.critterPosition()
    player.phase='wait';player.left=.3;player.queue=[]
    if(player.pos[0]>-6.8&&player.pos[0]<3.5&&player.pos[2]>-2.9&&player.pos[2]<4.9&&player.pos[1]<.8){
     player.phase='fromHouse';player.queue=[[-1.35,.16,2.1],[0,.15,3.1],[0,.15,4.8],[0,.12,5.55]]
    }else if(player.pos[1]>terrain.heightAt(player.pos[0],player.pos[2])+1.6){
     const [x,,z]=player.pos;player.phase='descend';player.queue=[[x,terrain.heightAt(x,z+1.45)+.02,z+1.45]]
    }
   }
  }
  freeScene();nav.maskSandPlayer(false);player=null;back=null;clear()
 }
 function claim(a,follow){
  player=a
  if(!a)return
  a.controlled=true;a.root.visible=false;a.queue=[]
  if(a.goal==='splash'){a.shake=0;a.goal='garden';a.phase=jumping()?'jump':'wait'}
  if(!follow){bounce.drop(a.id);a.room=-1;a.phase='wait';return}
  if(a.room>=0){
   a.swimming=false;backYaw=0;backPitch=.22;back=land(a.room);hf.enter(a.room);nav.relocate(back,a.heading);say(hf.roomName(a.room))
  }else if(!jumping())nav.relocate(a.pos,a.heading)
  else nav.relocate(bounce.entry)
 }
 function switchTo(value){
  if(!eligible()||hf.editing)return false
  const id=value==='cat'?'lynx':value
  if(player?.id===id&&!reset)return true
  const p=hf.index>=0?back:jumping()?bounce.entry:nav.critterPosition()
  release()
  if(id==='classic'||id==='lynx')nav.setCoat(id)
  else nav.setAvatar(id)
  if(!reset)nav.setMode('third')
  claim(current(),!reset)
  if(!player&&!reset)nav.relocate(p)
  reset=false
  return true
 }
 function fresh(){
  release();reset=true;travel=null;canvas.style.opacity='';menu.hidden=true
 }
 function fade(fn){
  if(travel)return
  clear();travel=fn;delay=.15;canvas.style.opacity='.08'
 }
 function enter(i){
  if(!player||hf.index>=0)return
  hf.prepare(i)
  fade(()=>{
   back=nav.critterPosition();backYaw=nav.aimYaw;backPitch=nav.aimPitch;hf.enter(i)
   Object.assign(player,{room:i,swimming:false,goal:'tree',heading:0,pos:[0,0,2.08],phase:'play'})
   nav.relocate(back);say(hf.roomName(i));sound('enter')
  })
 }
 function exit(){
  fade(()=>{
   freeScene();player.room=-1;player.root.visible=false
   nav.maskSandPlayer(false);nav.relocate(back,backYaw,backPitch);back=null;sound('enter')
  })
 }
 function go(dest,i=0){
  if(!eligible()||hf.editing||travel||nav.isPaused)return
  menu.hidden=true;document.exitPointerLock?.();canvas.focus()
  if(dest==='nest'&&hf.index===i){exit();return}
  if(dest==='nest')hf.prepare(i)
  if(dest!=='perch'&&dest!=='home'&&!player)switchTo('cat')
  if(dest==='perch')switchTo('bird')
  fade(()=>{
   party.stop();freeScene()
   if(player){bounce.drop(player.id);player.room=-1;player.root.visible=false;player.phase='wait';player.swimming=false}
   nav.maskSandPlayer(false);nav.skipStunt();nav.setMode('third')
   if(dest==='mat')nav.relocate(bounce.entry,-.62,-.29)
   if(dest==='court')nav.relocate([-1.81,.19,.995],.11,-.41)
   if(dest==='perch')nav.relocate([3.895,7.06,5.315],-2.27,-.55)
   if(dest==='nest'){nav.relocate(land(i),0,.26);say(hf.roomName(i))}
   if(dest==='home'){nav.relocate([0,.18,3.15]);hf.open()}
  })
 }
 let candidate=-1,since=0,warmUntil=0
 function choose(){
  action=more=null
  const sports=director.behind()?.sports
  const p=nav.critterPosition(),[x,y,z]=p
  const inside=x>-6.65&&x<3.45&&z>-2.7&&z<4.85&&y<1.55
  const game=sports?.context(inside&&!occupied()&&player?p:null,nav.aimYaw)
  if(!eligible()||hf.editing||party.active||travel||nav.isPaused||host.classList.contains("sculpting"))return
  const decorate={label:'Decorate',run:()=>hf.open()}
  if(hf.index>=0){
   const [u,,v]=player.pos
   action=hf.action(hf.index,u,v)||{label:'Step outside',run:exit}
   more=action.run===exit?decorate:{label:'Step outside',run:exit}
   return
  }
  if(jumping()){
   action={label:bounce.get(player.id).exit?'Landing…':'Hop off',run:()=>bounce.leave(player.id)}
   return
  }
  if(inside){
   more=decorate
   action=game?{label:game,run:()=>{if(sports.use())nav.pawPlay()}}:hf.action(-1,x,z)
  }
  if(!player)return
  if(bounce.near(p))action={label:'Join trampoline',run:()=>{
   if(!bounce.join(player.id,player.species,p))return say('Full deck • another friend will finish soon')
   player.swimming=false;player.phase='jump';player.goal='trampoline';say('Steer to move • hold jump for lift')
  }}
  let nearest=1.46,warm=-1
  homes.forEach((q,i)=>{
   const d=min(dist(p,q),dist(p,land(i)))
   if(d<3.5&&y<q[1]+.8)warm=i
   if(d<nearest&&y<q[1]+.8){nearest=d;action={label:'Enter '+hf.roomName(i),run:()=>enter(i)}}
  })
  if(warm>=0){if(warm!==candidate){candidate=warm;since=performance.now()}
   if(performance.now()-since>100){hf.prepare(warm);warmUntil=performance.now()+2600}
  }else{candidate=-1;if(performance.now()>warmUntil)hf.evict()}
  if(nav.avatar==='bird'&&party.eligible(p,nav.snapshot().bird)){
   const start={label:'Water Balloon Party',run:()=>{clear();party.start(nav.critterPosition(),nav.snapshot().bird)}}
   if(action)more=start;else action=start
  }
 }
 function invoke(item){
  if(!item||travel||hf.editing||nav.isPaused)return
  menu.hidden=true;canvas.focus({preventScroll:true});item.run()
 }
 prompt.onclick=()=>invoke(action);extra.onclick=()=>invoke(more)
 find('#outings-open').onclick=()=>{menu.hidden=!menu.hidden;document.exitPointerLock?.()}
 for(const b of ui.querySelectorAll('[data-trip]'))b.onclick=()=>go(b.dataset.trip,+find('select').value)
 addEventListener('keydown',e=>{
  if(nav.isPaused||e.repeat||!eligible()||hf.editing||e.target.matches?.('input,textarea,select')||e.metaKey||e.ctrlKey)return
  const item=e.code==='KeyE'?action:e.code==='KeyH'?more:null
  if(!item&&occupied()&&['KeyE','KeyR','KeyX','KeyV'].includes(e.code)){e.stopImmediatePropagation();return}
  if(item){e.preventDefault();e.stopImmediatePropagation();invoke(item)}
 },{signal,capture:true})
 canvas.style.touchAction='none'
 canvas.addEventListener('pointerdown',e=>{
  menu.hidden=true
  if(e.pointerType==='mouse'||hf.editing||nav.isPaused||nav.mode==='director')return
  e.preventDefault();e.stopImmediatePropagation();canvas.focus()
  canvas.setPointerCapture(e.pointerId)
  const left=e.clientX<innerWidth/2
  if(!Array.from(touches.values()).some(t=>t.left===left))touches.set(e.pointerId,{x:e.clientX,y:e.clientY,left})
 },{signal,capture:true})
 canvas.addEventListener('pointermove',e=>{
  const t=touches.get(e.pointerId);if(!t)return
  e.stopImmediatePropagation()
  const x=e.clientX-t.x,y=e.clientY-t.y
  if(t.left){nav.touch.forward=limit(-y/39,1);nav.touch.strafe=limit(x/39,1)}
  else{nav.pan(x,y);t.x=e.clientX;t.y=e.clientY}
 },{signal,capture:true})
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
  if(touches.get(e.pointerId)?.left)nav.touch.forward=nav.touch.strafe=0
  touches.delete(e.pointerId)
 },{signal,capture:true})
 addEventListener('blur',clear,{signal})
 const hop=find('#rec-hop')
 hop.onpointerdown=e=>{hop.setPointerCapture(e.pointerId);nav.touch.jump=nav.touch.ascend=true}
 hop.onlostpointercapture=()=>nav.touch.ascend=false
 function before(dt){
  if(nav.isPaused){clear();return true}
  if(!eligible())return false
  if(current()!==player){release();claim(current(),!reset);reset=false}
  if(travel){
   if((delay-=dt)>0)return true
   const fn=travel;travel=null;fn();canvas.style.opacity=''
  }
  if(!occupied())return false
  if(hf.editing||party.active)return true
  const c=nav.drive(),yaw=nav.aimYaw,f=c.forward,s=c.strafe
  const x=cos(yaw)*s-sin(yaw)*f,z=-sin(yaw)*s-cos(yaw)*f
  if(jumping())bounce.steer(player.id,x,z,c.ascend||c.jump)
  else if(hf.index>=0){
   const p=player.pos,d=dt*(c.sprint?4:2.55)/max(1,hypot(x,z))
   const [u,v]=hf.constrain(hf.index,p[0]+x*d,p[2]+z*d,.23)
   if(x||z)player.heading=Math.atan2(-x,-z)
   player.queue=x||z?[[u,0,v]]:[]
   player.pos=[u,0,v];player.phase='visit'
   if((x||z)&&(ambience-=dt)<=0){audio.play('wood',player.pos,.45,1.18);ambience=.28}
  }
  return true
 }
 function follow(dt){
  const r=bounce.get(player.id),yaw=nav.aimYaw
  if(r){player.pos=r.position.slice();player.heading=yaw;player.phase='jump'}
  const [x,y,z]=player.pos
  nav.maskSandPlayer(true);director.draw(player,dt,true)
  // Keep the deck boom outside the east glass during a westward dismount.
  const d=r?min(4.82,sin(yaw)<-.001?max(.75,(x-4.53)/-sin(yaw)):4.82):2.45
  const h=r?.height??0
  const cx=x+sin(yaw)*d,cz=z+cos(yaw)*d
  camera.position.set(r?max(4.53,cx):limit(cx,4.31),r?2.94+h*.37:limit(1.25-nav.aimPitch,2.64),r?cz:limit(cz,3.32))
  camera.lookAt(x-.51*sin(yaw),r?1.33+h*.46:.76,z-.51*cos(yaw))
 }
 function button(b,item,key){
  b.hidden=!item
  const s=(matchMedia('(pointer:coarse)').matches?'':key+'  ·  ')+(item?.label||'')
  if(b.textContent!==s)b.textContent=s
 }
 let shadowAge=0,lastPoint
 function update(dt){
  const paused=nav.isPaused
  const hour=state.weather?.snapshot().hour??12
  hf.update(paused?0:dt,state.preset==='blue-hour'?1:state.preset==='auto'?min(1,max(0,Math.abs(hour-12)-5)):0)
  const sports=director.behind()?.sports
  if(sports&&!sports.onEvent)sports.onEvent=(k,pos,msg)=>{
   if(hf.index>=0||paused)return
   audio.play(({roll:'sand',paw:'claw',score:'points',bounce:'thump',hop:'hop'})[k]||'toy',pos,.75,1.1+Math.random()*.27)
   if(msg&&dist(pos,nav.critterPosition())<3.5)say(msg)
  }
  ui.hidden=paused||!eligible()||hf.editing||party.active
  if(paused)return
  if((notice-=dt)<=0)toast.hidden=true
  const riding=jumping()
  if(player&&!riding&&hf.index<0){player.pos=nav.critterPosition();player.heading=nav.aimYaw;player.swimming=nav.waterSample().active}
  bounce.step(dt);director.tick(dt,player)
  if(player&&riding&&!jumping()){
   player.root.visible=false;player.phase='wait';nav.maskSandPlayer(false);nav.relocate(player.pos,nav.aimYaw,-.23)
  }
  if(player&&(jumping()||hf.index>=0)&&!hf.editing)follow(dt)
  if(hf.index>=0){
   const p=player?.pos
   const moved=p&&(!lastPoint||hypot(p[0]-lastPoint[0],p[2]-lastPoint[1])>.055)
   shadowAge+=dt
   if(shadowAge>=.36||(moved&&shadowAge>=.09)){
    renderer.shadowMap.needsUpdate=true;shadowAge=0;if(p)lastPoint=[p[0],p[2]]
   }
  }
  if(party.active)party.step(dt,[...director.participants(),...state.wildlife.guests()])
  host.classList.toggle('rec-busy',!!occupied())
  host.classList.toggle('rec-hint',!!(action||more))
  choose();button(prompt,action,'E');button(extra,more,'H')
  const label=nav.avatar==='bird'?'Flap':'Jump';if(hop.textContent!==label)hop.textContent=label
 }
 return {get playerId(){return player?.id},solids,hf,director,bounce,party,switchTo,fresh,before,update,go,action:()=>invoke(action),
  swimmers:()=>profiles.filter(a=>a.swimming&&!a.controlled).map(a=>({id:'recreation/'+a.id,position:a.pos,active:true})),
  snapshot:()=>({id:player?.id,action:action?.label,more:more?.label,index:hf.index,riders:bounce.snapshot(),party:party.snapshot(),sports:director.behind()?.sports?.stats(),...director.snapshot()}),
  dispose(){freeScene();hf.dispose();party.dispose();bounce.dispose();ui.remove();host.classList.remove('rec-busy','decorating')}
 }
}
