import {offline} from './browser.js'
import fs from 'node:fs'
await offline(async(p,build)=>{
 for(const id of ['street','glass','listing']){
 const d=await p.evaluate(id=>{
  const {cam,s,gl,scene}=rf,m=scene.getObjectByName('windows').children.find(o=>o.material.name==='glass').material
  rf.pose(id);s.dynamicFacade=true
  let shader
  const old=m.onBeforeCompile,oldK=m.customProgramCacheKey
  m.onBeforeCompile=function(h){
    old(h)
    shader=h
    const check='outgoingLight=mix(local,outgoingLight,.055)*R/(R+loss);'
    if(!h.fragmentShader.includes(check))throw Error('hook')
    h.fragmentShader=h.fragmentShader.replace(check,'outgoingLight=local;diffuseColor.a=1.;')
  }
  m.customProgramCacheKey=()=>'isolate-'+id;m.needsUpdate=true
  rf.draw()
  const q=shader.uniforms
  m.onBeforeCompile=old;m.customProgramCacheKey=oldK;m.needsUpdate=true
  return {live:q.facadeLive.value,facade:s.facadeStats,transform:q.facadeProject.value.toArray(),m:m.name,url:gl.domElement.toDataURL('image/jpeg',.97).split(',')[1]}
 },id)
 fs.writeFileSync('proof/reflect-'+id+'.jpg',Buffer.from(d.url,'base64'));delete d.url
 console.log(id,d)
 }
},process.argv[2]||'Arroyo.html',1280)
