import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {compile,json,sha} from '../core/ir.js'
import {encode} from '../core/encode.js'
import {decode} from '../core/decode.js'
import {header} from '../core/layout.js'
const report={},plan=compile(json('scenes/solstice.json'))
for(const zone of ['house','rooms','garden']){
 const fn=(await import('../src/'+zone+'.js'))[zone],rx=[]
 for(let compact of [false,true]){
  const buf=await encode(zone,fn,plan,compact),{meta}=header(buf),scene=new T.Scene(),blocks=[],meshes=[]
  assert.throws(()=>header(buf.subarray(0,-1)))
  await decode(buf,scene,()=>new T.MeshStandardMaterial(),blocks)
  scene.traverse(o=>{if(o.isMesh)meshes.push(o)})
  rx.push({meshes,blocks,meta,bytes:buf.length,sha:sha(buf)})
 }
 const [a,b]=rx
 assert.deepEqual(a.blocks,b.blocks);assert.equal(a.meshes.length,b.meshes.length)
 let triangles=0,rotated=0,values=0
 for(const [k,node] of b.meshes.entries()){
  const old=a.meshes[k]
  for(let attr of ['instanceMatrix','instanceColor'])assert.deepEqual(old[attr]?.array,node[attr]?.array)
  assert.equal(old.userData.stableId,node.userData.stableId)
  const [x,y]=[old.geometry,node.geometry],ix=x.index?.array,iy=y.index?.array
  const n=ix?.length||x.attributes.position.count
  assert.equal(n,iy?.length||y.attributes.position.count)
  assert.equal(n%3,0)
  const rows=Object.keys(x.attributes).map(key=>{
   const as=g=>g.attributes[key],view=g=>new Uint32Array(as(g).array.buffer,as(g).array.byteOffset,as(g).array.length)
   assert.equal(as(x).itemSize,as(y).itemSize)
   values+=n*as(x).itemSize
   return [view(x),view(y),as(x).itemSize]
  })
  function same(i,offset){
   for(let j=0;j<3;j++){
    const l=i+j,r=i+(j+offset)%3,a=ix?ix[l]:l,b=iy?iy[r]:r
    for(let t=0;t<rows.length;t++){
     const [v,w,m]=rows[t]
     for(let c=0;c<m;c++)if(v[a*m+c]!==w[b*m+c])return false
    }
   }
   return true
  }
  triangles+=n/3
  for(let i=0;i<n;i+=3)if(!same(i,0)){
   if(!same(i,1)&&!same(i,2))throw Error('Round trip '+node.name+' face '+i/3)
   rotated++
  }
 }
 report[zone]={bytesBefore:a.bytes,bytesAfter:b.bytes,decodedBefore:a.meta.original,decodedAfter:b.meta.original,triangles,rotated,values,sha:b.sha}
 console.log(report[zone])
}
fs.writeFileSync('proof/mesh.json',JSON.stringify(report,null,2))
