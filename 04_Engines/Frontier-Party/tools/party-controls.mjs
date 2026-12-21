import * as T from 'three'
import assert from 'node:assert/strict'
import {createParty} from '../src/party.js'
import {makeSpritz} from '../src/party-art.js'
const camera=new T.PerspectiveCamera(52,1.76,.1,400)
const anchor=[0,5,0]
const party=createParty({camera,terrain:{heightAt:()=>0}})
const log=[]
const friends=['north','east','south','west'].map((id,i)=>({
 id,position:[9*Math.sin(i*Math.PI/2),0,-9*Math.cos(i*Math.PI/2)],
 react:from=>log.push([id,from])
}))
const frames=n=>{for(let i=0;i<n;i++)party.step(1/60,friends)}
assert(party.start(anchor,'perched'));frames(40)
assert.equal(party.snapshot().partner,'north')
for(let i=1;i<=4;i++){
 party.steer(Math.PI/2,0);frames(12)
 assert.equal(party.snapshot().partner,friends[i%4].id)
}
party.steer(.46,.27);frames(30)
assert(!party.snapshot().locked)
assert(party.launch());frames(90)
assert.equal(party.snapshot().points,0)
party.steer(-.46,-.27);frames(20)
assert(party.launch());frames(12)
assert(party.snapshot().drawing&&!party.snapshot().airborne)
frames(9);assert(party.snapshot().airborne)
party.steer(Math.PI/2,0);frames(70)
assert.deepEqual(log,[['north',anchor]])
assert.equal(party.snapshot().partner,'east')
assert(party.launch());frames(6);party.stop();frames(100)
assert.equal(log.length,1)
const art=makeSpritz(new T.Scene()),[stand,orb]=art.root.children,draws=[]
for(const ang of [0,.69,Math.PI/2,Math.PI,4.37]){
 const dir=new T.Vector3(Math.sin(ang),0,-Math.cos(ang)),side=dir.clone().cross(new T.Vector3(0,1,0))
 function pose(pull){
  art.frame({clock:0,launchAt:new T.Vector3(0,.34,0),aim:new T.Vector3(),dir,pull,beat:0,swatch:'#ffff00'})
  return orb.position.clone()
 }
 const rest=pose(0),draw=pose(1).sub(rest)
 assert(Math.abs(draw.dot(side))<1e-6&&draw.dot(dir)<-.38)
 assert(pose(0).distanceTo(rest)<1e-6)
 assert.equal(stand.position.length(),0)
 draws.push({heading:ang,back:-draw.dot(dir),side:draw.dot(side)})
}
console.log(JSON.stringify({passed:true,log,draws},null,2))
