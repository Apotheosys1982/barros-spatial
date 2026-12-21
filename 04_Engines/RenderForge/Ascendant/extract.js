import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import fs from 'node:fs'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:fs.readFileSync('isolate.js','utf8').replace('window,{still','window,{src,still')},loader:{'.png':'dataurl'},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true})
await p.addScriptTag({content:bundle.outputFiles[0].text})
await p.waitForFunction(()=>window.src)
for(let n of ['console','telescope','pendant','glazing','shelves']){
 const data=await p.evaluate(n=>{
 let images=[]
 src.getObjectByName(n).traverse(o=>{
 for(let k of ['map','roughnessMap','bumpMap'])if(o.material?.[k])images.push(o.material[k].image)
 })
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 for(let i=0;i<2;i++){
 const a=images[i?images.length-1:0];if(!a)return null
 if(a.data){const t=document.createElement('canvas');t.width=a.width;t.height=a.height;t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(a.data),a.width,a.height),0,0);ctx.drawImage(t,256*i,0,256,256)}
 else ctx.drawImage(a,256*i,0,256,256)
 }
 return c.toDataURL().split(',')[1]
 },n)
 if(data)fs.writeFileSync('evidence/'+n+'-maps.png',Buffer.from(data,'base64'))
}
}finally{await b.close()}
