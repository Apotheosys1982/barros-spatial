import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const out='../../09_Verification/worldforge/FG-FIDELITY-004/',html=resolve('dist/index.html')
const browser=await chromium.launch({channel:'chrome'})
let report={hash:createHash('sha256').update(fs.readFileSync(html)).digest('hex'),errors:[],runs:[]}
try{
const p=await browser.newPage({viewport:{width:1280,height:800},offline:true})
p.setDefaultTimeout(7000)
p.on('pageerror',e=>{report.errors.push(e.message);console.log(e.message)})
await p.addInitScript(()=>{
 const connect=AudioNode.prototype.connect
 AudioNode.prototype.connect=function(to,...args){
 if(to instanceof AudioDestinationNode){window.tap=this.context.createMediaStreamDestination();connect.call(this,tap)}
 return connect.call(this,to,...args)
 }
})
await p.goto(pathToFileURL(html).href+'?quickplay=1')
await p.waitForFunction(()=>window.worldShell?.stats().calls)
await p.keyboard.press('Shift');await p.keyboard.press('Shift')
await p.waitForFunction(()=>worldShell.motion.snapshot().audio.ready)
report.gpu=await p.evaluate(()=>worldShell.capability.gpu)
for(let i=0;i<10;i++){
 const avatar=i%2?'human':'cat',mode=i%3?'third':'first'
 await p.evaluate(([a,m])=>{
 const motion=worldShell.motion;motion.setAvatar(a);if(!motion.visitRoof())throw Error('missing roof')
 motion.setMode(m)
 },[avatar,mode])
 await p.waitForTimeout(400)
 if(!i)await p.evaluate(()=>{
 const stream=document.querySelector('#scene').captureStream(30)
 stream.addTrack(tap.stream.getAudioTracks()[0])
 window.chunks=[];window.rec=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8,opus',videoBitsPerSecond:6000000})
 rec.ondataavailable=e=>chunks.push(e.data);rec.start()
 })
 await p.keyboard.down('w')
 await p.waitForFunction(()=>!document.querySelector('#nearby-interaction').hidden&&document.querySelector('#nearby-interaction').textContent.includes('tube slide'))
 await p.keyboard.up('w')
 await p.waitForTimeout(290)
 if(!i)await p.screenshot({path:out+'mouth.png'})
 await p.evaluate(()=>{
 window.track=[];window.snaps={};window.tracking=true
 function sample(t){
 const s=worldShell.motion.snapshot(),st=s.stunt
 track.push([t,st?.phase,st?.speed,s.camera,s.player.gait,s.audio.flumeNodes,worldShell.stats().calls])
 if(st&&st.phase==='SwimmingRecovery')window.tracking=false
 if(tracking)requestAnimationFrame(sample)
 }
 requestAnimationFrame(sample)
 })
 await p.keyboard.press('e')
 await p.waitForFunction(()=>worldShell.motion.snapshot().stunt?.id==='tube-slide')
 await p.keyboard.press('e')
 await p.waitForFunction(()=>!worldShell.motion.snapshot().stunt)
 await p.waitForTimeout(450)
 const run=await p.evaluate(()=>{
 const s=worldShell.motion.snapshot(),ride=track.filter(t=>t[1]),delta=ride.slice(1).map((r,i)=>r[0]-ride[i][0]).sort((a,b)=>a-b)
 return {mode:s.mode,avatar:s.avatar,land:s.lastStunt,end:s.player.position,gait:s.player.gait,nodes:s.audio.flumeNodes,impact:s.audio.counts.impact,audioErrors:s.audio.errors,phases:[...new Set(ride.map(r=>r[1]))],fps:1000*delta.length/delta.reduce((a,b)=>a+b),p95:delta[Math.floor(.95*delta.length)],trace:track}
 })
 await p.keyboard.down('s');await p.waitForTimeout(300);await p.keyboard.up('s')
 run.moved=await p.evaluate(end=>Math.hypot(...worldShell.motion.snapshot().player.position.map((v,i)=>v-end[i])),run.end)
 report.runs.push(run)
 console.log(i,JSON.stringify({...run,trace:undefined}))
 if(!i){
 const data=await p.evaluate(async()=>{await new Promise(r=>{rec.onstop=r;rec.stop()});return new Promise(r=>{let reader=new FileReader;reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(new Blob(chunks))})})
 fs.writeFileSync(out+'ride.webm',Buffer.from(data,'base64'))
 }
 assert(run.gait==='swim'&&run.land.landed&&run.land.splash&&!run.land.skipped&&run.nodes===0&&run.moved>.05&&run.avatar===avatar&&run.mode===mode&&run.phases.includes('AirbornePoolEntry')&&run.phases.includes('EnclosedTraversal')&&!run.audioErrors.length)
}
assert(!report.errors.length)
}finally{fs.writeFileSync(out+'rides.json',JSON.stringify(report));await browser.close()}
