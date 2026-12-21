import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
 await p.goto(pathToFileURL(process.cwd()+(process.argv[2]==='previous'?'/../AtelierStudy':'')+'/Aether.html').href)
 await p.waitForFunction(()=>window.rf)
 const report=await p.evaluate(async()=>{
 const {freeze,draw,gl,scene,s}=rf;freeze()
 const result={pixels:[gl.domElement.width,gl.domElement.height],passes:[]}
 for(let i=0;i<425;i++){
 await new Promise(requestAnimationFrame)
 draw(1/60,i/17)
 if(i===24)window.stamp=performance.now()
 if(i>24){
 let next=performance.now();result.passes.push(next-window.stamp);window.stamp=next
 }
 }
 result.frames=result.passes.length
 result.fps=1000*result.frames/result.passes.reduce((a,b)=>a+b)
 result.p95=result.passes.slice().sort((a,b)=>a-b)[379]
 result.objects=gl.info.memory
 result.heap=performance.memory?.usedJSHeapSize
 return result
 })
 fs.writeFileSync('evidence/tour-'+process.argv[2]+'.json',JSON.stringify(report,null,2))
 console.log(report.fps,report.p95)
}finally{await b.close()}
