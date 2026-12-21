import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const js=await build({stdin:{contents:`import * as T from 'three'
import {setup} from './render.js'
import {custodian} from './ice/custodian.js'
setup().then(({scene,cam,view,m,gl})=>{
 document.body.appendChild(gl.domElement)
 scene.fog=null;scene.background=new T.Color(0x162538)
 const unit=custodian(scene,m);unit.root.position.set(0,4,0)
 const key=new T.DirectionalLight(0xfff0d2,2.2);key.position.set(4,9,5);scene.add(key)
 let vertices=0,bad=0,degenerate=0
 unit.root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry,attr=g.attributes
 vertices+=attr.position.count
 for(const name of ['position','normal','uv'])if(!attr[name]||!attr[name].array.every(Number.isFinite))bad++
 const ab=new T.Vector3(),ac=new T.Vector3(),a=new T.Vector3()
 for(let j=0;j<(g.index?.count||attr.position.count);j+=3){
 const at=(v,i)=>v.fromBufferAttribute(attr.position,g.index?g.index.getX(i):i)
 at(a,j);at(ab,j+1).sub(a);at(ac,j+2).sub(a)
 if(ab.cross(ac).lengthSq()<1e-16)degenerate++
 }
 })
 window.show=([x,y,z,t])=>{
 unit.pose(t,1,0,true)
 cam.fov=68;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(0,4,0);view.render()
 return {bad,vertices,degenerate,bounds:new T.Box3().setFromObject(unit.root,true),gl:gl.getContext().getError()}
 }
})`,resolveDir:process.cwd()},write:false,bundle:true,loader:{'.webp':'dataurl','.bin':'binary'}})
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1400,height:900}})
 p.on('pageerror',e=>console.error(e.message))
 await p.setContent('<style>body{margin:0}</style>');await p.addScriptTag({content:js.outputFiles[0].text});await p.waitForFunction(()=>!!window.show)
 const results={}
 for(const [id,v] of Object.entries({hero:[0,4,6,1],angle:[4,5,5,2],detail:[.5,4.3,2.7,1],far:[0,4,22,1]})){
 results[id]=await p.evaluate(v=>show(v),v)
 await p.screenshot({path:'ice/'+id+'.jpg',quality:94})
 }
 fs.writeFileSync('ice/mesh.json',JSON.stringify(results,null,2))
}finally{await b.close()}
