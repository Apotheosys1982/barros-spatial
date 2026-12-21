import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {keys} from './atlas.mjs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:860}})
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
await p.goto(pathToFileURL(process.cwd()+'/Atlas.html').href)
await p.waitForFunction(()=>window.atlas,null,{timeout:9000})
console.log(await p.evaluate(()=>atlas.memory))
await p.screenshot({path:'proof/overview.jpg'})
for(const angle of [1.22,-1.57,0])for(const [t,name] of keys){
 const buf=await p.evaluate(([t,a])=>{atlas.shot(t,4,a);return document.querySelector('canvas').toDataURL().split(',')[1]},[t,angle])
 writeFileSync('local/'+name+angle+'.png',Buffer.from(buf,'base64'))
}
}finally{await b.close()}
