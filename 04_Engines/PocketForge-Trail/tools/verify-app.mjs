import {open} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const {p,b}=await open('Lanternwood',980,570),report=[]
try{
 await p.locator('nav button:first-child').click()
 const cp=await p.evaluate(()=>game.Serialize())
 for(const [map,x,z] of [['village',0,2.55],['mill',0,1.5],['oak',0,1.3],['garden',0,2],['secret',0,1.5],['hill',0,2],['seed',0,1],['loft',0,1]]){
  await p.evaluate(([s,id,x,z])=>{s.map=id;s.player.x=x;s.player.z=z;game.Restore(s)},[cp,map,x,z])
  await p.waitForTimeout(430)
  await p.screenshot({path:'evidence/place-'+map+'.jpg',quality:94})
  report.push(await p.evaluate(()=>[game.state.map,game.view.opt.light,game.stats.calls]))
 }
 await p.evaluate(()=>{game.Restore({...game.Serialize(),map:'garden',player:{...game.state.player,x:0,z:2},flags:{mill:true}})})
 for(const id of ['bell0','bell2','bell1','bell2','bell0','bell1']){
  await p.evaluate(id=>game.go(id),id);await p.waitForFunction(()=>game.paused,null,{timeout:4000})
  report.push(await p.evaluate(()=>[game.state.bells,!!game.state.flags.bloom]))
  await p.locator('.panel button').click()
 }
 assert.deepEqual(report.slice(-6),[[[],false],[[2],false],[[],false],[[2],false],[[2,0],false],[[],true]])
 fs.writeFileSync('evidence/puzzle.json',JSON.stringify(report))
}finally{await b.close()}
