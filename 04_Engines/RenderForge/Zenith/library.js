import * as T from 'three'
import {finish} from './finish.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import art from './design/library/stone.png'
let slab
export async function prepareLibrary(){
 if(slab)return
 const img=new Image();img.src=art;await img.decode()
 const c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
 const data=ctx.getImageData(0,0,w,h).data
 const n=new Uint8Array(data.length),r=n.slice()
 for(let i=0;i<data.length;i+=4){
 const a=((data[i-4]??0)-(data[i+4]??0))*.06,b=((data[i+w*4]??0)-(data[i-w*4]??0))*.06
 n[i]=128+a;n[i+1]=128+b;n[i+2]=255;n[i+3]=255
 r[i]=r[i+1]=r[i+2]=232-data[i]*.35;r[i+3]=255
 }
 function map(d){
 const t=new T.DataTexture(d,w,h)
 t.flipY=t.generateMipmaps=t.needsUpdate=true;t.anisotropy=8
 t.wrapS=t.wrapT=T.MirroredRepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 return t
 }
 slab=new T.MeshStandardMaterial({color:new T.Color(1.65,1.6,1.6),map:map(new Uint8Array(data.buffer)),normalMap:map(n),roughnessMap:map(r),roughness:.43})
 slab.map.colorSpace=T.SRGBColorSpace
}
const pi=Math.PI
function shop(scene,name,x,z){
 const group=new T.Group(),bins=new Map()
 group.name=name;group.position.set(x,0,z);scene.add(group)
 function cut(m,g,x,y,z){
 g.translate(x,y,z)
 if(!bins.has(m))bins.set(m,[])
 bins.get(m).push(g.index?g.toNonIndexed():g)
 }
 function box(m,x,y,z,w,h,d,r=0){
 const g=r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d)
 if(m===slab){
 const {position:p,uv,normal:n}=g.attributes
 for(let i=0;i<p.count;i++){
 const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
 let u=a+x,v=b+y
 if(Math.abs(n.getY(i))>.7)v=c+.6
 else if(Math.abs(n.getX(i))>.7)u=c
 if(y>1.5 && Math.abs(n.getZ(i))>.7)u=Math.abs(u)
 uv.setXY(i,.16+u/2.44,(v-1.25)/3+.1)
 }
 }
 cut(m,g,x,y,z)
 }
 function round(m,x,y,z,r,h,rt=r){cut(m,new T.CylinderGeometry(rt,r,h,28),x,y,z)}
 function lathe(m,x,y,z,path,s=1){
 cut(m,new T.LatheGeometry(path.map(([a,b])=>new T.Vector2(a*s,b*s)),72),x,y,z)
 }
 function commit(){
 for(const [m,g] of bins){
 const o=new T.Mesh(mergeGeometries(g),m);o.castShadow=o.receiveShadow=true
 o.name=name+' • '+(m.name||m.color.getHexString());group.add(o)
 }
 }
 return {group,box,cut,round,lathe,commit}
}
const fireGLSL=`
uniform float t;
varying vec2 p;
float hash(vec2 a){vec3 q=fract(vec3(a.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 a){
 vec2 j=floor(a),f=fract(a);f=f*f*(3.-2.*f);
 return mix(mix(hash(j),hash(j+vec2(1,0)),f.x),mix(hash(j+vec2(0,1)),hash(j+1.),f.x),f.y);
}
void main(){
 vec2 q=p*vec2(16.,4.)-vec2(0.,2.5*t);
 q.x+=(noise(q*.6)-.5)*(1.+3.*p.y);
 float v=noise(q)*.55+.3*noise(q*2.4)+.15*noise(q*5.4);
 float k=(1.-smoothstep(.0,.51,abs(p.x-.5)))*.64+.36;
 float fuel=.60+.40*noise(vec2(q.x*1.38,t*.45));
 float a=((v-.255)*1.95*k-p.y*.64)*fuel - .073;
 float alpha=smoothstep(.0,.13,a)*smoothstep(.0,.055,p.y)*smoothstep(.0,.06,min(p.x,1.-p.x))*(1.-smoothstep(.78,1.,p.y));
 alpha*=.77; gl_FragColor=vec4(mix(vec3(1.65,.081,.002),vec3(3.4,1.13,.14),smoothstep(.0,.65,a)),alpha);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function library(scene,block){
 const brass=finish('brass',0xffc676),bronze=finish('brass',0xb57646),liner=finish('brass',0x653d28)
 const walnut=finish('oak',0x906049),ebony=finish('oak',0x492c21),iron=finish('stone',0x28211f)
 const electric=[],flames=[]
 let seed=12577
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function lamp(x,y,z,p,r){
 const l=new T.PointLight(0xffb664,p,r,1.65)
 l.position.set(x,y,z);scene.add(l);electric.push([l,p])
 }
 const fire=new T.PointLight(0xff7221,3.3,4)
 fire.position.set(-6,.72,8.75);scene.add(fire)
 block(-6,8.26,7.65,.76)
 {
 const {group,cut,box,commit}=shop(scene,'hearth',-6,0)
 box(iron,0,.056,8.25,3.19,.112,.75,.012)
 box(slab,0,.241,8.32,3.53,.258,.91,.013)
 box(iron,0,.935,7.966,3.14,1.13,.14)
 for(const s of [-1,1]){
 box(slab,s*.82,2.681,8.29,1.639,2.398,.6,.006)
 box(slab,s*1.535,.926,8.29,.21,1.112,.6,.007)
 }
 for(let i=0;i<3;i++){
 const w=2.86-i*.236,h=1.482-i*.116,z=8.55-i*.125,m=[bronze,liner,iron][i]
 box(m,0,h-.058,z-.075,w,.116,.15,.005)
 box(brass,0,h-.11,z,w-.218,.008,.008)
 for(const s of [-1,1]){
 box(m,s*(w/2-.059),h/2+.127,z-.075,.118,h-.486,.15,.005)
 box(brass,s*(w/2-.113),h/2+.127,z,.008,h-.486,.008)
 }
 }
 box(brass,1.012,2.508,8.602,.032,2.743,.024,.004)
 const char=finish('oak',0x241911);char.roughness=.94
 const coal=[.005,.025,.083,.27,.66].map(emissiveIntensity=>new T.MeshStandardMaterial({map:iron.map,normalMap:iron.normalMap,color:0x120e0b,emissive:0xff2703,emissiveMap:iron.map,emissiveIntensity}))
 box(iron,0,.383,8.205,2.12,.026,.356,.007)
 for(let i=0;i<476;i++){
 const x=rand()*1.96-.98,z=8.068+rand()*.281,f=1-Math.abs(x),r=.009+rand()*.024
 const g=new T.IcosahedronGeometry(r,i%4?0:1).scale(.71+rand()*.77,.5+rand()*.48,.69+rand()*.39).rotateY(rand()*6).rotateX(rand())
 cut(coal[Math.floor(rand()*(z>8.32?2:5))],g,x,.396+rand()*.021+f*.027,z)
 }
 for(const s of [-1,1]){
 const g=new T.CylinderGeometry(.065,.082,.879,14,10)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.12*Math.cos(x*162+y*6+z*146)
 p.setXYZ(i,x*r,y,z*r)
 }
 g.computeVertexNormals()
 cut(char,g.rotateZ(s*1.29),s*.362,.574,8.224+s*.019)
 }
 for(let i=0;i<2;i++){
 const uniforms={t:{value:i*19.7}};flames.push(uniforms)
 const m=new T.ShaderMaterial({uniforms,depthWrite:false,side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:fireGLSL})
 const mesh=new T.Mesh(new T.PlaneGeometry(1.93,i?.46:.735),m)
 mesh.name='combustion';mesh.position.set(0,i?.616:.766,8.141+i*.18);group.add(mesh)
 }
 commit()
 }
 const bindings=[0x694630,0x294344,0x975238,0xaf8054,0x30313c,0x66453b].map((c,i)=>finish(i%2?'linen':'leather',c))
 const paper=finish('linen',0xfadbb0)
 function strip(fn){
 const canvas=document.createElement('canvas');canvas.width=8;canvas.height=128
 const c=canvas.getContext('2d')
 for(let i=0;i<128;i++){
 const l=fn(i);c.fillStyle='rgb('+l+','+l+','+l+')';c.fillRect(0,i,8,1)
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return t
 }
 const leaves=new T.MeshStandardMaterial({color:0xe7c298,roughness:.93,map:strip(i=>i%7?179+rand()*70:81)})
 const led=new T.MeshStandardMaterial({color:0xffd99e,emissive:0xffb455})
 for(const side of [-1,1]){
 const x0=-6+side*2.62
 const {cut,box,round,commit}=shop(scene,side<0?'shelves':'east archive',x0,0)
 // Rebate at each base clears the extended hearth.
 for(let i=0;i<6;i++)box(i%3?ebony:walnut,(i-2.5)*.28,1.9375,7.954,.2798,3.875,.128,.001)
 box(ebony,0,.46,8.234,1.68,.92,.487,.009)
 box(walnut,0,.051,8.258,1.687,.102,.554,.007)
 box(walnut,0,3.843,8.251,1.92,.063,.71,.009)
 for(let j=0;j<6;j++){
 const y=.171+j*.137
 box(walnut,0,y,8.502,1.456,.133,.051,.006)
 box(brass,0,y,8.534,.208,.078,.011,.003)
 box(paper,0,y,8.541,.168,.05,.004)
 for(let k=0;k<=j;k++)box(ebony,k*.016-j*.008,y,8.544,.006,.018,.003)
 for(let s of [-1,1]){
 cut(brass,new T.CylinderGeometry(.019,.011,.03,14).rotateX(pi/2),s*.479,y,8.539)
 cut(brass,new T.SphereGeometry(.018,10,6),s*.479,y,8.56)
 }
 }
 for(let s of [-1,1]){
 const x=.78*s
 box(walnut,.858*s,2.34,8.238,.091,2.953,.612,.006)
 round(brass,x,1.93,8.567,.039,3.85)
 round(brass,x,.064,8.567,.067,.128)
 for(let j=0;j<=5;j++){
 const y=.917+j*.579
 round(brass,x,y,8.567,.056,.084)
 for(const a of [-1,1]){
 round(bronze,x,y+a*.041,8.567,.058,.005)
 cut(brass,new T.SphereGeometry(.009,8,5),x,y+a*.019,8.623)
 }
 }
 }
 for(let j=0;j<=5;j++){
 const y=.917+j*.579
 box(walnut,0,y,8.269,1.668,.049,.571,.006)
 box(led,0,y-.027,8.48,1.53,.006,.013)
 if(j===5)break
 const base=y+.0245
 const show=j===(side<0?1:3)
 const shift=show?0:side*[-.18,.20,.11,-.12,.22][j]
 if(show){
 const cx=.024
 round(brass,cx,base+.023,8.284,.134,.046,.088)
 round(brass,cx,base+.081,8.284,.015,.076)
 if(side<0){
 for(const [a,b] of [[0,0],[.92,.28],[.24,.9],[-1.26,-.34]]){
 cut(brass,new T.TorusGeometry(.189,.006,6,48).rotateX(a).rotateY(b),cx,base+.304,8.284)
 }
 round(brass,cx,base+.303,8.284,.005,.414)
 cut(brass,new T.SphereGeometry(.041,24,16),cx,base+.304,8.284)
 }else{
 const moon=finish('stone',0xdcd6c8)
 moon.normalScale.setScalar(5)
 cut(moon,new T.SphereGeometry(.175,36,24),cx,base+.287,8.284)
 cut(brass,new T.TorusGeometry(.193,.006,6,48).rotateY(.66),cx,base+.287,8.284)
 }
 }else{
 for(let i=0;i<(j+side+6)%3+2;i++){
 const dx=shift+.024*rand()-.012,dz=8.293+rand()*.056
 box(bindings[(j+i+2+side)%6],dx,base+.034+i*.068,dz,.399,.067,.276,.008)
 box(leaves,dx,base+.034+i*.068,dz+.137,.381,.049,.005)
 }
 }
 for(let s of [-1,1]){
 let off=.718
 while(off>.31+shift*s){
 const w=.046+rand()*.047,h=.287+rand()*.17,x=(off-w*.5)*s,z=8.253+rand()*.067
 const m=bindings[Math.floor(rand()*6)]
 box(paper,x,base+h/2,z,w-.009,h-.011,.279)
 for(let a of [-1,1])box(m,x+a*(w/2-.002),base+h/2,z,.004,h,.288)
 cut(m,new T.CylinderGeometry(w/2,w/2,h,10,1,true,-pi/2,pi).scale(1,1,.024/w),x,base+h/2,z+.144)
 for(const f of [.075,.15,.689,.879])box(brass,x,base+h*f,z+.156,w*.67,.003,.004)
 const tier=Math.floor(rand()*3)
 for(let l=0;l<2+tier;l++){
 box(brass,x,base+h*.824-l*.009,z+.156,w*(.33+rand()*.24),.003,.003)
 }
 cut(brass,new T.OctahedronGeometry(w*.089).scale(1,1.65,.31),x,base+h*.36,z+.156)
 off-=w+.003
 }
 }
 }
 lamp(x0,2.22,8.87,1.04,2.42)
 commit()
 }
 const copper=finish('brass',0xd88252)
 copper.map=null;copper.normalScale.setScalar(.19)
 copper.roughnessMap=slab.roughnessMap.clone()
 copper.roughnessMap.repeat.set(4,1)
 copper.roughness=.35
 const glass=new T.MeshStandardMaterial({color:0xcab9a2,emissive:0xffc079,roughness:.37,emissiveMap:strip(i=>46+209*Math.pow(i/127,2.1))})
 const cable=finish('linen',0x503725)
 for(const [x,z,y,r,ceiling] of [[-6,11.25,2.7,.425,3.845],[-7.15,10.83,2.93,.285,3.96],[-4.85,10.83,2.81,.285,3.96],[5.94,11.3,3.02,.285,3.845]]){
 const {cut,lathe,round,commit}=shop(scene,x===-6?'pendant':'reading light '+x,x,z)
 lathe(glass,0,y,0,[[.001,-.326],[.14,-.32],[.32,-.289],[.47,-.249],[.555,-.236],[.6,-.192],[.6,-.145],[.001,-.145]],r)
 lathe(copper,0,y,0,[[.59,-.216],[.656,-.216],[.664,-.208],[.664,-.104],[.744,-.103],[.986,-.016],[1,0],[.993,.013],[.716,.104],[.596,.146],[.58,.182],[.67,.245],[.676,.26],[.662,.266],[.29,.299],[.126,.30],[.126,.007],[.59,-.216]],r)
 for(const [a,h] of [[.616,-.216],[.996,.005],[.672,.257],[.663,-.184]]){
 cut(brass,new T.TorusGeometry(r*a,.003,8,72).rotateX(pi/2),0,y+h*r,0)
 }
 for(const [a,b,w] of [[.26,.437,.154],[.428,.529,.088],[.519,.575,.047]])round(brass,0,y+(a+b)*r/2,0,w*r,(b-a)*r)
 round(bronze,0,ceiling-.018,0,.086,.036)
 round(brass,0,ceiling-.048,0,.029,.035)
 const start=y+.56*r
 for(const sign of [-1,1]){
 const path=new T.CatmullRomCurve3(Array.from({length:201},(_,i)=>{
 const h=(ceiling-.06-start)*i/200
 return new T.Vector3(.004*Math.sin(h*118)*sign,start+h,.004*Math.cos(h*118)*sign)
 }))
 cut(sign===1?bronze:cable,new T.TubeGeometry(path,196,.004,6,false),0,0,0)
 }
 commit()
 }
 lamp(-5.9,2.28,11.1,3.25,5.9);lamp(5.94,2.66,11.3,6.7,6)
 return ({time=0,lights=true})=>{
 glass.emissiveIntensity=lights?2.36:0
 led.emissiveIntensity=lights?1.1:0
 electric.forEach(([l,p])=>l.intensity=lights?p:0)
 flames.forEach((f,i)=>f.t.value=time+i*19.7)
 fire.intensity=3.3+.26*Math.sin(time*11)+.28*Math.sin(time*21)
 }
}
