import fs from 'node:fs'
import {bundle} from './compile.mjs'
import {chromium} from '../../../WorldForge/node_modules/playwright-core/index.mjs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
await p.addScriptTag({content:await bundle('tools/neck.js')})
for(const [n,angle,span,y] of [[13,30,.78,1.54],[36,30,.74,1.21],[9,60,1.02,.525],[26,22,1.2,1.08],[44,65,1.5,.47]]){
let url=await p.evaluate(a=>window.neck(...a),[1,angle,n,{},span,y])
fs.writeFileSync('proof/pose'+n+'.png',Buffer.from(url.split(',')[1],'base64'))
}
}finally{await b.close()}
