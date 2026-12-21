// A known curved asset from Three.js 0.187.0 under the production backend.
import {build} from 'esbuild'
import {writeFileSync,mkdirSync} from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const tmp=process.env.REF_HOME||'/tmp/solace9-ref'
mkdirSync(tmp,{recursive:true})
const modes = {
  default: [512, 0, 0, .5, 500],
  bias: [2048, .006, -.00015, .5, 500],
  benchmark: [2048, .002, -.000069, 5, 17]
}
const [size,nb,bias,near,far] = modes[process.env.MODE||'benchmark']
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {prepareInk,mat} from '../src/materials.js'
import {backend} from '../hdr.js'
import {TeapotGeometry} from 'three/addons/geometries/TeapotGeometry.js'
const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,16/9,.05,200),view=backend(scene,cam)
const y=new T.DirectionalLight(0xffe1b9,3.25);y.position.set(-6,6,5);y.castShadow=true;y.shadow.mapSize.setScalar(${size});y.shadow.normalBias=${nb};y.shadow.bias=${bias};Object.assign(y.shadow.camera,{near:${near},far:${far}});scene.add(y)
async function main(){
await prepareInk()
const h=new T.Mesh(new T.BoxGeometry(50,.05,50),mat('travertine'))
h.position.y=-.025;h.receiveShadow=true;scene.add(h)
const a=new T.Mesh(new TeapotGeometry(.56,13),mat('tile'))
a.castShadow=a.receiveShadow=true;a.position.set(.3,.56,0);scene.add(a)
a.material.side=T.DoubleSide
const plain=new T.MeshStandardMaterial({color:0xffffff,roughness:.74})
const inst=new T.InstancedMesh(new T.SphereGeometry(.24,18,12),plain,2)
for(let i=0;i<2;i++){
 inst.setMatrixAt(i,new T.Matrix4().makeTranslation(-1.15+i*.33,.24,-.45+i*.96));inst.setColorAt(i,new T.Color(i?0xc94731:0x3f5676))
}
inst.castShadow=inst.receiveShadow=true;scene.add(inst)
scene.background=new T.Color(0)
view.render({})
window.rf={scene,cam,view,gl:view.gl,freeze(){},s:{}}
}
main()
`},bundle:true,loader:{".png":"dataurl"},write:false,minify:true})
writeFileSync(tmp+'/calibration.html','<body><script>'+outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
writeFileSync(tmp+'/calibration.json',JSON.stringify([['calibration',[.72,1.59,3.48],[0,.56,0],34]]))
