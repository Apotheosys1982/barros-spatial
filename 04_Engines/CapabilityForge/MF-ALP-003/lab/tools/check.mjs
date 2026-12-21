import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {step,runner,tick,start,reversal,gates,anchors,surfaces} from '../src/state.js'
const out={}
const q=start(),rows=[]
for(let i=0;i<1200;i++){
 tick(q,{steer:reversal(i*step)})
 if(i%120===119)rows.push({...q})
 const a=anchors(q)
 assert.ok(Math.abs(Math.hypot(a.left[0]-a.right[0],a.left[2]-a.right[2])-.54)<1e-8)
}
assert(rows[2].x<0&&rows[2].heading<-.35&&rows[6].heading>.35&&Math.abs(rows[9].yaw)<.01)
assert(rows.every(q=>Math.abs(q.camera)<.18))
out.reversal=rows
out.interrupt=[]
for(const dir of [-1,1])for(const tuck of [false,true])for(const target of [0,-dir]){
 const s=start()
 for(let i=0;i<240;i++)tick(s,{steer:dir,tuck})
 let count=0
 do{
  tick(s,{steer:target,tuck});count++
  assert.equal(s.requested,target)
 }while((target===0?Math.abs(s.heading)>.02:s.heading*dir>0)&&count<200)
 assert(count<(target===0?120:50));out.interrupt.push({dir,tuck,target,ms:count*step*1000})
}
const r=runner(),buf=[]
r.advance(.15,{})
for(let i=0;i<100;i++){r.advance(.025,{jump:true});buf.push(...r.drain())}
assert.equal(buf.filter(e=>e.name==='JumpStarted').length,1)
assert.equal(buf.filter(e=>e.name==='LandingCompleted').length,1)
assert.equal(new Set(buf.map(e=>e.id)).size,buf.length)
assert(!r.state.height);out.lifecycle=buf
assert.equal(r.drain().length,0)
const checkpoint=r.serialize();r.suspend();r.advance(.1,{steer:1});assert.equal(r.serialize(),checkpoint)
const replay=runner();replay.restore(checkpoint);r.resume();replay.resume()
for(let i=0;i<130;i++){
 const u={steer:Math.sin(i*.1),jump:i===9}
 r.advance(.04,u);replay.advance(.04,u)
 assert.deepEqual(r.state,replay.state)
}
assert.throws(()=>r.restore('{}'))
out.surfaces={}
for(const surface of Object.keys(surfaces)){
 const q=start('gates',11,surface),ev=[]
 for(let i=0;i<12000&&!q.complete;i++){
  const g=gates[q.gate]
  tick(q,{steer:g?Math.max(-1,Math.min(1,(g.x-q.x)*.22-q.heading*1.45)):0},e=>ev.push(e))
 }
 assert(q.complete&&q.score===10)
 assert.equal(ev.filter(e=>e.name==='RouteCompleted').length,1)
 const frozen=JSON.stringify(q);tick(q,{steer:1});assert.equal(JSON.stringify(q),frozen)
 out.surfaces[surface]=q
}
const straight=start('gates')
for(let i=0;i<5000;i++)tick(straight,{})
assert(straight.complete&&straight.score<10)
out.straight=straight
out.replay='Exact across 130 updates following suspension and restore'
writeFileSync('proof/state.json',JSON.stringify(out,null,2))
console.log('Passed reversible steering, landing, snapshot replay, four gate runs',out.interrupt)
