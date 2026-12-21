import {tick,start,gatesFor,lips,pads,race,opponent,replay,tracks} from '../local/sim.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const m=new Map()
global.localStorage={getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v)}
function run(ghost=false){
 const q={...start('gates',ghost?4:5,'Mountain','ridge','sport'),athlete:ghost?'male':'female',versus:!ghost}
 const r=race(q),events=[],gates=gatesFor(q)
 let steer=0,tuck=false
 while(!q.complete&&q.ticks<8000){
  const g=gates[q.gate]
  if(q.ticks%10===0){
   const gap=(g?.s||705)-q.s
   let goal=g?.x||0
   if(g&&g.s===26&&!ghost)goal=-1.35
   if(ghost&&g)goal+=Math.cos(q.gate*1.6)*2.3
   const desired=Math.atan2(goal-q.x,Math.max(6,Math.min(gap,14)))
   steer=Math.round(Math.max(-1,Math.min(1,desired*2.4-q.heading*.81))*32)/32
   tuck=Math.abs(steer)<.42&&q.s%130>(ghost?80:54)
  }
  const i=lips.findIndex(s=>s>q.s&&s-q.s<11)
  const u={steer,tuck,assist:true,grab:['Weddle','Indy','Weddle','Indy','Indy','Weddle'][i]||'',flip:ghost?0:([1,-1,0,1,0,-1][i]||0)}
  tick(q,u,e=>events.push({...e,s:q.s}));r.step(q,u)
 }
 const result=r.finish(q)
 console.log({score:q.score,hits:q.hits,time:q.ticks/120,result,cpu:r.cpu?.time})
 for(const e of events)if(!ghost&&['LandingCompleted','Boost','JumpStarted'].includes(e.name))console.log(e.name,e.tick,e.s.toFixed(1),e.flip,e.turns,e.grabName)
 const lap=r.tape(q)
 assert(replay(lap).at(q.ticks).score===q.score)
 return {lap,opponent:r.best,challenger:r.cpu}
}
run(true)
fs.writeFileSync('proof/Race.json',JSON.stringify(run(false)))
