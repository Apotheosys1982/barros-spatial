import * as T from 'three';

export const joints={
  Torso:{label:'Torso lean',axis:'z',limit:4},
  Neck:{label:'Neck tilt',axis:'z',limit:5},
  Head:{label:'Head turn',axis:'y',limit:12},
  Shoulder:{label:'Upper arm lift',axis:'z',limit:4},
  Forearm:{label:'Forearm lift',axis:'z',limit:9},
  Wrist:{label:'Wrist flex',axis:'x',limit:10},
};
export const posePresets={
  'Rest':{},
  'Over the shoulder':{Head:-10,Neck:4,Torso:-2},
  'Hand accent':{Shoulder:3,Forearm:9,Wrist:8},
  'Portrait':{Head:7,Torso:3,Neck:-3,Forearm:7,Wrist:-5}
};
export function normalizedPose(values={}){
  const pose={};
  for(const [id,{limit}] of Object.entries(joints)){
    const value=values?.[id];
    pose[id]=typeof value==='number'&&Number.isFinite(value)?T.MathUtils.clamp(value,-limit,limit):0;
  }
  return pose;
}
export function normalizeFrames(frames){
  if(!Array.isArray(frames)||frames.length>61)throw Error('A timeline can contain up to 61 keys.');
  const keys=new Map();
  for(const frame of frames){
    if(!Number.isFinite(frame?.time)||frame.time<0||frame.time>12)throw Error('Key time must be within 0–12 seconds.');
    keys.set(Math.round(frame.time*10)/10,normalizedPose(frame.pose));
  }
  return [...keys].sort((a,b)=>a[0]-b[0]).map(([time,pose])=>({time,pose}));
}
export function setBonePose(model,pose){
  for(const [name,{axis}] of Object.entries(joints)){
    const bone=model.getObjectByName(name);
    if(bone?.isBone)bone.rotation[axis]=T.MathUtils.degToRad(pose[name]);
  }
}
export function makeClip(keys,name='CharacterForge take'){
  const frames=normalizeFrames(keys);
  if(frames.length<2)throw Error('Set keys at two different times to create a take.');
  if(frames[0].time>0)frames.unshift({time:0,pose:frames[0].pose});
  const times=frames.map(frame=>frame.time);
  const tracks=Object.entries(joints).map(([id,{axis}])=>{
    const unit=new T.Vector3();unit[axis]=1;
    const quat=new T.Quaternion();
    const values=frames.flatMap(frame=>quat.setFromAxisAngle(unit,T.MathUtils.degToRad(frame.pose[id])).toArray());
    return new T.QuaternionKeyframeTrack(id+'.quaternion',times,values);
  });
  return new T.AnimationClip(name,times.at(-1),tracks);
}
