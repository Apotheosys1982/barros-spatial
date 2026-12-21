import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import * as h from '../src/habitat-layout.js'
for(let i=-1;i<12;i++){
 const a=h.defaults(i)
 assert.equal(h.validate(i,a),'')
 assert.deepEqual(h.readLayout(i,JSON.stringify({items:a,version:2})).map(m=>m.id),a.map(m=>m.id))
 assert.throws(()=>h.readLayout(i,'{"version":1,"items":[{}]}'))
 assert.ok(h.validate(i,a.concat({...a[0]})))
 if(i>=0){
  assert.ok(h.validate(i,a.concat(h.item('pad',0,3))))
  assert.ok(h.routes(a).length>=4)
 }
}
const bundle=(await build({stdin:{resolveDir:process.cwd(),contents:`
import {createHabitatForge} from './src/habitat-forge.js'
import * as T from 'three'
import {catalog} from './src/habitat-layout.js'
import {furnish,disposeDecor} from './src/habitat-studio.js'
const canvas=document.createElement('canvas');document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping
const camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.05,120)
camera.position.set(0,1.46,3.2);camera.lookAt(-.28,1.05,-1.46)
const hf=createHabitatForge({renderer,camera,scene:new T.Scene(),assets:{records:new Map()},canvas,signal:new AbortController().signal})
hf.enter(0)
const render=(night=0)=>{hf.update(.016,night);renderer.render(hf.scene,camera);return renderer.info.render.calls}
window.mock={hf,render,catalog,furnish,disposeDecor}
`},bundle:true,write:false,loader:{'.jpg':'dataurl'}})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:900,height:540}})
p.on('pageerror',e=>console.log('error',e.message))
p.on('console',e=>{if(e.type()==='error')console.log(e.text())})
await p.setContent('<body style="margin:0">')
await p.addScriptTag({content:bundle})
const info=await p.evaluate(async()=>{
 const {hf,render,catalog,furnish,disposeDecor}=mock
 const geo={},rooms=[]
 for(const kind in catalog){
  const m=furnish({kind,tint:1,level:.82,on:true,id:42})
  let count=0
  m.traverse(g=>{
   if(!g.isMesh)return
   count+=g.geometry.attributes.position.count/3
   for(const key of ['position','normal','uv'])if(!g.geometry.attributes[key].array.every(Number.isFinite))throw Error('Geometry '+kind)
  })
  geo[kind]=count;disposeDecor(m)
 }
 for(let i=0;i<12;i++){
  hf.enter(i)
  rooms.push([hf.roomName(i),hf.spots(i).length,hf.snapshot().items.length])
 }
 hf.enter(0);hf.open()
 const saved=hf.export()
 const x=hf.preview('chair',0,3),bad=hf.place(),v=hf.preview('lantern',2,1),add=hf.place(),u=hf.undo(),r=hf.redo(),reset=hf.reset(),loaded=hf.import(saved)
 hf.close();render()
 return {geo,rooms,x,bad,v,add,u,r,reset,loaded}
})
const shot=async(name,night=0)=>{
 console.log(name,await p.evaluate(n=>mock.render(n),night))
 await p.screenshot({path:'evidence/habitat-'+name+'.jpg',quality:88})
}
await shot('hero');await shot('lanterns',1)
await p.evaluate(()=>mock.hf.open());await shot('editor')
await p.evaluate(()=>{mock.hf.close();mock.hf.enter(9)});await shot('woodland')
console.log(info)
assert.ok(!info.x&&!info.bad&&info.v&&info.add&&info.r&&info.u&&info.reset&&info.loaded)
writeFileSync('evidence/habitat-qa.json',JSON.stringify(info,null,2))
}finally{await b.close()}
