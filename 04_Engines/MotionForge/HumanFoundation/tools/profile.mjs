import {open} from './open.mjs'
import {build} from '../../../WorldForge/node_modules/esbuild/lib/main.js'
import fs from 'node:fs'
import {resolve,basename} from 'node:path'
const old=await build({stdin:{contents:"import {renderer} from './ink.js';import {poses,evaluate} from './motion.js';window.original={ink:renderer(),poses,evaluate}",resolveDir:resolve('src')},bundle:true,minify:true,write:false,nodePaths:[resolve('../../WorldForge/node_modules')],loader:{'.glsl':'text'},plugins:[{name:'c01',setup(b){b.onLoad({filter:/\/(anatomy|motion|ink|poses)\.js$/},a=>({contents:fs.readFileSync('proof/pre-C02/'+basename(a.path),'utf8'),resolveDir:resolve('src')}))}}]})
await open(async p=>{
 await p.addScriptTag({content:old.outputFiles[0].text})
 for(let i=0;i<2;i++){
 const data=await p.evaluate(i=>{
  const {ink,poses,evaluate}=i?foundation:original,s=evaluate(poses[44]),c=foundation.canvas(420,370)
  ink.draw(c.getContext('2d'),s,1,{span:.31,ctr:s.nodes.LeftWrist.p.clone().add(s.nodes.LeftWrist.p.clone().set(0,.067,.053)),yaw:-90,tilt:0},420,370)
  return c.toDataURL()
 },i)
 fs.writeFileSync('proof/'+(i?'Fingers':'pre-C02')+'/Profile.png',Buffer.from(data.split(',')[1],'base64'))
 }
})
