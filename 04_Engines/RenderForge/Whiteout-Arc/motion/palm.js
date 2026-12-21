import * as T from 'three'
import artwork from './black.webp'
const K=2*Math.tan(32*Math.PI/180),S=T.MathUtils.smoothstep
import {register} from './landmarks.js'
export async function palmLayer(root,open){
 const atlas=await new T.TextureLoader().loadAsync(artwork)
 atlas.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(1,1,68,64)
 register(geo)
 const material=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
 uniforms:{open:{value:open},crystal:{value:0},atlas:{value:atlas},weight:{value:1},grasp:{value:0},light:{value:0},turn:{value:0}},
 vertexShader:`uniform float turn,grasp;
 attribute vec2 curled;
 varying vec2 startUV,endUV;
 void main(){
  startUV=uv;endUV=curled;
  vec2 local=mix(uv,curled,grasp)-.5;
  float forearm=1.-smoothstep(-.8,-.41,local.x+local.y);
  vec3 p=vec3(local,0.);
  float theta=turn*smoothstep(-.32,.20,local.x+local.y);
  vec2 axis=vec2(.7071,.7071);
  float along=dot(p.xy,axis);
  vec2 side=p.xy-along*axis;
  p.xy=axis*along+side*cos(theta);
  p.z=dot(side,vec2(-.7071,.7071))*sin(theta);
  p.xy-=vec2(.27,.37)*forearm;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`uniform float weight,light,grasp;uniform sampler2D atlas,open;uniform float crystal;
 varying vec2 startUV,endUV;
 void main(){
  vec4 a=texture2D(atlas,vec2((1.+clamp(startUV.x,.005,.998))/3.,startUV.y));
  vec4 b=texture2D(atlas,vec2((2.+clamp(endUV.x,.005,.998))/3.,endUV.y));
  vec4 tex=mix(a,b,smoothstep(.23,.8,grasp));
  if(tex.a<.44)discard;
  float l=dot(tex.rgb,vec3(.21,.72,.07));
  vec3 col=(.003+1.42*l)*vec3(.82,.9,1.03);
  col+=light*vec3(.004,.20,.32)*smoothstep(.57,.96,startUV.x)*(.08+min(.66,4.*l));
  vec2 center=vec2(.678,.674);
  vec2 cp=(startUV-center)/max(.01,crystal);
  vec2 src=vec2(.637,.684)+cp;
  vec4 gem=texture2D(open,vec2((2.+clamp(src.x,.01,.99))/3.,src.y));
  float mask=1.-smoothstep(.045,.065,abs(cp.x)+.77*abs(cp.y));
  col+=vec3(.01,.48,.82)*crystal*exp(-length(startUV-center)*11.)*(.35+3.*l);
  col=mix(col,gem.rgb*1.5,mask*crystal);
  gl_FragColor=vec4(col,weight*smoothstep(.44,.92,tex.a));
  #include <colorspace_fragment>
 }`})
 const palm=new T.Mesh(geo,material)
 palm.renderOrder=5.25;palm.name='Left palm';root.add(palm)
 return (p,f)=>{
  palm.visible=p>.542&&p<.912
  if(!palm.visible)return false
  const fold=S(p,.651,.762)*(1-S(p,.831,.915))
  const spin=S(p,.551,.62),release=S(p,.817,.895)
  const turn=.79*(1-spin)-.47*fold-.68*release
  const u=material.uniforms
  u.weight.value=S(p,.542,.572)*(1-S(p,.878,.912))
  u.turn.value=turn;u.grasp.value=fold
  u.crystal.value=S(p,.556,.614)*(1-S(p,.672,.743))
  palm.userData.crystal=u.crystal.value
  u.light.value=S(p,.61,.693)*(1-S(p,.779,.87))
  const d=.46*K,h=.68+.03*fold
  palm.position.set((f.x+.021+.053*fold)*d,(.50-f.y+.048+.032*fold-.06*release)*d,-.46)
  palm.scale.set(h*d,h*d,.23)
  palm.rotation.z=f.r-.056+.19*fold-.18*release
  palm.userData.fold=fold
  return u.weight.value
 }
}
