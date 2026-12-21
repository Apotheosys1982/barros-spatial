// Compare the unmodified releases, not instrumented rebuilds. Timer query
// brackets the browser's animation callback, independent of game FPS display.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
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
const out=[]
for(const f of ['dist/index.html','evidence/stable.html','evidence/stable.html','dist/index.html']){
 const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
 try {
  const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
  await p.addInitScript(instrument)
  await p.addInitScript(()=>{let v=194723;Math.random=()=>((v=(Math.imul(v,1664525)+1013904223)>>>0)/4294967296)})
  const t=Date.now()
  await p.goto('file://'+resolve(f)+'?quickplay=1&view=overview&light=daylight')
  await p.waitForFunction(()=>window.worldShell?.stats().calls)
  const run={f,startMs:Date.now()-t,views:{}}
  await p.evaluate(()=>worldShell.motion.setMode('director'))
  for(const v of ['overview','pool','kitchen','roof-garden','park']){
   await p.evaluate(v=>worldShell.motion.view(v),v)
   await p.waitForTimeout(420)
   run.views[v]=await p.evaluate(async()=>{
    window.rows=[];window.run=true
    await new Promise(r=>setTimeout(r,1100))
    const sample=rows.slice()
    await new Promise(r=>setTimeout(r,180))
    window.run=false;return sample
   })
  }
  out.push(run)
  const m=Object.values(run.views).flat().map(r=>r.gpu).filter(Boolean).sort((a,b)=>a-b)
  console.log(f,run.startMs,m.length,m[Math.floor(m.length/2)])
  fs.writeFileSync('evidence/light-trade.json',JSON.stringify(out))
 }finally{await b.close()}
}
