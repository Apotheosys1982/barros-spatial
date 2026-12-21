import {install,icon,names,verbs,book,freshKit} from './kit.js'
import {props} from './gear.js'
import trailCSS from './trail.css'
import {villageTraffic} from './residents.js'
import * as T from 'three'
import {Activity} from '../inherited/simulation-forge.js'
import {stage,climates} from './scene.js'
import {orchestra} from './audio.js'
import {locomotion,stepUp} from './traversal.js'
import {compile} from './world.js'
import css from './ui.css'
export function moduleFor(root,world,{storage='pf:'+world.id+':1',onExit,cover}={}){
 let traffic,motor,view,sound,maps,map,s,paused=true,disposed=false,dialog=false,started=false,raf,last,dirty=0,route=[],target,keys={},stick,near,actors=[],tags=[],moveTime=0,animation=0,renderTime=0,tickCount=0,previous,goal,levelTime=0,brief=0
 const owned=new AbortController(),listen=(obj,e,f)=>obj.addEventListener(e,f,{signal:owned.signal}),find=k=>root.querySelector(k),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 let dialogPitch=0,title,veil,hud,canvas,tip,prompt,pad,stats={},prefs={music:true,zoom:1,quality:true}
 const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
 const text=(tag,t,cl='',p)=>{const n=document.createElement(tag);n.className=cl;n.textContent=t;p?.append(n);return n}
 function btn(p,t,run,cl=''){let e=text('button',t,cl,p);e.onclick=run;return e}
 let round,hand,action,beat=0,noticeTime=0,notice,belt,use,chopButton
 function flash(t,seconds=2.25){
  noticeTime=seconds;notice.textContent=t;notice.hidden=false
 }
 function openBag(shop){
  Suspend();book(root,s.kit,()=>{refresh();Resume()},save,shop)
 }
 function refresh(){
  const i=s.kit.slot
  Array.from(belt.children).forEach((b,n)=>{b.classList.toggle('chosen',n===i);b.setAttribute('aria-pressed',n===i)})
  use.innerHTML=verbs[i]+' <kbd>X</kbd>';chopButton.hidden=i!==0
 }
 function equip(i){
  if(paused||!s)return
  s.kit.slot=i;refresh();save();flash(names[i],.8)
 }
 function buildKit(){
  install(root)
  text('style',trailCSS,'',root)
  find('.goal').insertAdjacentHTML('afterbegin',icon(7))
  for(let [label,index,click] of [['Journal',5,journal],['Satchel',4,()=>openBag()],['Pause',12,pause]]){
   let b=btn(find('.tools'),'',click);b.innerHTML=icon(index)+'<span>'+label+'</span>';b.setAttribute('aria-label',label)
  }
  notice=text('div','','notice',hud);notice.hidden=true;notice.setAttribute('aria-live','polite')
  belt=text('div','','belt',hud)
  for(let i=0;i<4;i++){
   const b=btn(belt,'',()=>equip(i));b.innerHTML=icon(i)+'<kbd>'+(i+1)+'</kbd>';b.title=names[i];b.setAttribute('aria-label',names[i])
  }
  const actions=text('div','','actions',hud)
  chopButton=btn(actions,'',()=>perform(true));chopButton.innerHTML='Chop <kbd>C</kbd>'
  use=btn(actions,'',()=>perform(false),'primary')
 }
 function score(){
  const k=s.kit,hedges=['L','C','R'].filter(v=>k.cut['yard/bush'+v]).length,stars=Object.keys(k.marks).length
  const yard=hedges<3?'Trim the hedges  '+hedges+'/3':!k.tasks.guard?'Guard the bell pulse':'Yard complete'
  const range=stars<4?'Light fireflies  '+stars+'/4':'Range complete'
  return {yard,range,complete:stars===4&&hedges===3&&k.tasks.guard}
 }
 function trials(){
  const k=s.kit,st=score()
  const items=[['Return to journal',journal]]
  if(map.id==='village')for(const id of ['yard','range'])items.push([map.byId.get(id).label,()=>{Resume();go(id)}])
  if(st.complete&&!k.tasks.paid)items.unshift(['Collect 20 acorns',()=>{k.coins+=20;k.tasks.paid=true;save();trials()}])
  panel('Side quest • '+(k.tasks.paid?'Delivered':st.complete?'Reward ready':'20 acorns'),'The courier trials',
    'Clover Yard • '+st.yard+'. Walk up to the low hedges and swipe or chop. Start the bell, then guard as its ring turns blue.\n\nFirefly Range • '+st.range+'. Use the Dawn bow or Berry sling near the four lights. Both trails start south of Starling Square.',items,'quests')
 }
 function award(){
  objective();save();sound.cue(true,0,3)
  if(score().complete&&!s.kit.tasks.paid)flash('Trials complete! Collect 20 acorns in Journal → Quests.',4)
 }
 function trim(o){
  const k=s.kit,p=s.player,key=map.id+'/'+o.id
  if(dist(o,p)>2.14)return
  const repeat=k.cut[key]
  const id=8+[...key].reduce((n,c)=>n+c.charCodeAt(0),0)%4
  k.cut[key]=true;if(!repeat)k.bag[id]=(k.bag[id]||0)+1
  let coins=k.bag[15]?4:2;if(!repeat)k.coins+=coins
  view.land.cover.remove(o.id);map.objects.splice(map.objects.indexOf(o),1);map.byId.delete(o.id)
  motor=locomotion(map,view.land.banks);motor.settle(p,p.y)
  traffic=villageTraffic(actors,p,motor,map)
  if(repeat)return flash('Practice hedge trimmed!')
  flash('Found '+names[id]+'  •  +'+coins+' acorns');award()
 }
 function perform(chop){
  if(paused||action||motor.air)return
  const p=s.player,k=s.kit,i=k.slot
  if(chop&&i!==0)return
  route=[];target=null;brief=0
  const aim=map.objects.filter(o=>(i===0?o.loot:i>=2&&o.practice&&!round[o.id])&&dist(o,p)<(i===0?1.84:9.6)&&Math.abs(p.y-map.floor(o.x,o.z))<1.45).sort((a,b)=>Number(b.asset==='hedge')-Number(a.asset==='hedge')||dist(p,a)-dist(p,b))[0]
  if(aim)p.dir=Math.round(Math.atan2(aim.x-p.x,aim.z-p.z)*4/Math.PI+8)%8
  const theta=p.dir*Math.PI/4,to=aim?{x:aim.x,z:aim.z,y:map.floor(aim.x,aim.z)}:{x:p.x+Math.sin(theta)*5,z:p.z+Math.cos(theta)*5,y:p.y}
  action={slot:i,elapsed:0,duration:[chop?.56:.41,.64,.59,.66][i],from:{x:p.x,y:p.y,z:p.z},to,aim,chop}
  emote('interact',action.duration);sound.cue(true,0,[-12,-7,0,-4][i])
  if(i===1&&beat>0&&beat<=.58){
   k.tasks.guard=true;beat=0;flash('Perfect guard!');award()
  }else if(i===1&&beat>.58)flash('Wait for the blue ring…',.65)
  if(i>=2&&!aim&&map.id==='range')flash(Object.keys(round).length===4?'Every firefly is lit.':'Move closer to a light.')
 }
 function stepKit(dt){
  const k=s.kit
  if(k.haste>0)k.haste=Math.max(0,k.haste-dt)
  if(beat>0){
   let last=beat;beat=Math.max(0,beat-dt)
   if(last>.48&&beat<=.48){flash('Guard now!',.52);sound.cue()}
   if(!beat)flash('Try again at the bell.')
  }
  if(action){
   const a=action;a.elapsed+=dt
   if(a.slot===0&&a.aim&&!a.done&&a.elapsed>a.duration*.48&&!motor.air){trim(a.aim);a.done=true}
   if(a.elapsed>=a.duration){
    if(a.slot>=2&&a.aim){
     round[a.aim.id]=k.marks[a.aim.id]=true;flash('Firefly lit  •  '+Object.keys(round).length+' / 4');award()
    }
    action=null
   }
  }
  if((noticeTime-=dt)<=0)notice.hidden=true
  hand(view.cam,s.player,k,action,beat)
 }
 function Initialize(){
  if(view)return api
  maps=compile(world)
  root.id='pf';root.innerHTML='<style>'+css+'</style><canvas></canvas><div class="hud" hidden><button class="goal"><strong></strong><span></span></button><div class="tools"></div><div class="tags"></div><span class="tip"></span><button class="prompt primary" hidden></button><div class="pad" hidden><i></i></div></div><div class="title" hidden></div><div class="veil" hidden></div>'
  title=find('.title');veil=find('.veil');hud=find('.hud');canvas=find('canvas');tip=find('.tip');prompt=find('.prompt');pad=find('.pad')
  view=stage(canvas);sound=orchestra();Object.assign(prefs,get(storage+':prefs'))
  find('.goal').onclick=journal;prompt.onclick=()=>act(near)
  buildKit()
  const hop=btn(hud,'↑ Jump',e=>{if(!e.detail)motor.jump()},'jump')
  listen(hop,'pointerdown',e=>{e.preventDefault();motor.jump()})
  listen(window,'keydown',e=>{
   if(!started||disposed)return
   const k=e.key.toLowerCase()
   if(k==='escape'){if(!e.repeat)(paused?Resume:pause)();return}
   if(paused){if(k==='i'&&find('.folio')){refresh();Resume();return}if(['enter',' '].includes(k)&&!e.repeat){e.preventDefault();find('.panel .primary')?.click()}return}
   if(!e.repeat){
    if(k==='i')return openBag()
    if(/^[1-4]$/.test(k))return equip(+k-1)
    if(k==='x'||k==='c'||k==='f')return perform(k==='c')
   }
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
  s=v;s.kit??=freshKit();refresh();started=true;title.hidden=true;hud.hidden=false;enter(v.map,[s.player.x,s.player.z],s.player.y);Resume()
 }
 function Serialize(){return s&&structuredClone(s)}
 function save(){if(s&&storage&&!write(storage,s))find('.goal span').textContent='Save unavailable · storage blocked'}
 function Suspend(){
  paused=true;cancelAnimationFrame(raf);keys={};stick=null;pad.hidden=true;save();sound.pause()
 }
 function Resume(){
  if(disposed)return
  if(!started)return Activate()
  refresh()
  veil.hidden=true;dialog=false;paused=false;last=performance.now();cancelAnimationFrame(raf);sound.mute(!prefs.music);sound.start();raf=requestAnimationFrame(frame)
 }
 function Dispose(){if(disposed)return;if(!view){disposed=true;return}Suspend();disposed=true;owned.abort();actors.forEach(a=>a.timer.unload());sound.dispose();view.dispose();root.replaceChildren()}
 function panel(k,h,body,items,mode=''){
  if(started)Suspend()
  veil.hidden=false;veil.className='veil '+mode;veil.replaceChildren()
  let card=text('section','','panel',veil);text('span',k,'over',card);if(h)text('h2',h,'',card);if(body)text('p',body,'',card)
  items.forEach(([name,fn],i)=>btn(card,name,fn,i?'':'primary'));return card
 }
 function pause(){panel(map.name,'A little rest','Your journey saves on this device.',[['Resume',Resume],['Settings',settings],['Journal',journal],['Satchel',()=>openBag()],[onExit?'Exit playtest':'Title screen',()=>{Suspend();if(onExit)onExit();else Activate()}]])}
 function settings(){
  const change=(k,v)=>{prefs[k]=v;write(storage+':prefs',prefs);sound.mute(!prefs.music);settings()}
  panel('Preferences','Settings','Move with WASD, arrows or drag. Tap a marker to walk there. Space jumps. Hold a direction into an object and jump to climb it. E interacts, Q sits, J opens the journal and I opens your satchel. Equip with 1–4. X uses the tool, C chops. Find both training trails and shops in Starling Square.',[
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
  if(['yard','range','berry','quill'].includes(map.id)){
   const field=map.id==='yard'||map.id==='range'
   goal=field?(map.id==='yard'&&!s.kit.tasks.guard?'drum':null):'trade'
   find('.goal strong').textContent=map.name
   find('.goal span').textContent=field?score()[map.id]:'Buy, sell & trade'
   return
  }
  goal=id;find('.goal strong').textContent=map.name;find('.goal span').textContent='✦  '+(task?.[1]||(s.flags.finished?'Letter delivered':'Explore'))
 }
 function journal(){
  const num=[1,2,3].filter(i=>s.flags['stamp'+i]).length
  panel('Postmarks  '+num+' / 3',map.name,find('.goal span').textContent+'\n'+(s.kit.tasks.paid?'Courier trials complete':score().complete?'Collect your reward in Quests':'Courier trials  ·  '+score().yard+'  ·  '+score().range),[['Back to the path',Resume],['Quests',trials],['Satchel',()=>openBag()],...available().sort((a,b)=>+(b.id===goal)-+(a.id===goal)).map(o=>[(o.id===goal?'✦ ':'')+o.label+(o.need&&!s.flags[o.need]?' · locked':''),()=>{Resume();go(o.id)}])],'journal')
 }
 function enter(id,arrival,lastY){
  actors.forEach(a=>a.timer.unload());actors=[];route=[];target=null;near=null;animation=0;levelTime=0;action=null;beat=0;notice.hidden=true
  const base=maps.maps.get(id),objects=[...base.objects]
  const practice=id==='yard'&&['L','C','R'].every(v=>s.kit.cut['yard/bush'+v])
  round=Object.keys(s.kit.marks).length===4?{}:{...s.kit.marks}
  map={...base,objects,byId:new Map(objects.map(o=>[o.id,o]))};s.map=id
  let [x,z]=arrival||map.spawn
  Object.assign(s.player,{x,z,y:map.floor(x,z),pose:'idle',jump:0,clock:0})
  view.load(map,{apron:true,zoom:prefs.zoom,dof:prefs.quality,bloom:prefs.quality,light:map.id==='mill'&&s.flags.mill?'golden':map.light})
  const shrubs=view.land.shrubs
  map.objects=objects.concat(shrubs).filter(o=>{
   if(!s.kit.cut[id+'/'+o.id]||practice&&o.asset==='hedge')return true
   view.land.cover.remove(o.id);map.byId.delete(o.id);return false
  })
  motor=locomotion(map,view.land.banks);motor.settle(s.player,lastY)
  if(id==='yard')flash(practice?'Practice round • Try the shield bell.':'Trim three hedges, then try the shield bell.',3.5)
  if(id==='range')flash(Object.keys(s.kit.marks).length===4?'Practice round • Light the four fireflies.':'Equip the bow or sling and light four fireflies.',3.5)
  traffic=villageTraffic(actors,s.player,motor,map)
  for(let o of map.objects.filter(o=>['tabby','hare','otter'].includes(o.asset))){
   let state=s.residents[id+'/'+o.id]??={id:o.id,x:o.x,z:o.z,dir:0,i:0,wait:2+actors.length,pose:'idle'}
   traffic.place(state,o)
   actors.push({o,state,timer:new Activity(o.id),path:[]})
  }
  hand=props(view.scene,actors,id)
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
  if(o.shop)return openBag(o.shop)
  if(o.trial){equip(1);beat=2.25;flash('Guard when the ring turns blue.',1.77);sound.cue();return}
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
 function residents(dt){
  for(let a of actors){
   let {o,state:f}=a,d=dist(f,s.player),step=a.timer.advance(dt,d>7?2:0,d>7?.15:.04)
   if(!step||!o.schedule?.length)continue
   if(target===o||d<1.45){f.pose='react';f.dir=Math.round(Math.atan2(s.player.x-f.x,s.player.z-f.z)*4/Math.PI+8)%8;continue}
   if(a.retry>0){
    a.retry-=step
    if(a.retry<=0)a.path=traffic.route(a)
    continue
   }
   if(a.path.length){traffic.travel(a,step);continue}
   f.wait-=step;f.pose=['idle','interact','sit','react'][f.i%4]
   f.activity=o.agenda?.[f.i]||'wander'
   if(f.activity==='home')f.pose='sit'
   if(f.activity==='tend'||f.activity==='sort')f.pose='interact'
   if(f.activity==='rest')f.pose='sit'
   const friend=actors.find(b=>a!==b&&dist(f,b.state)<1.7)
   if(friend){f.activity='visit';f.pose='react';f.dir=friend.state.x>f.x?2:6}
   if(f.wait<=0){f.i=(f.i+1)%o.schedule.length;f.wait=o.asset==='hare'?3.4:5.5;a.path=traffic.route(a)}
  }
 }
 function update(dt){
  let p=s.player;levelTime+=dt;s.time+=dt;brief-=dt;p.clock+=dt;animation-=dt
  let x=(+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft))+(stick?.u||0),z=(+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup))+(stick?.v||0)
  let manual=!!(x||z),running=keys.shift||route.length>2||Math.hypot(stick?.u||0,stick?.v||0)>.84,walking=false
  if(manual){route=[];target=null;brief=0}
  const next=route[0]
  if(next){x=next[0]-p.x;z=next[1]-p.z}
  walking=motor.drive(p,x,z,dt,(running?4.4:2.8)*(s.kit.haste>0?1.3:1),!!next,actors)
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
  stepKit(dt)
  view.draw(dt,[{...p,y:p.y-p.jump,wading},...actors.map(a=>a.state)],map.id==='range'?round:s.flags)
  let best=1.55;near=null
  for(let [o,tag] of tags){
   let v=pos(o),d=dist(v,p)
   if(o.asset==='star'&&s.flags[o.id]){tag.hidden=true;continue}
   if(!motor.air&&d<best&&Math.abs(p.y-map.floor(v.x,v.z))<1.6){near=o;best=d}
   const a=new T.Vector3(v.x,map.floor(v.x,v.z)+(o.schedule?1.61:o.asset==='gate'?.62:1.32),v.z).project(view.cam)
   tag.hidden=Math.abs(a.x)>.89||Math.abs(a.y)>.81||d>4.25&&goal!==o.id||d<1.46&&d===best||!!target
   if(!tag.hidden){tag.style.left=(a.x+1)*50+'%';tag.style.top=(1-a.y)*50+'%';tag.classList.toggle('primary',o.id===goal)}
  }
  prompt.hidden=!near||!!target
  if(near&&previous!==near)prompt.textContent=(near.id===goal?'✦  ':'›  ')+near.label
  prompt.classList.toggle('primary',near?.id===goal)
  if(near)for(const [o,tag] of tags)if(o!==near&&dist(pos(o),p)<1.46&&!target)tag.hidden=false
  previous=near;tip.hidden=brief<=0||!!near;tip.textContent=matchMedia('(pointer:coarse)').matches?'Drag to walk · Tap Jump to climb':'WASD to walk · Space to jump or climb · E to interact'
  if(!notice.hidden)tip.hidden=true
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
