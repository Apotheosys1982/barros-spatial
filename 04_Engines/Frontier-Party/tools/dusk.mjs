// Isolate the first switch to exterior night lights and count WebGL program links.
import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
const test=await build({entryPoints:['src/main.js'],target:'chrome120',bundle:true,write:false,format:'iife',minify:true,loader:{'.jpg':'dataurl','.glb':'binary'},supported:{'inline-script':false},plugins:[{name:'stable',setup(b){b.onLoad({filter:/\/src\/(pool|cabin)\.js$/},({path})=>({contents:read(path,'utf8').replace('.visible=night>0;','.visible=true;'),loader:'js'}))}}]})
write('evidence/stable.html',read('index.template.html','utf8').replace('/*__STYLE__*/',()=>read('src/style.css','utf8')).replace('/*__BUNDLE__*/',()=>test.outputFiles[0].text))
const out=[]
for(const f of ['dist/index.html','evidence/stable.html','evidence/stable.html','dist/index.html']){
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1280,height:800},offline:true})
 p.setDefaultTimeout(10000)
 await p.addInitScript(()=>{
 window.links=0
 const orig=WebGL2RenderingContext.prototype.linkProgram
 WebGL2RenderingContext.prototype.linkProgram=function(...args){links++;return orig.apply(this,args)}
 })
 const start=Date.now()
 await p.goto('file://'+resolve(f)+'?quickplay=1&view=overview&light=daylight')
 await p.waitForFunction(()=>window.worldShell?.stats().calls)
 const ms=Date.now()-start
 await p.waitForTimeout(750)
 const stats=await p.evaluate(async()=>{
 const data=[]
 for(const key of ['daylight','blue-hour','daylight','blue-hour']){
  const before=links;let time=await new Promise(requestAnimationFrame)
  const el=document.getElementById('light');el.value=key;el.dispatchEvent(new Event('change'))
  const d=[]
  for(let i=0;i<26;i++){const n=await new Promise(requestAnimationFrame);d.push(n-time);time=n}
  data.push({key,d,before,newLinks:links-before,actual:worldShell.stats().light,peak:Math.max(...d)})
 }
 return data
 })
 console.log(f,ms,stats.map(r=>[r.actual,r.newLinks,Math.round(r.peak)]))
 out.push({f,ms,stats});write('evidence/dusk.json',JSON.stringify(out))
 }finally{await b.close()}
}
