import {offline} from './browser.js'
import {atomic} from '../core/cache.js'
const sessions=[]
for(const [w,seconds] of [[1280,60],[1920,60],[2560,15]])for(const f of (w===1920?['Solstice.html','../V2/Continuity.html']:['../V2/Continuity.html','Solstice.html'])){
 await offline(async(p,run)=>{
 const result=await p.evaluate(async seconds=>{
  const r=rf,g=r.gl.getContext(),timer=g.getExtension('EXT_disjoint_timer_query_webgl2')
  const tick=()=>new Promise(k=>requestAnimationFrame(()=>k(performance.now())))
  const sample=[],submit=[],gpu=[],wait=[]
  const read=()=>{
   if(timer&&g.getParameter(timer.GPU_DISJOINT_EXT)){gpu.length=0;for(const q of wait)g.deleteQuery(q);wait.length=0}
   while(wait.length&&g.getQueryParameter(wait[0],g.QUERY_RESULT_AVAILABLE)){
    let q=wait.shift();gpu.push(g.getQueryParameter(q,g.QUERY_RESULT)/1e6);g.deleteQuery(q)
   }
  }
  for(const t of [0,8,13,22,27,34,38,0]){r.tour(t);r.draw();await tick()}
  let start=await tick(),prev=start
  while(prev-start<seconds*1000){
   let q=timer&&sample.length%8===0?g.createQuery():null
   if(q)g.beginQuery(timer.TIME_ELAPSED_EXT,q)
   let before=performance.now()
   r.tour(((prev-start)/1000)%39);r.draw()
   submit.push(performance.now()-before)
   if(q){g.endQuery(timer.TIME_ELAPSED_EXT);wait.push(q)}
   read()
   const current=await tick()
   sample.push(current-prev);prev=current
  }
  read();for(const q of wait)g.deleteQuery(q)
  const stats=a=>{if(!a.length)return null
   a.sort((a,b)=>a-b);let q=u=>a[Math.floor(a.length*u)]
   return {n:a.length,mean:a.reduce((a,v)=>a+v,0)/a.length,median:q(.5),p95:q(.95),p99:q(.99),max:a.at(-1),over33:a.filter(x=>x>1000/30).length}}
  return {width:g.drawingBufferWidth,height:g.drawingBufferHeight,elapsed:prev-start,fps:sample.length*1000/(prev-start),times:stats(sample),submit:stats(submit),gpu:stats(gpu),gl:g.getError()}
 },seconds)
 if(result.gl||w!==result.width)throw Error('Framebuffer or WebGL failure')
 sessions.push({run,...result})
 console.log(f,w,result.fps,result.times.p95)
 atomic('proof/routes.json',JSON.stringify(sessions,null,2))
 },f,w)
}
