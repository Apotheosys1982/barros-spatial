import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const root='./surface/exterior/'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {prepareInk,finishInk} from './surface.js'
import {summit} from './summit.js'
import {crown} from './crown.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
async function boot(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=.91
 r.setSize(1500,930)
 r.shadowMap.enabled=true
 r.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene()
 scene.background=new T.Color(0xd5c5b8)
 scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.03).texture
 scene.environmentIntensity=.39
 const lamp=new T.DirectionalLight(0xffe4cd,2.09)
 lamp.position.set(-14,19,23)
 lamp.target.position.set(0,3,4)
 lamp.castShadow=true
 lamp.shadow.mapSize.set(2048,2048)
 lamp.shadow.normalBias=.002
 lamp.shadow.bias=-.000003
 Object.assign(lamp.shadow.camera,{near:.1,far:80,top:19,bottom:-19,left:-19,right:19})
 scene.add(lamp,lamp.target)
 await prepareInk()
 const yaw=new T.Group();scene.add(yaw);yaw.rotation.y=2.48;crown(scene,yaw);summit(scene,()=>{})({lights:true})
 window.report={errors:0,triangles:0,degenerate:0,meshes:0}
 scene.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=g.attributes,rep=window.report
 rep.meshes++;rep.triangles+=a.position.count/3
 for(const k of ['position','normal','uv'])if(!a[k]?.array.every(Number.isFinite))rep.errors++
 const u=new T.Vector3(),v=u.clone(),w=u.clone()
 for(let i=0;i<a.position.count;i+=3){
 u.fromBufferAttribute(a.position,i);v.fromBufferAttribute(a.position,i+1);w.fromBufferAttribute(a.position,i+2)
 if(v.sub(u).cross(w.sub(u)).lengthSq()<1e-19)rep.degenerate++
 }
 })
 const camera=new T.PerspectiveCamera(38,1500/930,.04,90)
 window.draw=(p,t,f)=>{ if(p[0]===8)yaw.rotation.y=.32;
    camera.position.fromArray(p); camera.lookAt(...t)
    camera.fov=f;camera.updateProjectionMatrix()
    r.render(scene,camera)
    return r.domElement.toDataURL('image/jpeg',.97).split(',')[1]
 }
}
boot()
`},bundle:true,write:false,loader:{'.png':'dataurl'}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 page.on('pageerror',error=>console.error(error.message))
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
 await page.addScriptTag({content:outputFiles[0].text})
 await page.waitForFunction(()=>!!window.draw)
 writeFileSync(root+'mesh.json',JSON.stringify(await page.evaluate(()=>window.report)))
 for(const [name,...args] of [['hero',[-24,6,37],[0,3,5],40],['alternate',[-8,5,-29],[0,5,0],44],['detail',[8,12,-9],[2,8,-4],53],['rib',[-12,-5,23],[-5,-2,14],60]]){
 const data=await page.evaluate(args=>window.draw(...args),args)
 writeFileSync(root+name+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
