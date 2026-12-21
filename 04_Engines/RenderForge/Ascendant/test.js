import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1280,height:720},offline:true})
const errors=[]
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,800));console.log(m.text().slice(0,550))})
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
try{
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:40000})
const snap=async n=>p.screenshot({path:'evidence/'+n+'.jpg'})
await snap('start')
await p.click('#enter')
await p.keyboard.press('c')
await p.waitForSelector('#panel')
await p.locator('#azimuth').fill('1.1')
await p.click('#lamp')
await p.click('#save')
assert(await p.evaluate(()=>rf.U.directSwitch.value===0&&JSON.parse(localStorage.rfascendant8).azimuth===1.1))
await p.click('#reset');await p.click('#lamp')
await p.evaluate(()=>{rf.freeze();rf.mode('walk')})
for(let t of [1,6,12,17,23]){
await p.evaluate(t=>rf.draw(1/30,t),t)
await snap('shot'+t)
}
await p.evaluate(()=>{rf.scene.overrideMaterial=new (rf.scene.getObjectByName('Meridian Range').material.constructor)({wireframe:true,color:0x99ccff});rf.draw(.01,13)})
await snap('wire')
await p.evaluate(()=>{rf.scene.overrideMaterial=null;rf.draw(.01,13)})
await snap('beauty')
const report=await p.evaluate(async()=>{
const {s,draw,gl,scene}=rf
const stats={renderer:gl.getContext().getParameter(gl.getContext().getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),width:gl.domElement.width,terrain:scene.getObjectByName('Meridian Range').userData}
for(let bounce of [1,0]){
rf.U.bounceSwitch.value=bounce
let t=performance.now(),d=[]
for(let i=0;i<105;i++){
 await new Promise(requestAnimationFrame);draw(1/60);let n=performance.now()
 if(i>=15)d.push(n-t);t=n
}
stats[bounce?'bounce':'direct']={fps:90000/d.reduce((a,b)=>a+b),p95:d.sort((a,b)=>a-b)[85]}
}
return stats})
const move=async (key,n)=>{await p.keyboard.down(key);const z=await p.evaluate(n=>{for(let i=0;i<n;i++)rf.draw(.05);return rf.pos.z},n);await p.keyboard.up(key);return z}
report.closed=await move('s',20)
await p.keyboard.press('e')
report.terrace=await move('s',52)
report.scope=await move('w',120)
console.log(report,errors)
fs.writeFileSync('evidence/results.json',JSON.stringify({report,errors},null,2))
assert(report.closed<14&&report.terrace>16&&report.terrace<18&&report.scope<5&&report.scope>1&&!errors.length)
}finally{await b.close()}
