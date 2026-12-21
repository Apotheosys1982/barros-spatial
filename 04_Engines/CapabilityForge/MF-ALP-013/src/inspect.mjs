import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {sharp,mosaic} from './chrome.mjs'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:800,height:880},offline:true})
 page.on('pageerror',e=>console.log(e.message))
 await page.addInitScript(()=>window.manual=true)
 await page.goto(pathToFileURL(process.cwd()+'/Inspection.html').href)
 await page.waitForFunction(()=>window.study,null,{timeout:7000})
 const save=async (id,a,d,t=0,focus)=>{
  const img=await page.evaluate(params=>{study.draw(...params);return document.querySelector('canvas').toDataURL('image/jpeg',.94)},[id,a,d,t,focus])
  const file='proof/'+id+'-'+a+'-'+t+'.jpg';fs.writeFileSync(file,Buffer.from(img.split(',')[1],'base64'));return file
 }
 let pics=[]
 for(const a of [0,90,180,-38])pics.push(await save('rest',a,3.88,0,.92))
 await mosaic(pics,'proof/Turnaround.jpg',4,520,572)
 await mosaic([await save('P01',777,2.21),await save('P01',90,1.69,0,.15),await save('P01',-90,1.69,0,.15)],'proof/Feet.jpg',1,800,350)
 pics=[]
 for(const id of ['P01','G01','G02','P02','P03','P04','P05','P06','I01','P07','P08','P09','P10','Tuck','Brake']){
  for(const a of [72,0,-44])pics.push(await save(id,a,3.66))
 }
 await mosaic(pics.filter((_,i)=>i%3===0),'proof/Sequence.jpg',5,310,340)
 await mosaic(pics.filter((_,i)=>i%3===1),'proof/Rear.jpg',5,310,340)
 await save('run',-23,1.45,197,1.17)
 await save('P06',55,1.68,0,.37)
}finally{await browser.close()}
