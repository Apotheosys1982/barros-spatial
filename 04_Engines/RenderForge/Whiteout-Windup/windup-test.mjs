import {run} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const rows=[]
await run(async p=>{
 await p.evaluate(()=>rf.inspect())
 for(const [w,h] of [[960,540],[844,390],[1152,540],[1280,360]]){
  const check=await p.evaluate(([w,h])=>{
   const {hand,gl,cam}=rf,ctx=gl.getContext(),optic=cam.clone()
   optic.position.set(0,0,0);optic.rotation.set(0,0,0);optic.aspect=w/h
   optic.fov=64;optic.near=.01;optic.far=3;optic.updateProjectionMatrix()
   gl.setRenderTarget(null);gl.setPixelRatio(1);gl.setSize(w,h);gl.setClearColor(0x000000,1)
   const mask=new Uint8Array(w*h*4),steps=[]
   const sleeve=hand.getObjectByName('Throw sleeve')
   for(let i=171;i<=186;i++){
    const progress=.001+(i-158)/55.2
    hand.pose(0,0,0,36,w/h,0,0,'yard',progress)
    const pose=hand.userData.pose.grip
    // Render only the actual throwing limb and its additive halo.
    const others=[]
    hand.traverse(o=>{if(o.visible&&(o.isMesh||o.isSprite)&&o!==sleeve&&o.renderOrder!==4.8){others.push(o);o.visible=false}})
    gl.clear();gl.render(hand.parent,optic)
    ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,mask)
    for(const o of others)o.visible=true
    let pixels=0
    for(let j=0;j<mask.length;j+=4)if(mask[j]||mask[j+1]||mask[j+2])pixels++
    steps.push({i,pixels,x:pose.x,active:sleeve.visible&&pose.weight===1})
   }
   return {w,h,steps,error:ctx.getError()}
  },[w,h])
  const blank=check.steps.filter(s=>!s.pixels).map(s=>s.i)
  console.log(w,h,blank,check.steps.map(a=>a.pixels))
  assert.equal(check.error,0)
  assert(check.steps.every(a=>a.active))
  assert(blank.length>=4&&blank.at(-1)-blank[0]+1===blank.length)
  assert(check.steps[0].pixels&&check.steps.at(-1).pixels)
  rows.push({...check,blank})
 }
},960,540)
fs.writeFileSync('proof/visibility.json',JSON.stringify(rows,null,2))
