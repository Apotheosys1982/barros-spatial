import * as T from 'three'
import strip from './arm.webp'
import {anchor} from './take.js'
const S=T.MathUtils.smoothstep
// The four source wrist pivots and anatomical axes share one camera-space cuff.
const poses=[[.45,.44,.785,1],[.588,.608,.823,1.42],[.534,.60,.831,1.39],[.51,.616,.84,1.36]]
export async function createArc(root,hold){
 const loader=new T.TextureLoader()
 const empty=await loader.loadAsync(strip)
 for(const t of [hold,empty])t.colorSpace=T.SRGBColorSpace
 const u={atlas:{value:hold},cell:{value:0},seam:{value:new T.Vector4()},pose:{value:new T.Vector4()},
  pivot:{value:new T.Vector2()},travel:{value:new T.Vector3()},opacity:{value:1},warm:{value:0}}
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthTest:false,depthWrite:false,
 vertexShader:`
 uniform float cell;uniform vec4 pose,seam;
 uniform vec2 pivot;
 uniform vec3 travel;
 varying vec2 st,drift;
 mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
 void main(){
  st=uv;vec2 p=st-seam.xy;
  float d=-dot(p,vec2(cos(seam.z),sin(seam.z)));
  float cuff=smoothstep(-.037,.182,d);
  float a=mix(pose.z,pose.w-seam.z,cuff);
  float extra=max(0.,d-.29);
  // The near end of the sleeve approaches the camera. Keep its cross
  // section normal to the elbow direction and limit perspective flare.
  vec2 axis=vec2(cos(seam.z),sin(seam.z));
  vec2 across=vec2(axis.y,-axis.x);
  float side=dot(p,across);
  float near=cell<.5?.46:.622;
  float depth=pose.y*(1.-.75*smoothstep(near-.26,near,d));
  float along=d+extra*extra*1.35;
  float width=1.+.14*smoothstep(.21,.46,d);
  vec2 local=-axis*along+across*side*width*(depth/pose.y);
  float lens=projectionMatrix[1][1]*.5;
  vec2 xy=pivot*depth/lens+rot(a)*local*pose.x*pose.y/lens;
  gl_Position=projectionMatrix*vec4(xy,-depth,1.);
  drift=(rot(-a)*travel.xy/pose.x+travel.z*vec2(-p.y,p.x))*mix(1.,.25,smoothstep(.01,.32,d));
 }`,
 fragmentShader:`
 uniform sampler2D atlas;
 uniform float cell,opacity,warm;
 varying vec2 st,drift;
 void main(){
  // Integrate premultiplied color along the local motion vector. No
  // history buffer, camera blur, or sampling across the atlas seams.
  vec4 acc=vec4(0.);
  for(int i=-5;i<=5;i++){
   float t=float(i)*.1;
   vec2 p=st+t*drift;
   if(p.x<.003||p.x>.997||p.y<.003||p.y>.997)continue;
   vec4 s=textureLod(atlas,vec2((max(0.,cell-1.)+p.x)/3.,p.y),.45);
   s.a=smoothstep(.19,.86,s.a);
   float w=(1.-abs(t)*.6)*s.a;
   acc+=vec4(s.rgb*w,w);
  }
  if(acc.a<.165)discard;
  vec3 rgb=acc.rgb/acc.a;
  rgb=(rgb+.0018)*mix(vec3(.88,.96,1.04),vec3(1.08,.90,.84),warm);
  if(cell<.5)rgb+=vec3(.03,.41,.68)*max(0.,rgb.b-rgb.r)*.5;
  gl_FragColor=vec4(rgb,opacity*acc.a/9.2);
  #include <colorspace_fragment>
 }`})
 const model=new T.Mesh(new T.PlaneGeometry(1,1,72,76),material)
 model.name='Throw sleeve';model.renderOrder=5.1;model.frustumCulled=false;model.visible=false
 root.add(model)
 return (p,handoff,zone)=>{
  model.visible=false
  if(!p||p<.12||p>=.697)return null
  const frame=175+(p-handoff)*27.6
  const k=p<handoff?0:frame<176.24?1:frame<177.36?2:3
  const pose=anchor(frame),{x,y,z,h,r,axis}=pose
  const seam=poses[k],scale=h*seam[3]
  const weight=S(p,.12,.161)
  const prev=anchor(frame-.25),next=anchor(frame+.25)
  const speed=Math.hypot(next.x-prev.x,next.y-prev.y)
  // Roll through contact between authored poses while keeping the cuff anchored.
  const roll=k===1?-.126*S(frame,175.45,176.25):k===2?.25-.45*S(frame,176.25,177.45):k===3?.26*(1-S(frame,177.4,178.4)):0
  const exposure=.31*S(speed,.043,.106)
  u.travel.value.set(next.x-prev.x,prev.y-next.y,next.r-prev.r-(k?.065:0)).multiplyScalar(exposure)
  u.atlas.value=k?empty:hold;u.cell.value=k
  u.seam.value.fromArray(seam);u.pose.value.set(scale,z,r+roll,axis)
  u.pivot.value.set(x,.5-y);u.opacity.value=weight;u.warm.value=+(zone!=='yard')
  model.visible=true
  return {...pose,weight,cell:k?2:0,roll,key:['carry','A','B','C'][k],frame,exposure:exposure*speed}
 }
}
