import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {athlete} from './actor.mjs'
import assert from 'node:assert/strict'
const buffer=readFileSync('../MF-ALP-008/lab/control/D.glb')
// Numerical deformation check only. Skip the embedded browser material when running in Node.
const n=buffer.readUInt32LE(12), doc=JSON.parse(buffer.subarray(20,20+n))
assert(doc.images.length && doc.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture))
doc.materials=doc.materials.map(m=>({name:m.name}));delete doc.textures;delete doc.images
const clean=Buffer.from(JSON.stringify(doc))
assert(clean.length<=n)
buffer.fill(32,20,20+n);clean.copy(buffer,20)
const model=await athlete(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
import {sample,guide,start,end,keys} from './atlas.mjs'
let report=[]
for(const exit of [0,2890,2932,2956]){
 const max={},last={}
 let d=0
 for(let t=start;t<=end;t++){
  const s=sample(t,exit),pose=guide(s)
  model.update({...s.q,pose})
  for(let bone of model.bones){
   const k=bone.name,q=bone.getWorldQuaternion(new T.Quaternion())
   if(last[k]){
    const diff=last[k].angleTo(q)*180/Math.PI
    if(diff>(max[k]?.diff||0))max[k]={diff,t}
   }
   last[k]=q
  }
  if(s.q.grab>.9999){
   const hand=model.actors.find(o=>o.name==='Left_Glove')
   hand.skeleton.update()
   let min=Infinity,pt
   for(let i=0;i<hand.geometry.attributes.position.count;i++){
    const b=hand.getVertexPosition(i,new T.Vector3())
    let delta=Math.hypot(b.x-.132,b.y)
    if(delta<min){min=delta;pt=b}
   }
   if(t===2944)console.log('glove',min,pt)
   d=Math.max(d,min)
  }
 }
 report.push({exit,max,d})
 console.log(exit,Object.entries(max).sort((a,b)=>b[1].diff-a[1].diff).slice(0,4))
}
writeFileSync('proof/joints.json',JSON.stringify(report,null,2))
