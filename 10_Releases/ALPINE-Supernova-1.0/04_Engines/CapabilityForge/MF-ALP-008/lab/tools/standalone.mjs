import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
const {outputFiles:[js]}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {models} from './src/poses.js'
import {athlete} from './src/athlete.js'
import D from './control/D.glb'
import {replay} from './src/ghost.js'
import data from './src/showcase.json'
const main=replay(data.lap)
const scene=new T.Scene(),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(900,720);r.toneMapping=T.ACESFilmicToneMapping
r.setClearColor(0xd5e1ea)
scene.add(new T.HemisphereLight(0xe8f0ff,0xbbc3ca,1.55))
const key=new T.DirectionalLight(0xfff5ee,3.5);key.position.set(8,10,-1.6);scene.add(key)
const c=new T.PerspectiveCamera(31,1.25,.01,20)
async function run(){
 const show=await models(scene)
 const rider=await athlete(D.slice().buffer)
 scene.add(rider.scene)
 window.renderPose=(method,a)=>{
  const q={...main.at(2944),yaw:0,height:0,corrected:method!=='base'}
  rider.update(q);const shown=show(q,method);rider.scene.visible=!shown
  c.position.set(Math.sin(a)*3.66,1.04,Math.cos(a)*3.66);c.lookAt(0,.62,0)
  r.render(scene,c)
  return {jpg:r.domElement.toDataURL('image/jpeg',.95).split(',')[1],shown,calls:r.info.render.calls,triangles:r.info.render.triangles}
 }
}
run()`},bundle:true,write:false,loader:{'.bin':'binary','.glb':'binary'}})
write('../local/standalone.html','<script>'+js.text.replaceAll('</script','<\\/script')+'</script>')
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({offline:true}),errors=[],report=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,240))}})
 await p.goto(pathToFileURL(process.cwd()+'/../local/standalone.html').href)
 await p.waitForFunction(()=>window.renderPose,null,{timeout:10000})
 for(const method of ['base','volume','hold','triple','pair']){
  for(const [angle,a] of Object.entries({hero:.97,rear:-1.04,toe:1.57,tail:.17})){
   const {jpg,...m}=await p.evaluate(([i,a])=>renderPose(i,a),[method,a])
   write('../proof/'+method+'-'+angle+'.jpg',Buffer.from(jpg,'base64'))
   report.push({method,angle,...m})
  }
 }
 write('../proof/isolated.json',JSON.stringify({report,errors},null,2))
 console.log(report.filter(m=>m.angle==='hero'))
}finally{await b.close()}
