// Compare profiles during the actual tour. Fixed samples, independent Chrome processes.
// A spatial lattice detects local instability, but does not certify unseen pixels.
import {offline} from './browser.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {digest} from '../core/ir.js'
const frames=936,fps=24,step=8,n=120*67*3
const reference=Buffer.alloc(n*frames)
const stats={frames,fps,dimensions:[960,540],sampling:'x=4+8i, y=4+8j. 120 by 67 samples of display RGB in each frame. Mean absolute channel errors on 0 to 255 scale. Temporal error measures change of the residual between frames.',versions:{}}
for(const [profile,file] of [['full','Solstice.html'],['modular','modular/index.html'],['compact','Solstice-compact.html']]){
 await offline(async(p,build)=>{
  const out=stats.versions[profile]={build,peak:0,mae:0,temporal:0,maxFrameMAE:0,maxFrameAt:0,maxMotionMAE:0,maxMotionAt:0,seconds:[]}
  let previous
  for(let s=0;s<39;s++){
   const batch=await p.evaluate(({s,fps,step})=>{
    const g=rf.gl.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight
    if(w!==960||h!==540)throw Error('Unexpected target')
    const rgba=new Uint8Array(w*h*4),sample=new Uint8Array(120*67*3)
    const b=[]
    for(let f=0;f<fps;f++){
     rf.tour(s+f/fps);rf.draw()
     g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,rgba)
     let i=0
     for(let y=4;y<540;y+=step)for(let x=4;x<w;x+=step){
      let k=(y*w+x)*4
      sample[i++]=rgba[k];sample[i++]=rgba[k+1];sample[i++]=rgba[k+2]
     }
     if(i!==sample.length||g.getError())throw Error('Invalid readback')
     b.push(btoa(String.fromCharCode(...sample)))
    }
    return b
   },{s,fps,step})
   let sum=0,change=0
   for(let k=0;k<fps;k++){
    const f=s*fps+k,A=Buffer.from(batch[k],'base64')
    assert.equal(A.length,n)
    if(profile==='full')A.copy(reference,f*n)
    let err=0,diff=0
    for(let i=0;i<n;i++){
     const d=A[i]-reference[f*n+i]
     out.peak=Math.max(out.peak,Math.abs(d));err+=Math.abs(d)
     if(previous)diff+=Math.abs(d-previous[i]+reference[(f-1)*n+i])
    }
    if(err/n>out.maxFrameMAE){out.maxFrameMAE=err/n;out.maxFrameAt=f/fps}
    if(diff/n>out.maxMotionMAE){out.maxMotionMAE=diff/n;out.maxMotionAt=f/fps}
    previous=A;sum+=err;change+=diff
   }
   out.mae+=sum/(frames*n);out.temporal+=change/((frames-1)*n)
   out.seconds.push({s,mae:sum/(fps*n),change:change/((s?fps:fps-1)*n)})
  }
  console.log(profile,out.mae,out.temporal,out.peak)
 },file)
}
stats.modules=Object.fromEntries(fs.readdirSync('modular').map(k=>[k,digest('modular/'+k)]))
fs.writeFileSync('proof/profile-motion.json',JSON.stringify(stats,null,2))
assert.equal(stats.versions.modular.peak,0)
