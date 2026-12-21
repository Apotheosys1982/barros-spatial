import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const bundle=(await build({stdin:{resolveDir:process.cwd(),contents:`
import {createHabitatForge} from './src/habitat-forge.js'
import * as T from 'three'
import {createCabin} from './src/cabin.js'
import {createCollisionWorld} from '../MotionForge/collision.js'
import {FrontierGroundMaterialLibrary} from './src/frontier-materials.js'
window.ready=(async()=>{
const canvas=document.createElement('canvas');document.body.append(canvas)
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping
const camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.05,120)
const scene=new T.Scene()
const {model,behavior}=createCabin({modern:true,backDoor:true})
await FrontierGroundMaterialLibrary(model)
const group=new T.Group();group.add(model);scene.add(group,new T.HemisphereLight('#fff2da','#ffffdd',2.17))
group.updateMatrixWorld(true)
const navigation={solids:createCollisionWorld({heightAt:()=>0,size:[100,100]}),critterPosition:()=>[0,.14,3.4]}
behavior.attach(navigation,'frontier-cabin')
const hf=createHabitatForge({renderer,camera,scene,navigation,assets:{records:new Map([['frontier-cabin',{group}]])},canvas,signal:new AbortController().signal})
const render=()=>{hf.update(.016);renderer.render(hf.scene,camera)}
window.v={hf,navigation,render,model}
render();hf.open();render()
})()
`},bundle:true,write:false,loader:{'.jpg':'dataurl','.glb':'binary'}})).outputFiles[0].text
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1000,height:600}})
p.on('pageerror',e=>console.log('error',e.message))
await p.route('http://localhost:9967/test',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}*{box-sizing:border-box}</style><body></body>'}))
const load=async()=>{await p.goto('http://localhost:9967/test');await p.addScriptTag({content:bundle});await p.evaluate(()=>ready)}
await load()
const info=await p.evaluate(()=>{
 const {hf,navigation:n,model,render}=v
 const first=model.getObjectByName('Lounge coffee table')
 const solid=first.userData.habitatSolid
 const has=(x,z)=>n.solids.contacts(x,.17,z,.32,.06).some(s=>s.id===solid||s.solid?.id===solid)
 const old=has(1.55,3.18),selected=hf.select('table'),moved=hf.move(1.22,2.28),placed=hf.place(),newHit=has(1.22,2.28),cleared=!has(1.55,3.18)
 const invalid=!hf.preview('sofa',-2.2,.33)&&!hf.place()
 hf.cancel();hf.preview('lantern',1.24,3.1);const lamp=hf.place()
 render()
 return {old,selected,moved,placed,newHit,cleared,invalid,lamp,x:first.position.x}
})
console.log(info)
await p.screenshot({path:'evidence/habitat-villa.jpg'})
await load()
const report=await p.evaluate(()=>{
 const {hf,model}=v
 const persisted=model.getObjectByName('Lounge coffee table').position.x===1.2
 const saved=hf.export()
 hf.close();hf.enter(0);hf.open()
 const issue=hf.snapshot().items.find(p=>p.kind==='lamp')
 hf.switchLight(issue.id);hf.setBrightness(issue.id,.34)
 const light=hf.snapshot().items.find(p=>p.id===issue.id).level
 hf.reset();hf.close();hf.leave();hf.open()
 const separate=hf.export()===saved
 const moved=hf.select('table')&&hf.rotate()&&hf.place()
 const removed=hf.select('table')&&hf.remove()&&!model.getObjectByName('Lounge coffee table').visible
 const undid=hf.undo()&&model.getObjectByName('Lounge coffee table').visible
 const recovered=hf.import(saved)&&!hf.import('{"version":5}')&&hf.export()===saved
 return {persisted,light,separate,moved,removed,undid,recovered}
})
console.log(report)
assert.ok(Object.values(info).every(Boolean)&&Object.values(report).every(Boolean))
writeFileSync('evidence/habitat-villa.json',JSON.stringify({info,report},null,2))
}finally{await b.close()}
