import * as T from 'three'
import {plan,caches,chapter,doors,gateOpen,waves,sockets,exposed,resumePoint} from './route.js'
import {nearest} from './interaction.js'
import {V} from './kit.js'

export function campaign({land,m,scene,cam,gl,body,world,solid,sky,bots,resetPool,spawn,signal,damage,heal,cue,tell,checkpoint,win,level}){
 const {boss,lift,points,vents,shock,sliders}=land
 const eye={active:false,model:boss.root,boss:true,radius:1.14}
 let step=-1,age=0,clock=0,remaining=0,alarm=0,alarmAge=0,stun=0,lifting=false,wave=false
 let found=[],finished=false,simulation=0,hitDelay=0
 const alive=()=>bots.some(b=>b.active)
 const distance=o=>Math.hypot(body.position[0]-o.x,body.position[2]-o.z)
 const isWave=()=>!!waves[step]&&(!wave||alive())
 function selection(){
  if(step<0||finished||lifting)return null
  const valid=[]
  if(step>=6&&step<13)valid.push(...caches.filter(a=>!found.includes(a.id)))
  if(!isWave()&&!exposed.includes(step)){
   if(sockets.includes(step))valid.push(...sockets.map(i=>plan[i]))
   else valid.push(plan[step])
  }
  return nearest(valid,body.position)
 }
 function status(){
  let {x,z,label,hint}=plan[step]
  let y=1.9
  const bot=wave&&bots.find(b=>b.active)
  if(bot){
   label='Isolate the patrol';hint=bots.filter(b=>b.active).length+' signals remaining'
   ;({x,y,z}=bot.model.position)
  }
  if(exposed.includes(step)){
   hint='Phase '+(exposed.indexOf(step)+1)+' / 3    ·    '+remaining+' links left'
   y=boss.root.position.y
  }
  if(lifting){label='Ascending';hint='Freight platform in motion'}
  if(step===0&&body.position[2]>1){x=0;z=2;hint='Return inside, then follow the east aisle'}
  else if(step===0&&body.position[2]>-6){x=3;z=-8}
  if(step===6&&body.position[2]>-57){x=6;z=-60}
  if(step>=13&&alarm){hint='Move clear of the red ring'}
  return {x,y,z,label,hint,chapter:chapter(step)}
 }
 function gates(instant=false,dt=0){
  if(land.backstop.visible!==(step>=5)){
   land.backstop.visible=step>=5
   if(step>=5)solid('lockRear',[6,3,-25,6,6,.22])
   else world.remove('lockRear')
  }
  sliders.forEach((g,i)=>{
   const [x,z,w,h]=doors[i],open=step>=gateOpen[i],id='lock'+i
   const old=g.userData.open??-1
   const v=instant||old<0?+open:Math.min(+open,old+dt*1.4)
   if(old===v)return
   g.userData.open=v
   if(v===1){world.remove(id);gl.shadowMap.needsUpdate=true}
   else if(old<0||old===1)solid(id,[x,h/2,z,w,h,.46])
   g.children.forEach((p,j)=>p.position.x=(j?1:-1)*w*(.25+.5*v))
  })
 }
 function enter(next,restore=false){
  step=next;age=0;wave=false;eye.active=exposed.includes(step)
  if(eye.active)remaining=[5,8,11][exposed.indexOf(step)]+level()*2
  if(step>=0&&!restore){
   heal(8);cue('fix');checkpoint()
   tell(['Service plan recovered   /   Two cells missing','Cell A • stored','Cell B • stored','Cold store online   /   Partition opening','Ridge access restored','Survey team lost contact here','Turbine online','Intake primed','Emergency bus   /   Read the overhead diagram','Bus II connected','Bus I connected','Grid stable','Maintenance lockout   /   Custodian 09','West lock open','Phase two   /   Drain the east lock','East lock open','Final resonance','North lock open','Custodian asleep   /   Return to the transmitter'][next-1]||'Unknown signal   /   Behind the north wall',2.7)
  }
  if(step===13||step===19){alarm=0;alarmAge=0;shock.visible=false}
 }
 function reset(snapshot){
  age=clock=simulation=hitDelay=stun=alarm=alarmAge=0;lifting=finished=false
  found=snapshot?.found?.slice()||[]
  enter(snapshot?.step??-1,true)
  lift.position.y=step>=5?2.4:0
  boss.root.visible=step>=13;shock.visible=false
  gates(true)
  if(step>=0)resetPool()
  return step<0?null:resumePoint(step)
 }
 function interact(obj){
  if(!obj)return false
  if(obj.id>=20){
   found.push(obj.id);heal(38);cue('fix');checkpoint()
   tell(['Log 01   /   “The ice is humming.”','Log 02   /   “We hid the bus order above the vents.”','Log 03   /   “Three locks keep the eye asleep.”'][obj.id-20]+'   +38',3.6)
   return true
  }
  if(obj.id!==step){cue('alert');tell('Wrong circuit   /   II → I → III');return true}
  if(step===4){
   if(body.position[2]>-25.45){tell('Step onto the striped platform');return true}
   lifting=true;cue('gate');return true
  }
  if(step===19){finished=true;cue('end');win(found.length);return true}
  if([3,5,8,12].includes(step))cue('gate')
  enter(step+1);return true
 }
 function strike(orb){
  if(!eye.active)return
  remaining=Math.max(0,remaining-(orb?3:1));stun=.19;cue('electric',boss.root.position)
  if(!remaining)enter(step+1)
 }
 function tick(dt){
  if(step<0||finished)return
  clock+=dt;age+=dt;hitDelay-=dt;stun=Math.max(0,stun-dt)
  gates(false,dt)
  const [x,,z]=body.position
  if(lifting){
   const dy=Math.min(2.4-lift.position.y,dt*1.33)
   lift.position.y+=dy;body.position[1]+=dy
   body.position[2]=Math.max(-30.5,Math.min(-25.6,body.position[2]))
   if(lift.position.y>=2.4){lifting=false;enter(5)}
  }
  if(waves[step]&&!wave&&age>1.45&&distance(plan[step])<19){
   resetPool()
   waves[step].forEach(([bx,bz],i)=>{
    const far=Math.hypot(x-bx,z-bz)<5
    spawn(i,bx,far?bz+(z>bz?-6:6):bz,step)
   })
   cue('radio');wave=true;tell('Patrol signal   /   '+waves[step].length+' contacts',1.35)
  }
  if(step>=9&&step<=12)vents.forEach((v,i)=>{
   const cycle=(clock+i*.83)%3.6
   v.material=cycle<1.35?m.red:cycle>2.88?m.warm:m.blue
   if(Math.abs(z-v.position.z)<.85&&Math.abs(x)<10.5&&cycle<1.35&&hitDelay<=0){
    hitDelay=.86;damage([6,11,18][level()]);tell('Hot vent   /   Cross on blue',1)
   }
  })
  if(step>=13){
   const phase=step<15?0:step<17?1:2
   boss.root.visible=true
   const done=step>=19?Math.min(age/1.9,1):0
   alarmAge+=dt;simulation+=dt*(1+phase*.39+alarm*1.65)
   if(!done&&!alarm&&alarmAge>4.5-phase*.68){
    alarm=1;alarmAge=0;shock.visible=true;shock.position.set(x,.09,z);cue('warn');tell('Resonance   /   Leave the ring',1.1)
   }
   if(alarm){
    const u=alarmAge/(1.87-.23*phase)
    shock.scale.setScalar(1+.08*Math.sin(u*22))
    shock.material=u<.53?m.warm:m.red
    if(u>=1){
     if(Math.hypot(x-shock.position.x,z-shock.position.z)<3.25)damage([9,16,24][level()])
     cue('plasma',shock.position);signal(shock.position);alarm=alarmAge=0;shock.visible=false
    }
   }
   const o=boss.root
   o.position.y=3.72+.23*Math.sin(clock*1.66)-done*2.7
   o.rotation.y=Math.atan2(x,z+173);o.rotation.z=stun*.92+done*.81
   o.scale.setScalar(1-.79*done)
   boss.pose(simulation,phase,alarm,eye.active,done)
  }
 }
 const cells=[[land.passage,-56,34],[land.wild,-149,-18],[land.plant,-196,-47],[land.arena,-200,-125]]
 // Reuse Kestrel's five practical lights. Track static shadow regions, never allocate a second atlas.
 const sun=scene.children.find(o=>o.isDirectionalLight),offset=sun.position.clone()
 scene.add(sun.target)
 const practical=scene.children.filter(o=>o.isPointLight).slice(0,5)
 const home=practical.map(o=>[...o.position.toArray(),...o.color.toArray()])
 const warm=[50,19,4],cold=[4,27,48]
 const rigs=[home,[[4,3,-18,...cold],[8,4,-22,...warm],[4,4,-28,...warm],[8,5,-32,...cold],[6,4,-35,...cold]],
 [[6,5,-44,...warm],[-14,3,-67,...cold],[15,3,-87,...cold],[0,4,-111,...warm],[6,3,-58,...cold]],
 [[0,4,-115,...warm],[-8,4,-123,...warm],[0,4,-130,...cold],[8,4,-140,...warm],[0,4,-149,...cold]],
 [[0,5,-158,...cold],[-9,3,-163,...cold],[9,4,-174,...warm],[0,5,-174,...warm],[0,5,-186,...cold]]]
 let region=0
 function lighting(z){
  const i=z>-17?0:z>-36?1:z>-111?2:z>-151?3:4
  const at=[0,-24,z>-72?-56:-92,-130,-171][i]
  if(sun.target.position.z!==at){
   sun.target.position.z=at;sun.position.copy(offset).add(sun.target.position)
   gl.shadowMap.needsUpdate=true
  }
  if(region!==i){
   region=i
   practical.forEach((o,j)=>{o.position.fromArray(rigs[i][j]);o.color.fromArray(rigs[i][j],3)})
  }
 }
 let pressure=0,light=false,evictions=0,preloads=0
 function present(dt,forecast,adaptive){
  const z=cam.position.z
  if(adaptive&&dt>0){
   pressure=Math.max(0,Math.min(2,pressure+(dt>.025?dt:-dt*.25)))
   if(pressure>1.6)light=true
   if(pressure<.3)light=false
  }else if(!adaptive)light=false
  for(const [g,a,b] of cells){
   const active=z>=a&&z<=b,pre=forecast>=a-5&&forecast<=b+5
   g.visible=active
   if((pre||active)&&!g.userData.ready){
    g.userData.ready=true;preloads++
    g.traverse(n=>{if(n.material?.map)gl.initTexture(n.material.map)})
    if(!active){g.visible=true;gl.compile(g,cam,scene);g.visible=false}
   }
   if(g.userData.ready&&(z<a-21||z>b+21)){
    const geos=new Set()
    g.traverse(n=>{if(n.geometry&&!n.isSprite)geos.add(n.geometry)})
    for(const geo of geos)geo.dispose()
    g.userData.ready=false;evictions++
   }
  }
  lighting(z)
  if(land.firs.visible)for(const tree of land.firs.children)tree.visible=!light||Math.abs(tree.boundingSphere.center.z-z)<43
  sky.flakes.position.z=z<-32?z:0;sky.flakes.visible=z>-15||z<-32&&z>-110||z<-151
  for(const [i,r] of land.rotors.entries())if(step>6+i)r.rotation.z+=dt*1.62
  for(const {a,o,line,glow} of points){
   const selected=o.id===step||step===3&&o.id===0
   a.visible=o.id>=20?!found.includes(o.id):o.id===0?step<4:o.id===1||o.id===2?step>0&&step<=o.id:true
   if(o.id===4)a.position.y=lift.position.y
   if(o.id===5)a.position.y=2.4
   if(o.id===0)a.visible=step>=0&&step<4
   if([5,8,12].includes(o.id)&&step>o.id)a.visible=false
   line.material=selected||o.id>=20?m.blue:m.gold
   glow.visible=selected||o.id>=20;glow.material.opacity=.6+.19*Math.sin(clock*4)
  }
 }
 return {interact,reset,selection,status,eye,tick,present,strike,start:()=>enter(0),snapshot:()=>({step,found:[...found]}),
 stats:()=>({objective:step,found:found.length,phase:remaining,alarm,wave,adaptive:light,preloads,evictions,lift:lift.position.y})}
}
