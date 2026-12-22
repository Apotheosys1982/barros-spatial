// Signed revolutions at 120 Hz. Only touchdown and explicit direction changes
// end a run. A new request changes the destination without resetting velocity.
const sign=code=>code===4?-1:1
const TAU=2*Math.PI
export function spin(q,left,event,finish){
 const a={...q.layers.yaw}
 if(!a.code){a.pos=0;a.velocity=0;a.target=0;a.crossed=0}
 const request=a.next&&q.ticks>=a.ready?a.next:0
 if(!a.code&&!request)return a
 if(!a.code&&left<(q.rampId<0?63:86)){
  if(q.padLip<0||q.s>=q.launchS+48){a.next=0;q.tooLate=true}
  return a
 }
 const carry=a.code&&a.end!==q.ticks+left
 if(request||carry){
  const code=request||a.code,dir=sign(code)
  const change=a.code&&a.code!==code
  const ramp=Math.max(1,Math.min(26,Math.floor(left*.22)))
  // Linear velocity ramp sampled at midpoints. Its integral plus the cruise
  // must equal the remaining arc exactly, including on a carried ramp hop.
  let target=change?a.crossed+dir:a.target+dir*(request?(a.count||1):0)
  if(carry&&Math.abs(target-a.pos)<left/175)
   target+=dir*Math.floor((left-Math.abs(target-a.pos)*120)/120)
  const rate=(target-a.pos-a.velocity*ramp/2)/(left-ramp/2)
  if(!a.code||carry||Math.abs(rate)<=1/78){
   a.code=code;a.target=target;a.start=a.velocity;a.rate=rate
   a.ramp=ramp;a.age=0;a.span=left;a.end=q.ticks+left
   if(request)event('TrickStarted',{code,label:dir<0?'↶ 360°':'↷ 360°',span:left})
  }else q.tooLate=true
  a.next=0;a.count=0
 }
 const t=Math.min(1,(a.age+0.5)/a.ramp)
 a.age++
 a.velocity=a.start+(a.rate-a.start)*t
 a.pos=left===1?a.target:a.pos+a.velocity
 q.rotation=TAU*a.pos
 q.turns=sign(a.code)*Math.abs(a.target-a.crossed)
 if(sign(a.code)*(a.pos-a.crossed)>=1-1e-9){
  a.crossed+=sign(a.code)
  q.lastSpin=a.crossed
  finish(q,a.code,event,360)
 }
 return a
}
