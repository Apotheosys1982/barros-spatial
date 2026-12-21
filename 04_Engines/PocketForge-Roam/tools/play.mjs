import {open} from './browser.mjs'
import {journey,travel} from './route.mjs'
import fs from 'node:fs'
const {p,b}=await open('Lanternwood',1152,648)
try{
await p.locator('nav button').first().click()
let report=[]
for(let id of journey){
 console.log(id)
 try{await travel(p,id)}catch(e){console.log(await p.evaluate(()=>[game.state.map,game.state.player,document.querySelector('.veil').innerText]));await p.screenshot({path:'evidence/failure.jpg'});throw e}
 await p.waitForTimeout(160)
 let line=await p.evaluate(()=>[game.state.map,game.state.flags,game.stats])
 if(!report.find(r=>r[1]===line[0]))await p.screenshot({path:'evidence/'+line[0]+'.jpg'})
 report.push([id,...line]);fs.writeFileSync('evidence/play.json',JSON.stringify(report,null,1))
}
}finally{await b.close()}
