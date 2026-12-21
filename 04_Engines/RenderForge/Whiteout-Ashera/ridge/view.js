import * as T from 'three'
import hip from './ridge.webp'
import lift from './lift.webp'
import reach from './reach.webp'
import back from './return.webp'
const S=T.MathUtils.smoothstep
const K=2*Math.tan(32*Math.PI/180)
function atlas(){
 const el=document.createElement('canvas')
 el.width=1024;el.height=512
 const c=el.getContext('2d')
 c.textAlign='center';c.textBaseline='middle';c.font='bold 76px monospace'
 c.fillStyle='#8bf4ff';c.shadowBlur=3;c.shadowColor='#24cfff'
 for(let i=0;i<=36;i++) c.fillText(String(i).padStart(2,'0'),64+i%8*128,51+Math.floor(i/8)*102)
 const tex=new T.CanvasTexture(el);tex.flipY=false;return tex
}
function projection(texture,type,display){
 const isArm=type===2,vertical=type===1
 const ratio=texture.image.width/texture.image.height
 const geo=new T.PlaneGeometry(1,1,72,48),p=geo.attributes.position
 // Perspective shells registered to the image with depth in camera coordinates.
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),u=x+.5,v=.5-y
 const depth=vertical?.56+.19*y:isArm?.49+.18*x+.14*y:
 .69-.29*v-.06*Math.sin(5*u)+.08*(1-S(Math.abs(u-.48),0,.22))
 const extension=type===3||type===0 ? .7*S(u,.83,1) : 0
 p.setXYZ(i,(x*ratio+extension)*depth*K,(y-.28*S(v,.88,1))*depth*K,-depth)
 }
 geo.computeVertexNormals()
 texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 const mat=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
 uniforms:{paint:{value:texture},kind:{value:type},digits:{value:display},count:{value:36},kick:{value:0},zone:{value:0}},
 vertexShader:`varying vec2 st;void main(){st=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D paint,digits;uniform float kind,count,kick,zone;
 void main(){
 vec4 tex=texture2D(paint,st);
 if(tex.a<.74)discard;
 vec3 col=tex.rgb;
 float l=dot(col,vec3(.21,.72,.07));
 float sleeve=kind==0.?1.-smoothstep(.46,.51,st.x):kind==2.?1.:
 kind==1.?smoothstep(.44,.55,st.y):0.;
 // Black ceramic finish across plates and inlays, including the raised pose.
 float graphite=.005+.54*min(l,.06)+.11*max(0.,l-.06);
 col=mix(col,vec3(.87,.93,1.)*graphite,sleeve);
 col*=mix(vec3(.83,.93,1.09),vec3(.97,.86,.78),zone);
 col+=vec3(.62,.19,.025)*kick*kick*exp(-5.*length(st-vec2(.499,.35)))*(.23+2.*l);
 if(kind==0.||kind==3.){
 vec2 d;
 if(kind==0.){
 float t=(st.y*852.-360.)/78.;
 d=vec2((st.x*1846.-1258.-10.*t)/(84.+10.*t),t);
 }else{
 float t=(st.y*1254.-365.-.22*(st.x*1254.-723.))/78.;
 d=vec2((st.x*1254.-723.+11.*t)/83.,t);
 }
 if(min(d.x,d.y)>=0.&&max(d.x,d.y)<1.){
 vec2 cell=vec2(mod(count,8.),floor(count/8.));
 float a=smoothstep(.03,.14,min(min(d.x,1.-d.x),min(d.y,1.-d.y)))*texture2D(digits,(cell+d)*vec2(.125,102./512.)).a;
 col+=vec3(.24,1.7,2.3)*a;
 }}
 gl_FragColor=vec4(col,smoothstep(.74,.99,tex.a));
 #include <colorspace_fragment>
 }`})
 const o=new T.Mesh(geo,mat);o.frustumCulled=false;o.matrixAutoUpdate=false
 o.renderOrder=isArm?5:4
 o.place=(x,y,h,r=0)=>{
 const a=h*Math.cos(r),b=h*Math.sin(r)
 o.matrix.set(a,-b,-K*x,0,b,a,K*(y-.5),0,0,0,1,0,0,0,0,1)
 o.matrixWorldNeedsUpdate=true
 }
 return o
}
function brass(parent){
 const geo=new T.LatheGeometry([[0,-.48],[.14,-.48],[.16,-.46],[.16,-.41],[.135,-.39],[.15,-.35],[.143,.47],[.105,.47],[.1,.22],[0,.21]].map(a=>new T.Vector2(...a)),24)
 const metal=new T.MeshStandardMaterial({color:0xffc35b,roughness:.25,metalness:.62,emissive:0x502600,depthTest:false,depthWrite:false,transparent:true})
 const pool=Array.from({length:6},()=>{
 const o=new T.Mesh(geo,metal);o.visible=false;o.renderOrder=10;parent.add(o);return o
 })
 let total=0
 return {
 clear(){for(const o of pool)o.visible=false;total=0},
 spawn(t,ads){if(ads>.5)return;const o=pool[total++%pool.length];o.visible=true;o.birth=t;o.spin=total*2.37},
 step(t,ads){
 for(const o of pool)if(o.visible){
 const a=t-o.birth,k=o.spin
 if(a>.54||ads>.7){o.visible=false;continue}
 const z=.48-.35*a,d=z*K
 o.position.set(d*(.35+a*(1.58+.18*Math.sin(k))),d*(-.148+a*(2.54+.23*Math.cos(k))-5.9*a*a),-z)
 o.rotation.set(a*16+k,9*a,.8+a*12+k);o.scale.setScalar(d*(.047+a*.07))
 }},
 stats(){return {ejected:total,cases:pool.filter(p=>p.visible).length}}
 }
}
export async function makeView(){
 const root=new T.Group(),w=new T.Group();w.name='Wrist';root.add(w)
 const loader=new T.TextureLoader(),numbers=atlas()
 const all=(await Promise.all([hip,lift,reach,back].map(p=>loader.loadAsync(p)))).map((t,i)=>projection(t,i,numbers))
 const [idle,up,arm,ret]=all;w.add(...all)
 root.brass=brass(root)
 let zoom=0
 root.origin=()=>new T.Vector3(.045*(1-zoom),-.075*(1-zoom),-.8)
 root.pose=(ads,kick,bob,count,aspect,time,progress,zone)=>{
 zoom=ads
 root.brass.step(time,ads)
 for(const obj of all){
 const u=obj.material.uniforms
 u.count.value=count;u.zone.value=+(zone==='hall');u.kick.value=kick;obj.visible=false
 }
 const p=progress,lean=Math.min(1,aspect/1.7)
 if(p<.115||p>.916){
 const bow=p<.115?S(p,0,.115):1-S(p,.916,1)
 const a=S(ads,0,.82)
 idle.visible=ads<.78
 idle.place((.046+.008*bob+.002*Math.sin(time*1.7)+.1*bow-.196*a)*lean,
 .687+.005*bob+.0025*Math.sin(time*2.5)-.022*kick-.16*bow+.7*a,
 (.714+.026*kick+.17*bow+.13*a)*Math.min(1,aspect/1.42),-.018*kick+.005*bob-.24*bow)
 }else{
 const drop=S(p,.48,.66)
 if(p<.6){
 up.visible=true
 up.place(.374+.099*Math.cos(7*p),.47+.036*Math.sin(19*p)-.06*drop,1.25,.22*Math.cos(p*10))
 }else{
 const settle=S(p,.6,.92)
 ret.visible=true
 ret.place(.39-.145*settle,.47+.21*settle,1.16-.22*settle,.29*(1-settle)-.08)
 }
 if(p<.348||p>.55){
 const first=p<.348
 const phase=first?S(p,.115,.348):S(p,.55,.79)
 const grasp=S(p,.788,.916)
 arm.visible=true
 arm.place(first?-.16+.17*Math.sin(phase*3.14):-.37+.127*phase+.112*grasp,
 first?.70+.72*phase:1.39-.65*phase+.06*grasp,
 first?.8:.655+.065*grasp,first?-.15:-.12+.155*phase-.09*grasp)
 }
 }
 }
 return root
}
