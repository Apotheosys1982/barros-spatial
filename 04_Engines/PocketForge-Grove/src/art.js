import * as T from 'three'
import {reveal} from './reveal.js'
const {sin,cos,PI}=Math,tau=PI*2
function rng(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
const pal={wood:'#975133',bark:'#684039',grass:'#709248',path:'#e9ac69',brick:'#ae5844',stone:'#a49a9c',roof:'#197b80',cloth:'#155985',ceramic:'#60c9b2',metal:'#f9ad4c',water:'#19819d',glass:'#ffb850',glow:'#ffca55',dark:'#352438',leaf:'#418b52',pink:'#ef738a',flora:'#95bc45',blue:'#ffc76a',foam:'#8cebe0'}
function tex(k,n,r){
 let c=document.createElement('canvas');c.width=c.height=n;let g=c.getContext('2d')
 const fill=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
 fill(pal[k],0,0,n,n)
 for(let i=0;i<n*n*.43;i++)fill(r()<.4?'#fff5962e':'#2d1a4925',r()*n,r()*n,k==='water'?5:1,1)
 if(['wood','bridge','bark'].includes(k)){
  for(let j=0;j<n;j+=n/4){fill('#281328aa',0,j,n,1);fill('#ffc06955',0,j+1,n,1)}
  for(let j=0;j<n;j++)fill('#26163c42',r()*n,r()*n,2+~~(r()*6),1)
 }
 if(['stone','brick','roof'].includes(k))for(let y=0;y<4;y++)for(let x=-1;x<3;x++){
  let w=n/2,h=n/4,u=x*w+(y%2)*h,v=y*h
  fill('#1d163aab',u,v,w,1);fill('#241835a8',u,v,1,h);fill('#ffdb9255',u+1,v+1,w-2,1);fill(r()<.5?'#110b3422':'#fcd18628',u+1,v+1,w-1,h-1)
  if(k==='roof')fill('#68efea55',u+1,v+h-2,w-2,2)
 }
 if(['leaf','pink','flora','blue'].includes(k)){
  g.clearRect(0,0,n,n)
  let grass=k==='flora'||k==='blue'
  for(let j=0;j< (grass?25:150);j++){
   let a=tau*r(),b=Math.sqrt(r()),x=(.5+.41*b*sin(a))*n,y=(.5+.38*b*cos(a))*n,v=(1-y/n)+r()*.34
   if(grass){
    const top=~~(y*.85)
    fill('#305544',x,top,1,n-top);fill('#81ae41',x+1,top,2,3)
    if(j%4===0){fill(k==='blue'?'#ae9afa':'#ffeda6',x-1,top-2,4,3);fill('#ff9631',x,top-1,2,2)}
   }else{
    const px=k==='pink'?['#5e234b','#ad456d','#ea7098','#ffb99e','#ffe5af']:['#14323d','#195148','#278052','#74ac41','#cadb56']
    const l=Math.max(0,Math.min(4,~~(v*5)-1))
    fill(px[Math.max(0,l-1)],x-2,y,5,4);fill(px[l],x-2,y-1,4,3);fill(px[Math.min(4,l+1)],x-1,y-2,2,2)
   }
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
function glowMap(){
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),a=g.createRadialGradient(32,32,0,32,32,32)
 for(const [v,u] of [[0,1],[.17,.55],[.45,.18],[1,0]])a.addColorStop(v,'rgba(255,255,255,'+u+')')
 g.fillStyle=a;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)
}
export function buildWorld(m,scene,opt={}){
 const r=rng(7227),q=rng(881),mats={},bags={},lights=[],wheels=[],wind=[],stars={},halos=[],map=glowMap(),t0=performance.now()
 const geo={b:new T.BoxGeometry(),p:new T.PlaneGeometry(),c:new T.CylinderGeometry(.5,.5,1,12),t:new T.CylinderGeometry(.11,.5,1,12),s:new T.SphereGeometry(.5,12,8),d:new T.SphereGeometry(.5,20,8,0,tau,0,PI/2),h:new T.IcosahedronGeometry(.5,0),a:new T.TorusGeometry(.5,.038,5,24)}
 const large=new Set(m.objects.filter(o=>['tree','blossom','oak','house','mill','dome','glasshouse','bookcase'].includes(o.asset)).map(o=>o.id))
 const cover=reveal(scene,large),banks=[],shrubs=[]
 let owner=null,base=new T.Matrix4()
 const V=(...a)=>new T.Vector3(...a),M=(x,y,z,w,h,d,a,b,c)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(a,b,c)),V(w,h,d))
 function add(shape,k,x,y,z,w,h,d,a=0,b=0,c=0,color=0xffffff){
  const key=shape+k
  if(!mats[k]){
   let cut=['leaf','pink','blue','flora'].includes(k),hot=k==='glow'||k==='glass'
   let texture=tex(k,cut?32:opt.density||16,q)
   mats[k]=new T.MeshLambertMaterial({map:texture,alphaTest:cut?.5:0,side:cut?T.DoubleSide:T.FrontSide,emissive:hot?(k==='glow'?0xffa926:0x803622):k==='water'?0x063854:cut?0x0c1615:0x04020a,emissiveMap:hot?null:texture})
   if(cut){
    const clock={value:0};wind.push(clock)
    mats[k].onBeforeCompile=s=>{s.uniforms.wind=clock;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x+=.043*uv.y*sin(wind+instanceMatrix[3].x*1.9+instanceMatrix[3].z);')}
   }
  }
  const row=bags[key]??={shape,k,items:[]}
  row.items.push([M(x,y,z,w,h,d,a,b,c).premultiply(base),new T.Color(color).multiplyScalar(.8+r()*.36),owner])
 }
 const box=(...a)=>add('b',...a),cyl=(...a)=>add('c',...a),ball=(...a)=>add('s',...a)
 function limb(k,x,y,z,u,v,f,width){
  let a=V(x,y,z),b=V(u,v,f),mid=a.clone().lerp(b,.5),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize()))
  cyl(k,...mid.toArray(),width,a.distanceTo(b),width,e.x,e.y,e.z)
 }
 function glow(x,y,z,w,str=1){
  const s=new T.Sprite(new T.SpriteMaterial({map,color:0xff9630,opacity:.58,depthWrite:false,blending:T.AdditiveBlending}))
  s.position.copy(V(x,y,z).applyMatrix4(base));s.scale.setScalar(w);scene.add(s);halos.push(s);cover.attach(owner,s);if(str)lights.push([s.position,str])
 }
 function bush(x,y,z,w,k='leaf'){
  add('p',k,x,y,z,w,w*.85,1,-.38,r()*.65-.32,r()*.44-.22)
  add('p',k,x,y-.07,z,w,w*.78,1,-1.12,0,r()*2)
 }
 function shrub(x,y,z,w,k){
  const prev=owner
  owner='wild-'+shrubs.length
  shrubs.push({id:owner,x,z,pink:k==='pink',loot:true,asset:'undergrowth'})
  bush(x,y,z,w,k)
  owner=prev
 }
 function flowers(x,y,z,w=1){add('p',r()<.5?'flora':'blue',x,y+.23*w,z,w,.54*w,1,-.23,r()-.5)}
 function tree(x,y,z,w,k='leaf'){
  cyl('bark',x,y+1.55*w,z,.62*w,3.1*w,.56*w)
  for(let i=0;i<7;i++){
   const u=x+cos(i*2.4)*w,v=z+sin(i*2.4)*w
   limb('bark',x,y+w*1.4,z,u,y+w*2.8,v,w*.19)
   bush(u,y+(2.8+r())*w,v,2.45*w,k)
  }
  bush(x,y+4.2*w,z,3.4*w,k);bush(x,y+.33*w,z+.1,1.6*w)
 }
 function lamp(x,y,z,str=1){
  cyl('bark',x,y+.64,z,.09,1.28,.09)
  for(const l of [.12,1.22,1.68])cyl('metal',x,y+l,z,.29,.08,.29)
  box('glow',x,y+1.45,z,.23,.4,.23)
  for(let i=0;i<4;i++)box('dark',x+.12*(i%2?1:-1),y+1.45,z+.12*(i>1?1:-1),.028,.41,.028)
  add('t','roof',x,y+1.8,z,.43,.21,.43);ball('metal',x,y+1.94,z,.09,.14,.09);glow(x,y+1.45,z,2.4,str)
 }
 function window(x,y,z,s=1){
  cyl('bark',x,y,z,s,.12,s,PI/2);cyl('glow',x,y,z+.07,s*.81,.11,s*.81,PI/2)
  add('a','metal',x,y,z+.13,s*.89,s*.89,s)
  box('wood',x,y,z+.16,.067,s,.04);box('wood',x,y,z+.16,s,.063,.04);box('wood',x,y-s*.5,z+.1,s+.18,.14,.28)
  flowers(x,y-s*.46,z+.29,s*.8);glow(x,y,z+.25,1.7,0)
 }
 function door(z){
  for(let i=0;i<=10;i++){let a=i*PI/10;box('stone',.76*cos(a),1.13+.76*sin(a),z,.24,.22,.29,0,0,a)}
  box('bark',0,.82,z,1.38,1.64,.18);cyl('wood',0,1.14,z,1.3,.21,1.3,PI/2);box('wood',0,.61,z+.05,1.28,1.19,.14)
  for(let i=-3;i<=3;i++)box('bark',i*.18,.82,z+.136,.025,1.64-Math.abs(i)*.09,.024)
  for(let i of [-1,1]){
   box('stone',i*.78,.56,z,.24,1.16,.3);add('a','metal',i*.15,.83,z+.18,.19,.19,.6)
   lamp(i*1.05,0,z,.6)
  }
  box('stone',0,.06,z+.2,1.68,.12,.37)
 }
 function roof(x,y,z,s){
  for(let j=0;j<5;j++){
   let u=s*(1-j*.16)
   cyl('bark',x,y+j*.19,z,u,.072,u);cyl('roof',x,y+.101+j*.19,z,u+.024,.179,u+.024);for(let i=0;i<12;i++)ball('metal',x+u*.5*cos(i*PI/6),y+.12+j*.19,z+u*.5*sin(i*PI/6),.045,.045,.045)
  }ball('metal',x,y+1,z,.2,.29,.2)
 }
 function oak(){
  cyl('bark',0,2.55,0,2.95,5.4,2.57)
  for(let i=0;i<10;i++){
   let x=cos(i*2.4),z=sin(i*2.4)
   if(z<.68)limb('bark',x*.9,2,z*.9,2*x,.04,2*z,.63)
   limb('bark',0,3.3,0,x*2.98,5.9+r(),z*2,.54)
   for(let j=0;j<3;j++)bush(x*(2+r()*1.8),5.9+r()*1.5,z*2,2.6+r())
   if(z<.68)bush(1.65*x,.4,1.5*z,1.28);if(z<.68)flowers(1.76*x,.45,1.7*z)
  }
  cyl('wood',0,1,1,2.25,2,1.27);door(1.62);roof(0,2.03,1,2.91)
  cyl('wood',.65,3.1,0,4.5,.23,4.5);cyl('stone',.7,3.95,.33,2.94,1.55,2.94)
  for(let i=0;i<22;i++){
   let a=i*tau/22,x=.65+2.17*sin(a),z=2.17*cos(a)
   cyl('bark',x,3.47,z,.085,.72,.085);ball('metal',x,3.85,z,.13,.14,.13)
   limb('wood',x,3.79,z,.65+2.17*sin(a+tau/22),3.79,2.17*cos(a+tau/22),.075)
   if(i%4===0)flowers(x,3.18,z)
  }
  window(.07,4.1,1.74,.9);window(1.25,4.1,1.74,.9);roof(.7,4.76,.33,3.8)
  for(const x of [-1.07,2.25]){box('cloth',x,2.73,1.57,.52,1.07,.08);box('metal',x,2.75,1.63,.22,.22,.04,0,0,.78)}
 }
 function dome(obs){
  cyl('stone',0,.54,0,4.41,1.12,4.41)
  cyl(obs?'brick':'glass',0,1.74,0,4.12,1.45,4.12)
  for(let j=0;j<20;j++){
   let a=j*tau/20,x=sin(a),z=cos(a)
   cyl('dark',x*2.09,1.75,z*2.09,.11,1.49,.11)
   if(j%2)ball('metal',x*2.14,2.46,z*2.14,.16,.24,.16)
   if(z>.3&&Math.abs(x)>.49&&j%2===0){
    window(x*2.12,1.73,z*2.12,.86)
    for(let i=0;i<6;i++)ball(j%2?'pink':'ceramic',x*2.16+.13*cos(i),1.7+.13*sin(i),z*2.12+.31,.17,.17,.14)
   }
   if(z<.87)bush(x*2.27,.31,z*2.22,.99);if(z<.87)flowers(x*2.29,.46,z*2.26)
  }
  for(const y of [1.04,2.46])cyl('metal',0,y,0,4.5,.12,4.5)
  add('d',obs?'cloth':'glass',0,2.52,0,4.26,3.16,4.26)
  for(let i=0;i<9;i++)add('a',obs?'metal':'roof',0,2.51,0,4.32,3.21,1.5,0,i*PI/9)
  for(let i=1;i<4;i++){let s=4.3*cos(i*.38);cyl('metal',0,2.5+1.6*sin(i*.38),0,s,.064,s)}
  ball('metal',0,4.18,0,.42,.61,.42);door(2.18)
  if(obs){
   limb('metal',0,3,1,2.43,4.27,2.8,.51)
   limb('bark',2.11,4.11,2.57,2.52,4.32,2.86,.66)
   limb('roof',2.5,4.31,2.84,2.55,4.335,2.89,.53)
  }else for(let i=0;i<6;i++)ball('pink',.42*cos(i),4.25,.42*sin(i),.56,.92,.55)
 }
 function house(mill){
  box('brick',0,1.23,0,3.64,2.52,2.7)
  for(let i of [-1,1]){
   box(mill?'brick':'roof',i*1.05,3,0,2.69,.23,3.35,0,0,-i*.61)
   box('wood',i*1.05,3,1.68,2.69,.18,.19,0,0,-i*.61)
   box('bark',i*1.77,1.27,1.35,.16,2.52,.18);window(i*1.39,1.39,1.42,.61)
  }
  box('wood',0,2.59,0,1.71,1.71,2.85,0,0,.785);window(0,2.85,1.5,.78);door(1.37)
  box('stone',1.31,3.23,-.55,.51,1.76,.54)
  if(mill){
   const wheel=new T.Group();wheel.applyMatrix4(M(-1.92,1.16,1.9,1,1,1,0,0,0).premultiply(base))
   for(let j=0;j<12;j++){
    let a=j*PI/6
    for(let rim of [false,true]){
     let obj=new T.Mesh(geo.b,rim?mats.wood:mats.bark)
     obj.position.set(cos(a)*(rim?1.1:.55),sin(a)*(rim?1.1:.55),0);obj.rotation.z=a;obj.scale.set(...(rim?[.17,.61,.49]:[1.1,.11,.13]));wheel.add(obj)
    }
   }
   scene.add(wheel);wheels.push(wheel);cover.attach(owner,wheel)
  }
 }
 for(let z=-m.H;z<=m.H;z++)for(let x=-m.W;x<=m.W;x++){
  let t=m.tile(x,z),{kind:k,y}=t
  box(k==='bridge'?'wood':k,x,y-.48,z,1,.96,1)
  if(k==='stone'&&z<-3&&!m.room&&Math.abs(x)===1){
   bush(x,y+.26,z,1.45);flowers(x,y+.52,z,.91)
  }
  if(k==='bridge'){
   for(let j=-1;j<=1;j++)box('wood',x,y-.019,z+j*.331,.995,.04,.315)
   for(let i of [-1,1])if(m.tile(x+i,z)?.kind==='water'){
    owner='rail'+x+','+z+','+i
    cyl('bark',x+i*.42,y+.35,z,.15,.76,.15);ball('metal',x+i*.42,y+.76,z,.17,.17,.17)
    for(let l of [.3,.63])box('wood',x+i*.42,y+l,z,.08,.08,1)
    owner=null
   }
  }else if(k==='water'){
   for(let i=0;i<4;i++)box('foam',x+r()-.5,y+.012,z+r()-.5,.05+r()*.38,.012,.026)
   if(r()<.23)cyl('leaf',x,y+.04,z,.33,.025,.29)
  }else if(k==='grass'){
   if(r()<.58)flowers(x+r()-.5,y,z+r()-.5,.46+r()*.51)
   if(r()<.28&&!m.objects.some(o=>Math.hypot(o.x-x,o.z-z)<1.5))shrub(x,y+.15,z,.85+r()*.35)
  }else if(k==='path'&&r()<.5)add('h','stone',x+r()-.5,y+.002,z+r()-.5,.23+r()*.3,.061,.3)
 }
 if(!m.room){
  for(let i=0;i<126;i++){
   const x=(r()*2-1)*m.W,z=(r()*2-1)*m.H
   if(m.tile(x,z)?.kind!=='grass'||m.objects.some(o=>Math.hypot(x-o.x,z-o.z)<1))continue
   shrub(x,m.floor(x,z)+.18,z,.77+r()*.7,r()<.11?'pink':'leaf');flowers(x-.25,m.floor(x,z)+.33,z+.22,.72)
  }
  for(let x=-m.W;x<=m.W;x+=.52)for(let z of [.22,2.83]){
   if(m.tile(x,1)?.kind!=='water')continue
   const width=.54+r()*.39,height=.23+r()*.4,depth=.48+r()*.33
   banks.push({x,z,width,height,depth})
   add('h','stone',x,.02,z,width,height,depth)
   if(r()<.69)flowers(x,.19,z,.77)
   if(r()<.36)shrub(x,.23,z,.9)
  }
  for(let i=-m.W;i<=m.W;i+=1.5)tree(i,0,-m.H-.3-r(),1+r()*.56,r()<.16?'pink':'leaf')
  for(let i of [-1,1])for(let z=-m.H;z<m.H;z+=1.8){
   owner='border'+i+':'+z;large.add(owner);tree(i*(m.W+1),0,z,.8+r()*.7)
  }
  owner=null
 }else{
  box('brick',0,1.6,-m.H,m.w,3.2,.22)
  for(let x=-m.W;x<=m.W;x+=2){box('bark',x,1.61,-m.H+.18,.18,3.28,.18);window(x+1,2,-m.H+.23,1.14)}
  for(let i of [-1,1])box('wood',i*m.W,.46,0,.23,.92,m.h)
 }
 for(let o of m.objects){
  owner=o.id
  const {asset:k,scale:s,x,z}=o,y=m.floor(x,z)
  base=M(x,y,z,s,s,s,0,o.rotation*PI/180,0)
  if(k==='oak')oak()
  if(k==='dome'||k==='glasshouse')dome(k==='dome')
  if(k==='house'||k==='mill')house(k==='mill')
  if(k==='tree'||k==='blossom')tree(0,0,0,1,k==='tree'?'leaf':'pink')
  if(k==='lamp')lamp(0,0,0,o.light??1)
  if(k==='point')glow(0,1,0,2,o.light??1)
  if(k==='sign'){box('bark',0,.48,0,.11,1,.1);box('wood',0,.88,0,1.19,.42,.12);box('metal',0,.89,.08,.2,.2,.04,0,0,.785)}
  if(k==='gate'){box('metal',0,.032,0,.59,.04,.59,0,.78);box('roof',0,.054,0,.38,.04,.38,0,.78)}
  if(k==='bench'||k==='table'){
   let h=k==='bench'?.47:.81
   for(let i of [-1,1])box('bark',i*.62,h/2,0,.15,h,.49)
   box('wood',0,h,0,1.61,.13,.69);if(h<.7)box('wood',0,.83,-.34,1.56,.43,.12)
  }
  if(k==='bookcase'){
   box('wood',0,1,0,1.64,2,.49)
   for(let j=0;j<4;j++)for(let i=0;i<10;i++)box(['cloth','brick','metal','roof'][~~(r()*4)],i*.144-.65,j*.47+.29,.26,.121,.23+r()*.2,.19)
  }
  if(k==='rug'){box('metal',0,.016,0,5,.03,3);box('cloth',0,.037,0,4.8,.03,2.82)}
  if(k==='chest'){box('wood',0,.36,0,.93,.72,.69);for(let i of [-1,1])box('metal',i*.3,.36,0,.12,.76,.71)}
  if(k==='pot'){ball('ceramic',0,.29,0,.6,.63,.62);flowers(0,.44,0)}
  if(k==='flower')flowers(0,0,0)
  if(k==='hedge')bush(0,.49,0,1.72)
  if(k==='rock')add('h','stone',0,.14,0,.91,.79,.88)
  if(k==='lily'){cyl('leaf',0,.05,0,.79,.06,.68);for(let i=0;i<6;i++)ball('pink',.16*sin(i),.16,.16*cos(i),.27,.26,.27)}
  if(k==='dial'){cyl('stone',0,.4,0,.53,.8,.53);cyl('metal',0,.83,0,.72,.14,.72);ball('glow',0,1,0,.39,.39,.39);glow(0,1,0,1.5,.4)}
  if(k==='star'){
   const star=new T.Mesh(new T.OctahedronGeometry(.26),new T.MeshBasicMaterial({color:0xffef77}));star.position.set(x,y+.7,z);scene.add(star);stars[o.id]=star
   if(o.practice){
    star.userData.practice=true
    const halo=new T.Sprite(new T.SpriteMaterial({map,transparent:true,color:0xffbb33,depthWrite:false,blending:T.AdditiveBlending}))
    halo.scale.setScalar(2);star.add(halo)
    for(let side of [-1,1]){
     let wing=new T.Mesh(geo.s,new T.MeshBasicMaterial({color:0xf9f7ce}))
     wing.scale.set(.32,.13,.09);wing.position.set(side*.29,.16,0);star.add(wing)
    }
   }
  }
 }
 for(let {shape,k,items} of Object.values(bags)){
  let mesh=new T.InstancedMesh(geo[shape],mats[k],items.length)
  items.forEach(([mat,color],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color)})
  cover.batch(mesh,items)
  mesh.receiveShadow=true;mesh.castShadow=!['water','grass','foam','blue','flora'].includes(k);scene.add(mesh)
 }
 return {cover,banks,shrubs,pick:cover.pick,mats,lights,stars,ms:performance.now()-t0,tick(t,night,flags){
  for(const w of wheels)w.rotation.z=t*(flags?.mill?.78:.19)
  for(const [id,s] of Object.entries(stars)){if(s.userData.practice){
    const lit=!!flags?.[id]
    s.material.color.set(lit?0xffeb76:0x80518b);s.children[0].visible=lit
    s.children[1].rotation.z=.4+.6*sin(t*12);s.children[2].rotation.z=-s.children[1].rotation.z
    s.rotation.y=.4*sin(t*2)
   }else{s.visible=!flags?.[id];s.rotation.y=t*2}
   s.position.y=m.floor(s.position.x,s.position.z)+.7+.11*sin(t*3)}
  for(const w of wind)w.value=t*1.7
  if(mats.water)mats.water.map.offset.set(-t*.22,t*.037)
  for(const h of halos)h.material.opacity=.36+night*.45+.06*sin(t*3+h.position.x)
 }}
}
