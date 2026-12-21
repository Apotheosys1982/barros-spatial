import {open} from './browser.mjs'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const {p,b}=await open('Lanternwood',960,540,{hasTouch:true})
const report={input:[],errors:[],actions:[],count:0}
p.on('pageerror',e=>report.errors.push(e.message))
try{
 await p.addInitScript(()=>{
  let raf=new Map(),next=0,t
  window.requestAnimationFrame=fn=>{raf.set(++next,fn);return next}
  window.cancelAnimationFrame=n=>raf.delete(n)
  window.step=()=>{t=(t??performance.now())+1000/30;const q=raf;raf=new Map();q.forEach(fn=>fn(t))}
 })
 await p.reload();await p.waitForTimeout(450)
 await p.evaluate(()=>{
  document.querySelector('nav button').click()
  const s=game.Serialize();game.Suspend()
  Object.assign(s.player,{x:-1.2,z:1,y:0,dir:2});s.map='yard';game.Restore(s)
  game.view.opt.zoom=2.12
  for(let j=0;j<8;j++)step()
 })
 const enc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-crf','16','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart','evidence/Lanternwood-combos.mp4'],{stdio:['pipe','ignore','inherit']})
 const done=once(enc,'exit')
 const tap=async(sel,start)=>{
  const r=await p.locator(sel).boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2
  await p.mouse.move(x,y)
  if(start)await p.mouse.down();else await p.mouse.up()
 }
 try{
 for(let i=0;i<315;i++){
  if(i===14)await tap('.actions .primary',true)
  if(i===67)await tap('.actions .primary',false)
  if(i===84)await p.keyboard.down('d')
  if(i===113)await p.keyboard.up('d')
  if(i===121||i===130)await p.touchscreen.tap(...await p.locator('.actions .primary').evaluate(b=>{let r=b.getBoundingClientRect();return [r.x+8,r.y+8]}))
  if(i===146)await p.touchscreen.tap(...await p.locator('.actions .primary').evaluate(b=>{let r=b.getBoundingClientRect();return [r.x+8,r.y+8]}))
  if(i===198)await p.keyboard.press('Shift')
  if(i===228)await p.keyboard.press('2')
  if(i===256)await p.keyboard.press('3')
  if(i===285)await p.keyboard.press('4')
  if([229,257,286].includes(i))await p.keyboard.press('Shift')
  const [pic,clip]=await p.evaluate(()=>{step();return [game.view.renderer.domElement.toDataURL('image/jpeg',.96),game.motion?.name]})
  if(clip&&report.actions.at(-1)!==clip)report.actions.push(clip)
  if(!enc.stdin.write(Buffer.from(pic.split(',')[1],'base64')))await once(enc.stdin,'drain')
  report.count++
 }
 }finally{enc.stdin.end();const [exit]=await done;assert.equal(exit,0)}
 report.input=['pointer hold','touch triple tap','keyboard swipe, shield, bow, sling']
 console.log(report)
 fs.writeFileSync('evidence/film.json',JSON.stringify(report,null,2))
 assert.deepEqual(report.actions,['swipe','rise','spin','swipe','rise','comet','swipe','guard','bow','sling'])
 assert(!report.errors.length)
}finally{await b.close()}
