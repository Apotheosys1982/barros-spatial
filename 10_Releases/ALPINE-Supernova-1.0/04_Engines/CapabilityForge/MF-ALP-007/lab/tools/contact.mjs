import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {athlete} from '../src/athlete.js'
import {start,tick,reversal} from '../src/state.js'
import assert from 'node:assert/strict'
const buffer=readFileSync('control/D.glb')
// Numerical deformation check only. Skip the embedded browser material when running in Node.
const n=buffer.readUInt32LE(12), doc=JSON.parse(buffer.subarray(20,20+n))
assert(doc.images.length && doc.materials.some(m=>m.pbrMetallicRoughness?.baseColorTexture))
doc.materials=doc.materials.map(m=>({name:m.name}));delete doc.textures;delete doc.images
const clean=Buffer.from(JSON.stringify(doc))
assert(clean.length<=n)
buffer.fill(32,20,20+n);clean.copy(buffer,20)
const model=await athlete(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
import {replay} from '../src/ghost.js'
const lap=replay(JSON.parse(readFileSync('src/showcase.json')).lap)
const board=model.actors.find(o=>o.material.name==='Snowboard')
const jacket=model.actors.find(o=>o.material.name==='Jacket')
const tests={}
const v=new T.Vector3(),nearest=new T.Vector3(),axis=new T.Vector3(1,0,0)
const index=board.geometry.index
for(let t=1;t<lap.ticks;t++){
 const q=lap.at(t)
 if(q.grab!==1)continue
 const p=model.update(q)
 const hand=model.actors.find(o=>o.name===(q.grabbing==='Weddle'?'Left':'Right')+'_Glove')
 hand.skeleton.update();board.skeleton.update()
 const toUp=x=>x.clone().applyAxisAngle(axis,-Math.PI/2)
 const root=toUp(p.BoardRoot),across=toUp(p.RailB.clone().sub(p.RailA)).normalize()
 const along=toUp(p.Nose.clone().sub(p.Tail)).normalize(),height=across.clone().cross(along)
 function local(o,i){
  o.getVertexPosition(i,v).sub(root)
  return new T.Vector3(v.dot(across),v.dot(along),v.dot(height))
 }
 // Select the lowest finger-side glove vertex close to the toe rail, then measure
 // against actual skinned deck triangles, separately from the nominal plane tests.
 let best=Infinity,point
 for(let i=0;i<hand.geometry.attributes.position.count;i++){
  const a=local(hand,i),r=Math.hypot(a.x-.132,a.z-.012)
  if(r<best){point=a;best=r}
 }
 const verts=Array.from({length:board.geometry.attributes.position.count},(_,i)=>local(board,i))
 let min=Infinity
 for(let i=0;i<index.count;i+=3){
  const a=verts[index.getX(i)],b=verts[index.getX(i+1)],c=verts[index.getX(i+2)]
  new T.Triangle(a,b,c).closestPointToPoint(point,nearest)
  min=Math.min(min,point.distanceTo(nearest))
 }
 const d=tests[q.rampId]??={name:q.grabbing,turns:q.turns,n:0,maxGap:0,minY:1,maxY:-1,hem:0}
 d.maxGap=Math.max(d.maxGap,min);d.minY=Math.min(d.minY,point.y);d.maxY=Math.max(d.maxY,point.y);d.n++
 d.hem=Math.max(d.hem,jacket.morphTargetInfluences[0])
}
console.log(tests)
writeFileSync('proof/contact.json',JSON.stringify(tests,null,2))
assert(tests[2].name==='Weddle'&&tests[2].turns===2&&tests[2].n>45)
for(const d of Object.values(tests))assert(d.hem>0&&d.minY>-.27&&d.maxY<.27&&d.maxGap<.02)
