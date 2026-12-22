import {poses,rest,evaluate,limits,rad} from '../MotionForge.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const a=poses[14],base=evaluate(a),result={}
for(const side of ['Left','Right']){
 for(const [part,axis,degrees] of [['Ankle',2,10],['Midfoot',2,9],['Forefoot',2,8],['MiddleMCP',0,1],['Toe',0,15],['Elbow',1,35],['Wrist',0,12],['Clavicle',1,15],['Clavicle',2,13],['Hip',1,20],['Knee',1,9]]){
  const k=side+part
  const row=result[k+axis]=[]
  for(const sign of [-1,1]){
   const v=[0,0,0];v[axis]=sign*degrees
   const f=evaluate(a,a,0,{edits:{[k]:v}})
   const movement=base.nodes[k].q.angleTo(f.nodes[k].q)/rad
   row.push({sign,degrees,movement,blocked:f.blocked})
  }
  if(!row.some(o=>o.movement>.001))console.log(k,row)
 }
}
for(const key of ['Head','Cervical','Lumbar','Thorax','Pelvis']){
 const n=result[key]=[]
 for(let i=0;i<3;i++){
  const v=[0,0,0];v[i]=11
  const f=evaluate(poses[0],undefined,0,{edits:{[key]:v}})
  const delta=rest.nodes[key].q.angleTo(f.nodes[key].q)/rad
  assert(delta>1)
  n.push({axis:i,delta,head:rest.nodes.Head.q.angleTo(f.nodes.Head.q)/rad})
 }
}
fs.writeFileSync('proof/integrity/unloaded.json',JSON.stringify({anchor:a.id,axial:'General.NeutralStanding',result},null,2))
