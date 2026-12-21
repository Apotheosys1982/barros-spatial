import {palette} from './cloth.js'
import hideSource from './design/lounge/hide.png'
import stoneSource from './design/lounge/stone.png'
import {sofa} from './sofa.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {ParametricGeometry} from 'three/addons/geometries/ParametricGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {finish} from './finish.js'
export async function salon(scene,block){
 const V=T.Vector3,pi=Math.PI
 const feet=[[0,.368],[.459,-.232],[-.459,-.232]]
 // Soft contact field in floor coordinates. Keep the trace free of proxy shading.
 if(scene.isScene && scene.userData.contact!==false){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const c=canvas.getContext('2d')
 function ao(x,z,w,d,blur,alpha){
 c.fillStyle='rgba(0,0,0,'+alpha+')';c.filter='blur('+blur+'px)'
 c.beginPath();c.roundRect((x+10-w/2)*64,(z-8-d/2)*512/6,w*64,d*512/6,Math.min(w,d)*24);c.fill()
 }
 for(const side of [-1,1])for(const u of [-.409,.409])for(const v of [-.401,.421]){
  const a=pi/2+side*.37,x=-7.68+u*Math.cos(a)+v*Math.sin(a),z=11.22+.84*side-u*Math.sin(a)+v*Math.cos(a)
  ao(x,z,.2,.2,5,.39);ao(x,z,.048,.048,1,.77)
 }
 for(const [u,v] of feet){
  ao(-5.94+u,11.2+v,.35,.35,6,.37);ao(-5.94+u,11.2+v,.18,.18,1,.69)
 }
 ao(-6,8.43,7.4,.5,4,.88)
 // Suspended deck. Anchor the four feet only. The bake handles the clear span.
 for(const x of [-1,1])for(const z of [-1,1]){
 ao(-3.99+x*.415,11.2+z*1.346,.16,.16,3,.39)
 ao(-3.99+x*.415,11.2+z*1.346,.068,.068,1,.74)
 }
 const o=new T.Mesh(new T.PlaneGeometry(8,6),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false}))
 o.position.set(-6,.034,11);o.rotation.x=-pi/2;scene.add(o)
 }
 const trim=finish('leather',0x653522),metal=finish('brass',0xc38a53),rug=finish('linen',0x99806b)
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
 function cord(m,points,r=.005,closed=false){
 add(new T.TubeGeometry(new T.CatmullRomCurve3(points,closed),64,r,6,closed),m)
 }
 function batch(){
 const map=new Map()
 for(const o of parent.children){o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;g.applyMatrix4(o.matrix);if(!map.has(o.material))map.set(o.material,[]);map.get(o.material).push(g)}
 parent.clear()
 for(const [m,list] of map){const o=add(mergeGeometries(list),m);o.castShadow=o.receiveShadow=true}
 }
 // Surface channels derived from local gradients in two original, neutral scans.
 async function surface(src,stone){
  const i=new Image();i.src=src;await i.decode()
  const c=document.createElement('canvas'),w=c.width=i.width,h=c.height=i.height,ctx=c.getContext('2d')
  ctx.drawImage(i,0,0)
  const a=ctx.getImageData(0,0,w,h).data,n=new Uint8ClampedArray(a.length),r=new Uint8ClampedArray(a.length)
  for(let p=0;p<a.length;p+=4){
   const dx=p%(4*w)?a[p-3]-a[p+1]:0,dy=p>=4*w?a[p-4*w+1]-a[p+1]:0
   const k=stone?.13:1.7
   n[p]=128+dx*k;n[p+1]=128+dy*k;n[p+2]=n[p+3]=255
   r[p+1]=stone?202-a[p+1]*.16:250-a[p+1]*.32;r[p+3]=255
  }
  function map(data){
   const t=data?new T.DataTexture(new Uint8Array(data.buffer),w,h):new T.CanvasTexture(c)
   t.flipY=true;t.generateMipmaps=true;t.wrapS=t.wrapT=T.MirroredRepeatWrapping
   t.anisotropy=8;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
   if(!stone)t.repeat.setScalar(1/.45)
   if(!data)t.colorSpace=T.SRGBColorSpace
   t.needsUpdate=true;return t
  }
  return new T.MeshPhysicalMaterial({name:stone?'Cairn • breccia':'Arc • pull-up hide',
    color:stone?0xffffff:0xdad5d0,map:map(),normalMap:map(n),roughnessMap:map(r),roughness:stone?.38:.58,
    clearcoat:stone?.19:.07,clearcoatRoughness:stone?.24:.42,side:stone?T.FrontSide:T.DoubleSide})
 }
 const [leather,marble,{walnut}]=await Promise.all([surface(hideSource,false),surface(stoneSource,true),palette()])
 const stitch=new T.MeshStandardMaterial({color:0xe2b481,roughness:.76})
 const {sin,cos}=Math
 // Closed sections with a UV split, smooth tangents and nondegenerate end fans.
 function swept(m,N,M,ring,origin){
  const pos=[],uv=[],idx=[],g=new T.BufferGeometry()
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const [p,u,v]=ring(i/N,j/M,j);pos.push(...p);uv.push(u,v)
   if(i<N&&j<M){let a=i+j*(N+1),b=a+N+1;idx.push(a,a+1,b,b,a+1,b+1)}
  }
  for(const k of [0,1]){
   const a=k*M*(N+1),b=pos.length/3
   pos.push(...origin(k));uv.push(.5,.5)
   for(let i=a;i<a+N;i++)idx.push(b,i+1-k,i+k)
  }
  g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  const n=g.attributes.normal
  for(let i=0;i<=M*(N+1);i+=N+1){
   const a=new V().fromBufferAttribute(n,i).add(new V().fromBufferAttribute(n,i+N)).normalize()
   n.setXYZ(i,...a);n.setXYZ(i+N,...a)
  }
  return add(g,m)
 }
 function spindle(m,x,y,z,rings,horizontal=false){
  const axis=s=>horizontal?new V(x+s,y,z):new V(x,y+s,z)
  return swept(m,40,rings.length-1,(u,v,j)=>{
   const [r,s]=rings[j],a=u*2*pi
   return [axis(s).add(horizontal?new V(0,-r*sin(a),r*cos(a)):new V(r*sin(a),0,r*cos(a))),s*2+x,u*1.3]
  },k=>axis(rings[k*(rings.length-1)][1]))
 }
 const pin=(x,y,z,w,m,r)=>spindle(m,x,y,z,[[r*.91,-w],[r,.003-w],[r,w-.003],[r*.91,w]],true)
 const line=(x,pairs)=>new T.CatmullRomCurve3(pairs.map(([y,z])=>new V(x,y,z)))
 function bow(x,pts,width,height){
  const path=line(x,pts),length=path.getLength()
  const shape=t=>Math.sign(t)*Math.pow(Math.abs(t),.5)
  return swept(walnut,20,56,(u,v)=>{
   const t=path.getTangentAt(v),a=2*pi*u,r=height*shape(cos(a))*(.88+.17*cos(4*pi*v))
   return [path.getPointAt(v).add(new V(width*shape(sin(a)),-t.z*r,t.y*r)),v*length*1.6,x+u*.65]
  },k=>path.getPointAt(k))
 }
 for(const side of [-1,1]){
  group(side===-1?'chair':'companion',-7.68,11.22+side*.84,pi/2+side*.37,1.06,1.04)
  for(const sign of [-1,1]){
   const x=.409*sign
   for(const z of [-.401,.421]){
    spindle(walnut,x,0,z,[[.016,0],[.02,.004],[.022,.013],[.032,.038],[.034,.055],[.032,.066],[.022,.078],[.022,.082],[.028,.09],[.029,.1],[.021,.108],[.03,.12]])
   }
   bow(x,[[.113,.421],[.334,.421],[.48,.386],[.561,.292],[.648,-.041],[.753,-.22],[.945,-.355]],.034,.035)
   bow(x,[[.113,-.401],[.32,-.34],[.721,-.45],[.84,-.433],[.946,-.355]],.034,.04)
   bow(x,[[.312,-.34],[.302,-.1],[.301,.205],[.312,.421]],.025,.031)
   for(const [y,z] of [[.315,.421],[.945,-.355],[.315,-.34]]){
    pin(x,y,z,.037,walnut,.036);pin(x,y,z,.041,metal,.018)
   }
  }
  pin(0,.315,.421,.409,walnut,.038)
  pin(0,.945,-.355,.408,walnut,.026)
  pin(0,.315,-.34,.402,walnut,.025)
  const path=line(0,[[.361,.43],[.367,.34],[.343,.101],[.357,-.028],[.442,-.156],[.612,-.248],[.81,-.316],[.933,-.351]])
  const L=path.getLength()
  function sheet(u,v){
   const offset=u*2-1,sag=Math.sin(pi*v)*(1-offset**2)*.019
   const t=path.getTangentAt(v)
   return path.getPointAt(v).add(new V(offset*(.356-.046*v),t.z*sag,-t.y*sag))
  }
  const skin=add(new ParametricGeometry((u,v,p)=>p.copy(sheet(u,v)),42,72),leather)
  const uv=skin.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.714,uv.getY(i)*L)
  for(const k of [0,1]){
   // The end welt stops below each saddle strap. Hide the cut ends under the band.
   const half=.356-.046*k
   for(const [a,b] of [[-half,-.258],[-.212,.212],[.258,half]]){
    const edge=x=>sheet(.5+x/(2*half),k)
    cord(trim,[edge(a),edge((a+b)*.5),edge(b)],.0045)
   }
   const run=(u,v,d)=>sheet(u,v).addScaledVector(new V(0,-path.getTangentAt(v).z,path.getTangentAt(v).y),d)
   cord(trim,Array.from({length:60},(_,i)=>sheet(k,i/59)),.005)
   for(const margin of [.016,.022])for(let i=0;i<99;i++){
    const u=k?1-margin:margin
    add(new T.TubeGeometry(new T.LineCurve3(run(u,i/99,.0004),run(u,(i+.64)/99,.0004)),1,.00095,4),stitch)
   }
   const x=(k*2-1)*.235
   for(const pts of [[[.37,.33],[.37,.38],[.368,.428],[.346,.456],[.312,.465],[.273,.43],[.288,.384],[.364,.335]],[[.82,-.377],[.946,-.387],[.979,-.353],[.949,-.324],[.81,-.294]]]){
    const p=line(x,pts)
    add(new ParametricGeometry((u,v,q)=>q.copy(p.getPointAt(v)).add(new V((u-.5)*.05,0,0)),5,30),leather)
    for(const j of [-1,1]){
     cord(trim,p.getSpacedPoints(40).map(q=>q.add(new V(j*.025,0,0))),.0015)
     const pt=t=>p.getPointAt(t).add(new V(j*.019,0,0))
     for(let d=0;d<26;d++){
      add(new T.TubeGeometry(new T.LineCurve3(pt(d/26),pt((d+.61)/26)),2,.00085,5),stitch)
     }
    }
   }
   add(new T.TorusGeometry(.073,.0034,8,54),trim,(2*k-1)*.254,.829,-.244).rotation.y=pi/2
  }
  spindle(leather,0,.829,-.244,[[.053,-.265],[.072,-.255],[.079,-.242],[.082,-.2],[.079,0],[.082,.2],[.079,.242],[.072,.255],[.053,.265]],true)
  batch()
 }
 const couch=await sofa()
 couch.position.set(-3.99,.029,11.2);couch.rotation.y=-pi/2
 scene.add(couch);block(-3.99,11.2,3.11,1.13,-pi/2)
 group('table',-5.94,11.2,0,1.61,1.32)
 for(const [x,z] of feet){
  spindle(walnut,x,0,z,[[.072,0],[.08,.005],[.085,.014],[.09,.038],[.099,.107],[.101,.154],[.098,.211],[.088,.263],[.078,.301],[.074,.317]])
  spindle(metal,x,0,z,[[.074,.307],[.079,.309],[.08,.312],[.08,.345],[.078,.348],[.083,.351],[.083,.36]])
 }
 // Compound cut edge. Continue the slab projection over the eased return.
 const profile=[[.93,.354],[.964,.354],[.983,.357],[.997,.368],[1,.379],[.998,.389],[.988,.398],[.976,.401],[.966,.402],[.966,.404],[.975,.406],[.98,.413],[.981,.424],[.979,.431],[.972,.437],[.959,.44],[.92,.44]]
 swept(marble,160,profile.length-1,(u,v,j)=>{
  const [s,y]=profile[j],a=2*pi*u,r=(1+.093*cos(3*a)+.024*sin(2*a))*s
  const x=.748*sin(a)*r,z=.546*cos(a)*r-.046
  return [new V(x,y,z),.5+x/1.97+.52*(.44-y),.5+z/1.34+.6*(.44-y)]
 },k=>new V(0,k?.44:.354,0))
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
