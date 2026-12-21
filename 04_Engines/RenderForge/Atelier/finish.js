import * as T from 'three'
import source from './textures/study.png'
const cache={},tiles=[]
export async function prepare(){
 const img=new Image();img.src=source;await img.decode()
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d',{willReadFrequently:true})
 for(let i=0;i<4;i++){
 const w=img.width/2,h=img.height/2
 ctx.drawImage(img,i%2*w+9,(i>>1)*h+9,w-18,h-18,0,0,512,512)
 const p=ctx.getImageData(0,0,512,512).data
 const pixels=Float32Array.from({length:512*512},(_,j)=>(p[j*4]+2*p[j*4+1]+p[j*4+2])/4)
 tiles.push({pixels,mean:pixels.reduce((a,b)=>a+b)/pixels.length,p})
 }
}
function maps(kind){
 const floor=kind==='floor',metal=kind==='brass',N=floor?2048:512
 const {pixels,mean,p}=tiles[({oak:0,linen:1,leather:2,stone:3,travertine:3})[kind]??0]
 const color=new Uint8ClampedArray(N*N*4),normal=new Uint8ClampedArray(color.length),rough=new Uint8ClampedArray(color.length)
 const heights=new Float32Array(N*N)
 for(let y=0,j=0;y<N;y++)for(let x=0;x<N;x++,j++){
 let idx=j,v=1,gap=false
 if(floor){
 // Stagger 2.5 metre boards, select a different strip of veneer on each board.
 const row=y>>6,col=(x+row*327)%N>>9,k=(row*71+col*23)%107
 idx=((y%64+k*4)*512)+(k%2?511-(x+row*327)%512:(x+row*327)%512)
 gap=y%64===0||(x+row*327)%512===0
 v=(gap?.32:.86+.19*(k%19)/19)
 }
 const detail=(pixels[idx]-mean)/Math.max(mean,52)
 const fine=Math.sin(191*y+Math.cos(y*149))*.05+Math.cos(x*31+y)*.015
 const h=metal?fine:detail
 heights[j]=gap?-.42:h
 for(let i=0;i<3;i++)color[j*4+i]=floor?p[idx*4+i]*v:220*(1+h*(kind==='travertine'?.18:kind==='stone'?.54:.92))
 color[j*4+3]=255
 rough.set([255,228-h*95,255,255],4*j)
 }
 const strength=({linen:.74,leather:.48,stone:.15,travertine:.12,brass:.6,oak:.38,floor:.18})[kind]??.3
 for(let i=0;i<N*N;i++){
 const x=i%N,a=(heights[x?i-1:i]-heights[x===N-1?i:i+1])*strength,b=(heights[i<N?i:i-N]-heights[i>=N*N-N?i:i+N])*strength
 const s=127/Math.hypot(a,b,1)
 normal.set([128+a*s,128+b*s,128+s,255],4*i)
 }
 function texture(data,srgb=false){
 const t=new T.DataTexture(new Uint8Array(data.buffer),N,N)
 t.wrapS=t.wrapT=floor?T.RepeatWrapping:T.MirroredRepeatWrapping
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=8
 if(floor)t.repeat.set(2,1)
 if(kind==="linen")t.repeat.set(5,5)
 if(kind==="leather")t.repeat.set(5,3)
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true;return t
 }
 return {map:texture(color,true),normalMap:texture(normal),roughnessMap:texture(rough)}
}
export function finish(kind,hex){
 const mapsForSurface=cache[kind]??=maps(kind)
 return new T.MeshStandardMaterial({color:hex,...mapsForSurface,metalness:kind==='brass'?.91:0,roughness:({floor:.44,linen:1,leather:.51,oak:.58,brass:.35,stone:.38,travertine:.41})[kind]??.7})
}
