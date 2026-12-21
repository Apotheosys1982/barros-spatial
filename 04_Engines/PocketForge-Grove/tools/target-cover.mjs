import {open} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {b,p}=await open('Lanternwood',960,576)
try{
 await p.locator('nav button:first-child').click()
 await p.waitForFunction(()=>game.stats.frame>5)
 await p.evaluate(()=>{
  let s=game.Serialize()
  game.Suspend()
  s.map='mill';s.kit.slot=0
  Object.assign(s.player,{x:4.73,z:4.74,dir:4,y:0})
  game.Restore(s)
 })
 await p.waitForTimeout(520)
 const [x,y]=await p.evaluate(()=>{
  const cam=game.view.cam,q=cam.position.clone().set(4.73,.8214,3.3).project(cam)
  return [(1+q.x)*innerWidth*.5,(1-q.y)*innerHeight*.5]
 })
 await p.keyboard.press('3')
 await p.mouse.move(x,y)
 const probe=()=>p.evaluate(()=>{
  const cam=game.view.cam
  const behind=game.vegetation.bushes.filter(o=>{
   const q=cam.position.clone().set(o.x,game.current.floor(o.x,o.z)+.3,o.z).project(cam)
   return game.view.land.cover.obscured(cam,q,['mill-14'])
  }).map(o=>o.id)
  return {behind,aim:game.aim}
 })
 const automatic=await probe()
 console.log(automatic)
 assert(automatic.behind.length&&automatic.aim&&!automatic.behind.includes(automatic.aim))
 await p.screenshot({path:'evidence/covered-plant.jpg'})
 await p.mouse.click(x,y)
 await p.waitForFunction(()=>game.state.player.support==='mill-14',null,{timeout:4500})
 fs.writeFileSync('evidence/target-cover.json',JSON.stringify({...automatic,climbed:true}))
}finally{await b.close()}
