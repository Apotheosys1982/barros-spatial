import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const {outputFiles,metafile}=await build({entryPoints:['demo.js'],bundle:true,minify:true,write:false,metafile:true})
const html=`<!doctype html><meta charset=utf-8><title>Drop Notes · BARROS</title><style>body{background:#10152e;color:#fff;font:16px system-ui;display:grid;place-items:center;margin:0;height:100vh}main{width:min(100vw,177vh);position:relative}canvas{width:100%;display:block}header,footer{position:absolute;left:5%}header{top:6%;color:#7beddd;letter-spacing:3px;font-size:11px}b{display:block;font-size:36px;color:white;letter-spacing:-1px}footer{bottom:6%}button{border:none;border-radius:40px;padding:12px 20px;background:#83f2d1;color:#152142;font:bold 15px system-ui;cursor:pointer;margin-right:12px}#light{background:#30395b;color:white}</style><main><header>BARROS　 /　 KINETIC AUDIO<b>Drop Notes</b></header><footer><button id=drop>Drop a note</button><button id=light>Bloom on</button> Play keys 1 – 7</footer></main><script>${outputFiles[0].text.replaceAll('</script','<\\/script')}</script>`
fs.writeFileSync('index.html',html)
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({offline:true,viewport:{width:960,height:540}})
const errors=[]
p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
await p.waitForFunction(()=>window.stats?.frames>5,null,{timeout:8000})
await p.click('#drop')
async function sample(){
 for(let i=0;i<7;i++){await p.keyboard.press(String(i+1));await p.waitForTimeout(95)}
 await p.waitForTimeout(290)
 const mode=await p.evaluate(()=>stats.bloom)
 await p.screenshot({path:'../evidence/'+(mode?'bloom':'direct')+'.png'})
 return p.evaluate(async()=>{
 const times=[];let last=performance.now()
 for(let i=0;i<100;i++){await new Promise(requestAnimationFrame);let t=performance.now();if(i>=10)times.push(t-last);last=t}
 return {...stats,fps:90000/times.reduce((a,b)=>a+b),p95ms:times.sort((a,b)=>a-b)[85]}
 })
}
const bloom=await sample();await p.click('#light');const direct=await sample()
const receipt={date:new Date(),chrome:browser.version(),bytes:Buffer.byteLength(html),bloom,direct,errors}
console.log(receipt)
assert.ok(bloom.hits>=7&&bloom.particles>0&&Number.isFinite(bloom.peak)&&direct.hits>bloom.hits&&!direct.bloom&&!errors.length)
fs.writeFileSync('../evidence/run.json',JSON.stringify(receipt,null,2))
}finally{await browser.close()}
