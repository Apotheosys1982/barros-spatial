import {build} from 'esbuild'
import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
const b=await chromium.launch({channel:'chrome'})
try{
for(const key of process.argv.slice(2)){
 const fit=JSON.parse(read('proof/'+key+'-frame.json'))
 const args=JSON.parse(read('src/overrides.json'))[key]||{}
 const js=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import glb from './lab/atlas/${key}.glb'
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const fit=${JSON.stringify(fit)},args=${JSON.stringify(args)}
renderer.setSize(560,580)
renderer.setClearColor(0xeaf3fb)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.24
const camera=new T.OrthographicCamera(-1.08,1.08,1.118,-1.118,.1,30)
scene.add(new T.HemisphereLight(0xffffff,0xbac3de,1.5))
for(let [x,y,z,w] of [[4,6,3,2.2],[-4,5,-4,2]]){const l=new T.DirectionalLight(0xfff8ee,w);l.position.set(x,y,z);scene.add(l)}
new GLTFLoader().parseAsync(glb.buffer,'').then(g=>{
 const root=g.scene
 root.position.set(...fit.origin).multiplyScalar(-1)
 const align=new T.Group(),body=new T.Group()
 const [x,y,z]=fit.axes.map(a=>new T.Vector3(...a))
 align.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z).transpose());align.scale.setScalar(fit.scale)
 align.add(root);body.add(align)
 body.rotation.set(args.pitch||0,args.flip?Math.PI:0,args.bank||0,'ZXY')
 scene.add(body)
 window.shot=a=>{
  camera.position.set(6*Math.sin(a),1.91,6*Math.cos(a));camera.lookAt(0,.81,0);renderer.render(scene,camera)
  return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]
 }
})
`},loader:{'.glb':'binary'},write:false,bundle:true})
 write('local/view.html','<script>'+js.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
 const p=await b.newPage({offline:true})
 p.on('pageerror',e=>console.log(e.message))
 await p.goto(pathToFileURL(process.cwd()+'/local/view.html').href)
 await p.waitForFunction(()=>window.shot,null,{timeout:9000})
 for(const [i,az] of [1.57,-1.57,0,Math.PI,.95].entries()){
  write('proof/clean-'+key+'-'+i+'.jpg',Buffer.from(await p.evaluate(a=>shot(a),az),'base64'))
 }
 await p.close()
}
}finally{await b.close()}
