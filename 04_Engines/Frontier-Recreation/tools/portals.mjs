import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
const log={rooms:[],errors:[]}
try{
const p=await b.newPage({offline:true,viewport:{width:1120,height:700}})
p.on('pageerror',e=>log.errors.push(e.message))
await p.goto('file://'+resolve('dist/index.html'))
await p.click('#start-game')
p.setDefaultTimeout(2900)
const wait=t=>p.waitForTimeout(t)
const state=()=>p.evaluate(()=>{const r=worldShell.recreation,m=worldShell.motion.snapshot(),s=r.hf.snapshot();return {index:s.index,name:s.name,items:s.items.length,id:r.snapshot().id,p:m.critter?.position||m.player.position,act:r.snapshot().action,geometries:worldShell.stats().geometries}})
for(let i=0;i<12;i++){
 await p.click('#outings-open');await p.selectOption('#outings select',String(i));await p.click('[data-trip=nest]')
 await wait(420);const from=await state();assert(from.act?.startsWith('Enter'),JSON.stringify(from))
 const t=Date.now()
 await p.keyboard.press('e')
 await p.waitForFunction(i=>worldShell.recreation.hf.index===i,i)
 const transition=Date.now()-t
 await wait(240);await p.keyboard.down('w');await wait(280);await p.keyboard.up('w')
 await wait(130)
 const inside=await state()
 await p.screenshot({path:'evidence/room-'+String(i+1).padStart(2,'0')+'.jpg',quality:85})
 const button=await p.evaluate(()=>worldShell.recreation.snapshot().action==='Step outside'?'e':'h')
 await p.keyboard.press(button)
 await p.waitForFunction(()=>worldShell.recreation.hf.index===-1)
 await wait(210);const to=await state()
 const offset=Math.hypot(from.p[0]-to.p[0],from.p[2]-to.p[2])
 assert(offset<.15&&inside.id===from.id&&to.id===inside.id)
 log.rooms.push({i,transition,from,inside,to,offset});console.log(i,inside.name,transition,offset)
}
assert.equal(log.errors.length,0);log.finished=true
}finally{fs.writeFileSync('evidence/portals.json',JSON.stringify(log));await b.close()}
