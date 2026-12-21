import {strict as assert} from 'node:assert'
import * as T from 'three'
import {sportsMotion,bounds,course,ends,netX,games} from './sports-motion.js'
let state=5283
const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
const family=[[-2.59,.35],[-2.22,.79],[-1.93,.49]].map(([x,z],i)=>({actor:new T.Group(),x,z,i,cat:{pose(){}}}))
family.forEach((a,i)=>a.actor.name=['Juniper','Pip','Clover'][i])
const events={},s=sportsMotion(family,k=>events[k]=(events[k]||0)+1,rnd)
const areas=new Set()
for(let i=0;i<30*180;i++){
 s.tick(1/30)
 for(const b of s.balls){
  assert(b.x>=bounds[0]&&b.x<=bounds[1]&&b.z>=bounds[2]&&b.z<=bounds[3]&&b.y>=b.r)
  if(!b.i)areas.add(Math.floor((b.x-bounds[0])*2)+','+Math.floor((b.z-bounds[2])*2))
 }
}
const {scores,touches,visits}=s.stats()
console.log(JSON.stringify({seconds:180,scores,touches,visits,events,soccerHalfMetreCells:areas.size}))
for(const g of games)assert(visits[g]>1)
assert(areas.size>6&&scores.north+scores.south>0&&scores.basketball>0&&scores.rolling>0&&scores.agility>0)
family[2].away=true
const previous=family[2].actor.position.toArray()
s.tick(.1)
assert.deepEqual(family[2].actor.position.toArray(),previous)
const trial=sportsMotion([],()=>{},rnd)
for(const b of trial.balls){
 const prompt=trial.context({x:b.x,y:0,z:b.z+.18},0)
 assert(prompt)
 assert(trial.use())
 assert.equal(b.owner,'You')
 for(let i=0;i<120;i++)trial.tick(1/60)
 assert.equal(b.resetIn,0)
}
assert.equal(trial.stats().scores.personal,3)
trial.context({x:course[0][0],y:0,z:course[0][1]},0)
assert(trial.use())
for(const [x,z] of course){trial.context({x,y:0,z},0);trial.tick(.05)}
assert.equal(trial.stats().scores.agility,1)
trial.tick(.1)
const k=trial.balls[0]
for(const [x,z] of [[-1.19,-.5],[-2.23,1.76],[-3.25,-.12]]){
 Object.assign(k,{x,z,y:k.r,vx:0,vy:0,vz:0,lock:0})
 const p=trial.context({x,y:0,z},Math.PI/2);assert(p?.startsWith('Pass'))
 assert(trial.use());trial.tick(.15);assert.notEqual(k.x,x)
 trial.tick(.15)
}
console.log('Player scores',trial.stats().scores)
