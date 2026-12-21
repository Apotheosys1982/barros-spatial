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

const hits=[]
for(let x of [-6,6])for(let i=0;i<64;i++){
 const a=Math.PI*(i/32+1/8),u=x+2.94*Math.cos(a),v=12+2.94*Math.sin(a)
 const hit=new T.Raycaster(new T.Vector3(u,1000,v),new T.Vector3(0,-1,0)).intersectObjects(scene.children)[0]
 hits.push({x:u,z:v,y:hit.point.y})
}
const bottom=-16.18,deepest=Math.min(...hits.map(i=>i.y))
console.log(JSON.stringify({bottom,deepest,hits}))
if(deepest<bottom)throw Error('pier perimeter')
