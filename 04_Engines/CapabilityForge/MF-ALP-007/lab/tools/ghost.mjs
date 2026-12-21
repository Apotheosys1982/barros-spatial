import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {start,tick,gatesFor} from '../src/state.js'
import {race,raceTime,personalBest} from '../src/ghost.js'
import {bearing,center} from '../src/route.js'
const storage=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}})
const results=[]
for(const course of ['kestrel','ridge']){
 assert.equal(personalBest(course),null)
 const q=start('gates',0,'Mountain',course),session=race(q)
 const states=[]
 while(!q.complete&&q.ticks<7200){
  const g=gatesFor(q)[q.gate]
  const u={steer:g?(g.x-q.x)*.22-q.heading*1.45:0,grab:q.ticks===410?'Indy':'',tuck:q.ticks%800<122,brake:q.ticks>115&&q.ticks<139}
  if(q.ticks===1443)q.surface='Groomed'
  tick(q,u);session.step(q,u)
  states.push({...q})
 }
 assert(q.complete)
 assert.equal(session.finish(q),'First ghost saved')
 const prior=personalBest(course)
 assert.equal(prior.time,raceTime(q))
 const z=start('gates',2,'Mountain',course)
 let replay=race(z)
 let matches=0
 while(!z.complete&&z.ticks<7000){
  const u={steer:0}
  tick(z,u);replay.step(z,u)
  if(z.ticks===1234)replay=race(z,JSON.parse(JSON.stringify(replay.checkpoint())))
  assert.deepEqual(replay.ghost,states[Math.min(z.ticks,states.length)-1])
  matches++
 }
 assert(z.complete&&raceTime(z)>prior.time)
 replay.finish(z)
 assert.deepEqual(prior,personalBest(course))
 const clean=start('gates',3,'Mountain',course),fast=race(clean)
 while(!clean.complete&&clean.ticks<7200){
  const g=gatesFor(clean)[clean.gate],u={tuck:true,steer:g?(g.x-clean.x)*.22-clean.heading*1.45:0}
  tick(clean,u);fast.step(clean,u)
 }
 assert(clean.complete&&clean.score===gatesFor(clean).length)
 assert(fast.finish(clean).includes('New best'))
 assert.equal(personalBest(course).ticks,clean.ticks)
 const route=Array.from({length:460},(_,s)=>({yaw:bearing(s,course),x:center(s,course)}))
 results.push({course,first:prior.time,firstScore:q.score,replayMatches:matches,slower:raceTime(z),faster:raceTime(clean),gates:clean.score,
  span:Math.max(...route.map(p=>p.x))-Math.min(...route.map(p=>p.x)),maxDegrees:Math.max(...route.map(p=>Math.abs(p.yaw)))*180/Math.PI})
}
assert.equal(storage.size,2)
assert(results[1].maxDegrees>results[0].maxDegrees*2)
console.log(results)
writeFileSync('proof/ghost.json',JSON.stringify(results,null,2))
