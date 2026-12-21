import {run} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const report={}
await run(async(p,info)=>{
 await p.evaluate(()=>{rf.inspect();window.sfx=[];window.audioStamp=(k,t,pan,vol)=>sfx.push([k,rf.state().elapsed,pan,vol])})
 await p.tap('#play')
 const trace=[]
 const labels={48:'contact',57:'seat',82:'palm',87:'response',90:'turn',96:'closed',104:'ease',171:'pulse',180:'lift-orb',187:'swing',190:'free',197:'follow',207:'air',227:'field'}
 for(let i=0;i<300;i++){
  if(i===1)await p.keyboard.press('f')
  if(i===17)await p.keyboard.press('r')
  if(i===159)await p.keyboard.press('g')
  const frame=await p.evaluate(i=>{
   const r=rf,b=r.bots[0].model.position.clone().sub(r.cam.position)
   if(i>=123&&i<190){
    const v=Math.min(1,(i-123)/29)
    const w=v*v*(3-2*v)
    r.look(Math.atan2(-b.x,-b.z)*w,Math.atan2(b.y,Math.hypot(b.x,b.z))*w)
   }
   r.step(1/60)
   const {reload,secondary,ammo,shots,grenades,bridge,burst,affected}=r.state()
   const [idle,,,active]=r.hand.getObjectByName('Wrist').children
   return {i,idle:idle.visible,active:active.visible,overlay:r.hand.pulseSkin.visible,reload,secondary,ammo,shots,grenades,bridge,burst,affected,...r.hand.userData.pose}
  },i)
  trace.push(frame)
  const buffer=await p.screenshot({type:'jpeg',quality:93})
  fs.writeFileSync('.tmp/flow-'+String(i).padStart(3,'0')+'.jpg',buffer)
  if(labels[i])fs.writeFileSync('proof/'+labels[i]+'.jpg',buffer)
 }
 const events=await p.evaluate(()=>sfx)
 fs.writeFileSync('proof/motion-cues.json',JSON.stringify(events))
 const phases=trace.filter(a=>a.phase==='pulse')
 fs.writeFileSync('proof/trace.json',JSON.stringify(trace))
 assert(trace.some(a=>a.pack)&&trace.some(a=>a.palmUp===1)&&trace.some(a=>a.bridge))
 assert.equal(events.filter(a=>a[0]==='throw').length,1)
 assert.equal(events.filter(a=>a[0]==='nova').length,1)
 assert(phases.some(a=>a.prop)&&phases.some(a=>a.open>.7&&!a.prop))
 const last=trace.findLastIndex(a=>a.prop)
 assert(trace[last+1].bridge)
 report.jointRanges=Array.from({length:14},(_,i)=>{const x=phases.map(a=>a.angles[i]);return Math.max(...x)-Math.min(...x)})
 assert(report.jointRanges.every(v=>v>.05))
 report.elbowSwing=Math.max(...phases.map(a=>a.swing));report.release=last+1
 report.affected=trace.at(-1).affected
 report.info=info
 await p.keyboard.press('p');await p.tap('#reset')
 const lockout=await p.evaluate(()=>{
  const r=rf
  window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF'}))
  let start=null,refill=null,finish=null,early=false,shots=0
  for(let i=0;i<550;i++){
   r.step(1/60)
   const q=r.state()
   if(q.reload&&start===null)start=i
   if(q.reload&&q.shots!==36)early=true
   if(q.reload&&q.ammo===36&&refill===null)refill=i
   if(q.shots>36){finish=i;shots=q.shots;break}
  }
  return {start,refill,finish,early,shots,interval:(finish-start)/60,error:r.gl.getContext().getError()}
 })
 assert(lockout.start>0&&lockout.finish>lockout.refill&&lockout.interval>1.7&&!lockout.early&&!lockout.error)
 const up=trace.filter(q=>q.palmUp===1)
 const open=up.findIndex(q=>q.curl===0),fist=up.findIndex(q=>q.curl===1)
 const curl=up.slice(open,fist+1).map(q=>q.curl)
 assert(open>=0 && fist>open && curl.length>8)
 assert(curl.every((v,j)=>!j || v>=curl[j-1] && v-curl[j-1]<.16))
 assert(up.at(-1).curl<.6)
 report.palm={open:up[open].i,fist:up[fist].i,curl,return:up.at(-1).curl}
 const holds=trace.filter(q=>q.grip?.cell===0),banks=trace.filter(q=>q.grip?.cell===1)
 assert(holds.length>=15 && banks.length>=22)
 assert(trace.every(q=>!q.overlay))
 const released=trace[last+1],energy=trace.find(q=>q.crystal===1),end=trace.find(q=>q.curl===1)
 assert(released.grip.cell===2 && !released.prop && released.bridge)
 assert(energy.i<end.i && end.crystal===0 && end.ammo===33)
 const refilled=trace.find(q=>q.i>end.i && q.ammo===36)
 assert(refilled && refilled.i-end.i<4)
 const resting=trace.find(q=>q.i>last&&q.phase==='rest')
 assert(resting.i-last<=14 && resting.i-last>3)
 assert(trace.slice(last+1,resting.i).every(q=>!q.prop&&(!q.grip||q.grip.cell===2)))
 assert(trace.slice(last+1,resting.i+1).every(q=>q.idle!==q.active))
 assert(resting.idle)
 const frames=a=>[a[0].i,a.at(-1).i]
 fs.writeFileSync('proof/grip.json',JSON.stringify({heldOrb:frames(holds),heldBank:frames(banks),separateForegroundOverlay:false,firstFree:released.i,baseHand:resting.i,prism:energy.i,closed:end.i,ammoReset:refilled.i},null,2))
 report.lockout=lockout
 console.log(report)
 fs.writeFileSync('proof/flow.json',JSON.stringify(report,null,2))
},1152,540,true)
