import {chromium} from 'playwright-core'
import {sharp} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mode=process.argv[2]||'local',live=mode==='live'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},offline:!live})
 const errors=[],report={mode,errors}
 page.on('pageerror',e=>{console.error(e.message.slice(0,250));errors.push(e.message)})
 page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,200))})
 const url=live?'https://alpine-supernova.netlify.app/':pathToFileURL(mode==='app'?process.env.HOME+'/Desktop/ALPINE.app/Contents/Resources/index.html':'web/index.html').href
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
 await page.waitForFunction(()=>window.alpine&&document.querySelector('#loading').hidden,null,{timeout:120000})
 await page.waitForFunction(()=>document.querySelector('video').currentTime>.15)
 const intro=()=>page.evaluate(()=>{const v=document.querySelector('video');return [v.currentTime,v.duration,v.paused,v.videoWidth,v.videoHeight]})
 report.intro=await intro()
 await page.waitForTimeout(300)
 assert((await intro())[0]>report.intro[0])
 await page.click('#movie');assert((await intro())[2])
 await page.evaluate(()=>document.querySelector('video').currentTime=.65)
 for(const [width,height,id] of [[1440,900,'desktop'],[390,844,'mobile'],[844,390,'wide']]){
  await page.setViewportSize({width,height})
  await page.waitForTimeout(180)
  await page.screenshot({path:'proof/'+mode+'-'+id+'.jpg',quality:89})
  await sharp('proof/'+mode+'-'+id+'.jpg').resize(id==='desktop'?800:id==='wide'?600:288).toFile('local/'+id+'.jpg')
  report[id]=await page.evaluate(()=>{const m=document.querySelector('#menu');return [m.clientWidth,m.scrollWidth,m.scrollHeight,document.querySelector('#gates').getBoundingClientRect().bottom]})
 }
 await page.setViewportSize({width:1200,height:780})
 await page.click('#movie')
 await page.click('#ridge')
 await page.click('#gates')
 await page.waitForTimeout(700)
 assert((await intro())[2])
 report.run=await page.evaluate(()=>{const {active,state,seen}=alpine.inspect();return {active,ticks:state.ticks,pose:seen.activePose}})
 assert(report.run.active&&report.run.ticks>0)
 await page.keyboard.press('Escape')
 await page.click('#resume')
 await page.waitForTimeout(250)
 await page.keyboard.press('Escape')
 assert(await page.isVisible('#resume'))
 assert.equal(errors.length,0)
 fs.writeFileSync('proof/'+mode+'.json',JSON.stringify(report,null,2));console.log(report)
}finally{await browser.close()}
