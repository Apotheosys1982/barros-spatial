import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pads,paces,accelerate,start,tick,courses,finishFor,lips,race,replay} from '../local/sim.mjs'
const tests={pads:[],speeds:[],jumps:[]}
for(const [j,[x,s]] of pads.entries()){
 for(const [dx,height,brake] of [[0,0,0],[1.6,0,0],[-1.6,0,0],[1.8,0,0],[0,.1,0],[0,0,1]]){
  const q={...start(),s,x:x+dx,v:20,height,brake}
  let count=0
  for(let i=0;i<60;i++)accelerate(q,()=>count++)
  const active=Math.abs(dx)<1.7&&!height&&!brake
  assert.equal(count,Number(active));assert.equal(q.v,active?26.25:20)
  tests.pads.push({j,dx,height,brake,count,v:q.v})
 }
}
for(const course in courses)for(const tuck of [false,true]){
 const row={course,tuck}
 let prior=0
 for(const pace of ['classic',...Object.keys(paces)]){
  const q=start('gates',1,'Groomed',course,pace)
  while(q.s<14)tick(q,{tuck})
  row[pace]=q.v
  assert(q.v>prior);prior=q.v
 }
 tests.speeds.push(row)
}
global.localStorage={getItem(){return null}}
for(const athlete of ['male','female'])for(const flip of [1,-1])for(const grab of ['','Indy','Weddle']){
 const q={...start('freestyle',3,'Groomed','park','sport'),athlete}
 const r=race(q),events=[]
 let apex=0,grip=false
 for(let t=0;t<226;t++){
  const u={assist:false,flip:t===8?flip:0,grab:t===15?grab:''}
  tick(q,u,e=>events.push(e));r.step(q,u)
  if(Math.abs(q.flipAngle)>Math.abs(apex))apex=q.flipAngle
  if(q.grab>.99&&Math.abs(q.flipAngle)>2)grip=true
 }
 const e=events.find(t=>t.name==='LandingCompleted')
 assert.equal(e.flip,flip);assert.equal(e.grabName,grab);assert.equal(grip,!!grab)
 assert(Math.abs(apex-flip*2*Math.PI)<1e-6&&q.height===0&&q.flipAngle===0)
 const ghost=replay(r.tape(q))
 assert.equal(ghost.at(105).flip,flip)
 assert.equal(ghost.at(105).grabbing,grab)
 assert.equal(ghost.at(226).style,q.style)
 tests.jumps.push({athlete,flip,grab,apex,grip,points:e.points})
}
console.log(tests.speeds[0],tests.jumps.length,tests.pads.length)
fs.writeFileSync('proof/rules.json',JSON.stringify(tests,null,2))
