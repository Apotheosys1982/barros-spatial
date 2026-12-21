import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const bundle=await build({entryPoints:['isolate.js'],loader:{'.png':'dataurl'},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(-900))})
await p.addScriptTag({content:bundle.outputFiles[0].text})
await p.waitForFunction(()=>window.still||window.failed)
if(await p.evaluate(()=>window.failed))throw Error('studio')
for(const name of 'telescope console glazing wall chair table hearth shelves pendant'.split(' ')){
for(let i=0;i<3;i++){
 const data=await p.evaluate(([n,i])=>still(n,i),[name,i])
 fs.writeFileSync('evidence/'+name+'-'+i+'.jpg',Buffer.from(data,'base64'))
}
const obj=await p.evaluate(n=>records[n],name);delete obj.channels;console.log(name,obj)
}
fs.writeFileSync('evidence/mesh.json',JSON.stringify(await p.evaluate(()=>records),null,2))
}finally{await b.close()}
