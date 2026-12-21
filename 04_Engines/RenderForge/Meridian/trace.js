import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const bundle=await build({entryPoints:['offline.js'],loader:{'.png':'dataurl'},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
p.on('pageerror',e=>console.log(e.message))
p.on('console',m=>console.log(m.text().slice(0,650)))
await p.addScriptTag({content:bundle.outputFiles[0].text})
await p.waitForFunction(()=>window.done,null,{timeout:300000})
fs.writeFileSync('evidence/path.png',Buffer.from((await p.evaluate(()=>window.done)).split(',')[1],'base64'))
}finally{await b.close()}
