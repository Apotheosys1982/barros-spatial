import {start,tick,race,replay} from '../local/sim.mjs'
import * as old from '../../Trick-Pad-151/local/sim.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const report=[]
function trace(athlete,place,commands,engine={start,tick,race}){
 const s=engine.start('free',1,'Mountain','crown','expert')
 const q={...s,athlete,v:38,s:place}
 const frames=[],events=[],record=engine.race(q)
 for(let i=0;i<850;i++){
  const u={pad:commands[i]||0,tuck:true,assist:false}
  engine.tick(q,u,e=>events.push(e))
  record.step(q,u)
  frames.push({...q})
  if(!q.height)break
 }
 return {events,frames,tape:record.tape(q)}
}
for(const athlete of ['female','male'])for(const place of [0,3695]){
 const when=place?39:3
 for(const dir of [4,5])for(const flip of [2,3]){
  const spins={0:1,[when]:dir}
  const flips={0:1,[when+6]:flip}
  const together={...spins,...flips,[when+12]:dir+2}
  const mono=trace(athlete,place,spins),vertical=trace(athlete,place,flips)
  const combo=trace(athlete,place,together)
  const next=trace(athlete,place,{...together,[when+27]:dir,[when+35]:flip,[when+42]:11-dir})
  const started=combo.events.filter(e=>e.name==='TrickStarted')
  assert.equal(started.length,3)
  assert.equal(combo.frames.at(-1).style,910)
  let overlap=0,peak=0
  const end=Math.min(...started.map(e=>e.tick+e.span-1))
  for(const [i,q] of combo.frames.entries()){
   assert.equal(q.rotation,mono.frames[i].rotation)
   assert.equal(q.flipAngle,vertical.frames[i].flipAngle)
   if(i<end){
    if(i<when+30||!place)assert.equal(q.rotation,next.frames[i].rotation)
    assert.equal(q.flipAngle,next.frames[i].flipAngle)
    assert.equal(q.grab,next.frames[i].grab)
   }
   if(q.layers?.pitch.code&&q.layers?.yaw.code&&q.grab>.5)overlap++
   if(i&&q.height)peak=Math.max(peak,Math.abs(q.rotation-combo.frames[i-1].rotation))
  }
  assert(overlap>=15)
  if(place)assert(next.frames.at(-1).style>=1720)
  else assert.equal(next.frames.at(-1).style,910)
  report.push({athlete,place,dir,flip,overlap,peakDegreesPerSec:peak*120*180/Math.PI,started:started.map(e=>[e.label,e.tick,e.span]),frames:combo.frames.length})
 }
}
const prev=trace('female',0,{0:1,8:5,20:3,24:6},old)
const lap=replay(prev.tape)
for(const [i,q] of prev.frames.entries()){
 const f=lap.at(i+1)
 for(const k of ['flipAngle','rotation','grab','height','phase','style'])assert.equal(q[k],f[k],k)
}
console.log('identical solo and combined rotation traces',report.length,'including prior tape frames',prev.frames.length)
fs.writeFileSync('proof/overlap.json',JSON.stringify({report,legacyFrames:prev.frames.length},null,2))
