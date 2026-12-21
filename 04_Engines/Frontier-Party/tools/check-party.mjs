import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const phone=process.argv.includes('phone'),prefix='evidence/'+(phone?'touch-':'')
const page=await b.newPage({offline:true,viewport:phone?{width:844,height:390}:{width:1120,height:690},isMobile:phone,hasTouch:phone})
page.setDefaultTimeout(6500)
const errors=[],report={}
page.on('pageerror',e=>{console.log(e.stack?.slice(0,400));errors.push(e.message)})
const wait=t=>page.waitForTimeout(t),snap=async name=>{
  const s=await page.evaluate(()=>{const rec=worldShell.recreation,m=worldShell.motion.snapshot()
    return {...rec.party.snapshot(),capture:m.captured,bird:m.bird?.position,paused:document.querySelector('#world').classList.contains('in-pause'),wild:worldShell.activity().animals,
      actors:rec.snapshot().actors.map(({id,phase,pos})=>({id,phase,pos})),cam:m.camera}
  })
  report[name]=s
  console.log(name,s.active,s.capture,s.anchor,s.partner,s.locked,s.points,s.yaw.toFixed(2),s.pitch.toFixed(2),s.options.length,s.paused,s.bird)
  await page.screenshot({path:prefix+name+'.jpg',quality:88})
  return s
}
try{
await page.goto(pathToFileURL('dist/index.html').href)
await page.click('#start-game');await wait(850)
await page.click('#outings-open');await page.click('[data-trip="perch"]')
await page.locator('#rec-use').filter({hasText:'Water Balloon Party'}).waitFor()
await snap('perch')
if(phone)await page.tap('#rec-use');else await page.keyboard.press('e')
await wait(720)
const first=await snap('aim')
assert(first.active&&first.partner&&!first.paused)
assert.deepEqual(first.anchor,[3.895,7.0415,5.315])
const state=()=>page.evaluate(()=>worldShell.recreation.party.snapshot())
const until=fn=>page.waitForFunction(fn)
if(phone)await page.touchscreen.tap(461,199)
else await page.keyboard.press('Space')
await wait(146);await snap('draw')
await until(()=>worldShell.recreation.party.snapshot().airborne)
await until(()=>worldShell.recreation.party.snapshot().splash)
await wait(95);const result=await snap('result')
assert.equal(result.hits,1);assert.equal(result.lastHit.id,first.partner)
await wait(630)
const dash=await snap('sprint')
const moved=(a,b,id)=>{
 const pos=r=>r.actors.find(x=>x.id===id)?.pos||r.wild.find(x=>x.id===id).position
 const [x,,z]=pos(a),[u,,v]=pos(b);return Math.hypot(x-u,z-v)
}
assert(moved(result,dash,result.lastHit.id)>1)
if(phone){
 const cdp=await page.context().newCDPSession(page)
 for(let i=0;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:400+i*29,y:220-i*12}]})
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
}else{
 await page.mouse.move(460,300)
 await page.mouse.move(870,224,{steps:14})
}
await wait(250);const turn=await snap('turn')
assert.equal(turn.launches,1)
assert(Math.abs(turn.yaw-dash.yaw)+Math.abs(turn.pitch-dash.pitch)>.18)
if(phone){
 await page.tap('#splash-club button:last-child')
}else{
 // Inject relative mouse deltas on the same event path as captured mouse input.
 const aim=async (wild)=>page.evaluate(wild=>{
   const p=worldShell.recreation.party.snapshot()
   const candidates=[...worldShell.activity().animals.sort((a,b)=>Number(b.id==="bird-5")-Number(a.id==="bird-5")||Number(b.state==="foraging")-Number(a.state==="foraging")),...worldShell.recreation.snapshot().actors]
   const a=candidates.find(a=>p.options.includes(a.id)&&a.id!==p.partner&&!!a.position===wild)
   if(!a)return null
   const [x,y,z]=(a.pos||a.position).map((v,i)=>v-p.anchor[i])
   const delta=Math.atan2(x,-z)-p.yaw
   const dx=Math.atan2(Math.sin(delta),Math.cos(delta))/.0039,dy=(p.pitch-Math.atan2(y-.1,Math.hypot(x,z)))/.0036
   const el=document.pointerLockElement||document.querySelector('#world canvas')
   el.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',movementX:Math.round(dx),movementY:Math.round(dy),bubbles:true}))
   return a.id
 },wild)
 const wild=await aim(true)
 await wait(310)
 const aimed=await snap('retarget')
 assert(wild&&aimed.locked&&aimed.partner!==turn.partner&&aimed.partner)
 await page.mouse.down();await page.mouse.up()
 await until(()=>worldShell.recreation.party.snapshot().airborne)
 await page.keyboard.down('a');await wait(310);await page.keyboard.up('a')
 await until(()=>worldShell.recreation.party.snapshot().hits===2)
 const hit2=await snap('second')
 assert.equal(hit2.lastHit.id,aimed.partner)
 assert(Math.abs(hit2.yaw-aimed.yaw)>.28)
 await wait(830)
 const run2=await snap('second-run')
 assert(moved(hit2,run2,hit2.lastHit.id)>1)
 await page.keyboard.press('f')
 await until(()=>worldShell.recreation.party.snapshot().drawing)
 await page.keyboard.press('Escape')
}
await wait(350)
const exit=await snap('leave')
assert(!exit.active&&!exit.paused&&!exit.capture&&!exit.drawing&&!exit.airborne)
await page.locator('#rec-use').filter({hasText:'Water Balloon Party'}).waitFor()
if(!phone){
 await page.keyboard.press('e');await wait(370)
 assert((await state()).active)
 await page.keyboard.press('Escape');await wait(350)
 assert(!(await state()).active)
}
assert.equal(errors.length,0)
report.passed=true
}finally{
 fs.writeFileSync(prefix+'browser.json',JSON.stringify({errors,report},null,2));await b.close()
}
