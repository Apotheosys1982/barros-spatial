import fs from 'node:fs'
import {browser} from './bridge.mjs'
const code=`
import * as T from 'three'
import {silverTabby} from '../../Frontier-Party/src/silver-tabby.js'
import {load} from './recipes/view.js'
window.compare=async url=>{
 const a=await load(url),cat=silverTabby(),ns=[]
 const step=()=>cat.pose({gait:'walk',yaw:0,velocity:[0,0,-((4*Math.PI-8)/2.85)]},1/30)
 for(let i=0;i<30;i++)step()
 cat.root.traverseVisible(n=>ns.push(n))
 let errs={}
 for(let i=0;i<30;i++){
  a.pose(i/30)
  cat.root.updateMatrixWorld(true)
  for(let j=0;j<ns.length;j++){
   const o=ns[j];if(!o.isMesh)continue
   const name='n'+j+'_'+o.name.replace(/[^A-Za-z0-9_]/g,'_'),node=a.root.getObjectByName(name)
   const v=o.geometry.attributes.position,u=node.geometry.attributes.position
   if(v.count!==u.count)throw Error(name)
   let peak=0
   for(let k=0;k<v.array.length;k+=3)peak=Math.max(peak,Math.hypot(...[0,1,2].map(c=>v.array[k+c]-u.array[k+c])))
   errs[name]=Math.max(errs[name]||0,peak)
  }
  step()
 }
 return {sampledMeshes:Object.keys(errs).length,frames:30,peakLocalVertexErrorM:Object.fromEntries(Object.entries(errs).filter(([k,v])=>v>1e-6))}
}`
await browser(code,async(p,inject)=>{
 await inject()
 const result=await p.evaluate(u=>compare(u),'data:model/gltf-binary;base64,'+fs.readFileSync('base/cat.glb').toString('base64'))
 console.log(result)
 fs.writeFileSync('proof/tabby-motion.json',JSON.stringify(result,null,2))
})
