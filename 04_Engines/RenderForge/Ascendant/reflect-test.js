import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:1440,height:864},offline:true})
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-512))})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
 await p.waitForFunction(()=>window.rf,null,{timeout:60000})
 await p.evaluate(()=>{rf.freeze();rf.mode('walk');rf.s.time=0;rf.draw(0)})
 const results=[]
 for(const [name,eye,aim] of [['glass',[-8,1.48,16.76],[-5.2,1.82,13.84]],['glassEast',[2.72,1.46,16.4],[7.84,1.25,13.6]],['material',[-6.4,.82,12.56],[-5.96,.37,11.21]],['instrument',[3.8,1.42,1.6],[6.55,.79,0]]]){
  const result=await p.evaluate(({name,eye,aim})=>{
   const {cam,view,gl,scene}=rf
   const affected=new Map(),ids=new Set()
   const collect=o=>{
    const m=o.material
    if(m?.envMap&&!affected.has(m)){
     if(name==='material'){const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;o.material=c;ids.add(c.envMap.id);affected.set(c,{map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,roughness:m.roughness});return}
     ids.add(m.envMap.id)
     affected.set(m,{envMapIntensity:m.envMapIntensity,roughness:m.roughness,normalMap:m.normalMap,map:m.map,roughnessMap:m.roughnessMap})
    }
   }
   if(name.startsWith('glass'))scene.getObjectsByProperty('name','glazing').forEach(g=>g.traverse(o=>{if(o.material?.transparent)collect(o)}))
   else scene.getObjectByName(name==='material'?'table':'console').traverse(collect)
   cam.position.set(...eye);cam.lookAt(...aim);cam.fov=51;cam.updateProjectionMatrix()
   const ctx=gl.getContext(),w=ctx.drawingBufferWidth,h=ctx.drawingBufferHeight
   function sample(){
    view.render()
    const pixels=new Uint8Array(w*h*4)
    ctx.readPixels(0,0,w,h,ctx.RGBA,ctx.UNSIGNED_BYTE,pixels)
    return [pixels,gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]]
   }
   const [a,on]=sample()
   for(const [m] of affected){
    if(name==='material'){m.map=m.normalMap=m.roughnessMap=null;m.roughness=.87;m.needsUpdate=true}
    else m.envMapIntensity=0
   }
   const [b,off]=sample()
   for(const [m,s] of affected){Object.assign(m,s);m.needsUpdate=true}
   let pixels=0,max=0
   for(let i=0;i<a.length;i+=4){
    let diff=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])))
    max=Math.max(max,diff);if(diff>=3)pixels++
   }
   return {name,eye,aim,on,off,pixels,max,w,h,ids:[...ids],materials:affected.size,err:ctx.getError()}
  },{name,eye,aim})
  for(let k of ['on','off']){
   fs.writeFileSync('evidence/'+name+'-'+k+'.jpg',Buffer.from(result[k],'base64'));delete result[k]
  }
  results.push(result);console.log(result)
 }
 fs.writeFileSync('evidence/reflections.json',JSON.stringify({results,errors},null,2))
 assert(!errors.length&&results.every(t=>t.pixels>0&&t.err===0)&&new Set(results.flatMap(t=>t.ids)).size>=3)
}finally{await b.close()}
