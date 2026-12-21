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
const results=[]
for(const force of ['','Weddle','Indy']){
 const data={}
 drive(s=>{
  if(s.grab<.99999)return
  const grab=force||s.grabbing
  const free=grab==='Indy'?'Left':'Right'
  const glove=model.actors.find(a=>a.name===free+'_Glove')
  const p=model.update({...s,grabbing:grab,corrected:true})
  const rig=glove.skeleton,wi=rig.bones.findIndex(b=>b.name===free+'Wrist')
  const ei=rig.bones.indexOf(rig.bones[wi].parent)
  assert.equal(glove.geometry.attributes.skinIndex.getX(0),wi)
  // Palm normals in the neutral forearm basis measured across the knuckles.
  const axis=free==='Left'?Math.PI-.4:-.03
  const palm=new T.Vector3(Math.sin(axis),0,Math.cos(axis))
  const toWorld=rig.bones[wi].matrixWorld.clone().multiply(rig.boneInverses[wi]).multiply(rig.boneInverses[ei].clone().invert())
  palm.transformDirection(toWorld).applyEuler(new T.Euler(s.tip,-s.rotation,0,'XYZ'))
  const d=data[grab]??={samples:0,minDown:1,maxDown:-1}
  // Test actual glove vertices in the board frame, independent of screen side.
  const root=new T.Vector3(p.BoardRoot.x,p.BoardRoot.z,-p.BoardRoot.y)
  const axisY=p.Nose.clone().sub(p.Tail).normalize().applyAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
  const axisX=p.RailB.clone().sub(p.RailA).normalize().applyAxisAngle(new T.Vector3(1,0,0),-Math.PI/2)
  const axisZ=axisX.clone().cross(axisY),v=new T.Vector3()
  const hand=model.actors.find(a=>a.name===(free==='Left'?'Right':'Left')+'_Glove')
  hand.skeleton.update()
  let closest=Infinity,along
  for(let i=0;i<hand.geometry.attributes.position.count;i++){
    hand.getVertexPosition(i,v).sub(root)
    const dist=Math.hypot(v.dot(axisX)-.132,v.dot(axisZ))
    if(dist<closest){closest=dist;along=v.dot(axisY)}
  }
  d.maxNearestVertexToNominalToeEdge=Math.max(d.maxNearestVertexToNominalToeEdge||0,closest)
  d.minAlong=Math.min(d.minAlong??1,along);d.maxAlong=Math.max(d.maxAlong??-1,along)
  d.samples++;d.minDown=Math.min(-palm.y,d.minDown);d.maxDown=Math.max(-palm.y,d.maxDown)
 })
 results.push({force,data})
}
console.log(JSON.stringify(results))
for(const r of results)for(const [name,d] of Object.entries(r.data)){
 assert(d.minDown>.98&&d.samples>0)
 assert(d.minAlong>-.27&&d.maxAlong<.27)
 assert(name==='Weddle'?d.minAlong>0:d.maxAlong<0)
 assert(d.maxNearestVertexToNominalToeEdge<.025)
}
writeFileSync('proof/corrected-palm.json',JSON.stringify(results,null,2))
