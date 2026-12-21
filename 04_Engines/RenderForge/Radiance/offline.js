import * as T from 'three'
import {WebGLPathTracer} from 'three-gpu-pathtracer'
import {retreat} from './retreat.js'
import {salon} from './salon.js'
const r=new T.WebGLRenderer({preserveDrawingBuffer:true})
r.setSize(1000,600);document.body.appendChild(r.domElement)
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.08
const s=new T.Scene(),c=new T.PerspectiveCamera(73,5/3,.045,950)
c.position.set(-6,1.22,13.78);c.lookAt(-6,1.4,8)
s.userData.contact=false;retreat(s,()=>{})({time:0,lights:true,door:0});salon(s,()=>{})
s.traverse(o=>{if(o.material?.isShaderMaterial)o.material=new T.MeshStandardMaterial({emissive:0xff6a0c,emissiveIntensity:2,side:T.DoubleSide})})
const sun=new T.DirectionalLight(0xffc298,3)
sun.position.set(-35,9,-40);s.add(sun)
const key=new T.SpotLight(0xffd8a3,5.6,10,1.09,.78,2)
key.position.set(-6,2.63,11.45);key.target.position.set(-6,0,11.1);s.add(key,key.target)
const env=new T.DataTexture(new Float32Array([1,.9,.88,1,.82,.77,.78,1,1,.63,.35,1,1,.66,.48,1]),2,2,T.RGBAFormat,T.FloatType)
env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
s.environment=env;s.background=env;s.environmentIntensity=.56
const pt=new WebGLPathTracer(r)
pt.renderDelay=pt.fadeDuration=0;pt.minSamples=1;pt.rasterizeScene=false
pt.textureSize.set(512,512);pt.bounces=4;pt.tiles.set(3,2)
pt.setScene(s,c)
function frame(){
 pt.renderSample()
 if(pt.samples>=32)window.done=r.domElement.toDataURL('image/png')
 else requestAnimationFrame(frame)
}
frame()
