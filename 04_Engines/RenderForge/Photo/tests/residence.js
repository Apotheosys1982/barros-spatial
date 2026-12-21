import {offline} from './browser.js'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {digest,json} from '../core/ir.js'
import {PNG} from 'pngjs'
const result={files:{},compression:{},cases:[]},dir='proof/comparison/'
fs.mkdirSync(dir,{recursive:true})
const shots=['listing','glass','lawn','street','garden','living','kitchen','bath','bedroom','detail','porch','east']
for(const [id,file] of [['native','Arroyo.html'],['local','modular/index.html'],['compact','Arroyo-compact.html']]){
 await offline(async(p,meta)=>{
 const distance=async()=>{
  const notes=await p.evaluate((poses)=>{
   const {draw,scene,cam,pose,view,gl,s,grove,resources:r}=rf,g=gl.getContext()
   const read=()=>{draw();let a=new Uint8Array(g.drawingBufferWidth*g.drawingBufferHeight*4);g.readPixels(0,0,g.drawingBufferWidth,g.drawingBufferHeight,g.RGBA,g.UNSIGNED_BYTE,a);return a}
   const pairs=[]
   function compare(id){
    r.enabled=false;let a=read()
    r.enabled=true;let b=read(),max=0,n=0
    for(let k=0;k<a.length;k++){if(a[k]!==b[k])n++;max=Math.max(max,Math.abs(a[k]-b[k]))}
    pairs.push({id,n,max,...r.stats})
   }
   for(let k of poses){pose(k);compare(k)}
   for(let k=0;k<39;k+=.7){rf.tour(k);compare(k)}
   s.lookAhead=null;s.door=0
   // Advance an injected monotonic clock only for the dormant timeout test.
   const real=performance.now.bind(performance);let offset=0
   performance.now=()=>real()+offset
   cam.position.set(3.7,1.45,0);cam.lookAt(4.43,1.35,0);cam.fov=40;cam.updateProjectionMatrix()
   for(let i=0;i<24;i++){draw();offset+=200}
   const initial=grove.stats()
   offset+=60000;draw()
   const sleep=grove.stats(),policy={...r.stats}
   s.lookAhead=[8,0,4,0,0,0];draw()
   const prefetch=grove.stats()
   delete performance.now
   pose('street');compare('return')
   return {initial,policy,sleep,prefetch,errors:g.getError(),pairs}
  },shots)
  result.cases=notes
 }
 const stats=await p.evaluate(()=>({loads:rf.loads,blocks:rf.blocks.length,geometry:rf.resources.stats.geometry,mirror:rf.s.mirrorStats,grove:rf.grove.stats(),probes:rf.s.probeStats,mem:rf.gl.info.memory}))
 if(id==='native')await distance()
 const paths=id==='local'?fs.readdirSync('modular').map(p=>'modular/'+p):[file]
 const parts=paths.map(p=>({p,bytes:fs.statSync(p).size,hash:digest(p)}))
 result.files[id]={meta,stats,parts,total:parts.reduce((a,b)=>a+b.bytes,0)}
 for(const k of shots){
  const data=await p.evaluate(k=>{rf.s.lookAhead=null;rf.s.door=0;rf.pose(k);rf.draw();return rf.gl.domElement.toDataURL().split(',')[1]},k)
  const buf=Buffer.from(data,'base64'),f=dir+k+'.png'
  if(id==='native'){fs.writeFileSync(f,buf);continue}
  const a=PNG.sync.read(fs.readFileSync(f)).data,b=PNG.sync.read(buf).data
  let m=0,s=0,n=0,peak=0
  for(let i=0;i<a.length;i++)if(i%4!==3){let d=Math.abs(a[i]-b[i]);m+=d;s+=d*d;peak=Math.max(peak,d);n++}
  result.compression[id+'-'+k]={mae:m/n,peak,psnr:s?10*Math.log10(255**2*n/s):'exact'}
  if(k==='detail'||k==='bedroom')fs.writeFileSync(dir+k+'-'+id+'.png',buf)
 }
 },file,768)
 fs.writeFileSync('proof/resources.json',JSON.stringify(result,null,2))
}
assert.equal(result.cases.errors,0)
assert.equal(result.cases.sleep.state,'evicted')
assert(result.cases.prefetch.templates>0)
assert(result.cases.pairs.every(v=>!v.n))
assert(Object.entries(result.compression).filter(([k])=>k.startsWith('local')).every(([,v])=>!v.peak))
