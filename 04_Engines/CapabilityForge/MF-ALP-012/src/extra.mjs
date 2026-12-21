import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844},isMobile:true,reducedMotion:'reduce',offline:true})
 const issues=[]
 p.on('pageerror',e=>issues.push(e.message))
 await p.goto(pathToFileURL(process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html').href)
 await p.waitForFunction(()=>window.alpine)
 const paused=()=>p.evaluate(()=>document.querySelector('video').paused)
 assert(await paused())
 await p.tap('#movie');await p.waitForFunction(()=>document.querySelector('video').currentTime>.12)
 assert(!await paused())
 await p.tap('#prefs');await p.selectOption('#variant','cut')
 await p.waitForFunction(()=>!document.querySelector('#variant').disabled)
 await p.selectOption('#variant','atlas')
 await p.waitForFunction(()=>!document.querySelector('#variant').disabled)
 await p.tap('#prefs')
 for(const course of ['kestrel','basin','park','ridge']){
  await p.tap('#'+course);assert.equal(await p.getAttribute('#'+course,'aria-pressed'),'true')
 }
 await p.tap('#cinemaDemo');await p.evaluate(()=>alpine.cinema.play(false))
 const sample=await p.evaluate(()=>alpine.cinema.seek(2944,'hero').shot.activePose)
 assert.equal(sample,'P06')
 assert(await paused());await p.tap('#closeCut')
 await p.tap('#freestyle');await p.waitForTimeout(240)
 assert(await p.isVisible('#touch'))
 await p.tap('[data-key=Space]');await p.waitForTimeout(450)
 const jump=await p.evaluate(()=>alpine.inspect().state.height)
 assert(jump>0);assert.equal(issues.length,0)
 fs.writeFileSync('proof/touch.json',JSON.stringify({environment:'Offline Chrome mobile emulation 390x844',reducedMotion:true,manualPlayback:true,variantRemount:true,trailSelection:4,replayPose:sample,jump,issues}))
}finally{await b.close()}
