import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await build({stdin:{contents:['state','competition','ghost','route','snow','female','rotation'].map(n=>"export * from './lab/src/"+n+".js'").join('\n'),resolveDir:process.cwd()},bundle:true,platform:'node',format:'esm',outfile:'local/sim.mjs'})
const {start,tick,gatesFor,finishFor,opponent,race,replay,paces,courses,lips,pads,tracks,posture,runner}=await import('../local/sim.mjs')
const db=new Map()
global.localStorage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)}
const results=[],fixtures={}
for(const course in courses)for(const pace in paces)for(const athlete of ['male','female']){
 const q=Object.assign(start('gates',8,'Mountain',course,pace),{athlete,versus:true})
 const r=race(q),events=[],hits=[],held=new Set()
 assert.notEqual(r.cpu.athlete,athlete)
 const tape=r.cpu
 let idx=0,peak=0,reach=0,minLeg=0
 if(athlete==='female')assert.equal(r.ghost.athlete,'male')
 while(!q.complete&&q.ticks<15000){
  if(tape.inputs[idx+1]?.[0]===q.ticks+1)idx++
  const [,steer,bits]=tape.inputs[idx],lip=lips.findIndex(s=>s>q.s&&s-q.s<10)
  const u={steer,tuck:!!(bits&1),assist:true,flip:lip<0?0:lip%2?-1:1,grab:lip<0?'':lip%4<2?'Weddle':'Indy'}
  tick(q,u,e=>events.push(e));r.step(q,u)
  if(q.grab>.99999&&q.flip)held.add(q.flip+q.grabbing)
  if(athlete==='female'&&q.ticks%4===0){
   const {meter}=posture(q)
   if(q.grab>.99999)reach=Math.max(reach,meter.contact)
   minLeg=Math.max(minLeg,meter.stretch)
  }
  peak=Math.max(peak,q.v)
 }
 assert(q.complete&&q.gate===gatesFor(q).length)
 const lap=r.tape(q),film=replay(lap),end=film.at(lap.ticks)
 assert.equal(end.s,q.s);assert.equal(end.style,q.style);assert.equal(end.hits,q.hits)
 assert.equal(end.athlete,q.athlete);assert.deepEqual(end.hair,q.hair)
 const sample=film.at(852);film.at(216);assert.deepEqual(sample,film.at(852))
 assert.deepEqual(film.at(lap.ticks),end)
 const result=r.finish(q)
 if(athlete==='female'&&pace==='sport')fixtures[course]=r.best
 assert(held.size===4&&minLeg<1e-6&&reach<1e-6)
 let land=events.filter(e=>e.name==='LandingCompleted')
 const record={athlete,course,pace,ticks:q.ticks,score:q.score,cpu:tape.score,cpuTime:tape.time,gates:q.gate,peak,hits:q.hits,flips:land.map(e=>e.flip),air:land.map(e=>e.seconds),held:[...held],grip:reach,stretch:minLeg,result}
 results.push(record)
 if(athlete==='female')console.log(course,pace,q.score,tape.score,q.hits,held.size,record.flips.join(','),Math.round(peak*3.6),reach.toFixed(3),minLeg.toFixed(3))
 if(course==='ridge'&&pace==='sport'&&athlete==='female')fs.writeFileSync('local/race.json',JSON.stringify({lap,challenger:tape,opponent:r.best}))
}
fs.writeFileSync('local/fixtures.json',JSON.stringify(fixtures))
const legacy=replay(JSON.parse(fs.readFileSync('lab/src/showcase.json')).lap)
const baseline=legacy.at(legacy.ticks)
assert(baseline.complete&&baseline.athlete==='male')
const probe=[]
for(const yaw of [0,.5,-.5,1.1]){
 const s=tracks()
 for(let i=0;i<100;i++)s.sample({s:10+.1*i,v:12,x:0,course:'park',yaw,edge:0,brake:0,impact:0})
 const b=s.save(),rows=b.bytes
 const width=2*rows[15*8*4+1]
 const end=b.total;s.sample({s:28,height:1,v:15});assert.equal(end,s.total)
 s.clear();s.restore(b);assert.deepEqual(s.save(),b)
 const used=rows.filter((_,i)=>i%4===3&&rows[i])
 probe.push({yaw,width,start:(used[0]-1)/8,end:(used.at(-1)-1)/8})
}
assert(probe.slice(1).every(p=>p.width>probe[0].width))
console.log(probe)
fs.writeFileSync('proof/simulation.json',JSON.stringify({results,probe,legacy:{ticks:baseline.ticks,s:baseline.s,score:baseline.score}},null,2))
