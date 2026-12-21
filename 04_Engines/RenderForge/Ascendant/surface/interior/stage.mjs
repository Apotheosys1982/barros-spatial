import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
const root='./surface/interior/'
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {prepareInk,finishInk} from './surface.js'
import {interior} from './interior.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
async function boot(){
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.toneMapping=T.ACESFilmicToneMapping
 r.toneMappingExposure=.91
 r.setSize(1500,930)
 r.shadowMap.enabled=true
 r.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene()
 scene.background=new T.Color(0xd5c5b8)
 scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.03).texture
 scene.environmentIntensity=.39
 const lamp=new T.DirectionalLight(0xffe4cd,2.09)
 lamp.position.set(9,3.5,12)
 lamp.target.position.set(6,0,9)
 lamp.castShadow=true
 lamp.shadow.mapSize.set(2048,2048)
 lamp.shadow.normalBias=.002
 lamp.shadow.bias=-.000003
 Object.assign(lamp.shadow.camera,{near:.1,far:10,top:4,bottom:-4,left:-4,right:4})
 scene.add(lamp,lamp.target)
 await prepareInk()
 interior(scene,()=>{})({lights:true})
 for(const o of scene.children)if(o.isGroup&&o.name!=='Vesper')o.visible=false
 const floor=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),new T.ShadowMaterial({opacity:.38}))
 floor.position.set(6,.002,9)
 floor.receiveShadow=true
 scene.add(floor)
 const camera=new T.PerspectiveCamera(38,1500/930,.04,90)
 window.draw=(p,t,f)=>{
    camera.position.fromArray(p); camera.lookAt(...t)
    camera.fov=f;camera.updateProjectionMatrix()
    r.render(scene,camera)
    return r.domElement.toDataURL('image/jpeg',.97).split(',')[1]
 }
}
boot()
`},bundle:true,write:false,loader:{'.png':'dataurl'}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({offline:true})
 page.on('pageerror',error=>console.error(error.message))
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text())})
 await page.addScriptTag({content:outputFiles[0].text})
 await page.waitForFunction(()=>!!window.draw)
 for(const [name,...args] of [['hero',[5.98,1.72,14.9],[5.95,1,9.24],37],['alternate',[9.26,1.68,13.67],[5.92,.94,9.31],40],['detail',[4.89,1.3,10.56],[4.44,1,8.49],35]]){
 const data=await page.evaluate(args=>window.draw(...args),args)
 writeFileSync(root+name+'.jpg',Buffer.from(data,'base64'))
 }
}finally{await browser.close()}
