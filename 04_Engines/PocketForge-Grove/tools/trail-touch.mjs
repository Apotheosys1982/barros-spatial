import {open} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {p,b}=await open('Lanternwood',844,390,{isMobile:true,hasTouch:true})
const checks=[],errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(10000)
try{
 const tap=async selector=>p.locator(selector).tap()
 await tap('nav button:first-child')
 await p.waitForFunction(()=>game.stats.frame>5)
 for(const [width,height] of [[844,390],[390,844],[320,568]]){
  await p.setViewportSize({width,height})
  await tap('.tools button:nth-child(2)')
  await p.waitForTimeout(290)
  await p.screenshot({path:'evidence/pack-'+width+'.jpg'})
  const layout=await p.evaluate(()=>{const f=document.querySelector('.folio');return [f.scrollWidth-f.clientWidth,f.scrollHeight-f.clientHeight]})
  assert.equal(layout[0],0);await tap('[data-act="slot2"]')
  await tap('.actions .primary')
  const overlap=await p.evaluate(()=>{
   const hud=Array.from(document.querySelectorAll('.belt,.actions,.prompt,.tools,.goal,.jump')).filter(o=>!o.hidden).map(o=>o.getBoundingClientRect())
   return hud.some((a,i)=>a.left<0||a.right>innerWidth||hud.some((b,j)=>j!==i&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
  })
  await p.screenshot({path:'evidence/hud-'+width+'.jpg'})
  const slot=await p.evaluate(()=>game.state.kit.slot);assert.equal(slot,2)
  checks.push({width,height,layout,overlap,slot})
 }
 await p.setViewportSize({width:844,height:390})
 await tap('.tools button:first-child')
 await p.locator('.journal').getByRole('button',{name:'Firefly Range'}).tap()
 await p.waitForFunction(()=>game.state.map==='range')
 await tap('.belt button:last-child');await tap('.actions .primary')
 await p.waitForFunction(()=>Object.keys(game.state.kit.marks).length===1)
 checks.push('touch travel and sling')
 assert(!errors.length)
}finally{fs.writeFileSync('evidence/trail-touch.json',JSON.stringify({checks,errors},null,2));await b.close()}
assert(!checks.some(v=>v.overlap))
