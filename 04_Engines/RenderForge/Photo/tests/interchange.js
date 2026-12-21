import {offline,inject} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {PNG} from 'pngjs'
import {encodeToKTX2} from 'ktx2-encoder'
import {digest} from '../core/ir.js'
function compare(a,b){
 let s=0,m=0,n=0
 assert.equal(a.length,b.length)
 for(let i=0;i<a.length;i++)if(i%4!==3){let d=a[i]-b[i];s+=d*d;m+=Math.abs(d);n++}
 return {mae:m/n,psnr:10*Math.log10(255*255*n/s)}
}
const path='proof/interop/'
fs.mkdirSync(path,{recursive:true})
const result={},put=()=>fs.writeFileSync(path+'report.json',JSON.stringify(result,null,2))
await offline(async(p,run)=>{
 result.run=run
 await inject(p,`
 import * as T from 'three'
 import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
 import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
 window.io={T,GLTFExporter,GLTFLoader}`)
 let {glb,oak,before,after}=await p.evaluate(async()=>{
 const {T,GLTFExporter,GLTFLoader}=io
 const part=rf.scene.getObjectByName('windows').clone(true)
 const measure=o=>{
 let uv=0,normals=0,positions=0,indices=0,materials=[],nodes=0
 o.traverse(m=>{if(m.isMesh){
 nodes++;uv+=m.geometry.attributes.uv.count;normals+=m.geometry.attributes.normal.count;positions+=m.geometry.attributes.position.count;indices+=m.geometry.index?.count||m.geometry.attributes.position.count
 materials.push(m.material.name)
 }})
 return {uv,normals,positions,indices,nodes,materials:materials.sort(),box:new T.Box3().setFromObject(o).getSize(new T.Vector3()).toArray()}
 }
 // Keep metric geometry, normals, UVs, names, transforms, factors and extras. No shader baking.
 part.traverse(m=>{if(m.isMesh){const prev=m.material
 const mat=new T.MeshStandardMaterial({color:prev.color.getHex(),roughness:rf.spec.materials[prev.name]?.[1]??prev.roughness,metalness:rf.spec.materials[prev.name]?.[2]??prev.metalness,transparent:prev.transparent,opacity:prev.opacity,side:prev.side})
 mat.name=prev.name;m.material=mat}})
 const bytes=await new GLTFExporter().parseAsync(part,{binary:true})
 const scene=(await new GLTFLoader().parseAsync(bytes,'')).scene
 const reader=new FileReader()
 const glb=await new Promise(r=>{reader.onload=()=>r(reader.result.split(',')[1]);reader.readAsDataURL(new Blob([bytes]))})
 let oak;rf.scene.traverse(o=>{if(!oak&&o.material?.name==='oak')oak=o.material.map.image.toDataURL().split(',')[1]})
 return {glb,oak,before:measure(part),after:measure(scene)}
 })
 fs.writeFileSync(path+'windows.glb',Buffer.from(glb,'base64'))
 result.glTF={before,after,bytes:fs.statSync(path+'windows.glb').size};put();assert.deepEqual(before,after)
 let original=Buffer.from(oak,'base64')
 const {width,height,data}=PNG.sync.read(original)
 const begin=performance.now()
 const cached=process.argv.includes('--reuse');const compressed=cached?fs.readFileSync(path+'oak.ktx2'):await encodeToKTX2(original,{isUASTC:true,isPerceptual:true,isSetKTX2SRGBTransferFunc:true,generateMipmap:true,imageDecoder:async()=>({data:new Uint8Array(data),width,height})})
 const enc=cached?JSON.parse(fs.readFileSync(path+'report.prev')).basis.encodeMS:performance.now()-begin
 fs.writeFileSync(path+'oak.ktx2',compressed)
 const base='node_modules/three/examples/jsm/libs/basis/basis_transcoder.'
 await p.addScriptTag({path:base+'js'})
 const {decoded,stats}=await p.evaluate(async([wasm,bytes])=>{
 const raw=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0))
 const mod=await BASIS({wasmBinary:raw(wasm)})
 mod.initializeBasis()
 const file=new mod.KTX2File(raw(bytes))
 if(!file.isValid()||!file.startTranscoding())throw Error('invalid KTX')
 const w=file.getWidth(),h=file.getHeight(),levels=file.getLevels(),x=rf.gl.getContext(),ext=x.getExtension('WEBGL_compressed_texture_astc')
 const stats={w,h,levels,astc:!!ext,bytes:0,uncompressed:0,gpu:[]}
 const out=(k,i)=>{
 const a=new Uint8Array(file.getImageTranscodedSizeInBytes(i,0,0,k))
 if(!file.transcodeImage(a,i,0,0,k,0,-1,-1))throw Error('transcode failed')
 return a}
 let decoded='',data=out(13,0)
 for(let i=0;i<data.length;i+=24576)decoded+=btoa(String.fromCharCode(...data.subarray(i,i+24576)))
 let tex=x.createTexture();x.bindTexture(x.TEXTURE_2D,tex)
 for(let i=0;i<levels;i++){
 const a=out(10,i),u=Math.max(1,w>>i),v=Math.max(1,h>>i)
 stats.bytes+=a.length;stats.uncompressed+=u*v*4
 if(ext){x.compressedTexImage2D(x.TEXTURE_2D,i,ext.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR,u,v,0,a);stats.gpu.push(x.getError())}
 }
 x.deleteTexture(tex);file.close();file.delete()
 return {decoded,stats}
 },[fs.readFileSync(base+'wasm').toString('base64'),Buffer.from(compressed).toString('base64')])
 const dst=Buffer.from(decoded,'base64')
 result.basis={...stats,png:original.length,ktx:compressed.length,encodeMS:enc,...compare(data,dst)}
 for(let [tag,frame] of [['oak-uastc',dst],['oak-original',data]]){
 let patch=new PNG({width:384,height:240})
 PNG.bitblt({data:frame,width,height},patch,140,210,384,240,0,0);fs.writeFileSync(path+tag+'.png',PNG.sync.write(patch))
 }
 put()
 assert(stats.gpu.every(e=>!e))
})
