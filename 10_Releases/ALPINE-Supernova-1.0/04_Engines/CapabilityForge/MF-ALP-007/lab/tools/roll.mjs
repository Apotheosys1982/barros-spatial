import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {athlete} from '../src/athlete.js'
import {start,tick,reversal} from '../src/state.js'
import assert from 'node:assert/strict'
const buffer=readFileSync('control/D.glb')
// Numerical deformation check only. Skip the embedded browser material when running in Node.
const n=buffer.readUInt32LE(12), doc=JSON.parse(buffer.subarray(20,20+n))
assert(doc.images.length && doc.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture))
doc.materials=doc.materials.map(m=>({name:m.name}));delete doc.textures;delete doc.images
const clean=Buffer.from(JSON.stringify(doc))
assert(clean.length<=n)
buffer.fill(32,20,20+n);clean.copy(buffer,20)
const model=await athlete(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
import {drive} from './drive.mjs'
const maxStep={}
for(const grab of ['Weddle','Indy']){
 const bone=model.bones.find(b=>b.name===(grab==='Indy'?'LeftWrist':'RightWrist'))
 let prev,largest=0
 drive(q=>{
  if(!q.grab){prev=null;return}
  model.update({...q,grabbing:grab})
  const r=bone.getWorldQuaternion(new T.Quaternion())
  if(prev&&r.angleTo(prev)>largest){
   largest=r.angleTo(prev)
   if(largest>.4)console.log(grab,q.ticks,q.grab,largest)
  }
  prev=r
 })
 maxStep[grab]=largest;assert(largest<.30)
}

writeFileSync('proof/roll.json',JSON.stringify(maxStep,null,2))
