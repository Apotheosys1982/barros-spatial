import {bundle} from './compile.mjs'
import {poses,path,ContactSolver,evaluate,sample,V} from '../MotionForge.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.writeFileSync('proof/test.mjs',await bundle('src/anatomy.js',true))
const {body}=await import('../proof/test.mjs'),m=body()
const report={date:new Date(),mesh:[m.count,m.triangles,m.islands],cases:{},motion:{}}
assert.equal(m.islands,1)
function audit(s){
 const p=m.deform(s).attributes.position,rows=[]
 for(const c of s.contacts.filter(c=>c.normal)){
  let gap=1,end=1,pad=0
  for(const [i,z] of m.cuffs[c.joint]){
   if(z<-.012)continue
   const v=V().fromBufferAttribute(p,i).sub(c.point),d=-v.dot(c.normal)
   const slab=c.kind==='grip'?Math.max(d,-v.dot(c.distal),v.dot(c.distal)-.012):d
   gap=Math.min(gap,slab)
   if(slab<.0001)pad++
   if(Math.abs(v.dot(c.distal))<.009)end=Math.min(end,slab)
  }
  rows.push({joint:c.joint,twist:c.twistDeg,...c.result,gap,end,pad})
 }
 return rows
}
for(const i of [44,40,41,47,48,26,27,28,29,46]){
 const f=evaluate(poses[i]),rows=audit(f)
 report.cases[poses[i].name]=rows
 console.log(poses[i].name,rows.map(r=>[r.locked,r.gap.toFixed(5),r.end.toFixed(5),r.pad]))
}
for(const i of [34,44,47,26,27,28,29]){
 const l=path(poses[i].family,poses[i]),r={steps:0,locked:0,failures:0,reach:0,bend:0,drift:0,min:1,peakGap:-1,low:1,lowestJoint:1}
 let last={}
 for(let j=0;j<l.length-1;j++){
  if(!l[j].hands.some(Boolean)&&!l[j+1].hands.some(Boolean))continue
  for(let t=0;t<=32;t++){
   const s=sample(l,(j+t/32)/(l.length-1)),f=audit(s)
   r.steps++
   if(!s.board)for(const [k,v] of Object.entries(s.nodes))if(/Hand|Wrist|Tip/.test(k))r.lowestJoint=Math.min(r.lowestJoint,v.p.y)
   if(!s.board)for(const v of Object.values(m.cuffs))for(const [k,z] of v)if(z>=-.04)r.low=Math.min(r.low,m.geo.attributes.position.getY(k))
   const next={}
   for(const [k,c] of s.contacts.filter(c=>c.normal).entries()){
    const a=f[k],p=s.nodes[c.joint].p.clone().sub(V(0,s.air,0)).applyAxisAngle(V(1,0,0),-s.edge*Math.PI/180)
    if(!a.locked||!Object.values(c.digits).every(d=>d.engaged))r.failures++
    else r.locked++
    if(last[c.joint])r.drift=Math.max(r.drift,p.distanceTo(last[c.joint]))
    next[c.joint]=p
    r.reach=Math.max(r.reach,a.error);r.bend=Math.max(r.bend,a.angle);r.min=Math.min(r.min,a.gap);r.peakGap=Math.max(r.peakGap,a.end)
   }
   last=next
  }
 }
 if(i>25&&i<30){delete r.low;delete r.lowestJoint}
 report.motion[poses[i].name]=r
 console.log(poses[i].name,JSON.stringify(r))
}
const reject=evaluate(poses[44],undefined,0,{solver:new ContactSolver({support:35})})
assert(reject.contacts.filter(c=>c.normal).every(c=>!c.result.locked&&c.result.angle<35.001))
report.limitRejection=true
fs.writeFileSync('proof/integrity/contact.json',JSON.stringify(report,null,2))
for(const r of Object.values(report.motion))assert(!r.failures&&r.reach<1e-6&&r.drift<1e-6&&(r.lowestJoint??1)>=0&&(r.low??1)>=0&&r.min>-.00001&&r.peakGap<.001)
