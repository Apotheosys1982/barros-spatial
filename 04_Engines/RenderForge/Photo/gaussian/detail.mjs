// Matched screen-space support, silhouette agreement and local luminance contrast.
// These measurements do not equate sharper edges or larger coverage with better art.
import {PNG} from 'pngjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir='gaussian/proof/'
const {build,views,results}=JSON.parse(fs.readFileSync(dir+'runtime.json'))
const info={build,threshold:'Rec.709 display luma difference above 4 of 255 against off',views:{}}
for(const [view] of views){
 const images={}
 let w,h
 for(const mode of ['off','mesh','gaussian','hybrid']){
  const {width,height,data}=PNG.sync.read(fs.readFileSync(dir+view+'-'+mode+'.png'))
  w=width;h=height
  images[mode]=Float32Array.from({length:w*h},(_,i)=>.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2])
 }
 const {off,mesh}=images,scores=info.views[view]={}
 for(const mode of ['mesh','gaussian','hybrid']){
  const a=images[mode]
  let pixels=0,union=0,intersection=0,contrast=0,preserved=0
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=x+y*w,tp=Math.abs(mesh[i]-off[i])>4,ap=Math.abs(a[i]-off[i])>4
   union+=+(tp||ap);intersection+=+(tp&&ap)
   if(!ap)continue
   pixels++
   const strength=f=>Math.hypot(f[i+1]-f[i-1],f[i+w]-f[i-w])*.5
   contrast+=strength(a)
   if(tp)preserved+=Math.min(strength(a),strength(mesh))
  }
  assert(union>1000)
  const bytes=results[mode].stats.geometryBufferBytes
  scores[mode]={pixels,geometryBufferBytes:bytes,changedPixelsPerKiB:pixels*1024/bytes,
   supportIntersectionOverUnion:intersection/union,meanGradient:contrast/pixels,
   overlapGradientSum:preserved,overlapGradientPerKiB:preserved*1024/bytes}
 }
}
fs.writeFileSync(dir+'detail.json',JSON.stringify(info,null,2))
console.log(info.views.orchard)
