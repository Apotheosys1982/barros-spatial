import {readFileSync as read,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
function glb(path){
 const b=read(path),n=b.readUInt32LE(12),doc=JSON.parse(b.subarray(20,20+n))
 const chunks=doc.bufferViews.map(({byteOffset=0,byteLength})=>b.subarray(n+28+byteOffset,n+28+byteOffset+byteLength))
 return {doc,chunks}
}
const a=glb('../Trick-Pad-152/assets/Canonical.glb'),b=glb('assets/Canonical.glb')
for(const key of ['nodes','skins','materials','images','textures'])assert.deepEqual(a.doc[key],b.doc[key])
const tail=a.doc.meshes.findIndex(m=>m.name==='Ponytail')
const hair=new Set(a.doc.meshes[tail].primitives.flatMap(p=>[p.indices,...Object.values(p.attributes)]).map(i=>a.doc.accessors[i].bufferView))
let unchanged=0
for(const [i,v] of a.chunks.entries())if(!hair.has(i)){assert(v.equals(b.chunks[i]));unchanged++}
let n=0
for(const p of b.doc.meshes[tail].primitives){
 assert.equal(p.targets.length,2)
 const arr=k=>b.chunks[b.doc.accessors[p.attributes[k]].bufferView]
 const j=arr('JOINTS_0'),w=arr('WEIGHTS_0')
 for(let i=0;i<j.length;i+=4){
  assert(j[i]>=5&&j[i+1]<=12)
  assert(Math.abs(w.readFloatLE(i*4)+w.readFloatLE(i*4+4)-1)<.00001)
  n++
 }
}
write('proof/hair-binding.json',JSON.stringify({unchangedBuffers:unchanged,weightedHairVertices:n,originalSkeleton:true}))
console.log(unchanged,n)
