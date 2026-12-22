import {open} from './open.mjs'
import fs from 'node:fs'
await open(async p=>{
 for(let side of ['Right','Left']){
 const names=['RelaxedHand','OpenHand','ClosedFist','ExtendedIndexFinger','PinchGrip','CylindricalGrip','FlatPalmContact','SnowboardEdgeGrip']
 for(const mode of [1,0,2]){
 const result=await p.evaluate(([side,names,mode])=>{
  const {canvas,ink,evaluate,poses}=foundation
  const c=canvas(1360,8*360+90),g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='#161719';g.font='600 24px Arial'
  ;[side+'   /   Palm','Back','Side','Three-quarter'].forEach((t,i)=>g.fillText(t,340*i+22,43))
  names.forEach((name,i)=>{
   const state=evaluate(poses[0],undefined,0,{hands:{[side]:name}})
   ;[0,180,90,42].forEach((angle,j)=>{
    const el=canvas(340,310)
    const view=ink.handView(state,side,(side==='Left'?1:-1)*angle,0,340/310)
    ink.draw(el.getContext('2d'),state,mode,view,340,310)
    g.drawImage(el,340*j,70+360*i)
   })
   g.font='500 19px Arial';g.fillText(name.replace(/([a-z])([A-Z])/g,'$1 $2'),23,402+360*i)
  })
  return c.toDataURL().split(',')[1]
 },[side,names,mode])
 fs.writeFileSync('proof/'+side+mode+'.png',Buffer.from(result,'base64'))
 }
 }
})
