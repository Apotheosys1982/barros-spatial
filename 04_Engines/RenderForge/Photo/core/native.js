import * as T from 'three'
import {PNG} from 'pngjs'
import fs from 'node:fs'
import {decode} from './decode.js'
import {json,digest} from './ir.js'
export function palettes(plan){
 const out={},tiers=json('materials/tiers.json')
 for(const [i,[k,[span,rough,met]]] of Object.entries(Object.entries(plan.materials))){
 const master=tiers[k].master||'maps/'+plan.inputs[i>>2]+'.png'
 out[k]={master,sha:digest(master),q:tiers[k].master?-1:i%4,span,rough,met,tier:tiers[k].tier}
 }
 return out
}
export function palette(m){
 const {width:w,data}=PNG.sync.read(fs.readFileSync(m.master))
 const n=m.q<0?w:(w>>1)-12,x=m.q<0?0:m.q%2*(w>>1)+6,y=m.q<0?0:(m.q>>1)*(w>>1)+6
 const swatch=new Float32Array(16*16*3)
 for(let i=0;i<256;i++)for(let u=0;u<12;u++)for(let v=0;v<12;v++){
 let a=x+Math.floor(n*(i%16+(u+.5)/12)/16),b=y+Math.floor(n*((i>>4)+(v+.5)/12)/16)
 for(let j=0;j<3;j++){
 const c=data[(a+b*w)*4+j]/255
 swatch[i*3+j]+=(c<.04045?c/12.92:((c+.055)/1.055)**2.4)*(1-m.met)/144
 }}
 return new Uint8Array(swatch.buffer)
}
export async function native(plan,chunks,swatches,open){
 if(new Uint8Array(new Uint32Array([1]).buffer)[0]!==1)throw Error('RF native triangle stream requires little endian Float32')
 const scene=new T.Scene()
 for(const bytes of chunks)await decode(bytes,scene,k=>new T.MeshStandardMaterial({transparent:k==='glass'}),[])
 scene.getObjectByName(plan.interaction.hinge).rotation.y=open?plan.interaction.swing*Math.PI/180:0
 scene.updateMatrixWorld(true)
 const rgb=c=>new T.Color(c).toArray()
 const lights=plan.practicals.map(([x,y,z,i,r])=>[1,x,y,z,...rgb(plan.lighting.temperature).map(c=>c*i),r,2,0,0,0,0,0])
 lights.push([0,...new T.Vector3(...plan.sun.slice(0,3)).normalize().toArray(),...rgb(plan.sun[3]).map(c=>c*plan.sun[4]),0,0,0,0,0,0,0])
 let len=lights.length*14,triangles=0
 scene.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index||o.geometry.attributes.position).count/3})
 const a=new Float32Array(len+18*triangles)
 a.set(lights.flat())
 const v=new T.Vector3(),mirror=u=>Math.min(15,Math.floor(Math.abs(u-2*Math.floor((u+1)/2))*16))
 scene.traverse(o=>{
 if(!o.isMesh)return
 const m=o.material,g=o.geometry,{position:p,uv}=g.attributes,idx=g.index
 const tint=m.color.toArray(),em=m.emissive.toArray().map(x=>x*m.emissiveIntensity)
 const sw=swatches[m.name]
 const corners=new Float64Array(6)
 const code=x=>Math.round(Math.sqrt(Math.min(1,Math.max(0,x)))*255)
 const sample=(u,v)=>3*(mirror(u)+16*mirror(1-v))
 for(let j=0;j<(idx||p).count;j+=3){
 let u=0,b=0
 for(let t=0;t<3;t++){
 const r=idx?idx.getX(j+t):j+t
 v.fromBufferAttribute(p,r).applyMatrix4(o.matrixWorld).toArray(a,len);len+=3
 if(sw){u+=(corners[t*2]=uv.getX(r));b+=(corners[t*2+1]=uv.getY(r))}
 }
 u/=3;b/=3
 const off=sample(u,b)
 // Keep centroid RGB in its original location and extend the unused normal slots.
 // Offset each tap inward to avoid unrelated colors at UV boundaries.
 if(sw&&!m.transparent){
 for(let t=0;t<3;t++){
 const j=sample(.80*corners[t*2]+.20*u,.80*corners[t*2+1]+.20*b)
 a[len++]=code(tint[0]*sw[j])+256*code(tint[1]*sw[j+1])+65536*code(tint[2]*sw[j+2])
 }
 }else{if(m.transparent)a[len]=-1;len+=3}
 for(let i=0;i<3;i++)a[len++]=tint[i]*(sw?sw[off+i]:1-m.metalness)
 a.set(em,len);len+=3
 }
 })
 if(a.some(v=>!Number.isFinite(v))||len!==a.length)throw Error('invalid native geometry')
 return new Uint8Array(a.buffer)
}
