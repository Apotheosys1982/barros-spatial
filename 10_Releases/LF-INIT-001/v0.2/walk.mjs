import {chromium} from '../WorldForge/node_modules/playwright-core/index.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
for(let id of ['Fidelity','Micro']){
const page=await browser.newPage({viewport:{width:800,height:500},offline:true})
await page.addInitScript(()=>{
 let time=0,cb
 window.requestAnimationFrame=f=>cb=f
 window.tick=()=>cb(time+=50)
})
await page.goto('file://'+process.cwd()+'/dist/'+id+'.html')
let trace=[]
for(let i=0;i<245;i++){
 let capture=id==='Fidelity'||[0,18,90,204,244].includes(i)
 let [state,png]=await page.evaluate(([i,capture])=>{
 function look(x,y){onmousemove({buttons:1,movementX:x/.003,movementY:-y/.003})}
 if(!i){look(-.16,0);onkeydown({code:'KeyA'})}
 if(i===17){onkeyup({code:'KeyA'});onkeydown({code:'KeyW'})}
 if(i===201)onkeyup({code:'KeyW'})
 if(i>=201)look(.052,.003)
 if(i>=45&&i<75)look(.024,-.009)
 if(i>=75&&i<105)look(-.024,.009)
 tick()
 return [lf,capture?document.querySelector('canvas').toDataURL('image/jpeg',.88).split(',')[1]:null]
 },[i,capture])
 trace.push(state)
 if(png){
 let data=Buffer.from(png,'base64')
 if(id==='Fidelity')fs.writeFileSync('qa/frames/'+i+'.jpg',data)
 if([0,18,90,204,244].includes(i))fs.writeFileSync('qa/'+id+i+'.jpg',data)
 }
}
fs.writeFileSync('qa/'+id+'Route.json',JSON.stringify(trace))
console.log(id,trace.at(-1))
assert(trace.at(-1).y>2.65)
await page.close()
}
}finally{await browser.close()}
