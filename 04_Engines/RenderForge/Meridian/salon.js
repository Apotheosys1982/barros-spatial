import {sofa} from './sofa.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {ParametricGeometry} from 'three/addons/geometries/ParametricGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish} from './finish.js'
export async function salon(scene,block){
 const V=T.Vector3,pi=Math.PI
 // Soft contact field in floor coordinates. Keep the trace free of proxy shading.
 if(scene.isScene && scene.userData.contact!==false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d')
 function ao(x,z,w,d,blur,alpha){
 c.fillStyle='rgba(0,0,0,'+alpha+')';c.filter='blur('+blur+'px)'
 c.beginPath();c.roundRect((x+10-w/2)*64,(z-8-d/2)*512/6,w*64,d*512/6,Math.min(w,d)*24);c.fill()
 }
 for(const [x,z,w,d] of [[-5.94,11.2,1,1],[-7.68,10.38,.82,.82],[-7.68,12.06,.82,.82],[-6,8.43,7.4,.5]]){
 ao(x,z,w+.34,d+.34,16,.66);ao(x,z,w,d,4,.88)
 }
 // Suspended deck. Anchor the four feet only. The bake handles the clear span.
 for(const x of [-1,1])for(const z of [-1,1]){
 ao(-3.99+x*.415,11.2+z*1.346,.16,.16,3,.39)
 ao(-3.99+x*.415,11.2+z*1.346,.068,.068,1,.74)
 }
 const o=new T.Mesh(new T.PlaneGeometry(8,6),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
 o.position.set(-6,.034,11);o.rotation.x=-pi/2;scene.add(o)
 }
 const oak=finish('oak',0x885233),hide=finish('leather',0xa7552c),linen=finish('linen',0xffeed7),trim=finish('leather',0x653522),metal=finish('brass',0xc38a53),rock=finish('travertine',0xffdfa9),rug=finish('linen',0x99806b),dark=finish('stone',0x38322f)
 for(const key of ["map","normalMap","roughnessMap"]){rug[key]=rug[key].clone();rug[key].repeat.set(19,16)}
 let parent
 function group(name,x,z,yaw,w,d){
 parent=new T.Group();parent.name=name;parent.position.set(x,.03,z);parent.rotation.y=yaw;scene.add(parent)
 if(w)block(x,z,w,d,yaw)
 }
 function add(g,m,x=0,y=0,z=0){
 const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 function round(m,w,h,d,r,...p){return add(new RoundedBoxGeometry(w,h,d,4,r),m,...p)}
 function lathe(m,pts,...p){return add(new T.LatheGeometry(pts.map(v=>new T.Vector2(...v)),80),m,...p)}
 function cord(m,points,r=.005,closed=false){
 add(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),64,r,6,closed),m)
 }
 function batch(){
 const map=new Map()
 for(const o of parent.children){o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.applyMatrix4(o.matrix);if(!map.has(o.material))map.set(o.material,[]);map.get(o.material).push(g)}
 parent.clear()
 for(const [m,list] of map){const o=add(mergeGeometries(list),m);o.castShadow=o.receiveShadow=true}
 }
 for(const side of [-1,1]){
 group('Saddle chair '+side,-7.68,11.22+side*.84,pi/2+side*.37,1.06,1.04)
 lathe(metal,[[0,0],[.34,0],[.35,.02],[.35,.085],[.34,.1],[.24,.1],[.24,.16],[0,.16]])
 lathe(hide,[[0,.105],[.41,.11],[.48,.16],[.49,.36],[.455,.43],[0,.43]])
 const shell=(u,v,r)=>{
 const a=(u-.5)*4.45,k=Math.cos(a),height=.72+.225*k
 const pleat=Math.abs(Math.cos(a*8))**20
 const radius=r+.046*v+v*(1-v)*(.026*Math.cos(a*6)+(r<.38?Math.sin(pi*u)*(.085*pleat+.016*Math.sin(43*a+3*v)):0))
 return new V(Math.sin(a)*radius,.14+v*(height-.14),-k*radius)
 }
 const strip=(m,fn)=>{m.side=T.DoubleSide;add(new ParametricGeometry((u,v,p)=>p.copy(fn(u,v)),144,16),m)}
 strip(oak,(u,v)=>shell(u,v,.51))
 strip(hide,(u,v)=>shell(u,v,.38-.035*Math.sin(pi*v)))
 strip(hide,(u,v)=>shell(u,1,.38+.13*v).add(new V(0,.043*Math.sin(pi*v),0)))
 for(const u of [0,1])strip(hide,(a,b)=>shell(u,b,.38+.13*a-.035*(1-a)*Math.sin(pi*b)).add(new V(0,.043*Math.sin(pi*a)*b,0)))
 cord(trim,Array.from({length:60},(_,i)=>shell(i/59,1,.506)),.009)
 for(const u of [.32,.68])cord(trim,Array.from({length:12},(_,i)=>shell(u,i/11,.379-.035*Math.sin(pi*i/11))),.004)
 for(const u of [0,1]){
 const run=v=>shell(u,v,.485).add(new V(0,.021*v,.002))
 cord(trim,Array.from({length:16},(_,i)=>run(i/15)),.006)
 for(let i=0;i<14;i++){
 const p=run(.06+i*.068)
 add(new T.SphereGeometry(.009,8,6),metal,p.x,p.y,p.z)
 }
 }
 lathe(hide,[[0,.29],[.39,.3],[.432,.34],[.432,.406],[.41,.44],[.33,.463],[0,.47]],0,0,.054)
 add(new T.TorusGeometry(.43,.006,8,72),trim,0,.409,.054).rotation.x=pi/2
 batch()
 }
 const couch=await sofa()
 couch.position.set(-3.99,.029,11.2);couch.rotation.y=-pi/2
 scene.add(couch);block(-3.99,11.2,3.11,1.13,-pi/2)
 group('Meridian table',-5.94,11.2,0,1.61,1.32)
 if(scene.userData.contact!==false){
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 for(const [blur,alpha] of [[14,.42],[4,.76]]){
 ctx.filter='blur('+blur+'px)';ctx.fillStyle='rgba(30,14,5,'+alpha+')'
 ctx.fillRect(256+.01*384,256-.017*384,123,90)
 ctx.beginPath();ctx.arc(256-.26*384,256+.06*384,41,0,2*pi);ctx.fill()
 }
 const m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false})
 const shadow=new T.Mesh(new T.PlaneGeometry(512/384,512/384),m)
 shadow.rotation.x=-pi/2;shadow.position.set(-5.94,.471,11.2);scene.add(shadow)
 }
 lathe(metal,[[0,0],[.48,0],[.48,.045],[0,.045]])
 lathe(oak,[[0,.04],[.49,.04],[.49,.36],[0,.36]])
 for(let i=0;i<76;i++)add(new T.CylinderGeometry(.02,.02,.313,10),oak,.493*Math.cos(i*pi/38),.199,.493*Math.sin(i*pi/38))
 lathe(rock,[[0,.35],[.785,.35],[.81,.36],[.82,.38],[.82,.424],[.81,.44],[0,.44]]).scale.z=.82
 for(let i=0;i<3;i++)round([dark,rug,trim][i],.32,.035,.235,.004,.17,.46+i*.037,.1).rotation.y=i*.15
 lathe(rock,[[0,0],[.1,0],[.14,.08],[.13,.16],[.075,.195],[.072,.236],[.057,.236],[.055,.175]],-.26,.44,.06)
 for(let i=0;i<16;i++){
 let a=i*2.4,q=new V(-.26+.25*Math.sin(a),.82+.14*Math.cos(7*a),.06+.2*Math.cos(a))
 cord(oak,[new V(-.26,.615,.06),new V(-.26,.68,.06),q],.003)
 for(let j=0;j<5;j++)add(new T.IcosahedronGeometry(.018,1),rock,q.x+.024*Math.sin(j),q.y-j*.014,q.z+.018*Math.cos(j))
 }
 batch()
 group('Pleated wool',0,0,0)
 const curtain=finish('linen',0xd9baa1);curtain.side=T.DoubleSide
 for(const z of [8.37,13.54]){
 add(new ParametricGeometry((u,v,p)=>{
 const fold=16*pi*u+.3*Math.cos(v*6+u*3)
 p.set(-9.68+.082*Math.cos(fold)+.028*Math.sin(fold*2),.03+v*3.69+.023*Math.cos(fold)*(1-v),z+(u-.5)*(.78+.19*(1-v)))
 },136,16),curtain)
 }
 batch()
 group('Hand bound rug',-5.95,11.2,0)
 round(rug,5.75,.021,3.72,.01,0,-.012,0)
 for(let i=0;i<2;i++){
 for(const s of [-1,1]){
 round(trim,5.52-i*.06,.003,.012,.001,0,0,s*(1.76-i*.03))
 round(trim,.012,.003,3.52-i*.06,.001,s*(2.76-i*.03),0,0)
 }}
 batch()
}
