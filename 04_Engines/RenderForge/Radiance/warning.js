import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
p.on('console',m=>console.log(m.text().slice(0,170)))
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:45000})
await p.evaluate(()=>{const {draw,freeze,scene,s,mode}=rf;freeze();mode('walk')
for(let t of [1,6,12,17,23]){console.log(t);draw(.02,t)}
console.log('wire');scene.overrideMaterial=new (scene.getObjectByName('Meridian Range').material.constructor)({wireframe:true});draw(.02,13)
console.log('reset');scene.overrideMaterial=null;draw(.02,13)
})
}finally{await b.close()}
