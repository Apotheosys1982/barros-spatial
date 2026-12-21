// Isolate the rounded bronze edge failure. Do not modify the production source.
import './testbed.mjs'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:960,height:540},offline:true})
 await p.goto(pathToFileURL((process.env.LOOK_HOME||'/tmp/lookforge10')+'/calibration.html').href)
 await p.waitForFunction(()=>window.rf)
 for(const key of ['projected','flat','iso','iso-flat','rounded','tangent','noaniso']){
  const frame=await p.evaluate(k=>{
   const o=rf.scene.getObjectByName('fixture/bronze'),m=o.material,s=m.userData.span
   if(['rounded','tangent','noaniso'].includes(k)){
    // Retain the same silhouette but preserve the constructor's UV charts.
    const G=o.geometry.constructor
    o.geometry=new G(.222,.43,.22,4,.062)
    o.geometry.attributes.uv.array.forEach((u,i,a)=>a[i]*=(i%2?.43:.222)/s)
    if(k==='tangent'){
     o.geometry.setIndex(Array.from({length:o.geometry.attributes.position.count},(_,i)=>i))
     o.geometry.computeTangents()
    }
   }
   m.normalScale.setScalar(k.includes('flat')?0:1)
   m.anisotropy=k.startsWith('iso')||k==='noaniso'?0:.41
   m.needsUpdate=true
   rf.draw()
   return rf.gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]
  },key)
  writeFileSync('materials/bronze-'+key+'.jpg',Buffer.from(frame,'base64'))
 }
}finally{await b.close()}
