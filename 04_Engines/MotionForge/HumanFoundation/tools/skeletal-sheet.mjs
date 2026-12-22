import {open} from './open.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await open(async(p,errors)=>{
 const record=await p.evaluate(()=>{
  const {canvas,poses,evaluate,ink,select,pass,render,definition}=foundation
  const active=()=>document.querySelector('#passes [aria-pressed=true]').innerText
  const start=active()
  document.querySelector('#canonical').click()
  const reset=active()
  const w=448,h=442,c=canvas(7*w,7*(h+48)+94),g=c.getContext('2d'),tile=canvas(w,h),ctx=tile.getContext('2d')
  g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='#181c21';g.font='bold 34px Arial';g.fillText('MotionForge    /    Skeletal    /    49 postures',28,61)
  const seen=[]
  for(const [j,pose] of poses.entries()){
   const f=evaluate(pose),yaw=[5,38,40,41,42,43,44,46,47,48].includes(j)?75:29
   const x=j%7*w,y=94+Math.floor(j/7)*(h+48)
   const map=ink.draw(ctx,f,2,ink.fit(f,yaw,3,w/h),w,h)
   seen.push(Object.keys(map).length)
   g.drawImage(tile,x,y)
   g.fillStyle='#191c20';g.textAlign='center';g.font='21px Arial'
   g.fillText(String(j+1).padStart(2,'0')+'   '+pose.name,x+w*.5,y+h+26)
   g.fillStyle='#d8d9dd';g.fillRect(x+14,y,w-28,1)
  }
  return {start,reset,seen,png:c.toDataURL().split(',')[1]}
 })
 assert.equal(record.start,'Skeletal');assert.equal(record.reset,record.start)
 assert(record.seen.length===49&&record.seen.every(k=>k===113))
 fs.writeFileSync('proof/axilla/Atlas.png',Buffer.from(record.png,'base64'));delete record.png
 fs.writeFileSync('proof/axilla/atlas.json',JSON.stringify({...record,errors},null,2))
})
