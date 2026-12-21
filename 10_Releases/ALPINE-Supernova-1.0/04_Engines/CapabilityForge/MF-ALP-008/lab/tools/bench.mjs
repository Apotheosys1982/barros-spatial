import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const duration=Number(process.argv[2]||905),width=Number(process.argv[3]||1280),height=Math.round(width*9/16)
const chrome=await chromium.launch({channel:'chrome'})
const file='proof/run-'+width+'-'+duration+'.json'
const info={app:createHash('sha256').update(readFileSync('ALPINE.html')).digest('hex'),width,height,duration,
 start:new Date().toISOString(),version:chrome.version(),cpu:execFileSync('sysctl',['-n','machdep.cpu.brand_string']).toString().trim(),
 memoryBytes:+execFileSync('sysctl',['-n','hw.memsize']).toString(),os:execFileSync('sw_vers',['-productVersion']).toString().trim(),
 scenario:'Headless offline Chrome, direct file, consecutive live 4-course races with automated keyboard steering, music, snow, assisted tricks and local PB after each first run. rAF intervals and JS step-to-submit only.',samples:[],errors:[]}
function save(){writeFileSync(file,JSON.stringify(info,null,2))}
try{
 const p=await chrome.newPage({viewport:{width,height},offline:true})
 p.on('pageerror',e=>info.errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.click('#gates')
 await p.evaluate(()=>{
   let held,index=0,fast=false
   const all=[],runs=[],line=[-4,-6,1,6,-3,-6,2,7,-3,-6,2,7,-3,-6,1]
   const courses=['ridge','ridge','kestrel','kestrel','basin','basin','park','park']
   let withGhost=0
   const send=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
   function drive(){
    const {state:q,active,seen}=alpine.inspect()
    if(!active&&q.complete){
     const f=alpine.times().frames
     all.push(...f)
     runs.push({course:q.course,time:q.ticks/120,gates:q.score,style:q.style,frames:f.length,withGhost,at:performance.now()})
     held=null;fast=false;withGhost=0
     document.getElementById(courses[++index%courses.length]).click()
     document.getElementById('gates').click()
    }else if(active){
     if(seen.ghostVisible)withGhost++
     const x=(q.course==='ridge'?line:[0,-5,4,-4,4,6,-2,-6,3,0])[q.gate]||0
     const err=x+(index%2?1:-1)-q.x-q.heading*q.v*.35
     const next=Math.abs(err)<.58?null:err<0?'ArrowLeft':'ArrowRight'
     if(next!==held){if(held)send(held,false);if(next)send(next,true);held=next}
     const accelerate=index%2?q.s>133&&q.s<219||q.s>325:q.s<30||q.s>213&&q.s<238
     if(accelerate!==fast){send('KeyW',accelerate);fast=accelerate}
    }
    requestAnimationFrame(drive)
   }
   window.series=()=>all.concat(alpine.times().frames)
   window.laps=runs
   drive()
 })
 await p.waitForFunction(()=>window.alpine.inspect().state.ticks>240)
 info.gpu=await p.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2'),ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
 const first=await p.evaluate(()=>window.series().length)
 do{
  const s=await p.evaluate(()=>{
   const {state,seen,active}=window.alpine.inspect()
   return {at:performance.now(),ticks:state.ticks,geometry:seen.geometry,textures:seen.textures,active,
     heap:performance.memory?.usedJSHeapSize,frames:window.series().length}
  })
  if(!s.active)info.errors.push('inactive poll')
  info.samples.push({...s,swap:execFileSync('sysctl',['-n','vm.swapusage']).toString().trim(),
   pressure:execFileSync('memory_pressure',['-Q']).toString().split('\n').at(-2)})
  save()
  const remaining=duration*1000-(s.at-info.samples[0].at)
  if(remaining<=0)break
  await p.waitForTimeout(Math.min(30000,Math.max(100,remaining)))
 }while(true)
 info.metrics=await p.evaluate(first=>{
  const frames=window.series().slice(first)
  const distributions=[0,1,2].map(k=>{
   const times=frames.map(x=>x[k]).sort((a,b)=>a-b),mean=times.reduce((a,b)=>a+b)/times.length
   const q=p=>times[Math.ceil(p*times.length)-1]
   return {mean,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over50:times.filter(v=>v>50).length}
  })
  return {laps:window.laps,count:frames.length,seconds:distributions[0].mean*frames.length/1000,fps:1000/distributions[0].mean,interval:distributions[0],logic:distributions[1],updateAndSubmit:distributions[2]}
 },first)
 info.end=new Date().toISOString();save();console.log({...info.metrics,laps:info.metrics.laps.length})
}finally{await chrome.close()}
