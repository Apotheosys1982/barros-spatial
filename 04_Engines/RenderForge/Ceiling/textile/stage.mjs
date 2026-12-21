import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
const name=process.argv[2]
if(!['house','garden','rooms'].includes(name))throw Error('zone')
execFileSync('python3',['art_gate.py',name+'.json','--through','2'])
const source=name==='house'?'art/':'art/'+name+'/'
const mode=process.argv[3]||'standard'
const params=mode==='variant'?{windowWidth:2.55,frame:'bronze',sofaOffset:.145}:{}
const dir='textile/kit-'+name+'-'+mode+'/'
fs.mkdirSync(dir,{recursive:true})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {prepareInk,mat} from './src/materials.js'
import {${name} as make} from './src/${name}.js'
async function render(){
 await prepareInk()
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.81;gl.setSize(1600,900);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,16/9,.034,130)
 scene.background=new T.Color(0xe8e3d9)
 scene.environment=new T.PMREMGenerator(gl).fromScene(new RoomEnvironment(),.06).texture;scene.environmentIntensity=.53
 let report={errors:[],tags:{},blocks:[]}
 const tag=id=>{const g=new T.Group();g.name=id;scene.add(g);return g}
 const fn=await make({scene,mat,tag,params:${JSON.stringify(params)},block:(...a)=>report.blocks.push(a)})
 if(typeof fn==='function')fn({door:0})
 scene.updateMatrixWorld()
 for(let o of scene.children){
 let a={meshes:0,triangles:0,finishes:new Set(),box:new T.Box3().setFromObject(o)}
 o.traverse(m=>{if(!m.isMesh)return
 const g=m.geometry
 if(!m.matrixWorld.elements.every(Number.isFinite)||!g.attributes.position.array.every(Number.isFinite)||!g.attributes.normal?.array.every(Number.isFinite)||m.material.map&&!g.attributes.uv?.array.every(Number.isFinite))report.errors.push([o.name,m.name])
 a.meshes++;a.triangles+=(g.index?.count||g.attributes.position.count)/3*(m.count||1);a.finishes.add(m.material.name)
 })
 a.finishes=[...a.finishes];report.tags[o.name]=a
 }
 window.report=report
 if('${name}'!=='garden'){
 const p=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0xd8cbb7}))
 p.position.y='${name}'==='rooms'?-.004:-.301;p.receiveShadow=true;scene.add(p)}
 const sun=new T.DirectionalLight(0xffe3bc,3.2)
 sun.position.set(-9,10,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.0001
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.3,far:40})
 scene.add(sun,new T.HemisphereLight(0xeaf7ff,0xffdfbe,.55))
 window.capture=([id,eye,target,fov])=>{
 cam.position.set(...eye);cam.lookAt(...target);cam.fov=fov;cam.updateProjectionMatrix();gl.render(scene,cam)
 return gl.domElement.toDataURL('image/jpeg',.96).split(',')[1]
 }
}
render()`},bundle:true,write:false,loader:{'.png':'dataurl'}})
const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage({offline:true})
p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,500))})
await p.addScriptTag({content:outputFiles[0].text})
await p.waitForFunction(()=>window.capture)
const report=await p.evaluate(()=>window.report)
fs.writeFileSync(dir+'mesh.json',JSON.stringify(report,null,2));console.log(report.errors.length,'mesh errors')
if(report.errors.length)throw Error('Invalid geometry')
const shots=JSON.parse(fs.readFileSync(source+'views.json'))
if(name==='house')shots.push(['sash',[1.17,1.43,5.92],[2.58,1.34,2.8],43])
if(name==='rooms')shots.push(['hem',[1.46,.42,1.25],[2.52,.54,1.02],47])
if(name==='garden')shots.push(['leaf',[-3.3,2.6,8.58],[-3.96,2.53,6.13],48])
for(const v of shots){
const data=await p.evaluate(v=>window.capture(v),v);fs.writeFileSync(dir+v[0]+'.jpg',Buffer.from(data,'base64'))
}
}finally{await b.close()}
