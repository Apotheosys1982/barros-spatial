import {MeshoptSimplifier as M} from 'three/addons/libs/meshopt_simplifier.module.js'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const sharp=createRequire(import.meta.url)('./sharp.cjs')
const key=process.argv[2],budget={weddle:125000,triple:125000,helmet:10500,goggles:6800,body:33000,boot:6600,binding:8200,jacket:26000,pants:20500,glove:5200}[key]
const src=fs.readFileSync('local/decoded/'+key+'.glb'),n=src.readUInt32LE(12)
const doc=JSON.parse(src.toString('utf8',20,20+n)),data=src.subarray(28+n)
const prim=doc.meshes[0].primitives[0],a=doc.accessors,b=doc.bufferViews
const buf=v=>data.subarray(v.byteOffset,v.byteOffset+v.byteLength)
const array=(i,T)=>{const v=b[a[i].bufferView];return new T(data.buffer,data.byteOffset+v.byteOffset,v.byteLength/T.BYTES_PER_ELEMENT)}
const pos=array(prim.attributes.POSITION,Float32Array),uv=array(prim.attributes.TEXCOORD_0,Float32Array),idx=array(prim.indices,Uint32Array)
if(!budget||idx.length!==a[prim.indices].count||pos.length/3!==uv.length/2||doc.meshes.length!==1||doc.meshes[0].primitives.length!==1)throw Error('Check master layout')
await M.ready
const [ind,error]=M.simplifyWithAttributes(idx,pos,3,uv,2,[.06,.06],null,3*budget,.03,['Prune'])
const [remap,count]=M.compactMesh(ind),chunks=[]
const sizes={weddle:2048,triple:2048,body:1024,jacket:2048,pants:2048,helmet:1024,goggles:1024,binding:1024,boot:1024,glove:512}
let size=0
for(const [i,v] of b.entries()){
 let out
 const acc=a.find(x=>x.bufferView===i)
 if(!acc){
  const input=sharp(buf(v)).resize(sizes[key])
  const im=doc.images.find(x=>x.bufferView===i)
  out=await (im.mimeType==='image/jpeg'?input.jpeg({quality:92}):input.png()).toBuffer()
 }else if(acc===a[prim.indices]){
  out=Buffer.from(ind.buffer,ind.byteOffset,ind.byteLength);acc.count=ind.length
 }else{
  const stride=v.byteStride,raw=buf(v)
  out=Buffer.alloc(count*stride)
  for(let j=0;j<remap.length;j++)if(remap[j]<count)raw.copy(out,remap[j]*stride,j*stride,j*stride+stride)
  acc.count=count
 }
 v.byteOffset=size;v.byteLength=out.length
 chunks.push(out,Buffer.alloc((-out.length)&3));size+=(out.length+3)&~3
}
doc.buffers=[{byteLength:size}]
const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((-raw.length)&3,32)])
const head=Buffer.alloc(20),bin=Buffer.alloc(8)
head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+size+json.length,8);head.writeUInt32LE(json.length,12);head.write('JSON',16)
bin.writeUInt32LE(size);bin.write('BIN',4)
fs.writeFileSync('local/small/'+key+'.glb',Buffer.concat([head,json,bin,...chunks]))
const result={key,faces:idx.length/3,vertices:count,triangles:ind.length/3,error,resolution:sizes[key],megabytes:size/1e6}
console.log(result);fs.writeFileSync('proof/'+key+'-reduce.json',JSON.stringify(result))
