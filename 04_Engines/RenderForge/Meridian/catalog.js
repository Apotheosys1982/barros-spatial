// Isolate assembled meshes from the same generators, before the world is batched.
import * as T from 'three'
import {salon} from './salon.js'
import {dome} from './dome.js'
import {retreat} from './retreat.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {prepare,finish} from "./finish.js"
prepare().then(async()=>{ 
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(900,720);r.toneMapping=T.ACESFilmicToneMapping
const studio=new T.Scene(),c=new T.PerspectiveCamera(34,1.25,.02,200)
studio.background=new T.Color(0x24232a)
studio.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture
studio.environmentIntensity=.78
const sun=new T.DirectionalLight(0xffe1b8,2.15);sun.position.set(-4,6,3);studio.add(sun)
const source=new T.Scene()
source.userData.contact=false
await salon(source,()=>{})
retreat(source,()=>{})({time:0,lights:true,door:0})
dome(source,()=>{})({azimuth:.42,elevation:.62,lights:true})
source.updateMatrixWorld(true)
const designs={
 chair:['Saddle chair 1'],sofa:['Meridian 01'],table:['Meridian table'],
 console:[6.65,.91,0,.61,.91,1.8],
 shelves:[-8.62,1.94,8.35,1.02,1.96,.41],
 lamp:[-6,3.18,11.44,.62,.73,.62],
 door:[0,2,14.1,1.61,2.01,.14],
 glazing:[-9.98,2,10.9,.14,2.01,3.11],
 scope:[0,3.5,0,3.9,3.495,3.9],
 dome:[0,9,0,8.45,4.28,8.45]
}
const records={}
window.still=(name,angle)=>{
 const [x,y,z,a,b,d]=designs[name],group=new T.Group()
 source.traverse(o=>{
 if(!o.isMesh||!o.geometry.attributes.position||o.material.isShaderMaterial)return
 if(typeof x==='string'&&o.parent.name!==x)return
 if(typeof x==='number'&&o.parent.name&&!o.parent.name.startsWith('Meridian'))return
 const clone=o.clone(false),g=clone.geometry=o.geometry.clone()
 clone.matrixAutoUpdate=false;clone.matrix.identity()
 g.applyMatrix4(o.matrixWorld)
 if(typeof x==='number'){
 const p=g.attributes.position,ids=[]
 for(let i=0;i<(g.index?g.index.count:p.count);i+=3){
 const f=k=>g.index?g.index.getX(k):k
 const within=j=>Math.abs(p.getX(j)-x)<=a&&Math.abs(p.getY(j)-y)<=b&&Math.abs(p.getZ(j)-z)<=d
 if(within(f(i))&&within(f(i+1))&&within(f(i+2)))ids.push(f(i),f(i+1),f(i+2))
 }
 if(!ids.length){g.dispose();return}
 g.setIndex(ids)
 }
 group.add(clone)
 })
 const box=new T.Box3(),v=new T.Vector3()
 let count=0
 for(const o of group.children){
 const g=o.geometry
 for(const key of ['position','normal','uv'])if(!g.attributes[key]?.array.every(Number.isFinite))throw Error(name+' invalid '+key)
 for(let i=0;i<(g.index?.count??g.attributes.position.count);i++){
 box.expandByPoint(v.fromBufferAttribute(g.attributes.position,g.index?g.index.getX(i):i));count++
 }}
 if(!count)throw Error('empty '+name)
 const center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
 records[name]={dimensions:size.toArray(),triangles:count/3}
 studio.add(group)
 c.position.copy(center).add(new T.Vector3(Math.sin(angle),.39,Math.cos(angle)).normalize().multiplyScalar(Math.max(size.x,size.y,size.z)*2.12))
 c.lookAt(center);r.render(studio,c);studio.remove(group)
 for(const o of group.children)o.geometry.dispose()
 return r.domElement.toDataURL('image/jpeg',.93).split(',')[1]
}
window.catalog={designs,records}
window.swatches=()=>{
 const group=new T.Group();studio.add(group)
 const palette=[['oak',0x966442],['linen',0xffeed7],['leather',0xa7552c],['travertine',0xffdfa9],['stone',0x968375],['brass',0xc39764]]
 palette.forEach(([name,hex],i)=>{
 const o=new T.Mesh(new T.SphereGeometry(.78,96,64),finish(name,hex))
 o.position.set((i%3-1)*1.95,i<3?.96:-.96,0);group.add(o)
 })
 c.position.set(0,0,8.4);c.lookAt(0,0,0);r.render(studio,c)
 return r.domElement.toDataURL('image/jpeg',.96).split(',')[1]
}
})
