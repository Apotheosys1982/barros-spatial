import {open} from './open.mjs'
import fs from 'node:fs'
import {execFileSync as exec} from 'node:child_process'
const shell=(n,...args)=>String(exec(n,args)).trim()
const system=()=>({time:new Date(),free:shell('memory_pressure','-Q').split('\n').at(-1),swap:shell('sysctl','-n','vm.swapusage')})
const info={before:system(),processor:shell('sysctl','-n','machdep.cpu.brand_string'),memory:shell('sysctl','-n','hw.memsize'),bytes:fs.statSync('HumanFoundationLab.html').size}
await open(async(p,errors,version)=>{
 info.version=version
 const timer=setTimeout(()=>{info.during=system()},5800)
 try{info.sample=await p.evaluate(async()=>{
  const {ink,poses,canvas,sample,path}=foundation,list=path('Snowboard',poses[26]),c=canvas(1120,700),g=c.getContext('2d')
  const gl=ink.gl.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
  const state=sample(list,0),view={yaw:38,tilt:0,span:2.38,ctr:state.nodes.Pelvis.p.clone().set(0,1.05,0)}
  const startup=performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const t0=await frame(),intervals=[],heap=[]
  let t=t0,last=t
  do{
   ink.draw(g,sample(list,((t-t0)/8200)%1),1,view,c.width,c.height)
   t=await frame()
   intervals.push(t-last);last=t
   if(intervals.length%15===1)heap.push(performance.memory?.usedJSHeapSize)
  }while(t-t0<12250)
  const sorted=intervals.slice().sort((a,b)=>a-b)
  return {pass:'Structural',resolution:[gl.drawingBufferWidth,gl.drawingBufferHeight],renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),startupDomMs:startup,elapsed:t-t0,frames:intervals.length,fps:intervals.length*1000/(t-t0),p95:sorted[Math.ceil(sorted.length*.95)-1],worst:sorted.at(-1),peakSampledJSBytes:Math.max(...heap),intervals:intervals.map(t=>+t.toFixed(2))}
 })}finally{clearTimeout(timer)}
})
info.after=system()
fs.writeFileSync('proof/integrity/performance.json',JSON.stringify(info,null,2))
delete info.sample.intervals;console.log(info)
