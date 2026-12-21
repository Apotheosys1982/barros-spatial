import {test,mosaic} from './chrome.mjs'
import {start} from '../local/sim.mjs'
process.env.APP='web/index.html'
const pics=[]
await test(async p=>{
 await p.click('#confirm')
 await p.evaluate(()=>{for(const el of document.body.children)if(el.tagName!=='CANVAS'&&!el.querySelector('canvas'))el.style.display='none'})
 for(const athlete of ['male','female'])for(const grabbing of ['Melon','Stalefish'])for(const az of [-90,0,100]){
  const q={...start('free',1,'Mountain','air','expert'),athlete,grabbing,height:.32,grab:1,flight:.5,compress:.76,edge:0,transfer:0,yaw:0}
  const info=await p.evaluate(([q,az])=>{
   const data=alpine.renderInspection(q,{inspector:true,poseID:q.grabbing==='Melon'?'M01':'S01',method:'atlas',az})
   return [data.activePose,data.fit]
  },[q,az])
  if(!az)console.log(athlete,grabbing,info)
  const f='proof/'+athlete+grabbing+az+'.jpg'
  await p.screenshot({path:f});pics.push(f)
 }
},600,510)
await mosaic(pics,'proof/inspection.jpg',3,320,272)
