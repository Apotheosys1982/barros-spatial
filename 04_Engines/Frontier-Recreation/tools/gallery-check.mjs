import {chromium} from "playwright-core"
import fs from "node:fs"
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true})
 await p.goto('file://'+process.cwd()+'/gallery.html')
 const data=await p.evaluate(async()=>{
  const images=[...document.querySelectorAll('img[src]')],broken=[]
  for(const im of images){
   im.loading="eager"
   try{await im.decode();im.click();await document.querySelector('dialog img').decode();document.querySelector('dialog').close()}catch{broken.push(im.alt)}
  }
  return {offline:true,images:images.length,broken}
 })
 console.log(data)
 fs.writeFileSync('evidence/gallery-check.json',JSON.stringify(data))
 if(data.broken.length)process.exitCode=1
}finally{await b.close()}
