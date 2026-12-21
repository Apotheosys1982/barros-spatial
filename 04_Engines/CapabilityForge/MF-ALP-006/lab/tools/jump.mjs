import {start,runner,tick,step} from '../src/state.js'
import {solve} from '../src/kinematics.js'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const tests=[]
for(const steer of [-1,0,1])for(const tuck of [false,true])for(const hold of [false,true]){
 const q=start()
 for(let i=0;i<165;i++)tick(q,{steer,tuck})
 const events=[],sample=[],test={steer,tuck,hold,events,sample};tests.push(test)
 let prev,peak=0,low=99,drop
 for(let t=0;t<=260;t++){
  if(t)tick(q,{jump:hold||t===1,steer:t<16?steer:-steer,tuck},e=>events.push([e.name,t]))
  const p=solve(q)
  if(t===16)assert(q.requested===-steer)
  if(prev)for(const k in p)peak=Math.max(peak,p[k].distanceTo(prev[k]))
  prev=p
  if(t<44)assert(q.height===0)
  const contact=Math.min(p.RailA.z,p.RailB.z)
  assert(Math.abs(contact-q.height)<1e-6)
  if(q.height)low=Math.min(low,p.Tail.z,p.Nose.z)
  if([0,28,43,44,95,145,146,160,202].includes(t))sample.push({t,phase:q.phase,hip:p.Pelvis.z,head:p.Head.z,height:q.height,span:p.LeftWrist.distanceTo(p.RightWrist)})
  if(t===18){
   const a=runner({...q}),b=runner()
   b.restore(a.serialize());b.resume()
   for(let i=0;i<200;i++){a.advance(step,{steer});b.advance(step,{steer});assert.deepEqual(a.state,b.state)}
  }
 }
 assert.deepEqual(events.filter(([n])=>n.includes('Jump')||n==='LandingCompleted'),[['JumpPreparation',1],['JumpStarted',44],['LandingCompleted',146]])
 const [stand,dip,pop,lift,apex,reach,contact,absorb,end]=sample
 assert(stand.hip-dip.hip>.06&&pop.hip-dip.hip>.24&&apex.height>.96&&reach.hip-reach.height>apex.hip-apex.height)
 assert(contact.hip-absorb.hip>.17&&end.hip>absorb.hip&&low>0)
 assert(peak<.11,JSON.stringify({steer,tuck,hold,peak}))
 Object.assign(test,{peakStep:peak,lowFlight:low})
}
writeFileSync('proof/jump.json',JSON.stringify(tests,null,2))
console.log('Passed',tests.length,'jump cases',tests[4].sample)
