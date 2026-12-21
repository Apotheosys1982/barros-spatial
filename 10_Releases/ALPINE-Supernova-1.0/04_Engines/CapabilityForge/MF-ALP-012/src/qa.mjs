import {test,mosaic} from './chrome.mjs'
import {replay} from '../lab/src/ghost.js'
import {flow,names} from '../lab/src/flow.js'
import {tick,start} from '../lab/src/state.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {lap}=JSON.parse(fs.readFileSync('lab/src/showcase.json')),r=replay(lap)
const log={seen:{},switches:[],modes:{},spin:[]}
let prev=''
for(let t=0;t<=r.ticks;t++){
 const q=r.at(t),b=flow(q)
 assert.ok(Math.abs(Object.values(b).reduce((n,x)=>n+x,0)-1)<1e-7)
 const id=Object.keys(b).sort((a,c)=>b[c]-b[a])[0]
 log.seen[id]=(log.seen[id]||0)+1
 if(prev!==id)log.switches.push([t,id])
 prev=id
}
log.gates=r.at(r.ticks).score
assert.equal(log.gates,15)
for(const turns of [-2,-1,0,1,2])for(const choice of ['','Indy','Weddle']){
 const q=start('free',1,'Mountain','ridge'),seen=new Set()
 for(let i=0;i<218;i++){
  tick(q,{steer:i<24?1:i<124?-1:0,jump:i===2,grab:i===2?choice:'',spin:i===2?turns:0,assist:false})
  for(const [k,w] of Object.entries(flow(q)))if(w>.6)seen.add(k)
 }
 assert.equal(q.height,0)
 assert.equal(seen.has('P06'),choice==='Weddle')
 assert.equal(seen.has('I01'),choice==='Indy')
 assert(seen.has('P09')&&seen.has('P10'))
 log.spin.push([turns,choice,[...seen]])
}
await test(async page=>{
 log.loadMs=await page.evaluate(()=>window.loadMs)
 await page.click('#inspect')
 const frames=[]
 for(const key of Object.keys(names)){
  await page.selectOption('#samplePose',key)
  const data=await page.evaluate(k=>{
   const q=alpine.inspect().state
   const out=[]
   for(const az of [0,60]){
    const r=alpine.renderInspection(q,{poseID:k,inspector:true,az})
    if(r.activePose!==k)throw Error('view rejected')
    out.push(document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1])
   }
   return out
  },key)
  frames.push(...data.map(f=>Buffer.from(f,'base64')))
 }
 await mosaic(frames,'proof/orbit.jpg',6,230,200)
 await page.selectOption('#samplePose','')
 await page.click('#wrist')
 await page.evaluate(()=>{for(let i=-100;i<=100;i+=5){const e=document.querySelector('#bank');e.value=i;e.dispatchEvent(new Event('input'))}})
 await page.click('#exitStudio')
 await page.click('#cinemaDemo');await page.evaluate(()=>alpine.cinema.play(false))
 const grabs=[]
 for(const method of ['base','cut','atlas']){
  await page.selectOption('#method',method)
  const snaps=[]
  for(const t of [30,556,2806,2845,2873,2893,2944,2990,3020,3060,3082,3783,3932]){
   const sample=await page.evaluate(t=>{
    const {q,shot:r}=alpine.cinema.seek(t,t===556?'duel':'hero')
    return {t,p:r.activePose,geo:r.geometry,tex:r.textures,ghost:r.ghostVisible,q:JSON.stringify(q),im:document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1]}
   },t)
   if(t>=2806&&t!==3932)grabs.push(Buffer.from(sample.im,'base64'))
   delete sample.im
   if(method!=='base')assert.equal(sample.q,log.modes.base[snaps.length].q)
   snaps.push(sample)
  }
  log.modes[method]=snaps
 }
 await mosaic(grabs,'proof/matched.jpg',5,215,184)
 assert(log.modes.atlas.find(s=>s.t===2944).p==='P06')
 await page.click('#closeCut')
 await page.click('#free')
 for(const code of ['ArrowLeft','ArrowRight','KeyW','KeyG']){
  await page.keyboard.down(code);await page.waitForTimeout(240)
  const z=await page.evaluate(()=>alpine.inspect().seen)
  log[code]=z.activePose;await page.keyboard.up(code)
 }
 await page.waitForTimeout(1250)
 await page.keyboard.press('Escape')
 await page.evaluate(()=>alpine.lifecycle())
 log.remount=await page.evaluate(()=>alpine.inspect().seen.activePose)
 console.log(log.seen,log.gates,log.remount)
},840,720)
fs.writeFileSync('proof/qa.json',JSON.stringify(log,null,1))
