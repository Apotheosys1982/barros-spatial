import {run} from './browser.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createCollisionWorld} from './lib/collision.js'
import {Vector3 as V} from 'three'
const result={}
const js=await build({entryPoints:['rounds.js'],bundle:true,write:false,platform:'node',format:'esm',external:['three'],loader:{'.webp':'dataurl'}})
fs.writeFileSync('.tmp/rounds.mjs',js.outputFiles[0].contents)
const {sweep}=await import('./.tmp/rounds.mjs')
const world=createCollisionWorld({heightAt:()=>0,size:[40,40]})
const drone=(x,z,last=x)=>({model:{position:new V(x,1.5,z),visible:true},active:true,last:new V(last,1.5,z)})
const a=new V(0,1.5,0),b=new V(0,1.5,-4),near=drone(0,-1),far=drone(0,-3)
world.register({id:'sheet',type:'box',min:[-1,0,-2.01],max:[1,3,-2]})
const blocked=sweep(world,a,b,[far])
assert.ok(blocked.fraction<.51&&blocked.bot===null)
assert.equal(sweep(world,a,b,[far,near]).bot,near)
world.remove('sheet')
assert.equal(sweep(world,a,b,[far]).bot,far)
const moving=drone(2,-2,-2)
assert.equal(sweep(world,a,b,[moving]).bot,moving)
assert.equal(sweep(world,a,b,[drone(.8,-2)]).fraction,1)
assert.ok(sweep(world,a,new V(0,-1,-2),[]).fraction<1)
result.unit={thinSurface:blocked.fraction,nearest:true,open:true,crossing:true,miss:true,floor:true}
await run(async(p,info)=>{
 await p.evaluate(()=>rf.inspect());await p.click('#play')
 const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)rf.step(1/60);return rf.state()},n)
 const snap=k=>p.screenshot({path:'proof/'+k+'.jpg',quality:94})
 await step(21)
 await p.keyboard.down('f');result.first=await step(1);await p.keyboard.up('f')
 assert.equal(result.first.shots,1);assert.equal(result.first.strikes,0);assert.equal(result.first.flying,1)
 await snap('flash')
 await step(22);result.wall=await step(4);await snap('wall')
 assert.equal(result.wall.shots,3);assert.equal(result.wall.hits,0);assert.ok(result.wall.sparks>0)
 const end=await step(21);assert.equal(end.strikes,3)
 result.spread=await p.evaluate(()=>rf.projectiles.contacts)
 assert.equal(new Set(result.spread.map(a=>JSON.stringify(a))).size,3)
 await p.evaluate(()=>{const dir=rf.bots[0].model.position.clone().sub(rf.cam.position);rf.look(Math.atan2(-dir.x,-dir.z),Math.atan2(dir.y,Math.hypot(dir.x,dir.z)))})
 await p.keyboard.press('f');result.release=await step(1)
 assert.equal(result.release.hits,0)
 result.drone=await step(13);await snap('impact')
 assert.ok(result.drone.hits>0&&result.drone.sparks>0)
 result.after=await step(29)
 assert.equal(result.after.shots,6);assert.equal(result.after.flying,0)
 assert.equal(result.after.lost,0)
 assert.equal(await p.evaluate(()=>rf.gl.getContext().getError()),0)
 console.log({first:result.first.flying,wall:end.strikes,hits:result.after.hits,shots:result.after.shots})
})
fs.writeFileSync('proof/collision.json',JSON.stringify(result,null,2))
