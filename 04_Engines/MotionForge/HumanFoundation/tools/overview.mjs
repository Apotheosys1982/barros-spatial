import {open} from './open.mjs'
import fs from 'node:fs'
await open(async p=>{
 const output=await p.evaluate(()=>{
  const {canvas,evaluate,ink,poses,handStudy}=foundation,c=canvas(960,1670),g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,960,1670);g.fillStyle='#242629';g.font='600 31px Arial';g.fillText('MotionForge    /    Hand articulation',36,56)
  g.font='500 21px Arial';g.fillStyle='#63666a';g.fillText('C03     •     15 articulation bones per hand',36,94)
  const angles=[-30,0,38,7,73,79,44,59]
  for(let i=0;i<8;i++){
   const name=handStudy[i],side=i%2?'Right':'Left',f=evaluate(poses[0],undefined,0,{hands:{[side]:name}})
   const el=canvas(474,330),x=i%2*480,y=126+Math.floor(i/2)*383
   const view=ink.handView(f,side,angles[i]*(i%2?-1:1),0,1.44)
   view.span=.225
   ink.draw(el.getContext('2d'),f,1,view,474,330);g.drawImage(el,x,y)
   g.fillStyle='#27292e';g.font='500 23px Arial';g.textAlign='center';g.fillText(name.replace(/([a-z])([A-Z])/g,'$1 $2'),x+240,y+363)
  }
  return c.toDataURL().split(',')[1]
 })
 fs.writeFileSync('proof/Hands.png',Buffer.from(output,'base64'))
})
