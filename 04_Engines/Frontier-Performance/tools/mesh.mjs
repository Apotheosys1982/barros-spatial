import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const src=`
import * as T from 'three'
import {makeSpringDeck} from './src/bounce-art.js'
import {makeSpritz} from './src/party-art.js'
import {buildCourt} from './src/sports-art.js'
import {sportsMotion} from './src/sports-motion.js'
import {inspectRoom} from './src/habitat-studio.js'
function inspect(root){
 let mesh=0,vertices=0
 root.traverse(o=>{
  if(!o.geometry)return
  mesh++
  const g=o.geometry,p=g.attributes.position
  vertices+=p.count
  for(const a of Object.values(g.attributes))if(!a.array.every(Number.isFinite))throw Error(o.name)
  if(g.index&&!g.index.array.every(i=>i<p.count))throw Error('index')
  g.computeBoundingSphere()
  if(!Number.isFinite(g.boundingSphere.radius))throw Error('bounds')
 })
 if(!mesh)throw Error('empty model')
 return {mesh,vertices}
}
window.verify=()=>{
 let scene=new T.Scene(),res={}
 makeSpringDeck(scene,[0,.69,0],{heightAt:()=>0});res.deck=inspect(scene)
 scene.clear();makeSpritz(scene);res.party=inspect(scene)
 scene.clear();buildCourt(scene,.14,sportsMotion([],()=>{}))(0);res.court=inspect(scene)
 for(let i=0;i<12;i++){let m=inspectRoom(i);res[i]=inspect(m.scene);m.dispose()}
 return res
}`
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage()
 const bundle=await build({stdin:{contents:src,resolveDir:process.cwd()},loader:{'.jpg':'dataurl'},bundle:true,write:false})
 await p.addScriptTag({content:bundle.outputFiles[0].text})
 const result=await p.evaluate(()=>window.verify())
 fs.writeFileSync('art/mesh.json',JSON.stringify(result,null,2));console.log(result)
}finally{await b.close()}
