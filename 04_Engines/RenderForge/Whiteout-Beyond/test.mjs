import {run} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const report={}
await run(async(p,info)=>{
 p.setDefaultTimeout(6000)
 const state=()=>p.evaluate(()=>rf.state())
 await p.selectOption('#level','2');await p.click('#play')
 await p.waitForTimeout(400)
 const s=await state()
 assert.equal(s.mode,'play')
 await p.mouse.down({button:'right'});await p.waitForTimeout(420)
 const focused=await state()
 assert.equal(focused.ads,1)
 await p.mouse.click(640,360);await p.waitForTimeout(250);await p.mouse.up({button:'right'})
 const shot=await state()
 assert.ok(shot.shots>0)
 await p.keyboard.press('Space');await p.keyboard.down('w');await p.waitForTimeout(240)
 const moved=await p.evaluate(()=>rf.body.position.slice())
 await p.keyboard.up('w')
 assert.ok(moved[1]>0&&moved[2]<23)
 await p.keyboard.press('p');await p.waitForTimeout(120)
 const paused=await state()
 assert.equal(paused.mode,'pause')
 await p.waitForTimeout(260);assert.equal((await state()).elapsed,paused.elapsed)
 await p.click('#play')
 await p.waitForTimeout(200)
 assert.equal((await state()).mode,'play')
 const down=await p.evaluate(()=>{
 rf.inspect()
 for(let i=0;i<480&&rf.state().mode==='play';i++)rf.step(1/15)
 return rf.state()
 })
 assert.equal(down.mode,'down')
 await p.click('#play')
 const retry=await state();assert.equal(retry.hp,100);assert.equal(retry.mode,'play')
 await p.keyboard.press('p');await p.click('#reset')
 assert.equal((await state()).shots,0)
 const collision=await p.evaluate(()=>{
 const r=rf
 const forward=new KeyboardEvent('keydown',{code:'KeyW'})
 window.dispatchEvent(forward)
 for(let i=0;i<105;i++)r.step(1/15)
 window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
 return {z:r.body.position[2],impacts:r.body.impacts,err:r.gl.getContext().getError(),lost:r.state().lost}
 })
 assert.ok(collision.z>1&&collision.z<4&&collision.impacts>0)
 assert.equal(collision.err+collision.lost,0)
 report.desktop={info,s,focused,shot,moved,paused,down,retry,collision}
 console.log('desktop',collision)
})
fs.writeFileSync('proof/input.json',JSON.stringify(report,null,2))
