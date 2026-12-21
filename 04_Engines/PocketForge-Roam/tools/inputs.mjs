import {open} from './browser.mjs'
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const result={}
for(const touch of [false,true]){
 const {p,b}=await open('Lanternwood',960,576,touch?{hasTouch:true,isMobile:true}:{})
 try{
 if(!touch){
   await p.goto(pathToFileURL('../PocketForge/dist/Lanternwood.html').href)
   await p.locator('nav button:first-child').click()
   await p.waitForFunction(()=>game.state?.map==='village')
   await p.keyboard.press('Escape')
   await p.goto(pathToFileURL('dist/Lanternwood.html').href)
   result.continue=await p.locator('nav button:nth-child(2)').isEnabled()
   console.log('old save',result.continue)
 }
 await p.locator(result.continue&&!touch?'nav button:nth-child(2)':'nav button:first-child').click()
 await p.waitForFunction(()=>game.stats.frame>5)
 await p.evaluate(()=>{const s=game.Serialize();game.Suspend();s.map='mill';Object.assign(s.player,{x:4.73,z:4.74,y:0});game.Restore(s)})
 await p.waitForTimeout(420)
 if(touch){
  const cdp=await p.context().newCDPSession(p)
  const event=(type,touchPoints=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
  const a={id:1,x:120,y:380},b={...a,y:310}
  await event('touchStart',[a]);await event('touchMove',[b]);await p.waitForTimeout(340)
  const r=await p.locator('.jump').boundingBox()
  const t={id:2,x:r.x+12,y:r.y+14}
  await event('touchStart',[b,t]);await p.waitForTimeout(160)
  await event('touchEnd')
 }else{
  const pt=await p.evaluate(()=>{const v=game.view,point=v.cam.position.clone().set(4.73,.8214,3.3).project(v.cam)
   return [(point.x+1)*innerWidth*.5,(1-point.y)*innerHeight*.5]})
  await p.mouse.click(...pt)
 }
 await p.waitForTimeout(1500)
 const data=await p.evaluate(()=>game.state.player)
 console.log(touch,data)
 await p.screenshot({path:'evidence/'+(touch?'touch-jump':'clicked')+'.jpg'})
 result[touch?'touch':'mouse']=data
 }finally{await b.close()}
}
fs.writeFileSync('evidence/inputs.json',JSON.stringify(result,null,2))
assert(result.touch.y>.75&&result.mouse.y>.75)
