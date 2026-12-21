// Rebuild only the chestnut hair primitives of the qualified eight-link rig.
// Each guide has a length, lateral sweep, depth, width, curl and strand count.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const blob=fs.readFileSync('../Trick-Pad-152/assets/Canonical.glb')
const n=blob.readUInt32LE(12),doc=JSON.parse(blob.subarray(20,20+n)),raw=blob.subarray(28+n)
const hair=doc.meshes.find(m=>m.name==='Ponytail')
const {sin,cos,PI}=Math
const locks=[
 [.459,-.016,.006,.031,.3,26],[.418,.043,-.017,.024,1.7,20],
 [.373,-.065,-.009,.018,3.9,15],[.429,-.049,.028,.014,2.6,13],
 [.335,.071,.018,.013,4.8,11],[.391,.009,.042,.018,5.9,14],
 [.305,-.025,-.049,.011,.9,10]]
let seed=135
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const parts=hair.primitives.map(()=>({POSITION:[],NORMAL:[],JOINTS_0:[],WEIGHTS_0:[],idx:[],a:[],b:[]}))
for(const [i,[length,dx,dy,width,phase,count]] of locks.entries()){
 for(let j=0;j<count;j++){
  const core=j===0,fine=j>=count-3,sides=core?10:fine?3:5
  const shade=core?[0,1,0,2,1,1,4][i]:[0,0,1,1,2,2,3,4,4][Math.floor(rand()*9)]
  const p=parts[shade],angle=j*2.4,rad=core?0:fine?1.27:.57+.4*rand()
  const len=length*(core?1:.86+.175*rand())
  const curl=rand()*PI*2
  for(let j0=0;j0<=24;j0++){
   const f=j0/24,u=f*len/.448,g=Math.min(1,u/.61),fan=g*g*(3-2*g)
   const taper=(1-f*f*f)**.74,w=width*(.22+.86*sin(Math.min(1,u*1.13)*PI)**.7)*taper
   const a=angle+.49*sin(u*7+phase)+.32*sin(u*10+curl)
   const r=rad*(w+(fine?.009:0)*u),lobe=fan*(.87+.17*sin(phase+u*5))
   const x=dx*lobe+.014*u*sin(u*10+phase)+r*cos(a)
   const y=dy*lobe+.011*u*cos(u*9+phase)+r*.74*sin(a)
   const thick=Math.max(.00024,core?.88*w:fine?.0011*taper:.22*w)
   const v=Math.min(7,Math.max(0,8*u-.5)),k=Math.min(6,Math.floor(v)),m=v-k
   for(let h=0;h<sides;h++){
    const b=h*2*PI/sides,c=cos(b),s=sin(b),off=p.POSITION.length/3
    p.POSITION.push(x+thick*c,1.606+y+thick*.84*s,-.099-len*f)
    p.NORMAL.push(c,s,0)
    p.JOINTS_0.push(5+k,6+k,0,0);p.WEIGHTS_0.push(1-m,m,0,0)
    const flow=fan*f*(.012+.011*i/6)
    p.a.push(flow*sin(phase+u*2),flow*.47*cos(phase),0)
    p.b.push(flow*cos(phase+u*2),flow*.62*sin(phase+u),0)
    const next=off+(h===sides-1?1-sides:1)
    if(j0)p.idx.push(off-sides,off,next,next, next-sides,off-sides)
   }
  }
 }
}
const chunks=doc.bufferViews.map(v=>raw.subarray(v.byteOffset||0,(v.byteOffset||0)+v.byteLength))
function assign(id,data,format){
 const acc=doc.accessors[id],array=new format(data)
 const stride={VEC3:3,VEC4:4,SCALAR:1}[acc.type]
 acc.count=array.length/stride
 assert(Number.isInteger(acc.count)&&data.every(Number.isFinite))
 if(acc.min){
  const groups=[0,1,2].map(i=>array.filter((_,j)=>j%3===i))
  acc.min=groups.map(a=>Math.min(...a));acc.max=groups.map(a=>Math.max(...a))
 }
 chunks[acc.bufferView]=Buffer.from(array.buffer)
}
function delta(data){
 const view=doc.bufferViews.push({buffer:0,target:34962})-1
 const id=doc.accessors.push({bufferView:view,componentType:5126,type:'VEC3',min:[],max:[]})-1
 assign(id,data,Float32Array)
 return {POSITION:id}
}
hair.weights=[0,0]
hair.extras={targetNames:['LockSway','LockFlutter']}
for(const [j,pr] of hair.primitives.entries()){
 const part=parts[j]
 for(const [a,id] of Object.entries(pr.attributes))assign(id,part[a],a==='JOINTS_0'?Uint8Array:Float32Array)
 assert(Math.max(...part.idx)<part.POSITION.length/3)
 assign(pr.indices,part.idx,Uint16Array)
 pr.targets=[delta(part.a),delta(part.b)]
}
const bufs=[]
let size=0
for(const [j,c] of chunks.entries()){
 const pad=Buffer.alloc(-c.length&3)
 Object.assign(doc.bufferViews[j],{byteLength:c.length,byteOffset:size})
 bufs.push(c,pad);size+=c.length+pad.length
}
doc.buffers[0].byteLength=size
const meta=Buffer.from(JSON.stringify(doc)),json=Buffer.concat([meta,Buffer.alloc(-meta.length&3,32)])
const head=Buffer.from(blob.subarray(0,20)),bin=Buffer.alloc(8)
head.writeUInt32LE(28+json.length+size,8);head.writeUInt32LE(json.length,12)
bin.writeUInt32LE(size);bin.write('BIN',4)
fs.writeFileSync('assets/Canonical.glb',Buffer.concat([head,json,bin,...bufs]))
const info={locks,strands:locks.reduce((a,l)=>a+l[5],0),triangles:parts.reduce((a,p)=>a+p.idx.length/3,0)}
console.log(info.strands,info.triangles)
fs.writeFileSync('proof/groom.json',JSON.stringify(info))
