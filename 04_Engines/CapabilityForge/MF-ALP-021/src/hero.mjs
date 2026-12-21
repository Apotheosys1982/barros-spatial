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
 await p.click('#confirm');await p.click('#prevTrail');await p.click('#cinemaDemo')
 const ticks=await p.evaluate(()=>{
  const d=alpine.cinema;d.play(false)
  return d.events.filter(e=>e.name==='JumpStarted').map(e=>e.tick)
 })
 console.log(ticks)
 const choices=[[3,82,[4,3.5,4,32,.68]],[3,110,[-2.6,1.93,4.1,32,.64]],[10,126,[3.6,2.85,-4.7,31,.77]],[10,147,[-3.2,.29,3.96,27,.62]],[3,145,[4,.5,3.6,27,.6]],[10,94,[-2,3.8,4.3,27,.67]],[3,55,[-3.2,2.82,5,34,.69]],[10,176,[4,1.5,3.5,24,.62]],[6,164,[-2,.28,-4,28,.69]],[7,136,[3,.5,3.7,27,.6]],[12,166,[3,.46,4.2,24,.6]],[0,104,[3,.55,-3.5,27,.72]]]
 for(const [i,[lip,delta,cam]] of choices.entries()){
  const jpeg=await p.evaluate(([t,cam,i])=>{
    const q=alpine.cinema.seek(t,'chase').q
    alpine.renderInspection({...q,mode:'free',athlete:i%2?'female':'male'},{heroFrame:cam,lens:'chase',method:'atlas'})
    return document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]
  },[ticks[lip]+delta,cam,i])
  fs.writeFileSync('art/shot-'+String(i).padStart(2,'0')+'.jpg',Buffer.from(jpeg,'base64'))
 }
}finally{await b.close()}
