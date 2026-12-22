import {start,tick,race,replay,runner,lipsFor,courses,finishFor} from '../local/sim.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
let results={contacts:0,airTaps:0,ramps:0,carry:0,late:0,seeks:0,finishes:0}
const seed=(course='crown',v=37,s=0)=>({...start('free',13,'Mountain',course,'expert'),s,v})
for(let pad=1;pad<=7;pad++){
 for(const cool of [0,.46]){
  const q={...seed(),cool}
  tick(q,{pad});assert(q.height>0&&!q.roll&&!q.hold);results.contacts++
 }
 for(const at of [2,10,19,30]){
  const q=seed()
  tick(q,{pad:1})
  while(q.ticks<at-1)tick(q)
  tick(q,{pad})
  assert(!q.flipAngle&&!q.rotation&&!q.grab)
  for(let i=0;i<10;i++)tick(q)
  assert(Object.values(q.layers).some(a=>a.code===(pad===1?2:pad)))
  assert(q.flipAngle||q.rotation||q.grab)
  results.airTaps++
 }
}
for(const course in courses){
 for(const lip of lipsFor(course))for(const v of [10,27,47])for(const gap of [1,5,10,14,27,37]){
  const q=seed(course,v,lip-gap),events=[]
  const emit=e=>events.push(e)
  tick(q,{pad:1},emit)
  assert(q.height>0)
  assert.equal(q.pop,gap<=10)
  while(q.height&&q.ticks<950){
   tick(q,{pad:q.ticks%21===0?2+(q.ticks%5):0},emit)
   assert(Number.isFinite(q.s+q.rotation+q.flipAngle+q.height),course)
  }
  assert.equal(q.height,0)
  assert.equal(events.filter(e=>e.name==='JumpStarted').length,1)
  const carry=events.find(e=>e.name==='RampCarry')
  if(carry)results.carry++
  if(q.s>lip+.01)assert(carry,JSON.stringify([course,v,gap,lip,q.s]))
  results.ramps++
 }
 for(const gap of [.65,4,17,31,58]){
  const q=seed(course,46)
  q.s=finishFor(q)-gap;tick(q,{pad:3})
  assert(q.height>0)
  while(!q.complete&&q.ticks<1000)tick(q)
  assert(q.complete&&!q.height)
  results.finishes++
 }
}
for(const n of [75,89,93,100,102]){
 const q=seed()
 tick(q,{pad:1})
 while(q.ticks<n)tick(q)
 tick(q,{pad:2})
 for(let i=0;i<5&&q.height;i++)tick(q);assert(!q.flipAngle&&!q.padPoints)
 while(q.height)tick(q)
 tick(q,{pad:1});assert(q.height>0&&!q.layers.pitch.code&&!q.layers.pitch.next&&!q.style)
 results.late++
}
for(const v of [0,10,42]){
 const q=seed('crown',v,3699.8)
 tick(q,{pad:1})
 while(q.height&&q.ticks<900)tick(q)
 assert(!q.height)
}
for(const athlete of ['male','female']){
 const q={...seed('crown',0),athlete},t=race(q),log=[],steps=[]
 const schedule={30:1,31:2,32:3,33:4,34:6,35:7,170:1,171:12,174:13}
 while(q.s<3750&&q.ticks<25000){
  const u={tuck:true,assist:false,pad:schedule[q.ticks]||0}
  if(q.s>=3693&&!q.height)u.pad=1
  if(q.padAir&&q.s>3695&&q.ticks%33===0)u.pad=2+Math.floor(q.ticks/33)%6
  tick(q,u,e=>log.push(e));t.step(q,u);steps.push({...q})
 }
 assert(q.s>=3750&&q.height)
 for(let i=0;i<820;i++){
  const u={tuck:true,assist:false,pad:q.height&&i%46===0?2+Math.floor(i/46)%6:0}
  tick(q,u,e=>log.push(e));t.step(q,u);steps.push({...q})
  if(q.complete)break
 }
 const tape=t.tape(q),movie=replay(tape)
 for(let i=steps.length-1;i>0;i-=13){
  const b=movie.at(i+1)
  for(const k of ['s','x','height','flipAngle','rotation','grabbing','grab','style','phase'])assert.equal(b[k],steps[i][k],k)
  results.seeks++
 }
 const list=log.filter(e=>e.name==='LandingCompleted'&&e.moves)
 assert.equal(list[0].points,910)
 assert(list.at(-1).moves.length>=6)
 results[athlete]=list.map(({lip,moves,seconds,points})=>({lip,moves,seconds,points}))
}
fs.writeFileSync('proof/pad-trials.json',JSON.stringify(results,null,2))
console.log(results)
