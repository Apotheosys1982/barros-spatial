import fs from 'node:fs'
import {bundle} from './compile.mjs'
import {chromium} from '../../../WorldForge/node_modules/playwright-core/index.mjs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
p.on('console',m=>console.log(m.text().slice(-650)))
await p.addScriptTag({content:await bundle('tools/study.js')})
for(const [kind,n,yaw] of [['passes',0,26],['views',0,0],['family',0,53],['family',8,53],['family',18,36],['family',34,50]]){
 const url=await p.evaluate(a=>window.study(...a),[kind,n,yaw])
 fs.writeFileSync('proof/'+kind+n+'.jpg',Buffer.from(url.split(',')[1],'base64'))
}
}finally{await b.close()}
