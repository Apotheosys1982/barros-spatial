import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2,offline:true})
let errors=[]
try{
p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,800))})
await p.goto(pathToFileURL(process.cwd()+'/Solace-V2.html').href);await p.waitForFunction(()=>window.rf)
const sizes=[await p.evaluate(()=>rf.gl.domElement.width)]
await p.click('#plan');await p.selectOption('#quality','balanced')
sizes.push(await p.evaluate(()=>rf.gl.domElement.width))
assert.deepEqual(sizes,[2880,1280])
const visits=[]
for(let r of ['Living','Kitchen','Bedroom','Bath','Porch']){
 if(r!=='Living')await p.click('#plan')
 await p.locator('#layout button',{hasText:r}).click()
 await p.waitForTimeout(200)
 visits.push(await p.evaluate(()=>[document.getElementById('location').textContent,rf.clear(rf.cam.position.x,rf.cam.position.z)]))
}
await p.evaluate(()=>rf.freeze())
console.log(sizes,visits)
const result=await p.evaluate(()=>{
 const {cam,gl,scene}=rf,shots={}
 function shoot(name){rf.draw();shots[name]=gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]}
 rf.pose('living');shoot('integrated')
 const sun=scene.children.find(o=>o.isDirectionalLight)
 const materials=new Map()
 scene.traverse(o=>{if(o.material?.userData.ink){
 const m=o.material
 if(!materials.has(m)){materials.set(m,[m.normalScale.clone(),m.roughnessMap,m.roughness,m.map]);m.normalScale.set(0,0);m.roughnessMap=null;m.roughness=.67;m.needsUpdate=true}
 }})
 shoot('uniform-response')
 for(let [m,[n,r,v,map]] of materials){m.normalScale.copy(n);m.roughnessMap=r;m.roughness=v;m.needsUpdate=true}
 sun.intensity=0;shoot('without-sun');sun.intensity=rf.spec.sun[4]
 for(const id of ['planting','path','terrain','Sky'])scene.getObjectByName(id).visible=false
 scene.background=scene.children.find(o=>o.isDirectionalLight).color.clone().setHex(0xe4dfd1)
 cam.position.set(0,1.32,17);cam.lookAt(0,1.32,0);cam.projectionMatrix.makeOrthographic(-5.6,5.6,3.5,-3.5,.01,40);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 shoot('south');cam.position.set(16,1.32,.8);cam.lookAt(0,1.32,.8);shoot('east-elevation')
 cam.position.set(0,17,.8);cam.up.set(0,0,-1);cam.lookAt(0,0,.8);scene.getObjectByName('roof').visible=false
 cam.projectionMatrix.makeOrthographic(-6.8,6.8,4.25,-4.25,.01,40);cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
 shoot('plan-section')
 return shots
})
for(let [k,v] of Object.entries(result))fs.writeFileSync('proof/'+k+'.jpg',Buffer.from(v,'base64'))
fs.writeFileSync('proof/visit.json',JSON.stringify({sizes,visits,errors}));assert.deepEqual(visits.map(v=>v[0]),["Living room","Kitchen","Bedroom","Bathroom","Front porch"]);assert(visits.every(r=>r[1])&&!errors.length)
}finally{await b.close()}
