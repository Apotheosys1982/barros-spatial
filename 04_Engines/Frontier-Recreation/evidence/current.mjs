import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:800}})
p.on("pageerror",e=>console.log(e.stack));let start=Date.now()
await p.goto('file://'+resolve('dist/index.html')+'?quickplay=1')
await p.waitForFunction(()=>window.worldShell?.stats().calls)
const cold=Date.now()-start
await p.evaluate(async()=>{let c=worldShell.config(); for(const [k,position,target] of [['yard',[13,6,11],[2,1,0]],['home',[-1,1,2.5],[-3,.25,.45]],['roof',[-10,12,-9],[-1.4,6,1.3]]])c.camera.presets[k]={position,target,fov:52};await worldShell.configure(c);worldShell.motion.setMode('director')})
for(let k of ['yard','home','roof']){
 await p.evaluate(k=>worldShell.motion.view(k),k);await p.waitForTimeout(700);await p.screenshot({path:'evidence/current-'+k+'.jpg'})
}
const test=await p.evaluate(async()=>{let a=[],s=performance.now(),l=s;while(l-s<6000){let t=await new Promise(requestAnimationFrame);a.push(t-l);l=t}return {dt:a,stats:worldShell.stats(),heap:performance.memory.usedJSHeapSize}})
fs.writeFileSync('evidence/current.json',JSON.stringify({cold,...test}))
}finally{await b.close()}
