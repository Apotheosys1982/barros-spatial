import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {athlete} from '../../MF-ALP-008/lab/src/athlete.js'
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
let sk=model.actors[0].skeleton
for(let [i,b] of sk.bones.entries()){
 let m=sk.boneInverses[i].clone().invert().premultiply(new T.Matrix4().makeRotationX(Math.PI/2))
 console.log(b.name,[0,1,2,3].map(j=>new T.Vector3().setFromMatrixColumn(m,j).toArray().map(n=>+n.toFixed(2)).join(' ')).join(' | '))
}
