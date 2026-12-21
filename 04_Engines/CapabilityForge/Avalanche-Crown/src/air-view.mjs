import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine23",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine23/'+name+'.jpg',quality:89})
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
await tap('#prevTrail')
await p.waitForFunction(()=>hero.complete&&hero.naturalWidth>800&&trailName.textContent==='Big Air')
await pic(mode+'-hero')
report.course=await p.locator('#trails').innerText()
assert(report.course.includes('14 jumps')&&report.course.includes('42 gates'))
await tap('#cinemaDemo')
const launch=await p.evaluate(()=>{alpine.cinema.play(false);return alpine.cinema.events.filter(e=>e.name==='JumpStarted'&&e.lip>=0).map(e=>e.tick)})
assert.equal(launch.length,14)
for(const [i,dt,lens] of [[3,-42,'chase'],[3,-17,'chase'],[3,60,'chase'],[3,97,'chase'],[3,92,'director'],[3,140,'chase'],[3,181,'chase'],[3,265,'chase'],[3,359,'chase'],[10,98,'director'],[10,162,'chase'],[10,222,'reverse']]){
 const t=launch[i]+dt
 const img=await p.evaluate(([t,lens])=>{
  const d=alpine.cinema.seek(t,lens)
  return document.querySelector('canvas').toDataURL('image/jpeg',.91).split(',')[1]
 },[t,lens])
 fs.writeFileSync('/tmp/alpine23/'+mode+'-airtest-'+t+'.jpg',Buffer.from(img,'base64'))
}
await tap('#closeCut')
await tap('#reversal')
await p.waitForFunction(()=>alpine.inspect().state.pop)
await watermark('boosted flight')
await pic(mode+'-pop')
await p.waitForFunction(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted'&&e.lip>=0))
report.first=await p.evaluate(()=>alpine.inspect().events.find(e=>e.name==='LandingCompleted'&&e.lip>=0))
assert(report.first.pop)
await tap('#pause')
await tap('#free')
await p.waitForFunction(()=>alpine.inspect().state.s>=48)
const pad=await p.locator('#swipe').boundingBox()
await p.touchscreen.tap(pad.x+12,pad.y+17)
await p.waitForFunction(()=>alpine.inspect().state.pop,null,{timeout:2000})
await p.waitForFunction(()=>alpine.inspect().state.height>2)
await pic(mode+'-player')
report.touch=await p.evaluate(()=>alpine.inspect().events.filter(e=>e.name==='PerfectPop'||e.name==='JumpStarted'&&e.lip>=0))
assert.equal(report.touch.length,2)
await tap('#pause')
await p.setViewportSize({width:390,height:844})
await pic(mode+'-portrait-menu')
await tap('#versus')
await p.waitForFunction(()=>alpine.inspect().challenger?.s>0)
report.rival=true
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'-air.json',JSON.stringify(report,null,2))
console.log(mode,report.course,report.first,report.touch)
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
