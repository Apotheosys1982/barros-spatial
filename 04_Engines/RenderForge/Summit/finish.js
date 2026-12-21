import * as T from 'three'
const cache={}
function maps(kind){
 const N=512, a=new Uint8Array(N*N*4),b=new Uint8Array(a.length)
 let seed=18234
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const lut=Array.from({length:65536},rand)
 function noise(x,y,n){
  x*=n;y*=n
  let i=Math.floor(x),j=Math.floor(y),p=x-i,q=y-j
  const h=(u,v)=>lut[((u+n*16)%n)+256*((v+n*16)%n)]
  return (1-q)*((1-p)*h(i,j)+p*h(i+1,j))+q*((1-p)*h(i,j+1)+p*h(i+1,j+1))
 }
 for(let i=0;i<N*N;i++){
  const x=i%N/N,y=Math.floor(i/N)/N,r=rand(),f=noise(x,y,4)+.55*noise(x,y,12)+.32*noise(x,y,34)+.14*noise(x,y,120)
  let v=.88,h=r
  if(kind==='oak'){
   const grain=y*75+f*2.6+noise(x,y,8)
   v=.62+.23*f+.07*Math.cos(6.283*grain)+.075*r;h=v
  }else if(kind==='linen'){
   h=.32*r+.44*noise(x,y,220)+.24*Math.sin(804*x)*Math.sin(804*y)
   v=.69+.32*h+.085*f
  }else if(kind==='leather'){
   h=noise(x,y,214)*.65+r*.35;v=.74+.14*f+.085*h
  }else if(kind==='brass'){
   v=.78+.14*lut[Math.floor(y*N)]+.08*r;h=v
  }else {
   const vein=Math.abs(Math.sin(6.283*(x-y*.62+.19*f+.12*Math.sin(y*6.283+x*3.14)+.024*noise(x,y,32))))
   v=kind==='stone'?.23+.27*f+.8*Math.exp(-vein*22)+.085*r:.64+.15*f+.08*r+.08*Math.sin(30*y+f*10)
   h=r*.17+v*.45
  }
  a.fill(Math.min(255,255*v),i*4,i*4+3);a[i*4+3]=255
  b.set([Math.max(0,h*255),255*(.70+.25*r),255,255],i*4)
 }
 function tex(data,color){
 const t=new T.DataTexture(data,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=4
 if(color)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true;return t
 }
 return [tex(a,true),tex(b,false)]
}
export function finish(kind,hex){
 const [map,bumpMap]=cache[kind]??=maps(kind)
 const metal=kind==='brass'
 return new T.MeshStandardMaterial({color:hex,map,bumpMap,roughnessMap:bumpMap,bumpScale:kind==='linen'?.0018:.001,metalness:metal?.84:0,roughness:({linen:.98,leather:.5,oak:.55,brass:.38,stone:.65,travertine:.35})[kind]??.7})
}
