import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1360,height:816}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:60000})
await p.click('#enter')
await p.evaluate(()=>{rf.freeze();rf.mode('walk')})
const shots={}
for(let k of '1234567890'){
 await p.keyboard.press(k)
 const result=await p.evaluate(()=>{
 const {cam,gl,s,draw}=rf;draw(.01)
 return {eye:cam.position.toArray(),mode:s.mode,title:document.querySelector('nav').textContent,error:gl.getContext().getError(),data:gl.domElement.toDataURL('image/jpeg',.94).split(',')[1]}
 })
 assert(result.mode==='detail'&&result.error===0)
 fs.writeFileSync('evidence/key'+k+'.jpg',Buffer.from(result.data,'base64'));delete result.data;shots[k]=result
}
await p.keyboard.press('0')
const report=await p.evaluate(()=>{
 const {scene,s,draw}=rf
 let groups={}
 for(const n of 'chair table hearth shelves pendant telescope console glazing wall'.split(' ')){
 const a=scene.getObjectsByProperty('name',n)
 groups[n]=a.map(g=>g.getWorldPosition(g.position.clone()).toArray())
 }
 const el=scene.getObjectByName('Equinox • optical train')
 const track=[]
 for(let a of [.33,.78,1.36]){
 s.elevation=a;s.azimuth=a*2;draw(.01)
 track.push(el.matrixWorld.elements.slice())
 }
 return {groups,track,mode:s.mode}
})
assert(report.mode==='walk'&&Object.values(report.groups).every(a=>a.length)&&new Set(report.track.map(String)).size===3&&!errors.length)
fs.writeFileSync('evidence/stations.json',JSON.stringify({shots,report,errors},null,2))
}finally{await b.close()}
