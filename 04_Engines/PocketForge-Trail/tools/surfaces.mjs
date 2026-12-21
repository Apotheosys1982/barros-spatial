import {locomotion} from '../src/traversal.js'
import {compile} from '../src/world.js'
import w from '../data/world.json' with {type:'json'}
import assert from 'node:assert/strict'
const maps=compile(w).maps
let plans=[]
for(const [id,m] of maps){
 const motor=locomotion(m)
 for(const o of m.objects.filter(o=>o.label)){
  let p={x:m.spawn[0],z:m.spawn[1]}
  motor.settle(p)
  const q=motor.path(p.x,p.z,o.x,o.z,1.18,true,p.y)
  assert(q,id+' '+o.id)
  for(let i=0;i<800&&q.length;i++){
   let [x,z]=q[0]
   motor.drive(p,x-p.x,z-p.z,1/30,4.4,true,[])
   if(Math.hypot(x-p.x,z-p.z)<.025)q.shift()
  }
  if(q.length)console.error('stuck',id,o.id,p,q[0])
  plans.push({id,goal:o.id,ok:!q.length})
 }
}
for(let hz of [20,30,60,120]){
 const motor=locomotion(maps.get('mill')),p={x:4.73,z:4.7}
 motor.settle(p)
 const walk=(n,x,z)=>{for(let i=0;i<n*hz;i++)motor.drive(p,x,z,1/hz,2.8,false,[])}
 walk(.6,0,-1);assert(p.z>=3.98&&p.z<=4.03)
 motor.jump();walk(.29,0,-1);walk(.65,0,0)
 assert(Math.abs(p.y-.8214)<.001&&p.jump===0)
 walk(.74,0,-1);walk(.6,0,0);assert(p.y<0&&p.jump===0)
}
console.log(JSON.stringify(plans))
assert(plans.every(p=>p.ok))
