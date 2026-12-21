// Compare the unmodified releases, not instrumented rebuilds. Timer query
// brackets the browser's animation callback, independent of game FPS display.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const names=['WorldForge','Frontier-Recreation','Frontier-Performance']
const output='evidence/outdoors.json',data={runs:[],errors:[],external:[],hashes:{},modes:[]}
const condition=()=>[new Date().toISOString(),execFileSync('pmset',['-g'],{encoding:'utf8'}).split('\n').find(t=>t.includes('lowpowermode')),execFileSync('osascript',['-l','JavaScript','-e','ObjC.import("Foundation"); $.NSProcessInfo.processInfo.thermalState'],{encoding:'utf8'}).trim()]
function instrument(){
 const old=requestAnimationFrame.bind(window),pending=[]
 let gl,ext
 window.rows=[]
 window.requestAnimationFrame=cb=>old(t=>{
  if(!gl){gl=document.querySelector('canvas')?.getContext('webgl2');ext=gl?.getExtension('EXT_disjoint_timer_query_webgl2')}
  if(!window.worldShell||!gl||!window.run||rows.at(-1)?.t===t)return cb(t)
  while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
   const [q,row]=pending.shift()
   if(!gl.getParameter(ext.GPU_DISJOINT_EXT))row.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
   gl.deleteQuery(q)
  }
  const q=ext&&pending.length<25?gl.createQuery():null
  if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
  const row={t},now=performance.now()
  try{cb(t)}finally{
   row.js=performance.now()-now
   if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push([q,row])}
   const s=worldShell.stats()
   row.calls=s.calls;row.triangles=s.triangles;row.heap=performance.memory.usedJSHeapSize;rows.push(row)
  }
 })
}
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
data.version=b.version();const save=()=>fs.writeFileSync(output,JSON.stringify(data))
async function open(name){
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 p.on('pageerror',e=>data.errors.push([name,e.message]))
 p.on('request',r=>{if(/^http/.test(r.url()))data.external.push(r.url())})
 if(name!=='blank'){
  const f=resolve('../'+name+'/dist/index.html')
  data.hashes[name]=createHash('sha256').update(fs.readFileSync(f)).digest('hex')
  await p.addInitScript(instrument)
  await p.addInitScript(()=>{let v=194723;Math.random=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296)})
  const t=performance.now()
  await p.goto('file://'+f+'?quickplay=1&view=overview&light=daylight')
  await p.waitForFunction(()=>window.worldShell?.stats().calls)
  p.openMs=performance.now()-t
  await p.evaluate(()=>worldShell.motion.setMode('director'))
 }else await p.evaluate(()=>{const div=document.createElement('div');div.style='width:10px;height:10px;background:black';document.body.append(div);div.animate([{transform:'translateX(0px)'},{transform:'translateX(200px)'}],{duration:2000,iterations:Infinity})})
 const c=await p.context().newCDPSession(p)
 c.on('Page.screencastFrame',f=>c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{}))
 p.cast=on=>on?c.send('Page.startScreencast',{format:'jpeg',quality:82,maxWidth:960,maxHeight:600,everyNthFrame:4}):c.send('Page.stopScreencast')
 return p
}
try{
 for(const capture of [false,true]){
  for(const i of [1,2,2,1]){
   const name=names[i],p=await open(name)
   const run={name,capture,conditions:condition(),route:[]}
   if(capture)await p.cast(true)
   for(const view of ['overview','pool']){
    await p.evaluate(v=>worldShell.motion.view(v),view)
    await p.waitForTimeout(1500)
    const sample=await p.evaluate(async()=>{
     window.rows=[];window.run=true
     await new Promise(ok=>setTimeout(ok,2400))
     const raw=rows.slice()
     await new Promise(ok=>setTimeout(ok,180))
     window.run=false
     return {raw,stats:worldShell.stats(),visible:document.visibilityState}
    })
    run.route.push({view,...sample})
   }
   if(capture)await p.cast(false)
   data.runs.push(run);save()
   console.log(name,capture,run.route.map(a=>a.raw.length));await p.close()
  }
 }
}finally{save();await b.close()}
