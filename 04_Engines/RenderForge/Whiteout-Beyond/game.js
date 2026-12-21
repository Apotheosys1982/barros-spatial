import {campaign} from './campaign.js'
import {landscape,ridgeHeight} from './land.js'
import {nearest,swipeUp,journal} from './interaction.js'
import {wreckage} from './wreck.js'
import {encounter} from './encounter.js'
import {rounds,flame} from './rounds.js'
import {phoneSurface,mobile,configurePhone,enterPhone,thumbs} from './mobile.js'
import {nova} from './nova.js'

import * as T from 'three'
import {station,shell} from './station.js'
import {detail} from './weather.js'
import {makeView,handoff,depart,duration as pulseDuration} from './flow.js'
import {sentry,panels} from './instruments.js'
import {setup,reflect} from './render.js'
import {valley} from './valley.js'
import {V,pi,tau,arc,mesh,group} from './kit.js'
import {createCollisionWorld} from './lib/collision.js'
import {createPlayer} from './lib/player.js'
import cfg from './lib/controller.json'
import {audio} from './sound.js'
import P from './plan.json'
const $=id=>document.getElementById(id),clamp=T.MathUtils.clamp,clock=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>('0'+n).slice(-2)).join(':')
async function main(){
 const {scene,m,cam,gl,view}=await setup(),canvas=gl.domElement,sound=audio(),coarse=mobile
 let land
 const world=createCollisionWorld({heightAt:(x,z)=>ridgeHeight(x,z,land?.lift.position.y||0),size:[60,390]})
 const shapes=[]
 function solid(id,[x,y,z,w,h,d]){
 if(id!=='hatch'&&!id.startsWith('lock'))shapes.push([x,y,z,w,h,d])
 world.register({id,type:'box',min:[x-w/2,y-h/2,z-d/2],max:[x+w/2,y+h/2,z+d/2]})}
 for(const {id,args} of shell())solid(id,args)
 for(const s of [-1,1]){
 for(let i=0;i<7;i++)solid('post'+s+i,[s*(3.51+i*.27),.56,5.6+i*2.8,.2,1.13,.2])
 for(let i=0;i<5;i++)solid('strut'+s+i,[s*(3.4+i*2.29),2,2,.62,4,1.64])
 }
 for(const s of [-1,1])solid('flank'+s,[s*22,3,-15.9,18,7,.3])
 solid('westRim',[-13.6,3,-35,33,8,.6]);solid('eastRim',[19.6,3,-35,21,8,.6])
 const build=station(scene,m),units=panels(scene,m),snow=await valley(scene,m,solid)
 const env=reflect(scene,gl,m)
 land=await landscape(scene,m,solid,world,gl,snow)
 const journalKey=journal('whiteout-beyond-v1',19)
 let remembered=journalKey.read(),logs=0
 const player=createPlayer({...cfg,effects:{...cfg.effects,walkStride:3.28,sprintStride:3.86},spawn:{position:P.spawn,yawDegrees:0}},world),body=player.state
 const hand=await makeView()
 // A separate foreground layer prevents the instrument crossing a wall on approach.
 const fg=new T.Scene(),optic=new T.PerspectiveCamera(64,cam.aspect,.01,3)
 fg.environment=scene.environment;fg.environmentIntensity=.48;fg.add(hand,new T.HemisphereLight(0xe4f8ff,0x699beb,2.1))
 const fill=new T.DirectionalLight(0xffdfba,1.7);fill.position.set(-2,3,1);fg.add(fill)
 let ads=0,focusing=false,queued=false,shots=0,flashed=0,impact=0
 const keys=new Set(),pad={x:0,y:0},bots=[]
 let stage=0,seq=0,elapsed=0,hp=100,charge=100,mode='home',yaw=0,pitch=0,gun=false,jump=false,hit=0,cool=0,door=0,steps=0,notice=0,shock=0,simT=0,cp=0,lock=false,manual=false,drag,shake=0,repairs=0,freeze=false
 let zone='yard',ready=false,lost=0
 canvas.addEventListener('webglcontextlost',()=>lost++)
 const vec=()=>V(...body.position),near=i=>Math.hypot(body.position[0]-P.stations[i][0],body.position[2]-P.stations[i][1])
 let releaseTouches,nearby=-1,armTime=0,triggered=-1
 const resetKeys=()=>{keys.clear();gun=jump=focusing=queued=pending=false;remaining=0;drag=null;pad.x=pad.y=0;releaseTouches?.()}
 const tell=(t,d=2.2)=>{notice=d;$('notice').textContent=t}
 const cue=(k,pos)=>{
 const local=pos?V(pos.x,pos.y,pos.z).sub(cam.position).applyQuaternion(cam.quaternion.clone().invert()):null
 const d=local?Math.max(1,local.length()):1,pan=local?local.x/d:0,volume=Math.min(1,5/d)
 sound.cue(k,pan,volume);window.audioStamp?.(k,simT,pan,volume)
 }
 const displayFire=await flame(hand)
 const targets=[];const projectiles=rounds(scene,world,targets,cue,reboot,[build.out,build.hall,...build.doors,...units.map(u=>u.a)])
 let remaining=0,repeat=0,ammo=36,reload=0,wantReload=false
 let secondary=0,pending=false
 const duration=1.72
 function requestReload(){if(ammo<36&&reload===0)wantReload=true}
 function requestPulse(){
 if(!reload&&!secondary&&!wantReload&&grenade.stats().grenadeReady)pending=true
 }
 function cycle(dt){
 if(pending&&!remaining&&!reload){pending=false;secondary=.001;cue('deploy')}
 if(secondary){
 const prev=secondary
 secondary+=dt/pulseDuration
 if(prev<handoff&&secondary>=handoff)grenade.launch(cam,target(),depart,(secondary-handoff)*pulseDuration)
 if(secondary>=1)secondary=0
 return
 }
 if(reload>0){
 const prev=reload
 reload+=dt/duration
 if(prev<.46&&reload>=.46)cue('scan')
 if(prev<.78&&reload>=.78){ammo=36;cue('transfer')}
 if(prev<.701&&reload>=.701)cue('reset')
 if(prev<.91&&reload>=.91)cue('catch')
 if(reload>=1)reload=0
 }else if((wantReload||ammo===0)&&!remaining&&cool<=0){
 wantReload=false;reload=.001;cue('lift')
 }
 }
 const grenade=nova(scene,m,world,cue,b=>reboot(b,null,true),hand.pulseSkin)
 const ctrl=coarse?'↑':'E'
 const missions=[
 ['Power the gate','Connect the field battery',0],
 ['Enter Kestrel','Jump over the orange sill',-1],
 ['Synchronize the core','Decode the relay sequence',-1],
 ['Contain the surge','Isolate every active drone',-1],
 ['Transmit the all-clear','Return to the uplink',4],['Beyond the Ridge','Follow the signal',-1]]
 const stationName=i=>P.stations[i][2]
 function aim(){return cam.getWorldDirection(V())}
 function overlay(state){
 mode=state;$('scope').hidden=true;resetKeys();phoneSurface(state==='play')
 $('menu').hidden=state==='play';$('game').hidden=state!=='play'
 if(state==='play')return
 document.exitPointerLock?.();sound.pause()
 if(coarse)$('instructions').textContent=state==='win'?'Valley online   /   '+clock(elapsed)+'   /   '+logs+' of 3 logs':state==='pause'?missions[stage][0]+'   /   '+(stage===2?'East → North → West':missions[stage][1]):'Suit offline   /   Retry your checkpoint'
 $('title').textContent=({pause:'PAUSED',down:'OFFLINE',win:'ONLINE'})[state]
 $('tag').textContent='KESTREL 07   /   '+({pause:'Signal held',down:'Suit power depleted',win:'Network restored'})[state]
 $('story').textContent=state==='win'?'Transmission received. Kestrel and the glacier grid are back online. '+logs+' of 3 field logs recovered in '+clock(elapsed)+'.':state==='pause'?missions[stage][0]+'. Your checkpoint is held for this run.':'The station lost contact with your suit. Resume at the last powered system or start over.'
 $('play').textContent=state==='win'?'Play again ↗':state==='down'?'Retry checkpoint ↗':'Resume ↗'
 $('reset').hidden=state==='win';$('level').disabled=state==='pause'
 }
 function spawnBots(){
 for(let [i,[x,z]] of P.enemies.entries()){
 const model=sentry(m)
 model.visible=false;scene.add(model)
 bots.push({model,x,z,i})
 }
 }
 spawnBots()
 const wrecks=await wreckage(shapes,cue)
 const director=await encounter(scene,bots,world,cam,projectiles,cue,amount=>{
 if(mode!=='play')return
 hit=1;shake=.12;hp=Math.max(0,hp-amount);cue('hurt');if(!hp)overlay('down')
 })
 const footprints=detail(scene,m,bots)
 function configure(i){
 const b=bots[i];b.model.position.set(b.x,1.6,b.z);b.active=true;b.health=[2,3,4][+$('level').value];b.wait=1+(i%3)*.63;b.recent=0
 }
 let restored=[],savedWrecks=[],snapshot=null
 function resetPool(){
  director.reset();wrecks.clear();projectiles.clear()
  for(const b of bots){b.active=b.model.visible=false;director.configure(b,false)}
 }
 const story=campaign({land,m,scene,cam,gl,body,world,solid,sky:snow,bots,resetPool,
 spawn(i,x,z,n){
  const b=bots[i];b.x=x;b.z=z;configure(i)
  b.active=b.model.visible=true;b.kind=1+(i+n)%2;b.model.scale.setScalar(b.kind===1?.86:1.25)
  b.health+=Number(b.kind===2)+Number(n>8);b.wait=1.6+i*.72
  director.configure(b,true)
 },
 signal:p=>projectiles.sparks(p,null,true),damage:n=>{if(mode==='play'){hit=1;hp=Math.max(0,hp-n);cue('hurt');if(!hp)overlay('down')}},
 heal:n=>hp=Math.min(100,hp+n),cue,tell,level:()=>+$('level').value,
 checkpoint(){
  cp=5;snapshot={...story.snapshot(),elapsed,repairs,level:+$('level').value}
  journalKey.write(snapshot)
 },
 win:n=>{logs=n;journalKey.clear();mode='finishing';overlay('win')}
 })
 targets.push(...bots,story.eye);story.reset(null)
 const legacy=P.stations.map(([x,z,label],id)=>({x,z,id,label}))
 function selected(){
  if(stage===5)return story.selection()
  return nearest(legacy.filter(({id:i})=>stage===0&&i===0||stage===2&&i>0&&i<4&&!P.sequence.slice(0,seq).includes(i)||stage===4&&i===4&&!bots.some(b=>b.active)),body.position)
 }
 function save(stageId){
 cp=stageId;savedWrecks=wrecks.dump();restored=bots.filter(b=>b.model.visible&&!b.active).map(b=>b.i)
 journalKey.write({stageId,restored,step:-1,found:[],elapsed,repairs,level:+$('level').value})
 }
 function begin(check=false){
 const resume=check?cp:0
 if(check)repairs=resume===5?snapshot.repairs:restored.length
 if(!check){journalKey.clear();snapshot=null}
 const start=story.reset(resume===5?snapshot:null)
 $('level').disabled=false
 if(!check){elapsed=0;repairs=0;cp=0;restored=[];savedWrecks=[];shots=0}
 hand.brass.clear();ammo=36;reload=0;wantReload=false;projectiles.clear();remaining=repeat=0;grenade.reset();nearby=triggered=-1;armTime=0;ads=impact=flashed=0;director.reset();wrecks.clear();secondary=0;pending=false;hp=charge=100;stage=resume;seq=hit=shock=shake=cool=0;door=stage?1:0
 yaw=resume===4?pi:0;pitch=0
 player.recover(start|| (resume===4?[0,0,-2]:resume===2?[0,0,-.45]:resume===1?[0,0,7.7]:P.spawn))
 for(let i=0;i<bots.length;i++){
 bots[i].kind=0;bots[i].model.scale.setScalar(1)
 ;[bots[i].x,bots[i].z]=P.enemies[i]
 configure(i)
 const b=bots[i];b.active=resume<4&&i<5&&!restored.includes(i)
 b.model.visible=resume<4?i<5:resume===4
 director.configure(b,b.active)
 if(!b.active&&b.model.visible)wrecks.spawn(b,savedWrecks.find(a=>a.i===i))
 }
 for(let i=0;i<2;i++)build.doors[i].position.x=(i?1:-1)*door*2.43
 wrecks.door(stage?null:P.gate)
 if(stage)world.remove('hatch');else solid('hatch',P.gate)
 gl.shadowMap.needsUpdate=true
 tell(stage?'Checkpoint restored':coarse?'Double-tap right to fire':'WASD to move   •   Click to fire   •   Right-click to aim',3.2)
 }
 async function play(fresh=false){
 if(coarse){const entered=enterPhone();sound.start();if(!(await entered)){sound.pause();return}}
 if(!coarse)sound.start()
 $('help').hidden=true
 if(!fresh&&mode==='home'&&remembered){
  snapshot=remembered;elapsed=snapshot.elapsed;cp=snapshot.stageId??5;restored=snapshot.restored||[];begin(true)
 }else if(fresh||mode==='home'||mode==='win')begin()
 else if(mode==='down')begin(true)
 overlay('play')
 if(!coarse){
 try{canvas.requestPointerLock()?.catch(()=>tell('Drag to look   •   F to fire'))}catch{}
 }
 }
 function interact(){
 if(mode!=='play')return
 if(stage===5){story.interact(selected());return}
 let i=P.stations.findIndex((_,i)=>near(i)<2.65)
 if(i<0){tell('Move closer to a terminal',1.2);return}
 if(stage===0&&i===0){
 stage=1;save(stage);cue('gate');tell('Gate powered   /   Jump the orange sill')
 }else if(stage===2&&i>0&&i<4){
 if(P.sequence.slice(0,seq).includes(i))return
 if(i===P.sequence[seq]){
 seq++;cue('fix');tell(stationName(i)+'  /  synchronized',1.15)
 if(seq===3){stage=3;tell('Surge detected   /   Isolate remaining drones')}
 }else{seq=0;cue('alert');tell('Reset   /   Sun rises east, Polaris marks north',3)}
 }else if(stage===4&&i===4&&!bots.some(b=>b.active)){
 stage=5;story.start()
 }else tell('Terminal locked   /   '+missions[stage][0],1.35)
 }
 function advanceStage(){
 if(stage===1&&body.position[2]<.45&&Math.abs(body.position[0])<2.5){
 stage=2;save(stage);tell('Decode the sequence   /   Match the compass terminals',3)
 }
 if(stage===3&&!bots.slice(0,5).some(b=>b.active)){
 stage=4
 for(let i of [5,6]){configure(i);bots[i].model.visible=true;director.configure(bots[i],true)}
 tell('Uplink online   /   Return through the orange sill',3)
 }
 if(stage===4&&!bots.some(b=>b.active)&&cp!==4){save(4);tell('All drones isolated   /   Link to transmit');cue('fix')}
 }
 function target(){
 let closest=null,score=-1
 const forward=aim()
 for(let b of targets)if(b.active&&b.model.visible){
 const v=b.model.position.clone().sub(cam.position),l=v.length(),d=v.normalize().dot(forward)
 if(l<23&&d>Math.cos(Math.atan(.65/l)+(coarse?.153:.082))&&d>score&&world.obstruct(cam.position.toArray(),b.model.position.toArray(),.035)>.99){closest=b;score=d}
 }
 return closest
 }
 function shoot(dt){
 repeat=Math.max(0,repeat-dt)
 if(reload||secondary||!ammo||wantReload&&!remaining)return
 if(!remaining&&!repeat&&(gun||queued||keys.has('KeyF'))&&charge>=18){
 remaining=Math.min(3,ammo);cool=0;repeat=.405;queued=false
 }
 if(!remaining||cool>0)return
 remaining--;cool+=.09;charge=Math.max(0,charge-6)
 shock=1;flashed=.064;shots++;ammo--;hand.brass.spawn(simT,ads);cue('shot')
 projectiles.launch(cam,hand,shots-1)
 }
 function reboot(b,dir,instant=false){
 if(b.boss){story.strike(instant);return}
 if(!b.active||!director.hit(b,dir,instant))return
 b.active=false;wrecks.spawn(b);repairs++;hp=Math.min(100,hp+12);charge=Math.min(100,charge+20);cue('fix')
 tell('Drone isolated   +12 suit',.82)
 }
 function showTask(tgt){
 let [label,hint,unit]=missions[stage],left=bots.filter(b=>b.active)
 if(stage===2)hint=['First light → Polaris → Dusk','✓ East → Polaris → Dusk','✓ East → ✓ North → Dusk'][seq]
 if(stage===4&&left.length){label='Clear the uplink patrol';hint='Return through the gate'}
 if(stage===3)hint=left.length+' drones still active'
 const goal=stage===5?story.status():null
 if(goal){label=goal.label;hint=goal.hint}
 $('step').textContent=goal?goal.chapter.toUpperCase():'0'+(stage+1)+' / 05   '+(zone==='hall'?'Reactor hall':'North approach')
 $('objective').textContent=label;$('hint').textContent=hint
 $('hp').textContent=Math.ceil(hp);$('health').style.transform='scaleX('+hp/100+')'
 $('charge').textContent=ammo;$('energy').style.transform='scaleX('+ammo/36+')'
 $('time').textContent=clock(elapsed);$('hit').style.opacity=hit;$('cold').style.opacity=hp<30?.34:0
 $('target').hidden=!tgt||ads>.55
 if(notice<=0)$('notice').textContent=''
 const close=P.stations.findIndex((_,i)=>near(i)<2.65)
 let prompt=''
 if(close>=0&&(stage===0&&close===0||stage===2&&close>0&&close<4&&!P.sequence.slice(0,seq).includes(close)||stage===4&&!left.length&&close===4))prompt=ctrl+'  /  Link '+stationName(close)
 if(body.position[2]>1&&body.position[2]<6&&Math.abs(body.position[0])<3&&body.grounded&&stage)prompt=coarse?'Jump the sill':'Space   /   Jump the sill'
 if(goal){const a=selected();prompt=a?ctrl+'  '+a.label:''}
 $('prompt').textContent=prompt
 let dest=unit>=0?V(P.stations[unit][0],2.6,P.stations[unit][1]):V(0,1.3,2)
 if((stage===3||stage===4)&&left.length){
 dest=left.reduce((a,b)=>cam.position.distanceTo(a.model.position)<cam.position.distanceTo(b.model.position)?a:b).model.position.clone()
 if((dest.z>4&&cam.position.z<1)||(dest.z<1&&cam.position.z>4))dest=V(0,1.5,2.8)
 }else if(stage===2)dest=V(0,2.9,-8)
 else if(stage===4&&cam.position.z<1)dest=V(0,1.5,2)
 if(goal)dest=V(goal.x,goal.y,goal.z)
 const distance=cam.position.distanceTo(dest)
 const behind=dest.clone().sub(cam.position).dot(aim())<0
 const dir=dest.clone().applyMatrix4(cam.matrixWorldInverse)
 dest.project(cam)
 const x=behind?(dir.x<0?.08:.92):clamp(dest.x*.5+.5,.08,.92)
 $('marker').style.left=100*x+'%';$('marker').style.top=100*(behind?.5:clamp(.5-dest.y*.5,.22,.79))+'%'
 $('marker').innerHTML='<strong>'+(x<=.08?'‹':x>=.92?'›':'◇')+'</strong>'+Math.round(distance)+' m'
 $('marker').hidden=ads>.2||stage===2||distance<2.6||!!tgt&&stage>=3
 }
 const render=view.render
 view.render=()=>{
 const original=gl.render
 gl.render=function(s,c){
 original.call(this,s,c)
 if(c===cam&&mode!=='home'&&mode!=='win'){
 const auto=gl.autoClear;gl.autoClear=false;gl.clearDepth();original.call(this,fg,optic);gl.autoClear=auto
 }
 }
 try{render()}finally{gl.render=original}
 }
 function draw(dt){
 simT+=dt;const running=mode==='play'
 if(mode==='home'||mode==='win'){
 cam.fov=cam.aspect<1?76:52;cam.position.set(-5,2.28,26)
 cam.lookAt(cam.aspect<1?2:-5.65,4.5,1)
 }else if(running){
 elapsed+=dt;notice-=dt;hit=Math.max(0,hit-2.4*dt);shock=Math.max(0,shock-dt*8);impact-=dt;flashed-=dt;cycle(dt);ads=clamp(ads+(!reload&&!secondary&&(focusing||keys.has('KeyQ'))?4.8:reload?-12:-4.8)*dt,0,1);shake=Math.max(0,shake-dt);cool-=dt
 charge=Math.min(100,charge+dt*(cool<-.045?175:7))
 const k=a=>Number(keys.has(a))
 yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*1.84
 if(coarse&&stage>0&&body.grounded&&Math.abs(body.position[0])<2.4){
 const dz=body.position[2]-2.85
 if(Math.abs(dz)<1.42&&body.velocity[2]*dz<-.18)jump=true
 }
 player.advance(dt,{forward:k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')+pad.y,strafe:k('KeyD')-k('KeyA')+pad.x,yaw,sprint:k('ShiftLeft')||k('ShiftRight'),jump})
 jump=false
 if(body.steps!==steps){steps=body.steps;cue((body.position[2]<1&&body.position[2]>-59||body.position[2]<-112&&body.position[2]>-151)?'deck':'step')}
 let gait=Math.min(1,Math.hypot(body.velocity[0],body.velocity[2])/4),bob=gait*Math.sin(body.gaitPhase*2)
 cam.position.copy(vec());cam.position.y+=1.68+.026*bob
 cam.rotation.set(pitch+.009*shock+shake*.08*Math.sin(simT*74),yaw,0,'YXZ')
 cam.fov+=((T.MathUtils.lerp(gait&&k('ShiftLeft')?74:68,2*180/pi*Math.atan(Math.tan(34*pi/180)/2),T.MathUtils.smoothstep(ads,0,1)))-cam.fov)*(1-Math.exp(-19*dt))
 if(stage>0&&door<1){
 door=Math.min(1,door+dt*1.16);if(door>=.94){world.remove('hatch');wrecks.door(null)}
 if(door===1)gl.shadowMap.needsUpdate=true
 }
 advanceStage()
 if(stage===5)story.tick(dt)
 grenade.step(dt,targets)
 for(const b of bots)(b.last??=V()).copy(b.model.position)
 if(mode==='play'){
 director.tick(dt,stage,+$('level').value);wrecks.step(dt,body.position);projectiles.advance(dt)
 if(mode==='play')shoot(dt)
 }
 hand.pose(ads,shock,bob,ammo,cam.aspect,simT,reload,zone,secondary)
 const scoped=ads>.38
 $('scope').hidden=!scoped
 if(scoped)$('scope').style.opacity=T.MathUtils.smoothstep(ads,.38,.86)
 $('game').classList.toggle('scoped',scoped)
 displayFire(ads,flashed,shots)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 optic.aspect=cam.aspect;optic.updateProjectionMatrix()
 for(let i=0;i<2;i++)build.doors[i].position.x=(i?1:-1)*door*2.43
 for(const [i,u] of units.entries()){
 const on=i===0?stage>0:i===4?stage===5||mode==='win':P.sequence.indexOf(i)<seq
 const next=stage===0&&i===0||stage===2&&i===P.sequence[seq]||stage===4&&i===4
 u.aura.material.opacity=next?.72+.23*Math.sin(simT*4):on?.24:.09
 u.ring.rotation.z=simT*(on?.4:1.3)
 u.light.color.copy(on?m.blue.color:m.hot.color)
 u.aura.material.color.set(on?0x45efff:0xff8624)
 if(!on&&!next)u.light.color.multiplyScalar(.23)
 }
 zone=cam.position.z<1?'hall':'yard'
 // Keep the threshold warm on both sides while the next zone becomes visible.
 const forecast=cam.position.z+body.velocity[2]*.85
 build.hall.visible=cam.position.z<11||forecast<8||door>.02
 snow.forest.visible=cam.position.z>-4||forecast>-4||door>.02&&aim().z>-.76
 if(!ready&&forecast<15){
 const was=build.hall.visible
 build.hall.visible=true
 gl.compile(build.hall,cam,scene)
 // Queue the hall's static vertex buffers and textures ahead of the threshold.
 build.hall.traverse(o=>{if(o.material)for(let k of ['map','normalMap','roughnessMap'])if(o.material[k])gl.initTexture(o.material[k])})
 build.hall.visible=was;ready=true
 }
 snow.flakes.material.uniforms.t.value=simT
 story.present(running?dt:0,forecast,$('quality').value==='balanced')
 build.out.visible=cam.position.z>-70
 build.hall.visible&&=cam.position.z>-40
 snow.forest.visible&&=cam.position.z>-52
 snow.banks.visible=cam.position.z>-65
 if(running){
 const t=target()

 $('aim').className=(ads>.6?'focus ':'')+(impact>0?'hit':'')
 $('charge').parentNode.firstChild.nodeValue='B3  /  '

 showTask(t)
 }
 footprints();view.render()
 }
 $('level').onchange=()=>{}
 $('play').onclick=()=>play()
 $('reset').onclick=()=>play(true)
 $('stop').onclick=()=>overlay('pause')
 $('sound').onclick=()=>{$('sound').textContent=sound.mute()?'Audio off':'Audio on'}
 $('controls').onclick=()=>{$('help').hidden=!$('help').hidden}
 configurePhone(canvas,()=>mode==='play',()=>overlay('pause'))
 if(coarse){
 $('quality').value='balanced'
 view.setProfile('balanced')
 releaseTouches=thumbs(canvas,pad,turn,()=>mode==='play',pressed=>{gun=pressed;if(pressed&&!remaining&&!repeat&&!reload&&!secondary)queued=true},requestPulse,()=>overlay('pause'),()=>swipeUp(selected(),interact,()=>{focusing=!focusing}),requestReload,()=>{queued=gun=false;remaining=0})
 }
 $('quality').onchange=()=>{view.setProfile($('quality').value);if(mode!=='play')draw(0)}
 addEventListener('keydown',e=>{
 if(e.code==='Escape'&&mode==='play'){overlay('pause');return}
 if(mode!=='play')return
 e.preventDefault();keys.add(e.code)
 if(e.repeat)return
 if(e.code==='Space')jump=true
 if(e.code==='KeyF'&&!remaining&&!repeat)queued=true
 if(e.code==='KeyE'||e.code==='Enter')interact()
 if(e.code==='KeyP')overlay('pause')
 if(e.code==='KeyG')requestPulse()
 if(e.code==='KeyR'){if(e.shiftKey)begin(true);else requestReload()}
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 function turn(dx,dy){const speed=.0027*(1-ads*.44);yaw-=dx*speed;pitch=clamp(pitch-dy*speed,-1.33,1.33)}
 document.onpointerlockchange=()=>{
 const old=lock;lock=document.pointerLockElement===canvas
 if(old&&!lock&&mode==='play')overlay('pause')
 }
 document.addEventListener('mousemove',e=>{if(mode==='play'&&lock)turn(e.movementX,e.movementY)})
 // Mouse chords must use individual button events. A pointer remains down
 // while a second button is pressed and does not generate another pointerdown.
 canvas.onmousedown=e=>{
 if(mode!=='play'||coarse)return
 if(e.button===2)focusing=true
 if(e.button===0&&(lock||focusing)){gun=true;if(!remaining&&!repeat)queued=true}
 }
 canvas.onpointerdown=e=>{
 if(coarse||mode!=='play'||lock||e.button!==0)return
 drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{if(drag&&!lock){turn(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY];drag.moved=true}}
 canvas.oncontextmenu=e=>e.preventDefault()
 document.addEventListener('mouseup',e=>{if(e.button===2)focusing=false;else if(e.button===0)gun=false})
 canvas.onpointerup=e=>{
 if(drag&&e.pointerType==='mouse'&&!lock&&!focusing&&Math.hypot(drag[0]-e.clientX,drag[1]-e.clientY)<3&&!drag.moved)queued=true
 drag=null
 }
 canvas.onpointercancel=()=>{drag=null;gun=focusing=false}
 addEventListener('blur',()=>{resetKeys();if(mode==='play'&&!manual)overlay('pause')})
 let last=performance.now()
 function loop(now){
 if(!manual&&(mode==='play'||mode==='home'||mode==='finishing')){
 if(mode!=='home'||now-last>45){draw(Math.min(.067,(now-last)*.001));last=now}
 }else last=now
 requestAnimationFrame(loop)
 }
 draw(0)
 $('play').disabled=false;$('play').textContent=remembered?'Continue  ↗':'Start mission  ↗'
 if(remembered){$('reset').hidden=false;$('level').value=remembered.level}
 window.rf={scene,cam,view,gl,world,body,bots,units,P,hand,build,snow,
 director,wrecks,projectiles,damageDrone:reboot,
 state:()=>({...story.stats(),ammo,reload,secondary,peakVoices:sound.peak(),...director.stats(),...wrecks.stats(),...hand.brass.stats(),...grenade.stats(),...projectiles.stats(),remaining,auto:gun,fov:cam.fov,pad:{...pad},mode,stage,seq,hp,charge,cp,elapsed,door,repairs,lost,ready,zone,lock,yaw,pitch,simT,ads,shots,impact}),
 inspect:()=>{manual=true;return true},step:draw,look:(y,p)=>{yaw=y;pitch=p},resume:()=>manual=false}
 requestAnimationFrame(loop)
}
main().catch(e=>{$('story').textContent='WebGL 2 could not start. '+e.message;console.error(e);throw e})
