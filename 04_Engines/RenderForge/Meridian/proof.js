import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const bundle=await build({entryPoints:['studio.js'],loader:{'.png':'dataurl'},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
p.on('pageerror',console.error)
p.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,650))})
await p.addScriptTag({content:bundle.outputFiles[0].text})
await p.waitForFunction(()=>window.shot||window.failure)
const mesh=await p.evaluate(()=>{if(window.failure)throw Error(failure);return report})
fs.writeFileSync('mesh.json',JSON.stringify(mesh,null,2))
console.log(mesh.dimensions,mesh.parts.filter(p=>p.zero||p.badNormals||p.uvZero).slice(0,4))
for(const [name,pose] of Object.entries(JSON.parse(fs.readFileSync('poses.json')))){
 const pixels=await p.evaluate(pose=>shot(pose),pose)
 fs.writeFileSync(name+'.jpg',Buffer.from(pixels,'base64'))
}
}finally{await b.close()}
