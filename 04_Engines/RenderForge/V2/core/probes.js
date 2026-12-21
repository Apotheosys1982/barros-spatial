import * as T from 'three'
// Six first-hit distances, sampled along the regular lattice. Never let
// the separable denoiser span opaque room boundaries or paired occluders.
export function probes(bytes,grid){
 const raw=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4).slice()
 const [X,Y,Z]=grid.counts,N=X*Y*Z
 const [div,wet]=grid.walls
 const step=grid.counts.map((n,i)=>(grid.hi[i]-grid.lo[i])/(n-1))
 const room=i=>{
 const x=grid.lo[0]+i%X*step[0],z=grid.lo[2]+Math.floor(i/(X*Y))*step[2]
 return x<div?0:z<wet?1:2
 }
 const clear=(j,k)=>raw[8*(j+N*k)+7]
 const valid=new Uint8Array(N),stats={invalid:0,blocked:0,filtered:0,nonfinite:0}
 for(let i=0;i<N;i++){
 let d=0;for(let k=0;k<6;k++)d+=+(clear(i,k)<.035)
 valid[i]=+(d<4);stats.invalid+=!valid[i]
 }
 for(const [axis,stride] of [1,X,X*Y].entries()){
 const src=raw.slice(),neighbors=[-1,1]
 for(let j=0;j<N;j++){
 const n=Math.floor(j/stride)%grid.counts[axis],near=[]
 for(let u of neighbors){
 const i=j+stride*u,a=2*axis+(u<0?1:0)
 if(n+u<0||n+u>=grid.counts[axis]||!valid[i])continue
 if(room(j)!==room(i)||valid[j]&&Math.min(clear(j,a),clear(i,a^1))<step[axis]-.008){stats.blocked++;continue}
 near.push(i);stats.filtered++
 }
 if(!near.length)continue
 for(let face=0;face<6;face++)for(let k of [0,1,2,4,5,6]){
 const b=8*(face*N)+k
 let v=2*valid[j]*src[b+j*8];for(let i of near)v+=src[b+i*8]
 raw[b+j*8]=v/(2*valid[j]+near.length)
 }
 }}
 function field(offset){
 const a=new Uint16Array(raw.length/2)
 for(let i=0;i<a.length;i++){
 let v=raw[(i>>2)*8+offset+i%4];if(!Number.isFinite(v))throw Error('Nonfinite irradiance')
 a[i]=T.DataUtils.toHalfFloat(Math.min(2,v))
 }
 const t=new T.Data3DTexture(a,X,Y,Z*6);t.type=T.HalfFloatType;t.format=T.RGBAFormat;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return {value:t}
 }
 return {sky:field(0),bounce:field(4),step,stats}
}
