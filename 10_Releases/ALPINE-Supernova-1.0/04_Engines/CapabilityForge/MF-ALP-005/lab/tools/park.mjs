import {drive} from './drive.mjs'
import {runner,step,surfaces} from '../src/state.js'
import {solve} from '../src/kinematics.js'
import {tracks} from '../src/snow.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const tests=[]
for(const surface of ['Mountain',...Object.keys(surfaces)])for(const tuck of [false,true]){
 const tr=tracks(),angles=[0,0,0,0],pits=[0,0,0,0]
 let checked=false,maxGrip=0,count=0,prev=0
 const {q,events}=drive(s=>{
  tr.sample(s)
  if(s.height)assert.equal(tr.total,prev)
  prev=tr.total
  const p=solve(s)
  assert(Math.abs(p.LeftBinding.distanceTo(p.RightBinding)-.54)<1e-6)
  if(s.dip>0)pits[s.rampId]=Math.max(pits[s.rampId],s.dip)
  if(!s.height)return
  angles[s.rampId]=Math.max(angles[s.rampId],Math.abs(s.rotation)*180/Math.PI)
  if(s.grab>.99999){
   const lead=s.grabbing==='Weddle',hand=lead?'Left':'Right',free=lead?'Right':'Left'
   const end=p[hand+'Wrist'].clone().lerp(p[hand+'Elbow'],-.138/.28)
   const spot=p.BoardRoot.clone().addScaledVector(p.RailB.clone().sub(p.RailA),.129/.264).addScaledVector(p.Nose.clone().sub(p.Tail),(lead?.111:-.04)/1.58)
   const forward=p.Nose.clone().sub(p.Tail).normalize()
   const normal=p.RailB.clone().sub(p.RailA).normalize().cross(forward)
   spot.addScaledVector(normal,.039)
   assert(end.distanceTo(p[hand+'Binding'])<end.distanceTo(p[free+'Binding']))
   const flare=p[free+'Wrist'].clone().sub(p[free+'Shoulder'])
   assert(flare.dot(forward)*(lead?-1:1)>.33&&flare.dot(normal)>.11)
   maxGrip=Math.max(maxGrip,end.distanceTo(spot));count++
   if(!checked&&s.rampId===2){
    const a=runner({...s}),b=runner(),line=tracks()
    b.restore(a.serialize());b.resume();line.restore(JSON.parse(JSON.stringify(tr.save())))
    assert.deepEqual(tr.save(),line.save())
    for(let n=0;n<180;n++){
     const u={steer:n<27?1:-1}
     a.advance(step,u);b.advance(step,u)
     assert.deepEqual(a.state,b.state)
    }
    assert.deepEqual(a.drain(),b.drain());checked=true
   }
  }
 },{tuck},surface)
 const landings=events.filter(e=>e.name==='LandingCompleted')
 console.log(surface,tuck,q.score,angles,maxGrip)
 assert(q.complete&&!q.height&&checked&&count>60&&maxGrip<.018)
 assert.deepEqual(angles,[360,360,720,360])
 assert(pits.every(x=>x>.96))
 assert.deepEqual(landings.map(e=>e.turns),[1,-1,2,1])
 assert.deepEqual(landings.map(e=>e.grabName),['Weddle','','Weddle','Indy'])
 assert.equal(q.style,2100)
 const map=tr.save().bytes
 for(const s of [17,110,252,380])assert(map[s*32+3]>0)
 for(const s of [67,193,317,426])assert.equal(map[s*32+3],0)
 tests.push({surface,tuck,score:q.score,seconds:q.ticks/120,drop:q.drop,angles,preload:pits,fullGrabTicks:count,maxGripProxyErrorMetres:maxGrip,trackSamples:tr.total,landings})
}
const manual=drive(null,{assist:false})
assert.equal(manual.q.style,0)
assert.equal(manual.events.filter(e=>e.name==='LandingCompleted').length,4)
writeFileSync('proof/park.json',JSON.stringify({tests,assistOff:manual.events},null,2))
