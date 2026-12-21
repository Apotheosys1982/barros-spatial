// Isolated mesh check. Material definitions remain the responsibility of the browser pass.
import * as T from "three"
import fs from "node:fs"
import {build} from "esbuild"
const result=await build({entryPoints:['interior.js'],format:'esm',bundle:true,write:false,platform:'node',packages:'external',
 plugins:[{name:'mesh',setup(b){b.onResolve({filter:/^\.\/surface\.js$/},()=>({path:'neutral',namespace:'mesh'}));b.onLoad({filter:/.*/,namespace:'mesh'},()=>({resolveDir:process.cwd(),contents:'import * as T from "three";export function finishInk(){return new T.MeshStandardMaterial()}' }))}}]})
const tmp=new URL('transient.mjs',import.meta.url)
fs.writeFileSync(tmp,result.outputFiles[0].contents)
const {interior}=await import(tmp)
fs.unlinkSync(tmp)
const scene=new T.Scene(),boxes=[]
const animate=interior(scene,(...args)=>boxes.push(args))
scene.updateMatrixWorld(true)
const info={boxes,groups:[],triangles:0,minArea:Infinity,badNormals:0}
for(const o of scene.children)if(o.isGroup){
 const box=new T.Box3().setFromObject(o)
 info.groups.push([o.name,box.min.toArray(),box.max.toArray()])
 o.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,{position:p,normal:n,uv}=g.attributes
  if(![p,n,uv].every(x=>x.array.every(Number.isFinite)))throw Error('attributes')
  for(let i=0;i<n.count;i++)if(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)>1e-4)info.badNormals++
  const tri=new T.Triangle()
  for(let i=0;i<(g.index?.count??p.count);i+=3){
   ;[tri.a,tri.b,tri.c].forEach((v,j)=>v.fromBufferAttribute(p,g.index?.getX(i+j)??(i+j)))
   info.minArea=Math.min(info.minArea,tri.getArea())
   info.triangles++
  }
 })
}
animate({lights:false})
animate({lights:true})
console.log(JSON.stringify(info,null,2))
if(info.badNormals||info.minArea<=0)throw Error('invalid mesh')
