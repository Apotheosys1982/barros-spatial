import * as T from 'three'
import {V,mesh,arc,group} from './kit.js'
import decal from './kinetic/fracture.webp'
const roles=['Echo','Skip','Bell','Surge','Halo','Glint','Drift']
const tempo=[.83,1.12,.67,1.35,.9,1.5,.72]
export async function encounter(scene,bots,world,camera,fx,cue,pain){
 const map=await new T.TextureLoader().loadAsync(decal)
 map.colorSpace=T.SRGBColorSpace
 const crack=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),disk=new T.CircleGeometry(.13,30)
 const hot=new T.MeshBasicMaterial({color:new T.Color(4,.7,.11)}),cold=new T.MeshBasicMaterial({color:new T.Color(.25,3.2,5)})
 const tail=new T.MeshBasicMaterial({color:0xff7844,transparent:true,opacity:.51,depthWrite:false,blending:T.AdditiveBlending})
 const streak=new T.SphereGeometry(1,8,6)
 const pool=Array.from({length:10},()=>{
  const o=group(scene);o.visible=false
  mesh(o,streak,hot).scale.set(.043,.043,.13)
  mesh(o,streak,tail,0,0,-.25).scale.set(.064,.064,.35)
  return {o,v:V(),life:0}
 })
 const trace=[]
 let time=0,lock=0,rest=0,signal=0,event='',stage=-1,level=1,hurt=0
 function note(b,s){if(trace.length>=100)trace.shift();trace.push([Math.round(time*1000),b?.i??-1,s])}
 function broadcast(s,b){
  event=s;signal=.42;note(b,s)
  if(s==='offline'){lock=Math.max(lock,.58);rest=.32}
  cue('radio',b?.model.position)
 }
 for(const b of bots){
  const o=b.model
  b.role=roles[b.i]
  b.lens=mesh(o,disk,crack,0,0,.451)
  b.lens.rotation.z=b.i*2
  b.scar=mesh(o,new T.SphereGeometry(.392,12,12,1.16,1.18,.33,.93),crack)
  b.scar.rotation.y=.27
  b.halo=arc(o,cold,0,0,.395,.218,.009,0,4.7)
  b.whip=group(o);b.whip.visible=false
  for(let i=0;i<3;i++)arc(b.whip,i===1?hot:cold,0,0,0,.49+i*.061,.018,0,1.5+i*.4)
  b.whip.rotation.x=.54
 }
 function damage(b,grade){
  b.damage=grade
  b.lens.visible=grade>0;b.scar.visible=grade>1
  b.lens.scale.setScalar(grade===1?.76:1.16)
  if(grade===3){
   b.state='wreck';b.whip.visible=b.halo.visible=false
   b.model.animate(time,false,0);b.model.dark()
  }
 }
 function hit(b,dir,instant=false){
  b.recent=.29;b.wait=Math.max(.5,b.wait+.16)
  if(instant)b.health=0
  else b.health--
  const grade=b.health<=0?3:b.health===1?2:1
  damage(b,grade);note(b,['','damaged','critical','deactivated'][grade])
  fx.sparks(b.model.position.clone().add(V(0,0,.43).applyQuaternion(b.model.quaternion)),dir,true)
  cue('electric',b.model.position)
  if(grade===3){broadcast('offline',b);return true}
  b.state='stagger';b.timer=.24
  if(grade===2)cue('glitch',b.model.position)
  return false
 }
 function reset(){
  time=lock=rest=signal=hurt=0;event='';stage=-1;trace.length=0
  for(const a of pool){a.life=0;a.o.visible=false}
 }
 function configure(b,enabled){
  b.model.rotation.set(0,0,0)
  b.timer=0;b.state=enabled?'idle':'hidden';b.nextFault=0;b.whip.visible=b.halo.visible=false
  damage(b,enabled||!b.model.visible?0:3)
  if(enabled)b.model.animate(0,true,0)
 }
 function shoot(p){
  const a=pool.find(a=>a.life<=0)
  if(!a)return
  a.life=2.7;a.o.visible=true;a.o.position.copy(p);a.o.lookAt(camera.position)
  a.v.copy(camera.position).sub(p).normalize().multiplyScalar([6.2,8.4,10.6][level]);cue('zap',p)
 }
 function harm(){
  if(hurt>0)return
  hurt=.53;pain([5,10,18][level])
 }
 function tick(dt,next,difficulty){
  time+=dt;level=difficulty;signal-=dt;lock-=dt;rest-=dt;hurt-=dt
  if(stage!==next){stage=next;broadcast('phase'+stage);rest=.55}
  for(const b of bots){
   const o=b.model,p=o.position
   if(!b.active||!o.visible)continue
   const t=time*tempo[b.i]+b.i*3,critical=b.damage===2
   const v=camera.position.clone().sub(p);v.y=0;const d=v.length();v.normalize()
   const seen=d<16&&world.obstruct(p.toArray(),camera.position.toArray(),.05)>.99
   b.timer-=dt;b.recent-=dt
   if(b.state==='idle'&&seen){b.state='active';note(b,'activated');cue('ping',p)}
   if(b.state==='active'&&!seen)b.state='idle'
   if(['recover','stagger'].includes(b.state)&&b.timer<=0)b.state=seen?'active':'idle'
   const active=b.state==='active'
   if(active&&rest<=0)b.wait-=dt
   if(active&&b.wait<=0&&lock<=0){
    b.state=d<(b.kind===1?4:3.35)?'plasma':'windup'
    b.timer=b.state==='plasma'?.68:.44
    note(b,b.state);cue('warn',p);signal=.18;lock=[1.27,.89,.68][level]
   }
   const close=b.state==='plasma',charged=close||b.state==='windup'
   if(charged&&b.timer<=0){
    if(seen&&close){cue('plasma',p);if(d<3.65)harm()}
    else if(seen)shoot(p)
    b.state='recover';b.timer=.66;b.wait=[2.65,1.93,1.15][level]+.17*(b.i%3)-.06*Math.min(stage,7)
    note(b,'recover')
   }
   const recoil=b.state==='recover'?Math.max(0,(b.timer-.35)/.31):0
   b.whip.visible=close&&seen
   if(close){
    const f=1-Math.max(0,b.timer/.68)
    b.whip.position.z=.5+f*f*1.25;b.whip.rotation.z=5*f;b.whip.scale.setScalar(.4+f)
   }
   const drift=active?(d>(b.i%3===1?2.5:5.9)?1.19:d<2?-1:0):0
   const speed=(b.kind===1?1.5:b.kind===2?.62:1)*(drift-recoil*1.56)*(critical?.6:1)
   p.y=(b.kind===1?2.14:b.kind===2?1.31:1.61)+.21*Math.sin(t*1.73)+(critical?.08*Math.sin(t*17)-.18:0)
   const goal=p.clone().addScaledVector(v,speed*dt).addScaledVector(V(v.z,0,-v.x),dt*(charged?0:seen?.82:.24)*Math.sin(t)*(b.i%2?-1:1))
   if(!world.contacts(goal.x,goal.y-.36,goal.z,.72,.56).length&&(b.z>1?goal.z>4.9:goal.z<.22))p.copy(goal)
   o.lookAt(camera.position)
   o.rotateZ(.13*Math.sin(t*2)+Math.max(0,b.recent)*Math.sin(t*33)+b.damage*.097*Math.sin(t*9))
   const flicker=b.damage>0&&Math.sin(t*28)>(critical?.07:.68)
   o.animate(t,true,charged?1:Math.max(0,b.recent*2.4),flicker,critical)
   b.halo.visible=signal>0||charged;b.halo.rotation.z=time*5
   if(critical&&time>b.nextFault){
    fx.sparks(p.clone().add(V(.24,.12,.26).applyQuaternion(o.quaternion)),v,true);cue('glitch',p)
    b.nextFault=time+.65+.08*b.i
   }
  }
  for(const a of pool)if(a.life>0){
   const p=a.o.position,from=p.clone()
   p.addScaledVector(a.v,dt);a.life-=dt
   if(world.obstruct(from.toArray(),p.toArray(),.04)<1)a.life=0
   if(a.life>0&&new T.Line3(from,p).closestPointToPoint(camera.position,true,V()).distanceTo(camera.position)<.47){harm();a.life=0}
   a.o.visible=a.life>0
  }
 }
 return {reset,configure,hit,tick,trace,shoot,stats:()=>({event,plasma:pool.filter(a=>a.life>0).length,states:bots.map(b=>b.state),damage:bots.map(b=>b.damage)})}
}
