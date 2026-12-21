import {test} from './chrome.mjs'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
const id=process.argv[2],seconds=+process.argv[3]||900
process.env.APP=id==='frozen'?'../MF-ALP-012/web/index.html':(process.env.APP||'web/index.html')
const power=()=>['-g batt','-g therm'].map(a=>execFileSync('pmset',a.split(' '),{encoding:'utf8'}).slice(0,300))
const before=power()
await test(async page=>{
 await page.evaluate(id=>{
  if(id!=='frozen')window.dual.select(id)
  document.querySelector('#cinemaDemo').click()
  window.alpine.cinema.play(false)
 },id)
 const data=await page.evaluate(async seconds=>{
  const film=window.alpine.cinema,ticks=+document.querySelector('#scrub').max
  if(!film.active||!(ticks>2000))throw Error('No replay')
  const frame=()=>new Promise(requestAnimationFrame)
  for(let i=0;i<60;i++){await frame();film.seek(i*2,'chase')}
  let tm=await frame(),start=tm,dt=[],counter={},frames=0,mem=0
  while(tm-start<1000*seconds){
   let next=await frame()
   dt.push(next-tm);tm=next
   const {shot}=film.seek(Math.floor((tm-start)*.12)%ticks,'chase')
   const key=shot.athlete||'male'
   counter[key]=(counter[key]||0)+1
   if(!(frames++%120))mem=Math.max(mem,performance.memory?.usedJSHeapSize||0)
  }
  let times=dt.slice().sort((a,b)=>a-b)
  return {viewport:[innerWidth,innerHeight],duration:(tm-start)*.001,counter,mem,frames:dt.length,fps:1000*dt.length/(tm-start),ms:[.5,.95,.99].map(v=>times[Math.floor(v*times.length)]),over33:dt.filter(x=>x>33.4).length,load:window.loadMs,ticks}
 },seconds)
 console.log(data)
 fs.writeFileSync('proof/bench-'+id+'-'+seconds+'.json',JSON.stringify({before,data,after:power()},null,2))
},960,720)
