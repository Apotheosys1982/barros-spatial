import {readFileSync as read,writeFileSync as write} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import assert from 'node:assert/strict'
const keys=JSON.parse(read('control/motion.json')).frames,result={}
function resolution(bytes){
 if(bytes[0]===137)return [bytes.readUInt32BE(16),bytes.readUInt32BE(20)]
 assert.equal(bytes.readUInt16BE(0),0xffd8)
 for(let i=2;i<bytes.length;){
  assert.equal(bytes[i],255)
  if([192,193,194,195].includes(bytes[i+1]))return [bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)]
  i+=2+bytes.readUInt16BE(i+2)
 }
 throw Error('JPEG header')
}
for(const file of ['control/A.glb','control/B.glb','control/C.glb','control/D.glb','../masters/Supernova-Motion.glb','../masters/Snowboard.glb']){
 const buf=read(file),n=buf.readUInt32LE(12),d=JSON.parse(buf.toString('utf8',20,20+n)),start=28+n
 let scalars=0
 for(const a of d.accessors.filter(a=>a.componentType===5126)){
  const b=d.bufferViews[a.bufferView],count={VEC2:2,VEC3:3,VEC4:4,MAT4:16,SCALAR:1}[a.type]
  assert(count)
  for(let j=0;j<a.count;j++)for(let k=0;k<count;k++){
   const x=buf.readFloatLE(start+(b.byteOffset||0)+(a.byteOffset||0)+j*(b.byteStride||4*count)+k*4)
   if(!Number.isFinite(x))throw Error(file+' nonfinite')
   scalars++
  }
 }
 const maps=(d.images||[]).map(i=>{const b=d.bufferViews[i.bufferView],p=start+(b.byteOffset||0);return resolution(buf.subarray(p,p+b.byteLength))})
 const bytes=maps.reduce((total,[x,y])=>{let z=0;while(1){z+=x*y*4;if(x===1&&y===1)break;x=Math.max(x>>1,1);y=Math.max(y>>1,1)}return total+z},0)
 const out=result[file]={scalars,maps,rgba8FullMipEstimateBytes:bytes}
 if(!file.includes('Motion'))continue
 // Inspect the actual exported animation without triggering image decoding in Node.
 delete d.images;delete d.textures;d.materials=d.materials.map(m=>({name:m.name}))
 const j=Buffer.from(JSON.stringify(d));assert(j.length<=n);buf.fill(32,20,n+20);j.copy(buf,20)
 const {scene,animations}=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length),'')
 const bones={};let weighted=0
 scene.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isSkinnedMesh)weighted++})
 const mix=new T.AnimationMixer(scene),action=mix.clipAction(animations[0]);action.setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play()
 const v=new T.Vector3(),r=new T.Vector3()
 let error=0
 for(const [i,frame] of keys.entries()){
  mix.setTime(i/30);scene.updateMatrixWorld(true)
  for(const [k,[x,y,z]] of Object.entries(frame)){
   bones[k].getWorldPosition(v);error=Math.max(error,v.distanceTo(r.set(x,z,-y)))
  }
 }
 Object.assign(out,{duration:animations[0].duration,peakMarkerM:error,weighted,checked:keys.length})
 console.log(out);assert(error<.0001&&weighted===12)
}
write('proof/exchange.json',JSON.stringify(result,null,2))
