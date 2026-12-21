// Screen candidate representations without changing the scene under review.
import * as T from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import {decode} from '../core/decode.js'
import {sha,json} from '../core/ir.js'
import assert from 'node:assert/strict'
const log=json('proof/Solstice-compile.json'),plan=json('generated/Solstice.json')
const scene=new T.Scene(),report={build:log.output,parts:{},materials:{},baselineBytes:0,bytes16:0,maxPositionErrorMM:0,spreadMM:0,shared:0,crossPart:0,nearPairs:0,gapChangeMM:0}
for(const id of ['house','rooms','garden']){
 const hash=log.steps.find(e=>e.stage==='mesh-'+id).hash,b=readFileSync('.cache/'+hash)
 assert.equal(sha(b),hash)
 await decode(b,scene,()=>new T.MeshStandardMaterial(),[])
}
// Unsigned normalized integer over each local bounding box. Vertices at
// identical world coordinates can diverge when baked in different batches.
scene.updateMatrixWorld()
const coincident=new Map(),owners=new Map(),near=new Map()
scene.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,p=g.attributes.position,uv=g.attributes.uv
 g.computeBoundingBox()
 const min=g.boundingBox.min.toArray(),size=g.boundingBox.getSize(new T.Vector3()).toArray()
 const key=o.userData.stableId
 const entry=report.parts[key]={name:o.name,vertices:p.count,max:0}
 report.baselineBytes+=p.array.byteLength;report.bytes16+=6*p.count+24
 for(let i=0;i<p.count;i++){
  const point=[p.getX(i),p.getY(i),p.getZ(i)]
  const quant=point.map((v,j)=>size[j]===0?v:min[j]+size[j]*Math.round(65535*(v-min[j])/size[j])/65535)
  const err=1000*Math.hypot(...point.map((v,j)=>v-quant[j]))
  entry.max=Math.max(entry.max,err)
  if(!o.isInstancedMesh){
   const pos=new T.Vector3(...point).applyMatrix4(o.matrixWorld),raw=pos.toArray().join(',')
   const q=new T.Vector3(...quant).applyMatrix4(o.matrixWorld)
   if(['windows','fins','shell','deck','portal','screen'].includes(o.userData.assembly)){
    const cell=pos.toArray().map(x=>Math.round(x*10000)).join(',')
    const old=near.get(cell)
    if(!old)near.set(cell,{pos,q,key})
    else if(old.key!==key){
      report.nearPairs++
      report.gapChangeMM=Math.max(report.gapChangeMM,1000*Math.abs(old.q.distanceTo(q)-old.pos.distanceTo(pos)))
    }
   }
   if(coincident.has(raw)){
    report.shared++
    if(owners.get(raw)!==key)report.crossPart++
    report.spreadMM=Math.max(report.spreadMM,q.distanceTo(coincident.get(raw))*1000)
   }else {coincident.set(raw,q);owners.set(raw,key)}
  }
 }
 report.maxPositionErrorMM=Math.max(report.maxPositionErrorMM,entry.max)
 if(!uv||!['fins','portal','windows','deck'].includes(o.userData.assembly)||!plan.materials[o.material.name])return
 const [span]=plan.materials[o.material.name],stat=report.materials[o.material.name]??={span,triangles:0,sharedVQuarter:0,sharedUQuarter:0,uvWrap:0}
 const idx=g.index?.array
 for(let i=0;i<(idx?.length??p.count);i+=3){
  const face=[0,1,2].map(j=>idx?idx[i+j]:i+j)
  const f=k=>{const a=face.map(j=>uv[k](j));return Math.max(...a)-Math.min(...a)}
  let dx=f('getX'),dy=f('getY')
  stat.triangles++;stat.sharedVQuarter+=dy<=.25;stat.sharedUQuarter+=dx<=.25;stat.uvWrap+=dx>1||dy>1
 }
})
report.interpretation='Raw local positions before meshopt, plus 24 bytes of decode bounds per part. Compare paired copies across uninstanced parts and check architectural near-pairs in 0.1 mm world-grid bins. Compare paired copies under independently normalized local positions. Trim counts are optimistic upper bounds for a common 1/4 tile band without chart splits, gutters, scale changes or rotation. A global substitution is rejected if some faces cannot fit. This is a geometric screen only.'
console.log(report.maxPositionErrorMM,report.spreadMM,report.shared,report.crossPart,report.nearPairs,report.gapChangeMM)
assert(report.maxPositionErrorMM>0&&Number.isFinite(report.spreadMM)&&report.spreadMM>=0&&report.shared>0&&Object.keys(report.materials).length>0)
writeFileSync('proof/packing.json',JSON.stringify(report,null,2))
console.log(report.maxPositionErrorMM,report.spreadMM,report.materials.cedar)
