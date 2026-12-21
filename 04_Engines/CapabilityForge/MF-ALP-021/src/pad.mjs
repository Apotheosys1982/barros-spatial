import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine21",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine21/'+name+'.jpg',quality:89})
const tap=sel=>p.tap(sel,{timeout:4000})
const mode=live?'live':app?'app':'web'
async function watermark(label){
 const info=await p.evaluate(()=>{
  const mark=document.querySelector('#watermark'),r=mark.getBoundingClientRect(),s=getComputedStyle(mark)
  const x=r.x+r.width/2,y=r.y+r.height/2
  const through=s.pointerEvents==='none'&&!mark.contains(document.elementFromPoint(x,y))
  mark.style.pointerEvents='auto'
  const first=mark.contains(document.elementFromPoint(x,y))
  mark.style.removeProperty('pointer-events')
  return {through,first,opacity:+s.opacity,z:s.zIndex,text:mark.textContent,inside:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.height>8&&r.width>70}
 })
 assert(info.through&&info.first&&info.inside&&info.opacity>0&&info.opacity<1&&info.z==='2147483647'&&info.text==='BARROS Spatial',label+JSON.stringify(info))
 report.menus.push({label,...info})
}
await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await watermark('document')
await pic(mode+'-boot')
await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:130000})
await watermark('riders')
await pic(mode+'-riders')
await tap('#confirm')
await watermark('courses')
await pic(mode+'-courses')
await tap('#inspect')
await watermark('studio')
await tap('#exitStudio')
const c=await p.context().newCDPSession(p)

const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
const read=()=>p.evaluate(()=>{
 const {state:q,events}=alpine.inspect()
 return {ticks:q.ticks,jumpTick:q.jumpTick,phase:q.phase,turns:q.turns,flip:q.flip,grab:q.grabbing,height:q.height,steer:q.requested,tuck:q.tucked,
 jumps:events.filter(e=>e.name==='JumpPreparation').length,starts:events.filter(e=>e.name==='JumpStarted').length}
})
const until=fn=>p.waitForFunction(fn,null,{timeout:5000})
for(const y of [.03,.50,.97])for(const x of [.02,.50,.98]){
 await tap('#free')
 const pad=await p.locator('#swipe').boundingBox()
 const point={x:pad.x+x*pad.width,y:pad.y+y*pad.height,id:5}
 await send('Start',point)
 await until(()=>alpine.inspect().state.jumpTick>=0)
 const down=await read()
 assert.equal(down.jumps,1)
 assert.equal(down.turns,0)
 assert.equal(down.flip,0)
 if(x===.02&&y===.03){
  await until(()=>alpine.inspect().state.height>.1)
  await pic(mode+'-held')
  await until(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted')&&!alpine.inspect().state.cool)
  assert.equal((await read()).starts,1)
 }
 if(x===.50&&y===.50){
  await send('Move',{...point,x:point.x+6})
  assert.equal((await read()).turns,0)
  await send('Move',{...point,x:point.x+13})
  await send('Move',{...point,x:point.x+13,y:point.y-17})
  await send('Move',{...point,x:point.x-3,y:point.y-33})
  await until(()=>alpine.inspect().state.grabbing==='Weddle')
  const chain=report.chain=await read()
  assert(chain.turns===1&&chain.flip===1&&chain.jumps===1)
  await until(()=>alpine.inspect().state.grab>.6)
  await pic(mode+'-chain')
 }
 await send(x===.98&&y===.97?'Cancel':'End')
 await p.waitForTimeout(110)
 assert.equal((await read()).jumps,1)
 report.runs.push({x,y,down})
 await tap('#pause')
}
await tap('#free')
const steer={x:80,y:180,id:1}
await send('Start',steer)
steer.x+=75
await send('Move',steer)
await send('Start',steer,{x:790,y:292,id:2})
await until(()=>alpine.inspect().state.jumpTick>=0&&alpine.inspect().state.requested>.1)
report.both=await read()
await send('End')
assert(!report.both.tuck&&report.both.jumps===1)
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'-pad.json',JSON.stringify(report,null,2))
console.log(mode,report.runs.length,report.chain,report.both)
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
