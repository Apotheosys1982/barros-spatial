import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const chrome=await chromium.launch({channel:'chrome'})
const log={version:chrome.version(),errors:[],requests:[],samples:[]}
try{
 for(const [width,height,touch] of [[1280,720,false],[390,844,true],[844,390,true]]){
 const page=await chrome.newPage({viewport:{width,height},offline:true,hasTouch:touch,isMobile:touch})
 page.on('pageerror',e=>log.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
 page.on('request',r=>{if(r.url().startsWith('http'))log.requests.push(r.url())})
 const read=()=>page.evaluate(()=>window.alpine.inspect())
 const wait=async f=>page.waitForFunction(f,null,{timeout:6000})
 const record=async name=>{
  const {state,seen}=await read()
  assert(seen.bounds.every(v=>Math.abs(v)<.98))
  log.samples.push({width,height,name,state,seen})
 }
 await page.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
 await wait(()=>window.alpine)
 await page.click("#inspect")
 assert.equal(await page.locator("#studio").getAttribute("data-bones"),"24")
 await page.click("#deck");await page.click("#deck");await page.click("#exitStudio")
 await page.click('#reversal')
 await wait(()=>window.alpine.inspect().seen.phase===0)
 await record('left')
 if(touch){
  const input=await page.context().newCDPSession(page)
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:120,y:180}]})
  await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:325,y:180}]})
  await wait(()=>window.alpine.inspect().seen.phase===4)
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }else{
  await page.keyboard.down('ArrowRight')
  await wait(()=>window.alpine.inspect().seen.phase===4)
  await page.keyboard.up('ArrowRight')
 }
 assert.equal((await read()).demo,false);await record('manual right')
 await wait(()=>window.alpine.inspect().seen.phase===2)
 await record('center')
 if(touch)await page.tap('[data-key="Space"]');else await page.keyboard.press('Space',{delay:85})
 await wait(()=>window.alpine.inspect().state.height>.82)
 await record('jump')
 const s=await read();assert(!s.seen.shadow&&!s.seen.emitted&&!s.seen.emitting)
 await wait(()=>window.alpine.inspect().state.impact>0)
 await record('landing')
 await page.click('#pause')
 const saved=(await read()).state
 await page.reload();await wait(()=>window.alpine)
 assert.deepEqual((await read()).state,saved)
 await page.click('#resume');await wait(()=>window.alpine.inspect().active)
 await page.keyboard.press('Escape');await page.click('#gates')
 await wait(()=>window.alpine.inspect().state.ticks>=30)
 await record('new gate run')
 await page.keyboard.press('Escape');await page.click('#prefs');await page.uncheck('#assist')
 await page.click('#free')
 await wait(()=>alpine.inspect().state.ticks>=120)
 if(touch){await page.tap('[data-key="KeyE"]');await page.tap('[data-key="KeyG"]')}
 else {await page.keyboard.down('q');await page.keyboard.press('g');await page.keyboard.up('q')}
 await wait(()=>alpine.inspect().state.grab>.99)
 await record('manual spin with grab')
 const trick=(await read()).state
 assert.equal(trick.turns,touch?1:-1)
 assert.equal(trick.grabbing,'Weddle')
 await wait(()=>alpine.inspect().state.style===460&&alpine.inspect().state.cool===0)
 if(touch)await page.tap('[data-key="KeyF"]')
 else await page.keyboard.press('f')
 await wait(()=>alpine.inspect().state.grab>.99)
 assert.equal((await read()).state.grabbing,'Indy')
 await record('manual Indy')
 await wait(()=>alpine.inspect().state.style===560)
 for(let i=0;i<3;i++)await page.evaluate(()=>window.alpine.lifecycle())
 assert.equal(await page.locator('canvas').count(),1)
 await page.close()
 }
 assert.deepEqual(log.errors,[]);assert.deepEqual(log.requests,[])
 console.log(log.samples.length,'samples, offline desktop and touch emulation, restore, three remounts each')
}finally{writeFileSync('proof/browser.json',JSON.stringify(log,null,2));await chrome.close()}
