import * as T from 'three';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

export const poseLimits={Head:12,Forearm:16};
const anchors={Root:[0,0,0],Neck:[-.105,.775,-.146],Head:[-.105,.813,-.146],
  Shoulder:[.056,.728,-.181],Forearm:[.126,.626,-.173]};
const v=()=>new T.Vector3();

export function createSeatedRig(scene,material,profile='soft'){
  const geometry=scene.children.find(n=>n.isMesh).geometry.clone();
  // FBX source points are Z up, with -Y forward. Convert to Y up with +Z forward.
  geometry.rotateX(-Math.PI/2);
  const position=geometry.getAttribute('position');
  const normal=geometry.getAttribute('normal');
  const sums=new Map(), key=i=>[position.getX(i),position.getY(i),position.getZ(i)].join(',');
  for(let i=0;i<normal.count;i++){
    const k=key(i), n=sums.get(k)??v();
    n.x+=normal.getX(i); n.y+=normal.getY(i); n.z+=normal.getZ(i);
    sums.set(k,n);
  }
  for(const n of sums.values())n.normalize();
  for(let i=0;i<normal.count;i++)normal.setXYZ(i,...sums.get(key(i)));
  const indexed=mergeVertices(geometry,1e-6);
  geometry.dispose();
  const bones=[];
  const attach=(name,parent)=>{
    const b=new T.Bone();b.name=name;b.position.set(...anchors[name]);
    if(parent){
      b.position.sub(v().fromArray(anchors[parent.name]));
      parent.add(b);
    }
    bones.push(b);return b;
  };
  const root=attach('Root'), neck=attach('Neck',root);
  const head=attach('Head',neck), shoulder=attach('Shoulder',root);
  const forearm=attach('Forearm',shoulder);
  const points=indexed.getAttribute('position');
  const ids=new Uint16Array(points.count*4), weights=new Float32Array(points.count*4);
  const smooth=T.MathUtils.smoothstep;
  for(let i=0;i<points.count;i++){
    const x=points.getX(i), y=points.getY(i), z=points.getZ(i);
    const center=Math.hypot((x+.115)*1.2,(z+.156)*.86);
    const neckZone=(1-smooth(center,.096,.161))*smooth(y,.727,.812);
    const headZone=neckZone*smooth(y,.796,.877);
    const elbow=smooth(x,.102,.214)*(1-smooth(y,.697,.771))*smooth(y,.545,.585)*(1-smooth(Math.abs(z+.174),.084,.146));
    ids.set([0,1,2,4],i*4);
    if(profile==='hard'){
      const slot=elbow>.55?3:headZone>.55?2:neckZone>.5?1:0;
      weights[i*4+slot]=1;
    }else{
      const headWeight=headZone*(1-elbow);
      const neckWeight=Math.max(0,neckZone-headZone)*(1-elbow);
      weights.set([1-headWeight-neckWeight-elbow,neckWeight,headWeight,elbow],i*4);
    }
  }
  indexed.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  indexed.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  const mesh=new T.SkinnedMesh(indexed,material);
  mesh.name='Mishellxy Seated Rig';
  mesh.add(root);
  mesh.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);
  mesh.bind(skeleton);
  mesh.frustumCulled=false;
  const group=new T.Group();group.name='SF-CHAR-001';group.add(mesh);
  const track=(bone,axis,degrees)=>{
    const q=new T.Quaternion(),ax=v().fromArray(axis);
    return new T.QuaternionKeyframeTrack(bone.name+'.quaternion',[0,1.2,2.4,3.8],
      [0,degrees,-degrees*.45,0].flatMap(d=>q.setFromAxisAngle(ax,T.MathUtils.degToRad(d)).toArray()));
  };
  const clip=new T.AnimationClip('Seated glance and wrist shift',3.8,[
    track(head,[0,1,0],9),track(neck,[0,0,1],2),track(forearm,[0,0,1],11)
  ]);
  group.animations=[clip];
  return {group,mesh,bones,clip};
}

export function measureDeformation(rig){
  const {mesh,bones}=rig;
  const position=mesh.geometry.getAttribute('position');
  const element=mesh.geometry.index;
  const rest=Array.from({length:position.count},(_,i)=>v().fromBufferAttribute(position,i));
  bones.find(b=>b.name==='Head').rotation.y=.18;
  bones.find(b=>b.name==='Forearm').rotation.z=.25;
  mesh.updateMatrixWorld(true);
  const posed=rest.map((p,i)=>mesh.applyBoneTransform(i,p.clone()));
  const motion=rest.map((p,i)=>p.distanceTo(posed[i]));
  const strain=[];
  for(let i=0;i<element.count;i+=3){
    const tri=[element.getX(i),element.getX(i+1),element.getX(i+2)];
    for(let k=0;k<3;k++){
      const a=tri[k],b=tri[(k+1)%3],len=rest[a].distanceTo(rest[b]);
      if(len>.0003&&Math.max(motion[a],motion[b])>.001)
        strain.push(Math.abs(posed[a].distanceTo(posed[b])/len-1));
    }
  }
  strain.sort((a,b)=>a-b);
  for(const b of bones)b.rotation.set(0,0,0);
  mesh.updateMatrixWorld(true);
  return {triangles:element.count/3,vertices:position.count,moved:motion.filter(d=>d>.001).length,
    maxDisplacement:motion.reduce((a,b)=>Math.max(a,b),0),
    affectedEdgeSamples:strain.length,p95Strain:strain[Math.floor(strain.length*.95)],
    p99Strain:strain[Math.floor(strain.length*.99)],
    maxStrain:strain.at(-1)};
}
