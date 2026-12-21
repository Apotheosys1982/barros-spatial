import {open} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {b,p}=await open('Lanternwood',1120,690,{hasTouch:true}),checks=[],errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(7000)
const press=k=>p.keyboard.press(k)
const shot=id=>p.screenshot({path:'evidence/'+id+'.jpg'})
const check=(msg,v)=>{assert(v,msg);console.log(msg);checks.push(msg)}
const place=async(map,x,z)=>{
 await p.evaluate(({map,x,z})=>{game.Suspend();let s=game.Serialize();s.map=map;Object.assign(s.player,{x,z,y:0,dir:4});game.Restore(s)},{map,x,z})
 await p.waitForTimeout(340)
}
const aim=()=>p.evaluate(()=>game.aim)
const point=id=>p.evaluate(id=>{
 const o=game.current.byId.get(id),cam=game.view.cam
 const v=cam.position.clone().set(o.x,o.practice?.72:.51,o.z).project(cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
},id)
const ready=()=>p.waitForFunction(()=>!game.motion)
const target=id=>p.waitForFunction(id=>game.aim===id,id)
try{
 await p.locator('nav button:first-child').click()
 await place('yard',0,4)
 await press('x');await press('c');check('retired X and C',await p.evaluate(()=>!game.motion))
 await p.mouse.click(...await point('bushR'));await target('bushR');await shot('approach')
 await press('Shift');await p.waitForFunction(()=>game.motion?.name==='chop')
 await p.waitForFunction(()=>game.state.kit.cut['yard/bushR']);await ready()
 check('sword approaches and chops only the pinned bush',await p.evaluate(()=>Object.keys(game.state.kit.cut).length===1))
 await press('3');await target('bushC');await shot('auto')
 await p.mouse.move(...await point('bushL'));await target('bushL')
 await p.mouse.click(...await point('bushL'));await p.mouse.move(...await point('bushC'));await target('bushL')
 await shot('pinned')
 await press('Shift');await p.waitForFunction(()=>game.state.kit.cut['yard/bushL'])
 check('bow keeps its lock while the mouse moves',await aim()!=='bushL')
 await press('4');await p.touchscreen.tap(...await point('bushC'));await target('bushC')
 await press('Shift');await p.waitForFunction(()=>game.state.kit.cut['yard/bushC'])
 check('touch lock and Shift sling',true)
 await place('range',0,4)
 const first=await aim();check('firefly auto priority',first?.startsWith('spark'))
 await press('Tab');const second=await aim();check('cycle',second!==first&&second?.startsWith('spark'))
 await shot('firefly-lock');await press('ShiftRight')
 await p.waitForFunction(id=>game.state.kit.marks[id],second)
 check('right Shift activates and advances after lighting',await aim()!==second)
 await press('3')
 for(let i=0;i<3;i++){
  const id=await aim();check('firefly '+id,id?.startsWith('spark'));await press('Shift');await p.waitForFunction(id=>game.state.kit.marks[id],id)
 }
 await press('2');await press('Shift');check('shield on Shift without target',await p.evaluate(()=>!game.aim&&game.motion.name==='guard'))
 await ready()
 const z=await p.evaluate(()=>game.state.player.z);await p.keyboard.down('r');await p.keyboard.down('w');await p.waitForTimeout(460);await p.keyboard.up('w');await p.keyboard.up('r')
 check('R moves with run',await p.evaluate(z=>game.state.player.z<z-.6&&!game.motion,z))
 assert(!errors.length)
 fs.writeFileSync('evidence/aim.json',JSON.stringify({checks,errors},null,2))
}catch(e){await shot('aim-failure');console.error(await p.evaluate(()=>[game.state.map,game.aim,game.state.player,game.state.kit]));throw e}finally{await b.close()}
