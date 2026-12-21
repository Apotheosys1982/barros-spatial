// Calibrated orthographic RGBD capture from the six canonical directions.
// Only nearest-pixel observations, not the source vertices, enter the fusion stage.
import {crown} from './tree.js'
import fs from 'node:fs'
import {PNG} from 'pngjs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const base=new URL('./',import.meta.url),G=crown(),{position:P,color:C}=G.attributes,I=G.index.array
const dim=184,r=1.44,span=2*r,step=span/dim,aim=[0,1,0],volume=new Map(),tile=new PNG({width:dim*3,height:dim*2}),cameras=[]
const unit=a=>{const len=Math.hypot(...a)||1;return a.map(x=>x/len)}
let count=0
for(let view=0;view<6;view++){
 const k=view>>1,i=(k+1)%3,j=(k+2)%3,sign=view%2?1:-1
 const d=new Float32Array(dim*dim).fill(-2),observed=[]
 const read=v=>[P.getComponent(v,i)-aim[i],P.getComponent(v,j)-aim[j],sign*(P.getComponent(v,k)-aim[k])]
 for(let s=0;s<I.length;s+=3){
  const [a,b,c]=[I[s],I[s+1],I[s+2]],A=read(a),B=read(b),D=read(c)
  const u=B.map((x,i)=>x-A[i]),v=D.map((x,i)=>x-A[i])
  const area=u[0]*v[1]-v[0]*u[1]
  if(Math.abs(area)<1e-8)continue
  const bounds=(op,l)=>Math.max(0,Math.min(dim-1,Math.floor((r+op(A[l],B[l],D[l]))/step)))
  const x0=bounds(Math.min,0),x1=bounds(Math.max,0),y0=bounds(Math.min,1),y1=bounds(Math.max,1)
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
   let dx=(x+.5)*step-r-A[0],dy=(y+.5)*step-r-A[1]
   const h=(dx*v[1]-dy*v[0])/area,m=(dy*u[0]-dx*u[1])/area
   if(Math.min(h,m,1-h-m)<-1e-8)continue
   const depth=A[2]+h*u[2]+m*v[2],id=x+y*dim
   if(depth<=d[id])continue
   const col=[0,1,2].map(channel=>(1-h-m)*C.getComponent(a,channel)+h*C.getComponent(b,channel)+m*C.getComponent(c,channel))
   d[id]=depth;observed[id]=col
  }
 }
 let hits=0
 for(let id=0;id<d.length;id++){
  if(!observed[id])continue
  hits++
  const x=id%dim,y=Math.floor(id/dim),c=observed[id],p=aim.slice()
  p[i]+=(x+.5)*step-r;p[j]+=(y+.5)*step-r;p[k]+=sign*d[id]
  const pos=4*(x+dim*(view%3)+tile.width*(dim-1-y+dim*(view/3|0)))
  tile.data.set([...c.map(v=>Math.min(255,Math.sqrt(v)*255)),255],pos)
  // Reject depth discontinuities when estimating the slope.
  const slope=s=>Math.abs(d[id+s]-d[id])<.06?(d[id+s]-d[id])/step:0
  const N=[];N[i]=-slope(1);N[j]=-slope(dim);N[k]=sign
  const key=p.map(x=>Math.floor(x/.058)).join('/')
  const value=volume.get(key)||{m:0,p:[0,0,0],c:[0,0,0],n:[0,0,0],faces:new Set()}
  value.faces.add(view)
  const n=unit(N)
  for(let l=0;l<3;l++){value.p[l]+=p[l];value.c[l]+=c[l];value.n[l]+=n[l]}
  value.m++;volume.set(key,value)
 }
 cameras.push({axis:k,sign,screen:[i,j],hits});count+=hits
}
const data=[],pack=x=>Math.round(Math.min(1,Math.max(0,x))*255)
let shared=0,peakError=0
for(const v of volume.values()){
 if(v.faces.size>1)shared++
 const p=v.p.map((x,i)=>(x/v.m-aim[i])/span+.5)
 assert(p.every(x=>x>=0&&x<=1))
 for(let x of p)peakError=Math.max(peakError,span*Math.abs(pack(x)/255-x))
 const normal=unit(v.n)
 data.push(...p.map(pack),pack(Math.min(1,.41+.10*Math.sqrt(v.m))),...v.c.map(x=>pack(Math.sqrt(x/v.m))),...normal.map(x=>pack(x*.5+.5)))
}
assert(shared>300&&peakError<.006)
const bytes=Buffer.from(data),dir=new URL('proof/',base)
fs.mkdirSync(dir,{recursive:true})
fs.writeFileSync(new URL('crown.json',base),JSON.stringify({v:1,stride:10,span,origin:aim,cells:volume.size,data:bytes.toString('base64')}))
fs.writeFileSync(new URL('capture.png',dir),PNG.sync.write(tile))
const report={vertices:P.count,triangles:I.length/3,dim,span,cameras,count,shared,cells:volume.size,peakError,bytes:bytes.length,hash:createHash('sha256').update(bytes).digest('hex')}
fs.writeFileSync(new URL('capture.json',dir),JSON.stringify(report,null,2))
console.log(report)
