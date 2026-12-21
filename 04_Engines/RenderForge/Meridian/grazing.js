import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1360,height:816},offline:true})
p.on('pageerror',e=>console.error(e.message))
p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,550))})
const before=process.argv[2]==='before'
await p.goto(pathToFileURL(process.cwd()+(before?'/../AtelierStudy':'')+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:30000})
await p.evaluate(()=>{rf.freeze();rf.mode('walk');document.querySelector('nav').hidden=true})
for(const [id,eye,target,fov] of [
 ['opposite',[-5.25,.73,13.28],[-4,.41,12.44],45],
 ['rear-control',[-1.62,1.03,10.04],[-3.98,.51,11.19],62],
 ['rear-reflection',[-1.62,1.03,10.04],[-3.98,.51,11.19],62],
 ['rear-fill',[-1.62,1.03,10.04],[-3.98,.51,11.19],62]]){
 const data=await p.evaluate(({eye,target,fov,id})=>{
 const {cam,draw,gl,view,s}=rf
 draw(.016);cam.position.set(...eye);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix()
 rf.scene.traverse(o=>{if(o.material?.name==='Oiled walnut')o.material.envMapIntensity=id==='rear-reflection'?2.2:.64})
 if(id==='rear-fill'){
 let lamp
 rf.scene.traverse(o=>{if(o.isPointLight)lamp=o})
 const fill=lamp.clone();fill.position.set(-1,2.6,11);fill.intensity=3;fill.distance=6;fill.castShadow=false
 rf.scene.add(fill)
 }
 view.render(s);return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 },{eye,target,fov,id})
 fs.writeFileSync('evidence/'+(before?'old-':'')+id+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}
