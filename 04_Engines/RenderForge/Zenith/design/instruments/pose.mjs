import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const code=await build({stdin:{resolveDir:process.cwd(),contents:`
import {dome} from './dome.js'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const src=new T.Scene(),blocks=[]
const update=dome(src,(...b)=>blocks.push(b))

const test={},meshes={}
for(const name of ['telescope','console']){
 const m=src.getObjectByName(name)
 const g={triangles:0,badNormals:0,zero:0,badUV:0,poses:[]};test[name]=g
 m.traverse(o=>{
 if(!o.isMesh)return
 const {position:p,normal:n,uv:u}=o.geometry.attributes
 if(![p,n,u].every(a=>a.array.every(Number.isFinite)))throw Error('nonfinite')
 const a=new T.Vector3,b=new T.Vector3,c=new T.Vector3
 for(let i=0;i<n.count;i++)if(Math.abs(a.fromBufferAttribute(n,i).length()-1)>.01)g.badNormals++
 for(let i=0;i<p.count;i+=3){
   g.triangles++
   a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
   if(b.sub(a).cross(c.sub(a)).length()<1e-12)g.zero++
   if(Math.abs((u.getX(i+1)-u.getX(i))*(u.getY(i+2)-u.getY(i))-(u.getX(i+2)-u.getX(i))*(u.getY(i+1)-u.getY(i)))<1e-12)g.badUV++
 }
 })
 for(const [a,e] of [[0,.33],[.31,.68],[-2.8,1.36]]){
   update({azimuth:a,elevation:e,lights:true});src.updateMatrixWorld(true)
   const pose={az:a,alt:e,extent:new T.Box3().setFromObject(m,true)}
   if(name==='telescope'){
     const optical=m.getObjectByName('Equinox • optical train')
     const aabb=new T.Box3().setFromObject(optical,true)
     pose.minimumAltitude=aabb.min.y
     pose.clearanceToPierCap=aabb.min.y-1.58
     if(pose.clearanceToPierCap<=0)throw Error('pier cap clearance')
     pose.axis=optical.getWorldPosition(new T.Vector3())
   }
   g.poses.push(pose)
 }
 meshes[name]=m
}
const readings=[]
let screen
meshes.console.traverse(m=>{if(m.material?.map?.image?.width===1024&&m.material.isMeshBasicMaterial)screen=m.material.map})
for(const [azimuth,elevation] of [[0,.33],[.31,.68],[-2.8,1.36],[-2.8,1.36]]){
 update({azimuth,elevation,lights:true})
 const region=screen.image.getContext('2d').getImageData(651,14,373,86).data
 let crc=0
 for(const byte of region)crc=(Math.imul(crc,31)+byte)>>>0
 readings.push({azimuth,elevation,headerHash:crc,version:screen.version})
}
if(new Set(readings.map(r=>r.headerHash)).size!==3||readings[3].version!==readings[2].version)throw Error('encoder test')
test.console.header=readings
window.test=test
update({azimuth:0,elevation:.45,lights:true})
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.toneMapping=T.ACESFilmicToneMapping;r.setSize(790,700)
const studio=new T.Scene(),cam=new T.PerspectiveCamera(45,790/700,.01,60),lamp=new T.DirectionalLight(0xfff2de,2.5)
lamp.position.set(-4,6,2);studio.add(lamp)
studio.background=new T.Color(0xb5a695)
studio.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment()).texture
studio.environmentIntensity=.42
window.shot=([name,eye,at,fov,alt=.45,ortho=0])=>{
 update({azimuth:0,elevation:alt,lights:true})
 const lens=ortho?new T.OrthographicCamera(-ortho*790/700,ortho*790/700,ortho,-ortho,.01,60):cam
 lens.position.set(...eye);lens.lookAt(...at)
 studio.add(meshes[name]);cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(...eye);cam.lookAt(...at)
 r.render(studio,lens);studio.remove(meshes[name])
 return r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
}`},bundle:true,write:false})
const b=await chromium.launch({channel:'chrome'})
try {
const p=await b.newPage({offline:true});p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
await p.addScriptTag({content:code.outputFiles[0].text})
const results=await p.evaluate(()=>window.test);console.log(results)
fs.writeFileSync('design/instruments/measurements.json',JSON.stringify(results,null,2))
const poses=[['telescope',[6.4,4.4,-7.5],[0,2.9,-.1],47],['console',[3.8,1.42,1.6],[6.55,.79,0],46],['telescope',[-5.1,3.4,4.1],[0,3.4,.18],39],['console',[5.31,1.42,-.47],[6.36,1,0],41]]
for(const angle of [.33,.68,1.36]){
  poses.push(['telescope',[7,4.6,-9],[0,3.3,-.1],42,angle],['telescope',[-6.1,2.85,9.25],[0,3.32,0],43,angle])
}
poses.push(['console',[9.6,1.7,-1.4],[6.55,.79,0],38])
for(const eye of [[0,3.22,-21],[21,3.22,0]])poses.push(['telescope',eye,[0,3.22,0],40,.68,3.55])
for(const eye of [[-10,.76,0],[6.55,.76,16]])poses.push(['console',eye,[6.55,.76,0],40,.68,1.02])
for(const [i,pose] of poses.entries()){
 const data=await p.evaluate(pose=>window.shot(pose),pose)
 fs.writeFileSync('design/instruments/'+pose[0]+i+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}
