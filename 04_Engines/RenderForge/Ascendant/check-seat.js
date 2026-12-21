import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf)
await p.click('#enter')
await p.evaluate(()=>{rf.freeze();rf.draw(0)})
const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)rf.draw(.05);return [rf.s.mode,...rf.pos.toArray(),rf.cam.fov]},n)
const spawn=await step(1)
await p.keyboard.press('j')
const camera=await step(1)
assert(camera[0]==='seat'&&camera[4]===48)
await p.keyboard.press('j')
assert.deepEqual(await step(1),spawn)
const move=async(key,n)=>{await p.keyboard.down(key);let r=await step(n);await p.keyboard.up(key);return r}
const passage=await move('a',13),north=await move('w',19),south=await move('s',25),middle=await move('w',11),back=await move('a',18)
console.log({spawn,camera,passage,north,south,middle,back})
const frames=[]
for(let i=0;i<90;i++){
 const data=await p.evaluate(i=>{
 const {cam,view,gl}=rf
 cam.position.set(-1.89,1.13,9.65+i*.035)
 cam.lookAt(-4,.51,11.2);cam.fov=63;cam.updateProjectionMatrix();view.render()
 return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 },i)
 fs.writeFileSync('evidence/move/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(data,'base64'))
}
fs.writeFileSync('evidence/movement.json',JSON.stringify({spawn,camera,passage,north,south,middle,back,errors},null,2))
assert(north[3]<10&&south[3]>12&&back[1]<-2.9&&back[1]>-3.45&&!errors.length)
}finally{await browser.close()}
