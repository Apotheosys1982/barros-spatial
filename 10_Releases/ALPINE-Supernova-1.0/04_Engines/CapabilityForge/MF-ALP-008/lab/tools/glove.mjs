import {chromium} from 'playwright-core'
import {build} from 'esbuild'
const c=await chromium.launch({channel:'chrome'})
const page=await c.newPage({viewport:{width:900,height:480}})
page.on('console',m=>console.log(m.text()))
const js=(await build({stdin:{contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import bytes from './control/D.glb'
window.run=async()=>{
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer,'')
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(900,480);document.body.style.margin='0';document.body.append(r.domElement)
r.setClearColor(0xaaaaaa)
const g=new T.Scene(), cam=new T.OrthographicCamera(-.54,.54,.288,-.288,.01,5)
cam.position.z=1
g.add(new T.AmbientLight(0xffffff,2.4))
const l=new T.DirectionalLight(0xffffff,2);l.position.set(1,1,3);g.add(l)
for(const [row,side] of ['Left','Right'].entries()){
 const glove=scene.getObjectByName(side+'_Glove')
 const geo=glove.geometry.clone()
 const j=glove.skeleton.bones.findIndex(b=>b.name===side+'Elbow')
 geo.applyMatrix4(glove.bindMatrix).applyMatrix4(glove.skeleton.boneInverses[j])
 geo.computeBoundingBox()
 console.log(JSON.stringify(geo.boundingBox))
 for(let i=0;i<4;i++){
 const o=new T.Mesh(geo,glove.material)
 o.rotation.y=-Math.PI*i/2
 o.position.set(-.4+.267*i,-.205-.28*row,0);g.add(o)
 }
}
r.render(g,cam)
}`,resolveDir:process.cwd()},bundle:true,loader:{'.glb':'binary'},write:false})).outputFiles[0].text
await page.addScriptTag({content:js})
await page.evaluate(()=>run());await page.screenshot({path:'../proof/glove-basis.png'});await c.close()
