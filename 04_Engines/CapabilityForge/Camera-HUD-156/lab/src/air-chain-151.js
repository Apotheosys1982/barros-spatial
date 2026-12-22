import {padNames} from './swipe.js'
const circle=2*Math.PI
const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
// Immutable scalar fields so the replay timeline's shallow snapshots stay valid.
// Rotations run in order. Grabs have their own lane and can overlap a rotation.
export function controlAir(q,code){
 if(!q.padAir){
  q.padAir=true;q.padLip=-1
  q.spinBase=q.rotation;q.flipBase=q.flipAngle
  q.rolls='';q.holds='';q.roll=q.hold=0
  q.rollAge=q.holdAge=0;q.padPoints=0;q.tooLate=false;q.padMoves=''
  q.lastSpin=q.lastFlip=0;q.lastGrip=''
  // If taking over mid-assisted rotation, keep the current angles continuous.
  q.settleSpin=Math.round(q.rotation/circle)*circle
  q.settleFlip=Math.round(q.flipAngle/circle)*circle
  q.blendTicks=q.rotation||q.flipAngle?10:0
  q.startSpin=q.rotation;q.startFlip=q.flipAngle
  q.startGrip=q.grab;q.startHand=q.grabbing
  q.turns=q.flip=0;q.grabbing='';q.manual=true
 }
 if(!code)return
 const move=code===1?2:code
 const lane=move<6?'rolls':'holds'
 if(q[lane].length<16)q[lane]+=move
}
export function flyChain(q,left,event){
 const complete=(code,points)=>{
  q.padMoves+=code;q.padPoints+=points
  event('TrickCompleted',{code,label:padNames[code],points})
 }
 if(q.blendTicks){
  q.blendTicks=Math.min(q.blendTicks,Math.max(0,left-1))
  const t=ease(1- --q.blendTicks/10)
  q.spinBase=q.startSpin+(q.settleSpin-q.startSpin)*t
  q.flipBase=q.startFlip+(q.settleFlip-q.startFlip)*t
 }
 if(!q.roll&&q.rolls&&left>=30){
  q.roll=+q.rolls[0];q.rolls=q.rolls.slice(1);q.rollAge=0
  q.rollSpan=Math.min(left-3,q.roll<4?60:54)
  event('TrickStarted',{code:q.roll,label:padNames[q.roll]})
 }
 q.rotation=q.spinBase;q.flipAngle=q.flipBase
 if(q.roll){
  // Compress the outstanding portion when another trick arrives. Keep the
  // phase monotone, even for reversals and multiple inputs in one display frame.
  const remaining=q.rollSpan-q.rollAge
  const budget=Math.max(1,left-3)
  const reserve=Math.min(q.rolls.length,Math.max(0,Math.floor((budget-.60*remaining)/30)))
  q.rollAge+=Math.max(1,remaining/Math.max(1,budget-30*reserve))
  const angle=circle*ease(q.rollAge/q.rollSpan)
  if(q.roll<4){q.flip=q.roll===2?1:-1;q.flipAngle+=q.flip*angle}
  else{q.turns=q.roll===5?1:-1;q.rotation+=q.turns*angle}
  if(q.rollAge>=q.rollSpan-1e-6){
   if(q.roll<4){q.lastFlip=q.flip;q.flip=0}
   else{q.lastSpin=q.turns;q.turns=0}
   q.spinBase=q.rotation;q.flipBase=q.flipAngle
   complete(q.roll,q.roll<4?450:360);q.roll=0
  }
 }
 if(q.startGrip>0){
  q.startGrip=Math.max(0,q.startGrip-.15)
  q.grab=q.startGrip;q.grabbing=q.startHand
 }else{
  if(!q.hold&&q.holds&&left>=14){
   q.hold=+q.holds[0];q.holds=q.holds.slice(1);q.holdAge=0
   q.holdSpan=Math.min(66,left-2)
   event('TrickStarted',{code:q.hold,label:padNames[q.hold]})
  }
  if(q.hold){
   const age=++q.holdAge
   if(q.holds)q.holdSpan=Math.min(q.holdSpan,Math.max(20,age+8))
   const edge=Math.min(12,Math.floor(q.holdSpan*.4))
   q.grabbing=padNames[q.hold]
   q.grab=ease(age/edge)*ease((q.holdSpan-age)/edge)
   if(age===edge){q.lastGrip=q.grabbing;complete(q.hold,100)}
   if(age>=q.holdSpan){q.hold=0;q.grabbing=''}
  }else q.grabbing=''
 }
 if((!q.roll&&q.rolls&&left<30)||(!q.hold&&q.holds&&left<14)){
  q.tooLate=true
 }
 q.phase=[padNames[q.roll],q.grabbing].filter(Boolean).join(' + ')||(left<=30?'Landing':q.flight<.1?'Takeoff':'Flight')
}
