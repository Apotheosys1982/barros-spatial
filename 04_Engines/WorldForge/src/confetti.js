import * as T from 'three';
import {seeded} from './config.js';

// One folded paper mesh for a bounded pool of overlapping celebrations.
export function createConfetti(capacity,heightAt) {
  const random=seeded(27319),count=112;
  const paper=new T.PlaneGeometry(1,1,1,2);
  for(let i=2;i<=3;i++) paper.attributes.position.setZ(i,.18);
  paper.computeVertexNormals();
  const mesh=new T.InstancedMesh(paper,new T.MeshBasicMaterial({side:T.DoubleSide,toneMapped:false}),capacity*count);
  mesh.name='Wildlife · confetti';
  mesh.frustumCulled=false;
  mesh.count=0;
  mesh.visible=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const item=new T.Object3D(), pieces=[];
  const palette=['#ff3271','#ffad16','#fff553','#33ffb0','#35dbff','#9672ff','#ff59dc','#fff9de'].map(c=>new T.Color(c));
  function burst([x,y,z]){
    for(let i=0;i<count;i++){
      const angle=i*2.4+random()*.23, speed=1.1+random()*4.65;
      pieces.push({x,y:y+.32,z,age:0,life:1.45+random()*.84,angle,speed,
        vy:3.6+random()*4.8,spin:6+random()*14,width:.035+.044*random(),height:.072+.105*random(),
        color:palette[i%palette.length]});
    }
  }
  function update(dt){
    let n=0;
    for(const p of pieces){
      const t=p.age;
      if(t>=p.life) continue;
      p.age+=dt;
      const radius=.12+p.speed*.55*(1-Math.exp(-t*2.3));
      const angle=p.angle+.17*Math.sin(t*7+p.angle);
      const x=p.x+radius*Math.sin(angle),z=p.z+radius*Math.cos(angle);
      const y=p.y+(p.vy+1.65)*.34*(1-Math.exp(-t/.34))-1.65*t;
      const floor=heightAt(x,z)+.023;
      const scale=Math.min(1,(p.life-t)*3.6);
      item.position.set(x,Math.max(floor,y),z);
      item.rotation.set(y<=floor?Math.PI/2:p.angle+t*p.spin,t*p.spin*.64,p.angle+t*3.6);
      item.scale.set(scale*p.width,scale*p.height,scale*p.width);
      item.updateMatrix();
      mesh.setMatrixAt(n,item.matrix);
      mesh.setColorAt(n,p.color);
      pieces[n++]=p;
    }
    pieces.length=mesh.count=n;
    mesh.visible=n>0;
    if(n) mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
  }
  return {mesh,burst,update};
}
