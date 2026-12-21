// Whole-scene offline comparison. Timed route excludes readback and image analysis.
import {offline} from '../tests/browser.js'
import {PNG} from 'pngjs'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {build} from 'esbuild'
import assert from 'node:assert/strict'
const file=process.argv[2]||'Solstice.html',dir='gaussian/proof/',N=Number(process.env.GROVE_FRAMES||72)
const options=['off','mesh','gaussian','hybrid']
const camera=['orchard',[.3,1.4,4.8],[0,2.2,15],43]
const views=[camera,['reverse',[.13,1.36,11.75],[-2.1,1.67,-7],46],['oblique',[-5.1,1.53,3.82],[-12,2.2,6],46],['overcast',...camera.slice(1)]]
const evidence={frames:N,views,results:{},timing:'Whole-scene rAF intervals and CPU draw submissions. Texture uploads and shader compilation warmed. GPU disjoint time if exposed. No readbacks in timed section.'}
const assets=fs.readFileSync('gaussian/crown.json')
const payload=Buffer.from(JSON.parse(assets).data,'base64')
const bytes=async (contents)=>{const b=await build({stdin:{contents,resolveDir:process.cwd()},bundle:true,external:['three'],minify:true,write:false})
const a=b.outputFiles[0].contents;return {minifiedJSBytes:a.length,gzipJSBytes:gzipSync(a).length}}
evidence.distribution={html:fs.statSync(file).size,packedBytes:payload.length,base64Json:assets.length,
 sharedRuntimeWithoutThree:await bytes("import {gardenLayer} from './gaussian/runtime.js';window.gardenLayer=gardenLayer"),
 meshGeneratorWithoutThree:await bytes("import {crown,orchard} from './gaussian/tree.js';window.tree={crown,orchard}")}
const write=(key,data)=>{
 const bytes=Buffer.from(data,'base64')
 fs.writeFileSync(dir+key+'.png',bytes)
 return PNG.sync.read(bytes)
}
const measurements=(a,b,mask)=>{
 assert(a.width===b.width&&a.height===b.height)
 let pixels=0,changed=0,error=0,high=0
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
  const i=(x+y*a.width)*4
  if(mask&&!mask(i))continue
  const diff=[0,1,2].reduce((sum,j)=>sum+Math.abs(a.data[i+j]-b.data[i+j]),0)/3
  pixels++;changed+=+(diff>2);error+=diff;high=Math.max(high,diff)
 }
 return {pixels,changed,displayMAE:error/(pixels||1),peak:high}
}
const frame=(p,view,mode)=>p.evaluate(({view,mode})=>{
 const {gl,cam,scene,grove}=rf
 const [id,pos,aim,fov]=view,sun=scene.children.find(o=>o.isDirectionalLight),light=sun.intensity
 if(id==='overcast')sun.intensity*=.35
 grove.setMode(mode);cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
 rf.draw()
 const data=gl.domElement.toDataURL('image/png').split(',')[1]
 sun.intensity=light
 return data
},{view,mode})
await offline(async(p,meta)=>{
 evidence.build=meta
 const start=await p.evaluate(()=>{
  const gl=rf.gl.getContext()
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return {initial:rf.grove.stats(),width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
 })
 Object.assign(evidence,start)
 assert(start.width===960&&start.height===540)
 for(const mode of options){
  const perf=await p.evaluate(async({mode,N})=>{
   const {gl,cam,grove,blocks}=rf,ctx=gl.getContext()
   const ext=ctx.getExtension('EXT_disjoint_timer_query_webgl2'),queries=[]
   const proxy=JSON.stringify(blocks)
   const frame=i=>{
    const t=i/(N-1)
    cam.position.set(.3-.61*t,1.4,4.8+3.32*t)
    cam.lookAt(.7*Math.sin(t*Math.PI),2.2,15)
    cam.fov=43;cam.updateProjectionMatrix()
    rf.draw()
   }
   const raf=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
   grove.setMode(mode)
   gl.info.autoReset=false
   for(let i=0;i<9;i++){await raf();frame(0)}
   const ms=[],submitted=[],calls=[],triangles=[],active=[],gpu=[]
   let last=await raf()
   for(let i=0;i<N;i++){
    gl.info.reset()
    if(ext&&i%6===0){
     const q=ctx.createQuery();queries.push(q);ctx.beginQuery(ext.TIME_ELAPSED_EXT,q)
    }
    const t=performance.now();frame(i);submitted.push(performance.now()-t)
    if(ext&&i%6===0)ctx.endQuery(ext.TIME_ELAPSED_EXT)
    calls.push(gl.info.render.calls);triangles.push(gl.info.render.triangles);active.push(grove.stats().active)
    const now=await raf()
    ms.push(now-last);last=now
   }
   gl.info.autoReset=true
   if(ext&&!ctx.getParameter(ext.GPU_DISJOINT_EXT))for(let q of queries){
    if(ctx.getQueryParameter(q,ctx.QUERY_RESULT_AVAILABLE))gpu.push(ctx.getQueryParameter(q,ctx.QUERY_RESULT)/1e6)
   }
   for(let q of queries)ctx.deleteQuery(q)
   const summary=a=>{
    if(!a.length)return null
    a.sort((a,b)=>a-b)
    const pct=f=>a[Math.round(f*(a.length-1))]
    return {count:a.length,min:a[0],median:pct(.50),mean:a.reduce((x,y)=>x+y)/a.length,p95:pct(.95),p99:pct(.99),peak:a.at(-1)}
   }
   const cost={stats:grove.stats(),meanFPS:1000/summary(ms).mean,ms:summary(ms),submitMs:summary(submitted),gpuMs:summary(gpu),calls:summary(calls),triangles:summary(triangles),active:summary(active)}
   const picture=()=>gl.domElement.toDataURL()
   const before=picture()
   grove.evict();const evicted=grove.stats();grove.restore();frame(N-1)
   const restored=grove.stats()
   const trees=rf.scene.getObjectByName('Western windbreak').children
   const outside=trees.every(o=>!rf.clear(o.position.x,o.position.z))
   const startClear=rf.clear(.3,4.8)
   const endClear=rf.clear(-.31,8.12)
   const guarded=[[0,12.8],[-8.8,3.5],[8.8,3.5],[0,-5.9]].every(([x,z])=>!rf.clear(x,z))
   const repeatable=before===picture()
   // Separate readback-based motion probe. Motion is a symmetric 4cm track.
   // Motion residuals include parallax, not a pure measure of flicker.
   const samples=[],rgba=new Uint8Array(720*150*4)
   for(let i=0;i<=20;i++){
    cam.position.set(.3+.004*Math.min(i,20-i),1.4,4.8);cam.lookAt(0,2.2,15);rf.draw()
    ctx.readPixels(120,250,720,150,ctx.RGBA,ctx.UNSIGNED_BYTE,rgba)
    samples.push(rgba.slice())
   }
   function delta(a,b){
    let error=0
    for(let i=0;i<a.length;i+=4)error+=Math.abs(a[i+1]-b[i+1])
    return error/(a.length/4)
   }
   const pathError=summary(samples.slice(0,10).map((a,i)=>delta(a,samples[i+1])))
   const returnError=summary(samples.slice(0,10).map((a,i)=>delta(a,samples[20-i])))
   return {...cost,walk:{outside,startClear,endClear,guarded},proxyUnchanged:proxy===JSON.stringify(blocks),evicted,restored,repeatable,pathError,returnError,error:ctx.getError()}
  },{mode,N})
  assert(perf.proxyUnchanged&&perf.error===0&&Object.values(perf.walk).every(Boolean))
  assert.equal(perf.evicted.geometryBufferBytes,0)
  assert.equal(perf.restored.geometryBufferBytes,perf.stats.geometryBufferBytes)
  console.log(mode,perf.stats.geometryBufferBytes,perf.meanFPS,perf.returnError.mean,perf.repeatable)
  evidence.results[mode]=perf
 }
 evidence.correspondence={}
 for(let view of views){
  const id=view[0],pictures={}
  for(let mode of options)pictures[mode]=write(id+'-'+mode,await frame(p,view,mode))
  const {mesh,gaussian,hybrid,off}=pictures
  const mask=i=>[mesh,gaussian,hybrid].some(pic=>[0,1,2].some(j=>Math.abs(pic.data[i+j]-off.data[i+j])>2))
  const measure=image=>measurements(image,mesh,mask)
  evidence.correspondence[id]={off:measure(off),gaussian:measure(gaussian),hybrid:measure(hybrid)}
  if(id==='orchard'){
   assert(measure(off).changed>1500)
   // At this calibration the fence top meets y=329. The lower strip is the opaque path and adjacent vegetation.
   const y=450
   const lowerHalf=measurements(gaussian,off,i=>i>=y*960*4)
   evidence.correspondence[id].lowerOpaqueBand=lowerHalf
   evidence.correspondence[id].slattedFence=measurements(gaussian,off,i=>i>=330*960*4&&i<450*960*4)
   assert(lowerHalf.changed===0)
  }
 }
 // Camera-identical Mitsuba development preview, rendered natively again at
 // preview dimensions. Do not rescale the 960 px capture to fake correspondence.
 const {tiers,development}=JSON.parse(fs.readFileSync('reference/suite.json'))
 const descriptor=development.find(c=>c.id==='orchard')
 assert.deepEqual(descriptor.camera,camera.slice(1))
 const {w:width,h:height}=tiers[descriptor.tier]
 await p.setViewportSize({width,height})
 await p.waitForFunction(w=>rf.gl.domElement.width===w,width)
 for(const mode of options){
  const preview=write('preview-'+mode,await frame(p,camera,mode))
  assert.equal(preview.width,width)
  const raw=await p.evaluate(()=>{
   const {gl,view}=rf,ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
   const values=new Uint16Array(w*h*4)
   gl.readRenderTargetPixels(view.target,0,0,w,h,values)
   const bytes=new Uint8Array(values.buffer)
   let encoded=''
   for(let i=0;i<bytes.length;i+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
   return encoded
  })
  fs.writeFileSync(dir+'preview-'+mode+'.f16',Buffer.from(raw,'base64'))
 }
},file,960)
fs.writeFileSync(dir+'runtime.json',JSON.stringify(evidence,null,2))
