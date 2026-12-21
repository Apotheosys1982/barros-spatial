import fs from 'node:fs'
import {PNG} from 'pngjs'
import {offline,inject} from '../tests/browser.js'
import assert from 'node:assert/strict'
const source=process.argv[2]||'../V2'
const evidence=JSON.parse(fs.readFileSync(source+'/reference/weave-path.json')),shot=evidence.shots[0]
const src={artifact:'reference/weave-path.json',geometry:shot.snapshot,camera:shot.camera,passes:shot.passes,renders:[]}
await offline(async (p,build)=>{
 assert.equal(build.hash,evidence.build)
 await inject(p,"import {Raycaster} from 'three';window.ray=new Raycaster()")
 const grid=await p.evaluate(({camera:c,crop:[x,y,w,h]})=>{
   rf.cam.position.fromArray(c.pos);rf.cam.lookAt(...c.aim);rf.cam.fov=c.fov;rf.cam.updateProjectionMatrix();rf.cam.updateMatrixWorld();rf.draw()
   const faces={}
   for(let i=0;i<9;i++)for(let j=0;j<7;j++){
    ray.setFromCamera({x:2*(x+(w-1)*i/8)/c.width-1,y:1-2*(y+(h-1)*j/6)/c.height},rf.cam)
    const hit=ray.intersectObjects(rf.scene.children,true).find(e=>e.object.isMesh&&e.object.visible&&!e.object.material.transparent)
    const m=hit.object.material, id=hit.object.name+' '+m.color.getHexString()
    faces[id]??={assembly:hit.object.parent.name,object:hit.object.name,tint:m.color.getHexString(),ink:m.userData.ink,space:m.map?.colorSpace,map:m.map?.name,normal:m.normalMap?.name,rough:m.roughnessMap?.name,width:m.map?.image.width,span:m.userData.span,samples:0}
    faces[id].samples++
   }
   return faces
 },shot)
 src.renders.push({build,grid})
},source+'/Solace-V2.html',640)
let previous
src.samples={}
for(const name of ['at-64','at-128','at-256','path','rt-crop']){
 const {width:w,height:h,data}=PNG.sync.read(fs.readFileSync(source+'/reference/weave-'+name+'.png'))
 const y=Array.from({length:w*h},(_,i)=>.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2])
 const hot=new Set()
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const k=j*w+i
   if(y[k]-(y[k-1]+y[k+1]+y[k-w]+y[k+w])*.25>65)hot.add(k)
 }
 const matching=previous?[...hot].filter(i=>previous.has(i)).length:null
 src.samples[name]={w,h,isolatedBright:hot.size,matchingPrevious:matching,mean:y.reduce((a,b)=>a+b)/y.length,max:Math.max(...y)}
 previous=hot
}
fs.writeFileSync('textile/origin.json',JSON.stringify(src,null,2))
console.log(src.renders[0].grid,src.samples)
