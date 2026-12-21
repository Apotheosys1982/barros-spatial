import fs from 'node:fs'
import assert from 'node:assert/strict'
import {MeshoptDecoder} from '../../../PerceptualForge/ALPINE/node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'
const key=process.argv[2]
assert(['master','p2'].includes(key))
const src=fs.readFileSync('Trial01/archive/'+key+'.glb'),n=src.readUInt32LE(12)
const doc=JSON.parse(src.toString('utf8',20,20+n)),data=src.subarray(28+n)
await MeshoptDecoder.ready
const ext='EXT_meshopt_compression',chunks=[]
let size=0
for(const b of doc.bufferViews){
 const t=b.extensions?.[ext],start=t?.byteOffset??b.byteOffset??0
 let buf
 if(t){
   assert.equal(t.buffer,0)
   assert.equal(t.byteStride*t.count,b.byteLength)
   buf=Buffer.alloc(b.byteLength)
   MeshoptDecoder.decodeGltfBuffer(buf,t.count,t.byteStride,data.subarray(start,start+t.byteLength),t.mode,t.filter)
   delete b.extensions[ext]
   if(!Object.keys(b.extensions).length)delete b.extensions
 }else{assert.equal(b.buffer,0);buf=data.subarray(start,start+b.byteLength)}
 b.buffer=0;b.byteOffset=size
 chunks.push(buf,Buffer.alloc((-buf.length)&3))
 size+=(buf.length+3)&~3
}
for(const k of ['extensionsUsed','extensionsRequired'])if(doc[k]){doc[k]=doc[k].filter(e=>e!==ext);if(!doc[k].length)delete doc[k]}
doc.buffers=[{byteLength:size}]
const raw=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([raw,Buffer.alloc((-raw.length)&3,32)])
const head=Buffer.alloc(20),bin=Buffer.alloc(8)
head.write('glTF');head.writeUInt32LE(2,4);head.writeUInt32LE(28+size+json.length,8);head.writeUInt32LE(json.length,12);head.write('JSON',16)
bin.writeUInt32LE(size);bin.write('BIN',4)
const file=fs.openSync('local/decoded/'+key+'.glb','w')
for(const part of [head,json,bin,...chunks])fs.writeFileSync(file,part)
fs.closeSync(file)
