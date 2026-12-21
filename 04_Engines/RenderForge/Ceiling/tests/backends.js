import {chromium} from 'playwright-core'
import {inject} from './browser.js'
import {pathToFileURL} from 'node:url'
import {PNG} from 'pngjs'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'}),path='proof/interop/',report={}
try{
 for(let api of ['webgl','webgpu']){
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 let warnings=[]
 p.on('console',m=>{if(m.type()==='error')warnings.push(m.text().slice(0,300))})
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await inject(p,`
 import * as T from '${api==='webgl'?'three':'three/webgpu'}'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 ${api==='webgpu'?"import {uniform} from 'three/tsl';window.rough=uniform(.42)":""}
 window.K={T,GLTFLoader}`)
 report[api]=await p.evaluate(async({api,glb})=>{
 const {T,GLTFLoader}=K,gpu=api==='webgpu'
 if(gpu&&!(await navigator.gpu?.requestAdapter()))return {unavailable:true}
 let data=Uint8Array.from(atob(glb),c=>c.charCodeAt(0))
 let root=(await new GLTFLoader().parseAsync(data.buffer,'')).scene
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(37,16/9,.05,70),light=new T.DirectionalLight(0xffefd5,3)
 stage.add(new T.HemisphereLight(0xf3f8ff,0xc5b4a3,1.5),light,root)
 light.position.set(-5,6,3);stage.background=new T.Color(0xb5c9d1)
 root.traverse(m=>{
 if(!m.isMesh)return
 const a=m.material,n=gpu?new T.MeshStandardNodeMaterial():new T.MeshStandardMaterial()
 n.color.copy(a.color);n.transparent=a.transparent;n.opacity=a.opacity;n.side=a.side;n.metalness=a.metalness;n.roughness=a.roughness
 if(gpu&&a.name==='iron'){window.rough.value=a.roughness;n.roughnessNode=window.rough}
 m.material=n
 })
 const start=performance.now(),r=gpu?new T.WebGPURenderer({antialias:true}):new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(1280,720);r.toneMapping=T.ACESFilmicToneMapping
 if(gpu){await r.init();if(!r.backend.isWebGPUBackend)return {fallback:true}}
 function draw(i){cam.position.set(4*Math.cos(.025*i),2.5,12);cam.lookAt(0,1.4,0);r.render(stage,cam)}
 draw(0)
 const startup=performance.now()-start,frame=()=>new Promise(requestAnimationFrame)
 let t=await frame(),dt=[]
 for(let i=-15;i<90;i++){draw(i);let now=await frame();if(i>=0)dt.push(now-t);t=now}
 draw(25)
 const capture=r.domElement.toDataURL().split(',')[1]
 return {api,startup,fps:90000/dt.reduce((s,a)=>s+a),p95:dt.sort((a,b)=>a-b)[85],resources:r.info.memory,capture}
 },{api,glb:fs.readFileSync(path+'windows.glb').toString('base64')})
 const o=report[api]
 if(o.capture){fs.writeFileSync(path+api+'.png',Buffer.from(o.capture,'base64'));delete o.capture}
 o.warnings=warnings
 await p.close()
 }
 if(report.webgpu.api){
 let [a,b]=['webgl','webgpu'].map(id=>PNG.sync.read(fs.readFileSync(path+id+'.png')).data)
 let err=0,changed=0
 for(let i=0;i<a.length;i++)if(i%4!==3){err+=Math.abs(a[i]-b[i]);changed+=Math.abs(a[i]-b[i])>8}
 report.comparison={rgbMAE:err/(a.length*.75),above8:changed/(a.length*.75)}
 }
}finally{fs.writeFileSync(path+'backends.json',JSON.stringify(report,null,2));await b.close()}
