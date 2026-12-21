import * as T from 'three'
import {WebGLPathTracer} from 'three-gpu-pathtracer'
import {sofa} from './sofa.js'
import {prepare} from './finish.js'
async function main(){
await prepare()
const r=new T.WebGLRenderer({preserveDrawingBuffer:true})
r.setSize(1440,810)
r.toneMapping=T.ACESFilmicToneMapping
const s=new T.Scene(),c=new T.PerspectiveCamera(18,16/9,.01,120)
c.position.set(3.06,1.43,5.75);c.lookAt(0,.456,0)
s.add(await sofa())
const plane=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0xa3988b,roughness:.97}))
plane.rotation.x=-Math.PI/2;s.add(plane)
const backdrop=new T.Mesh(new T.CylinderGeometry(12,12,12,128,1,true),plane.material.clone());backdrop.material.side=T.BackSide;backdrop.position.y=5;s.add(backdrop)
const key=new T.RectAreaLight(0xfff4e3,6.8,4,3)
key.position.set(-2.4,3,2);key.lookAt(0,.4,0);s.add(key)
const rim=new T.RectAreaLight(0xffe5ce,3.5,2,2)
rim.position.set(2.3,1.9,-2);rim.lookAt(0,.4,0);s.add(rim)
const env=new T.DataTexture(new Float32Array([1,.9,.88,1,.82,.77,.78,1,1,.63,.35,1,1,.66,.48,1]),2,2,T.RGBAFormat,T.FloatType)
env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
s.environment=env;s.background=env;s.environmentIntensity= .46
const pt=new WebGLPathTracer(r)
pt.renderDelay=pt.fadeDuration=0;pt.minSamples=1;pt.rasterizeScene=false
pt.textureSize.set(1024,1024);pt.bounces=4;pt.tiles.set(3,2)
pt.setScene(s,c)
function frame(){
 pt.renderSample()
 if(pt.samples>=48)window.done=r.domElement.toDataURL('image/png')
 else requestAnimationFrame(frame)
}
frame()
}
main().catch(console.error)
