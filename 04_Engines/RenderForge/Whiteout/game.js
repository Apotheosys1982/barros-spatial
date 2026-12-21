import {phoneSurface,mobile,configurePhone,enterPhone,thumbs} from './mobile.js'
import {nova} from './nova.js'
import {lift} from './motion.js'
import * as T from 'three'
import {station,shell} from './station.js'
import {detail} from './weather.js'
import {makeView} from './frost/view.js'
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
 const world=createCollisionWorld({heightAt:()=>0,size:P.bounds})
 function solid(id,[x,y,z,w,h,d]){world.register({id,type:'box',min:[x-w/2,y-h/2,z-d/2],max:[x+w/2,y+h/2,z+d/2]})}
 for(const {id,args} of shell())solid(id,args)
 for(const s of [-1,1]){
 for(let i=0;i<7;i++)solid('post'+s+i,[s*(3.51+i*.27),.56,5.6+i*2.8,.2,1.13,.2])
 for(let i=0;i<5;i++)solid('strut'+s+i,[s*(3.4+i*2.29),2,2,.62,4,1.64])
 }
 solid('limit',[0,1,-21,38,5,.2])
 const build=station(scene,m),units=panels(scene,m),snow=await valley(scene,m,solid)
 const env=reflect(scene,gl,m)
 const player=createPlayer({...cfg,spawn:{position:P.spawn,yawDegrees:0}},world),body=player.state
 const hand=await makeView(),pose=lift(hand)
 // A separate foreground layer prevents the instrument crossing a wall on approach.
 const fg=new T.Scene(),optic=new T.PerspectiveCamera(64,cam.aspect,.01,3)
 fg.environment=scene.environment;fg.environmentIntensity=.48;fg.add(hand,new T.HemisphereLight(0xe4f8ff,0x699beb,2.1))
 const fill=new T.DirectionalLight(0xffdfba,1.7);fill.position.set(-2,3,1);fg.add(fill)
 let ads=0,focusing=false,queued=false,shots=0,flashed=0,impact=0
 const keys=new Set(),pad={x:0,y:0},bolts=[],bots=[],waves=[]
 let stage=0,seq=0,elapsed=0,hp=100,charge=100,mode='home',yaw=0,pitch=0,gun=false,jump=false,hit=0,cool=0,door=0,steps=0,notice=0,shock=0,simT=0,cp=0,lock=false,manual=false,drag,shake=0,repairs=0,freeze=false
 let zone='yard',ready=false,lost=0
 canvas.addEventListener('webglcontextlost',()=>lost++)
 const vec=()=>V(...body.position),near=i=>Math.hypot(body.position[0]-P.stations[i][0],body.position[2]-P.stations[i][1])
 let releaseTouches,nearby=-1,armTime=0,triggered=-1
 const resetKeys=()=>{keys.clear();gun=jump=focusing=queued=false;drag=null;pad.x=pad.y=0;releaseTouches?.()}
 const tell=(t,d=2.2)=>{notice=d;$('notice').textContent=t}
 const cue=k=>{sound.cue(k);window.audioStamp?.(k,simT)}
 const grenade=nova(scene,m,world,cue,b=>{b.health=1;sparks(b.model.position);reboot(b)})
 const ctrl=coarse?'LINK':'E'
 const missions=[
 ['Power the gate','Connect the field battery',0],
 ['Enter Kestrel','Jump over the orange sill',-1],
 ['Synchronize the core','Decode the relay sequence',-1],
 ['Contain the surge','Retune every active drone',-1],
 ['Transmit the all-clear','Return to the uplink',4]]
 const stationName=i=>P.stations[i][2]
 function aim(){return cam.getWorldDirection(V())}
 function overlay(state){
 mode=state;resetKeys();phoneSurface(state==='play')
 $('menu').hidden=state==='play';$('game').hidden=state!=='play'
 if(state==='play')return
 document.exitPointerLock?.();sound.pause()
 if(coarse)$('instructions').textContent=state==='win'?'Seven drones online   /   '+clock(elapsed):state==='pause'?missions[stage][0]+'   /   '+(stage===2?'East → North → West':missions[stage][1]):'Suit offline   /   Retry your checkpoint'
 $('title').textContent=({pause:'PAUSED',down:'OFFLINE',win:'ONLINE'})[state]
 $('tag').textContent='KESTREL 07   /   '+({pause:'Signal held',down:'Suit power depleted',win:'Network restored'})[state]
 $('story').textContent=state==='win'?'Transmission received. All seven service drones have rejoined the station network. Recovery time '+clock(elapsed)+'.':state==='pause'?missions[stage][0]+'. Your checkpoint is held for this run.':'The station lost contact with your suit. Resume at the last powered system or start over.'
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
 const footprints=detail(scene,m,bots)
 function configure(i){
 const b=bots[i];b.model.position.set(b.x,1.6,b.z);b.active=true;b.health=[1,2,3][+$('level').value];b.wait=1+(i%3)*.63;b.recent=0
 }
 function clearEffects(){
 for(const b of [...bolts,...waves]){scene.remove(b.o);b.o.geometry.dispose();if(b.own)b.o.material.dispose()}
 bolts.length=waves.length=0
 }
 let restored=[]
 function save(stageId){
 cp=stageId;restored=bots.filter(b=>b.model.visible&&!b.active).map(b=>b.i)
 }
 function begin(check=false){
 const resume=check?cp:0
 if(check)repairs=restored.length
 if(!check){elapsed=0;repairs=0;cp=0;restored=[];shots=0}
 grenade.reset();nearby=triggered=-1;armTime=0;ads=impact=flashed=0;clearEffects();hp=charge=100;stage=resume;seq=hit=shock=shake=cool=0;door=stage?1:0
 yaw=resume===4?pi:0;pitch=0
 player.recover(resume===4?[0,0,-2]:resume===2?[0,0,-.45]:resume===1?[0,0,7.7]:P.spawn)
 for(let i=0;i<bots.length;i++){
 configure(i)
 const b=bots[i];b.active=resume<4&&i<5&&!restored.includes(i)
 b.model.visible=resume<4?i<5:true
 b.resolved=!b.active
 }
 for(let i=0;i<2;i++)build.doors[i].position.x=(i?1:-1)*door*2.43
 if(stage)world.remove('hatch');else solid('hatch',P.gate)
 gl.shadowMap.needsUpdate=true
 tell(stage?'Checkpoint restored':coarse?'Tap right to fire':'WASD to move   •   Click to fire   •   Right-click to aim',3.2)
 }
 async function play(fresh=false){
 if(coarse){const entered=enterPhone();sound.start();if(!(await entered)){sound.pause();return}}
 if(!coarse)sound.start()
 if(fresh||mode==='home'||mode==='win')begin()
 else if(mode==='down')begin(true)
 overlay('play')
 if(!coarse){
 try{canvas.requestPointerLock()?.catch(()=>tell('Drag to look   •   F to pulse'))}catch{}
 }
 }
 function interact(){
 if(mode!=='play')return
 let i=P.stations.findIndex((_,i)=>near(i)<2.65)
 if(i<0){tell('Move closer to a terminal',1.2);return}
 if(stage===0&&i===0){
 stage=1;save(stage);cue('gate');tell('Gate powered   /   Jump the orange sill')
 }else if(stage===2&&i>0&&i<4){
 if(P.sequence.slice(0,seq).includes(i))return
 if(i===P.sequence[seq]){
 seq++;cue('fix');tell(stationName(i)+'  /  synchronized',1.15)
 if(seq===3){stage=3;tell('Surge detected   /   Retune remaining drones')}
 }else{seq=0;cue('alert');tell('Reset   /   Sun rises east, Polaris marks north',3)}
 }else if(stage===4&&i===4&&!bots.some(b=>b.active)){
 mode='finishing';cue('end')
 if(manual){overlay('win');draw(0)}else setTimeout(()=>{if(mode==='finishing'){overlay('win');draw(0)}},1250)
 }else tell('Terminal locked   /   '+missions[stage][0],1.35)
 }
 function advanceStage(){
 if(stage===1&&body.position[2]<.45&&Math.abs(body.position[0])<2.5){
 stage=2;save(stage);tell('Decode the sequence   /   Match the compass terminals',3)
 }
 if(stage===3&&!bots.slice(0,5).some(b=>b.active)){
 stage=4
 for(let i of [5,6]){configure(i);bots[i].model.visible=true}
 tell('Uplink online   /   Return through the orange sill',3)
 }
 if(stage===4&&!bots.some(b=>b.active)&&cp!==4){save(4);tell('All drones restored   /   Link to transmit');cue('fix')}
 }
 function target(){
 let closest=null,score=-1
 const forward=aim()
 for(let b of bots)if(b.active&&b.model.visible){
 const v=b.model.position.clone().sub(cam.position),l=v.length(),d=v.normalize().dot(forward)
 if(l<23&&d>Math.cos(Math.atan(.65/l)+(coarse?.153:.082))&&d>score&&world.obstruct(cam.position.toArray(),b.model.position.toArray(),.035)>.99){closest=b;score=d}
 }
 return closest
 }
 function burst(from,to,kind){
 const o=mesh(scene,new T.IcosahedronGeometry(.028,1),kind.clone(),...from.toArray())
 o.lookAt(to);o.scale.z=11;o.castShadow=false
 o.material.transparent=true;o.material.depthWrite=false
 waves.push({o,from,to,t:0,own:true})
 }
 function sparks(p){
 for(let i=0;i<11;i++){
 const to=p.clone().add(V(Math.sin(i*4.7),Math.cos(i*2.2),Math.cos(i*1.3)).multiplyScalar(.23+.22*Math.sin(i*3.8)))
 const o=mesh(scene,new T.IcosahedronGeometry(.016,0),(i%2?m.hot:m.blue).clone(),...p.toArray())
 o.material.transparent=true;o.material.depthWrite=false;o.castShadow=false;o.lookAt(to);o.scale.z=3
 waves.push({o,from:p,to,t:0,own:true,spark:true})
 }
 }
 function pulse(b){
 if(cool>0||charge<9)return
 charge-=9;cool=.15;shock=1;shots++;flashed=.084;cue('pulse')
 const start=hand.origin().applyQuaternion(cam.quaternion).add(cam.position)
 const far=cam.position.clone().addScaledVector(aim(),19)
 const to=b?b.model.position.clone():cam.position.clone().lerp(far,world.obstruct(cam.position.toArray(),far.toArray(),0))
 burst(start,to,m.blue)
 if(!b)return
 impact=.135;
 reboot(b)
 }
 function reboot(b){
 b.recent=.24;b.wait+=.23
 if(--b.health<=0){
 b.active=false;repairs++;hp=Math.min(100,hp+12);charge=Math.min(100,charge+20);cue('fix')
 tell('Drone linked   +12 suit',.82)
 }
 }
 function updateBots(dt){
 const level=+$('level').value
 for(const b of bots){
 if(!b.model.visible)continue
 const o=b.model,p=o.position
 const t=simT+b.i*3
 if(!b.active){p.y+=((.67+.043*Math.sin(t*2))-p.y)*Math.min(1,4*dt);o.animate(t,false,0);continue}
 p.y=1.61+.25*Math.sin(t*1.73)
 o.lookAt(cam.position)
 const v=cam.position.clone().sub(p);v.y=0;const d=v.length();v.normalize()
 const visible=d<16&&world.obstruct(p.toArray(),cam.position.toArray(),.05)>.99
 b.recent-=dt
 const speed=visible?(d>6?1.04:d<3?-1.36:0):0
 const goal=p.clone().addScaledVector(v,speed*dt).addScaledVector(V(v.z,0,-v.x),dt*(visible?1.26:.44)*Math.sin(t))
 if(!world.contacts(goal.x,goal.y-.36,goal.z,.72,.56).length&&(b.z>1?goal.z>4.9:goal.z<.22))p.copy(goal)
 if(visible)b.wait-=dt
 o.animate(t,true,b.recent>0?1:clamp(1-b.wait,0,1))
 if(visible&&b.wait<=0){
 const orb=mesh(scene,new T.IcosahedronGeometry(.132,1),m.red,...p.toArray());orb.castShadow=false
 bolts.push({o:orb,v:cam.position.clone().sub(p).normalize().multiplyScalar([4.1,5.3,7.2][level]),life:4})
 b.wait=[4.1,2.85,1.92][level]+.39*(b.i%3);cue('alert')
 }
 }
 for(let i=bolts.length-1;i>=0;i--){
 const b=bolts[i],p=b.o.position,was=p.toArray()
 p.addScaledVector(b.v,dt);b.life-=dt
 if(world.obstruct(was,p.toArray(),.055)<1)b.life=0
 if(b.life>0&&p.distanceTo(cam.position)<.54){
 b.life=0;hit=1;shake=.12;hp=Math.max(0,hp-[6,11,18][level]);cue('hurt')
 if(!hp)overlay('down')
 }
 if(b.life<=0){scene.remove(b.o);b.o.geometry.dispose();bolts.splice(i,1)}
 }
 for(let i=waves.length-1;i>=0;i--){
 const w=waves[i];w.t+=dt*(w.spark?4.1:9.2);w.o.position.lerpVectors(w.from,w.to,Math.min(1,w.t));w.o.material.opacity=w.spark?1-w.t:.98
 if(w.t>=1){if(!w.spark)sparks(w.to);scene.remove(w.o);w.o.geometry.dispose();w.o.material.dispose();waves.splice(i,1)}
 }
 }
 function showTask(tgt){
 let [label,hint,unit]=missions[stage],left=bots.filter(b=>b.active)
 if(stage===2)hint=['First light → Polaris → Dusk','✓ East → Polaris → Dusk','✓ East → ✓ North → Dusk'][seq]
 if(stage===4&&left.length){label='Reconnect the uplink patrol';hint='Return through the gate'}
 if(stage===3)hint=left.length+' drones still offline'
 $('step').textContent='0'+(stage+1)+' / 05   '+(zone==='hall'?'Reactor hall':'North approach')
 $('objective').textContent=label;$('hint').textContent=hint
 $('hp').textContent=Math.ceil(hp);$('health').style.transform='scaleX('+hp/100+')'
 $('charge').textContent=Math.round(charge);$('energy').style.transform='scaleX('+charge/100+')'
 $('time').textContent=clock(elapsed);$('hit').style.opacity=hit;$('cold').style.opacity=hp<30?.34:0
 $('target').hidden=!tgt||ads>.55
 if(notice<=0)$('notice').textContent=''
 const close=P.stations.findIndex((_,i)=>near(i)<2.65)
 let prompt=''
 if(close>=0&&(stage===0&&close===0||stage===2&&close>0&&close<4&&!P.sequence.slice(0,seq).includes(close)||stage===4&&!left.length&&close===4))prompt=ctrl+'  /  Link '+stationName(close)
 if(body.position[2]>1&&body.position[2]<6&&Math.abs(body.position[0])<3&&body.grounded&&stage)prompt=coarse?'Jump the sill':'Space   /   Jump the sill'
 $('prompt').textContent=prompt
 let dest=unit>=0?V(P.stations[unit][0],2.6,P.stations[unit][1]):V(0,1.3,2)
 if((stage===3||stage===4)&&left.length){
 dest=left.reduce((a,b)=>cam.position.distanceTo(a.model.position)<cam.position.distanceTo(b.model.position)?a:b).model.position.clone()
 if((dest.z>4&&cam.position.z<1)||(dest.z<1&&cam.position.z>4))dest=V(0,1.5,2.8)
 }else if(stage===2)dest=V(0,2.9,-8)
 else if(stage===4&&cam.position.z<1)dest=V(0,1.5,2)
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
 elapsed+=dt;notice-=dt;hit=Math.max(0,hit-2.4*dt);shock=Math.max(0,shock-dt*8);impact-=dt;flashed-=dt;ads=clamp(ads+(focusing||keys.has('KeyQ')?1:-1)*dt*4.8,0,1);shake=Math.max(0,shake-dt);cool-=dt
 charge=Math.min(100,charge+dt*(cool<-.08?49:7))
 const k=a=>Number(keys.has(a))
 yaw+=(k('ArrowLeft')-k('ArrowRight'))*dt*1.84
 if(coarse&&stage>0&&body.grounded&&Math.abs(body.position[0])<2.4){
 const dz=body.position[2]-2.85
 if(Math.abs(dz)<1.42&&body.velocity[2]*dz<-.18)jump=true
 }
 player.advance(dt,{forward:k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown')+pad.y,strafe:k('KeyD')-k('KeyA')+pad.x,yaw,sprint:k('ShiftLeft')||k('ShiftRight'),jump})
 jump=false
 if(body.steps!==steps){steps=body.steps;cue('step')}
 let gait=Math.min(1,Math.hypot(body.velocity[0],body.velocity[2])/4),bob=gait*Math.sin(body.gaitPhase*2)
 cam.position.copy(vec());cam.position.y+=1.68+.026*bob
 cam.rotation.set(pitch+.009*shock+shake*.08*Math.sin(simT*74),yaw,0,'YXZ')
 cam.fov+=((T.MathUtils.lerp(gait&&k('ShiftLeft')?74:68,48,ads))-cam.fov)*Math.min(1,dt*10)
 if(stage>0&&door<1){
 door=Math.min(1,door+dt*1.16);if(door>=.94)world.remove('hatch')
 if(door===1)gl.shadowMap.needsUpdate=true
 }
 advanceStage()
 if(coarse){
 const i=P.stations.findIndex((_,i)=>near(i)<2.27)
 if(i!==nearby){armTime=0;nearby=i;triggered=-1}
 if(i>=0&&triggered!==i&&((i===0&&stage===0)||(stage===2&&i>0&&i<4)||(stage===4&&i===4&&!bots.some(b=>b.active)))){
 armTime+=dt
 if(armTime>.14){triggered=i;interact()}
 }
 }
 grenade.step(dt,bots)
 if(mode==='play')updateBots(dt)
 pose(ads,shock,bob,charge,cam.aspect,simT,flashed>0,zone)
 }
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 optic.aspect=cam.aspect;optic.updateProjectionMatrix()
 for(let i=0;i<2;i++)build.doors[i].position.x=(i?1:-1)*door*2.43
 for(const [i,u] of units.entries()){
 const on=i===0?stage>0:i===4?mode==='win':P.sequence.indexOf(i)<seq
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
 if(running){
 const t=target()
 if(gun||queued||keys.has('KeyF'))pulse(t)
 queued=false
 $('aim').className=(ads>.6?'focus ':'')+(impact>0?'hit':'')
 $('charge').parentNode.firstChild.nodeValue='ION 07  /  '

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
 releaseTouches=thumbs(canvas,pad,turn,()=>mode==='play',()=>{queued=true},()=>grenade.launch(cam,target()),()=>overlay('pause'))
 }
 $('quality').onchange=()=>{view.setProfile($('quality').value);if(mode!=='play')draw(0)}
 addEventListener('keydown',e=>{
 if(e.code==='Escape'&&mode==='play'){overlay('pause');return}
 if(mode!=='play')return
 e.preventDefault();keys.add(e.code)
 if(e.repeat)return
 if(e.code==='Space')jump=true
 if(e.code==='KeyE'||e.code==='Enter')interact()
 if(e.code==='KeyP')overlay('pause')
 if(e.code==='KeyG')grenade.launch(cam,target())
 if(e.code==='KeyR')begin(true)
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
 if(e.button===0&&(lock||focusing))gun=queued=true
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
 $('play').disabled=false;$('play').textContent='Start mission  ↗'
 window.rf={scene,cam,view,gl,world,body,bots,units,P,hand,build,snow,
 state:()=>({...grenade.stats(),pad:{...pad},mode,stage,seq,hp,charge,cp,elapsed,door,repairs,lost,ready,zone,lock,yaw,pitch,simT,ads,shots,impact}),
 inspect:()=>{manual=true;return true},step:draw,look:(y,p)=>{yaw=y;pitch=p},resume:()=>manual=false}
 requestAnimationFrame(loop)
}
main().catch(e=>{$('story').textContent='WebGL 2 could not start. '+e.message;console.error(e);throw e})
