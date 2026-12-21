import {open} from './browser.mjs'
import {travel} from './route.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {b,p}=await open('Lanternwood',1152,700),report=[],errors=[]
p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7000)
const check=(label,v)=>{assert(v,label);report.push(label);console.log(label)}
const press=k=>p.keyboard.press(k)
const shot=n=>p.screenshot({path:'evidence/'+n+'.jpg'})
const shop=async()=>{await p.evaluate(()=>game.go('trade'));await p.locator('.tabs').waitFor()}
const click=a=>p.locator('[data-act="'+a+'"]').click()
const kit=()=>p.evaluate(()=>game.state.kit)
const wait=async n=>{let t=await p.evaluate(()=>game.state.time);await p.waitForFunction(t=>game.state.time>=t,t+n)}
const spawn=async(map,x,z)=>{await p.evaluate(({map,x,z})=>{let s=game.Serialize();game.Suspend();s.map=map;Object.assign(s.player,{x,z,y:0});game.Restore(s)},{map,x,z});await wait(.16)}
try{
 await p.locator('nav button').first().click();await wait(.25)
 await press('j');await shot('journal')
 await p.locator('.journal').getByRole('button',{name:'Clover Yard'}).click()
 await p.waitForFunction(()=>game.state.map==='yard')
 check('journal opens south path',true);await wait(.4);await shot('yard')
 await press('i');await shot('pack');await click('slot1')
 check('bag equips shield',(await kit()).slot===1)
 for(let [i,x] of [-2.6,0,2.6].entries()){
  await spawn('yard',x,2.35);await press('1');await press('Shift');await wait(.15)
  if(i<2)await shot(i===1?'chop':'swipe')
  await wait(.56)
  check('hedge '+i+' clears',await p.evaluate(x=>game.vegetation.active.has(game.vegetation.bushes.find(o=>o.x===x&&o.z===1)),x))
 }
 check('collected three hidden prizes',(await kit()).coins===20)
 await p.evaluate(()=>game.go('drum'));await p.waitForFunction(()=>game.state.kit.slot===1)
 await wait(1.84);await press('Shift');await wait(.15);await shot('guard');check('timed guard',(await kit()).tasks.guard)
 await travel(p,'nextField');await wait(.35);await shot('range')
 for(let i=0;i<4;i++){
  await press(i%2?'4':'3');await press('Shift');await wait(.25)
  if(i<2)await shot(i?'sling':'bow')
  await wait(.6);check('firefly '+i,Object.keys((await kit()).marks).length===i+1)
 }
 await press('j');await p.getByText('Quests',{exact:true}).click();await shot('quests')
 await p.getByText('Collect 20 acorns',{exact:true}).click();check('claim once',(await kit()).tasks.paid&&(await kit()).coins===40)
 await press('Escape')
 await travel(p,'out')
 for(let id of ['berry','quill']){
  await travel(p,id);await wait(.35);await shot('inside-'+id);await shop();await shot(id)
  const item=id==='berry'?8:9
  await click('item'+item);await click('sell');await click('item'+item)
  if(id==='quill'){
   await click('close');await travel(p,'out');await travel(p,'berry');await shop()
   await click('item10');await click('item10');await click('close');await travel(p,'out');await travel(p,id);await shop()
  }
  await click('trade');await click('tradeNow');await click('close');await travel(p,'out')
  check(id+' buy sell exchange',(await kit()).trades===(id==='berry'?3:8))
 }
 await press('Escape');const before=await kit()
 await p.reload();await p.locator('nav button:nth-child(2)').click();await wait(.14)
 assert.deepEqual(await kit(),before);check('saved equipment, rewards, quest, shops',true)
 await p.evaluate(()=>{let s=game.Serialize();game.Suspend();for(let id of ['post','river'])Object.assign(s.residents['village/'+id],{x:0,z:3,wait:0});game.Restore(s)})
 const dist=await p.evaluate(async()=>{
  let r=game.state.residents,a=r['village/post'],b=r['village/river'],min=Infinity,steps=0,start=game.state.time
  while(game.state.time<start+5){await new Promise(r=>requestAnimationFrame(r));min=Math.min(min,Math.hypot(a.x-b.x,a.z-b.z));steps++}
  return {min,steps}
 })
 check('overlapping save repaired '+JSON.stringify(dist),dist.min>=1.04)
 check('zero runtime exceptions',!errors.length)
 fs.writeFileSync('evidence/trail.json',JSON.stringify({report,errors,before},null,2))
}catch(e){await shot('trail-fail');console.log(await p.evaluate(()=>[game.state.map,game.state.player,game.state.kit,game.paused]));throw e}finally{await b.close()}
