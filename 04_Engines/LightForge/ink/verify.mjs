import {chromium} from '../../WorldForge/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const out='evidence/'+(process.env.RUN||'acceptance')+'/'
fs.mkdirSync(out+'frames',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
const profiles=process.argv.slice(2)
try {
for(const id of profiles.length?profiles:['Fidelity','Standard','Ultra']){
const file=resolve((id==='Fidelity'?'../':'')+'dist/'+id+'.html')
const bytes=fs.readFileSync(file),url=pathToFileURL(file).href
const record={id,stamp:new Date(),size:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex'),chrome:browser.version(),errors:[],requests:[]}
async function load(fixed){
 const p=await browser.newPage({viewport:{width:1120,height:700},offline:true})
 p.on('pageerror',e=>{record.errors.push(e.message);console.log(e.message)})
 p.on('console',m=>{if(m.type()==='error')record.errors.push(m.text())})
 p.on('request',r=>record.requests.push(r.url().slice(0,160)))
 if(fixed)await p.addInitScript(()=>{
 let time=0,cb;window.requestAnimationFrame=f=>cb=f; window.tick=(dt=50)=>cb(time+=dt)
 })
 await p.goto(url)
 if(id!=='Fidelity')await p.waitForFunction(()=>window.artReady===true,null,{polling:25,timeout:5000})
 return p
}
const p=await load(false)
await p.waitForFunction(()=>window.lf,null,{timeout:6000})
record.stats=await p.evaluate(async ms=>{
 const startup=performance.now(),g=document.querySelector('canvas').getContext('webgl2'),renderer=g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 let prev=await new Promise(requestAnimationFrame),start=prev,intervals=[],peak=0
 while(prev-start<ms){let t=await new Promise(requestAnimationFrame);intervals.push(t-prev);prev=t;peak=Math.max(peak,performance.memory.usedJSHeapSize)}
 const sorted=intervals.slice().sort((a,b)=>a-b)
 return {...lf,startup,renderer,res:[g.drawingBufferWidth,g.drawingBufferHeight],error:g.getError(),peak,fps:intervals.length*1000/(prev-start),ms:prev-start,percentiles:[.5,.95,.99].map(f=>sorted[Math.floor(sorted.length*f)]),intervals}
},Number(process.env.MS||10000))
await p.mouse.click(340,260)
await p.mouse.move(385,272)
await p.waitForTimeout(200)
record.mouse=await p.evaluate(()=>[lf.a,!!document.pointerLockElement])
await p.keyboard.press('r');await p.keyboard.down('w');await p.waitForTimeout(1800);await p.keyboard.up('w')
record.poolStop=await p.evaluate(()=>lf.z)
await p.close()
const q=await load(true)
record.cameras={}
async function snap(name,action){
 const [state,data]=await q.evaluate(action=>{
 if(action==='dark')onkeydown({code:'KeyL'})
 if(action==='detail'){onkeydown({code:'KeyL'});onmousemove({buttons:1,movementX:10,movementY:320})}
 tick(action==='dark'?0:50)
 return [lf,document.querySelector('canvas').toDataURL().split(',')[1]]
 },action)
 fs.writeFileSync(out+id+name+'.png',Buffer.from(data,'base64'))
 record.cameras[name]=state
}
await snap('Overview','');await snap('Off','dark');await snap('Close','detail')
await q.keyboard.press('r')
let trace=[]
for(let i=0;i<245;i++){
 const save=[0,18,70,90,120,204,244].includes(i)
 const [s,data]=await q.evaluate(([i,capture])=>{
 function look(x,y){onmousemove({buttons:1,movementX:x/.003,movementY:-y/.003})}
 if(!i){look(-.16,0);onkeydown({code:'KeyA'})}
 if(i===17){onkeyup({code:'KeyA'});onkeydown({code:'KeyW'})}
 if(i===201)onkeyup({code:'KeyW'})
 if(i>=201)look(.052,.003)
 if(i>=45&&i<75)look(.024,-.009)
 if(i>=75&&i<105)look(-.024,.009)
 tick()
 return [lf,capture?document.querySelector('canvas').toDataURL('image/jpeg',.93).split(',')[1]:null]
 },[i,save||id==='Ultra'])
 trace.push(s)
 if(save)fs.writeFileSync(out+id+i+'.jpg',Buffer.from(data,'base64'))
 if(id==='Ultra')fs.writeFileSync(out+'frames/'+i+'.jpg',Buffer.from(data,'base64'))
}
await q.close()
record.trace=trace
fs.writeFileSync(out+id+'.json',JSON.stringify(record))
console.log(id,record.stats.fps,record.stats.percentiles,record.mouse,record.poolStop,trace.at(-1),record.errors)
assert(record.stats.error===0&&record.errors.length===0&&record.requests.every(r=>r===url))
assert(trace.at(-1).y>2.65&&record.poolStop>=10.15&&record.poolStop<12&&record.cameras.Off.light===0&&record.cameras.Overview.light===1)
if(id==='Ultra')execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','20','-i',out+'frames/%d.jpg','-pix_fmt','yuv420p',out+'walk.mp4'])
}
}finally{await browser.close()}
if(['Fidelity','Standard','Ultra'].every(id=>fs.existsSync(out+id+'.json'))){
 const results=['Fidelity','Standard','Ultra'].map(id=>JSON.parse(fs.readFileSync(out+id+'.json')))
 for(let r of results){
 assert.deepEqual(r.trace.map(({x,y,z,a,b})=>[x,y,z,a,b]),results[0].trace.map(({x,y,z,a,b})=>[x,y,z,a,b]))
 assert(r.trace.every(({x,z})=>Math.abs(x)>4.15||Math.abs(z)>10.15))
 assert(r.mouse[1]&&Math.abs(r.mouse[0]-.16)>.02)
 }
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'FidelityOverview.png','-i',out+'UltraOverview.png','-filter_complex','hstack=inputs=2','-frames:v','1',out+'pair.png'])
 execFileSync('ffmpeg',['-loglevel','error','-y','-i',out+'walk.mp4','-vf','select=not(mod(n\\,24)),scale=320:200,tile=3x4','-frames:v','1',out+'motion.jpg'])
 console.log('Matched poses and input/collision bounds passed')
}
