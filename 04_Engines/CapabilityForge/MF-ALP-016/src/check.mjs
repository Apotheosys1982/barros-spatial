import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine16",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine16/'+name+'.jpg',quality:89})
const tap=sel=>p.tap(sel,{timeout:4000})
await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:130000})
await tap('#confirm')
const c=await p.context().newCDPSession(p)
const mode=live?'live':app?'app':'web'
const send=(type,...touchPoints)=>c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
async function swipe(x,y,dx,dy,cancel=false){
 await send('Start',{x,y})
 await send('Move',{x:x+dx/2,y:y+dy/2})
 await send('Move',{x:x+dx,y:y+dy})
 await send(cancel?'Cancel':'End')
}
async function inspect(label,hidden){
 await p.waitForFunction(h=>{
   const [a,b]=Array.from(document.querySelectorAll('#cinema .cutbar'),el=>el.getBoundingClientRect())
   return h?a.bottom<=0&&b.top>=innerHeight:a.top>=0&&b.bottom<=innerHeight
 },hidden,{timeout:3000})
 const details=await p.evaluate(()=>{
  const bars=[...document.querySelectorAll('#cinema .cutbar')]
  return {bars:bars.map(el=>{const r=el.getBoundingClientRect();return [r.top,r.bottom,el.inert]}),
    time:+scrub.value,rate:rate.value,cam:lens.value,paused:roll.textContent==='Play'}
 })
 assert(details.bars.every(b=>b[2]===hidden))
 report.runs.push({label,...details})
 return details
}
await tap('#cinemaDemo')
await p.waitForFunction(()=>alpine.cinema.active&&alpine.cinema.state.ticks>15)
const initial=await inspect('visible',false)
await swipe(415,225,6,-124)
const running=await inspect('up playing',true)
assert(!running.paused&&running.time>initial.time)
await swipe(420,100,0,146)
const restored=await inspect('down playing',false)
assert(!restored.paused&&restored.time>running.time)
await tap('#roll')
await p.selectOption('#rate','.35')
await p.selectOption('#lens','aerial')
const box=await p.locator('#scrub').boundingBox()
await swipe(box.x+box.width*.12,box.y+box.height*.5,box.width*.46,0)
const paused=await inspect('scrub',false)
assert(paused.paused&&paused.time>2000)
await pic(mode+'-before')
await swipe(400,202,96,-50)
await swipe(411,210,0,-18)
await swipe(411,230,0,-106,true)
await p.waitForTimeout(280)
await inspect('horizontal, short, cancel',false)
await swipe(416,230,0,-108)
const clean=await inspect('up paused',true)
await pic(mode+'-clean')
assert.equal(clean.time,paused.time)
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(310)
await inspect('portrait still hidden',true)
await swipe(185,268,4,181)
const back=await inspect('portrait restore',false)
assert(back.time===paused.time&&back.rate==='.35'&&back.cam==='aerial'&&back.paused)
await p.emulateMedia({reducedMotion:'reduce'})
await swipe(152,567,-1,-112)
await inspect('portrait up reduced motion',true)
await p.keyboard.press('Escape')
await tap('#cinemaDemo')
await inspect('reopen visible',false)
await p.setViewportSize({width:1280,height:800})
await p.mouse.move(621,550);await p.mouse.down();await p.mouse.move(627,284);await p.mouse.up()
await inspect('desktop up',true)
await p.keyboard.press('ArrowDown')
await inspect('keyboard restore',false)
await tap('#closeCut')
await tap('#free')
await p.touchscreen.tap(160,442)
await p.waitForFunction(()=>alpine.inspect().state.tucked,null,{timeout:4000})
report.tuck=true
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+mode+'.json',JSON.stringify(report,null,2))
console.log(mode,report.runs.map(d=>d.label),report.tuck)
}finally{if(report.errors.length)console.log(report.errors);await b.close()}
