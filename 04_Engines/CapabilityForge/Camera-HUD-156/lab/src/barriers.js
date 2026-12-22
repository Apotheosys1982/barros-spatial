import * as T from 'three'
import {hurdles,halfWidth,barHeight,blinking} from './hurdles.js'

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
export const showRider=(q,steady)=>steady||reduced.matches||!blinking(q)

// Soft park hurdles. Both faces use the same markings for reverse cameras.
// One reusable group per visible location, with the feet buried into the snow.
export function barriers(hill){
 const shape=new T.BoxGeometry()
 const rubber=new T.MeshStandardMaterial({color:0x132949,roughness:.82})
 const fabric=new T.MeshStandardMaterial({color:0xff5211,roughness:.8})
 const wrap=new T.ShaderMaterial({
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 st;
  void main(){
   float x=abs(st.x-.5)*2.;
   float stripe=abs(fract(5.*x+.47*st.y)-.5);
   float aa=max(.014,fwidth(stripe));
   float band=1.-smoothstep(.14-aa,.14+aa,stripe);
   vec3 col=mix(vec3(1.55,.136,.008),vec3(1.5),band);
   float hem=smoothstep(.34,.42,abs(st.y-.5));
   gl_FragColor=vec4(mix(col,vec3(.007,.028,.068),hem),1.);
  }`})
 const bars=Array.from({length:5},()=>{
  const group=new T.Group()
  const box=(mat,x,y,z,w,h,d)=>{
   const mesh=new T.Mesh(shape,mat)
   mesh.position.set(x,y,z);mesh.scale.set(w,h,d)
   group.add(mesh)
  }
  box(wrap,0,barHeight-.17,0,2*halfWidth,.34,.24)
  for(const sign of [-1,1]){
   const x=sign*(halfWidth-.07)
   box(rubber,x,.01,0,.24,.28,.61)
   box(fabric,x,.23,0,.17,.4,.29)
  }
  hill.world.add(group)
  return group
 })
 return (q,hide)=>{
  const list=hurdles(q)
  bars.forEach((bar,i)=>{
   const [x,s]=list[i]||[0,Infinity]
   bar.visible=!hide&&s-q.s<104&&s-q.s> -58
   if(bar.visible)hill.place(bar,s,x)
  })
 }
}
