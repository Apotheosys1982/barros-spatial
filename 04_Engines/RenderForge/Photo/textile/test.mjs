// Run from Ceiling. Captures the actual offline HTML. Approach is sampled on a
// fixed path, never used for timing. Frame cost uses separate unrecorded frames.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {offline,inject} from '../tests/browser.js'
const baseline=process.argv.includes('--baseline')
const file=process.argv.slice(2).find(s=>!s.startsWith('--'))||(baseline?'../V2/Continuity.html':'Solstice.html')
const dir='textile/'+(baseline?'continuity':'solstice')+'/'
fs.mkdirSync(dir,{recursive:true})
await offline(async(p,build)=>{
 await inject(p,"import {Raycaster} from 'three';window.ray=new Raycaster()")
 const report=await p.evaluate(async ({video})=>{
   const {gl,scene,cam}=rf,C=gl.getContext(),canvas=gl.domElement
   function point(pos,aim,fov=40){
     cam.position.fromArray(pos);cam.lookAt(...aim);cam.fov=fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   }
   function rayHit(){
     ray.setFromCamera({x:0,y:0},cam)
     const hit=ray.intersectObjects(scene.children,true).find(e=>e.object.isMesh&&e.object.visible&&!e.object.material.transparent)
     const m=hit.object.material
     return {object:hit.object.name,ink:m.userData.ink,tint:m.color.getHexString(),distance:hit.distance,world:hit.point.toArray(),sheen:m.sheen||0}
   }
   const photos={},hits={},frame=()=>canvas.toDataURL('image/jpeg',.96).split(',')[1]
   function shoot(label,...pose){
     point(...pose);rf.draw();hits[label]=rayHit();photos[label]=frame()
   }
   rf.s.door=0;rf.draw()
   const pillow=[-3.6,.7,.62],normal=[-3.45,.74,.64]
   shoot('bedroom',[1.71,1.42,2.36],[3.13,.55,1.06],55)
   shoot('hem',[1.46,.42,1.25],[2.52,.54,1.02],47)
   shoot('room',[-.59,1.46,2.06],[-3.58,.65,1.1],51)
   shoot('pad',[-2.88,.685,.611],[-3.91,.525,.77],39)
   shoot('linen',normal,pillow,34)
   shoot('grazing',[-3.50,.73,.96],pillow,33)
   shoot('boucle',[-3.465,.614,1.054],[-3.53,.474,1.057],34)
   const cloth={},maps={}
   scene.traverse(o=>{
     const m=o.material
     if(!o.isMesh||!['linen','boucle','cane'].includes(m?.userData?.ink))return
     const k=m.userData.ink,g=o.geometry,geo=Object.values(g.attributes).reduce((a,b)=>a+b.array.byteLength,g.index?.array.byteLength||0)
     cloth[k]??={triangles:0,geometryBytes:0}
     cloth[k].triangles+=(g.index?.count||g.attributes.position.count)/3*(o.count||1)
     cloth[k].geometryBytes+=geo
     for(const t of [m.map,m.normalMap,m.roughnessMap]){
       const w=t.image.width,h=t.image.height
       let bytes=0
       for(let j=0;j<=Math.floor(Math.log2(Math.max(w,h)));j++)bytes+=Math.max(1,w>>j)*Math.max(1,h>>j)*4
       maps[t.name]={w,h,nominalRGBA8mips:bytes,anisotropy:t.anisotropy,span:m.userData.span}
     }
   })
   // Fixed path. The view translates 0.08 mm per sample in the local garden
   // axis. Temporal second difference includes actual parallax and texture
   // motion. Use L1, not merely an isolated maximum or a screenshot.
   function drift(label,eye,aim,step){
      const W=128,H=80,rgba=new Uint8Array(W*H*4),stats=[]
      let prev,older
      for(let i=0;i<32;i++){
        const offset=p=>[p[0],p[1],p[2]+(i-15.5)*step]
        point(offset(eye),offset(aim),37);rf.draw()
        C.readPixels((canvas.width-W)>>1,(canvas.height-H)>>1,W,H,C.RGBA,C.UNSIGNED_BYTE,rgba)
        const Y=new Float32Array(W*H)
        let mean=0,delta=0,acceleration=0,spikes=0
        for(let j=0;j<Y.length;j++){
          const y=Y[j]=.2126*rgba[4*j]+.7152*rgba[4*j+1]+.0722*rgba[4*j+2]
          mean+=y
          if(i>1){
           const dv=Math.abs(y-2*prev[j]+older[j])
           acceleration+=dv;delta+=Math.abs(y-prev[j]);spikes+=dv>10
          }
        }
        older=prev;prev=Y
        if(i>1)stats.push([mean,delta,acceleration,spikes])
      }
      const [mean,MAD,secondDifference,eventsOver10]=stats[0].map((_,j)=>stats.reduce((sum,row)=>sum+row[j],0)/(W*H*stats.length))
      return {label,step,mean,MAD,secondDifference,eventsOver10}
   }
   const motion=[drift('olive',normal,pillow,.00008),drift('wool',[-3.465,.614,1.054],[-3.53,.474,1.057],.00008),drift('olive-far',[-2.88,.685,.611],[-3.91,.525,.77],.0004)]
   const movie=[]
   if(video)for(let i=0;i<96;i++){
      let u=i/95;u=u*u*(3-2*u)
      const t=(Math.pow(.042,u)-.042)/.958
      const eye=normal.map((x,j)=>x+t*([-.59,1.46,2.06][j]-x))
      point(eye,pillow,34+17*t);rf.draw();movie.push(frame())
   }
   // Submission probe. WebGL finish is not a reliable GPU fence in browsers.
   const costs=[]
   for(let batch=0;batch<4;batch++){
     const eyes=[normal,[-3.465,.614,1.054]],aims=[pillow,[-3.53,.474,1.057]]
     point(eyes[batch%2],aims[batch%2],37)
     rf.draw();C.finish()
     const samples=[]
     for(let j=0;j<8;j++){
       cam.position.z+=.00008;const begin=performance.now()
       rf.draw();C.finish();samples.push(performance.now()-begin)
     }
     costs.push(samples)
   }
   // Move a separate fixture around the pillow, leaving the prebake untouched.
   // This intentionally isolates direct angular response from room transport.
   const key=scene.children.find(o=>o.isPointLight).clone()
   key.color.set(0xfff9ef);key.intensity=.58;key.distance=1.75
   scene.add(key)
   for(let a of [-68,0,68]){
     const t=a*Math.PI/180
     key.position.set(pillow[0]+.55*Math.cos(t),pillow[1]+.06,pillow[2]+.55*Math.sin(t))
     shoot('key'+a,normal,pillow,34)
   }
   const response={}
   if(video){
     // Same-geometry optical ablations under the positive rake, including a
     // frozen-map case. Readback forces completion but adds synchronization cost.
     const m=ray.intersectObjects(scene.children,true).find(e=>e.object.isMesh&&e.object.visible&&!e.object.material.transparent).object.material
     const saved={sheen:m.sheen,n:m.normalScale.clone()}
     const a=new Uint8Array(4*128*80)
     let reference
     for(const [label,gain,amp] of [['full',1,1],['no-sheen',0,1],['flat',0,0],['restored',1,1]]){
       m.sheen=saved.sheen*gain;m.normalScale.copy(saved.n).multiplyScalar(amp)
       m.needsUpdate=true
       shoot('rake-'+label,normal,pillow,34)
       C.readPixels((canvas.width-128)>>1,(canvas.height-80)>>1,128,80,C.RGBA,C.UNSIGNED_BYTE,a)
       reference??=a.slice()
       let sum=0,diff=0
       for(let j=0;j<a.length;j+=4){
         sum+=a[j+1];diff+=Math.abs(a[j+1]-reference[j+1])
       }
       const synchronizedMs=[]
       for(let j=0;j<5;j++){
         const start=performance.now();rf.draw()
         C.readPixels(canvas.width>>1,canvas.height>>1,1,1,C.RGBA,C.UNSIGNED_BYTE,a)
         synchronizedMs.push(performance.now()-start)
       }
       response[label]={meanG:sum/(128*80),deltaG:diff/(128*80),synchronizedMs}
     }
   }
   scene.remove(key)
   return {response,cloth,maps,frameSize:[canvas.width,canvas.height],costs,hits,motion,photos,movie,error:C.getError()}
 },{video:!baseline})
 const {photos,movie,...metrics}=report
 for(const [k,v] of Object.entries(photos))fs.writeFileSync(dir+k+'.jpg',Buffer.from(v,'base64'))
 if(movie.length){
  const r=spawnSync('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-r','24','-i','-','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',dir+'approach.mp4'],{input:Buffer.concat(movie.map(a=>Buffer.from(a,'base64')))})
  if(r.status!==0)throw Error(String(r.stderr||r.error))
 }
 fs.writeFileSync(dir+'report.json',JSON.stringify({build,...metrics},null,2))
 console.log(build,metrics.motion,Object.fromEntries(Object.entries(metrics.hits).map(([k,v])=>[k,v.ink+' '+v.tint])))
 assert.equal(metrics.error,0)
 assert.equal(metrics.hits.pad.ink,'linen')
 assert.equal(metrics.hits.linen.tint,'80804a')
 assert.equal(metrics.hits.boucle.ink,'boucle')
},file,640)
