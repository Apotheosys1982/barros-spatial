import {ids,browser,write} from './bridge.mjs'
import fs from 'node:fs'
const results={}
const code=`
import {renderer,camera,load,studio} from './recipes/view.js'
import * as T from 'three'
const r=renderer()
window.audit=async (id,files)=>{
 const [a,b]=await Promise.all(files.map(load))
 const scenes=[studio(a,a),studio(b,a)],shots={}
 for(const [name,y,h,t,zoom] of [['front',0,0,.15,1],['side',-1.34,.12,.45,1],['detail',-.25,.14,.62,2.05]]){
  const w=690,H=510
  r.setSize(w,H);r.setClearColor(0xebe8df,1)
  const cam=camera(id,w/H,y,h,zoom),c=document.createElement('canvas')
  c.width=2*w;c.height=H;const ctx=c.getContext('2d')
  for(const [i,s] of scenes.entries()){
   ;[a,b][i].pose(t);r.render(s,cam)
   ctx.drawImage(r.domElement,w*i,0)
  }
  shots[name]=c.toDataURL('image/jpeg',.95)
 }
 const samples=[]
 if(id==='cat'){
  for(let i=0;i<30;i++){
   const t=i/30
   a.pose(t);b.pose(t)
   let max=0,n=0,sq=0
   a.root.traverse(o=>{
    const other=b.root.getObjectByName(o.name)
    if(!other?.isBone)return
    const err=o.getWorldPosition(new T.Vector3()).distanceTo(other.getWorldPosition(new T.Vector3()))
    max=Math.max(max,err);n++;sq+=err*err
   })
   const bounds=[a,b].map(m=>new T.Box3().setFromObject(m.root,true))
   samples.push({t,n,max,rms:Math.sqrt(sq/n),bounds:bounds.map(b=>[...b.min.toArray(),...b.max.toArray()])})
  }
 }
 return {base:a.stats,trial:b.stats,samples,shots}
}`
await browser(code,async(p,inject)=>{
 await inject()
 for(const id of ids){
 const files=['base','trial'].map(d=>'data:model/gltf-binary;base64,'+fs.readFileSync(d+'/'+id+'.glb').toString('base64'))
 const {shots,...row}=await p.evaluate(([id,files])=>audit(id,files),[id,files])
 for(const [key,url] of Object.entries(shots))write('proof/'+id+'-'+key+'.jpg',url)
 results[id]=row
 console.log(id,row.base.tris,row.trial.tris,row.trial.bones,row.samples[0]?.max)
 }
})
fs.writeFileSync('proof/geometry.json',JSON.stringify(results,null,2))
