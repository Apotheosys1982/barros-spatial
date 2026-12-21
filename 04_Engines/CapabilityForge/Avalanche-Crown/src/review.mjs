import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {start,tick,race,replay} from '../local/sim.mjs'
const mode=process.argv[2]||'web',live=mode==='live',app=mode==='app'
const saved=JSON.parse(fs.readFileSync('lab/src/expert6.json')).ridge
const q={...start('freestyle',4,'Packed','park','sport'),athlete:'male'},run=race(q)
const u={steer:0,tuck:true,assist:true}
while(!q.complete&&q.ticks<30000){tick(q,u);run.step(q,u)}
const personal=run.tape(q)
assert(q.complete)
const report={mode,errors:[],finishes:[]}
const browser=await chromium.launch({channel:'chrome'})
const dir='/tmp/alpine23/'
fs.mkdirSync(dir,{recursive:true})
try{
 const expert=JSON.parse(fs.readFileSync('lab/src/expert.json')).ridge
 const checkpoint=replay(expert).at(expert.ticks-95)
 const bookmark={chosen:'ridge',demo:true,options:{},checkpoint:JSON.stringify({q:{...checkpoint,practice:true},acc:0}),tape:{inputs:expert.inputs.filter(a=>a[0]<=checkpoint.ticks)}}
 const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390},offline:!live})
 p.on('pageerror',e=>report.errors.push(e.message.slice(0,180)))
 p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,200))})
 await p.addInitScript(data=>localStorage.setItem('barros.supernova.MF-ALP-014.last',JSON.stringify(data)),{lap:personal})
 await p.addInitScript(data=>localStorage.setItem('barros.supernova.MF-ALP-014',JSON.stringify(data)),bookmark)
 await p.goto(live?'https://alpine-supernova.netlify.app/':pathToFileURL(app?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:120000})
 const tap=id=>p.tap('#'+id,{timeout:4500})
 const pic=name=>p.screenshot({path:dir+mode+'-'+name+'.jpg',quality:94})
 const c=await p.context().newCDPSession(p)
 const wait=fn=>p.waitForFunction(fn,null,{timeout:6000})
 async function finish(name){
  await wait(()=>!finishScreen.hidden)
  const state=await p.evaluate(()=>({title:finishTitle.textContent,source:finishSource.textContent,time:finishTime.textContent,score:finishCount.textContent,style:finishStyle.textContent,gates:!finishGates.hidden,complete:alpine.cinema.state.complete,inside:[finishMenu,finishAgain,finishReview].every(b=>{const r=b.getBoundingClientRect();return r.y>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})}))
  report.finishes.push({name,...state})
  assert(state.inside&&state.complete&&state.title==='Run complete',JSON.stringify(state))
  await pic(name)
 }
 async function lastSecond(){
  await p.evaluate(()=>{const d=alpine.cinema;d.play(false);d.seek(+scrub.max-87);d.play(true)})
 }
 await tap('confirm')
 await tap('resume');await wait(()=>!finishScreen.hidden)
 report.autopilot=await p.evaluate(()=>finishSource.textContent)
 assert(report.autopilot.startsWith('Autopilot'))
 await tap('finishMenu');await wait(()=>!menu.hidden)

 await tap('cinemaDemo')
 for(const [type,y] of [['Start',252],['Move',140],['End',null]])await c.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:y?[{x:408,y}]:[]})
 await wait(()=>cinema.classList.contains('unobstructed'))
 await lastSecond();await finish('expert-end')
 await tap('finishReview')
 assert(await p.evaluate(()=>finishScreen.hidden&&!cinema.inert&&+scrub.value===+scrub.max-480&&!cinema.classList.contains('unobstructed')))
 await p.evaluate(()=>alpine.cinema.seek(+scrub.max))
 await tap('finishAgain')
 await wait(()=>finishScreen.hidden&&alpine.cinema.state.ticks>0&&alpine.cinema.state.ticks<150)
 await tap('closeCut')
 await p.setViewportSize({width:390,height:844})
 await tap('lastRun');await lastSecond();await finish('personal-end')
 assert(!report.finishes.at(-1).gates)
 await tap('finishMenu');await wait(()=>!menu.hidden&&cinema.hidden)
 await p.setViewportSize({width:844,height:390})
 await p.setInputFiles('#fileLap',{name:'classic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({lap:saved}))})
 await wait(()=>alpine.cinema.active)
 await lastSecond();await finish('old-end');await tap('finishMenu')
 for(let i=1;i<=4;i++){
  await tap('nextTrail');await tap('cinemaDemo');await lastSecond()
  await finish('end-'+i);await tap('finishMenu')
 }
 await tap('cinemaDemo')
 const jumps=await p.evaluate(()=>{let d=alpine.cinema;d.play(false);return d.events.filter(e=>e.name==='JumpStarted'&&e.lip>=0).map(e=>e.tick)})
 for(const i of [3,10])for(const [j,lens] of [[90,'chase'],[105,'director'],[135,'reverse'],[175,'aerial']]){
  const jpg=await p.evaluate(([tick,lens])=>{alpine.cinema.seek(tick,lens);return document.querySelector('canvas').toDataURL('image/jpeg',.95).split(',')[1]},[jumps[i]+j,lens])
  fs.writeFileSync(dir+mode+'-gap'+i+'-'+lens+'.jpg',Buffer.from(jpg,'base64'))
 }
 await tap('closeCut')
 await tap('free')
 await wait(()=>alpine.inspect().state.s>3)
 await pic('hurdle')
 await wait(()=>alpine.inspect().state.missedAt>0)
 report.miss=await p.evaluate(()=>({s:alpine.inspect().state.s,active:alpine.inspect().active,v:alpine.inspect().state.v,feedback:feedback.textContent}))
 await wait(()=>!alpine.inspect().seen.riderVisible)
 await pic('pulse')
 await wait(()=>alpine.inspect().state.ticks-alpine.inspect().state.missedAt>110)
 report.recovered=await p.evaluate(()=>{const {active,state,seen}=alpine.inspect();return {active,s:state.s,visible:seen.riderVisible}})
 assert(report.miss.active&&report.recovered.active&&report.recovered.visible&&report.recovered.s>report.miss.s)
 await tap('pause')
 await tap('free')
 await wait(()=>alpine.inspect().state.s>=9)
 const r=await p.locator('#swipe').boundingBox()
 await p.touchscreen.tap(r.x+15,r.y+15)
 await wait(()=>alpine.inspect().events.some(e=>e.name==='HurdleCleared'))
 await pic('cleared')
 await tap('pause')
 assert.deepEqual(report.errors,[])
 fs.writeFileSync('proof/'+mode+'-review.json',JSON.stringify(report,null,2))
 console.log(mode,report.finishes.map(d=>d.source),report.miss,report.recovered)
}finally{if(report.errors.length)console.error(report.errors);await browser.close()}
