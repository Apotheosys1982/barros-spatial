import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:720},offline:true})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
await p.goto(pathToFileURL(process.cwd()+'/ALPINE.html').href)
await p.waitForFunction(()=>window.alpine,null,{timeout:6000})
await p.screenshot({path:'proof/menu.jpg'})
await p.click('#cinemaDemo')
await p.evaluate(()=>alpine.cinema.play(false))
for(const lens of ['hero','chase','low','aerial','duel','reveal']){
 const info=await p.evaluate(lens=>{
 const {shot,q}=alpine.cinema.seek(lens==='duel'?2300:lens==='reveal'?2610:2944,lens)
 return {bounds:shot.bounds,flight:q.flight,src:document.querySelector('canvas').toDataURL('image/jpeg',.92)}
 },lens)
 console.log(lens,info.bounds.map(x=>x.toFixed(2)),info.flight)
 writeFileSync('proof/'+lens+'.jpg',Buffer.from(info.src.split(',')[1],'base64'))
}
await p.evaluate(()=>alpine.cinema.seek(2945,'hero'))
await p.screenshot({path:'proof/review.jpg'})
}finally{await b.close()}
