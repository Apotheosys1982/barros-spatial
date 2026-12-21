import {chromium} from '../WorldForge/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import http from 'node:http'
import assert from 'node:assert/strict'
const server=http.createServer((req,res)=>{
 if(!/^\/(Micro|Fidelity).html$/.test(req.url))return res.writeHead(404).end()
 res.setHeader('Content-Type','text/html');res.end(fs.readFileSync('dist'+req.url))
}).listen(0,'127.0.0.1')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(let id of ['Micro','Fidelity']){
let page=await browser.newPage({viewport:{width:1120,height:700}})
let requests=[],errors=[]
page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message))
await page.goto('http://127.0.0.1:'+server.address().port+'/'+id+'.html')
await page.waitForFunction(()=>window.lf)
let info=await page.evaluate(async()=>{
 let startup=performance.now(),g=document.querySelector('canvas').getContext('webgl2'),renderer=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 let intervals=[],peak=0,prev=await new Promise(requestAnimationFrame),start=prev
 while(prev-start<10000){
 let t=await new Promise(requestAnimationFrame); intervals.push(t-prev);prev=t;peak=Math.max(peak,performance.memory.usedJSHeapSize)
 }
 let sorted=intervals.slice().sort((a,b)=>a-b)
 return {startup,renderer,peakJS:peak,transfer:performance.getEntriesByType('navigation')[0].transferSize,viewport:[innerWidth,innerHeight],fps:1000*intervals.length/(prev-start),percentiles:[.5,.95,.99].map(q=>sorted[Math.floor(q*sorted.length)]),intervals,...lf}
})
await page.context().setOffline(true)
await page.goto('file://'+process.cwd()+'/dist/'+id+'.html')
await page.waitForFunction(()=>window.lf)
await page.keyboard.press('l')
await page.waitForFunction(()=>lf.light===0)
await page.screenshot({path:'qa/'+id+'Off.png'})
await page.keyboard.press('l')
await page.mouse.click(300,260)
await page.mouse.move(350,250)
await page.waitForTimeout(180)
let mouse=await page.evaluate(()=>[lf.a,!!document.pointerLockElement])
await page.keyboard.press('r')
await page.keyboard.down('w');await page.waitForTimeout(1600);await page.keyboard.up('w')
let collision=await page.evaluate(()=>lf)
await page.keyboard.press('p')
let shot=await page.waitForEvent('download',{timeout:2500}).catch(()=>null)
if(shot)await shot.saveAs('qa/'+id+'Photo.png')
let result={id,info,mouse,collision,requests,errors,photo:!!shot,browser:browser.version(),date:new Date()}
fs.writeFileSync('qa/'+id+'.json',JSON.stringify(result))
console.log(id,info.fps,info.percentiles,info.renderer,mouse,collision,requests,errors,!!shot)
assert(!errors.length&&requests.length===2&&collision.z>=10.15&&collision.z<12)
await page.close()
}
}finally{await browser.close();server.close()}
