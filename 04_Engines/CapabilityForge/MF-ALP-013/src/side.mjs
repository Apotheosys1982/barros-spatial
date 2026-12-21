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
 await save('P01',360,1.1,0,.17);await save('P01',180,1.1,0,.17);
}finally{await browser.close()}
