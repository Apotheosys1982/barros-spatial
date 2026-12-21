import {browser,write,fixture} from './bridge.mjs'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const code=`
import {load} from './recipes/view.js'
const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve))
window.measure=async (id,url)=>{
 const view=game.view, p=game.state.player,s=view.scene
 const t0=performance.now(),a=url?await load(url):null
 const parseMs=performance.now()-t0
 if(a){
  const k=({cat:1.6,sofa:1,house:.77,quilt:1.4})[id]
  const root=a.root
  root.scale.multiplyScalar(k);root.position.set(p.x+2.3-k*a.mid.x,.02-k*(a.mid.y-a.size.y/2),p.z-.7-k*a.mid.z)
  if(id==='cat')root.rotation.y=2.5
  s.add(root)
 }
 let frames=[],cpu=[],prev
 for(let i=0;i<=110;i++){
   const time=await raf()
   const t=performance.now()
   a?.pose(i/60%1)
   view.draw(1/60,[p],game.state.flags)
   if(i>20){frames.push(time-prev);cpu.push(performance.now()-t)}
   prev=time
 }
 const {calls,triangles}=view.stats
 const urlShot=view.renderer.domElement.toDataURL('image/jpeg',.91)
 const gl=view.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const device=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 if(a){s.remove(a.root);a.root.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const v of Object.values(o.material))if(v?.isTexture)v.dispose();o.material.dispose();o.skeleton?.dispose()}})}
 return {device,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,parseMs,frames,cpu,calls,triangles,urlShot}
}
`
const log=[],errors=[]
const jobs=['empty','base/sofa','packed/sofa','trial/sofa','trial/sculta','base/cat','trial/cat','base/quilt','trial/quilt','base/house','packed/house','trial/house']
const local=await fixture('Lanternwood',code)
await browser('',async(p)=>{
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(local).href)
 await p.locator('nav button:first-child').click()
 await p.waitForFunction(()=>game.stats.frame>8)
 await p.evaluate(()=>{game.Suspend();game.view.opt.pixelRatio=1})

 for(const pass of [0,1])for(const job of pass?[...jobs].reverse():jobs){
 const id=job.split('/')[1],file=job==='empty'?null:'data:model/gltf-binary;base64,'+fs.readFileSync(job+'.glb').toString('base64')
 const {urlShot,...row}=await p.evaluate(([id,file])=>measure(id,file),[id==='sculta'?'sofa':id,file])
 if(!pass)write('proof/live-'+job.replace('/','-')+'.jpg',urlShot)
 console.log(job,pass,row.calls,row.triangles,Math.round(90000/row.frames.reduce((a,b)=>a+b)))
 log.push({job,pass,...row})
 fs.writeFileSync('proof/runtime.json',JSON.stringify({chrome:p.context().browser().version(),log,errors}))
 }
})
