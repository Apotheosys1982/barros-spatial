import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const bundle=await build({entryPoints:['catalog.js'],loader:{'.png':'dataurl'},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
p.on('pageerror',console.error)
await p.addScriptTag({content:bundle.outputFiles[0].text})
await p.waitForFunction(()=>window.catalog)
fs.mkdirSync('evidence/objects',{recursive:true})
for(const name of await p.evaluate(()=>Object.keys(catalog.designs))){
 for(let i=0;i<2;i++){
 const data=await p.evaluate(({name,i})=>still(name,({chair:1.6,sofa:-1.45,console:-1.55,glazing:1.55}[name]||0)+(i?1.92:-.45)),{name,i})
 fs.writeFileSync('evidence/objects/'+name+i+'.jpg',Buffer.from(data,'base64'))
 }}
fs.writeFileSync('evidence/materials.jpg',Buffer.from(await p.evaluate(()=>swatches()),'base64'))
fs.writeFileSync('evidence/objects.json',JSON.stringify(await p.evaluate(()=>catalog.records),null,2))
}finally{await b.close()}
