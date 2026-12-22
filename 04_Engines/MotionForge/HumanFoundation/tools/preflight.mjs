import {poses,evaluate,rest,limits,serialize,library} from '../MotionForge.mjs'
import fs from 'node:fs'
if(Object.keys(rest.nodes).length!==63)throw Error("Preflight requires C03. Historical record protected.")
const sample=poses.map(p=>evaluate(p))
const angular=(a,b)=>a.angleTo(b)*180/Math.PI
const reference=serialize(rest,poses[0],library('General'))
const r={date:new Date(),base:'0718648ec38fecae9db93182a3054b411f97187e',scopeOnlyLocalDifference:'scope.json held the post-push verification',ids:poses.map(p=>p.id),reference,observations:{}}
for(const [key,j] of Object.entries(rest.nodes)){
 const delta=limits(key).map((x,i)=>{
  let s=evaluate(poses[0],undefined,0,{edits:{[key]:[0,1,2].map(k=>k===i?Math.min(12,x):0)}})
  return +angular(s.nodes[key].q,j.q).toFixed(5)
 })
 const range=sample.map(s=>{let n=s.nodes[key];return n.parent?angular(n.q,s.nodes[n.parent].q):angular(n.q,j.q)})
 r.observations[key]={delta,range:[Math.min(...range),Math.max(...range)]}
}
fs.writeFileSync('proof/integrity/preflight.json',JSON.stringify(r,null,2))
console.log(poses.length,Object.keys(rest.nodes).length, r.observations.Head,r.observations.LeftToe)
