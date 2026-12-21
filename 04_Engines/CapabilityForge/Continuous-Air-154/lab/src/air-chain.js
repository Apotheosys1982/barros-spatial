import {spin as advanceSpin} from './spin.js'
import {padNames} from './swipe.js'
import * as old from './air-chain-151.js'
const TAU=2*Math.PI
const clamp=x=>Math.max(0,Math.min(1,x))
const ease=t=>{t=clamp(t);return t*t*(3-2*t)}
// Ease into and out of a steady angular velocity. No speed boost on a second input.
function progress(t){
 const r=.22,u=clamp(t)
 return (u<r?u*u/(2*r):u>1-r?1-r-(1-u)**2/(2*r):u-r/2)/(1-r)
}
const axis=code=>code<4?'pitch':code<6?'yaw':'hand'
const sign=code=>code===3||code===4?-1:1
const empty=()=>({code:0,next:0,ready:0,last:-999,base:0,until:0})
// Timeline checkpoints copy the state shallowly. Replace each channel instead of
// mutating it. The old controller only runs for unmarked tapes or saved flights.
export function controlAir(q,code,legacy=false,slide=false){
 if(q.padAir?!q.layers:legacy)return old.controlAir(q,code)
 if(!q.padAir){
  q.padAir=true;q.padLip=-1;q.padPoints=0;q.padMoves='';q.tooLate=false
  q.lastSpin=q.lastFlip=0;q.lastGrip='';q.manual=true
  q.layers={pitch:empty(),yaw:empty(),hand:empty()}
  q.setupEnd=q.ticks+10
  // Preserve an assisted trick already in motion when the user adds a grab.
  q.autoYaw=q.rotation?q.turns:0
  if(q.revision>=10&&q.autoYaw){
   // A pad grab during keyboard-driven yaw must inherit the current arc.
   const target=q.autoYaw,pos=q.rotation/TAU,velocity=target/((1-q.spinAt)*(q.hang-1))
   q.layers.yaw={...empty(),target,pos,velocity,start:velocity,rate:velocity,
    crossed:0,age:1,ramp:1,code:target>0?5:4,end:q.ticks+q.hang-(q.jumpTick-43)+1}
   q.autoYaw=0
  }
  q.autoPitch=q.flipAngle?q.flip:0
  q.autoHand=q.grab?q.grabbing:''
  q.turns=q.flip=0;q.grabbing=''
 }
 if(!code)return
 if(q.revision>=9){q.manualStyle=true;q.routine=null}
 const move=code===1?2:code
 const name=axis(move),a=q.layers[name]
 // A change of axis always gets through. Guard against thumb wobble on the
 // same axis and keep only one intentional follow-up for each motion.
 if(a.next||q.ticks-a.last<(slide?26:16))return
 if(name==='hand'&&a.code===move)return
 q.layers={...q.layers,[name]:{...a,next:move,ready:Math.max(q.setupEnd,q.ticks+5),last:q.ticks}}
}
function advance(q,name,left,event){
 const a={...q.layers[name]},hand=name==='hand',yaw=name==='yaw'
 const auto=hand?q.autoHand:yaw?q.autoYaw:q.autoPitch
 if(auto){
  const f=q.flight
  if(hand){
   q.grabbing=auto
   q.grab=ease((f-q.grabAt)/Math.min(.23,.62-q.grabAt))*(1-ease((f-.63)/.22))
   if(f<.85)return a
   q.autoHand='';q.grabbing='';q.lastGrip=auto
  }else{
   const start=yaw?q.spinAt:q.flipAt,end=yaw?.945:.87
   q[yaw?'turns':'flip']=auto
   q[yaw?'rotation':'flipAngle']=auto*TAU*ease((f-start)/(end-start))
   if(f<end)return a
   a.base=auto*TAU
   if(yaw){q.autoYaw=0;q.lastSpin=auto}else{q.autoPitch=0;q.lastFlip=auto}
  }
  const code=hand?(padNames.indexOf(auto)):yaw?(auto>0?5:4):(auto>0?2:3)
  finish(q,code,event,hand?100:yaw?Math.abs(auto)*360:450)
 }
 if(!a.code&&a.next&&q.ticks>=Math.max(a.ready,a.until)){
  // Set timing once, from this flight. Never retime a running channel.
  const flat=q.rampId<0,room=left-(flat?5:10)
  const minimum=hand?32:flat?58:76
  if(room>=minimum){
   a.code=a.next;a.age=0;a.scored=false
   const ideal=hand?Math.round(q.hang*.59):Math.round(q.hang*(yaw?.68:.72))
   a.span=a.autoSpan||Math.min(room,Math.max(minimum,Math.min(ideal,hand?136:yaw?156:168)))
   a.autoSpan=0
   event('TrickStarted',{code:a.code,label:padNames[a.code],span:a.span})
  }else if(q.padLip>=0&&q.s<q.launchS+48){
   // An early hop may carry into a much longer ramp arc. Hold the request for the lip.
   return a
  }else q.tooLate=true
  a.next=0
 }
 if(!hand){
  q[yaw?'rotation':'flipAngle']=a.base
  q[yaw?'turns':'flip']=0
 }else q.grabbing=''
 if(!a.code)return a
 const age=++a.age,dir=sign(a.code)
 if(hand){
  const edge=Math.min(28,Math.round(a.span*.31))
  q.grabbing=padNames[a.code]
  q.grab=ease(age/edge)*ease((a.span-age)/edge)
  if(age===edge){q.lastGrip=q.grabbing;finish(q,a.code,event,100)}
 }else{
  q[yaw?'turns':'flip']=dir
  q[yaw?'rotation':'flipAngle']=a.base+dir*TAU*progress(age/a.span)
 }
 if(age>=a.span){
  if(!hand){
   a.base+=dir*TAU
   if(yaw)q.lastSpin=dir
   else q.lastFlip=dir
   finish(q,a.code,event,yaw?360:450)
  }else q.grabbing=''
  a.code=0;a.until=q.ticks+(hand?9:6)
 }
 return a
}
function finish(q,code,event,points){
 q.padMoves+=code;q.padPoints+=points
 event('TrickCompleted',{code,label:padNames[code],points})
}
export function flyChain(q,left,event){
 if(!q.layers)return old.flyChain(q,left,event)
 const pitch=advance(q,'pitch',left,event)
 const yaw=q.revision>=10&&!q.autoYaw?advanceSpin(q,left,event,finish):advance(q,'yaw',left,event)
 const hand=advance(q,'hand',left,event)
 q.layers={pitch,yaw,hand}
 const flip=q.flip>0?'Front flip':q.flip<0?'Backflip':''
 const spin=q.turns?(q.turns<0?'↶ ':'↷ ')+Math.abs(q.turns)*360+'°':''
 q.phase=[flip,spin,q.grabbing].filter(Boolean).join(' + ')||(left<=24?'Landing':q.flight<.1?'Takeoff':'Flight')
}

// Wait for intent at the lip. Once a player takes over, only motions already
// under way finish. Yaw remains one arc through contact from revision 10.
export function rampStyle(q,u,elapsed,emit){
 if(q.revision<9||q.rampId<0)return
 if(q.padAir){
  const key=[u.spin<0?4:u.spin>0?5:0,u.flip<0?3:u.flip>0?2:0,padNames.indexOf(u.grab)]
  for(const code of key)if(code>0&&!q.heldStyle?.includes(code))controlAir(q,code)
  q.heldStyle=key
 }
 if(u.assist===false||q.manualStyle||elapsed<17)return
 if(!q.padAir&&(q.turns||q.flip||q.grabbing))return
 const room=q.hang-elapsed+1-12
 if(room<76)return
 if(elapsed===17){
  controlAir(q,0)
  const count=Math.max(1,Math.min(5,Math.floor((room+6)/97)))
  const span=Math.min(151,Math.floor((room-6*(count-1))/count))
  const id=q.rampId,extra=[0,8,0,3,6,0,9,2,7,8][id%10]
  q.routine={count,span,spin:id%2?4:5,extra:room>=122?extra:0}
  q.setupEnd=q.ticks
 }
 if(!q.routine)return
 const {count,span,spin,extra}=q.routine
 const yaw=q.layers.yaw
 if(q.revision>=10&&count&&!yaw.code){
  q.layers={...q.layers,yaw:{...yaw,next:spin,ready:q.ticks,count}}
  q.routine={...q.routine,count:0}
 }else if(q.revision<10&&count&&!yaw.code&&q.ticks>=yaw.until){
  q.layers={...q.layers,yaw:{...yaw,next:spin,ready:q.ticks,autoSpan:span}}
  q.routine={...q.routine,count:count-1}
 }
 if(extra&&elapsed===Math.round(.32*q.hang)){
  const name=axis(extra)
  q.layers={...q.layers,[name]:{...q.layers[name],next:extra,ready:q.ticks}}
 }
}
