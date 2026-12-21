import {browser,write,fixture} from './bridge.mjs'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const code=`
import {load} from './recipes/view.js'
window.compare=async url=>{
 const {scene,view,s,gl,cam}=rf
 s.bloom=false;gl.autoClear=true;gl.clear(true,true,true)
 const asset=url?await load(url):null
 if(asset){asset.root.position.set(0,0,11);scene.add(asset.root)}
 cam.position.set(1.14,1.45,14.4);cam.lookAt(0,.54,11)
 let prev,frames=[]
 for(let i=0;i<=80;i++){
   const t=await new Promise(requestAnimationFrame)
   view.render(s)
   if(i>20)frames.push(t-prev)
   prev=t
 }
 const {calls,triangles}=gl.info.render,shot=gl.domElement.toDataURL('image/jpeg',.93)
 if(asset)scene.remove(asset.root)
 return {calls,triangles,shot,frames,w:gl.domElement.width,h:gl.domElement.height}
}`
const results=[],errors=[]
const local=await fixture('Aether',code)
await browser('',async(p)=>{
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(local).href)
 await p.waitForFunction(()=>window.rf)
 await p.click('#enter')
 await p.evaluate(()=>{rf.freeze();rf.draw(.016,6)})

 for(const id of ['empty','packed/sofa','trial/sofa','trial/sculta']){
   const {shot,...row}=await p.evaluate(u=>compare(u),id==='empty'?null:'data:model/gltf-binary;base64,'+fs.readFileSync(id+'.glb').toString('base64'))
   write('proof/aether-'+id.replace('/','-')+'.jpg',shot)
   results.push({id,...row});console.log(id,row.calls,row.triangles,row.w,row.h,60000/row.frames.reduce((a,b)=>a+b))
 }
 fs.writeFileSync('proof/aether.json',JSON.stringify({results,errors}))
 assert(!errors.length&&results[2].triangles>results[0].triangles)
})
