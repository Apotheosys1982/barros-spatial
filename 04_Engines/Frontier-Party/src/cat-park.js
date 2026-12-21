import {createSandbox} from './park-sand.js';
import {addTower} from './park-tower.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Both towers share the same elevation. Static parts are batched into one draw.
export const parkBounds={left:-30.1,right:-5.27,far:-3.5,near:8.4};
export const parkSpawn=[-6.2,0,5.53];
export function createCatPark(solids) {
  const group=new T.Group(), parts=[];
  group.name='Willow walk · cat playground';
  const cedar='#bb7540', endgrain='#ecb372', rope='#e4bf89', brass='#e8ad4f',
    spruce='#1b5957', teal='#319889', coral='#ea663f', cream='#ffebc5';
  const shape=(g,color,x,y,z)=>{
    const b=g.index?g.toNonIndexed():g;
    if(g!==b) g.dispose();
    b.deleteAttribute('uv');
    b.translate(x,y,z);
    const c=new T.Color(color), rgb=new Float32Array(b.attributes.position.count*3);
    for(let i=0;i<rgb.length;i+=3)c.toArray(rgb,i);
    b.setAttribute('color',new T.BufferAttribute(rgb,3));
    parts.push(b);
  };
  const block=(x,y,z,w,h,d,c,r=.025)=>shape(new RoundedBoxGeometry(w,h,d,1,r),c,x,y,z);
  const disk=(x,y,z,r,h,c)=>shape(new T.CylinderGeometry(r,r,h,20),c,x,y,z);
  const cord=(points,r,c)=>shape(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(6,points.length*2),r,6),c,0,0,0);
  let n=0;
  function solid(options){
    solids.register({id:'playground/'+(++n),climbable:true,...options});
  }
  function post(x,z,top,r){
    disk(x,top/2,z,r,top,rope);
    for(let i=.12;i<top-.05;i+=.074)disk(x,i,z,r+.003,.013,'#b58a55');
    for(const h of [.055,top-.05])disk(x,h,z,r+.033,.1,spruce);
    solid({type:'cylinder',x,z,bottom:-.02,top,radius:r});
  }
  const steps=[];
  function pad(x,z,h,size,c){
    steps.push([x,z,h,size/2]);
    post(x,z,h-.095,.13);
    block(x,h-.09,z,size,.112,size,cedar,.044);
    block(x,h-.032,z,size-.035,.068,size-.035,c,.032);
    solid({type:'box',min:[x-size/2,h-.14,z-size/2],max:[x+size/2,h,z+size/2]});
  }
  const a=-9.6,b=-6.2,z=.3,h=1.68;
  for(const x of [a,b]){
    pad(x,z,h,1.24,spruce);
    for(const side of [-1,1]){
      const px=x+(x===a?1:-1)*.54, pz=z+side*.48;
      disk(px,h+.23,pz,.041,.46,cedar);
      disk(px,h+.465,pz,.05,.05,brass);
    }
  }
  for(let i=0;i<5;i++){
    const pz=z+.94+.65*i, top=(5-i)*.28;
    pad(b,pz,top,.63,[teal,teal,coral,teal,teal][i]);
    disk(b,top+.008,pz+.048,.072,.014,cream);
    for(const dir of [-1,0,1]) disk(b+dir*.083,top+.008,pz-.066+.029*Math.abs(dir),.033,.014,cream);
  }
  // Slats and walking surfaces follow the same shallow catenary approximation.
  const span=t=>[a+.62+(b-a-1.24)*t,h-.23*4*t*(1-t)];
  for(let i=0;i<12;i++){
    const [x,top]=span((i+.5)/12);
    block(x,top-.038,z,.17,.076,.93,i%2?cedar:endgrain,.018);
    solid({type:'box',min:[x-.091,top-.076,z-.45],max:[x+.091,top,z+.45]});
  }
  for(const sign of [-1,1]){
    const line=Array.from({length:13},(_,i)=>{
      const [x,y]=span(i/12);
      if(i>0&&i<12&&i%2===0) disk(x,y+.18,z+sign*.43,.014,.42,rope);
      return [x,y,z+sign*.43];
    });
    for(const dy of [-.074,.41]) cord(line.map(([x,y,z])=>[x,y+dy,z]),.022,rope);
  }
  // A shaded lookout with a cat-ear gable and two open approaches.
  for(const side of [-1,1]){
    // The right wall is a rear post so the bridge opens into the lookout.
    const wallZ=side>0?z-.50:z, depth=side>0?.12:1.12;
    block(a+side*.526,h+.52,wallZ,.08,1.04,depth,spruce);
    solid({type:'box',min:[a+side*.526-.04,h,wallZ-depth/2],max:[a+side*.526+.04,h+1.04,wallZ+depth/2]});
    shape(new T.ConeGeometry(.175,.305,4).rotateY(Math.PI/4),teal,a+side*.49,h+1.27,z+.48);
  }
  block(a,h+1.065,z,1.36,.132,1.35,teal,.055);
  block(a,h+1.008,z,1.375,.036,1.36,brass);
  solid({type:'box',min:[a-.68,h+.99,z-.68],max:[a+.68,h+1.13,z+.68]});
  for(let j=0;j<3;j++)pad(a,z+1.18+j*.93,1.22-j*.41,.84,[coral,spruce,teal][j]);
  // Match risers with the player's sampled walking surface so rounded capsule
  // edges cannot slide back between a support post and the next tread.
  solids.registerSurface('playground/treads',(x,z)=>{
    for(const [cx,cz,top,r] of steps){
      if(Math.abs(x-cx)<=r+.15&&Math.abs(z-cz)<=r+.15) return top;
    }
    return null;
  });
  const sand=createSandbox(group,solids,block);
  const tower=addTower({group,solids,block,disk,cord,post,solid});
  const merged=mergeGeometries(parts);
  parts.forEach(g=>g.dispose());
  const frame=new T.Mesh(merged,new T.MeshStandardMaterial({vertexColors:true,roughness:.76}));
  frame.castShadow=frame.receiveShadow=true;
  group.add(frame);

  const toy=new T.Group(),length=.97;
  toy.position.set((a+b)/2,1.36,z);
  group.add(toy);
  function add(g,c,y){
    const item=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.65}));
    item.position.y=y;
    toy.add(item);
  }
  add(new T.CylinderGeometry(.012,.012,length,8),cream,-length/2);
  add(new T.SphereGeometry(.161,24,16),coral,-length);
  for(const d of [-.07,0,.07]) add(new T.TorusGeometry(Math.sqrt(.161**2-d*d),.012,8,24).rotateX(Math.PI/2),cream,-length+d);
  const ball=new T.Vector3();
  let last=0,bats=0,vx=0,vz=0;
  function swipe(body){
    const [x,y,z]=body.position;
    ball.set(0,-length,0).applyQuaternion(toy.quaternion).add(toy.position);
    const dx=ball.x-x,dz=ball.z-z;
    if(last||Math.hypot(dx,y+.31-ball.y,dz)>1.02||
      -Math.sin(body.yaw)*dx-Math.cos(body.yaw)*dz<.05)return false;
    vx=4.5*Math.cos(body.yaw);vz=-4.5*Math.sin(body.yaw);
    last=.65;bats++;
    return true;
  }
  function update(dt,body,cat){
    tower.update(dt,body,cat);
    sand.update(dt,body,cat);
    last=Math.max(0,last-dt);
    const [x,y,z]=body.position;
    ball.set(0,-length,0).applyQuaternion(toy.quaternion).add(toy.position);
    if(cat&&!last&&Math.hypot(x-ball.x,y+.31-ball.y,z-ball.z)<.54){
      vx=2.55*Math.cos(body.yaw);
      vz=-2.55*Math.sin(body.yaw);
      last=.65;
      bats++;
    }
    for(let t=dt;t>0;t-=.015){
      const step=Math.min(t,.015);
      vx-=(10*toy.rotation.x+1.38*vx)*step;
      vz-=(10*toy.rotation.z+1.38*vz)*step;
      toy.rotation.x+=vx*step;
      toy.rotation.z+=vz*step;
    }
  }
  return {group,update,swipe,nearby:position=>sand.nearby(position)??tower.nearby(position),snapshot:(withSand=true)=>({...tower.snapshot(),sand:withSand?sand.snapshot():undefined}),sand,get bats(){return bats;}};
}
