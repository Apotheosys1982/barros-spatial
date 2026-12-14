import * as T from 'three';
import {createSeatedRig,measureDeformation} from './rig.js';
import {makeClip,posePresets,joints,normalizedPose,setBonePose} from './pose.js';

const smooth=T.MathUtils.smoothstep;
const viewportPose=[
  {time:0,pose:{}},{time:1.2,pose:posePresets['Portrait']},
  {time:2.4,pose:posePresets['Hand accent']},{time:4,pose:{}},
];
export function expandRig(obj,material,interpolation='blended',neutralProbe=false){
  const rig=createSeatedRig(obj,material);
  const {group,mesh,bones}=rig;
  const named=Object.fromEntries(bones.map(b=>[b.name,b]));
  function add(name,location,parent){
    const bone=new T.Bone();
    bone.name=name;
    group.updateMatrixWorld(true);
    bone.position.copy(parent.worldToLocal(new T.Vector3(...location)));
    parent.add(bone);bones.push(bone);named[name]=bone;
    return bone;
  }
  const torso=add('Torso',[-.055,.57,-.128],named.Root);
  group.updateMatrixWorld(true);
  torso.attach(named.Shoulder);torso.attach(named.Neck);
  add('Wrist',[.225,.598,-.156],named.Forearm);
  if(neutralProbe){
    add('RaisedHip',[-.105,.455,-.093],named.Root);
    add('RaisedKnee',[.020,.559,.204],named.RaisedHip);
  }
  const position=mesh.geometry.getAttribute('position');
  const originalWeights=mesh.geometry.getAttribute('skinWeight');
  const ids=new Uint16Array(position.count*4),weights=new Float32Array(position.count*4);
  const id=Object.fromEntries(bones.map((b,i)=>[b.name,i]));
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),y=position.getY(i),z=position.getZ(i),n=i*4;
    const bodyWidth=1-smooth(Math.abs(x+.05),.13,.27);
    const torsoWeight=smooth(y,.46,.67)*bodyWidth;
    const sleeve=smooth(x,.036,.117)*smooth(y,.54,.605)*(1-smooth(Math.abs(z+.17),.077,.131));
    const wrist=smooth(x,.196,.265)*sleeve;
    let elbow=originalWeights.getW(i);
    const desired=[originalWeights.getX(i),originalWeights.getY(i),originalWeights.getZ(i),0,elbow];
    const shoulder=Math.min(desired[0],sleeve*(1-elbow)*.87);
    desired[0]-=shoulder;desired[id.Shoulder]+=shoulder;
    const wristWeight=elbow*wrist;
    desired[id.Forearm]=elbow-wristWeight;
    desired[id.Wrist]=wristWeight;
    desired[id.Torso]=desired[0]*torsoWeight;
    desired[0]-=desired[id.Torso];
    if(neutralProbe){
      const region=smooth(z,.04,.21)*smooth(y,.19,.32)*(1-smooth(y,.54,.62));
      const amount=desired[0]*region;
      desired[id.RaisedHip]=amount*smooth(y,.43,.54);
      desired[id.RaisedKnee]=amount-desired[id.RaisedHip];
      desired[0]-=amount;
    }
    const ranked=Array.from({length:bones.length},(_,bone)=>({bone,weight:desired[bone]??0}))
      .sort((a,b)=>b.weight-a.weight).slice(0,4);
    const sum=ranked.reduce((total,p)=>total+p.weight,0);
    for(let j=0;j<ranked.length;j++){
      ids[n+j]=ranked[j].bone;
      weights[n+j]=interpolation==='rigid'?(j===0?1:0):ranked[j].weight/sum;
    }
  }
  mesh.geometry.deleteAttribute('skinIndex');
  mesh.geometry.deleteAttribute('skinWeight');
  mesh.geometry.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
  mesh.geometry.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  group.updateMatrixWorld(true);
  mesh.skeleton.dispose();
  mesh.bind(new T.Skeleton(bones));
  const clip=makeClip(viewportPose,'Seated portrait study');
  group.animations=[clip];
  return {...rig,clip};
}

// Relative edge stretching measures texture stretch without conflating it
// with the intended rigid displacement of a painted surface.
export function auditPose(rig,pose,boneOverrides={}){
  const {mesh,bones}=rig;
  const p=mesh.geometry.attributes.position,index=mesh.geometry.index;
  const rest=Array.from({length:p.count},(_,i)=>new T.Vector3().fromBufferAttribute(p,i));
  setBonePose(rig.group,normalizedPose(pose));
  for(const [id,values] of Object.entries(boneOverrides))rig.group.getObjectByName(id).rotation.set(...values);
  mesh.updateMatrixWorld(true);
  const points=rest.map((v,i)=>mesh.applyBoneTransform(i,v.clone()));
  const distances=points.map((v,i)=>v.distanceTo(rest[i]));
  if(distances.some(v=>!Number.isFinite(v)))throw Error('Non-finite deformed vertex.');
  const measured=[],seen=new Set();
  let flipped=0;
  const n1=new T.Vector3(), n2=new T.Vector3(),temp=new T.Vector3();
  for(let i=0;i<index.count;i+=3){
    const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);
    if(Math.max(distances[a],distances[b],distances[c])<.0005)continue;
    n1.subVectors(rest[b],rest[a]).cross(temp.subVectors(rest[c],rest[a]));
    n2.subVectors(points[b],points[a]).cross(temp.subVectors(points[c],points[a]));
    if(n1.lengthSq()>1e-15&&n2.lengthSq()>1e-15&&n1.dot(n2)<0)flipped++;
    for(const [u,v] of [[a,b],[b,c],[c,a]]){
      const key=Math.min(u,v)*p.count+Math.max(u,v);
      if(seen.has(key))continue;
      seen.add(key);
      const length=rest[u].distanceTo(rest[v]);
      if(length>.0003)measured.push(Math.abs(points[u].distanceTo(points[v])/length-1));
    }
  }
  measured.sort((a,b)=>a-b);
  for(const bone of bones)bone.rotation.set(0,0,0);
  mesh.updateMatrixWorld(true);
  return {movingVertices:distances.filter(d=>d>.001).length,
    maxDisplacement:distances.reduce((a,b)=>Math.max(a,b),0),edges:measured.length,
    p95:measured[Math.floor((measured.length-1)*.95)]??0,
    p99:measured[Math.floor((measured.length-1)*.99)]??0,
    max:measured.at(-1)??0,normalSignChanges:flipped};
}
function baselineAudit(obj,material){
  const baseline=createSeatedRig(obj,material);
  try{return measureDeformation(baseline);}
  finally{baseline.mesh.geometry.dispose();baseline.mesh.skeleton.dispose();}
}
export function runAudits(obj,material,expanded){
  const perJoint=Object.fromEntries(Object.entries(joints).map(([id,{limit}])=>[
    id,[auditPose(expanded,{[id]:limit}),auditPose(expanded,{[id]:-limit})]
  ]));
  const rigid=expandRig(obj,material,'rigid');
  const neutral=expandRig(obj,material,'blended',true);
  try{
    return {perJoint,combined:auditPose(expanded,posePresets['Portrait']),
      competingRigid:auditPose(rigid,posePresets['Portrait']),
      baseline:baselineAudit(obj,material),
      neutralAttempt:auditPose(neutral,{},{RaisedHip:[.8,0,0],RaisedKnee:[-1.2,0,0]})};
  }finally{for(const r of [rigid,neutral]){r.mesh.geometry.dispose();r.mesh.skeleton.dispose();}}
}
