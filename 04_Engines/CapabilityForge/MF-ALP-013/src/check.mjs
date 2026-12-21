import {test} from './chrome.mjs'
import fs from 'node:fs'
process.env.APP="web/index.html"
await test(async p=>{
 const pic=async name=>p.screenshot({path:'proof/'+name+'.jpg',quality:92})
 await pic('Cast')
 await p.click('#male');await pic('Male')
 await p.click('#female');await p.click('#confirm');await pic('Trails')
 await p.click('#cinemaDemo')
 console.log(await p.evaluate(()=>{
  let film=alpine.cinema;film.play(false)
  const list=[]
  for(let i=0;i<+document.querySelector('#scrub').max;i+=10){
   let {q,shot}=film.seek(i,'chase')
   if(q.grab>.99||i%360===0)list.push([i,q.grabbing,q.grab,shot.fit?.stretch,shot.fit?.contact])
  }
  return list.slice(-15)
 }))
 await p.evaluate(()=>alpine.cinema.seek(850,'chase'));await pic('Chase')
},1152,740)
