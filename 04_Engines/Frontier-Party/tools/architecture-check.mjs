import {strict as assert} from 'node:assert'
import fs from 'node:fs'
import * as T from 'three'
import {Activity,Leases,classify} from '../src/simulation-forge.js'
import {batchVilla,budget} from '../src/world-budget.js'
const phases=[],freed=[],flags={}
const a=new Activity('test',{time:0},Object.fromEntries(['registered','dormant','active','suspended','unloaded','preparing'].map(p=>[p,()=>phases.push(p)])))
a.advance(0,4)
for(let k=0;k<60;k++)a.state.time+=a.advance(1/60,3,1/15)
assert(Math.abs(a.state.time+a.debt-1)<1e-6)
const hiddenSteps=a.steps
a.state.time+=a.advance(1/60,0)
assert(Math.abs(a.state.time-61/60)<1e-6)
assert(a.advance(2,0)<=.16)
a.advance(0,4);a.unload();assert.throws(()=>a.advance(.01,0))
const pool=new Leases(1,x=>freed.push(x))
const f=pool.take(1,()=>1),g=pool.take(1,()=>null),h=pool.take(2,()=>2)
assert.equal(g.value,1);f.release();f.release();assert.deepEqual(freed,[])
g.release();assert.deepEqual(freed,[1]);h.release();pool.trim(0);assert.deepEqual(freed,[1,2])
let tier=2
const tiers=[21,22.1,25.6,26.1,23,22.1,21.9].map(d=>tier=classify(tier,d,false))
assert.deepEqual(tiers,[2,2,2,3,3,3,2])
const cam=new T.PerspectiveCamera(55,1,.1,120)
const b=budget(cam);b.start(null)
assert.equal(b.tier({},0,0,-46),1)
assert.equal(b.tier({},0,0,49),3)
assert.equal(b.tier({},0,0,12),2)
assert.equal(b.tier({},0,0,1),0)
const cross=[]
for(let z=30;z>=-35;z--)cross.push(b.tier({},0,0,z))
assert(cross.includes(0)&&cross.includes(1)&&cross.includes(2)&&cross.includes(3))
let model=new T.Group(),material=new T.MeshStandardMaterial(),inst=new T.BoxGeometry()
for(let i=0;i<10;i++){
 const obj=new T.Mesh(i<5?inst:new T.BoxGeometry(),i<5?material:newMaterial())
 function newMaterial(){return flags.mat??=new T.MeshBasicMaterial()}
 obj.position.set(i,0,0);model.add(obj)
}
const original=model.children.slice(),draw=batchVilla(model)
assert.equal(model.children.length,12)
draw(true);assert.equal(model.children.filter(o=>o.visible).length,2)
draw(false);assert(original.every(t=>t.visible))
original[9].visible=false;original[0].visible=false;draw(true)
assert.equal(model.children.filter(o=>o.visible).length,5)
draw(false);assert(!original[0].visible&&!original[9].visible)
original[9].visible=true;original[9].position.z=9;draw(true);assert(original[9].visible)
draw(false);assert(original[9].visible)
fs.writeFileSync('evidence/modules.json',JSON.stringify({phases,hiddenSteps,freed,tiers,cross,
 originalMeshes:10,submitted:2,isolated:5,restored:true,changedTransformFallback:true,passed:true},null,2))
