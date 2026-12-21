import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {execSync} from 'node:child_process'
import {digest} from '../core/ir.js'
import {atomic} from '../core/cache.js'
const path=process.argv[2]||'Solstice.html', data={path,date:new Date(),hash:digest(path),hardware:execSync('sysctl -n hw.memsize machdep.cpu.brand_string').toString(),startup:[],samples:[],errors:[],tiers:{}}
const save=()=>atomic('proof/endurance.json',JSON.stringify(data,null,2))
for(let i=0;i<3;i++){
 const start=performance.now(),b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
 try{
 const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
 data.browser=b.version()
 p.on('crash',()=>{data.errors.push('Page crashed');save()})
 await p.addInitScript(()=>{window.glEvents=[];document.addEventListener('webglcontextlost',()=>glEvents.push(performance.now()),true)})
 p.on('pageerror',e=>data.errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&data.errors.length<10)data.errors.push(m.text().slice(0,650))})
 await p.addInitScript(()=>{
 window.timings={}
 for(let k of ['linkProgram','compileShader','getProgramParameter']){
 let proto=WebGL2RenderingContext.prototype,orig=proto[k],metric=timings[k]={count:0,max:0,total:0}
 proto[k]=function(...args){let a=performance.now(),r=orig.apply(this,args),dt=performance.now()-a;metric.count++;metric.total+=dt;metric.max=Math.max(metric.max,dt);return r}
 }
 })
 await p.goto(pathToFileURL(process.cwd()+'/'+path).href);await p.waitForFunction(()=>window.rf)
 data.startup.push(performance.now()-start);save()
 if(i<2)continue
 await p.exposeFunction('sample',r=>{
 const {tier,metrics,...rest}=r
 if(tier)data.tiers[tier]=metrics
 data.samples.push({...rest,system:execSync(`pmset -g therm; ps -axo rss=,comm= | awk '/Google Chrome/{s+=$1} END{print "Chrome combined RSS KiB, may double count shared pages",s}'; sysctl -n vm.swapusage; memory_pressure -Q; pmset -g batt; pmset -g | grep lowpowermode || true`).toString()});save();console.log(rest.seconds,metrics?.fps)
 })
 data.environment=await p.evaluate(()=>{
 rf.freeze()
 const g=rf.gl.getContext()
 return [g.drawingBufferWidth,g.drawingBufferHeight,devicePixelRatio,rf.view.target.samples,g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),rf.s.probeStats,rf.compression]
 })
 data.result=await p.evaluate(async()=>{
 const frame=()=>new Promise(requestAnimationFrame),milestones=Array.from(new Set([15,60,300,900,...Array.from({length:15},(_,i)=>(i+1)*60)])).sort((a,b)=>a-b),sync=()=>rf.gl.getContext().getError()
 const summarize=times=>{
 const a=times.slice().sort((a,b)=>a-b),q=x=>a[Math.floor(x*a.length)]
 return {n:a.length,fps:1000*a.length/a.reduce((x,y)=>x+y,0),median:q(.5),p95:q(.95),p99:q(.99),max:a.at(-1),over50:a.filter(x=>x>50).length,over100:a.filter(x=>x>100).length}
 }
 const submit=[],bucket=[],times=[],zones={porch:[],living:[],bed:[],bath:[]}
 let prev=await frame(),t0=prev,minute=0,zone
 while(milestones.length){
 const t=(prev-t0)/1000,sec=t%39
 const a=performance.now();rf.tour(sec);rf.draw();submit.push(performance.now()-a);const now=await frame(),dt=now-prev;prev=now
 bucket.push(dt);times.push(dt);zones[sec<8?'porch':sec<23?'living':sec<32?'bed':'bath'].push(dt)
 const seconds=(now-t0)/1000
 if(seconds>=minute||seconds>=milestones[0]){
 let tier=seconds>=milestones[0]?milestones.shift():null
 if(seconds>=minute)minute+=60
 window.sample({seconds,interval:summarize(bucket.splice(0)),cpuSubmitMS:submit.slice(-60).reduce((a,v)=>a+v,0)/Math.min(submit.length,60),canopy:rf.grove.stats(),pane:rf.s.paneStats,policy:rf.resources.stats,heap:performance.memory.usedJSHeapSize,gl:sync(),contextsLost:glEvents.slice(),resource:rf.gl.info.memory,mirror:rf.s.mirrorFrames,tier,metrics:tier?summarize(times):null,timings})
 }
 }
 return {submissionTimeMS:((({fps,...rest})=>rest)(summarize(submit))),zones:Object.fromEntries(Object.entries(zones).map(([k,a])=>[k,summarize(a)])),timings,frames:times.length,mirror:rf.s.mirrorFrames}
 })
 await p.waitForTimeout(200);save()
 }finally{await b.close()}
}
