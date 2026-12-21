// Compare the unmodified releases, not instrumented rebuilds. Timer query
// brackets the browser's animation callback, independent of game FPS display.
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const names=['WorldForge','Frontier-Recreation','Frontier-Performance']
const output='evidence/matched.json',data={runs:[],errors:[],external:[],hashes:{},modes:[]}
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
 for(const name of ['blank',...names]){
  const p=await open(name)
  const m={name,conditions:condition(),samples:[]}
  for(const capture of [false,true,false]){
   if(m.samples.length)await p.cast(capture)
   await p.waitForTimeout(600)
   const t=await p.evaluate(async()=>{let l=await new Promise(requestAnimationFrame),end=l+2100,a=[];while(l<end){let t=await new Promise(requestAnimationFrame);a.push(t-l);l=t}
    return {visible:document.visibilityState,dt:a,fps:a.length*1000/a.reduce((x,y)=>x+y)}})
   m.samples.push({capture,...t})
  }
  data.modes.push(m);console.log(name,m.samples.map(t=>t.fps.toFixed(2)));save();await p.close()
 }
 for(const [round,order] of [[0,[0,1,2]],[1,[1,2,0]],[2,[2,0,1]]]){
  for(const i of order){
   const name=names[i],p=await open(name)
   const item={name,round,conditions:condition(),openMs:p.openMs,route:[]}
    const measure=()=> p.evaluate(async()=>{
     window.rows=[];window.run=true
     await new Promise(ok=>setTimeout(ok,1350))
     const keep=rows.slice()
     await new Promise(ok=>setTimeout(ok,160))
     window.run=false
     return {raw:keep,stats:worldShell.stats(),visible:document.visibilityState}
    })
   await p.cast(true)
   for(const view of ['overview','pool','kitchen','roof-garden','park']){
    await p.evaluate(v=>worldShell.motion.view(v),view)
    await p.waitForTimeout(500)
    const sample=await measure()
    item.route.push({view,...sample})
    if(!round)await p.screenshot({path:'evidence/'+name+'-'+view+'.jpg',quality:92})
   }
   if(i!==0){
    item.special=[]
    await p.goto('file://'+resolve('../'+name+'/dist/index.html'))
    p.setDefaultTimeout(4500)
    await p.click('#start-game')
    for(const view of ['editor','bird']){
     if(view==='editor'){
      await p.evaluate(()=>worldShell.recreation.go('nest',0))
      await p.waitForTimeout(530);await p.click('#rec-use')
      await p.waitForTimeout(450);await p.click('#rec-extra')
      await p.click('[data-part=ottoman]')
     }else{
      await p.click('[data-c=close]')
      await p.evaluate(()=>worldShell.recreation.go('perch'))
      await p.waitForTimeout(710);await p.click('#rec-use')
     }
     await p.waitForTimeout(760)
     const state=await p.evaluate(()=>[worldShell.recreation.hf.editing,worldShell.recreation.party.active])
     if(!state[view==='editor'?0:1])throw Error(view+' not active')
     const sample=await measure()
     item.special.push({view,...sample})
     if(!round)await p.screenshot({path:'evidence/'+name+'-'+view+'.jpg',quality:92})
    }
   }
   await p.cast(false);data.runs.push(item);save()
   console.log(name,round,item.route.map(a=>a.raw.length));await p.close()
  }
 }
}finally{save();await b.close()}
