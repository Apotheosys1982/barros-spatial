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
let vertices=0,badNormals=0,weightError=0,bindError=0,markerError=0
const v=new T.Vector3(),r=new T.Vector3(),q=start()
model.update(q)
for(const ob of model.actors){
 ob.skeleton.update()
 const {position,normal,skinWeight:w,skinIndex:j}=ob.geometry.attributes
 for(const a of [position,normal,w,j])assert(a.array.every(Number.isFinite))
 for(const id of j.array)assert(id<model.bones.length)
 for(const id of ob.geometry.index.array)assert(id<position.count)
 vertices+=position.count
 for(let i=0;i<position.count;i++){
  weightError=Math.max(weightError,Math.abs(1-w.getX(i)-w.getY(i)-w.getZ(i)-w.getW(i)))
  if(Math.abs(v.fromBufferAttribute(normal,i).length()-1)>.001)badNormals++
  bindError=Math.max(bindError,ob.getVertexPosition(i,v).distanceTo(r.fromBufferAttribute(position,i)))
 }
}
const samples=[]
for(let i=0;i<1920;i++){
 const t=i/120
 tick(q,{steer:t<10?reversal(t):t<11?-.72:t<12?.7:0,tuck:t>=10&&t<11.8,jump:t>12.3&&t<12.45,brake:t>=14})
 if(i%10)continue
 const p=model.update(q)
 for(const bone of model.bones){
   const {x,y,z}=p[bone.name]
   markerError=Math.max(markerError,bone.getWorldPosition(v).distanceTo(r.set(x,z,-y)))
 }
 let yMin=Infinity,yMax=-Infinity
 for(const ob of model.actors){
  ob.skeleton.update()
  for(let k=0;k<ob.geometry.attributes.position.count;k++){
   ob.getVertexPosition(k,v)
   if(!Number.isFinite(v.x+v.y+v.z))throw Error('nonfinite skinned position')
   yMin=Math.min(yMin,v.y);yMax=Math.max(yMax,v.y)
  }
 }
 samples.push({i,height:q.height,low:yMin,min:yMin-q.height,top:yMax-q.height})
}
const out={vertices,badNormals,weightError,bindError,markerError,triangles:model.triangles,bones:model.bones.length,primitives:model.actors.length,
 surfaceBounds:[Math.min(...samples.filter(s=>!s.height).map(s=>s.min)),Math.max(...samples.filter(s=>!s.height).map(s=>s.min))],samples}
console.log({...out,samples:samples.length})
writeFileSync('proof/skin.json',JSON.stringify(out,null,2))
assert(!badNormals&&weightError<.0001&&bindError<.0001&&markerError<.0001)
assert(out.surfaceBounds[0]>-.012&&out.surfaceBounds[1]<.01)

// Board pitches in flight. Check absolute snow clearance there, rail height on contact.
assert(samples.some(s=>s.height>.9)&&samples.filter(s=>s.height).every(s=>s.low>0))
