import {AnimationMixer} from 'three';
import {makeClip,normalizeFrames,normalizedPose} from './pose.js';

export function createTimeline({playhead,readout,list,put,play,readPose,showPose,notify}){
  let frames=[],take=null,mixer=null,action=null,playing=false;
  const seconds=()=>Number(playhead.value);
  const label=()=>{
    readout.value=seconds().toFixed(1)+' s';
    play.textContent=playing?'Pause take':'Play take';
    play.disabled=!take;
  };
  function seek(time){
    if(!take||!mixer)return;
    action.reset().play();
    mixer.setTime(Math.min(Math.max(0,time),take.duration-.00001));
    showPose();
  }
  function render(){
    list.replaceChildren();
    for(const {time,pose} of frames){
      const row=document.createElement('div');row.className='component';
      const jump=document.createElement('button');jump.textContent=time.toFixed(1)+' s';
      jump.onclick=()=>{playing=false;playhead.value=time;showPose(pose);label();};
      const deleteKey=document.createElement('button');
      deleteKey.textContent='Remove'; deleteKey.setAttribute('aria-label','Remove key at '+time.toFixed(1)+' seconds');
      deleteKey.onclick=()=>setFrames(frames.filter(key=>key.time!==time));
      row.append(jump,deleteKey);list.append(row);
    }
    label();
  }
  function connect(nextModel){
    detach();
    if(nextModel){
      mixer=new AnimationMixer(nextModel);
      rebuild();
    }
  }
  function detach(){
    playing=false;action?.stop();action=null;
    if(mixer){mixer.stopAllAction();mixer.uncacheRoot(mixer.getRoot());mixer=null;}
  }
  function rebuild(){
    playing=false;
    if(action){action.stop();mixer.uncacheClip(take);action=null;}
    take=frames.length>=2?makeClip(frames):null;
    if(mixer&&take){action=mixer.clipAction(take).play();action.clampWhenFinished=true;}
    render();
  }
  function setFrames(values){frames=normalizeFrames(values);rebuild();}
  playhead.oninput=()=>{playing=false;seek(seconds());label();};
  put.onclick=()=>{
    const pose=normalizedPose(readPose());
    try{setFrames([...frames.filter(key=>key.time!==seconds()),{time:seconds(),pose}]);showPose(pose);}
    catch(error){notify(error);}
  };
  play.onclick=()=>{
    if(!take||!action)return;
    if(playing){playing=false;label();return;}
    playing=true;
    if(seconds()>=take.duration||seconds()===0)playhead.value=0;
    seek(seconds());
    label();
  };
  let time=0;
  return {
    get frames(){return frames;}, get clip(){return take;}, get playing(){return playing;},
    connect,detach,setFrames,
    stop(){playing=false;label();},
    tick(dt){
      if(!playing||!action)return;
      time=mixer.time+dt;
      if(time>=take.duration){
        seek(take.duration-.00001);
        playhead.value=take.duration;
        playing=false;
      }else{
        mixer.update(dt);
        playhead.value=time;
        showPose();
      }
      label();
    }
  };
}
