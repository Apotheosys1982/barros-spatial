import {start,tick,gatesFor,finishFor,raceTime,courses,race,personalBest,replay} from '../local/sim.mjs'
import {rift,rampFactor,base,fall,divide,spine} from '../lab/src/crown.js'
import {coast,duration,follow} from '../../../MotionForge/FinishForge/finish.mjs'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const proof={fork:[],crossings:[],cliff:[],campaign:[],ghost:[],coast:[]}
const initial=(course,pace,athlete,props={})=>({...start('gates',42,'Mountain',course,pace),athlete,...props})
for(const x of [-5,7]){
 const q=initial('crown','expert','female',{s:1220,x,v:35})
 let clearance=Infinity
 while(q.s<1465&&q.ticks<2000){
  tick(q,{tuck:true,assist:false})
  if(q.s>=1255&&q.s<=1465){
   clearance=Math.min(clearance,Math.abs(q.x-divide(q.s)))
   assert.equal(rift(q.x,q.s),0)
  }
 }
 proof.fork.push({x,lane:q.line,clearance,boosts:q.hits,seconds:q.ticks/120})
}
assert(proof.fork[1].seconds<proof.fork[0].seconds)
for(const pace of ['cruise','sport','expert'])for(const athlete of ['female','male']){
 for(const course in courses){
  const q=initial(course,pace,athlete)
  const events=[]
  while(!q.complete&&q.ticks<33000){
   tick(q,{assist:true,tuck:true},e=>events.push(e))
  }
  assert(q.complete&&q.gate===gatesFor(q).length&&q.s===finishFor(q)&&q.height===0,course)
  assert.equal(events.filter(e=>e.name==='RouteCompleted').length,1)
  proof.campaign.push({course,pace,athlete,seconds:q.ticks/120,gates:q.gate,style:q.style})
 }
 for(const x of [-10,0,8]){
  for(const lip of [1120,1528,2205]){
   const q=initial('crown',pace,athlete,{s:lip-60,x,v:22})
   let air=false,deep=0
   while(q.s<lip+96&&q.ticks<2300){
    tick(q,{assist:false})
    if(q.height)air=true
    const hole=rift(q.x,q.s)
    if(hole>.03){assert(q.height>0);deep=Math.max(deep,hole)}
   }
   proof.crossings.push({pace,athlete,x,lip,air,deep})
   assert(q.s>=lip+96)
   if(lip===2205&&x===-10)assert(!air)
  }
  for(const v of [7,23,48])for(const jump of [0,6,32,85]){
   const q=initial('crown',pace,athlete,{s:3600,x,v})
   let fired=false,land,at,steer=false
   while(!q.complete&&q.ticks<7200){
    const pulse=!!jump&&!fired&&q.s>=3700-jump
    if(pulse)fired=true
    if(q.rampId===9&&q.flight>.3&&q.flight<.5)steer=true
    tick(q,{steer:steer?(x<=0?.4:-.4):0,jump:pulse,assist:false,tuck:v===48,brake:q.s<3665&&v===7&&q.v>8},
     e=>{if(e.lip!==9)return;if(e.name==='JumpStarted')at=q.s;if(e.name==='LandingCompleted')land={s:q.s,seconds:e.seconds,pop:e.pop,turns:e.turns,flip:e.flip,grab:e.grab}})
   }
   assert(q.complete&&land&&land.s<3960&&at>=3700&&at<3701&&!land.turns&&!land.flip&&!land.grab)
   assert.equal(land.pop,jump===6)
   proof.cliff.push({pace,athlete,x,v,jump,at,land})
  }
 }
}
for(const speed of [1,15,28,38,48])for(const x of [-11.85,-6.1,-4.6,0,6,11.85]){
 const q=initial('crown','expert','male',{s:4000,x,v:speed,ticks:11480,complete:true})
 let prev=q
 for(let i=0;i<=720;i++){
  const f=coast(q,i/120)
  assert(f.v<=prev.v+.00001&&f.s>=prev.s-.00001&&Math.abs(f.x)<12&&f.s<4125)
  assert.equal(raceTime(f),raceTime(q));prev=f
 }
 assert.equal(prev.v,0)
 proof.coast.push({speed,x,distance:prev.s-4000})
}
const storage=new Map()
globalThis.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
for(const course in courses)for(const athlete of ['female','male']){
 const q=initial(course,'expert',athlete,{versus:true})
 const run=race(q)
 if(athlete==='male')assert(run.best?.athlete==='female')
 while(!q.complete&&q.ticks<31000){
  const u={steer:0,tuck:true,assist:false}
  tick(q,u);run.step(q,u)
 }
 const text=run.finish(q)
 const film=replay(run.tape(q)),winner=replay(run.cpu)
 const line=film.at(q.ticks)
 assert.equal(raceTime(line),raceTime(q))
 assert.equal(line.style,q.style)
 assert.equal(follow(winner,winner.ticks+615).v,0)
 assert.equal(follow(winner,winner.ticks+110).ticks,winner.ticks)
 proof.ghost.push({course,athlete,rival:run.cpu.athlete,time:raceTime(q),vs:run.cpu.time,ghost:!!run.best,text})
}
fs.writeFileSync('proof/envelope.json',JSON.stringify(proof,null,2))
for(const [k,a] of Object.entries(proof))console.log(k,a.length)
