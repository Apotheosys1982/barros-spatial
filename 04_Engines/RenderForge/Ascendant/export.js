import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1280,height:720}})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:30000})
const meta=await p.evaluate(()=>{
 const {scene,draw,freeze,s}=rf;freeze();s.time=0;s.door=0;s.open=false;draw(0);scene.updateMatrixWorld(true)
 const lights=[],materials=[],triangles=[],cache=new Map()
 function factor(map){
 if(!map)return [1,1,1]
 if(cache.has(map))return cache.get(map)
 let img=map.image,data=img.data
 if(!data&&!img.getContext){const c=document.createElement('canvas');c.width=img.width;c.height=img.height;c.getContext('2d').drawImage(img,0,0);img=c}
 if(!data){const ctx=img.getContext('2d');data=ctx.getImageData(0,0,img.width,img.height).data}
 const avg=[0,0,0];let n=0
 for(let i=0;i<data.length;i+=4*17){for(let k=0;k<3;k++)avg[k]+=Math.pow(data[i+k]/255,2.2);n++}
 const v=avg.map(x=>x/n);cache.set(map,v);return v
 }
 scene.traverse(o=>{
 if(o.isPointLight||o.isSpotLight||o.isDirectionalLight){
 let type=o.isDirectionalLight?0:o.isSpotLight?2:1
 const v=o.getWorldPosition(o.position.clone())
 if(!type)v.normalize()
 lights.push([type,...v.toArray(),...o.color.toArray().map(x=>x*o.intensity),o.distance||0,o.decay||0,...(type===2?o.target.getWorldPosition(o.position.clone()).sub(v).normalize().toArray():[0,0,0]),o.angle||0,o.penumbra||0])
 }
 if(!o.isMesh||o.material.transparent||!o.material.color||o.name==='Meridian Range'||o.userData.noBake||o.isInstancedMesh)return
 const m=o.material,g=o.geometry,a=g.attributes.position,n=g.attributes.normal
 if(!n)return
 const f=factor(m.map),color=m.color.toArray().map((v,j)=>v*f[j]*(1-(m.metalness||0)*(m.metalnessMap?factor(m.metalnessMap)[2]**(1/2.2):1)))
 const em=m.isMeshBasicMaterial?m.color.toArray():m.emissive?.toArray().map(x=>x*m.emissiveIntensity)||[0,0,0]
 const start=triangles.length
 const dest=o.position.clone(),normal=o.position.clone(),verts=new Float32Array(a.count*3)
 for(let i=0;i<a.count;i++)dest.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray(verts,i*3)
 for(let i=0;i<(g.index?.count||a.count);i+=3){
 const j=i=>g.index?g.index.getX(i):i,A=j(i)*3,B=j(i+1)*3,C=j(i+2)*3
 if(Math.max(verts[A+1],verts[B+1],verts[C+1])<-.25||Math.min(verts[A],verts[B],verts[C])>2||Math.max(verts[A+2],verts[B+2],verts[C+2])<4)continue
 for(let id of [A,B,C])triangles.push(verts[id],verts[id+1],verts[id+2])
 normal.fromBufferAttribute(n,A/3).transformDirection(o.matrixWorld)
 triangles.push(...normal.toArray(),...color,...em)
 }
 if(triangles.length>start)materials.push({group:o.parent.name,triangles:(triangles.length-start)/18,color,em,roughness:m.roughness})
 })
 window.out=new Uint8Array(new Float32Array([...lights.flat(),...triangles]).buffer)
 return {lights,materials,bytes:out.length,count:triangles.length/18}
})
const file=p.waitForEvent('download')
await p.evaluate(()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([out]));a.download='geometry.bin';a.click()
})
await (await file).saveAs('geometry.bin')
if(fs.statSync('geometry.bin').size!==meta.bytes)throw Error('short export')
fs.writeFileSync('scene.json',JSON.stringify(meta,null,2))
console.log(meta.count,meta.lights.length)
}finally{await b.close()}
