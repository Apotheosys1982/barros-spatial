import * as T from 'three'
import {V,Q,rad,rest,digitKey} from './motion.js'
import {body} from './anatomy.js'
import vertexShader from '../../../InkForge/src/vertex.glsl'
import ink from '../../../InkForge/src/post.glsl'
export const modes=['Silhouette','Structural','Skeletal']
export const angles={Front:0,Rear:180,Left:90,Right:-90,'Front ¾':37,'Rear ¾':143}
const mono=ink.replace('vec3(.016,.041,.102)','vec3(.075)').replace('vec4(mix(rgb','vec4(mix(rgb')
if(!mono.includes('vec3(.075)'))throw Error('Check InkForge stroke contract')
export function renderer(){
 const skin=body(),gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 const main=new T.WebGLRenderTarget(1,1,{count:3}),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,15)
 const final=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 ortho.position.z=1
 const uniforms=obj=>Object.fromEntries(Object.entries(obj).map(([k,value])=>[k,{value}]))
 const mat=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader,side:T.DoubleSide,
 uniforms:uniforms({flipY:0,waterY:0,objectTag:new T.Vector4(0,1,1,0),diagnostic:1}),
 fragmentShader:`
 in vec3 n,p;
 layout(location=0) out vec4 col;
 layout(location=1) out vec4 geom;
 layout(location=2) out vec4 label;
 uniform int diagnostic;
 void main(){
 vec3 N=normalize(mat3(viewMatrix)*n);
 float s=dot(N,normalize(vec3(-.48,.8,.58)));
 float g=.67+.225*s+.065*max(N.z,0.)-.15*pow(1.-abs(N.z),3.);
 if(diagnostic==0)g=.094;
 if(diagnostic==2)g=.949+.035*s;
 col=vec4(vec3(g),1.);
 geom=vec4(N*.5+.5,log2(1.-(viewMatrix*vec4(p,1.)).z)/8.);
 label=vec4(0.,0.,0.,1.);
 }`})
 const allIndices=skin.geo.index,hands={}
 for(const side of ['Left','Right']){
  const selected=new Set(skin.cuffs[side+'Wrist'].filter(([,z])=>z>-.134).map(([i])=>i)),a=allIndices.array,b=[]
  for(let j=0;j<a.length;j+=3)if(selected.has(a[j])&&selected.has(a[j+1])&&selected.has(a[j+2]))b.push(a[j],a[j+1],a[j+2])
  hands[side]=new T.Uint32BufferAttribute(b,1)
 }
 const mesh=new T.Mesh(skin.geo,mat);mesh.frustumCulled=false;scene.add(mesh)
 const post=new T.ShaderMaterial({glslVersion:T.GLSL3,depthWrite:false,depthTest:false,
 vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:mono,
 uniforms:uniforms({colors:main.textures[0],geometry:main.textures[1],labels:main.textures[2],style:new T.Vector4(1,.86,0,0),pen:new T.Vector4(0,0,.89,.67),paint:new T.Vector4(),finish:new T.Vector4(0,0,.84,0),quality:2,mode:0})})
 final.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
 let last
 function prepare(s){
  if(s!==last){skin.geo.setIndex(allIndices);skin.deform(s);last=s}
  return skin.geo.boundingBox
 }
 function fit(state,yaw=0,tilt=0,ratio=.9,all=false){
  const box=prepare(state),ctr=box.getCenter(V()),a=skin.geo.attributes.position.array
  let r=0,l=0,h=0
  const q=new T.Quaternion().setFromEuler(new T.Euler(-tilt*rad,yaw*rad,0,'YXZ')).invert(),p=V()
  for(let i=0;i<a.length;i+=3){
   p.fromArray(a,i).sub(ctr).applyQuaternion(q)
   r=Math.max(r,Math.hypot(p.x,p.z));l=Math.max(l,Math.abs(p.x));h=Math.max(h,Math.abs(p.y))
  }
  if(state.board){l=Math.max(l,.81+Math.abs(ctr.x));h=Math.max(h,Math.abs(ctr.y-state.air)+.06)}
  return {ctr,span:Math.max(.65,h,(all?Math.max(l,r):l)/ratio)*2.2,yaw,tilt}
 }
 function draw(ctx,s,mode,view,w,h,selected='',support=false){
  prepare(s)
  const {span,yaw,tilt,ctr}=view
  const ratio=w/h
  if(gl.domElement.width!==w||gl.domElement.height!==h){gl.setSize(w,h,false);main.setSize(w,h)}
  Object.assign(cam,{top:span*.5,bottom:-span*.5,left:-span*ratio*.5,right:span*ratio*.5})
  cam.rotation.set(-tilt*rad,yaw*rad,0,'YXZ')
  skin.geo.setIndex(hands[view.hand]||allIndices)
  if(view.hand){
   const wrist=s.nodes[view.hand+'Wrist'],sign=view.hand==='Left'?1:-1
   cam.quaternion.copy(wrist.q).multiply(new T.Quaternion().setFromEuler(new T.Euler(-tilt*rad,(yaw-90*sign)*rad,Math.PI,'YXZ')))
  }
  cam.position.copy(V(0,0,4).applyQuaternion(cam.quaternion).add(ctr));cam.updateProjectionMatrix()
  mat.uniforms.diagnostic.value=mode
  post.uniforms.mode.value=mode===0?1:0
  post.uniforms.style.value.y=mode===2?.32:.91
  post.uniforms.pen.value.w=mode===2?0:.67
  gl.setClearColor(0xffffff,1);gl.setRenderTarget(main);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(final,ortho)
  skin.geo.setIndex(allIndices);ctx.drawImage(gl.domElement,0,0)
  const xy=v=>{const p=v.clone().project(cam);return [(1+p.x)*w/2,(1-p.y)*h/2]}
  const points=Object.fromEntries(Object.entries(s.nodes).map(([k,v])=>[k,xy(v.p)]))
  const size=Math.max(1,h/span/295)
  ctx.save()
  if(!view.hand&&s.board&&mode!==0){
   ctx.lineWidth=size;ctx.strokeStyle='#777';ctx.beginPath()
   for(let x of [-1,1])for(let i=0;i<=16;i++){
    const f=Math.PI*(i/16-.5)
    ctx.lineTo(...xy(V(x*(.623+.155*Math.cos(f)),0,x*.155*Math.sin(f)).applyAxisAngle(V(1,0,0),s.edge*rad).add(V(0,s.air,0))))
   }
   ctx.closePath();ctx.stroke()
  }
  if(view.hand)for(const key of Object.keys(points))if(!key.startsWith(view.hand)||(!digitKey(key)&&!key.endsWith('Wrist')&&!key.endsWith('Hand')))delete points[key]
  if(mode===2){
   for(const [key,n] of Object.entries(s.nodes))if(n.parent&&points[key]&&points[n.parent]){
    const [x,y]=points[key],[u,v]=points[n.parent],a=Math.atan2(y-v,x-u)
    const b=Math.min(digitKey(key)?(view.hand?5:1.1):5*size,Math.hypot(y-v,x-u)*.12)
    ctx.beginPath();ctx.moveTo(u,v)
    for(const k of [1,-1]){
     ctx.lineTo(.72*u+.28*x-k*b*Math.sin(a),.72*v+.28*y+k*b*Math.cos(a));ctx.lineTo(...(k>0?[x,y]:[u,v]))
    }
    ctx.fillStyle='#24262a';ctx.fill()
   }
   for(const [key,[x,y]] of Object.entries(points)){
    ctx.beginPath();ctx.arc(x,y,(key===selected?6:(digitKey(key)||/Toe|Hallux/.test(key))&&!view.hand?1.1:3.15)*Math.min(size,1.55),0,Math.PI*2)
    ctx.fillStyle=key===selected?'#151619':'white';ctx.fill();ctx.lineWidth=Math.min(1.7,size*1.45);ctx.strokeStyle='#1d2023';ctx.stroke()
   }
  }
  if(support&&!view.hand&&mode!==0&&s.support){
   ctx.lineWidth=1.6;ctx.strokeStyle='#111';ctx.fillStyle='white'
   for(const v of s.support.samples)if(v.active){
    ctx.beginPath();ctx.arc(...xy(v.site),Math.min(5,3*size),0,Math.PI*2);ctx.fill();ctx.stroke()
   }
   const [x,y]=xy(s.support.com)
   ctx.fillStyle='#141414';ctx.fillRect(x-7,y-1,14,2);ctx.fillRect(x-1,y-7,2,14)
   if(s.support.wall||s.support.seat){
    const wall=s.support.wall
    ctx.setLineDash([5,4]);ctx.beginPath()
    for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1],[-1,0]])ctx.lineTo(...xy(wall?V(.35*a,1.1+.64*b,wall):V(.25*a,s.support.seat,s.support.seatZ-.65+.37*b)))
    ctx.stroke()
   }
  }
  ctx.restore();return points
 }
 function handView(state,side,yaw=0,tilt=0,ratio=1){
  const w=state.nodes[side+'Wrist']
  return {hand:side,span:Math.max(.254,.232/ratio),ctr:V(side==='Left'?-.028:.028,-.086,.014).applyQuaternion(w.q).add(w.p),yaw,tilt}
 }
 return {draw,fit,prepare,skin,gl,handView}
}
