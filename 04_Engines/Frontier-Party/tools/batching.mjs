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
// Paired live switch, diagnostic bundle only. Hold clocks at the game's normal rate.
import {build} from 'esbuild'
const result=await build({entryPoints:['src/main.js'],bundle:true,write:false,target:'chrome120',format:'iife',minify:true,loader:{'.jpg':'dataurl','.glb':'binary'},supported:{'inline-script':false},plugins:[{name:'toggle',setup(b){b.onLoad({filter:/\/src\/world\.js$/},({path})=>({contents:fs.readFileSync(path,'utf8').replace('const batch=!room','const batch=!window.skipBatch&&!room'),loader:'js'}))}}]})
const html=fs.readFileSync('index.template.html','utf8').replace('/*__STYLE__*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*__BUNDLE__*/',()=>result.outputFiles[0].text)
fs.writeFileSync('evidence/batch-toggle.html',html)
const b=await chromium.launch({channel:'chrome',args:['--enable-precise-memory-info']})
try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 await p.addInitScript(instrument)
 await p.goto('file://'+resolve('evidence/batch-toggle.html')+'?quickplay=1&view=overview&light=daylight')
 await p.waitForFunction(()=>window.worldShell?.stats().calls)
 await p.evaluate(()=>worldShell.motion.setMode('director'))
 const out=[]
 for(const view of ['overview','pool']){
  await p.evaluate(v=>worldShell.motion.view(v),view)
  await p.waitForTimeout(1200)
  for(const enabled of [true,false,false,true,false,true,true,false]){
   await p.evaluate(on=>window.skipBatch=!on,enabled)
   await p.waitForTimeout(260)
   const raw=await p.evaluate(async()=>{
    window.rows=[];window.run=true
    await new Promise(ok=>setTimeout(ok,850))
    const keep=rows.slice();await new Promise(ok=>setTimeout(ok,140));window.run=false;return keep
   })
   out.push({view,enabled,raw})
  }
 }
 fs.writeFileSync('evidence/batching.json',JSON.stringify(out))
}finally{await b.close()}
