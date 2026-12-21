import { offline } from '../../04_Engines/RenderForge/Photo/tests/browser.js'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('../../04_Engines/RenderForge/Photo/',import.meta.url)))
const start=Date.now(),sample=()=>({
 elapsed:(Date.now()-start)/1000,
 swap:execFileSync('sysctl',['vm.swapusage'],{encoding:'utf8'}).trim(),
 pressure:execFileSync('memory_pressure',['-Q'],{encoding:'utf8'}).trim().split('\n').at(-1)
})
const system=[sample()],runs=[]
let build
await offline(async(page,info)=>{
 build=info
 for(const pose of ['listing','glass']){
 const run=await page.evaluate(async pose=>{
  const {gl,s,scene,cam,draw}=rf,g=gl.getContext(),ext=g.getExtension('EXT_disjoint_timer_query_webgl2')
  if(!ext)throw Error('missing timer')
  const plants=[]
  scene.traverse(o=>{if(o.isInstancedMesh&&/^(Fescue|Mixed hedges|California oaks|Phoenix|Stipa)/.test(o.name))plants.push([o,o.count])})
  if(!plants.length)throw Error('no matched batches')
  rf.pose(pose)
  const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
  const x=cam.position.x,blocks=[],pending=[]
  let pass=null,invalid=0
  function timed(list,fn){
   const q=g.createQuery()
   g.beginQuery(ext.TIME_ELAPSED_EXT,q)
   try{return fn()}finally{g.endQuery(ext.TIME_ELAPSED_EXT);pending.push([list,q])}
  }
  function poll(){
   if(g.getParameter(ext.GPU_DISJOINT_EXT)){
    invalid++
    for(const [,q] of pending)g.deleteQuery(q)
    pending.length=0
   }
   while(pending.length&&g.getQueryParameter(pending[0][1],g.QUERY_RESULT_AVAILABLE)){
    const [a,q]=pending.shift()
    a.push(g.getQueryParameter(q,g.QUERY_RESULT)/1e6)
    g.deleteQuery(q)
   }
  }
  const orig=gl.render,st=s.facadeStats
  gl.render=function(world,camera){
   const target=gl.getRenderTarget()
   if(pass&&camera.userData.rfMirror&&target?.width===st.width&&target.height===st.height){
    return timed(pass,()=>orig.call(this,world,camera))
   }
   return orig.call(this,world,camera)
  }
  try{
   for(const id of [3,1,0,2,2,0,1,3]){
    const live=s.dynamicFacade=!!(id&2),full=!!(id&1)
    for(const [o,n] of plants)o.count=full?n:Math.ceil(n/2)
    const gpu=[],mirror=[],frameMs=[],submit=[]
    cam.position.x=x-.15
    for(let i=0;i<10;i++){draw();poll();await frame()}
    const initial=st.frames
    let t=await frame()
    for(let i=0;i<64;i++){
     cam.position.x=x-.15*Math.cos(i*Math.PI/63)
     const before=performance.now()
     if(i%2===0)timed(gpu,draw)
     else {pass=mirror;draw();pass=null}
     submit.push(performance.now()-before)
     poll()
     const now=await frame();frameMs.push(now-t);t=now
    }
    blocks.push({id,live,full,updates:st.frames-initial,gpu,mirror,frameMs,submit})
   }
   for(let i=0;i<60&&pending.length;i++){await frame();poll()}
  }finally{
   gl.render=orig;s.dynamicFacade=true;cam.position.x=x
   for(const [o,n] of plants)o.count=n
   for(const [,q] of pending)g.deleteQuery(q)
  }
  return {pose,batches:plants.map(([o,n])=>[o.name,n]),blocks,invalid,pending:pending.length,gl:g.getError(),width:g.drawingBufferWidth,height:g.drawingBufferHeight}
 },pose)
 runs.push(run);system.push(sample())
 console.log(pose,run.blocks.map(b=>[b.id,b.updates,b.gpu.length,b.mirror.length]))
 }
},'Arroyo.html',1920)
system.push(sample())
fs.writeFileSync(new URL('measurements.json',import.meta.url),JSON.stringify({build,system,runs}))
for(const r of runs){
 assert.equal(r.width,1920);assert.equal(r.height,1080)
 assert.equal(r.gl+r.invalid+r.pending,0)
 for(const b of r.blocks){
  assert.equal(b.updates,b.live?64:0);assert.equal(b.mirror.length,b.live?32:0)
  assert.equal(b.gpu.length,32)
 }
}
