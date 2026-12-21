import {open} from './browser.mjs'
import fs from 'node:fs'
const {p,b}=await open('Laboratory',1280,720)
await p.evaluate(()=>{lab.hide();lab.hold=true})
const results=[]
for(const [w,h,o] of [[1280,720,null],[1280,720,{}],[1280,720,{dof:false,bloom:false}],[1280,720,{dof:true,bloom:false}],[1280,720,{bloom:true,dof:false}],[1280,720,{shadows:false}],[1280,720,{lights:0}],[1280,720,{light:'rain',lights:12,quality:2048}],[1920,1080,{}],[2560,1440,{}]]){
 await p.setViewportSize({width:w,height:h})
 let result=await p.evaluate(async o=>{
  let {a,p,set}=lab
  set({light:'dusk',bloom:true,dof:true,quality:1024,shadows:true,lights:4,...o})
  let gl=a.renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2'),pending=[],rows=[],last
  for(let i=0;i<94;i++){
   let t=await new Promise(requestAnimationFrame)
   while(pending.length&&gl.getQueryParameter(pending[0][0],gl.QUERY_RESULT_AVAILABLE)){
    let [q,s]=pending.shift()
    if(!gl.getParameter(ext.GPU_DISJOINT_EXT))s.gpu=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
    gl.deleteQuery(q)
   }
   let q=ext&&gl.createQuery()
   if(q)gl.beginQuery(ext.TIME_ELAPSED_EXT,q)
   p.pose='walk';p.dir=i>>4;p.z=2.5-i*.04
   if(o)a.draw(.016,[p],{},[0,1.45,-.59])
   let row={dt:t-last,...(o?a.stats:{})}
   if(q){gl.endQuery(ext.TIME_ELAPSED_EXT);pending.push([q,row])}
   if(i>=20)rows.push(row);last=t
  }
  const values=k=>rows.map(x=>x[k]).filter(isFinite).sort((a,b)=>a-b)
  return {frames:rows.length,dt:values('dt')[37],fps:74000/values('dt').reduce((a,b)=>a+b,0),cpu:values('cpu')[37],gpu:values('gpu')[Math.floor(values('gpu').length/2)]??null,p95:values('dt')[70],sample:rows[34]}
 },o)
 results.push({w,h,o,...result});fs.writeFileSync('evidence/cost.json',JSON.stringify({browser:b.version(),results},null,2));console.log(w,JSON.stringify(o),result.fps.toFixed(1),result.cpu,result.gpu)
}
await b.close()
