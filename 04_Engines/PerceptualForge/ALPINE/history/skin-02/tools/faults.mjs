import {runner,start,step,anchors} from '../src/state.js'
import {solve} from '../src/kinematics.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
let seed=82
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const report={seed,flights:0,restarts:0,duplicateAttempts:0,restores:0,ticks:0,maxContactError:0,maxSpeed:0}
for(let run=0;run<16;run++){
 const a=runner(start('gates',run,['Groomed','Powder','Rippled','Packed'][run%4]))
 const b=runner(a.state),received=new Set()
 for(let k=0;k<2100&&!a.state.complete;k++){
  const input={steer:run===0?1:Math.sin(k/25),jump:random()<.026,brake:random()<.03,tuck:random()<.25}
  const delay=k%4===0?step*8:step*3
  a.advance(delay,input)
  b.advance(delay,input)
  assert.deepEqual(a.state,b.state)
  const events=a.drain()
  assert.deepEqual(b.drain(),events)
  const q=a.state
  for(const e of events){
   assert(!received.has(e.id));received.add(e.id)
   if(e.name==='JumpStarted')report.flights++
   if(e.name==='RecoveryInitiated')report.restarts++
   // Simulate two duplicate presentation callbacks. These snapshots and event payloads have no state writer.
   for(let j=0;j<2;j++){e.tick=-1;a.state.score=1000;report.duplicateAttempts++}
  }
  assert.deepEqual(a.state,q)
  assert(Math.abs(q.x)<=12&&Math.abs(q.camera)<=.174)
  const p=solve(q),r=anchors(q)
  report.maxContactError=Math.max(report.maxContactError,Math.abs(Math.min(p.RailA.z,p.RailB.z)-q.height))
  report.maxSpeed=Math.max(report.maxSpeed,q.v)
  assert.equal(r.contact===null,q.height>0)
  if(k%155===0&&!q.complete){
   const s=b.serialize();b.suspend();b.advance(.13,{steer:-1,jump:true});b.restore(s);b.resume();report.restores++
  }
 }
 assert(a.state.complete);report.ticks+=a.state.ticks
 assert.equal([...received].length,a.state.seq)
}
assert(report.restarts>0&&report.flights>0&&report.maxContactError<.00001)
writeFileSync('proof/faults.json',JSON.stringify(report,null,2));console.log(report)
