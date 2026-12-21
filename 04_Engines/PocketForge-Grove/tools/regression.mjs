import {open,save} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {travel} from './route.mjs'
const status={cases:[],errors:[],external:[]},check=(name,ok)=>{assert(ok,name);status.cases.push(name)}
function listen(p){p.on('pageerror',e=>status.errors.push(e.message));p.on('request',r=>{if(/^http/.test(r.url()))status.external.push(r.url())});p.setDefaultTimeout(4800)}
{
 const {p,b}=await open('Lanternwood',1100,660)
 try{
 listen(p);await p.locator('nav button:first-child').click();await p.waitForFunction(()=>game.stats.frame>10)
 await p.keyboard.press('e');await p.waitForFunction(()=>game.state.flags.letter);await p.getByText('Continue',{exact:true}).last().click()
 await p.keyboard.down('w');await p.waitForTimeout(850);await p.keyboard.up('w')
 check('keyboard walks across deck',await p.evaluate(()=>game.state.player.z<3.5))
 await p.keyboard.press('q');await p.waitForTimeout(100);check('sit',await p.evaluate(()=>game.state.player.pose==='sit'))
 await p.keyboard.press('Escape');let v=await p.evaluate(()=>game.stats.frame);await p.waitForTimeout(290)
 check('pause cancels frame loop',await p.evaluate(f=>game.stats.frame===f,v));await p.keyboard.press('Escape')
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
 check('lost focus',await p.evaluate(()=>game.paused))
 await p.keyboard.press('Escape')
 await travel(p,'crown');await travel(p,'upstairs');await travel(p,'brass')
 await p.reload();await p.locator('nav button:nth-child(2)').click();await p.waitForFunction(()=>game.state?.flags.key)
 check('continued from post room',await p.evaluate(()=>game.state.map==='loft'&&game.state.flags.letter))
 status.cycles=await p.evaluate(async()=>{
  const before=game.Serialize(),rows=[]
  for(let i=0;i<5;i++){
   game.Suspend();let copy=game.Serialize();copy.flags.fake=true
   if(game.state.flags.fake)throw Error('alias')
   game.Restore(before);await new Promise(r=>requestAnimationFrame(r));rows.push({...game.stats})
  }
  return rows
 })
 check('five independent restores',status.cycles.length===5&&new Set(status.cycles.map(x=>x.textures)).size===1)
 await travel(p,'down');await travel(p,'home');await travel(p,'east')
 check('locked hill exit',await p.evaluate(()=>game.state.map==='village'))
 const assets=await p.evaluate(()=>{const g=game.view.renderer.info;game.Dispose();game.Dispose();return [document.querySelectorAll('#pf>*').length,g.memory.geometries,g.memory.textures]})
 status.afterDispose=assets;check('module unmounted',assets[0]===0)
 }finally{await b.close()}
}
{
 const {p,b}=await open('Lanternwood',844,390,{isMobile:true,hasTouch:true,deviceScaleFactor:1})
 try{
 listen(p);await p.locator('nav button:first-child').tap();await p.waitForFunction(()=>game.stats.frame>8)
 await p.screenshot({path:'evidence/touch.jpg'});await p.locator('.prompt').tap();await p.locator('.panel button').tap()
 check('tap action',await p.evaluate(()=>game.state.flags.letter))
 const c=await p.context().newCDPSession(p)
 for(let [type,y] of [['touchStart',280],['touchMove',215],['touchCancel',0]]){
  await c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:162,y,id:3}]:[]});await p.waitForTimeout(320)
 }
 let z=await p.evaluate(()=>game.state.player.z);await p.waitForTimeout(230)
 check('touch drag and cancellation',z<4.8&&await p.evaluate(z=>game.state.player.z===z,z))
 await p.locator('.tools button:first-child').tap();await p.locator('.journal').getByRole('button',{name:/Hollow Crown/}).tap();await p.waitForFunction(()=>game.state.map==='oak')
 check('touch journal travel',true)
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(450);await p.screenshot({path:'evidence/portrait.jpg'})
 check('portrait canvas fits',await p.evaluate(()=>document.body.scrollWidth===innerWidth&&document.querySelector('canvas').width===390))
 }finally{await b.close()}
}
{
 const {p,b}=await open('Laboratory',920,600)
 try{
 listen(p);await p.waitForFunction(()=>!!window.lab)
 const tests=await p.evaluate(()=>{
  lab.hold=true;lab.hide()
  const {a,p,spec,atlas}=lab
  const shots={},frames=[],registrations={}
  Object.assign(a.opt,{light:'dusk',zoom:1.64})
  for(let i=0;i<6;i++){
   const z=[2.56,2.48,1.98,1.13,.57,.44][i]
   p.pose='walk';p.dir=4;p.clock=.116*i;p.z=z
   a.draw(.116,[p],{},[0,.46,1.49])
   shots['seam'+i]=a.renderer.domElement.toDataURL('image/jpeg',.86)
   frames.push([z,a.stats.calls])
  }
  p.x=3.6;p.z=-1.62;p.dir=4;a.draw(.1,[p],{},[3.6,1,-2.27]);shots.threshold=a.renderer.domElement.toDataURL('image/jpeg',.89)
  p.x=-3.84;p.z=-6.3;p.dir=0;a.draw(.1,[p],{},[-3.84,1,-4.4]);shots.occlusion=a.renderer.domElement.toDataURL('image/jpeg',.88)
  for(let id of ['tabby','otter','hare']){
   let {n,cols,dirs,c,frames}=atlas(id),g=c.getContext('2d'),ranges={}
   for(let [k,{start,count}] of Object.entries(frames)){
    let ends=[]
    for(let i=0;i<dirs;i++)for(let j=start;j<start+count;j++){
     let d=g.getImageData(j*n,i*n,n,n).data,v=-1
     for(let z=3;z<d.length;z+=4)if(d[z])v=Math.floor(z/4/n)
     ends.push(v)
    }
    ranges[k]=[Math.min(...ends),Math.max(...ends)]
   }
   registrations[id]=ranges
  }
  return {shots,frames,registrations}
 })
 for(let [k,u] of Object.entries(tests.shots))save('evidence/'+k+'.jpg',u)
 status.registration=tests.registrations;status.crossing=tests.frames
 check('walk and idle baselines',Object.values(status.registration).every(r=>['walk','idle','run'].every(k=>r[k][0]===r[k][1]&&r[k][0]>=46)))
 }finally{await b.close()}
}
{
 const {p,b}=await open('Gallery',950,660)
 try{
 listen(p);await p.getByText('Camera',{exact:true}).first().click()
 await p.locator('#next').click()
 check('comparison images and animation inspector',await p.evaluate(()=>document.querySelector('#top').naturalWidth>900&&document.querySelectorAll('canvas').length===3))
 }finally{await b.close()}
}
check('no external requests or runtime errors observed',!status.errors.length&&!status.external.length)
fs.writeFileSync('evidence/regression.json',JSON.stringify(status,null,2));console.log(status.cases.length+' checks passed')
