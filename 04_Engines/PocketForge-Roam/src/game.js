import * as T from 'three'
import {Activity} from '../inherited/simulation-forge.js'
import {stage,climates} from './scene.js'
import {orchestra} from './audio.js'
import {locomotion,stepUp} from './traversal.js'
import {compile} from './world.js'
import css from './ui.css'
export function moduleFor(root,world,{storage='pf:'+world.id+':1',onExit,cover}={}){
 let motor,view,sound,maps,map,s,paused=true,disposed=false,dialog=false,started=false,raf,last,dirty=0,route=[],target,keys={},stick,near,actors=[],tags=[],moveTime=0,animation=0,renderTime=0,tickCount=0,previous,goal,levelTime=0,brief=0
 const owned=new AbortController(),listen=(obj,e,f)=>obj.addEventListener(e,f,{signal:owned.signal}),find=k=>root.querySelector(k),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let dialogPitch=0,title,veil,hud,canvas,tip,prompt,pad,stats={},prefs={music:true,zoom:1,quality:true}
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const text=(tag,t,cl='',p)=>{const n=document.createElement(tag);n.className=cl;n.textContent=t;p?.append(n);return n}
 function btn(p,t,run,cl=''){let e=text('button',t,cl,p);e.onclick=run;return e}
 function Initialize(){
  if(view)return api
  maps=compile(world)
  root.id='pf';root.innerHTML='<style>'+css+'</style><canvas></canvas><div class="hud" hidden><button class="goal"><strong></strong><span></span></button><div class="tools"></div><div class="tags"></div><span class="tip"></span><button class="prompt primary" hidden></button><div class="pad" hidden><i></i></div></div><div class="title" hidden></div><div class="veil" hidden></div>'
  title=find('.title');veil=find('.veil');hud=find('.hud');canvas=find('canvas');tip=find('.tip');prompt=find('.prompt');pad=find('.pad')
  view=stage(canvas);sound=orchestra();Object.assign(prefs,get(storage+':prefs'))
  find('.goal').onclick=journal;prompt.onclick=()=>act(near)
  btn(find('.tools'),'Journal',journal);btn(find('.tools'),'Ⅱ',pause)
  const hop=btn(hud,'↑ Jump',e=>{if(!e.detail)motor.jump()},'jump')
  listen(hop,'pointerdown',e=>{e.preventDefault();motor.jump()})
  listen(window,'keydown',e=>{
   if(!started||disposed)return
   const k=e.key.toLowerCase()
   if(k==='escape'){if(!e.repeat)(paused?Resume:pause)();return}
   if(paused){if(['enter',' '].includes(k)&&!e.repeat){e.preventDefault();find('.panel .primary')?.click()}return}
   keys[k]=true
   if(k===' '){e.preventDefault();if(!e.repeat)motor.jump()}
   if(['e','enter'].includes(k)&&!e.repeat){e.preventDefault();if(near)act(near)}
   if(!e.repeat&&k==='j')journal()
   if(!e.repeat&&k==='q')emote(s.player.pose==='sit'?'react':'sit',s.player.pose==='sit'?.5:30)
  })
  listen(window,'keyup',e=>delete keys[e.key.toLowerCase()])
  listen(window,'blur',()=>{if(started&&!paused)pause()})
  listen(document,'visibilitychange',()=>{if(document.hidden&&started&&!paused)pause()})
  listen(canvas,'pointerdown',e=>{
   if(stick||paused)return
   stick={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0};canvas.setPointerCapture(e.pointerId)
  })
  listen(canvas,'pointermove',e=>{
   if(!stick||stick.id!==e.pointerId)return
   let x=e.clientX-stick.x,y=e.clientY-stick.y,r=Math.hypot(x,y)
   if(r<7&&!stick.drag)return
   stick.drag=true;stick.u=x/Math.max(32,r);stick.v=y/Math.max(32,r);pad.hidden=false
   Object.assign(pad.style,{left:stick.x+'px',top:stick.y+'px'});pad.firstElementChild.style.transform='translate('+stick.u*26+'px,'+stick.v*26+'px)'
  })
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,ev,e=>{
   if(stick?.id!==e.pointerId)return
   if(ev==='pointerup'&&!stick.drag){
    let ray=new T.Raycaster(),pt=new T.Vector3(),b=canvas.getBoundingClientRect()
    ray.setFromCamera({x:(e.clientX-b.left)/b.width*2-1,y:1-(e.clientY-b.top)/b.height*2},view.cam)
    const hit=view.land.pick(ray)
    if(hit)pt.copy(hit.point)
    else ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-map.floor(s.player.x,s.player.z)),pt)
    let o=available().find(o=>dist(pos(o),pt)<1)
    if(o&&(!hit?.objectId||hit.objectId===o.id))go(o.id)
    else{
     target=null;moveTime=0
     const item=map.byId.get(hit?.objectId)
     if(item&&['tree','blossom'].includes(item.asset)){pt.x=item.x;pt.z=item.z}
     route=motor.path(s.player.x,s.player.z,pt.x,pt.z,.25,true,s.player.y,actors)||[]
    }
   }
   stick=null;pad.hidden=true
  })
  return api
 }
 function Activate(saved){
  if(disposed)throw Error('Create a new module after disposal')
  if(!view)Initialize()
  if(started)Suspend()
  if(saved)return Restore(saved)
  if(!cover)return begin()
  started=false;paused=true;veil.hidden=hud.hidden=true;title.hidden=false;title.innerHTML='<div class="art"><img alt=""></div><div class="cover"><header><span class="over">A PocketForge adventure</span><h1>Lanternwood</h1></header><footer><nav></nav><small>BARROS SPATIAL &nbsp; ✦ &nbsp; THE SKY LETTER</small></footer></div>'
  find('.art img').src=cover
  let nav=find('nav'),save=get(storage)
  btn(nav,'New adventure',()=>save?panel('A fresh delivery','Start over','Replace your saved journey in this browser?',[['Start over',begin],['Keep save',()=>Activate()]]):begin(),save?'':'primary')
  btn(nav,'Continue',()=>Restore(save),save?'primary':'').disabled=!save
  btn(nav,'Settings',settings);btn(nav,'Credits',credits)
 }
 function begin(){
  Restore({version:1,world:world.id,map:maps.start.id,flags:{},talks:{},residents:{},time:0,bells:[],player:{id:'player',x:maps.start.spawn[0],z:maps.start.spawn[1],dir:0}})
  brief=8;save()
 }
 function Restore(data){
  if(!view)Initialize();let v=structuredClone(data)
  if(v?.world!==world.id||!maps.maps.has(v.map)||![v.player?.x,v.player?.z].every(Number.isFinite)||v.version!==1)throw Error('Checkpoint does not match world')
  s=v;started=true;title.hidden=true;hud.hidden=false;enter(v.map,[s.player.x,s.player.z],s.player.y);Resume()
 }
 function Serialize(){return s&&structuredClone(s)}
 function save(){if(s&&storage&&!write(storage,s))find('.goal span').textContent='Save unavailable · storage blocked'}
 function Suspend(){
  paused=true;cancelAnimationFrame(raf);keys={};stick=null;pad.hidden=true;save();sound.pause()
 }
 function Resume(){
  if(disposed)return
  if(!started)return Activate()
  veil.hidden=true;dialog=false;paused=false;last=performance.now();cancelAnimationFrame(raf);sound.mute(!prefs.music);sound.start();raf=requestAnimationFrame(frame)
 }
 function Dispose(){if(disposed)return;if(!view){disposed=true;return}Suspend();disposed=true;owned.abort();actors.forEach(a=>a.timer.unload());sound.dispose();view.dispose();root.replaceChildren()}
 function panel(k,h,body,items,mode=''){
  if(started)Suspend()
  veil.hidden=false;veil.className='veil '+mode;veil.replaceChildren()
  let card=text('section','','panel',veil);text('span',k,'over',card);if(h)text('h2',h,'',card);if(body)text('p',body,'',card)
  items.forEach(([name,fn],i)=>btn(card,name,fn,i?'':'primary'));return card
 }
 function pause(){panel(map.name,'A little rest','Your journey saves on this device.',[['Resume',Resume],['Settings',settings],['Journal',journal],[onExit?'Exit playtest':'Title screen',()=>{Suspend();if(onExit)onExit();else Activate()}]])}
 function settings(){
  const change=(k,v)=>{prefs[k]=v;write(storage+':prefs',prefs);sound.mute(!prefs.music);settings()}
  panel('Preferences','Settings','Move with WASD, arrows or drag. Tap a marker to walk there. Space jumps. Hold a direction into an object and jump to climb it. E interacts, Q sits and J opens the journal.',[
   ['Done',()=>{if(started){Object.assign(view.opt,{zoom:prefs.zoom,dof:prefs.quality,bloom:prefs.quality});Resume()}else Activate()}],
   ['Sound · '+(prefs.music?'on':'off'),()=>change('music',!prefs.music)],['Zoom · '+prefs.zoom,()=>change('zoom',prefs.zoom===1?1.32:prefs.zoom===1.32?.84:1)],['Lens · '+(prefs.quality?'soft':'clear'),()=>change('quality',!prefs.quality)]])
 }
 function credits(){panel('BARROS Spatial','Lanternwood','The Sky Letter • Built with PocketForge and Three.js (MIT). Original concept art made with OpenAI ImageGen. Pixel animation, diorama materials and the “Nine Sparks” score are composed in code.',[['Back',()=>Activate()]])}
 const available=()=>map.objects.filter(o=>o.label&&!(o.asset==='star'&&s.flags[o.id]))
 function objective(){
  const task=world.goals?.find(([flag])=>!s.flags[flag])
  let id=task?.slice(2).find(id=>map.byId.has(id))
  if(task?.[0]==='bloom'&&map.id==='garden')id=s.bells.length?null:'linn'
  if(task&&!id&&!(task[0]==='bloom'&&map.id==='garden'))id=available().find(o=>o.to==="village"||o.id==="down"||o.id==="out"||o.id==="arch")?.id
  goal=id;find('.goal strong').textContent=map.name;find('.goal span').textContent='✦  '+(task?.[1]||(s.flags.finished?'Letter delivered':'Explore'))
 }
 function journal(){
  const num=[1,2,3].filter(i=>s.flags['stamp'+i]).length
  panel('Postmarks  '+num+' / 3',map.name,find('.goal span').textContent,[['Back to the path',Resume],...available().sort((a,b)=>+(b.id===goal)-+(a.id===goal)).map(o=>[(o.id===goal?'✦ ':'')+o.label+(o.need&&!s.flags[o.need]?' · locked':''),()=>{Resume();go(o.id)}])],'journal')
 }
 function enter(id,arrival,lastY){
  actors.forEach(a=>a.timer.unload());actors=[];route=[];target=null;near=null;animation=0;levelTime=0;map=maps.maps.get(id);s.map=id
  let [x,z]=arrival||map.spawn
  Object.assign(s.player,{x,z,y:map.floor(x,z),pose:'idle',jump:0,clock:0})
  view.load(map,{apron:true,zoom:prefs.zoom,dof:prefs.quality,bloom:prefs.quality,light:map.id==='mill'&&s.flags.mill?'golden':map.light})
  motor=locomotion(map,view.land.banks);motor.settle(s.player,lastY)
  for(let o of map.objects.filter(o=>['tabby','hare','otter'].includes(o.asset))){
   let state=s.residents[id+'/'+o.id]??={id:o.id,x:o.x,z:o.z,dir:0,i:0,wait:2+actors.length,pose:'idle'}
   state.y=motor.surface(state.x,state.z)
   actors.push({o,state,timer:new Activity(o.id),path:[]})
  }
  find('.tags').replaceChildren();tags=available().map(o=>[o,btn(find('.tags'),o.label,()=>go(o.id),'tag')]);objective()
  view.draw(0,[s.player,...actors.map(a=>a.state)],s.flags,[x,s.player.y,z-1.8])
 }
 function pos(o){return actors.find(a=>a.o===o)?.state||o}
 function go(id){
  let o=map.byId.get(id);if(paused||!o||!available().includes(o))return false
  let dest=pos(o),p=s.player;route=motor.path(p.x,p.z,dest.x,dest.z,1.18,true,p.y,actors)
  if(!route){route=[];target=null;message('Trail','There is no clear trail from here.');return false}
  target=o;moveTime=0;animation=0;brief=0;return true
 }
 function emote(name,t){s.player.pose=name;s.player.clock=0;animation=t}
 function message(name,t,fn=Resume){dialog=true;panel(name,'',t,[['Continue',fn]],'dialog');sound.start();sound.cue(true,0,dialogPitch);dialogPitch=0}
 function act(o){
  if(!o||paused)return;route=[];target=null;brief=0
  if(o.need&&!s.flags[o.need])return message(o.label,o.lock||'This route is closed.')
  if(o.to){enter(o.to,o.arrive);sound.cue();save();return}
  let line=s.talks[map.id+o.id]&&o.again||o.text||'A quiet place to linger.'
  s.talks[map.id+o.id]=true
  if(o.grant)s.flags[o.grant]=true
  if(o.asset==='star')s.flags[o.id]=true
  if(o.action==='sit')emote('sit',8);else emote('interact',.63)
  if(o.action==='wheel'){
   if(!s.flags.turn){s.flags.turn=true;line='The key catches. Something shifts under the floorboards. One more turn.'}
   else{s.flags.mill=true;view.opt.light='golden'}
  }
  if(o.action==='bell'){
   dialogPitch=[-7,-3,0][o.note]
   if(o.note===[2,0,1][s.bells.length])s.bells.push(o.note)
   else{s.bells=[];line='A discordant splash. Try high, low, then middle.'}
   if(s.bells.length===3){s.flags.bloom=true;s.bells=[];line='A moonflower opens. Its petals turn east, toward Starfall Hill. The moths have left a path to Moonwell.';view.opt.light='dusk'}
   else if(!line)line='A clear note rings across the glass. '+s.bells.length+' of 3.'
  }
  objective();save()
  message(o.label,line,o.grant==='finished'?()=>panel('The Sky Letter','Home by starlight','Pip folds the map into a paper boat. By morning, it will reach the sea. Your letter is delivered. The woodland stays open.',[['Keep exploring',Resume],['Credits',credits]]):Resume)
 }
 function move(p,dx,dz,dt,speed){
  let len=Math.hypot(dx,dz);if(!len)return false
  const r=Math.min(len,dt*speed)/len
  let x=p.x+dx*r,z=p.z+dz*r,walk=(a,b)=>Math.abs(motor.surface(a,b)-p.y)<=stepUp
  if(walk(x,z)){p.x=x;p.z=z}else if(walk(x,p.z))p.x=x;else if(walk(p.x,z))p.z=z;else return false
  const d=Math.round(Math.atan2(dx,dz)*4/Math.PI+8)%8
  if(d!==p.dir){p.dir=d;p.turn=.07}
  p.y=motor.surface(p.x,p.z);return true
 }
 function travel(p,q,dt,speed){
  if(!q.length)return false
  let [x,z]=q[0],ok=move(p,x-p.x,z-p.z,dt,speed)
  if(Math.hypot(x-p.x,z-p.z)<.04)q.shift()
  return ok
 }
 function residents(dt){
  for(let a of actors){
   let {o,state:f}=a,d=dist(f,s.player),step=a.timer.advance(dt,d>7?2:0,d>7?.15:.04)
   if(!step||!o.schedule?.length)continue
   if(target===o||d<1.45){f.pose='react';f.dir=Math.round(Math.atan2(s.player.x-f.x,s.player.z-f.z)*4/Math.PI+8)%8;continue}
   if(a.path.length){if(!travel(f,a.path,step,o.asset==='hare'?1.34:.95))a.path=[];f.pose='walk';f.activity='travel';continue}
   f.wait-=step;f.pose=['idle','interact','sit','react'][f.i%4]
   f.activity=o.agenda?.[f.i]||'wander'
   if(f.activity==='home')f.pose='sit'
   if(f.activity==='tend'||f.activity==='sort')f.pose='interact'
   if(f.activity==='rest')f.pose='sit'
   const friend=actors.find(b=>a!==b&&dist(f,b.state)<1.7)
   if(friend){f.activity='visit';f.pose='react';f.dir=friend.state.x>f.x?2:6}
   if(f.wait<=0){f.i=(f.i+1)%o.schedule.length;f.wait=o.asset==='hare'?3.4:5.5;a.path=motor.path(f.x,f.z,...o.schedule[f.i],.46,false,f.y)||[]}
  }
 }
 function update(dt){
  let p=s.player;levelTime+=dt;s.time+=dt;brief-=dt;p.clock+=dt;animation-=dt
  let x=(+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft))+(stick?.u||0),z=(+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup))+(stick?.v||0)
  let manual=!!(x||z),running=keys.shift||route.length>2||Math.hypot(stick?.u||0,stick?.v||0)>.84,walking=false
  if(manual){route=[];target=null;brief=0}
  const next=route[0]
  if(next){x=next[0]-p.x;z=next[1]-p.z}
  walking=motor.drive(p,x,z,dt,running?4.4:2.8,!!next,actors)
  if(next&&Math.hypot(next[0]-p.x,next[1]-p.z)<.025)route.shift()
  if(!route.length&&target&&!motor.air){
   if(dist(p,pos(target))<=1.54){act(target);return}
   if(!go(target.id))return
  }
  if(target&&route.length&&actors.some(({state:f})=>Math.hypot(f.x-route[0][0],f.z-route[0][1])<.715&&Math.abs(f.y-p.y)<.77)){
   go(target.id)
  }
  if(walking||motor.air){moveTime=0}else if(route.length&&(moveTime+=dt)>.8){route=[];target=null;moveTime=0;message('Path','Step clear of the edge, then try the path again.');return}
  p.turn=(p.turn||0)-dt
  if(motor.air){p.pose='jump';animation=0}
  else if(animation<=0||walking)p.pose=walking?(p.turn>0?'turn':running?'run':'walk'):'idle'
  let t=performance.now();residents(dt);stats.npc=performance.now()-t
  t=performance.now();sound.tick(dt,map,p,view.opt.light,walking&&!motor.air);stats.audio=performance.now()-t
  if(!map.room&&levelTime>48&&levelTime%48<dt){
   let cycle=['morning','midday','golden','dusk','night'];view.opt.light=cycle[(cycle.indexOf(view.opt.light)+1)%cycle.length]
  }
  if(s.flags.bloom&&map.id==='garden'&&levelTime<48)view.opt.light='dusk'
  const wading=map.tile(p.x,p.z)?.kind==='water'&&!p.support&&!motor.air
  view.draw(dt,[{...p,y:p.y-p.jump,wading},...actors.map(a=>a.state)],s.flags)
  let best=1.55;near=null
  for(let [o,tag] of tags){
   let v=pos(o),d=dist(v,p)
   if(o.asset==='star'&&s.flags[o.id]){tag.hidden=true;continue}
   if(!motor.air&&d<best&&Math.abs(p.y-map.floor(v.x,v.z))<1.6){near=o;best=d}
   const a=new T.Vector3(v.x,map.floor(v.x,v.z)+(o.schedule?1.61:o.asset==='gate'?.62:1.32),v.z).project(view.cam)
   tag.hidden=Math.abs(a.x)>.89||Math.abs(a.y)>.81||d>7.3&&goal!==o.id||d<1.46&&d===best||!!target
   if(!tag.hidden){tag.style.left=(a.x+1)*50+'%';tag.style.top=(1-a.y)*50+'%';tag.classList.toggle('primary',o.id===goal)}
  }
  prompt.hidden=!near||!!target
  if(near&&previous!==near)prompt.textContent=(near.id===goal?'✦  ':'›  ')+near.label
  prompt.classList.toggle('primary',near?.id===goal)
  if(near)for(const [o,tag] of tags)if(o!==near&&dist(pos(o),p)<1.46&&!target)tag.hidden=false
  previous=near;tip.hidden=brief<=0||!!near;tip.textContent=matchMedia('(pointer:coarse)').matches?'Drag to walk · Tap Jump to climb':'WASD to walk · Space to jump or climb · E to interact'
  if((dirty+=dt)>5){save();dirty=0}
 }
 function frame(t){
  if(paused||disposed)return
  let dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;let n=performance.now()
  update(dt);Object.assign(stats,view.stats,{total:performance.now()-n,t,frame:++tickCount})
  if(!paused)raf=requestAnimationFrame(frame)
 }
 const api={Initialize,Activate,Suspend,Resume,Serialize,Restore,Dispose,go,get state(){return s},get paused(){return paused},get view(){return view},get stats(){return stats},get current(){return map},get motor(){return motor}}
 return api
}
