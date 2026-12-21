import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1280,height:720},offline:true})
try{
p.on('pageerror',e=>console.log(e));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,900))})
await p.goto(pathToFileURL(process.cwd()+'/Solace.html').href)
await p.waitForFunction(()=>window.rf)
console.log(await p.evaluate(()=>{rf.freeze();return Object.entries(rf.actual).filter(([k,v])=>!v.bindings.includes(v.required)).map(([k,v])=>[k,v.bindings])}))
for(let id of process.argv.slice(2)){
 let base=await p.evaluate(id=>{rf.pose(id);rf.draw();return rf.gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]},id)
 fs.writeFileSync('proof/'+id+'.jpg',Buffer.from(base,'base64'))
}
}finally{await b.close()}
