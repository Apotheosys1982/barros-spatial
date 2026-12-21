import {setup} from '../render.js'
import {rifle} from './model.js'
import * as T from 'three'
;(async()=>{
const {scene,cam,view,m,gl}=await setup()
const gun=rifle(m);scene.add(gun)
cam.fov=64;cam.updateProjectionMatrix()
scene.background=new T.Color(0x577aa0)
const anomalies=[]
let triangles=0
gun.traverse(o=>{if(o.isMesh){const g=o.geometry
 for(const k of ['position','normal','uv'])if(!g.attributes[k]||!g.attributes[k].array.every(Number.isFinite))anomalies.push(o.id)
 triangles+=(g.index?.count||g.attributes.position.count)/3
}})
window.inspect=id=>{
 gun.pose(id==='alternate'?1:0,id==='detail'?.6:0,0,73,cam.aspect,0)
 view.render()
 return {triangles,anomalies,gl:gl.getContext().getError()}
}
})()
