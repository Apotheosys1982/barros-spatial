import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine22",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine22/'+name+'.jpg',quality:89})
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
// Test the full app shell including the simulated notch and bottom home-indicator area.
for(const [width,height,side,bottom,top] of [[844,390,47,21,0],[390,844,0,34,47],[667,320,22,17,0]]){
 await p.setViewportSize({width,height})
 await c.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,top,bottom}})
 await tap('#free')
 await until(()=>alpine.inspect().state.ticks>4)
 const rect=await p.locator('#watermark').boundingBox()
 const pad=await p.locator('#swipe').boundingBox()
 assert(rect.x+rect.width<=width-side-12 && rect.y+rect.height<=height-bottom-10,JSON.stringify(rect))
 assert(rect.y>=pad.y+pad.height)
 await watermark('phone-'+width)
 const xy={x:pad.x+pad.width-8,y:pad.y+pad.height-7,id:4}
 await send('Start',xy)
 await send('End')
 await until(()=>alpine.inspect().state.height>0)
 const afterTap=await read()
 await send('Start',xy)
 await send('Move',{...xy,x:xy.x-11,y:xy.y-11})
 await send('End')
 await until(()=>alpine.inspect().state.grabbing==='Weddle')
 const retouch=await read()
 assert(retouch.jumps===1&&retouch.starts===1&&retouch.flip===0)
 await pic(mode+'-phone-'+width)
 report.runs.push({width,height,side,bottom,rect,pad,afterTap,retouch})
 await tap('#pause')
}
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'-phone.json',JSON.stringify(report,null,2))
console.log(mode,report.runs.map(r=>[r.width,r.afterTap.height,r.retouch.grab]))
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
