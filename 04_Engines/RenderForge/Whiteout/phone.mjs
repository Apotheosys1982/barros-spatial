import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const url=process.argv[2]||pathToFileURL(process.cwd()+'/WHITEOUT.html').href
const folder=url.startsWith('https')?'proof/live':'proof/phone'
fs.mkdirSync(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,offline:url.startsWith('file')})
 p.setDefaultTimeout(8500)
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,200))})
 const cd=await p.context().newCDPSession(p)
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:30000})
 await p.waitForFunction(()=>window.rf!==undefined,null,{timeout:24000})
 const snap=k=>p.screenshot({path:folder+'/'+k+'.jpg',scale:'css',quality:94})
 const state=()=>p.evaluate(()=>({...rf.state(),pos:rf.body.position.slice(),full:document.fullscreenElement?.id||false}))
 const size=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(250)}
 const record={url}
 await snap('portrait')
 assert.ok(await p.isVisible('#rotate'))
 await size(844,390);await snap('start')
 await p.tap('#play')
 await p.waitForTimeout(420);await snap('game')
 console.log(await state())
 assert.equal((await state()).mode,'play')
 record.screen=await p.evaluate(()=>{
 const a=document.querySelector('#aim'),box=a.getBoundingClientRect()
 return {w:innerWidth,h:innerHeight,center:[box.x+box.width/2,box.y+box.height/2],color:getComputedStyle(a).backgroundColor,width:box.width,visible:[...document.querySelector('#game').children].filter(x=>x.offsetWidth>0&&x.offsetHeight>0).map(x=>x.id),surface:document.fullscreenElement?.id,render:[rf.view.target.width,rf.view.target.height]}
 })
 const sc=record.screen;console.log(sc)
 assert.equal(sc.surface,'playfield');assert.deepEqual(sc.center,[sc.w/2,sc.h/2]);assert.deepEqual(sc.visible,['aim']);assert.equal(sc.color,'rgb(255, 255, 255)')
 const send=(type,...pts)=>cd.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pts.map(([id,x,y])=>({id,x,y}))})
 const a=[1,172,210],b=[2,660,182],wait=t=>p.waitForTimeout(t)
 await send('Start',a,b);await send('Move',[1,177,135],[2,567,157]);await wait(340)
 record.dual=await state()
 await send('Move',[1,469,149],[2,379,178]);await wait(100)
 record.crossed=await state()
 await send('End');await wait(120)
 record.lift=await state()
 assert.ok(record.dual.pos[2]<22.9&&record.dual.yaw>0&&record.dual.pad.y>.5)
 assert.ok(record.crossed.pad.x>.5&&record.crossed.yaw>record.dual.yaw)
 assert.equal(record.lift.shots+record.lift.grenades,0);assert.equal(record.lift.pad.x,0)
 await p.touchscreen.tap(644,193);await wait(170)
 await p.touchscreen.tap(138,252);await wait(585)
 record.tap=await state();console.log('taps',record.tap.shots,record.tap.grenades)
 assert.equal(record.tap.shots,1);assert.equal(record.tap.grenades,1)
 await snap('nova')
 await send('Start',a);await send('Cancel');await wait(90)
 assert.equal((await state()).grenades,1)
 await send('Start',a,b);await wait(785);await send('End');record.paused=await state()
 assert.equal(record.paused.mode,'pause')
 await p.tap('#play');await wait(250)
 await p.evaluate(()=>document.exitFullscreen());await wait(200)
 assert.equal((await state()).mode,'pause')
 await size(390,844);assert.ok(await p.isVisible('#rotate'))
 await size(844,390);await p.tap('#play');await wait(180)
 record.resumed=await state();assert.equal(record.resumed.mode,'play');assert.equal(record.resumed.full,'playfield')
 fs.writeFileSync(folder+'/gestures.json',JSON.stringify(record,null,2));console.log('pass')
}finally{await browser.close()}
