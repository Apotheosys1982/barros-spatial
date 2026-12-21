// Deterministic mesh and camera clearance audit. Shaderless control materials only.
import * as T from 'three'
import {garden} from '../../src/garden.js'
import fs from 'node:fs'
const scene=new T.Scene(),boxes=[]
garden({scene,tag(name){const g=new T.Group();g.name=name;scene.add(g);return g},block:(...a)=>boxes.push(a),mat(name,c=0xffffff){const m=new T.MeshStandardMaterial({color:c});m.name=name;m.userData.span=1;return m}})
const report={meshes:0,triangles:0,nonunit:0,degenerate:0,unmapped:0,bounds:{},boxes:boxes.length}
const triangle=new T.Triangle()
scene.traverse(o=>{
 if(o.isGroup)report.bounds[o.name]=new T.Box3().setFromObject(o,true)
 if(!o.isMesh)return
 let g=o.geometry
 if(g.index)g=g.toNonIndexed()
 report.meshes++
 report.triangles+=g.attributes.position.count/3*(o.count||1)
 for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error('nonfinite')
 if(!g.attributes.uv)report.unmapped++
 for(let i=0;i<g.attributes.position.count;i+=3){
 for(let j=0;j<3;j++){
 const p=[triangle.a,triangle.b,triangle.c][j]
 if(Math.abs(p.fromBufferAttribute(g.attributes.normal,i+j).length()-1)>1e-4)report.nonunit++
 p.fromBufferAttribute(g.attributes.position,i+j)
 }
 if(triangle.getArea()<1e-10)report.degenerate++
 }
})
const conflicts=[]
for(let [x,z,w,d,r=0] of boxes)if(z+d*.5>5.39&&Math.abs(x)-Math.hypot(w,d)/2<.99)conflicts.push([x,z,w,d])
report.centerlineBlocked=conflicts
console.log(JSON.stringify(report,null,2))
if(conflicts.length||report.nonunit||report.degenerate||report.unmapped)throw Error('Review garden')
