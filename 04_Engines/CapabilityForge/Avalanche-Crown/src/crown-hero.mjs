import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1560,height:714},offline:true})
 p.on('pageerror',e=>console.error(e.message.slice(0,190)))
 p.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,300))})
 await p.goto(pathToFileURL(process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
 await p.waitForFunction(()=>window.alpine&&window.dual,null,{timeout:60000})
 await p.click('#confirm');await p.click('#cinemaDemo')
 const ticks=await p.evaluate(()=>{
  const d=alpine.cinema;d.play(false)
  return d.events.filter(e=>e.name==='JumpStarted'&&e.lip>=0).map(e=>e.tick)
 })
 console.log(ticks)
 const choices=[[9,205,[3.9,.7,3.3,34,.75]],[9,306,[4.5,1,4,33,.63]],[9,369,[-3,1.1,-5,30,.66]],[9,270,[-4.9,.96,3.5,31,.75]],[9,320,[4.25,1.2,-4,33,.77]],[9,410,[4.4,2,-3.5,32,.66]]]
 for(const [i,[lip,delta,cam]] of choices.entries()){
  const jpeg=await p.evaluate(([t,cam,i])=>{
    const q=alpine.cinema.seek(t,'chase').q
    alpine.renderInspection({...q,mode:'free',athlete:i%2?'female':'male'},{heroFrame:cam,lens:'chase',method:'atlas'})
    return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]
  },[ticks[lip]+delta,cam,i])
  fs.writeFileSync('art/shot-'+String(i).padStart(2,'0')+'.jpg',Buffer.from(jpeg,'base64'))
 }
}finally{await b.close()}
