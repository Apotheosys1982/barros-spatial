import {readFileSync,writeFileSync} from 'node:fs'
import {solve} from '../src/kinematics.js'
import {start,tick,gatesFor} from '../src/state.js'
import {courses,density} from '../src/route.js'
import {race,replay} from '../src/ghost.js'
import assert from 'node:assert/strict'
const scenarios=[]
for(const id of Object.keys(courses)){
 for(const mode of ['gates','freestyle','free']){
 const q=start(mode,237,'Mountain',id),s=race(q),events=[],samples=[],districts=new Set(),types=new Set()
 let distance=0,edge=0
 while(!q.complete&&q.ticks<7200){
  const g=gatesFor(q)[q.gate]
  const u={steer:mode==='gates'?g?(g.x-q.x)*.22-q.heading*1.45:0:Math.sin(q.ticks*.016)*.45,tuck:mode!=='free'}
  tick(q,u,e=>events.push(e));s.step(q,u);samples.push({...q})
  districts.add(q.segment);types.add(q.snow)
  const p=solve(q)
  assert(Math.abs(p.LeftAnkle.distanceTo(p.RightAnkle)-.54)<1e-6)
  distance+=density(q.s,id)
  edge=Math.max(edge,Math.abs(q.edge))
  if(mode==='free'&&q.s>485)break
 }
 if(mode==='free')assert(!q.complete&&q.s>485)
 else{
  if(mode==='gates')assert.equal(q.score,gatesFor(q).length)
  else assert(q.style>0&&q.gate===0&&q.chain>0)
  assert(q.complete)
  const restored=replay(JSON.parse(JSON.stringify(s.tape(q))))
  for(let t=1;t<=q.ticks;t++)assert.deepEqual(restored.at(t),samples[t-1])
  for(let t=q.ticks;t>=1;t-=47)assert.deepEqual(restored.at(t),samples[t-1])
  assert.deepEqual(restored.events,events)
 }
 scenarios.push({id,mode,ticks:q.ticks,score:q.score,style:q.style,districts:[...districts],types:[...types],meanForest:distance/q.ticks,maxEdge:edge,landings:events.filter(e=>e.name==='LandingCompleted')})
 }}
const demo=JSON.parse(readFileSync('src/showcase.json')),track=replay(demo.lap)
const a=track.at(2944),p=solve(a)
assert.equal(a.turns,2);assert.equal(a.grab,1);assert.equal(a.grabbing,'Weddle')
assert.equal(track.at(3046).height,0)
const bad=structuredClone(demo.lap);bad.inputs[1][0]=1;assert.throws(()=>replay(bad))
writeFileSync('proof/modes.json',JSON.stringify({scenarios,apex:{flight:a.flight,height:a.height,rotation:a.rotation,grab:a.grabbing,hip:p.Pelvis.z-a.height}},null,2))
console.log(scenarios.map(x=>[x.id,x.mode,x.score,x.style,x.landings.length]))
