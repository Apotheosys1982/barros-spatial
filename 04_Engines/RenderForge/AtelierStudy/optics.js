import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf)
await p.evaluate(()=>{rf.freeze();rf.mode('walk');rf.draw(0)})
for(const [name,eye,aim] of [
 ['west',[-8,1.48,13.15],[-9.99,1.62,9.4]],
 ['south',[-8.8,1.27,12],[-4.9,1.57,14]],
 ['stone',[-5.2,1.06,12.36],[-6,.44,11.15]]]){
 const pair=await p.evaluate(({eye,aim,glass})=>{
 const {cam,scene,view,gl}=rf;cam.position.set(...eye);cam.lookAt(...aim)
 const local=new Map()
 scene.traverse(({material:m})=>{if(m?.envMap && m.transparent===glass && !local.has(m))local.set(m,m.envMapIntensity)})
 const frame=()=>{view.render();return gl.domElement.toDataURL('image/jpeg',.98).split(',')[1]}
 const on=frame()
 for(const [m] of local)m.envMapIntensity=0
 const off=frame()
 for(const [m,v] of local)m.envMapIntensity=v
 return {on,off}
 },{eye,aim,glass:name!=='stone'})
 if(pair.on===pair.off)throw Error(name)
 for(const [state,pixels] of Object.entries(pair))fs.writeFileSync('evidence/'+name+'-'+state+'.jpg',Buffer.from(pixels,'base64'))
}
fs.mkdirSync('evidence/tracking',{recursive:true})
for(let i=0;i<96;i++){
 const pixels=await p.evaluate(i=>{
 const {cam,view,gl}=rf
 cam.position.set(-8.7+i*.036,1.48,12.25)
 cam.lookAt(cam.position.x+2.55,1.65,14)
 view.render()
 return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 },i)
 fs.writeFileSync('evidence/tracking/'+String(i).padStart(3,'0')+'.jpg',Buffer.from(pixels,'base64'))
}
}finally{await browser.close()}
