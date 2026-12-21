import {offline} from './browser.js'
import {digest} from '../core/ir.js'
import {Store} from '../core/cache.js'
import {gzipSync,gunzipSync} from 'node:zlib'
import {PNG} from 'pngjs'
import fs from 'node:fs'
import * as T from 'three'
import assert from 'node:assert/strict'
const store=new Store('.cache'),extract=digest('tests/captures.js')
await offline(async(p,build)=>{
 const {hash,chrome}=build
 const list=await p.evaluate(()=>{
 const result={garden:rf.scene.environment}
 for(let id of ['living','bath','bedroom'])rf.scene.getObjectByName(id).traverse(o=>{if(o.material?.envMap)result[id]=o.material.envMap})
 const maps={}
 rf.scene.traverse(o=>{let m=o.material;if(m?.userData.ink)maps[m.userData.ink]=m})
 window.grab=(id,face)=>{
 const g=rf.gl.getContext(),texture=rf.gl.properties.get(result[id]).__webglTexture
 if(!texture)throw Error('missing texture '+id)
 const fb=g.createFramebuffer(),prev=g.getParameter(g.READ_FRAMEBUFFER_BINDING)
 try{
 g.bindFramebuffer(g.READ_FRAMEBUFFER,fb)
 g.framebufferTexture2D(g.READ_FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_CUBE_MAP_POSITIVE_X+face,texture,0)
 if(g.checkFramebufferStatus(g.READ_FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('incomplete cube')
 const p=new Float32Array(256*256*4)
 g.readPixels(0,0,256,256,g.RGBA,g.FLOAT,p)
 if(g.getError()||!p.some((x,i)=>i%4!==3&&x>0))throw Error('cube unreadable '+id)
 const half=new Uint16Array(p.length),bits=new Uint32Array(p.buffer)
 for(let j=0;j<bits.length;j++){
 const k=bits[j],e=((k>>>23)&255)-112
 if(!Number.isFinite(p[j]))throw Error('nonfinite radiance')
 half[j]=((k>>>16)&32768)|(e<=0?Math.round(Math.abs(p[j])*16777216):(e<<10)|((k>>>13)&1023))
 }
 return base64(new Uint8Array(half.buffer))
 }finally{g.bindFramebuffer(g.READ_FRAMEBUFFER,prev);g.deleteFramebuffer(fb)}
 }
 function base64(a){let b='';for(let j=0;j<a.length;j+=24576)b+=btoa(String.fromCharCode(...a.subarray(j,j+24576)));return b}
 window.readMap=id=>{
 const m=maps[id],a=m.map.image
 return [a.toDataURL().split(',')[1],...([m.normalMap,m.roughnessMap].map(t=>base64(t.image.data)))]
 }
 return {rooms:Object.keys(result),finishes:Object.keys(maps)}
 })
 assert.equal(list.rooms.length,4)
 for(const id of list.rooms){
 const capture=()=>store.get('cube-'+id,{hash,chrome,extract},async()=>{
 const faces=[]
 for(let f=0;f<6;f++)faces.push(Buffer.from(await p.evaluate(([id,f])=>window.grab(id,f),[id,f]),'base64'))
 return gzipSync(Buffer.concat(faces),{level:1})
 })
 const a=await capture()
 assert.equal(a.hash,(await capture()).hash)
 const data=gunzipSync(a.buf),image=new PNG({width:768,height:512})
 assert.equal(data.length,6*256*256*8)
 for(let f=0;f<6;f++)for(let y=0;y<256;y++)for(let x=0;x<256;x++){
 const src=8*(x+(f*256+255-y)*256),dst=4*(x+f%3*256+(y+(f>2?256:0))*768)
 for(let c=0;c<3;c++){
 let l=T.DataUtils.fromHalfFloat(data.readUInt16LE(src+2*c));assert(Number.isFinite(l))
 image.data[dst+c]=Math.round(255*Math.pow(Math.max(0,l)/(1+Math.max(0,l)),1/2.2))
 }
 image.data[dst+3]=255
 }
 fs.writeFileSync('proof/cube-'+id+'.png',PNG.sync.write(image))
 }
 for(const id of ['oak','boucle']){
 const cache=()=>store.get('hero-packed-'+id,{hash,chrome,extract},async()=>{
 const maps=await p.evaluate(id=>window.readMap(id),id)
 return gzipSync(Buffer.from(JSON.stringify(maps)),{level:1})
 })
 assert.equal((await cache()).hash,(await cache()).hash)
 }
 fs.writeFileSync('proof/captures.json',JSON.stringify({build,list,steps:store.log},null,2))
},'Solace-V2.html',640)
