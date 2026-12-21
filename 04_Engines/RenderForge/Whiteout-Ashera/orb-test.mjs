import {nova} from './nova.js'
import * as T from 'three'
import assert from 'node:assert/strict'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(68,2,.01,60)
cam.position.set(0,1.7,0);cam.updateMatrixWorld()
const skin=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial())
const bots=[0,2,7,3,1,4].map((x,i)=>{
 const model=new T.Group()
 model.position.set(x,1.7,-10)
 model.visible=i!==5
 return {i,model,active:i!==4}
})
const events=[]
const field=nova(scene,{blue:new T.MeshBasicMaterial()},{obstruct:(_,end)=>end[0]===3?.4:1},k=>events.push(k),b=>b.active=false,skin)
const start=()=>field.launch(cam,null,{px:0,py:.42,r:0,h:.6},0)
start();start()
for(let i=0;i<65;i++)field.step(1/60,bots)
const result=field.stats()
assert.deepEqual(result.affected,[0,1])
assert.deepEqual(events,['throw','nova'])
assert(!result.grenadeReady&&!result.burst&&!result.bridge)
field.reset()
assert(field.stats().grenadeReady && !field.stats().affected.length)
console.log(JSON.stringify({result,events,excluded:['far','occluded','inactive','hidden'],reset:true}))
