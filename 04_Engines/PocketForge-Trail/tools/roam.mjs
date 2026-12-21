import {open} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {b,p}=await open('Lanternwood',1024,640)
const report={},errors=[]
p.on('pageerror',e=>errors.push(e.message))
try{
 await p.locator('nav button').first().click()
 const place=async (x,z,y=0,map='mill')=>{
  await p.evaluate(({x,z,y,map})=>{let s=game.Serialize();game.Suspend();s.map=map;Object.assign(s.player,{x,z,y});game.Restore(s)},{x,z,y,map})
  await p.waitForTimeout(390)
 }
 const shot=async name=>{
  const row=await p.evaluate(()=>({p:game.state.player,hidden:[...game.view.land.cover.hidden],calls:game.stats.calls}))
  console.log(name,row.p.x,row.p.y,row.p.z,row.hidden)
  report[name]=row;await p.screenshot({path:'evidence/'+name+'.jpg',quality:90})
 }
 const key=async (k,t)=>{await p.keyboard.down(k);await p.waitForTimeout(t);await p.keyboard.up(k)}
 await place(4.73,4.55)
 await key('w',470);await shot('blocked')
 await p.keyboard.down('w');await p.keyboard.press('Space');await p.waitForTimeout(330);await p.keyboard.up('w')
 await p.waitForTimeout(610);await shot('atop')
 await p.keyboard.press('Escape');await p.reload();await p.locator('nav button:nth-child(2)').click();await p.waitForTimeout(460);await shot('restored')
 await place(7,2.8);await shot('trunk')
 await place(7,-1);await shot('canopy')
 await key('a',1300);await shot('cleared')
 await place(-3,-4.5);await shot('building')
 await place(7,5.05);await p.keyboard.down('w');await p.keyboard.press('Space');await p.waitForTimeout(870);await p.keyboard.up('w');await p.waitForTimeout(450);await shot('treetop')
 await place(4.55,-2);await p.keyboard.down('w');await p.keyboard.press('Space');await p.waitForTimeout(1010);await p.keyboard.up('w');await p.waitForTimeout(350);await shot('roof')
 await place(3,1.6);await shot('river')
 await place(11,9);await shot('edge')
}finally{fs.writeFileSync('evidence/roam.json',JSON.stringify({report,errors},null,2));await b.close()}
