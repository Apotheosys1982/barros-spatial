import { build } from 'esbuild'
import { writeFileSync,mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const folder=process.env.LOOK_HOME||'/tmp/lookforge10'
mkdirSync(folder,{recursive:true})
const views=[['swatch',[.06,.59,1.39],[0,.204,0],31],['oakmacro',[0,.132,.44],[0,0,.155],27],['weavemacro',[-.43,.24,.33],[-.43,.16,.02],34]]
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {TeapotGeometry} from 'three/addons/geometries/TeapotGeometry.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {backend} from './hdr.js'
import {prepareInk,mat,inkTiles} from './src/materials.js'
async function main(){
const scene=new T.Scene(),cam=new T.PerspectiveCamera(31,16/9,.02,80),view=backend(scene,cam),gl=view.gl
const start=performance.now()
await prepareInk(new URLSearchParams(location.search).get('tier')||'native')
const load=performance.now()-start
const sun=new T.DirectionalLight(0xffffff,2.4);sun.position.set(-4,5,3);sun.castShadow=true
sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.001;sun.shadow.bias=-.00004
Object.assign(sun.shadow.camera,{near:4,far:11,left:-1.3,right:1.3,top:1.3,bottom:-1.3})
sun.shadow.camera.updateProjectionMatrix()
const sky=new T.HemisphereLight(0xe3ebff,0xffdfb5,1.14)
scene.add(sun,sky)
function fixture(g,key,x,y,z,project=true){
 const m=mat(key),s=m.userData.span,{normal:N,position:P,uv}=g.attributes
 if(project)for(let i=0;i<P.count;i++)uv.setXY(i,(Math.abs(N.getX(i))>.68?P.getZ(i):P.getX(i))/s,(Math.abs(N.getY(i))>.68?P.getZ(i):P.getY(i))/s)
 const o=new T.Mesh(g,m);o.position.set(x,y,z);o.name='fixture/'+key;o.receiveShadow=o.castShadow=true;scene.add(o);return o
}
fixture(new T.BoxGeometry(5,.04,5),'oak',0,-.02,0)
let a=fixture(new TeapotGeometry(.139,18),'tile',0,.139,-.004,false);a.material.side=T.DoubleSide
fixture(new RoundedBoxGeometry(.326,.409,.176,6,.067),'boucle',-.441,.205,-.012)
fixture(new RoundedBoxGeometry(.222,.43,.22,4,.062),'bronze',.451,.215,-.02)
cam.position.set(.06,.59,1.39);cam.lookAt(0,.204,0)
const draw=()=>view.render({})
draw()
window.rf={scene,cam,view,gl,draw,freeze(){},s:{door:0},sun,sky,inkTiles,mat,load,T}
}
main()
`},bundle:true,loader:{'.png':'dataurl'},write:false,minify:true})
writeFileSync(folder+'/calibration.html','<body><script>'+outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
writeFileSync(folder+'/calibration.json',JSON.stringify(views))
