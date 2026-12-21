// Offline 16-offset linear-light supersampling, using the shipping renderer.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {build} from 'esbuild'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({offline:true,viewport:{width:1920,height:1080}})
p.on('pageerror',console.error);p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,350))})
await p.goto(pathToFileURL(process.cwd()+'/Aether.html').href)
await p.waitForFunction(()=>window.rf,null,{timeout:45000})
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:"import * as T from 'three';window.tools3=T"},write:false,bundle:true,minify:true})
await p.addScriptTag({content:bundle.outputFiles[0].text})
const encoded=await p.evaluate(()=>{
 const T=tools3,{cam,scene,view,gl,freeze,mode,draw}=rf
 freeze();mode('walk');rf.s.door=0;rf.s.time=0;draw(0)
 cam.position.set(-6,1.22,13.78);cam.lookAt(-6,1.4,8);cam.fov=73;cam.updateProjectionMatrix()
 const w=1920,h=1080,acc=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false})
 const output=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const shader=new T.ShaderMaterial({uniforms:{tex:{value:view.target.texture}},transparent:true,blending:T.AdditiveBlending,depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:'uniform sampler2D tex;varying vec2 st;void main(){gl_FragColor=vec4(texture2D(tex,st).rgb/16.,1.);}'})
 output.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 gl.setRenderTarget(acc);gl.clear()
 for(let i=0;i<16;i++){
 cam.setViewOffset(w,h,(i%4-1.5)/4,(Math.floor(i/4)-1.5)/4,w,h)
 gl.setRenderTarget(view.target);gl.render(scene,cam)
 gl.setRenderTarget(acc);gl.autoClear=false;gl.render(output,ortho);gl.autoClear=true
 }
 shader.blending=T.NoBlending;shader.transparent=false;shader.uniforms.tex.value=acc.texture
 shader.fragmentShader=`uniform sampler2D tex;varying vec2 st;void main(){gl_FragColor=vec4(texture2D(tex,st).rgb*vec3(.91,1.,1.13),1.);
 // Retain hue near the upper shoulder before the single display transform.
 float peak=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));
 if(peak>1.5)gl_FragColor.rgb*=(1.5+2.35*(1.-exp((1.5-peak)/2.35)))/peak;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;shader.needsUpdate=true
 gl.setRenderTarget(null);gl.render(output,ortho)
 return gl.domElement.toDataURL().split(',')[1]
})
fs.writeFileSync('evidence/offline.png',Buffer.from(encoded,'base64'))
}finally{await b.close()}
