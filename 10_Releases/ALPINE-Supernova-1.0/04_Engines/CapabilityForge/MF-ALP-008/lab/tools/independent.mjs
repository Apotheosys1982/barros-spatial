import {append,timeline} from '../../../../ReplayForge/timeline.mjs'
import {attachment} from '../../../../MotionForge/attachments.mjs'
import {gripFor} from '../src/grips.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
// Two-axis cargo lift, integer accelerations per tick. Independent closed-form oracle.
const inputs=[],hz=24,ticks=480
for(let t=1;t<=ticks;t++)append(inputs,t,t>120?-1:2,t>240?1:0)
assert.equal(inputs.length,3)
const lift=timeline({inputs,hz,ticks,initial:{position:0,velocity:0,door:0},step(q,[,a,open],emit){
 q.velocity+=a;q.position+=q.velocity
 q.door=Math.min(12,q.door+open)
 if(q.door===1)emit?.({event:'door'})
}})
const tri=x=>x*(x+1)/2
for(let i=0;i<=480;i++){
 const t=i*73%481
 const s=lift.at(t)
 assert.deepEqual(s,{position:2*tri(t)-3*tri(Math.max(0,t-120)),velocity:2*t-3*Math.max(0,t-120),door:Math.min(12,Math.max(0,t-240))})
 s.position=-1
}
assert.deepEqual(lift.events,[{event:'door',tick:241}])
assert.throws(()=>append(inputs,241,0,0))
assert.throws(()=>timeline({inputs:[[1],[3],[2]],ticks,hz}))
const cases=[]
for(const stance of ['regular','goofy'])for(const grabbing of ['Indy','Weddle']){
 const aim=gripFor({stance,grabbing})
 assert.equal(aim.hand,(stance==='regular')===(grabbing==='Weddle')?'Left':'Right')
 assert.notEqual(aim.hand,aim.balance)
 assert.equal(Math.sign(aim.local[0]),stance==='regular'?1:-1)
 assert(Math.abs(aim.local[1])<.27)
 cases.push({stance,grabbing,...aim})
}
assert.throws(()=>attachment('regular','trail','heel',.26,.54,-.32,.01))
writeFileSync('proof/reuse.json',JSON.stringify({lift:{randomQueries:481,ticks,hz,inputs,events:lift.events},semanticTargets:cases},null,2))
