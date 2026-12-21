// Ablate living room, canopy and vanity components without changing the build.
import {offline} from '../tests/browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await offline(async(p,build)=>{
const data=await p.evaluate(()=>{
 const {pose,s,gl,scene,draw}=rf,ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
 const points=scene.children.filter(o=>o.isPointLight),sun=scene.children.find(o=>o.isDirectionalLight),sky=scene.children.find(o=>o.isHemisphereLight)
 const lights=[...points,sun,sky],strength=lights.map(o=>o.intensity)
 const frames={},a=new Uint8Array(w*h*4)
 for(let sceneId of ['street','living','bath']){
  pose(sceneId);s.door=0;const samples=frames[sceneId]={}
  for(let test of ['all','noPractical','noHemisphere','noSun','noBounce','restored']){
   lights.forEach((l,i)=>l.intensity=((l.isPointLight&&test==='noPractical')||(l===sun&&test==='noSun')||(l===sky&&test==='noHemisphere'))?0:strength[i])
   s.gi=+(test!=='noBounce');draw()
   ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,a)
   let total=0,center=0
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(w*y+x),v=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2]
    total+=v
    if(x>=w/4&&x<3*w/4&&y>=h/4&&y<3*h/4)center+=v
   }
   samples[test]={frame:total/(w*h),center:center*4/(w*h),error:ctx.getError()}
  }
 }
 return {frames,w,h,lights:strength}
})
for(let o of Object.values(data.frames)){
 assert(Math.abs(o.restored.frame-o.all.frame)<.05)
 assert(Object.values(o).every(x=>x.error===0))
}
fs.writeFileSync('proof/isolation.json',JSON.stringify({build,...data,interpretation:'Mean 8-bit display luma of whole frame and central half-width, half-height. One runtime term disabled per trial. The probe sky, cached reflections and prior light bakes stay fixed. Differences are not additive.'},null,2))
},'Continuity.html',640)
