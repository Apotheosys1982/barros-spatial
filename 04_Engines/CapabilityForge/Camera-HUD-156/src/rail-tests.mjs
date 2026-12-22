import {newDuel,replay,start,tick,railX,runner,courses,gatesFor,raceTime} from '../local/sim.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let seed=30448
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
const results={wins:{male:0,female:0,tie:0},sides:{female:[],male:[]},runs:[],checks:0}
const load=f=>JSON.parse(fs.readFileSync(f))
for(const [id] of Object.entries(courses)){
 const seen=new Set()
 for(let n=0;n<(id==='crown'?32:4);n++){
  const {lap,challenger}=newDuel(id,random)
  const item={id}
  const result=[]
  for(const b of [lap,challenger]){
   const t=replay(b),end=t.at(t.ticks)
   assert(end.complete&&b.score===end.score&&raceTime(end)===b.time)
   const lands=t.events.filter(e=>e.name==='LandingCompleted'&&e.lip>=0)
   const grabs=lands.map(e=>e.grabName)
   for(const grab of ['Melon','Stalefish'])assert(grabs.includes(grab),id+grabs)
   const info=item[b.athlete]={time:b.time,score:b.score,hits:end.hits,grabs}
   if(id==='crown'){
    const on=t.events.find(e=>e.name==='GrindStarted')
    const off=t.events.find(e=>e.name==='GrindEnded')
    assert(on&&off&&off.metres>100,JSON.stringify({n,info,on,off}))
    results.sides[b.athlete].push(on.side)
    info.side=on.side;info.metres=off.metres;info.enter=t.at(on.tick).v
    let v=0
    for(let k=on.tick;k<off.tick;k++){
     const q=t.at(k)
     assert(q.grind===on.side&&q.x===railX(q.s,q.grind)&&q.v>=v&&q.railLift>=0)
     v=q.v;results.checks++
    }
    info.exit=v
    assert(lands.some(e=>e.lip===3))
   }
   result.push(b.time)
  }
  const signature=JSON.stringify(item)
  assert(!seen.has(signature));seen.add(signature)
  item.winner=result[0]===result[1]?'tie':result[0]<result[1]?'female':'male'
  if(id==='crown')results.wins[item.winner]++
  results.runs.push(item)
 }
}
for(const athlete of ['male','female']){
 assert(results.wins[athlete]>0&&new Set(results.sides[athlete]).size===2)
 for(const side of [-1,1])for(const pace of ['cruise','sport','expert'])for(const mode of ['free','freestyle','gates']){
  const q={...start(mode,1,'Mountain','crown',pace),athlete,x:railX(1310,side),s:1310,v:41}
  tick(q,{steer:-side})
  assert.equal(q.grind,side)
  const sim=runner();sim.restore(runner(q).serialize());assert.equal(sim.state.grind,side)
  const hop={...q},braked={...q},away={...q}
  tick(hop,{pad:1});assert(hop.height>0&&!hop.grind)
  for(let i=0;i<55;i++){tick(braked,{brake:true});tick(away,{steer:side})}
  assert(braked.v<q.v&&!away.grind&&side*(away.x-railX(away.s,side))>.5)
  while(q.s<1472){tick(q,{steer:-side});assert(q.v>=41||q.s>=1470)}
  assert(!q.grind&&q.railLift===0)
 }
}
for(const file of ['expert','challengers']){
 for(const lap of Object.values(load('../Continuous-Air-154/lab/src/'+file+'.json'))){
  const film=replay(lap),end=film.at(lap.ticks)
  assert(end.complete&&end.score===lap.score&&!film.events.some(e=>e.name==='GrindStarted'))
 }
}
fs.writeFileSync('proof/rail-tests.json',JSON.stringify(results,null,2))
console.log(results.wins,results.runs.length,results.checks)
