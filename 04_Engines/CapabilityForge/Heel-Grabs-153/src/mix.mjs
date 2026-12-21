import {test,mosaic} from './chrome.mjs'
import {start} from '../local/sim.mjs'
process.env.APP='web/index.html'
const pics=[]
await test(async p=>{
 await p.click('#confirm')
 await p.evaluate(()=>{for(const el of document.body.children)if(el.tagName!=='CANVAS'&&!el.querySelector('canvas'))el.style.display='none'})
 for(const athlete of ['male','female'])for(const grabbing of ['Melon','Stalefish'])for(const grab of [.05,.45,.55,.95]){
  const q={...start('free',1,'Mountain','air','expert'),athlete,grabbing,height:.32,grab,padAir:true,flight:.39,compress:.76,edge:0,transfer:0,yaw:0}
  await p.evaluate(q=>{alpine.renderInspection(q,{inspector:true,method:'atlas',az:-75})},q)
  const f='local/'+athlete+grabbing+grab+'.jpg'
  await p.screenshot({path:f});pics.push(f)
 }
},460,394)
await mosaic(pics,'proof/motion.jpg',4,243,208)
