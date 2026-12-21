import {mkdirSync} from "node:fs"
mkdirSync("/tmp/alpine14/art",{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1152,height:526},offline:true})
p.on('pageerror',e=>console.error(e.message.slice(0,150)))
await p.goto(pathToFileURL(process.cwd()+'/web/index.html').href,{waitUntil:'domcontentloaded'})
await p.waitForFunction(()=>window.alpine&&window.dual)
await p.click('#confirm')
for(const [i,course] of ['ridge','kestrel','basin','park'].entries()){
 if(i) await p.click('#nextTrail')
 await p.click('#cinemaDemo')
 const ticks=await p.evaluate(()=>{
  const d=alpine.cinema;d.play(false)
  return d.events.filter(e=>e.name==='JumpStarted').map(e=>e.tick)
 })
 for(const [i,t,cam] of [[0,ticks[1]-166,[-1,1.45,3.8,40,1]],[1,ticks[4]-300,[-2.5,2.4,5.2,41,1.14]],[2,ticks[0]+106,[4,1.8,-2,29,.64]],[3,ticks[3]+92,[3.91,1,4.12,24,.6]],[4,ticks[5]+98,[-4,.52,3.6,24,.57]],[5,ticks[7]+112,[2,.65,-4,27,.65]],[6,ticks[12]-58,[1,1.63,4.3,40,1.17]]]){
   await p.evaluate(([t,cam,i])=>{const q=alpine.cinema.seek(t,'chase').q;alpine.renderInspection({...q,mode:'free',athlete:i%2?'female':'male'},{heroFrame:cam,lens:'chase',method:'atlas'})},[t,cam,i])
   await p.screenshot({path:'/tmp/alpine14/art/'+course+i+'.jpg',quality:89,style:'#cinema{visibility:hidden}'})
 }
 await p.click('#closeCut')
}
}finally{await b.close()}
