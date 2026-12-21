import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
export async function open(name='Laboratory',width=1100,height=680,options={}){
 let b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding']}),p=await b.newPage({viewport:{width,height},offline:true,...options})
 p.on('pageerror',e=>console.error(e.message.slice(0,200)));p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
 await p.goto(pathToFileURL('dist/'+name+'.html').href)
 return {p,b}
}
export function save(f,u){fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'))}
