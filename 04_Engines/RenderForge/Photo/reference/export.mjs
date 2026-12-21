// Canonical geometry + material snapshot taken from the running Chrome scene.
// The output stream stores typed arrays, aligned to four bytes. Matrices are Three column-major.
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const destination=process.env.REF_HOME||'.scratch'
fs.mkdirSync(destination,{recursive:true})
const [width,height]=[+(process.env.WIDTH||960),+(process.env.HEIGHT||540)]
const source=path.resolve(process.env.SOURCE||'../Arroyo.html')
const sha=f=>createHash('sha256').update(fs.readFileSync(f)).digest('hex')
const before=sha(source)
const cameras=JSON.parse(fs.readFileSync(process.env.CAMERAS||'../cameras.json'))
const views=process.argv.slice(2)
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width,height},offline:true,acceptDownloads:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.goto(pathToFileURL(source).href)
 await p.waitForFunction(()=>window.rf,null,{timeout:60000})

 const condition=JSON.parse(process.env.CONDITION||'{}')
 await p.evaluate(({door=0,sunFactor=1,sunOnly=false})=>{
   rf.freeze();rf.grove?.setMode("mesh");if(rf.resources)rf.resources.enabled=false
   rf.scene.traverse(o=>{if(o.isDirectionalLight)o.intensity*=sunFactor;else if(sunOnly&&o.isLight)o.intensity=0})
   rf.s.time=0;rf.s.door=door;rf.s.gi=1;rf.s.open=door===1
   rf.gl.shadowMap.needsUpdate=true;rf.draw?.()
 },condition)
 const shots=views.length?views:['street','living']
 const cams=[]
 for(const n of shots){
   const camera=cameras.find(([id])=>id===n)
   if(!camera||!/^[a-zA-Z0-9_-]+$/.test(n))throw Error('Unknown camera '+n)
   const {png,raw,...details}=await p.evaluate(([id,pos,aim,fov])=>{
     const {scene,cam,gl,view,s}=rf
     
     cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix()
     const beforeMirror=s.mirrorFrames||0
     if(rf.draw)rf.draw();else view.render(s)
     let ctx=gl.getContext()
     const bytes=new Uint16Array(ctx.drawingBufferWidth*ctx.drawingBufferHeight*4)
     gl.readRenderTargetPixels(view.target,0,0,ctx.drawingBufferWidth,ctx.drawingBufferHeight,bytes)
     let raw='',u=new Uint8Array(bytes.buffer)
     for(let i=0;i<u.length;i+=0x6000)raw+=btoa(String.fromCharCode(...u.subarray(i,i+0x6000)))
     return {raw,id,pos,aim,fov,clear:rf.clear?.(pos[0],pos[2]),facade:s.facadeStats,mirrorRenders:(s.mirrorFrames||0)-beforeMirror,near:cam.near,far:cam.far,matrix:cam.matrixWorld.toArray(),projection:cam.projectionMatrix.toArray(),exposure:gl.toneMappingExposure,width:ctx.drawingBufferWidth,height:ctx.drawingBufferHeight,png:gl.domElement.toDataURL('image/png').split(',')[1],error:ctx.getError()}
   },camera)
   if(details.width!==width||details.height!==height||details.error)throw Error('Framebuffer mismatch')
   fs.writeFileSync((process.env.SHOT_PREFIX||'')+n+'-rt.png',Buffer.from(png,'base64'))
   fs.writeFileSync(path.join(destination,n+'.f16'),Buffer.from(raw,'base64'))
   cams.push(details)
 }
 if(process.env.RENDER_ONLY) {
   console.log('Replicated framebuffer only');process.exitCode=0
 } else {
 const file=p.waitForEvent('download',{timeout:120000})
 const meta=await p.evaluate(()=>{
  const {scene}=rf
  scene.updateMatrixWorld(true)
  const meshes=[],materials=[],textures=[],lights=[],skip=[],geometries=[],chunks=[]
  const mIDs=new Map(),gIDs=new Map(),tIDs=new Map()
  let bytes=0
  function add(a){
    const index=bytes;chunks.push(a);bytes+=a.byteLength
    if(bytes%4){chunks.push(new Uint8Array(4-bytes%4));bytes+=4-bytes%4}
    return [index,a.length]
  }
  function texture(t){
    if(!t)return null
    const img=t.image
    if(!img?.width||!img.height||t.isRenderTargetTexture)return null
    if(!tIDs.has(img)){
      const {width:w,height:h}=img
      let data=img.data
      if(!data){
        const c=document.createElement('canvas');c.width=w;c.height=h
        const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
        data=ctx.getImageData(0,0,w,h).data
      }
      if(data.BYTES_PER_ELEMENT!==1)return null
      tIDs.set(img,textures.push({w,h,data:add(data)})-1)
    }
    if(t.matrixAutoUpdate)t.updateMatrix()
    return {image:tIDs.get(img),transform:t.matrix.toArray(),space:t.colorSpace,flip:t.flipY,wrapS:t.wrapS,wrapT:t.wrapT}
  }
  function material(m){
    if(!mIDs.has(m)){
      const map={name:m.name,type:m.type,color:m.color.toArray(),metal:m.metalness||0,rough:m.roughness??.65,normalScale:m.normalScale?.toArray(),sheen:m.sheen||0,anisotropy:m.anisotropy||0,emission:m.emissive?.clone().multiplyScalar(m.emissiveIntensity||0).toArray(),opacity:m.transparent?m.opacity:1,transmission:m.transmission||0,ior:m.ior,alphaTest:m.alphaTest,side:m.side}
      for(const k of ['map','normalMap','roughnessMap','metalnessMap'])map[k]=texture(m[k])
      mIDs.set(m,materials.push(map)-1)
    }
    return mIDs.get(m)
  }
  function geom(g){
    if(!gIDs.has(g)){
      const data={}
      for(const k of ['position','normal','uv','color']){
        const a=g.attributes[k]
        if(!a)continue
        const z=new Float32Array(a.count*a.itemSize)
        for(let i=0;i<a.count;i++)for(let j=0;j<a.itemSize;j++)z[i*a.itemSize+j]=a.getComponent(i,j)
        data[k]=add(z)
      }
      if(g.index)data.index=add(new Uint32Array(g.index.array))
      gIDs.set(g,geometries.push(data)-1)
    }
    return gIDs.get(g)
  }
  scene.traverseVisible(o=>{
    if(o.isLight){
      const v=o.position.clone()
      lights.push({type:o.type,color:o.color.toArray(),intensity:o.intensity,pos:o.getWorldPosition(v).toArray(),aim:o.target?.getWorldPosition(v).toArray(),angle:o.angle,decay:o.decay,distance:o.distance,ground:o.groundColor?.toArray()})
      return
    }
    if(!o.isMesh)return
    const g=o.geometry
    const batches=Array.isArray(o.material)?g.groups:[{materialIndex:0,start:0,count:g.index?.count??g.attributes.position.count}]
    const matrix=o.matrixWorld.clone(),color=o.instanceColor?scene.background?.isColor?scene.background.clone():o.material.color.clone():null
    for(const batch of batches){
      const m=Array.isArray(o.material)?o.material[batch.materialIndex]:o.material
      if(o.name==='Sky'||!m?.color||m.visible===false||m.opacity===0){
        skip.push([o.name,m?.type]);continue
      }
      const list=[]
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
        if(o.isInstancedMesh){o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)}
        if(color)o.getColorAt(i,color)
        list.push([matrix.toArray(),color?.toArray()])
      }
      meshes.push({assembly:o.userData?.assembly||o.parent?.name,id:o.userData?.stableId||o.userData?.id||[o.parent?.name,o.name,meshes.length].join('/'),name:o.name,parent:o.parent?.name,geo:geom(g),material:material(m),batch,list})
    }
  })
  if(bytes>146000000)throw Error('Snapshot exceeds local staging budget')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks));a.download='canonical.bin';a.click()
  return {meshes,materials,textures,geometries,lights,grove:rf.grove?.stats().mode,incident:rf.spec?.lighting,skip,bytes}
 })
 const binary=path.join(destination,'canonical.bin')
 const downloaded=await file
 try {fs.renameSync(await downloaded.path(),binary)} catch(e){if(e.code!=='EXDEV')throw e;await downloaded.saveAs(binary)}
 if(before!==sha(source))throw Error('Build changed mid-export. Please rerun.')
 if(errors.length)throw Error(errors.join(','))
 const record={condition,sourceHash:before,geometryHash:sha(path.join(destination,'canonical.bin')),cameras:cams,...meta}
 fs.writeFileSync(process.env.SNAPSHOT||'snapshot.json',JSON.stringify(record))
 console.log('Exported',meta.meshes.length,meta.materials.length,meta.textures.length,meta.bytes,'bytes',meta.skip.slice(0,5))
}}finally{await b.close()}
