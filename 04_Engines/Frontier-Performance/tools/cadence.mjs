import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
const results=[]
for(const flags of [[],['--disable-frame-rate-limit','--disable-gpu-vsync']]){
 const b=await chromium.launch({channel:'chrome',args:flags})
 try{for(const name of ['blank','WorldForge','Frontier-Recreation','blank']){
 const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
 if(name!='blank'){
 await p.goto('file://'+resolve('../'+name+'/dist/index.html')+'?quickplay=1')
 await p.waitForFunction(()=>window.worldShell?.stats().calls)
 }
 await p.waitForTimeout(850)
 const data=await p.evaluate(async()=>{
 let a=[],s=await new Promise(requestAnimationFrame),l=s
 while(l-s<2200&&a.length<1500){let t=await new Promise(requestAnimationFrame);a.push(t-l);l=t}
 const gl=document.querySelector('canvas')?.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info')
 return {visible:document.visibilityState,fps:1000*a.length/(l-s),gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),timer:!!gl?.getExtension('EXT_disjoint_timer_query_webgl2'),dt:a}
 })
 results.push({name,browser:b.version(),flags,...data});fs.writeFileSync('evidence/cadence.json',JSON.stringify(results));console.log(name,flags.length,data.fps,data.gpu);await p.close()
 }}finally{await b.close()}
}
