import R from '@dimforge/rapier3d-compat'
const init=R.init()
export async function wreckage(shapes,sound,limit=7){
 await init
 const world=new R.World({x:0,y:-10,z:0}),active=new Map()
 world.timestep=1/60
 const fixed=([x,y,z,w,h,d])=>world.createCollider(R.ColliderDesc.cuboid(w*.5,h*.5,d*.5).setTranslation(x,y,z).setFriction(.85))
 fixed([0,-.25,-80,90,.5,240])
 for(const args of shapes)fixed(args)
 let gate,lag=0,ticks=0,nudges=0,bounces=0
 function door(args){if(gate)world.removeCollider(gate,true);gate=args?fixed(args):null}
 function spawn(b,saved){
  if(active.has(b.i)||active.size>=limit)return
  const o=b.model,p=saved?.p||o.position,q=saved?.q||o.quaternion
  const body=world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation(q)
   .setLinearDamping(.76).setAngularDamping(2.05).setCcdEnabled(true).setCanSleep(true))
  world.createCollider(R.ColliderDesc.roundCuboid(.338,.28,.245,.128).setFriction(.8).setRestitution(.32).setMass(1),body)
  if(saved){o.position.copy(p);o.quaternion.copy(q);body.setLinvel(saved.v,true);body.setAngvel(saved.w,true);if(saved.sleep)body.sleep()}
  else{
   body.setLinvel({x:.45*Math.sin(7+b.i*2),y:.36,z:-.31},true)
   body.setAngvel({x:2.5+b.i*.28,y:1.44,z:b.i%2?-2:2},true)
   sound('collapse',p)
  }
  active.set(b.i,{o,body,next:0})
 }
 function step(dt,player){
  if(!active.size)return
  lag+=Math.min(dt,.1)
  while(lag+1e-8>=1/60){
   lag-=1/60;ticks++
   for(const item of active.values()){
    const {body}=item,p=body.translation()
    const dx=p.x-player[0],dz=p.z-player[2],d=Math.hypot(dx,dz)
    if(d<.82&&p.y>player[1]-.12&&p.y<player[1]+1.84&&ticks>=item.next){
     const scale=1.62/Math.max(.03,d)
     body.applyImpulse({x:d<.03?1.6:dx*scale,y:.28,z:dz*scale},true)
     body.applyTorqueImpulse({x:dz*.12,y:.04,z:-dx*.12},true)
     item.next=ticks+16;nudges++;sound('nudge',p)
    }
    item.v=body.linvel().y
   }
   world.step()
   for(const {o,body,v} of active.values()){
    o.position.copy(body.translation());o.quaternion.copy(body.rotation())
    if(v< -1.25&&body.linvel().y>v*.15){sound('clang',o.position);bounces++}
   }
  }
 }
 function dump(){return [...active].map(([i,{body:b}])=>({i,p:{...b.translation()},q:{...b.rotation()},v:{...b.linvel()},w:{...b.angvel()},sleep:b.isSleeping()}))}
 function clear(){for(const a of active.values())world.removeRigidBody(a.body);active.clear();lag=ticks=nudges=bounces=0}
 return {step,spawn,door,dump,clear,free:()=>world.free(),stats:()=>({wrecks:active.size,sleeping:[...active.values()].filter(x=>x.body.isSleeping()).length,nudges,bounces})}
}
