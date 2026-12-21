import * as T from 'three'
import carry from './hold.webp'
import opened from './release.webp'
import extended from './open.webp'
const S=T.MathUtils.smoothstep,K=2*Math.tan(32*Math.PI/180)
// Camera-relative units in viewport heights. The held orb is painted into
// the same surface as its fingers. Launch inherits its center and diameter.
export function pivot(f){
 const r=f.r+2*Math.atan2(f.q.z,f.q.w),h=.88*f.h
 const x=f.x-.015,y=f.y-.022
 const u=(552/724-.5)*h,v=(.5-222/724)*h
 return {x,y,h,r,px:x+u*Math.cos(r)-v*Math.sin(r),py:y-u*Math.sin(r)-v*Math.cos(r)}
}
export async function gripLayer(root){
 const [hold,open,free]=await Promise.all([carry,opened,extended].map(url=>new T.TextureLoader().loadAsync(url)))
 for(const t of [hold,open,free])t.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(1,1,84,88)
 const mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
 uniforms:{hold:{value:hold},free:{value:free},cell:{value:0},spread:{value:0},weight:{value:1},swing:{value:0},bend:{value:0},roll:{value:0},tint:{value:0},pulse:{value:0}},
 vertexShader:`varying vec2 st;
 uniform float bend,swing,roll,cell,spread;
 void main(){
  st=vec2(uv.x*(cell>1.5?1.:1.022),uv.y);
  vec2 wrist=vec2(.41,.45);
  vec2 p=st-wrist;
  float a=dot(p,vec2(.7071));
  float z=0.;
  if(cell==1.){
  float cuff=1.-smoothstep(-.22,.025,a);
  float reach=1.-smoothstep(-.54,-.27,a);
  float theta=clamp(swing-bend,-.4,.57)*cuff;
  float c=cos(theta),s=sin(theta);
  p=mat2(c,s,-s,c)*p;
  // Extend the sleeve outside the frustum during the high point of the arc.
  p-=reach*mat2(c,s,-s,c)*vec2(.54,.63);
  z=cuff*roll*a;
  p.x+=z*.32;
  }else{
   // Anatomical cross sections. Project the full width of the gauntlet
   // perpendicular to its length. Never use the cropped elbow as the outline.
   vec2 axis=vec2(.70710678),lateral=vec2(.70710678,-.70710678);
   float t=-dot(p,axis);
   float side=dot(p,lateral);
   if(t>-.02){
    float mixIn=smoothstep(-.02,.14,t);
    float center=.046+.153*t;
    float width=1.-.045*mixIn+.095*smoothstep(.19,.32,t);
    float lengthAlong=t+max(0.,t-.10)*.78+max(0.,t-.226)*4.25;
    float tilt=clamp(.29*swing-.22*bend,-.17,.21);
    float theta=tilt*mixIn;
    float c=cos(theta),s=sin(theta);
    vec2 line=-axis*lengthAlong+lateral*((side-center)*width+.046+.09*t);
    p=mix(p,mat2(c,s,-s,c)*line,mixIn);
   }
   if(cell>1.5){
    float tip=smoothstep(.13,.49,a);
    p.y-=tip*spread*.105;
    p.x+=tip*spread*.023;
   }
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p+wrist-.5,z,1.);
 }`,
 fragmentShader:`varying vec2 st;
 uniform sampler2D hold,free;
 uniform float cell,weight,tint,pulse;
 void main(){
  vec2 q=vec2((mod(cell,2.)+clamp(st.x,.012,1.022))/3.,st.y);
  if(st.x>.975&&st.y<.21)discard;
  vec4 t=cell<1.5?texture2D(hold,q):texture2D(free,st);
  if(t.a<.43)discard;
  vec3 color=(t.rgb+.0018)*mix(vec3(.88,.96,1.04),vec3(1.08,.9,.84),tint);
  if(cell==1.){
   float flash=length(st-vec2(.746,.578));
   color+=vec3(.023,.79,1.1)*exp(-flash*14.)*pulse;
  }
  if(cell>1.5)color*=vec3(.65,.73,.84);
  float shine=max(0.,color.b-color.r);
  color+=vec3(.03,.41,.68)*shine*pulse;
  gl_FragColor=vec4(color,weight*smoothstep(.43,.89,t.a));
  #include <colorspace_fragment>
 }`})
 const mesh=new T.Mesh(geo,mat)
 mesh.name='Authored grips';mesh.renderOrder=5.1;mesh.frustumCulled=false;root.add(mesh)
 function set(p,f,orb,handoff,zone){
  mesh.visible=false
  if(!f)return null
  const weight=orb?S(p,.12,.161)*(1-S(p,.658,.722)):S(p,.15,.195)*(1-S(p,.478,.515))
  if(!weight)return null
  const pose=pivot(f)
  let {x,y,h,r}=pose
  const release=orb&&p>=handoff
  if(release){
   // Release into an extended hand and drop immediately into the base pose.
   const phase=S(p,handoff,.687)
   x-=.032+.091*phase;y+=.025+.32*phase
   r=-.125-.249*phase;h*=1.04
  }
  if(!orb){
   // Present the entire bank across the palm, then lower it below the view.
   const lower=S(p,.39,.535)
   x-=.12+.086*lower;y-=.165-.58*lower;r+=.235-.31*lower
   h*=.96
  }
  mesh.visible=true
  const d=.46*K,u=mat.uniforms
  mesh.position.set(x*d,(.5-y)*d,-.46)
  mesh.scale.set(h*d,h*d,.18);mesh.rotation.z=r
  u.cell.value=release?2:orb?0:1
  u.weight.value=weight;u.tint.value=+(zone!=='yard')
  u.swing.value=f.swing;u.bend.value=r-f.r;u.roll.value=f.q.y
  u.spread.value=release?S(p,handoff,.647):0
  u.pulse.value=orb?.43+.24*Math.sin(32*p):S(p,.324,.416)*(1-S(p,.447,.498))
  return {weight,cell:u.cell.value,x,y,h,r,spread:u.spread.value}
 }
 return {set,open}
}
