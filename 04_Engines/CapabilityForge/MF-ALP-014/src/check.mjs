import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
fs.mkdirSync("/tmp/alpine14",{recursive:true})
const app=process.argv[2]==='app',live=process.argv[2]==='live'
const report={app,errors:[],menus:[],runs:[]}
try{
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,offline:!live})
p.on('pageerror',e=>report.errors.push(e.message.slice(0,160)))
p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,180))})
const pic=name=>p.screenshot({path:'/tmp/alpine14/'+name+'.jpg',quality:89})
const tap=sel=>p.tap(sel,{timeout:4000})
await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:130000})
await tap('#confirm')
const c=await p.context().newCDPSession(p)
async function path(sel,points){
 const box=await p.locator(sel).boundingBox()
 for(let i=0;i<points.length;i++){
  const [x,y]=points[i]
  await c.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:box.x+x*box.width,y:box.y+y*box.height}]})
 }
 await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
}
for(const [width,height,name] of [[390,844,'mobile'],[844,390,'wide'],[1280,800,'full'],[375,667,'compact']]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(200)
 await p.waitForFunction(()=>hero.complete&&hero.naturalWidth>0)
 await pic(name)
 await p.waitForFunction(()=>hero.complete&&hero.naturalWidth>0)
 const s=await p.evaluate(()=>({name:trailName.textContent,loaded:hero.naturalWidth,sw:menu.scrollWidth,sh:menu.scrollHeight,bottom:versus.getBoundingClientRect().bottom}))
 report.menus.push(s)
 assert(s.loaded&&s.sw<=width&&s.bottom<=height)
 await path('#trails',[[.63,.5],[.31,.5]])
}
await tap('#prevTrail');await tap('#nextTrail')
assert.equal(await p.textContent('#trailName'),'Switchback Ridge')
await p.setViewportSize({width:390,height:844})
await tap('#freestyle')
await tap('#tuck')
await pic('play')
await p.waitForFunction(()=>alpine.inspect().state.s>=45)
await path('#swipe',[[.52,.82],[.52,.53],[.24,.18],[.63,.18]])
const act=await p.evaluate(()=>alpine.inspect().state)
console.log('initial',act.s,act.pendingFlip,act.pendingGrab,act.pendingSpin,act.tucked)
await p.waitForFunction(()=>alpine.inspect().state.flight>.31)
await pic('trick')
await p.waitForFunction(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted'))
const land=await p.evaluate(()=>alpine.inspect().events.find(e=>e.name==='LandingCompleted'))
report.runs.push(land)
console.log(land)
assert(land.flip===1&&land.turns===1&&land.grabName==='Weddle')
await tap('#pause');await tap('#resume')
await p.waitForFunction(()=>alpine.inspect().state.tucked)
await tap('#tuck')
await p.waitForFunction(()=>!alpine.inspect().state.tucked)
await tap('#pause')
await tap('#reversal')
await p.waitForFunction(()=>alpine.inspect().state.s>20)
assert((await p.evaluate(()=>alpine.inspect().demo)))
await p.waitForFunction(()=>alpine.inspect().seen.back,{},{timeout:14000})
await pic('reverse')
await tap('#tuck')
assert(!await p.evaluate(()=>alpine.inspect().demo))
await tap('#pause')
await tap('#cinemaDemo')
await p.waitForFunction(()=>alpine.cinema.active)
const film=await p.evaluate(()=>{
 const d=alpine.cinema;d.play(false)
 const jumps=d.events.filter(e=>e.name==='JumpStarted')
 return [d.seek(jumps[0].tick+72).q.height,d.seek(jumps[1].tick+72).shot.back,d.seek(36000).q.score]
})
report.film=film;assert(film[0]>0&&film[1]&&film[2]===66)
assert.equal(report.errors.length,0)
fs.writeFileSync('proof/'+(app?'app':live?'live':'web')+'.json',JSON.stringify(report,null,2))
}finally{console.log(JSON.stringify(report).slice(0,900));await b.close()}
