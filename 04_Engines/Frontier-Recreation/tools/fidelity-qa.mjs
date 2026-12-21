import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const out='../../09_Verification/worldforge/FG-FIDELITY-004/',before=process.argv.includes('before')
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({offline:true,viewport:{width:1280,height:800}})
page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())});page.on('pageerror',e=>console.error(e))
await page.goto(pathToFileURL(resolve(before?'../../10_Releases/FG-TreeSand-01/index.html':'dist/index.html')).href+'?quickplay=1')
await page.waitForFunction(()=>window.worldShell?.stats().calls)
const presets={kitchen:[[-2.7,1.68,1.42],[-5.6,.89,-1.31]],bath:[[-4.12,4.7,.24],[-5.05,3.83,-1.48]],living:[[-.15,1.63,2.1],[2.42,.65,3.4]],pool:[[3,2.75,-12],[-1,-.2,-8]],deck:[[-4.77,7.4,2.05],[-4.58,6.48,3.37]],entry:[[-5,2.8,12],[-1,2.4,4]],roof:[[-10,12,-9],[-1.4,6,1.3]],plan:[[-1.5,21,1.4],[-1.5,6,1.35]],outside:[[-16,10,-17],[-2,3,-5]],lounge:[[1,7.5,-1.4],[1,6.8,4]]}
await page.evaluate(async views=>{let c=worldShell.config();for(let [name,[position,target]] of Object.entries(views))c.camera.presets[name]={position,target,fov:52};await worldShell.configure(c);worldShell.setLight?.('daylight');worldShell.motion.setMode('director')},presets)
for(let id in presets){
 await page.evaluate(id=>worldShell.motion.view(id),id);await page.waitForTimeout(600)
 await page.screenshot({path:out+(before?'before-':'')+id+'.png'})
 if(id==='roof'){
 let res=await page.evaluate(async()=>{let start=performance.now(),last=start,dt=[];while(last-start<6000){let t=await new Promise(requestAnimationFrame);dt.push(t-last);last=t}dt.shift();dt.sort((a,b)=>a-b);return {gpu:worldShell.capability.gpu,stats:worldShell.stats(),fps:dt.length*1000/dt.reduce((s,v)=>s+v),p95:dt[Math.floor(dt.length*.95)],dt}})
 console.log(res.fps,res.p95,res.stats.camera,res.stats.calls);fs.writeFileSync(out+(before?'before':'after')+'.json',JSON.stringify(res))
 }
}
}finally{await browser.close()}
