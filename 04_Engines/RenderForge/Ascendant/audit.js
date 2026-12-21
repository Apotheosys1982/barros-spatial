import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'}),errors=[]
const old=process.argv.includes('--old'),name=old?'zenith':'ascendant',report={name,errors,frames:[]}
try{
 const p=await b.newPage({offline:true,viewport:{width:1280,height:720},deviceScaleFactor:1})
 await p.addInitScript(()=>{
 const proto=WebGL2RenderingContext.prototype;window.alloc=new Set()
 for(const method of ['texStorage2D','texStorage3D','renderbufferStorage','renderbufferStorageMultisample']){
 const orig=proto[method];proto[method]=function(...args){alloc.add([method,...args].join(','));return orig.apply(this,args)}
 }
 window.samples=new Set()
const prior=proto.bindFramebuffer
proto.bindFramebuffer=function(t,f){const v=prior.call(this,t,f);if(t!==this.READ_FRAMEBUFFER&&f&&this.checkFramebufferStatus(t)===this.FRAMEBUFFER_COMPLETE)samples.add(this.getParameter(this.SAMPLES));return v}
window.passes=new Set()
 const vp=proto.viewport;proto.viewport=function(x,y,w,h){passes.add([w,h].join('x'));return vp.call(this,x,y,w,h)}
 })
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 p.on('pageerror',e=>errors.push(e.message.slice(0,500)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,600))})
 await p.goto(pathToFileURL(process.cwd()+(old?'/../Zenith':'')+'/Aether.html').href)
 await p.waitForFunction(()=>window.rf,null,{timeout:45000})
 await p.evaluate(()=>{
 const {freeze,mode,scene,cam,draw,gl}=rf;freeze();mode('walk');rf.s.door=0;rf.s.time=0;draw(0)
 cam.position.set(-6,1.22,13.78);cam.lookAt(-6,1.4,8);cam.fov=73;cam.updateProjectionMatrix()
 window.rerender=()=>rf.view.render(rf.s)
 window.canvas=gl.domElement
 for(const el of document.querySelectorAll('nav,section,aside'))el.hidden=true
 })
 for(const [w,h,ratio] of [[1280,720,1],[1920,1080,1],[2560,1440,1],[3840,2160,1],[1280,720,2]]){
 const client=await p.context().newCDPSession(p)
 await p.evaluate(()=>{alloc.clear();passes.clear()})
 await client.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:ratio,mobile:false})
 await p.evaluate(()=>{dispatchEvent(new Event('resize'));rerender()})
 const frame=await p.evaluate(()=>{
 const {gl,scene,view}=rf,ctx=gl.getContext(),target=view.target
 const ms=()=>ctx.getParameter(ctx.SAMPLES)
 const def=ms();if(target)gl.setRenderTarget(target);const active=ms();gl.setRenderTarget(null)
 const mats=new Set(),textures=new Set()
 scene.traverse(o=>{const m=o.material;if(!m)return;mats.add(m.type);for(const t of [m.map,m.bumpMap,m.normalMap,m.roughnessMap])if(t)textures.add([t.image?.width,t.image?.height,t.colorSpace,t.minFilter,t.magFilter,t.generateMipmaps,t.anisotropy].join('/'))})
 const programs=gl.info.programs.filter(q=>ctx.getUniformLocation(q.program,'lightTransport')!==null)
 const bindings=programs.map(q=>Object.fromEntries(['lightTransport'].map(k=>[k,ctx.getUniform(q.program,ctx.getUniformLocation(q.program,k))])))
 return {css:[innerWidth,innerHeight],dpr:devicePixelRatio,buffer:[ctx.drawingBufferWidth,ctx.drawingBufferHeight],scale:ctx.drawingBufferWidth/(innerWidth*devicePixelRatio),boundFboSamples:[...samples],samples:[def,active],target:target&&[target.width,target.height,target.texture.type],viewports:[...passes],allocations:[...alloc],bindings,exposure:gl.toneMappingExposure,textures:[...textures],materials:[...mats],memory:performance.memory?.usedJSHeapSize,glError:ctx.getError()}
 })
 report.frames.push(frame)
 console.log(name,w,ratio,frame.buffer,frame.samples,frame.glError,frame.bindings.length)
 const save=async label=>{
 const data=await p.evaluate(()=>{rerender();return canvas.toDataURL('image/png').split(',')[1]})
 fs.writeFileSync('evidence/'+label+'.png',Buffer.from(data,'base64'))
 }
 if(ratio===1)await save(name+w)
 if(!old&&w===1920){
 for(const [key,out] of [['g','no-bounce'],['g','bounce'],['b','bounce-only'],['b',null],['o','no-ao'],['o',null],['i','atlas'],['i','probes'],['i','ao'],['i',null]]){
 await p.keyboard.press(key);if(out)await save(out)
 }
 await p.evaluate(()=>{rf.cam.position.set(-6.44,1.07,11.57);rf.cam.lookAt(-7.68,.52,12.06);rf.cam.fov=55;rf.cam.updateProjectionMatrix()})
 await save('seat-on');await p.keyboard.press('g');await save('seat-off');await p.keyboard.press('g')
 await p.evaluate(()=>{rf.cam.position.set(-6,1.22,13.78);rf.cam.lookAt(-6,1.4,8);rf.cam.fov=73;rf.cam.updateProjectionMatrix()})
 }
 await client.detach()
 }
 if(errors.length)throw Error(errors[0])
}finally{fs.writeFileSync('evidence/'+name+'.json',JSON.stringify(report,null,2));await b.close()}
