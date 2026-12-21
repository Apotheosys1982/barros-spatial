import {test} from './chrome.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
process.env.APP='web/index.html'
await test(async p=>{
 await p.click('#confirm')
 await p.click('#cinemaDemo')
 const stats=await p.evaluate(async duration=>{
  const film=alpine.cinema
  film.play(false)
  let tm=0,start=0,dt=[],jsHeap=0,rival=0,ghost=0,both=0,peakCalls=0,hits=0,flips=0
  const period=+document.querySelector('#scrub').max
  const next=()=>new Promise(requestAnimationFrame)
  for(let i=0;i<60;i++){film.seek(i*2,'chase');await next()}
  tm=start=await next()
  while(tm-start<duration*1000){
   const t=await next()
   dt.push(t-tm);tm=t
   const {q,shot}=film.seek(Math.floor((tm-start)*.12)%period,'chase')
   if(shot.ghostVisible)ghost++
   if(shot.vsVisible)rival++
   if(shot.ghostVisible&&shot.vsVisible)both++
   if(q.flipAngle)flips++
   hits=Math.max(hits,q.hits)
   peakCalls=Math.max(peakCalls,shot.calls)
   jsHeap=Math.max(jsHeap,performance.memory?.usedJSHeapSize||0)
  }
  dt.sort((a,b)=>a-b)
  return {elapsed:(tm-start)/1000,frames:dt.length,viewport:[innerWidth,innerHeight],hz:dt.length*1000/(tm-start),p50p95p99:[.5,.95,.99].map(p=>dt[Math.floor(p*dt.length)]),jsHeap,peakCalls,rival,ghost,both,hits,flips,load:window.loadMs}
 },120)
 console.log(stats);fs.writeFileSync('proof/versus-120.json',JSON.stringify(stats,null,2))
 assert(stats.both>50&&stats.flips>100&&stats.hits===4)
})
