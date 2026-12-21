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
 scenario:'Headless offline Chrome, direct file, automated reversal, no input after start. rAF intervals and JS step-to-submit only.',samples:[],errors:[]}
function save(){writeFileSync(file,JSON.stringify(info,null,2))}
try{
 const p=await chrome.newPage({viewport:{width,height},offline:true})
 p.on('pageerror',e=>info.errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await p.waitForFunction(()=>window.alpine)
 await p.click('#reversal')
 await p.waitForFunction(()=>window.alpine.inspect().state.ticks>240)
 info.gpu=await p.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2'),ext=g.getExtension('WEBGL_debug_renderer_info');return ext?g.getParameter(ext.UNMASKED_RENDERER_WEBGL):null})
 const first=await p.evaluate(()=>window.alpine.times().frames.length)
 do{
  const s=await p.evaluate(()=>{
   const {state,seen,active}=window.alpine.inspect()
   return {at:performance.now(),ticks:state.ticks,geometry:seen.geometry,textures:seen.textures,active,
     heap:performance.memory?.usedJSHeapSize,frames:window.alpine.times().frames.length}
  })
  if(!s.active)throw Error('suspended')
  info.samples.push({...s,swap:execFileSync('sysctl',['-n','vm.swapusage']).toString().trim(),
   pressure:execFileSync('memory_pressure',['-Q']).toString().split('\n').at(-2)})
  save()
  const remaining=duration*1000-(s.ticks-info.samples[0].ticks)*1000/120
  if(remaining<=0)break
  await p.waitForTimeout(Math.min(30000,Math.max(100,remaining)))
 }while(true)
 info.metrics=await p.evaluate(first=>{
  const frames=window.alpine.times().frames.slice(first)
  const distributions=[0,1,2].map(k=>{
   const times=frames.map(x=>x[k]).sort((a,b)=>a-b),mean=times.reduce((a,b)=>a+b)/times.length
   const q=p=>times[Math.ceil(p*times.length)-1]
   return {mean,p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over50:times.filter(v=>v>50).length}
  })
  return {count:frames.length,seconds:distributions[0].mean*frames.length/1000,fps:1000/distributions[0].mean,interval:distributions[0],logic:distributions[1],updateAndSubmit:distributions[2]}
 },first)
 info.end=new Date().toISOString();save();console.log(info.metrics)
}finally{await chrome.close()}
