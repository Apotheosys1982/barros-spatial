// RF-GAME-014 • two calibrated first-person projection surfaces.
// Depth is authored against visual boundaries, never inferred from brightness.
import * as T from 'three'
import hipImage from './hip.webp'
import focusImage from './focus.webp'
import {normalizedPose,setBonePose} from '../lib/pose.js'
import {V,lamp} from '../kit.js'
const {smoothstep:S,lerp:L,clamp}=T.MathUtils
function relief(x,y,front){
 if(front){
 const rim=Math.max(Math.abs(x-.5)/.126,Math.abs(y-.296)/.147)
 const body=.346-.14*S(y,.56,1)-.012*S(y,.61,.66)+.007*S(y,.66,.68)
 const cloth=S(.34-x,.035,.093)
 const lip=.017*(1-S(Math.abs(y-.53),.03,.051))*(1-S(Math.abs(x-.5),.105,.137))
 return body+.064*(1-S(rim,.96,1.34))+.032*S(Math.abs(x-.5),.161,.222)-lip+cloth*(.158+.009*Math.sin(59*y+8*x))
 }
 const perspective=1/(.9+2.12*(x-.29)+1.06*y)
 const glove=S(.42-x,-.007,.033)*S(y,.18,.29)
 const hood=S(x,.533,.594)*(1-S(y-.02*x,.564,.628))
 const cheek=S(y-x*1.66,-.316,-.29)*(1-S(y-x*1.66,-.151,-.122))
 const fabric=L(.87,.284,S(y,.19,1))-.037*Math.sin(9*x+5*y)+.008*Math.sin(46*y+41*x)
 const plate=.469+.14*(.79-x)+.01*y+.04*S(.688-x,0,.11)
 const track=(1-S(y-1.51*x,-.403,-.358))*(1-S(x,.48,.55))
 return L(L(perspective-.012*cheek+.007*track*Math.cos((x+.5*y)*191),plate,hood),fabric,glove)
}
function sculpt(tex,front){
 // Indexed visible shell, vertices culled against a conservative alpha occupancy grid.
 const nx=front?190:236,ny=front?136:122,positions=[],uv=[],ids=[]
 const c=document.createElement('canvas');c.width=nx+1;c.height=ny+1
 const q=c.getContext('2d');q.drawImage(tex.image,0,0,c.width,c.height)
 const px=q.getImageData(0,0,c.width,c.height).data
 const ratio=tex.image.width/tex.image.height
 const h=front?.77:.483
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
 const u=i/nx,v=j/ny,z=relief(u,v,front)
 const x=(u-(front?.5:.324))*h*ratio+(front?0:.023),y=((front?.296:.103)-v)*h-(front?0:.119)
 const scale=z*2*Math.tan(32*Math.PI/180)
 positions.push(x*scale,y*scale,-z);uv.push(u,1-v)
 const k=i+j*c.width
 if(i&&j&&[k,k-1,k-c.width,k-c.width-1].some(k=>px[4*k+3]>0))ids.push(k-c.width-1,k-1,k,k-c.width-1,k,k-c.width)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids)
 geo.computeVertexNormals();geo.computeBoundingSphere()
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 // Appearance capture retains authored broad highlights. Modulation adds zone
 // fill and pulse spill. This is not a measured reflectance map.
 const material=new T.ShaderMaterial({
 uniforms:{fade:{value:1},paint:{value:tex},zone:{value:0},kick:{value:0},level:{value:1},front:{value:Number(front)}},
 vertexShader:`varying vec2 st; varying vec3 N;
 void main(){st=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D paint;uniform float fade,zone,kick,level,front;varying vec2 st;varying vec3 N;
 void main(){
 vec4 a=texture2D(paint,st);if(a.a<.17)discard;
 vec2 p=vec2(st.x,1.-st.y);
 vec3 n=normalize(N+vec3(0.,0.,.0001));
 float sheen=pow(max(0.,dot(n,normalize(vec3(-.4,.7,.55)))),8.);
 vec3 col=a.rgb*mix(vec3(.96,1.01,1.1),vec3(.99,.91,.86),zone);
 col*=.86+.15*max(0.,dot(n,normalize(vec3(-.28,.66,.74))));
 col+=sheen*.009+kick*vec3(.035,.33,.48)*exp(-8.*distance(p,mix(vec2(.34,.105),vec2(.5,.3),front)));
 vec2 cell=mix(vec2((p.x-.766)/.0136,(p.y-.615+.055*(p.x-.766))/.016),vec2((p.x-.429)/.0273,(p.y-.531)/.011),front);
 if(abs(cell.y)<1. && cell.x>-.47 && cell.x<5.48 && abs(fract(cell.x+.5)-.5)<.34){
 float on=step(floor(cell.x+.5)+.5,6.*level);
 col=mix(vec3(.018),vec3(.068,1.5,1.87),on);}
 gl_FragColor=vec4(col,a.a*fade);
 }`,transparent:true,depthWrite:false,side:T.FrontSide
 })
 return new T.Mesh(geo,material)
}
export async function makeView(){
 const root=new T.Group(),bone=new T.Bone();bone.name='Wrist';root.add(bone)
 const load=new T.TextureLoader()
 const [hip,focus]=await Promise.all([hipImage,focusImage].map(async (url,i)=>sculpt(await load.loadAsync(url),!!i)))
 bone.add(hip,focus)
 const flash=lamp(root,.026,-.106,-.75,.415,0x62e7ff,0)
 flash.renderOrder=5
 const bloom=lamp(root,.026,-.106,-.747,.17,0xe4fcff,0)
 bloom.renderOrder=6
 let a=0
 focus.renderOrder=2
 for(const mesh of [hip,focus]) mesh.matrixAutoUpdate=false
 root.origin=()=>V(.031*(1-a),-.113*(1-a)-.026,-.8)
 root.pose=(ads,kick,bob,charge,aspect,time,firing,zone)=>{
 a=ads
 const aimed=ads>=.52
 const rest=1-ads,lean=Math.min(1,aspect/1.29)
 // Register both views to a common moving point. Pin cloth under the crop.
 const blend=S(ads,.38,.59)
 hip.visible=blend<1;focus.visible=blend>0
 const tx=.459*Math.pow(rest,1.52),ty=.261*Math.pow(rest,.86)
 for(const obj of [hip,focus]){
 const front=obj===focus
 const u=obj.material.uniforms
 u.kick.value=kick;u.zone.value=zone==='hall'?1:0;u.level.value=charge/100
 u.fade.value=front?blend:1-blend
 const sx=front?L(.68,1,ads):L(1,1.23,ads)
 const sy=front?L(.73,1,ads):(.54-ty)/.279
 const scale=2*Math.tan(32*Math.PI/180)
 obj.matrix.set(sx*lean,0,scale*((front?0:.459)*sx-tx)*lean,0,
 0,sy,scale*(ty-(front?0:.261)*sy),0,0,0,1,0,0,0,0,1)
 obj.matrixWorldNeedsUpdate=true
 }
 bone.position.set(rest*(bob*.002+.001*Math.sin(time*2)),rest*bob*.002,.006*kick)
 bone.rotation.z=rest*(.005*bob+.0013*Math.cos(time*2.3))-.022*Math.sin(ads*Math.PI)
 setBonePose(root,normalizedPose({Wrist:1.7*kick+rest*.15*Math.sin(time*1.7)}))
 for(const [i,light] of [flash,bloom].entries()){
 light.visible=firing
 light.position.set(.021*lean*rest,-.109*rest-.004,-.74)
 light.material.opacity=kick*(aimed?.45:1)*(i?1.5:1)
 }
 }
 return root
}
