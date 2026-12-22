import {posture,start,tick,courses,lipsFor,replay} from '../local/sim.mjs'
import * as old from '../../Heel-Grabs-153/local/sim.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const report={flights:0,linked:0,manual:0,oldFrames:0,held:0,contact:0,stretch:0,maxHeadingStep:0,oldPause:0,pause:0}
const tau=2*Math.PI
function flight(engine,course,s,v,athlete,manual,dir,press,baseline=false){
 const q={...engine.start('free',1,'Mountain',course,'expert'),athlete,s:s-4,v}
 let prev=0,rotating=false,zero=0,sign=0,land
 for(let t=0;t<900;t++){
  const pad=t===0?press:manual?({39:dir,68:dir,86:14,101:2}[t]||0):0
  engine.tick(q,{tuck:true,assist:!manual,pad},e=>{if(e.name==='LandingCompleted')land=e})
  if(land)break
  if(!q.height)continue
  if(q.rotation)rotating=true
  if(!rotating)continue
  sign||=Math.sign(q.rotation)
  const speed=(q.rotation-prev)*sign
  if(speed<=1e-8)zero++
  if(!baseline)report.maxHeadingStep=Math.max(report.maxHeadingStep,speed*360/tau)
  prev=q.rotation
 }
 assert(land)
 if(baseline){report.oldPause+=zero;return}
 const turns=land.moves.replace(/[^45]/g,'').length
 if(manual){assert.equal(turns,2);report.manual++}
 if(turns>1)report.linked++
 if(rotating){
  assert(Math.abs(Math.abs(prev)/tau-turns)<.025,JSON.stringify({course,s,v,prev,land}))
  assert.equal(zero,0,JSON.stringify({course,s,v,zero,land}))
  report.flights++
 }
 report.pause+=zero
}
for(const athlete of ['female','male']){
 for(const course in courses)for(const s of lipsFor(course))for(const v of [23,36,42])for(const tap of [0,1])flight({start,tick},course,s,v,athlete,false,0,tap)
 for(const dir of [4,5])flight({start,tick},'crown',3700,36,athlete,true,dir,1)
}
flight(old,'crown',3700,36,'female',false,0,1,true)
assert(report.oldPause>0&&report.linked>100)
for(const edge of [-1,0,1])for(const yaw of [-1,0,1])for(let j=0;j<=100;j++){
 const q={...start('free',1,'Mountain','air','expert'),athlete:'female',grabbing:'Melon',height:3,grab:1,flight:j/100,compress:.5,edge,transfer:edge,yaw}
 const {meter}=posture(q)
 report.held++
 report.contact=Math.max(report.contact,meter.contact)
 report.stretch=Math.max(report.stretch,meter.stretch)
}
assert(report.contact<.001&&report.stretch<.001)
const q=old.start('free',1,'Mountain','crown','expert'),r=old.race(q),trace=[]
for(let i=0;i<3800;i++){
 const u={tuck:true}
 old.tick(q,u);r.step(q,u);trace.push(q.rotation)
}
const film=replay(r.tape(q))
for(let i=trace.length-1;i>=0;i-=3){assert.equal(trace[i],film.at(i+1).rotation);report.oldFrames++}
console.log(report)
fs.writeFileSync('proof/continuity.json',JSON.stringify(report,null,2))
