import {locomotion} from '../src/traversal.js'
import {villageTraffic} from '../src/residents.js'
import {compile} from '../src/world.js'
import w from '../data/world.json' with {type:'json'}
import assert from 'node:assert/strict'
const m=compile(w).start,motor=locomotion(m),actors=[],player={x:0,z:5,y:0}
const manager=villageTraffic(actors,player,motor,m)
const npc=m.objects.filter(o=>o.schedule)
for(let o of npc){
 const state={x:0,z:3,i:0}
 manager.place(state,o)
 actors.push({o,state,path:[]})
}
const [a,b]=actors.map(a=>a.state),gap=()=>Math.hypot(a.x-b.x,a.z-b.z)
let min=gap(),initial=min,passes=0,yields=0
assert(min>=1.04)
for(let iter=0;iter<10;iter++){
 for(let [i,f] of [a,b].entries()){
  f.x=i?3:-3;f.z=3;f.y=motor.surface(f.x,f.z)
  actors[i].o={...npc[i],schedule:[[-f.x,3]]}
  actors[i].path=[[-f.x,3]]
 }
 for(let n=0;n<210;n++){
  for(let agent of actors){
   if(!agent.path.length)agent.path=manager.route(agent)
   if(agent.path.length)manager.travel(agent,n%2?.05:.15)
   if(agent.state.activity==='yield')yields++
   min=Math.min(min,gap());assert(gap()>=1.04)
  }
 }
 if(a.x>2&&b.x< -2)passes++
}
console.log(JSON.stringify({initial,min,passes,yields}))
assert.equal(passes,10)
