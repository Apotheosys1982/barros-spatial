import {open} from './browser.mjs'
import {travel} from './route.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {b,p}=await open('Lanternwood',1000,630)
const log=[],errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(8500)
const key=k=>p.keyboard.press(k)
const step=async (k,cond)=>{await p.keyboard.down(k);await p.waitForFunction(cond);await p.keyboard.up(k)}
const wait=async n=>{const now=await p.evaluate(()=>game.state.time);await p.waitForFunction(t=>game.state.time>t,n+now)}
const trim=async (k,id)=>{await key(k);await p.waitForFunction(id=>game.state.kit.cut[id],id);log.push(id);await wait(.38)}
try{
 await p.locator('nav button').first().click();await wait(.16)
 await travel(p,'yard');await step('w',()=>game.state.player.z<2.5)
 await trim('Shift','yard/bushC')
 await step('a',()=>game.state.player.x< -2.25);await trim('Shift','yard/bushL')
 await step('d',()=>game.state.player.x>2.25);await trim('Shift','yard/bushR')
 await p.evaluate(()=>game.go('drum'));await p.waitForFunction(()=>game.state.kit.slot===1)
 await p.waitForFunction(()=>document.querySelector('.notice').textContent==='Guard now!');await key('Shift')
 assert(await p.evaluate(()=>game.state.kit.tasks.guard));log.push('guard')
 await travel(p,'nextField');await wait(.2)
 for(let i=0;i<4;i++){
  await key(i%2?'3':'4');await key('Shift');await p.waitForFunction(i=>Object.keys(game.state.kit.marks).length>i,i);log.push('glow '+i)
 }
 await p.screenshot({path:'evidence/lit.jpg'})
 await key('j');await p.getByText('Quests',{exact:true}).click();await p.getByText('Collect 20 acorns',{exact:true}).click()
 await key('Escape');await travel(p,'nextField')
 const amount=await p.evaluate(()=>game.state.kit.coins)
 await p.waitForFunction(()=>!game.state.kit.regrowth['yard/bushC'],null,{timeout:45000})
 await step('w',()=>game.state.player.z<2.5);await key('1');await key('Shift');await wait(.65)
 assert(await p.evaluate(n=>game.state.kit.coins===n&&!!game.state.kit.regrowth['yard/bushC'],amount));log.push('repeat cleared without duplicate payout')
 await travel(p,'out');await p.screenshot({path:'evidence/finish.jpg'})
 assert(!errors.length)
 fs.writeFileSync('evidence/continuous.json',JSON.stringify({log,errors,amount},null,2))
} catch(e){console.log(log,await p.evaluate(()=>[game.state.kit,game.state.player]));throw e}finally{await b.close()}
