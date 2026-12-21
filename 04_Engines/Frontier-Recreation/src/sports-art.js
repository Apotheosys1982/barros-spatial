import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {courtHeight,netX,ends,rim,pins,course} from './sports-motion.js';

const jade=0x145848,paprika=0xc54123,cream=0xffebbf,honey=0xffb22e,oak=0xb3703e,rope=0xeac793,ink=0x3d2419;
const {PI,sin,cos}=Math,TAU=PI*2,V=T.Vector3;
const sphere=(r,n=12)=>new T.SphereGeometry(r,n,n*.66|0);
const tile=(w,h,d,r)=>new RoundedBoxGeometry(w,h,d,2,r);
const ring=(r,t)=>new T.TorusGeometry(r,t,6,28);
const drum=(r,h)=>new T.CylinderGeometry(r,r,h,24);
const finish=(color,props={})=>new T.MeshStandardMaterial({name:'Nursery enamel',color,roughness:.64,...props});
function assembly(){
  const parts=[];
  function shape(color,geo,x=0,y=0,z=0){
    const g=geo.index?geo.toNonIndexed():geo,a=g.attributes.position;
    if(geo!==g)geo.dispose();
    g.translate(x,y,z);g.deleteAttribute('uv');
    const rgb=new T.Color(color),c=new Float32Array(a.count*3);
    for(let i=0;i<a.count;i++)rgb.toArray(c,i*3);
    g.setAttribute('color',new T.BufferAttribute(c,3));parts.push(g);
  }
  function rail(c,r,a,b){
    const start=new V(...a),end=new V(...b),axis=end.clone().sub(start);
    const g=new T.CylinderGeometry(r,r,axis.length(),r<.006?5:10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),axis.normalize()));
    shape(c,g,...start.lerp(end,.5).toArray());
  }
  function bake(parent,label){
    const g=mergeGeometries(parts);for(const p of parts)p.dispose();parts.length=0;
    const o=new T.Mesh(g,finish(0xffffff,{name:label,vertexColors:true}));
    o.name=label;o.receiveShadow=o.castShadow=true;parent.add(o);return o;
  }
  return {shape,rail,bake};
}
// Truncate a regular icosahedron at one third of every edge, then project
// each of its 12 pentagonal and 20 hexagonal panels onto a stitched ball.
function football(set,r){
  const ico=new T.IcosahedronGeometry(1),a=ico.attributes.position,stars=new Map();
  const panels=[];
  for(let i=0;i<a.count;i+=3){
    const face=[0,1,2].map(k=>new V().fromBufferAttribute(a,i+k)),hex=[];
    for(let j=0;j<3;j++){
      const v=face[j],n=face[(j+1)%3],key=v.toArray().join('/');
      const corner=v.clone().lerp(n,1/3).normalize();
      if(!stars.has(key))stars.set(key,[v,[]]);
      stars.get(key)[1].push(corner);
      hex.push(corner,v.clone().lerp(n,2/3).normalize());
    }
    panels.push([cream,hex]);
  }
  ico.dispose();
  for(const [n,points] of stars.values()){
    const u=points[0].clone().addScaledVector(n,-points[0].dot(n)).normalize(),v=n.clone().cross(u);
    const alpha=q=>Math.atan2(q.dot(v),q.dot(u));
    panels.push([0x163d32,points.sort((a,b)=>alpha(a)-alpha(b))]);
  }
  set.shape(0x695b48,sphere(r*.986,32));
  for(const [color,points] of panels){
    const center=points.reduce((s,p)=>s.add(p),new V()).normalize(),p=[],normals=[];
    for(let i=0;i<points.length;i++){
      const a=points[i].clone().lerp(center,.018).normalize(),b=points[(i+1)%points.length].clone().lerp(center,.018).normalize();
      const v=(i,j)=>center.clone().multiplyScalar(1-(i+j)/4).addScaledVector(a,i/4).addScaledVector(b,j/4).normalize();
      for(let k=0;k<4;k++)for(let j=0;j<4-k;j++){
        const m=v(k,j),n=v(k+1,j),o=v(k,j+1);
        for(const q of (k+j<3?[m,n,o,o,n,v(k+1,j+1)]:[m,n,o])){
          normals.push(...q.toArray());p.push(q.x*r,q.y*r,q.z*r);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    set.shape(color,g);
  }
}
export function buildCourt(model,base,logic,family=[]){
  const root=new T.Group();root.name='Pip & Clover • play court';root.position.y=base+courtHeight;model.add(root);
  const set=assembly(),{shape,rail,bake}=set;
  // A flat woven play runner meets the existing terracotta cat rug.
  shape(0xae5a38,tile(1.08,.029,3.31,.014),-2.947,-.018,.585);
  shape(0xe5af67,tile(1.043,.028,3.245,.014),-2.947,-.016,.585);
  shape(0xb86844,tile(1.0,.029,3.192,.014),-2.947,-.015,.585);
  shape(0x427869,tile(1.38,.027,3.31,.013),netX,-.014,.585);
  for(const x of [netX-.609,netX+.609])rail(cream,.005,[x,0,-.88],[x,0,2.05]);
  for(const z of [...ends,.585])rail(cream,.005,[netX-.61,0,z],[netX+.61,0,z]);
  shape(cream,ring(.247,.005).rotateX(PI/2),netX,0,.585);
  for(let i=0;i<2;i++){
    const s=i?1:-1,z=ends[i],top=z+s*.075,rear=z+s*.167;
    for(const k of [-1,1]){
      const x=netX+k*.316;
      for(const p of [[x,0,z],[x,.337,top],[x,0,rear]])shape(paprika,sphere(.032),...p);
      rail(cream,.021,[x,0,z],[x,.337,top]);rail(honey,.018,[x,0,rear],[x,.337,top]);
      rail(oak,.02,[x,0,z],[x,0,rear]);
      for(let j=1;j<5;j++)rail(rope,.003,[x,.0674*j,z+s*.015*j],[x,.0674*j,rear-s*.0184*j]);
    }
    rail(cream,.021,[netX-.316,.337,top],[netX+.316,.337,top]);
    rail(oak,.015,[netX-.316,0,rear],[netX+.316,0,rear]);
    for(let j=1;j<11;j++){
      const x=netX-.316+.0632*j;
      rail(rope,.003,[x,0,rear],[x,.337,top]);
    }
    for(let j=1;j<6;j++){
      const y=.337*j/6,bz=rear-s*.092*j/6;
      rail(rope,.003,[netX-.316,y,bz],[netX+.316,y,bz]);
    }
  }
  const [rx,ry,rz]=rim,bx=-3.285;
  shape(honey,drum(.139,.061),bx,.01,rz);
  shape(oak,drum(.034,.62),bx,.318,rz);
  for(let i=0;i<13;i++)shape(rope,ring(.037,.008).rotateX(PI/2),bx,.06+i*.015,rz);
  shape(oak,tile(.066,.325,.524,.058),bx,.635,rz);
  shape(cream,tile(.021,.289,.478,.02),bx+.032,.635,rz);
  for(const h of [.535,.685])rail(paprika,.009,[bx+.046,h,rz-.106],[bx+.046,h,rz+.106]);
  for(const side of [-.106,.106])rail(paprika,.009,[bx+.046,.535,rz+side],[bx+.046,.685,rz+side]);
  rail(paprika,.013,[bx+.04,ry,rz],[rx-.12,ry,rz]);
  shape(paprika,ring(.122,.012).rotateX(PI/2),rx,ry,rz);
  for(let i=0;i<10;i++)for(const k of [-1,1]){
    const a=i*TAU/10,t=a+k*.735;
    rail(cream,.003,[rx+.119*cos(a),ry,rz+.119*sin(a)],[rx+.074*cos(t),ry-.167,rz+.074*sin(t)]);
  }
  // Soft play tunnel with an open floor, concentric batting and seam piping.
  const tx=-2.932,tz=course[0][1],ty=.122;
  function arch(r,w){
    return new T.CylinderGeometry(r,r,w,24,1,true,-PI*.708,PI*1.416).rotateX(-PI/2).rotateY(PI/2);
  }
  for(let j=-2;j<=2;j++){
    const x=tx+.098*j;
    shape(j%2?jade:honey,arch(.198,.1),x,ty,tz);
    
    shape(cream,ring(.198,.006).rotateY(PI/2),x-.048,ty,tz);
  }
  shape(paprika,tile(.538,.044,.325,.017),tx,.017,tz);
  for(let j=-2;j<=2;j++){
    shape(honey,ring(.022,.005),tx+j*.098,ty,tz+.199);
    shape(rope,tile(.019,.047,.009,.004),tx+j*.098,ty-.021,tz+.203);
  }
  for(const d of [-1,1]){
    shape(cream,ring(.19,.017).rotateY(PI/2),tx+d*.249,ty,tz);
    shape(paprika,tile(.523,.037,.053,.012),tx,.006,tz+d*.16);
  }
  for(let j=2;j<4;j++){
    const [x,z]=course[j],h=.055*(j-1);
    shape(j===2?honey:paprika,drum(.139,h),x,h/2,z);
    shape(cream,drum(.127,.016),x,h-.003,z);
    shape(paprika,drum(.037,.005),x,h+.005,z);
    for(let k=0;k<3;k++)shape(paprika,drum(.015,.005),x+.058,h+.005,z+(k-1)*.037);
  }
  bake(root,'Oak, twine & canvas • indoor sports').material.side=T.DoubleSide;
  const pegs=pins.map(([x,z],i)=>{
    const o=new T.Mesh(tile(.074,.196,.098,.033),finish(cream,{emissive:honey}));
    o.name='Pin '+(i+1);root.add(o);o.position.set(x,.098,z);return o;
  });
  const mark=new T.Mesh(ring(.124,.012).rotateX(PI/2),finish(cream,{emissive:honey,emissiveIntensity:1.65}));
  mark.name='Tunnel dash • next hoop';root.add(mark);
  const balls=logic.balls.map(({r},i)=>{
    if(i===0)football(set,r);
    if(i===1){
      shape(0xe6691e,sphere(r,26));
      shape(ink,ring(r,.0024));shape(ink,ring(r,.0024).rotateY(PI/2));
      for(const k of [-1,1])shape(ink,ring(r*.866,.0024).rotateX(PI/2),0,k*r*.5);
    }
    if(i===2){
      shape(paprika,sphere(r,20));
      for(let j=-1;j<=1;j++)shape(cream,ring(r*Math.sqrt(1-j*j*.16),.003),0,0,j*r*.4);
    }
    return bake(root,['Stitched football','Leather basketball','Peppermint roller'][i]);
  });
  const smudge=new T.CircleGeometry(1,18).rotateX(-PI/2);
  const shadows=[...balls,...family.map(a=>a.actor)].map((obj,i)=>{
    const o=new T.Mesh(smudge,new T.MeshBasicMaterial({color:0x271708,transparent:true,opacity:.23,depthWrite:false}));
    o.name='Nursery contact';root.add(o);return o;
  });
  return ()=>{
    shadows.forEach((o,i)=>{
      const a=family[i-3],b=logic.balls[i];
      const p=b||a.actor.position;
      const size=b?b.r*.84:a.r;
      o.visible=!a?.away;
      o.scale.set(size,1,a?size*1.4:size);
      o.material.opacity=b?.y>.23?.07:.22;
      o.position.set(p.x,.002,p.z);
    });
    balls.forEach((o,i)=>{
      const b=logic.balls[i];o.position.set(b.x,b.y,b.z);o.rotation.set(b.angleX,.6*i,b.angleZ);
    });
    pegs.forEach((o,i)=>{
      o.material.emissiveIntensity=i===logic.target?1.2:0;
      o.material.color.set(i===logic.target?honey:jade);
      o.rotation.z=logic.marker===i?sin(logic.flash*PI/.72)*1.3:0;
    });
    mark.visible=logic.agility.active;
    if(mark.visible){
      const j=logic.agility.next,[x,z]=course[j];
      mark.position.set(x,.018+Math.max(0,j-1)*.055,z);
    }
  };
}
