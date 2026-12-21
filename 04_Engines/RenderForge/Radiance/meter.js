// Synchronous end-to-end frame costs with a one-pixel readback. No adaptive scaling.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
try{
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:50000})
await p.evaluate(()=>{rf.freeze();rf.mode('walk');rf.s.time=0;rf.draw(0)})
const report=[]
for(let width of [1280,1920,2560,3840]){
 await p.setViewportSize({width,height:width*9/16})
 const result=await p.evaluate(()=>{
 const {cam,gl,view,s}=rf
 view.size()
 const ctx=gl.getContext(),pixel=new Uint8Array(4),timings=[]
 cam.fov=73;cam.updateProjectionMatrix()
 for(let i=0;i<36;i++){
 cam.position.set(-6+.26*Math.sin(.11*i),1.22,13.78);cam.lookAt(-6,1.4,8)
 const t=performance.now()
 view.render(s)
 ctx.readPixels(0,0,1,1,ctx.RGBA,ctx.UNSIGNED_BYTE,pixel)
 if(i>=6)timings.push(performance.now()-t)
 }
 const w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
 return {w,h,ms:timings,fps:30000/timings.reduce((a,b)=>a+b),p95:[...timings].sort((a,b)=>a-b)[28],err:ctx.getError(),heap:performance.memory?.usedJSHeapSize,estimatedColorBytes:w*h*8*(1+view.target.samples)}
 })
 report.push(result);console.log(width,result.fps,result.p95,result.err)
}
fs.writeFileSync('evidence/meter.json',JSON.stringify(report,null,2))
}finally{await b.close()}
