import {levels} from '../core/levels.js'
import {inject} from './browser.js'
import {encode} from '../core/encode.js'
import {decode} from '../core/decode.js'
import {native} from '../core/native.js'
import {json,compile} from '../core/ir.js'
import {probes} from '../core/probes.js'
import {chromium} from 'playwright-core'
import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {resolve} from 'node:path'
const profile=levels(),alt=levels({count:17,rise:3.08,going:.26,finish:'iron'})
const tones={oak:0xc39b64,stone:0x9c9587,plaster:0xe7e0d8,glass:0xabcacc,bronze:0x9a6b40,iron:0x293738,veneer:0x896840,travertine:0xac9480,gasket:0x15181c}
function build(profile){
 return ({scene})=>{
 const g=new T.Group();g.name='Section';scene.add(g)
 for(let {id,mat,box:[x,y,z,w,h,d]} of profile.parts){
 const m=new T.MeshStandardMaterial({color:tones[mat]});m.name=mat
 if(mat==='glass')m.userData.key='glass'
 let o=new T.Mesh(new T.BoxGeometry(w,h,d),m)
 o.name=id;o.position.set(x,y,z);g.add(o)
 }
 }}
const plan=compile(json('scenes/solace.json'))
plan.interaction.hinge='Section';plan.practicals=[[-2,2.1,0,6,4],[-2,profile.rise+1.8,-1,1,4]]
const results=[]
for(let subject of [profile,alt]){
 const scene=new T.Scene()
 build(subject)({scene});scene.updateMatrixWorld(true)
 let previous=0
 for(let [x,y,z] of subject.route){
 const ray=new T.Raycaster(new T.Vector3(x,y+.25,z),new T.Vector3(0,-1,0))
 const hits=ray.intersectObject(scene,true)
 assert(hits.length&&Math.abs(y-hits[0].point.y)<.001)
 assert(y>=previous&&y-previous<=.2)
 ray.ray.direction.y=1
 assert(ray.intersectObject(scene,true).every(hit=>hit.distance>1.78))
 previous=y
 }
 results.push({parts:subject.parts.length,heights:subject.route.map(p=>p[1]),accepted:previous})
}
const bytes=await encode('test',build(profile),plan)
const stage=new T.Scene()
await decode(bytes,stage,()=>new T.MeshStandardMaterial({color:tones.glass,opacity:.4,transparent:true}),[])
const data=await native(plan,[bytes],{},false),dir=fs.mkdtempSync(tmpdir()+'/rf-stair')
const grid={counts:[36,10,22],lo:[-3.2,.25,-2.72],hi:[3.2,5.42,2.72],walls:[9,9]}
let raw
try{
 fs.writeFileSync(dir+'/geometry.bin',data)
 execFileSync(resolve('.cache/tracer'),['3','4','2','2','test.raw',...grid.lo,...grid.hi,...plan.lighting.sky,...plan.lighting.horizon].map(String),{cwd:dir})
 raw=fs.readFileSync(dir+'/test.raw')
}finally{fs.rmSync(dir,{recursive:true})}
const field=probes(raw,grid)
const a=field.bounce.value.image.data,means=[0,0]
for(let i=0;i<a.length;i+=4)means[+(Math.floor(i/144)%10>=5)]+=T.DataUtils.fromHalfFloat(a[i+1])/(36*5*22*6)
assert(means.every(n=>Number.isFinite(n)&&n>0))
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1100,height:860}})
await inject(p,"import * as T from 'three';window.T=T")
const pic=await p.evaluate(({profile,tones})=>{
 const scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),c=new T.OrthographicCamera(-6.7,6.7,5.24,-5.24,.1,80)
 r.setSize(1100,860);r.setClearColor(0xf2eee8);r.shadowMap.enabled=true
 for(let {mat,box:[x,y,z,w,h,d]} of profile.parts){
 const glass=mat==='glass',o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:tones[mat],transparent:glass,opacity:glass?.42:1}))
 o.position.set(x,y,z);o.receiveShadow=o.castShadow=!glass;scene.add(o)
 }
 const sun=new T.DirectionalLight(0xfff5eb,2.45)
 sun.position.set(6,11,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012
 scene.add(sun,new T.HemisphereLight(0xfff8ef,0xb3b3c6,1.55))
 c.position.set(10,11,13);c.lookAt(0,2.4,0)
 r.render(scene,c)
 return r.domElement.toDataURL('image/jpeg',.94).split(',')[1]
},{profile,tones})
fs.writeFileSync('proof/section.jpg',Buffer.from(pic,'base64'))
}finally{await b.close()}
fs.writeFileSync('proof/levels.json',JSON.stringify({results,stats:field.stats,meanBounceGreen:means,bytes:data.length,display:'separate diagram, two bounces measured from full stack only, no baked overlay'},null,2))
