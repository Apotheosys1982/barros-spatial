import {chromium} from 'playwright-core'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true,viewport:{width:1120,height:630}})
 p.on('pageerror',e=>console.log(e.message.slice(0,650)));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1000))})
 await p.goto('file://'+process.cwd()+'/.tmp/studio.html')
 await p.waitForFunction(()=>window.inspect instanceof Function,null,{timeout:13000})
 for(const k of ['hero','alternate','detail','oblique']){
 const s=await p.evaluate(k=>window.inspect(k),k)
 if(k==='hero'){console.log(s);fs.writeFileSync('frost/mesh.json',JSON.stringify(s))}
 await p.screenshot({path:'frost/'+k+'.jpg',quality:93})
 }
}finally{await b.close()}
