import * as T from 'three'
import {readFileSync as read} from 'node:fs'
const data=read('../MF-ALP-008/masters/Three.glb'),n=data.readUInt32LE(12)
const doc=JSON.parse(data.subarray(20,20+n))
const f=JSON.parse(read('../MF-ALP-008/lab/src/alignment.json')).triple
let a=doc.accessors[doc.meshes[0].primitives[0].attributes.POSITION],v=doc.bufferViews[a.bufferView]
const raw=new Float32Array(data.buffer,data.byteOffset+n+28+(v.byteOffset||0)+(a.byteOffset||0),a.count*3)
const points=[]
for(let i=0;i<raw.length;i+=3){
 let p=new T.Vector3().fromArray(raw,i).sub(new T.Vector3(...f.center)).applyAxisAngle(new T.Vector3(0,1,0),f.yaw).multiplyScalar(f.scale)
 points.push([p.x,-p.z,p.y])
}
for(let h=0;h<1.2;h+=.05){
 const s=points.filter(p=>p[2]>=h&&p[2]<h+.05)
 const clusters=[]
 for(const [x,y,z] of s.sort((a,b)=>a[1]-b[1])){
 let k=clusters.at(-1)
 if(!k||k[1]<y-.042)clusters.push(k=[y,y,x,x])
 k[1]=y;k[2]=Math.min(x,k[2]);k[3]=Math.max(x,k[3])
 }
 console.log(h.toFixed(2),clusters.map(k=>k.map(x=>+x.toFixed(2)).join(' ')).join(' | '))
}
