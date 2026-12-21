import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2]||'local',live=mode==='live'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800},offline:!live,hasTouch:true})
 const report={mode,errors:[],checks:[]}
 p.on('pageerror',e=>report.errors.push(e.message.slice(0,150)))
 p.on('response',r=>{if(r.status()>=400)report.errors.push([r.status(),r.url()])})
 const urls={live:'https://alpine-supernova.netlify.app/',app:pathToFileURL(process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html').href,local:pathToFileURL(process.cwd()+'/web/index.html').href}
 await p.goto(urls[mode],{waitUntil:'domcontentloaded',timeout:90000})
 await p.waitForFunction(()=>window.dual&&window.alpine&&document.querySelector('#menu').classList.contains('casting'),null,{timeout:150000})
 const pic=async name=>p.screenshot({path:'proof/'+mode+'-'+name+'.jpg',quality:89})
 report.js=await p.evaluate(()=>Array.from(document.scripts).map(s=>s.src.split('/').at(-1)).filter(Boolean))
 for(const [width,height,key] of [[1280,800,'desktop'],[844,390,'wide'],[390,844,'mobile']]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(220)
  await pic(key+'-select')
  await p.tap('#confirm')
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.1&&!document.querySelector('video').paused)
  await pic(key+'-menu')
  report.checks.push(await p.evaluate(()=>{const m=document.querySelector('#menu');return [m.clientWidth,m.scrollWidth,m.scrollHeight,document.querySelector('#versus').getBoundingClientRect().bottom]}))
  if(key!=='mobile')await p.tap('#change')
 }
 await p.selectOption('#paceMode','expert')
 await p.tap('#park')
 await p.tap('#versus')
 await p.waitForFunction(()=>alpine.inspect().state.s>=6)
 await pic('mobile-game')
 await p.tap('[data-key=KeyX]')
 await p.tap('[data-key=KeyG]')
 await p.waitForFunction(()=>alpine.inspect().state.flight>.3)
 report.run=await p.evaluate(()=>{const {state:q,challenger:c,seen}=alpine.inspect();return {pace:q.pace,flip:q.flip,held:q.grabbing,athlete:seen.athlete,opponent:c.athlete,course:q.course}})
 await pic('touch-flip')
 assert(report.run.flip===-1&&report.run.held==='Weddle'&&report.run.pace==='expert'&&report.run.opponent==='male')
 await p.waitForFunction(()=>alpine.inspect().events.some(e=>e.name==='LandingCompleted'&&e.flip===-1&&e.grabName==='Weddle'&&e.points>=550))
 report.touchLanded=true
 await p.tap('#pause');await p.tap('#change');await p.tap('#male');await p.tap('#confirm')
 await p.reload({waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.alpine&&dual.current==='male',null,{timeout:90000})
 await p.tap('#confirm');await p.tap('#resume')
 await p.waitForFunction(()=>alpine.inspect().active&&alpine.inspect().seen.athlete==='female')
 report.restored=true
 assert.equal(report.errors.length,0)
 console.log(report)
 fs.writeFileSync('proof/'+mode+'.json',JSON.stringify(report,null,2))
}finally{await browser.close()}
