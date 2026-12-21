import {start,tick} from '../src/state.js'
import {lips} from '../src/route.js'
import {solve} from '../src/kinematics.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
// Send brief pulses approaching each jump. Confirm manual overrides while steering.
const series=[]
for(const assist of [true,false])for(let k=0;k<24;k++){
 const q=start('gates',k,'Mountain'),fired=[],landings=[]
 let minFlight=1e9
 while(!q.complete&&q.ticks<5000){
  const i=lips.findIndex((s,i)=>!fired[i]&&s-q.s<=10)
  const spin=i<0?0:(i%2?-1:1)
  if(i>=0)fired[i]=true
  tick(q,{steer:.65*Math.sin(q.ticks*.009+k),tuck:(q.ticks+k*29)%265<k*11,assist,spin,grab:i>=0?(k%2?"Indy":"Weddle"):false},e=>{
   if(e.name==='LandingCompleted'){
    assert.equal(e.turns,e.lip%2?-1:1)
    assert.equal(e.points,460);assert.equal(e.grabName,k%2?"Indy":"Weddle")
    assert(e.peak>1&&e.seconds>.8)
    minFlight=Math.min(minFlight,e.seconds)
    landings.push(e.lip)
   }
  })
  if(q.height)solve(q)
 }
 assert(q.complete)
 assert.deepEqual(landings,[0,1,2,3])
 series.push({k,assist,minFlight,style:q.style})
}
writeFileSync('proof/trick-inputs.json',JSON.stringify(series,null,2))
console.log(series.length,'manual runs')
