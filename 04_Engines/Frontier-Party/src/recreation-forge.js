import {Activity} from './simulation-forge.js'
import * as T from 'three'
import {createCatRig} from './cat-rig.js'
import {createPlayableCritter} from './wildlife.js'
import {route} from './routes.js'
import {catSwimDraft} from '../../MotionForge/waterline.js'

const {sin,cos,hypot,abs,max,min,random}=Math
const dist=(a,b)=>hypot(a[0]-b[0],a[2]-b[2])
const pick=a=>a[Math.floor(random()*a.length)]
export const activities={
 garden:[4,9,6],social:[4,8,9],rest:[6,13,10],swim:[5,9,90],trampoline:[9,17,23],
 tree:[9,21,13],indoor:[10,18,24],yarn:[5,10,13],splash:[2,4,7]
}
const garden=[[1,7],[-7,9],[8,9],[3.8,6],[-3,9],[12,5],[6,-4],[14,11]]
export function recreationForge(state,bounce,hf,sound){
 const {terrain,scene,navigation:nav}=state, solids=nav.solids
 const homes=state.habitat.sites.filter(s=>s.kind==='nest').map(s=>s.position)
 const behind=()=>state.assets.records.get(state.config.integration.asset.id)?.behavior
 const present=new Map()
 const profiles=[],history=[],counts={},water={},visits={}
 let time=0,nextFamily=14,familyCursor=1
 const floor=(x,z)=>x>-6.65&&x<3.44&&z>-2.7&&z<4.8?.15:terrain.heightAt(x,z)+.014
 function add(id,species,x,z,coat,member){
   const cat=species==='cat'||species==='kitten'
   const rig=member?.cat??(cat?createCatRig(coat):createPlayableCritter(species))
   const root=member?.actor??new T.Group()
   if(!member){root.add(rig.root);scene.add(root);root.name=id}
   let shadow
   if(!member){
    shadow=new T.Mesh(new T.CircleGeometry(cat?.32:.18,18).rotateX(-Math.PI/2),
     new T.MeshBasicMaterial({color:0x271c19,transparent:true,opacity:.22,depthWrite:false}))
    root.add(shadow);shadow.position.y=.012
   }
   const index=profiles.length
   const o={clock:new Activity(id),id,shadow,member,species,rig,root,cat,index,room:-1,pos:[x,floor(x,z),z],heading:0,goal:'garden',phase:member?'family':'wait',
    queue:[],recent:[],cool:{},age:0,left:index*1.27+.5,pace:1.42+random()*1.22,shake:0,play:random(),lastRoom:-1}
   counts[id]={};water[id]=0; profiles.push(o)
   return o
 }
 add('classic','cat',4.4,5.9,'classic')
 add('lynx','cat',-3,6.2,'lynx')
 for(const kind of new Set(state.wildlife.stats().animals.map(a=>a.species)))add(kind,kind,3+profiles.length,5+profiles.length*.5)
 function note(a,goal){
  a.recent.unshift(goal);a.recent.length=min(a.recent.length,4)
  a.cool[goal]=time+activities[goal][2]
  counts[a.id][goal]=(counts[a.id][goal]||0)+1
  history.push([+time.toFixed(2),a.id,goal,a.room]);if(history.length>100)history.shift()
 }
 function choose(a){
  let weights={garden:3,social:2,rest:1.8,trampoline:3+a.play*2,tree:a.species==='bird'||a.species==='squirrel'?5:2.6,swim:a.id==='classic'?.74:1.1,yarn:a.cat?2:0,indoor:a.cat&&behind()?.sports?1.6:0}
  if(bounce.size>=bounce.capacity-1)weights.trampoline=0
  else if(bounce.size>0)weights.trampoline*=1.28
  if(!a.recent.length)return ['trampoline','garden','tree','trampoline','social'][a.index%5]
  let high=-1,result='garden'
  for(const [k,v] of Object.entries(weights)){
   if(!v||a.cool[k]>time)continue
   const d=k==='trampoline'?dist(a.pos,bounce.entry):k==='swim'?dist(a.pos,[0,0,-9]):0
   const points=v*(a.recent.includes(k)?.19:1)/(1+d/35)/-Math.log(Math.max(.00001,random()))
   if(points>high){high=points;result=k}
  }
  return result
 }
 function path(a,target,allowPool=false){
   const inside=a.room!==-1
   if(inside)a.layout=hf.revision(a.room)
   function blocked(x,z){
    if(inside){
     const [u,v]=hf.constrain(a.room,x,z,.19)
     return hypot(x-u,z-v)>.01
    }
    if(solids.waterAt(x,z)!=null)return !allowPool
    if(x>=-6.8&&x<=3.58&&z>=-2.9&&z<=4.87)return true
    return solids.contacts(x,floor(x,z)+.12,z,.26,.185).length>0
   }
   const result=route(a.pos,target,blocked,inside?.21:.62,inside?1100:1600)
   a.queue=result.points.map(([x,y,z])=>[x,inside?0:floor(x,z),z])
   return result.near
 }
 // A path is consumed until arrival or layout change. Room routes are revalidated
 // on commit, never on a drag preview, and pathfinding never runs per render.
 const vestibule=[[0,.1,5.5],[0,.15,4.77],[0,.15,3.1],[-.8,.15,2.32],[-1.5,.155,1.76]]
 function plan(a,goal){
   a.phase='approach';a.age=0;a.goal=goal;a.queue=[]
   let target=pick(garden)
   if(goal==='tree'){
     const gathering=profiles.find(o=>o!==a&&o.room>=0&&o.left>3)
     const ranked=homes.map((p,i)=>({i,p,d:dist(a.pos,p)+random()*15-(gathering?.room===i&&random()<.46?42:0)+(i===a.lastRoom?18:0)+(visits[i]||0)*2})).sort((a,b)=>a.d-b.d)
     const {i,p}=ranked[0]; a.dest=i
     target=[p[0],p[2]+1.49]
   }else if(goal==='trampoline')target=[bounce.entry[0],bounce.entry[2]]
   else if(goal==='swim')target=[4.92,-8-random()*4]
   else if(goal==='indoor')target=[0,5.5]
   else if(goal==='social'){
    const friend=profiles.find(o=>o!==a&&o.room===-1&&o.phase==='play'&&!o.swimming&&!o.member)
    if(friend)target=[friend.pos[0]+.7,friend.pos[2]]
   }
   if(!path(a,[target[0],0,target[1]],solids.waterAt(a.pos[0],a.pos[2])!=null)){a.goal='garden';return}
   if(goal==='tree'){
    const [x,y,z]=homes[a.dest]
    a.queue.push([x,y,z+1.16],[x,y,z])
   }
   if(goal==='indoor')a.queue.push(...vestibule.slice(1))
   if(goal==='swim')a.queue.push([3.8,terrain.pool.water-catSwimDraft,target[1]],[1.4,terrain.pool.water-catSwimDraft,target[1]])
 }
 function roomPlan(a){
   const possible=hf.spots(a.room)
   let spot=pick(possible.filter(s=>['tower','toy','perch','nest','bed','sofa','arch','pad'].includes(s.kind)))||pick(possible)
   a.social=false;a.spot=spot?.kind??'nest';a.phase='inward'
   path(a,[spot?.x||0,0,spot?.z||0])
 }
 function arrive(a){
   if(a.phase==='fromHouse'){plan(a,a.member&&!a.returning?'trampoline':choose(a));return}
   if(a.phase==='outward'){
    const [x,y,z]=homes[a.room]
    a.room=-1;a.pos=[x,y,z];a.phase='descend'
    a.queue=[[x,y,z+1.17],[x,floor(x,z+1.52),z+1.52]];return
   }
   if(a.phase==='descend'||a.phase==='shore'){plan(a,choose(a));return}
   if(a.phase==='familyBack'){
     const m=a.member;m.away=false;m.x=a.pos[0];m.z=a.pos[2];m.vx=m.vz=0;a.phase='family';a.returning=false;return
   }
   if(a.goal==='trampoline'){
    if(bounce.join(a.id,a.species,a.pos))a.phase='jump'
    else if(a.member){returnFamily(a);return}
    else {a.goal='social';a.phase='play'}
   }else if(a.goal==='tree'&&a.room===-1){
    a.room=a.lastRoom=a.dest;visits[a.dest]=(visits[a.dest]||0)+1;a.pos=[0,0,2.9];roomPlan(a);return
   }else a.phase='play'
   note(a,a.goal);const [lo,hi]=activities[a.goal];a.left=lo+random()*(hi-lo);a.age=0
 }
 function returnFamily(a){
   a.returning=true;a.phase='familyBack'
   path(a,vestibule[0]);a.queue.push(...vestibule.slice(1),[a.home[0],.17,a.home[1]])
 }
 function startle(a,[x,,z]){
   if(a.controlled||a.room!==-1||a.goal==='splash')return
   a.escapeAngle=Math.atan2(a.pos[0]-x,a.pos[2]-z)
   a.shake=1;a.age=0;a.left=.24;a.goal='splash';a.phase='startled';a.queue=[]
   if(bounce.has(a.id))bounce.leave(a.id)
   note(a,'splash')
 }
 function dart(a){
   a.phase='scamper';a.age=0
   const [x,,z]=a.pos
   let longest=[],distance=0
   for(const turn of [0,.83,-.83,1.57,-1.57,Math.PI]){
     const angle=a.escapeAngle+turn,tx=x+4.6*sin(angle),tz=z+4.6*cos(angle)
     if(abs(tx)>30||abs(tz)>30||solids.waterAt(tx,tz)!=null)continue
     path(a,[tx,0,tz])
     const end=a.queue.at(-1),length=end?dist(a.pos,end):0
     if(length>distance){longest=a.queue;distance=length}
     if(length>3.25)break
   }
   a.queue=longest
 }
 function step(a,dt){
   a.left-=dt;a.age+=dt
   if(a.phase==='startled'){
     const r=bounce.get(a.id)
     if(r){a.pos=r.position.slice();return}
     if(a.left>0)return
     dart(a)
   }
   if(a.phase==='scamper'&&(!a.queue.length||a.age>2.25)){
     if(a.member)returnFamily(a);else plan(a,choose(a))
     return
   }
   if(a.phase==='wait'){if(a.left<=0)plan(a,choose(a));return}
   if(a.phase==='jump'){
    const r=bounce.get(a.id)
    if(r){
     if(a.left<=0&&!r.exit)bounce.leave(a.id)
     a.pos=r.position.slice();a.heading+=dt*.65
    }else if(a.member)returnFamily(a);else plan(a,choose(a))
    return
   }
   if(a.phase==='play'){
    if(a.left>0){
     if(a.goal==='tree'){
      const other=a.partner
      if(!other||other.room!==a.room||dist(other.pos,a.pos)>=3.8){a.partner=null;a.social=false}
      if(a.partner){a.heading=Math.atan2(a.pos[0]-other.pos[0],a.pos[2]-other.pos[2]);a.social=true}
      if(a.age<dt*1.1&&hf.index===a.room&&['toy','tower','arch','perch'].includes(a.spot)){
       const prompt=hf.action(a.room,a.pos[0],a.pos[2]);if(prompt?.label.startsWith('Play'))prompt.run()
      }
     }
     if(a.goal==='swim'){a.pos[2]+=sin(a.age*1.7)*dt*.72;a.heading=sin(a.age*2)}
     else if(a.goal==='social'||a.goal==='splash')a.heading+=sin(time*4)*dt*2
     return
    }
    if(a.room>=0){a.phase='outward';path(a,[0,0,3.05])}
    else if(a.goal==='swim'){a.phase='shore';a.queue=[[3.95,terrain.pool.water-catSwimDraft,a.pos[2]],[5,.08,a.pos[2]]]}
    else if(a.goal==='indoor'){a.phase='fromHouse';a.queue=vestibule.slice().reverse()}
    else plan(a,choose(a))
    return
   }
   if(!a.queue.length){arrive(a);return}
   const p=a.pos,q=a.queue[0]
   if(abs(p[0])<.65&&abs(p[2]-4.7)<1.18&&abs(q[0])<.65&&!behind()?.petDoor?.()&&behind()?.sports)return
   const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],d=hypot(x,y,z)
   const f=min(1,dt*(a.phase==='scamper'?5.1:a.room>=0?1.25:a.pace)/max(.00001,d))
   a.pos=[p[0]+x*f,p[1]+y*f,p[2]+z*f]
   if(abs(x)+abs(z)>.005)a.heading=Math.atan2(-x,-z)
   if(f>=1)a.queue.shift()
   if(a.room>=0){
     const [u,v]=hf.constrain(a.room,a.pos[0],a.pos[2],.17)
     if(hypot(u-a.pos[0],v-a.pos[2])>.01){
       a.pos=[u,0,v]; if(a.phase==='outward')path(a,[0,0,3.05]);else roomPlan(a)
     }
   }
 }
 function draw(a,dt,selected=false){
   const visible=a.room===hf.index
   const show=visible&&(selected||!a.controlled)
   if(!show){a.root.visible=false;return}
   if(!a.member&&a.root.parent!==hf.scene)hf.scene.add(a.root)
   const p=a.pos,moving=a.queue.length>0,play=a.phase==='play',rest=play&&(a.goal==='rest'||a.goal==='tree'&&!a.social&&!['tower','toy','arch'].includes(a.spot))
   const dance=play&&!rest&&['tree','social','indoor','yarn'].includes(a.goal)
   const speed=moving?(a.phase==='scamper'?5.1:a.pace):0, rider=bounce.get(a.id)
   if(a.shadow){
     a.shadow.visible=!a.swimming&&!rider&&!(moving&&a.species==="bird")&&p[1]<.5
     a.shadow.scale.set(.72,1,1.13)
   }
   const yaw=a.heading+sin(46*time)*a.shake*.34
   const lift=(a.phase==='startled'?.34*sin(Math.PI*min(1,a.age/.24)):0)+(dance?.07:0)*abs(sin(6*time))+(moving&&a.species==='bird'?.18+.15*sin(time*4):0)
   a.root.position.set(p[0],p[1]+lift,p[2]);a.root.visible=true;a.root.rotation.y=yaw+(a.cat?0:Math.PI)
   if(a.cat)a.rig.pose({yaw,velocity:[-sin(yaw)*speed,rider?.velocity[1]||0,-cos(yaw)*speed],gait:a.swimming?'swim':moving?'walk':rider?'airborne':'idle',grounded:!rider,swimPhase:time*6,swimEffort:.66,behavior:{nap:rest?1:0,inspect:a.shake,look:sin(time*1.5),swipe:dance?time%1:0,action:a.goal,phase:min(1,a.age/(a.age+max(0,a.left)||1)),yarn:a.goal==='yarn'&&play?1:0,load:rider?.phase==='compress'?.7:0}},dt)
   else{Object.assign(a.rig,{speed,altitude:lift+(rider?.height||0),swimming:a.swimming});a.rig.animate(dt,time)}
 }
 function attendance(a){
   if(a.present===a.room)return
   present.get(a.present)?.delete(a)
   if(a.partner?.partner===a){a.partner.partner=null;a.partner.social=false}
   a.partner=null;a.social=false;a.present=a.room
   if(a.room<0)return
   if(!present.has(a.room))present.set(a.room,new Set())
   const guests=present.get(a.room)
   for(const b of guests)if(!b.partner){b.partner=a;a.partner=b;break}
   guests.add(a)
 }
 function tick(dt,player){
   time+=dt
   const family=behind()?.sports?.family
   if(family&&family!==nextRoster){
    for(const o of profiles.filter(a=>a.member))bounce.drop(o.id)
    profiles.splice(profiles.findIndex(a=>a.member)<0?profiles.length:profiles.findIndex(a=>a.member))
    for(const m of family){const o=add(m.actor.name,m.i?'kitten':'cat',m.x,m.z,null,m);o.home=[m.x,m.z]}
    nextRoster=family
   }
   if(family&&time>=nextFamily&&bounce.size<4){
    const a=profiles.find(v=>v.member===family[familyCursor])
    if(a?.phase==='family'&&!a.controlled){
     a.member.away=true;a.pos=a.root.position.toArray();a.queue=vestibule.slice().reverse();a.phase='fromHouse';a.goal='garden'
     familyCursor=(familyCursor+1)%family.length;nextFamily=time+47+random()*21
    }
   }
   for(const a of profiles){
    attendance(a);a.controlled=a===player
    if(a.phase==='family'||a.controlled)continue
    const p=a.pos
    const tier=(a.phase==='jump'||a.phase==='scamper'||a.shake||a.swimming)?0:
      a.room!==hf.index?3:a.room>=0?0:state.budget?.tier(a.clock,...p,2)??0
    const period=tier<2?0:tier===2?1/20:1/15
    // Offset initial deadlines without advancing the animal's logical time.
    if(!a.clock.steps)a.first=(a.index%5)*period/5
    const delta=a.clock.advance(dt,tier,a.first||period)
    if(!delta)continue
    a.first=0
    if(a.room>=0&&a.layout!==hf.revision(a.room)){
      a.layout=hf.revision(a.room)
      const [u,v]=hf.constrain(a.room,a.pos[0],a.pos[2],.17)
      a.pos=[u,0,v]
      if(a.phase==='outward')path(a,[0,0,3.05]);else if(a.phase==='inward')roomPlan(a)
    }
    step(a,delta);a.shake=max(0,a.shake-delta)
    a.swimming=a.room<0&&solids.waterAt(a.pos[0],a.pos[2])!=null&&a.pos[1]<.14
    if(a.swimming){water[a.id]+=delta;a.pos[1]=terrain.pool.water-(a.cat?catSwimDraft:.12)}
    attendance(a);draw(a,delta)
   }
 }
 let nextRoster
 return {profiles,tick,draw,homes,plan,roomPlan,behind,participants:()=>profiles.filter(a=>a.room<0&&!a.controlled&&a.phase!=='family'&&!a.swimming&&a.goal!=='splash'&&!a.shake&&a.phase!=='familyBack'&&a.phase!=='fromHouse').map(a=>({
   id:a.id,label:a.id[0].toUpperCase()+a.id.slice(1),position:a.pos,react:origin=>startle(a,origin)
 })),
 snapshot:()=>({time,counts,water,visits,history,actors:profiles.map(a=>({id:a.id,species:a.species,room:a.room,goal:a.goal,phase:a.phase,pos:a.phase==='family'?a.root.position.toArray():a.pos,recent:a.recent}))})}
}
