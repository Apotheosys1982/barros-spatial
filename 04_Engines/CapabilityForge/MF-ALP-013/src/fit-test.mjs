import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const page=await browser.newPage({offline:true})
try{
 const {outputFiles:[source]}=await build({stdin:{contents:`import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import a from './assets/SupernovaFemale001.glb';import b from './assets/Canonical.glb';import {loadFemale} from './lab/src/female.js';import {cycle} from './lab/src/stages.js';window.modules={T,GLTFLoader,a,b,loadFemale,cycle}`,resolveDir:process.cwd()},loader:{'.glb':'binary'},bundle:true,write:false})
 fs.writeFileSync('local/fit.js',source.contents)
 fs.writeFileSync('local/fit.html','<script src="fit.js"></script>')
 await page.goto(pathToFileURL(process.cwd()+'/local/fit.html').href)
 const results=await page.evaluate(async()=>{
  const {T,GLTFLoader,a,b,loadFemale,cycle}=modules
  const rig=await loadFemale(b)
  const gltf=await new GLTFLoader().parseAsync(a.slice().buffer,'')
  const mix=new T.AnimationMixer(gltf.scene)
  mix.clipAction(gltf.animations[0]).play()
  const frames=cycle()
  function measure(root,update){
   const board=root.getObjectByName('Board'),head=root.getObjectByName('Head'),tip=root.getObjectByName('Tail7')
   const parts=[]
   root.traverse(o=>{if(o.isSkinnedMesh&&/Technical|ratchet|laminated/.test(o.material.name)){
    const ids=[]
    for(let j=0;j<o.geometry.attributes.position.count;j++){
     if(!o.material.name.includes('Technical')||o.geometry.attributes.position.getY(j)<.12)ids.push(j)
    }
    parts.push({o,ids,reference:[],max:0})
   }})
   let min=1,max=-1
   const pt=new T.Vector3(),inverse=new T.Matrix4()
   for(let frame=0;frame<300;frame++){
    update(frame);root.updateMatrixWorld(true)
    const h=head.worldToLocal(tip.getWorldPosition(pt))
    min=Math.min(min,h.x);max=Math.max(max,h.x)
    inverse.copy(board.matrixWorld).invert()
    for(const part of parts){
     const {o,ids,reference}=part
     for(const j of ids){
      o.getVertexPosition(j,pt).applyMatrix4(o.matrixWorld).applyMatrix4(inverse)
      if(!frame)reference[j]=pt.clone()
      part.max=Math.max(part.max,pt.distanceTo(reference[j]))
     }
    }
   }
   return {sampleFrames:300,tipLateralRange:max-min,parts:parts.map(p=>({material:p.o.material.name,vertices:p.ids.length,driftMM:p.max*1000}))}
  }
  return {duration:gltf.animations[0].duration,joints:rig.bones.length,triangles:rig.triangles,animated:measure(gltf.scene,i=>mix.setTime(i/30)),runtime:measure(rig.scene,i=>rig.update(frames[4*i]))}
 })
 console.log(JSON.stringify(results))
 fs.writeFileSync('proof/boot-lock.json',JSON.stringify(results,null,2))
 for(const {parts} of [results.runtime,results.animated])assert(parts.length===4&&parts.every(p=>p.vertices&&p.driftMM<.02))
}finally{await browser.close()}
