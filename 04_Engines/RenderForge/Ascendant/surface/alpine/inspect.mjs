// Run from Ascendant. Exercise the production geometry with no DOM or GPU.
import * as T from 'three'
import fs from 'node:fs'
import {build} from 'esbuild'
const result=await build({entryPoints:['alpine.js'],format:'esm',bundle:true,write:false,platform:'node',target:'node22',packages:'external',loader:{'.wasm':'binary'},
 plugins:[{name:'mapstub',setup(b){
   b.onResolve({filter:/^\.\/surface\.js$/},()=>({path:'matstub',namespace:'stub'}))
   b.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export function finishInk(){return {map:{},normalMap:{},roughnessMap:{}}}'}))
 }}]})
const tmp=new URL('transient.mjs',import.meta.url)
fs.writeFileSync(tmp,result.outputFiles[0].contents)
const {alpine}=await import(tmp)
fs.unlinkSync(tmp)
const scene=new T.Scene()
const {geometry:g}=await alpine(scene)
const {position:p,normal:n}=g.attributes
const corners=new T.Triangle()
const report={vertices:p.count,triangles:g.index.count/3,nearest:{},minArea:Infinity,peak:-Infinity,low:Infinity,badNormals:0,flipped:0}
for(const attr of Object.values(g.attributes))if(!attr.array.every(Number.isFinite))throw Error('Non-finite mesh attribute')
for(let i=0;i<p.count;i++){
 report.peak=Math.max(report.peak,p.getY(i));report.low=Math.min(report.low,p.getY(i))
 if(Math.abs(new T.Vector3().fromBufferAttribute(n,i).length()-1)>1e-4)report.badNormals++
}
for(let i=0;i<g.index.count;i+=3){
 ;[corners.a,corners.b,corners.c].forEach((v,j)=>v.fromBufferAttribute(p,g.index.getX(i+j)))
 report.minArea=Math.min(report.minArea,corners.getArea())
 if(corners.getNormal(new T.Vector3()).y<=0)report.flipped++
}
for(const [x,z] of [[-6,12],[6,12],[8,0],[-8,0],[0,8],[0,-8],[0,16],[0,19]]){
 const hit=new T.Raycaster(new T.Vector3(x,1000,z),new T.Vector3(0,-1,0)).intersectObjects(scene.children)[0]
 report.nearest[[x,z]]=hit.point.y
}
console.log(JSON.stringify(report,null,2))
if(report.badNormals||report.flipped||report.minArea<=0||[report.nearest['-6,12'],report.nearest['6,12']].some(y=>y< -7.5||y> -5))throw Error('terrain integrity')
