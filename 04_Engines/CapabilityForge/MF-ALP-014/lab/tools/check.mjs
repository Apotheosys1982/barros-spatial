// This atlas is a fused rider and board per pose. Do not apply this
// single-component check to other assets such as loose, rigged equipment.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {names} from '../src/flow.js'
export function check(b,key){
 const n=b.readUInt32LE(12),doc=JSON.parse(b.toString('utf8',20,20+n))
 assert.equal(b.readUInt32LE(8),b.length)
 assert.equal(doc.meshes.length,1);assert.equal(doc.meshes[0].primitives.length,1)
 const m=doc.meshes[0].primitives[0]
 function read(id,dim,type,code){
  const a=doc.accessors[id],v=doc.bufferViews[a.bufferView]
  assert.equal(a.componentType,code)
  return new type(b.buffer,b.byteOffset+28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*dim)
 }
 const t=read(m.indices,1,Uint32Array,5125),p=read(m.attributes.POSITION,3,Float32Array,5126)
 const parent=new Uint32Array(p.length/3),seams=new Map()
 const root=i=>i===parent[i]?i:parent[i]=root(parent[i])
 for(let i=0;i<parent.length;i++){
  const k=[p[i*3],p[i*3+1],p[i*3+2]].map(a=>{assert(Number.isFinite(a));return Math.round(a*1e5)}).join(',')
  if(!seams.has(k))seams.set(k,i)
  parent[i]=seams.get(k)
 }
 for(let j=0;j<t.length;j+=3){
  for(const k of [1,2]){
   const a=root(t[j]),c=root(t[j+k])
   if(a!==c)parent[Math.max(a,c)]=Math.min(a,c)
  }
 }
 const groups=new Set()
 for(const i of t){assert(i<parent.length);groups.add(root(i))}
 assert.equal(groups.size,1,key+' has detached geometry')
 return {vertices:parent.length,triangles:t.length/3,islands:groups.size}
}
const result={}
for(const k of Object.keys(names)){
 const a=check(fs.readFileSync('atlas/'+k+'.glb'),k)
 assert.equal(fs.statSync('atlas/'+k+'.bin').size,a.vertices*8)
 result[k]=a
}
console.log('Checked '+Object.keys(result).length+' rider meshes')
