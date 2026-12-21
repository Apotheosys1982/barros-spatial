import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const phone=process.argv.includes('phone'),prefix='evidence/'+(phone?'touch-':'game-')
const p=await b.newPage({offline:true,viewport:phone?{width:844,height:390}:{width:1280,height:800},hasTouch:phone,isMobile:phone})
p.setDefaultTimeout(5500)
const errors=[],shots=[]
p.on('pageerror',e=>{if(!errors.length)console.log(e.stack);errors.push(e.message)})
const wait=t=>p.waitForTimeout(t),snap=async n=>{
 await wait(550)
 const s=await p.evaluate(()=>{const m=worldShell.motion.snapshot(),{id,index,action,more,riders,party,actors,sports}=worldShell.recreation.snapshot();return {id,index,action,more,riders,party,actors,sports,cam:m.camera,bird:m.bird,p:m.critter?.position||m.player.position}})
 console.log(n,s.id,s.index,s.action,s.more,s.riders.riders.map(a=>a.id),s.party.active,s.p?.map(x=>x.toFixed(2)))
 shots.push([n,s]);await p.screenshot({path:prefix+n+'.jpg',quality:82})
 if(errors.length)throw Error(errors[0])
}
const go=(k,i=0)=>p.evaluate(([k,i])=>worldShell.recreation.go(k,i),[k,i])
const use=()=>p.keyboard.press('e')
await p.goto('file://'+resolve('dist/index.html'))
await p.click('#start-game');await snap('start')
await go('mat');await snap('mat');await use();await wait(2300);await snap('jump')
await p.evaluate(()=>worldShell.recreation.switchTo('classic'));await snap('swap')
await p.evaluate(()=>worldShell.recreation.switchTo('cat'));await snap('return')
await use();await wait(1500)
await go('court');await snap('court')
await go('nest',0);await snap('nest');await use();await snap('room')
await p.keyboard.press('h');await snap('edit')
await p.evaluate(()=>worldShell.recreation.hf.close());await wait(270)
if(await p.evaluate(()=>worldShell.recreation.hf.index>=0)){await use();await snap('back')}
await go('perch');await snap('bird');await use();await snap('party');await wait(900);await snap('aim')
await p.evaluate(()=>worldShell.recreation.party.stop())
await go('home');await snap('villa')
fs.writeFileSync(prefix+'checks.json',JSON.stringify({shots,errors}))
}finally{await b.close()}
