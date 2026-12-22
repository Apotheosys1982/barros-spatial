import {open} from './open.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const r={}
for(const phone of [false,true])await open(async(p,errors,version)=>{
 const press=s=>phone?p.tap(s):p.click(s)
 const output=r[phone?'chromeTouchEmulation':'desktop']={version,studies:[],errors}
 await p.selectOption('#family','Studies')
 for(const key of 'ABCDEFGH'){
  await p.selectOption('#pose',key)
  const t=await p.evaluate(()=>{const a=foundation;a.show(.54);a.render();return [a.list.length,a.state.support.warnings,document.getElementById('current').textContent]})
  assert(t[0]>=2);output.studies.push(t)
 }
 await p.selectOption('#family','General')
 if(phone)await press('#inspect')
 await press('#sites')
 await p.selectOption('#region','Left foot')
 await p.selectOption('#joint','LeftHalluxMTP')
 const edit=async value=>p.evaluate(value=>{const el=document.getElementById('axis0');el.value=value;el.dispatchEvent(new Event('input'));foundation.render();return [foundation.state.nodes.LeftHalluxTip.p.y,foundation.state.blocked]},value)
 const initial=await edit(0),extended=await edit(-39),blocked=await edit(45)
 assert(extended[0]-initial[0]>.03&&blocked[1].includes('Left sole'))
 output.toe={initial,extended,blocked}
 await edit(-39)
 if(phone)await press('#close')
 await p.screenshot({path:'proof/integrity/'+(phone?'touch':'desktop')+'-foot.png'})
 if(phone)await press('#inspect')
 await press('#canonical')
 await p.selectOption('#family','Snowboard')
 await p.selectOption('#pose','Snowboard.Weddle')
 await press('#compare');await press('#item-baseline')
 await p.waitForFunction(()=>document.getElementById('captions').innerText.includes('C03'))
 const x=await p.evaluate(()=>{const a=foundation;a.render();const c=document.querySelector('#draw'),w=c.width>>1,h=c.height,g=c.getContext('2d'),u=g.getImageData(0,0,w,h).data,v=g.getImageData(w,0,w,h).data;let diff=0;for(let i=0;i<u.length;i+=4)if(Math.abs(u[i]-v[i])>20)diff++;return diff})
 assert(x>100);output.comparisonPixelDelta=x
 await press('#compare');await press('#item-off')
 await p.selectOption('#family','Studies');await p.selectOption('#pose','D')
 await press('#play');await p.waitForFunction(()=>foundation.t>.04);await press('#play')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
},phone)
fs.writeFileSync('proof/integrity/study-ui.json',JSON.stringify(r,null,2))
