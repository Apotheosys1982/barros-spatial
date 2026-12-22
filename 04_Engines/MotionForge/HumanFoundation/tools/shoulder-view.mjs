import {open} from './open.mjs'
import fs from 'node:fs'
const name=process.argv[2]||'After'
await open(async p=>{
 const data=await p.evaluate(()=>{
  const {evaluate,poses,ink,canvas}=foundation
  const w=354,h=275,c=canvas(4*w,3*h),g=c.getContext('2d'),tile=canvas(w,h)
  for(const [j,[deg,yaw,forward]] of [[12,0],[45,0],[90,0],[128,0],[156,0],[174,0],[174,35],[174,155],[90,175],[90,45],[90,53,true],[173,30,true]].entries()){
   const pose={...poses[0],arms:Array(2).fill(forward?[deg,4,2]:[0,deg,3]),clav:Math.max(0,(deg-100)/74)}
   const f=evaluate(pose)
   const spec={ctr:f.nodes.Thorax.p.clone().addScalar(0),span:.51,tilt:0,yaw}
   spec.ctr.y+=.085
   ink.draw(tile.getContext('2d'),f,1,spec,w,h)
   const x=w*(j%4),y=h*Math.floor(j/4)
   g.drawImage(tile,x,y);g.fillStyle='#303033';g.font='14px Arial';g.fillText(deg+'° '+(forward?'forward':'side')+' / '+yaw+'°',x+8,y+h-8)
  }
  return c.toDataURL().split(',')[1]
 })
 fs.writeFileSync('proof/axilla/'+name+'.png',Buffer.from(data,'base64'))
})
