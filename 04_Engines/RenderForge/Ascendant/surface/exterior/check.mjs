// Unit sweep of the complete drum and carriage. Run with node surface/exterior/check.mjs
// in the edition root. The test substitutes shaderless CPU materials only.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
const code=await build({
 stdin:{contents:readFileSync('crown.js','utf8'),resolveDir:process.cwd()},
 format:'esm',bundle:true,write:false,
 plugins:[{name:'cpu',setup(p){
   p.onResolve({filter:/surface\.js$/},()=>({path:'ink',namespace:'stub'}))
   p.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:"import * as T from 'three';export const recipes={},finishInk=()=>new T.MeshStandardMaterial()",resolveDir:process.cwd()}))
 }}]
})
const {crown}=await import('data:text/javascript;base64,'+Buffer.from(code.outputFiles[0].contents).toString('base64'))
const scene=new T.Scene(),yaw=new T.Group();scene.add(yaw);crown(scene,yaw)
let verts=0,faces=0,degenerate=0,samples=0
const a=new T.Vector3(),b=a.clone(),c=b.clone()
scene.traverse(o=>{
 if(!o.isMesh)return
 o.material.side=T.DoubleSide
 const g=o.geometry,p=g.attributes.position
 for(const k of ['position','uv','normal'])assert(g.attributes[k].array.every(Number.isFinite))
 verts+=p.count;faces+=g.index.count/3
 for(let i=0;i<g.index.count;i+=3){
   a.fromBufferAttribute(p,g.index.getX(i));b.fromBufferAttribute(p,g.index.getX(i+1));c.fromBufferAttribute(p,g.index.getX(i+2))
   if(b.sub(a).cross(c.sub(a)).lengthSq()<1e-16)degenerate++
 }
})
const ray=new T.Raycaster(new T.Vector3(0,3.8,0))
for(let i=0;i<=24;i++){
 yaw.rotation.y=-3.14+i*6.28/24;scene.updateMatrixWorld()
 for(let j=0;j<=8;j++){
   const e=.33+j*(1.36-.33)/8
   ray.ray.direction.set(0,Math.sin(e),-Math.cos(e)).applyQuaternion(yaw.quaternion)
   const hits=ray.intersectObjects(scene.children,true)
   if(hits.length)throw Error(JSON.stringify([i,j,hits[0].point,hits[0].object.name]))
   samples++
 }
}
console.log({verts,faces,degenerate,samples})
assert.equal(degenerate,0)
