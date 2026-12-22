import fs from 'node:fs'
import assert from 'node:assert/strict'
import {poses,profiles,library,path,sample,rest,evaluate,serialize,rad} from '../MotionForge.mjs'
const output={at:new Date(),library:{},sequences:{},checks:[],nodes:Object.keys(rest.nodes).length}
const max=(a,b)=>Math.max(a||0,b)
function check(f,record){
 const n=f.nodes
 for(const [key,{parent,p,q}] of Object.entries(n)){
  assert(p.toArray().every(Number.isFinite)&&Math.abs(q.length()-1)<1e-7)
  assert(parent===rest.nodes[key].parent)
  if(!parent)continue
  const error=Math.abs(n[parent].p.distanceTo(p)-rest.nodes[parent].p.distanceTo(rest.nodes[key].p))
  record.lengthError=max(record.lengthError,error)
  assert(error<1e-7)
 }
 for(const c of f.contacts){
  record.maxConstraintError=max(record.maxConstraintError,c.error)
  if(c.kind!=='target')record.maxContactError=max(record.maxContactError,c.error)
 }
 for(const side of ['Left','Right'])for(const [a,b,c] of [['Hip','Knee','Ankle'],['Shoulder','Elbow','Wrist']]){
  const [u,v,w]=[a,b,c].map(k=>n[side+k].p)
  const angle=v.clone().sub(u).angleTo(w.clone().sub(v))/rad
  record['max'+b]=max(record['max'+b],angle)
 }
}
const defs=[]
for(const p of poses){
 const f=evaluate(p),s=output.library[p.id]={}
 check(f,s)
 assert.deepEqual(f,evaluate(p))
 defs.push({...serialize(f,p,library(p.family)),controls:p})
}
assert(new Set(poses.map(p=>p.id)).size===49)
for(const p of [poses[0],poses[8],...poses.slice(26,30),poses[34],poses[38],poses[44],poses[47]]){
 const list=path(p.family,p),frames=(list.length-1)*120
 const r=output.sequences[p.id]={frames,poses:list.map(k=>k.name)}
 let prev
 for(let i=0;i<=frames;i++){
  const f=sample(list,i/frames)
  check(f,r)
  if(i%43===0)assert.deepEqual(f,sample(list,i/frames))
  if(prev)for(const [k,n] of Object.entries(f.nodes)){
   const a=prev.nodes[k],d=a.p.distanceTo(n.p),angle=a.q.angleTo(n.q)/rad
   if(d>(r.delta||0)){r.delta=d;r.at=[k,i,f.a.name]}
   if(angle>(r.angle||0)){r.angle=angle;r.where=[k,i,f.a.name]}
  }
  prev=f
 }
 console.log(p.name,r.delta.toFixed(3),r.at,r.angle.toFixed(1),r.where,r.maxContactError?.toFixed(4),r.maxKnee?.toFixed(1),r.maxElbow?.toFixed(1))
}
for(const [key,v] of Object.entries(rest.nodes)){
 for(const angle of [30,-30]){
 const x=evaluate(poses[0],undefined,0,{edits:{[key]:[angle,0,0]}})
 const c={joint:key,angle};check(x,c);output.checks.push(c)
 }}
fs.writeFileSync('proof/integrity/kinematics.json',JSON.stringify(output,null,2))
fs.writeFileSync('Postures.json',JSON.stringify({profiles,rest:defs[0],poses:defs}))
