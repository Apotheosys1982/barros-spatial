// Local terrain isolation. Production shaders, mesh and HDR backend.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
const spec=JSON.parse(fs.readFileSync('world.json'))
const shader=n=>fs.readFileSync(n+'.glsl','utf8').replace('#include "noise"',fs.readFileSync('noise.glsl','utf8')).replaceAll('OCTAVES',6)
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {alpine} from './alpine.js'
import {prepareInk} from './surface.js'
import {backend} from './hdr.js'
async function main(){
 await prepareInk()
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.045,950),view=backend(scene,cam),gl=view.gl,V=T.Vector3
 await alpine(scene)
 const sun=new T.DirectionalLight(0xffc18a,5.2),ambient=new T.HemisphereLight(0xffedde,0x736184,.53)
 sun.position.set(...SPEC.world.sun).normalize().multiplyScalar(55)
 scene.add(sun,ambient);scene.fog=new T.Fog(0xf7ac95,...SPEC.world.fog)
 const uniforms={night:{value:0},clock:{value:0},sun:{value:new V(...SPEC.world.sun).normalize()}}
 const surface=(g,fragmentShader)=>new T.Mesh(g,new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:'varying vec3 ray;void main(){ray=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(ray,1.);}',fragmentShader}))
 const sky=surface(new T.SphereGeometry(680,48,24),SKY)
 sky.renderOrder=-10
 const mist=surface(new T.PlaneGeometry(860,860).rotateX(-Math.PI/2),MIST)
 mist.material.transparent=true;mist.position.y=-24
 const capture=new T.WebGLCubeRenderTarget(256,{type:T.HalfFloatType}),cube=new T.CubeCamera(.1,900,capture),skyScene=new T.Scene()
 skyScene.add(sky);cube.update(gl,skyScene);scene.environment=capture.texture;scene.environmentIntensity=.32;scene.add(sky,mist)
 window.frame=(eye,tgt,fov)=>{
 cam.position.set(...eye);cam.lookAt(...tgt);cam.fov=fov;cam.updateProjectionMatrix()
 view.render();return gl.domElement.toDataURL('image/jpeg',.97).split(',')[1]
 }
}
main().catch(e=>console.error(e))
`},bundle:true,minify:true,write:false,loader:{'.png':'dataurl','.wasm':'binary'},define:{SPEC:JSON.stringify(spec),SKY:JSON.stringify(shader('sky')),MIST:JSON.stringify(shader('mist'))}})
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({offline:true,viewport:{width:1536,height:864}})
let failed=false
page.on('console',m=>{if(m.type()==='error'){failed=true;console.error(m.text())}})
page.on('pageerror',e=>{failed=true;console.error(e.message)})
await page.addScriptTag({content:outputFiles[0].text})
await page.waitForFunction(()=>window.frame!==undefined)
for(const [id,...args] of [
 ['hero',[0,1.55,17],[15,2,50],52],
 ['sun',[-8,1.52,15],[-112,3,43],49],
 ['shelf',[-15,0,17],[-6,-4,11],56],
 ['alternate',[-19,10,35],[0,4,6],54],
 ['fold',[0,1.45,17],[99,15,161],20],
 ['deposit',[-8,-.8,14],[-6.8,-2.5,11],53],
 ['uplift',[0,1.5,17],[123,11,75],55]
]){
 const data=await page.evaluate(args=>window.frame(...args),args)
 if(failed)throw Error('Preview shader error')
 fs.writeFileSync('surface/alpine/'+id+'.jpg',Buffer.from(data,'base64'))
}
}finally{await browser.close()}
