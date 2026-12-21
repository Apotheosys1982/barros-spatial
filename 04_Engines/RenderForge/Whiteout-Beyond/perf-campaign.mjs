import {run} from './browser.mjs'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const data={mode:'Headless Chrome offline. Continuous yaw cycles in three post-encounter scenes. Real requestAnimationFrame timing with live draws, no capture.',sha256:createHash('sha256').update(fs.readFileSync('WHITEOUT.html')).digest('hex'),runs:[]}
for(const [w,h] of [[1280,720],[1920,1080]])await run(async(p,info)=>{
 await p.evaluate(()=>localStorage.setItem('whiteout-beyond-v1',JSON.stringify({version:1,step:19,elapsed:180,repairs:17,level:1,found:[20]})))
 await p.reload();await p.waitForFunction(()=>!!window.rf)
 await p.evaluate(()=>rf.inspect());await p.click('#play')
 const results=await p.evaluate(async()=>{
  const ctx=rf.gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info')
  const next=()=>new Promise(requestAnimationFrame),samples=[]
  let prev=await next()
  for(const [name,x,z] of [['shore',-7,-70],['generator',2,-125],['court',-6,-158]]){
   rf.body.position.splice(0,3,x,0,z)
   let start=prev,t=prev,raw=[]
   while(t-start<21500){
    t=await next()
    const dt=t-prev
    if(t-start>=1500)raw.push(dt)
    rf.look(.82*Math.sin((t-start)*.00086),.07+.1*Math.cos(t*.001))
    rf.step(Math.min(.067,dt/1000));prev=t
   }
   const sorted=raw.slice().sort((a,b)=>a-b)
   samples.push({name,frames:raw.length,fps:1000*raw.length/raw.reduce((a,b)=>a+b),p95:sorted[Math.floor(raw.length*.95)],over33:raw.filter(x=>x>33.34).length,max:sorted.at(-1),raw})
  }
  return {samples,device:ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):'masked',width:ctx.drawingBufferWidth,height:ctx.drawingBufferHeight,lost:rf.state().lost,error:ctx.getError(),mode:rf.state().mode}
 })
 assert.equal(results.lost+results.error,0);assert.equal(results.mode,'play')
 data.runs.push({...info,...results})
 console.log(w,results.device,results.samples.map(s=>[s.name,s.fps,s.p95]))
 fs.writeFileSync('proof/perf.json',JSON.stringify(data,null,1))
},w,h)
