import fs from 'node:fs'
import * as T from 'three'
import {sportsMotion,bounds} from '../../Frontier-Recreation/src/sports-motion.js'
const runs=[]
for(const hz of [60,30,20,15,12,10,8,60]){
 let seed=5283
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const family=[[-2.59,.35],[-2.22,.79],[-1.93,.49]].map(([x,z],i)=>({actor:new T.Group(),x,z,i,cat:{pose(){}}}))
 let errors=0,peak=0
 const s=sportsMotion(family,()=>{},rnd)
 const start=performance.now()
 for(let i=0;i<180*hz;i++){
  s.tick(1/hz)
  for(const b of s.balls)if(!(b.x>=bounds[0]&&b.x<=bounds[1]&&b.z>=bounds[2]&&b.z<=bounds[3]&&b.y>=b.r))errors++
  for(let a of family)peak=Math.max(peak,Math.hypot(a.vx,a.vz)/hz)
 }
 runs.push({hz,ms:performance.now()-start,errors,peak,...s.stats()})
}
console.table(runs.map(({hz,ms,errors,peak,scores})=>({hz,ms,errors,peak,...scores})))
fs.writeFileSync('evidence/rates.json',JSON.stringify(runs))
