import {open} from './open.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const result={time:new Date(),offline:true}
for(const mobile of [false,true])await open(async(p,errors,version)=>{
 const key=mobile?'phone':'desktop',r=result[key]={version,viewport:p.viewportSize()}
 const click=id=>mobile?p.tap(id):p.click(id)
 const data=()=>p.evaluate(()=>JSON.stringify([foundation.definition(),foundation.view]))
 const drag=async n=>p.evaluate(n=>{const el=document.querySelector('#'+n[0]);el.value=n[1];el.dispatchEvent(new Event('input'))},n)
 await p.screenshot({path:'proof/integrity/'+key+'.png'})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.selectOption('#family','Yoga');await p.selectOption('#pose','Yoga.Wheel')
 const init=await data()
 for(const i of [0,2,1]){
  await click('[data-mode="'+i+'"]')
  assert.equal(init,await data())
 }
 r.passes=true
 if(mobile){
  const c=await p.context().newCDPSession(p)
  const a=await p.locator('#draw').boundingBox(),x=a.x+a.width/2,y=a.y+a.height/2
  const fire=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((u,i)=>({x:x+u,y,id:i+1}))})
  const v=()=>p.evaluate(()=>[foundation.view.span,foundation.view.yaw])
  const before=await v()
  await fire('touchStart',[0]);await fire('touchMove',[35]);await fire('touchEnd',[])
  const turn=await v()
  await fire('touchStart',[-32,32]);await fire('touchMove',[-65,65]);await fire('touchEnd',[])
  const zoom=await v();r.touch={before,turn,zoom}
  assert(turn[1]!==before[1]&&zoom[0]<turn[0])
  await click('#inspect')
 }
 await p.selectOption('#joint','Cervical');await drag(['axis0',18])
 assert.notEqual(init,await data());await click('#reset')
 if(mobile)await click('#close')
 await click('#home')
 assert.equal(init,await data())
 r.reset=true
 await p.selectOption('#camera','Right')
 await click('#play');await p.waitForFunction(()=>foundation.t>.55);await click('#play')
 await click('#restart');await click('#next');assert(await p.evaluate(()=>foundation.t>0))
 await click('#prev');await drag(['seek',.385])
 assert(await p.evaluate(()=>Math.abs(foundation.t-.385)<1e-5))
 await click('#loop');await p.selectOption('#speed','1.5')
 await click('#timing');await p.selectOption('#interval','1.25');await click('#modal [aria-label=Close]')
 r.timeline=true
 for(const option of ['skeleton','structure','rest','correct','off']){
  await click('#compare');await click('#item-'+option)
  assert.equal(await p.locator('#captions').isVisible(),option!=='off')
 }
 r.comparisons=true
 if(!mobile){
  r.download={}
  for(const id of ['single','passes','views','family','sequence','pose','points']){
   await click('#export');const [d]=await Promise.all([p.waitForEvent('download'),click('#item-'+id)])
   const b=fs.readFileSync(await d.path());r.download[id]=b.length
   if(id==='pose'||id==='points')assert(JSON.parse(b).landmarks.LeftWrist)
   else assert.equal(b.subarray(1,4).toString(),'PNG')
  }
  assert(await p.evaluate(()=>{const a=foundation,c=()=>a.sheet('views',a.state,a.poses[44]).toDataURL();return c()===c()}))
  r.repeatPNG=true
 }
 await p.selectOption('#pose','Yoga.Quadruped')
 await click('#play');await p.waitForFunction(()=>foundation.t>.28);await click('#play')
 r.errors=errors
 console.log(key,JSON.stringify(r))
},mobile)
fs.writeFileSync('proof/integrity/browser.json',JSON.stringify(result,null,2))
