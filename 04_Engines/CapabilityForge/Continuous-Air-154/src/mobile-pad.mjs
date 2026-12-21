import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2]||'web',live=mode==='live',b=await chromium.launch({channel:'chrome'}),errors=[]
const url=live?'https://alpine-supernova.netlify.app/?pad=154':pathToFileURL(mode==='app'?process.env.HOME+'/Desktop/ALPINE Avalanche Crown.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href
try{
 const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url,{timeout:95000})
 await p.waitForFunction(()=>window.alpine,null,{timeout:120000})
 await p.tap('#confirm');await p.tap('#free')
 await p.waitForFunction(()=>alpine.inspect().active)
 const pad=await p.locator('#swipe').boundingBox()
 const at=(x,y)=>[Math.round(pad.x+pad.width*x),Math.round(pad.y+pad.height*y)]
 const tap=(x,y)=>p.touchscreen.tap(...at(x,y))
 const c=await p.context().newCDPSession(p)
 const touch=async(type,list)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:list.map(([id,x,y])=>({id,x,y}))})
 const down=(x,y)=>touch('Start',[[1,...at(x,y)]])
 const move=(x,y)=>touch('Move',[[1,...at(x,y)]])
 const up=()=>touch('End',[])
 const read=()=>p.evaluate(()=>{const {state:q,events,seen}=alpine.inspect()
 return {s:q.s,q:q.ticks,style:q.style,phase:q.phase,roll:q.roll,hold:q.hold,angle:q.flipAngle,spin:q.rotation,logic:alpine.times().latencies.slice(-1),height:q.height,render:seen.riderHeight,events:events.filter(e=>/Jump|Trick|Landing/.test(e.name))}})
 const waitLand=()=>p.waitForFunction(()=>!alpine.inspect().state.height)
 const check=async()=>{await p.waitForFunction(()=>alpine.inspect().state.height>0)
 const r=await read();const jumps=r.events.filter(e=>e.name.startsWith('Jump'));assert.equal(jumps.at(-2).tick,jumps.at(-1).tick)
 assert(r.render>0);return r}
 const proof={mode,pad,errors,corners:[]}
 await down(.5,.5)
 await check()
 await move(.5,.5+5/pad.height)
 await move(.5,.5)
 await up()
 await waitLand()
 const jitter=await read()
 assert.equal(jitter.events.at(-1).name,'LandingCompleted')
 assert.equal(jitter.events.at(-1).moves,'')
 proof.jitter=jitter.events.at(-1)
 assert.equal(proof.jitter.lip,-1)
 await p.touchscreen.tap(72,205);await p.waitForFunction(()=>alpine.inspect().state.tucked)
 await down(.025,.035)
 // Issue the ordered gesture burst without round trips between samples.
 // Reading the GPU between each sample can consume most of a 103-tick hop.
 const burst=[move(.025,.035+5/pad.height),move(.025,.035),
   move(.025,.035+14/pad.height),move(.025+19/pad.width,.035+14/pad.height),up()]
 proof.first=await check()
 await Promise.all(burst)
 await tap(.16,.13)
 await p.waitForFunction(()=>alpine.inspect().state.grab>.25&&alpine.inspect().state.flipAngle<0&&alpine.inspect().state.rotation>0).catch(async e=>{console.log("missed window",proof.first.q,JSON.stringify(await read()));throw e})
 proof.chain=await read()
 await p.screenshot({path:'proof/'+mode+'-chain.jpg'})
 await waitLand()
 proof.landed=await read()
 console.log('held',proof.first.logic,proof.landed.events.map(e=>[e.tick,e.label||e.name]))
 assert(proof.landed.events.some(e=>e.label==='Backflip'))
 assert.equal(proof.landed.events.filter(e=>e.name==='TrickCompleted').length,3)
 assert.equal(proof.landed.events.at(-1).points,910)
 for(const [x,y,tx,ty,code] of [[.98,.97,.5,.12,2],[.02,.97,.5,.91,3],[.98,.03,.14,.5,4],[.5,.5,.87,.5,5],[.5,.09,.13,.09,6],[.07,.5,.83,.1,7],[.9,.5,.5,.5,2],[.1,.9,.13,.9,8],[.9,.9,.88,.9,9]]){
  await tap(x,y)
  const q=await check()
  await tap(tx,ty)
  await p.waitForFunction(t=>alpine.inspect().events.some(e=>e.tick>t&&e.name==='TrickStarted'),q.q)
  const r=await read()
  assert.equal(r.events.at(-1).code,code,JSON.stringify(r.events.slice(-3)))
  proof.corners.push({x,y,tx,ty,code,latencies:r.logic})
  await waitLand()
 }
 await touch('Start',[[2,90,196]])
 await touch('Move',[[2,143,196]])
 await touch('Start',[[2,143,196],[3,...at(.5,.5)]])
 await check()
 await touch('Move',[[2,145,196],[3,...at(.5,.18)]])
 await p.waitForFunction(()=>alpine.inspect().state.flipAngle>0)
 proof.steering=await p.evaluate(()=>{const {requested,tucked,flipAngle}=alpine.inspect().state;return {requested,tucked,flipAngle}})
 assert(proof.steering.requested>0&&proof.steering.tucked)
 await up()
 await p.tap('#pause');await p.tap('#resume')
 assert.equal(errors.length,0)
 fs.writeFileSync('proof/'+mode+'-touch.json',JSON.stringify(proof,null,2))
 console.log('passed',mode,pad,proof.steering)
}finally{await b.close()}
