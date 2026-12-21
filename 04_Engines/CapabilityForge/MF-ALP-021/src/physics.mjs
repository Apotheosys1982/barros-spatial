import fs from 'node:fs'
import assert from 'node:assert/strict'
import {tick,start,runner,opponent,replay,paces,courses,pads} from '../local/sim.mjs'
const report={steady:[],old:[],expert:[],opponents:[]}
const mph=v=>+(v/.44704).toFixed(2)
for(const pace in paces)for(const surface of ['Mountain','Groomed','Packed','Powder','Rippled']){
 const q=start('gates',1,surface,'kestrel',pace)
 q.padIndex=pads.length
 let first=0,min=1e5,peak=0
 while(q.ticks<1200){
  tick(q,{tuck:true})
  const v=mph(q.v)
  if(!first&&v>=85)first=q.ticks/120
  if(q.ticks>600)min=Math.min(min,v)
  peak=Math.max(peak,v)
 }
 assert(!q.hits&&first>0)
 report.steady.push({pace,surface,min,peak,first})
 console.log(pace,surface,min,peak)
}
for(const course in courses){
 for(const pace in paces){
  const tape=opponent({athlete:'female',course,pace,surface:'Mountain'})
  const last=replay(tape).at(tape.ticks)
  assert(last.complete&&last.score===tape.score)
  report.opponents.push({course,pace,ticks:last.ticks})
 }
 for(const [file,key] of [['expert4','old'],['expert','expert']]){
  const tape=JSON.parse(fs.readFileSync('lab/src/'+file+'.json'))[course]
  const track=replay(tape)
  const q=track.at(tape.ticks)
  assert(q.complete&&q.score===tape.score)
  const landings=track.events.filter(e=>e.name==='LandingCompleted').length
  assert.equal(landings,18)
  report[key].push({course,score:q.score,landings,hits:q.hits})
 }
}
const q=start()
for(let i=0;i<12;i++)tick(q,{jump:i===0})
assert(q.height>0)
report.launchMs=100
const r=runner(q)
r.restore(r.serialize())
fs.writeFileSync('proof/physics.json',JSON.stringify(report,null,2))
