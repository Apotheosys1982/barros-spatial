import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({offline:true,viewport:{width:1440,height:900}}),errors=[]
try{
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
await p.goto(pathToFileURL(process.cwd()+'/Solace.html').href)
await p.waitForFunction(()=>window.rf)
await p.waitForTimeout(550)
async function snap(k){await p.screenshot({path:'proof/'+k+'.jpg',quality:92})}
await snap('welcome');await p.click('#plan');await snap('plan')
await p.getByText('Bedroom',{exact:true}).first().click()
await p.waitForTimeout(300);await snap('bed-walk')
await p.click('#exit');await p.click('#enter')
await p.keyboard.down('w');await p.waitForFunction(()=>rf.cam.position.z<1.38,null,{timeout:18000});await p.keyboard.up('w')
const z=await p.evaluate(()=>rf.cam.position.z)
await snap('arrival')
await p.click('#startTour');await p.waitForTimeout(300);await p.click('#pause');await snap('guide')
const route=await p.evaluate(()=>{
 rf.freeze()
 let bad=[],zones=new Set()
 for(let i=0;i<=390;i++){
 rf.tour(i/10)
 let {x,z}=rf.cam.position;if(!rf.clear(x,z))bad.push([i,x,z])
 }
 return bad
})
await p.setViewportSize({width:390,height:844})
await p.evaluate(()=>{document.getElementById('exit').click();rf.draw()})
await snap('phone')
console.log(z,route.length,route[0],route.at(-1),errors)
fs.writeFileSync('proof/check.json',JSON.stringify({z,route,errors}))
assert.equal(route.length+errors.length,0)
}finally{await b.close()}
