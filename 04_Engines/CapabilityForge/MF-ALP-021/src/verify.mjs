import {start,tick,runner,gatesFor,courses,extended,bankRoll,bankRise,bankGain,walls,lips,pads,race,replay,opponent} from '../local/sim.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const store=new Map()
global.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
const report={runs:[],banks:[],tricks:[],expert:{}}
const demo=JSON.parse(fs.readFileSync('lab/src/expert.json'))
for(const course of Object.keys(courses)){
 const r=replay(demo[course]),end=r.at(r.ticks)
 const air=r.events.filter(e=>e.name==='LandingCompleted')
 assert.equal(end.score,gatesFor(end).length);assert.equal(end.hits,21);assert.equal(air.length,18)
 assert(air.some(e=>e.turns===2)&&air.some(e=>e.turns===-2))
 assert(air.some(e=>e.flip===1)&&air.some(e=>e.flip===-1))
 for(const g of ['Indy','Weddle'])assert(air.some(e=>e.grabName===g))
 report.expert[course]=[end.s,end.score,end.hits,air.length,end.ticks]
 for(const pace of ['cruise','sport','expert'])for(const mode of ['freestyle','gates','free'])for(const athlete of ['male','female']){
  const q={...start(mode,1,'Mountain',course,pace),athlete,versus:mode==='gates'}
  const test=race(q),air=[],goal=mode==='free'?extended:Infinity
  let hasGhost=false
  while(q.s<goal&&!q.complete&&q.ticks<30000){
   const u={steer:Math.max(-1,Math.min(1,-q.x*.15-q.heading*.4)),tuck:athlete==='female',assist:true}
   tick(q,u,e=>{if(e.name==='LandingCompleted')air.push(e.lip)})
   test.step(q,u)
   if(test.ghost&&test.challenger)hasGhost=true
   assert(Number.isFinite(q.x+q.s+q.bank+q.height))
  }
  assert(q.s>=extended)
  if(mode==='gates'){
   assert(q.gate===gatesFor(q).length)
   assert(test.cpu.score>0)
   if(athlete==='female')assert(hasGhost)
   test.finish(q)
  }
  if(mode!=='free'){
   const film=replay(test.tape(q)),result=film.at(film.ticks)
   assert.equal(result.style,q.style);assert.equal(result.s,q.s)
  }
  assert.deepEqual(air,lips.map((_,i)=>i))
  report.runs.push({course,pace,mode,athlete,seconds:q.ticks/120,jumps:air.length})
 }
}
for(const [a,b] of walls)for(const sign of [-1,1]){
 const q={...start(),x:sign*10,v:22,s:a+14,bank:bankRoll(10*sign,a+14)}
 const rise=bankRise(q.x,bankGain(q.s))
 while(q.s<b-9)tick(q,{})
 assert(Math.abs(q.x)<9.6&&rise>1)
 report.banks.push({a,sign,rise,x:q.x})
}
for(const flip of [-1,1])for(const spin of [-1,1])for(const grab of ['Weddle','Indy']){
 const q=start('freestyle');let result
 for(let i=0;i<300;i++)tick(q,{flip:i===4?flip:0,spin:i===18?spin:0,grab:i===35?grab:''},e=>{if(e.name==='LandingCompleted')result=e})
 assert(result.flip===flip&&result.turns===spin&&result.grabName===grab)
 report.tricks.push(result)
}
const v3=JSON.parse(fs.readFileSync('../MF-ALP-013/lab/src/duel.json'))
const legacy=replay(v3.lap).at(v3.lap.ticks)
assert(legacy.complete&&legacy.s===705&&legacy.score===22)
report.legacy=legacy.score
console.log('checked',report.runs.length,report.banks.length,report.tricks.length,report.legacy)
fs.writeFileSync('proof/rules.json',JSON.stringify(report,null,2))
