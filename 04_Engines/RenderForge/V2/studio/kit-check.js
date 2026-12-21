import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import * as T from 'three'
import {house} from '../src/house.js'
import {rooms} from '../src/rooms.js'
import {garden} from '../src/garden.js'
import {bedroomBay,livingSeat,opening,cabinetProfile} from '../core/kit.js'
function test(params){
 const scene=new T.Scene(),blocks=[],materials=new Map(),hash=createHash('sha256')
 const mat=(name,color=0xffffff)=>{
   const key=name+'/'+color
   if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({name,color,transparent:name==='glass'}))
   materials.get(key).userData.span=1
   return materials.get(key)
 }
 const tag=id=>{const g=new T.Group();g.name=id;scene.add(g);return g}
 const env={scene,tag,mat,params,block:(...a)=>blocks.push(a)}
 house(env)({door:0});rooms(env);garden(env);scene.updateMatrixWorld()
 const {lite,wall}=bedroomBay(params),seat=livingSeat(params)
 const windows=scene.getObjectByName('windows')
 assert.deepEqual(windows.userData.openings[1],lite)
 for(const contract of [seat.collision,wall.barrier])assert(blocks.some(row=>JSON.stringify(row)===JSON.stringify(contract)))
 const hit=(x,id,y=1.5)=>new T.Raycaster(new T.Vector3(x,y,5),new T.Vector3(0,0,-1),0,2.5).intersectObject(scene.getObjectByName(id),true)[0]?.object.material.name
 assert.equal(hit(lite.x,'windows'),'glass')
 assert.equal(hit(wall.lo,'windows'),lite.frame)
 assert.equal(hit(wall.lo+.03,'windows'),'EPDM')
 assert.equal(hit(lite.x,'shell'),undefined)
 assert.equal(hit(1.7,'shell'),lite.width<2?'plaster':undefined)
 assert.equal(hit(lite.x,'shell',.4),'plaster')
 assert.equal(hit(lite.x,'shell',2.6),'plaster')
 assert.equal(hit(lite.x,'fins'),undefined)
 const sofa=scene.getObjectByName('living').children.find(o=>o.material.name==='boucle')
 const box=new T.Box3().setFromObject(sofa)
 assert(Math.abs(box.getCenter(new T.Vector3()).z-seat.pose[2])<.001)
 const hem=scene.getObjectByName('bedroom').children.filter(o=>o.material.name==='linen'&&o.material.side===T.DoubleSide)
 assert.equal(hem.length,2)
 const hemFloor=Math.min(...hem.map(o=>new T.Box3().setFromObject(o).min.y))
 assert(hemFloor>0)
 scene.traverse(o=>{
  if(!o.isMesh)return
  hash.update(o.name+o.material.name+o.material.color.getHex())
  for(const a of [...Object.values(o.geometry.attributes),o.geometry.index,o.instanceMatrix,o.instanceColor])if(a){
   assert(a.array.every(Number.isFinite),o.name);hash.update(a.array)
  }
  o.geometry.dispose()
 })
 return {params,hemFloor,blocks:blocks.length,digest:hash.update(JSON.stringify(blocks)).digest('hex')}
}
assert.throws(()=>bedroomBay({windowWidth:0}),RangeError)
assert.throws(()=>bedroomBay({frame:'wood'}),RangeError)
assert.throws(()=>livingSeat({sofaOffset:.2}),RangeError)
assert.throws(()=>opening({width:-1}),RangeError)
assert.throws(()=>cabinetProfile({width:1,height:2,depth:.3,count:0}),RangeError)
const a=test(),b=test({windowWidth:2.2,frame:'iron',sofaOffset:0}),c=test({windowWidth:1.6,sofaOffset:-.2}),d=test({windowWidth:2.55,frame:'bronze',sofaOffset:.15})
assert.equal(a.digest,b.digest);assert.notEqual(a.digest,c.digest);assert.notEqual(a.digest,d.digest)
console.log(JSON.stringify([a,b,c,d],null,2))
