import fs from 'node:fs'
import {bundle} from './compile.mjs'
import {chromium} from '../../../WorldForge/node_modules/playwright-core/index.mjs'
const dir='proof/'+process.argv[2]+'/'
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 await p.addScriptTag({content:await bundle('tools/neck.js')})
 const r=await p.evaluate(()=>window.measure())
 fs.writeFileSync(dir+'neck.json',JSON.stringify(r))
 console.log(r.landmarks,r.widths.filter((_,i)=>i%3===0))
 for(let m=0;m<=2;m++)for(let a of [0,90,180,-90,37,143]){
  const url=await p.evaluate(([m,a])=>window.neck(m,a),[m,a])
  fs.writeFileSync(dir+m+'-'+a+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
}finally{await b.close()}
