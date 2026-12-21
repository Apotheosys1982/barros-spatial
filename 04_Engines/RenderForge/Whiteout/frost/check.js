import {setup} from '../render.js'
import {makeView} from './view.js'
import * as T from 'three'
;(async()=>{
 const {scene,cam,view,gl}=await setup(),gun=await makeView()
 scene.add(gun)
 cam.fov=64;cam.updateProjectionMatrix()
 const stats=[]
 gun.traverse(o=>{
 if(o.isMesh){
 let g=o.geometry
 const pos=g.attributes.position
 let min=Infinity,max=0
 for(let j=0;j<pos.count;j++){const z=-pos.getZ(j);min=Math.min(z,min);max=Math.max(z,max)}
 stats.push({triangles:g.index.count/3,min,max,finite:Object.values(g.attributes).every(a=>a.array.every(Number.isFinite))})
 }
 })
 window.inspect=id=>{
 gun.pose(id==='alternate'?1:id==='oblique'?.31:0,id==='detail'?.89:0,0,73,cam.aspect,0,id==='detail','yard')
 view.render()
 return {stats,error:gl.getContext().getError()}
 }
})()
