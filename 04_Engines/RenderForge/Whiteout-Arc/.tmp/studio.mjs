import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const js=await build({stdin:{contents:`import * as T from 'three';import {makeView} from './flow.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
r.setSize(1280,720);document.body.appendChild(r.domElement)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,16/9,.01,3)
scene.background=new T.Color(0x92aabb)
makeView().then(h=>{scene.add(h);window.pose=p=>{
h.pose(0,0,0,36,16/9,0,Math.max(p,0),'yard',Math.max(-p,0));r.render(scene,cam)
return [...h.getObjectByName('Wrist').children,h.getObjectByName('Throw sleeve'),h.getObjectByName('Left palm')].map(o=>{const g=o.geometry;g.computeBoundingBox();return {bounds:g.boundingBox,vertices:g.attributes.position.count,finite:['position','uv','normal'].every(k=>g.attributes[k].array.every(Number.isFinite))}})
}})`,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.webp':'dataurl'}})
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('console',m=>console.log(m.text().slice(0,250)));await p.setContent('<body style="margin:0">');await p.addScriptTag({content:js.outputFiles[0].text})
await p.waitForFunction(()=>!!window.pose)
for(const [file,t] of Object.entries({rest:0,carry:-.218,load:-.29,back:-.37,rise:-.438,peak:-.51,pass:-.54,empty:-.563,leave:-.581,turn:-.599,roll:-.617,drop:-.635,low:-.653,end:-.689,normal:-.78})){
const report=await p.evaluate(t=>pose(t),t)
if(report.some(e=>!e.finite))throw Error('nonfinite')
fs.writeFileSync('arc/mesh.json',JSON.stringify(report));await p.screenshot({path:'proof/recheck/'+file+'.jpg',quality:95})
}
}finally{await b.close()}
