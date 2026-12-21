import * as T from 'three'
import src from './art/textures.png'
import veneer from './art/walnut.png'
let ready
export function palette(){return ready??=make()}
async function make(){
 const img=new Image();img.src=src;await img.decode()
 const n=1024,c=document.createElement('canvas');c.width=c.height=n
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,n,n)
 const pixels=ctx.getImageData(0,0,n,n).data
 const color=new Uint8ClampedArray(pixels.length),normal=new Uint8ClampedArray(pixels.length),rough=new Uint8ClampedArray(pixels.length)
 // Approximate yarn relief from local contrast. Reflect boundaries at repeats.
 const y=i=>(pixels[4*i]+2*pixels[4*i+1]+pixels[4*i+2])/1020
 for(let i=0;i<n*n;i++){
 const x=i%n,h=y(i),a=1.75*(y(x?i-1:i)-y(x<n-1?i+1:i)),b=1.75*(y(i<n?i:i-n)-y(i>=n*n-n?i:i+n))
 const m=127/Math.hypot(a,b,1)
 color.set([0,1,2].map(k=>.26*pixels[4*i+k]+.74*(210*h+43)).concat(255),4*i)
 normal.set([128+a*m,128+b*m,128+m,255],4*i)
 rough.set([255,251-32*h,255,255],4*i)
 }
 function tex(data,srgb){
 const t=new T.DataTexture(new Uint8Array(data.buffer),n,n)
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.generateMipmaps=true
 t.repeat.setScalar(1/.18);t.anisotropy=8;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter
 if(srgb)t.colorSpace=T.SRGBColorSpace
 t.needsUpdate=true;return t
 }
 const maps={map:tex(color,true),normalMap:tex(normal),roughnessMap:tex(rough)}
 const fabric=(name,color)=>new T.MeshPhysicalMaterial({...maps,name,color,roughness:.98,sheen:.34,sheenRoughness:.76,sheenColor:new T.Color(color)})
 img.src=veneer;await img.decode()
 c.width=img.width;c.height=img.height;ctx.drawImage(img,0,0)
 const base=new T.CanvasTexture(c);base.colorSpace=T.SRGBColorSpace
 const w=c.width,h=c.height,l=ctx.getImageData(0,0,w,h).data
 const grain=new Uint8ClampedArray(l.length),oil=new Uint8ClampedArray(l.length)
 for(let i=0;i<w*h;i++){
 const dx=i%w?l[4*i-3]-l[4*i+1]:0,dy=i>=w?l[4*(i-w)+1]-l[4*i+1]:0
 grain.set([128+.24*dx,128+.24*dy,255,255],4*i)
 oil.set([255,247-l[4*i]*.24,255,255],4*i)
 }
 const channel=a=>{const t=new T.DataTexture(new Uint8Array(a.buffer),w,h);t.flipY=true;return t}
 const wood={map:base,normalMap:channel(grain),roughnessMap:channel(oil)}
 const timber=(name,tint,roughness)=>{
 const m=new T.MeshStandardMaterial({...wood,color:tint});m.roughness=roughness;m.name=name
 for(const key of ['map','normalMap','roughnessMap']){
 m[key]=m[key].clone();m[key].repeat.set(.303,.64);m[key].offset.x=.70
 m[key].wrapS=m[key].wrapT=T.MirroredRepeatWrapping;m[key].generateMipmaps=true;m[key].anisotropy=8
 m[key].minFilter=T.LinearMipmapLinearFilter;m[key].magFilter=T.LinearFilter;m[key].needsUpdate=true
 }
 m.normalScale.setScalar(.26);return m
 }
 return {wool:fabric('Alpine fleece',0xeadbc2),cord:fabric('Twisted binding',0xbda68b),coffee:fabric('Umber',0x583321),
 walnut:timber('Oiled walnut',0xfff4ee,.37), ebony:timber('Ebonized ash',0x637987,.53)}
}
