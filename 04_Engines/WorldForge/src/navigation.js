import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createPlayer} from '../../MotionForge/player.js';
import {createMotionInput} from '../../MotionForge/input.js';
import {createCameraEffects} from '../../MotionForge/effects.js';
import {createFootsteps} from '../../MotionForge/footsteps.js';

const modes=['first','third','flight','director'];
const rad=T.MathUtils.degToRad;
const lerp=T.MathUtils.lerp;
const smooth=(rate,dt)=>1-Math.exp(-rate*dt);

export function createNavigation(camera,canvas,scene,config,heightAt) {
  const settings=config.motion;
  const collision=createCollisionWorld({heightAt,size:config.size});
  const player=createPlayer(settings,collision);
  const events=new EventTarget();
  const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
  const effects=createCameraEffects(settings,player,matchMedia('(prefers-reduced-motion: reduce)').matches);
  const audio=createFootsteps(settings,player);
  const orbit=new OrbitControls(camera,canvas);
  orbit.enableDamping=true;
  orbit.dampingFactor=.09;
  [orbit.minDistance,orbit.maxDistance]=config.camera.zoom;
  orbit.maxPolarAngle=Math.PI*.49;
  const attachment=new T.Group();
  attachment.name='motionforge-character';
  const proxy=new T.Mesh(new T.CapsuleGeometry(settings.body.radius,settings.body.height-settings.body.radius*2,4,8),
    new T.MeshBasicMaterial({color:'#e6b875',wireframe:true,transparent:true,opacity:.72}));
  scene.add(attachment,proxy);

  const direction=new T.Vector3(), right=new T.Vector3(), movement=new T.Vector3();
  const desiredPosition=new T.Vector3(), desiredOrientation=new T.Quaternion(), anchor=new T.Vector3();
  const boom=new T.Vector3(), smoothedThird=new T.Vector3();
  const flightPosition=new T.Vector3(), flightVelocity=new T.Vector3();
  const angles=new T.Euler(0,0,0,'YXZ'), lookMatrix=new T.Matrix4();
  const saved=new Map();
  const storageKey=`worldshell:director:${config.id}`;
  try{
    const data=JSON.parse(localStorage.getItem(storageKey)??'[]');
    for(const [name,view] of data) if(view.position?.length===3&&view.target?.length===3&&
      [...view.position,...view.target].every(Number.isFinite)) saved.set(name,view);
  }catch{/* Views remain available in memory when local storage is disabled. */}
  let mode='director', previousGroundMode='first', beforeFlight='director';
  let transition=null, yaw=0,pitch=0, flightSpeed=settings.flight.speed;
  let shot, obstruction=1;
  const abort=new AbortController();
  for(const name of ['grounded','gait','jump','land','reset','step']){
    player.events.addEventListener(name,event=>{
      const detail={...event.detail,player:player.snapshot()};
      emit(name,detail);
      canvas.dispatchEvent(new CustomEvent(`worldshell:player${name}`,{detail,bubbles:true}));
    },{signal:abort.signal});
  }
  const input=createMotionInput(canvas,settings,{
    clickCaptures:()=>mode!=='director',
    onLook(dx,dy){
      if(mode==='director'){
        orbit.rotateLeft(dx*settings.look.sensitivity);
        orbit.rotateUp(dy*settings.look.sensitivity);
        return;
      }
      const limit=rad(settings.look.pitchLimitDegrees);
      yaw-=dx*settings.look.sensitivity;
      pitch=T.MathUtils.clamp(pitch-dy*settings.look.sensitivity,-limit,limit);
    },
    onAction(action){
      if(action==='cycle') setMode(modes[(modes.indexOf(mode)+1)%modes.length]);
      if(action==='flight') toggleFlight();
      if(action==='reset') reset();
      if(action==='diagnostics'||action==='select') emit(action);
    },
    onCapture:state=>{
      orbit.enabled=mode==='director'&&state!=='locked';
      emit('capture',state);
    },
  });

  function readCameraAim() {
    angles.setFromQuaternion(camera.quaternion,'YXZ');
    yaw=angles.y;
    pitch=angles.x;
  }
  function blendFromCurrent() {
    transition={position:camera.position.clone(),quaternion:camera.quaternion.clone(),fov:camera.fov,elapsed:0};
  }
  function setMode(requested) {
    const next=requested==='inspection'?'director':requested==='exploration'?'first':requested;
    if(!modes.includes(next)) throw new Error('Unknown camera mode.');
    if(mode===next) return;
    const before=mode;
    if(next==='director') input.release();
    else input.clear();
    orbit.enabled=false;
    readCameraAim();
    if(next==='flight'){
      beforeFlight=before;
      flightPosition.copy(camera.position);
      flightVelocity.set(0,0,0);
    }
    if(next==='first'||next==='third') previousGroundMode=next;
    if(next==='third') smoothedThird.copy(camera.position);
    mode=next;
    if(mode==='director'){
      transition=null;
      camera.getWorldDirection(direction);
      orbit.target.copy(camera.position).addScaledVector(direction,8);
      orbit.enabled=true;
      orbit.update();
    } else {
      blendFromCurrent();
      canvas.focus({preventScroll:true});
    }
    emit('mode',{mode,previous:before});
  }
  function toggleFlight(){setMode(mode==='flight'?(beforeFlight==='flight'?previousGroundMode:beforeFlight):'flight');}

  function applyView(view) {
    setMode('director');
    const damping=orbit.enableDamping;
    orbit.enableDamping=false;
    orbit.update();
    camera.position.set(...view.position);
    orbit.target.set(...view.target);
    camera.fov=view.fov??52;
    camera.updateProjectionMatrix();
    orbit.update();
    orbit.enableDamping=damping;
  }
  function preset(name=config.camera.initial) {
    const view=saved.get(name)??(Object.hasOwn(config.camera.presets,name)?config.camera.presets[name]:null);
    if(!view) throw new Error('Unknown director view.');
    applyView(view);
  }
  function saveView(name) {
    if(mode!=='director') throw new Error('Switch to Director to save its viewpoint.');
    if(typeof name!=='string'||!name.trim()||name.length>60) throw new Error('Name the camera viewpoint.');
    if(!saved.has(name)&&saved.size>=32) throw new Error('The director has 32 saved viewpoints.');
    const view={position:camera.position.toArray(),target:orbit.target.toArray(),fov:camera.fov};
    saved.set(name,view);
    try{localStorage.setItem(storageKey,JSON.stringify([...saved]));}catch{/* Private file storage is optional. */}
    return structuredClone(view);
  }
  function reset() {
    input.clear();
    player.reset();
    yaw=rad(settings.spawn.yawDegrees);
    pitch=rad(settings.spawn.pitchDegrees);
    if(mode==='director'){preset();return;}
    if(mode==='flight'){
      flightPosition.set(...player.state.position);
      flightPosition.y+=settings.body.eyeHeight;
      flightVelocity.set(0,0,0);
    }
    if(mode==='third') smoothedThird.copy(camera.position);
    blendFromCurrent();
  }
  function aim() {
    angles.set(pitch,yaw,0);
    desiredOrientation.setFromEuler(angles);
    direction.set(0,0,-1).applyQuaternion(desiredOrientation);
    right.set(1,0,0).applyQuaternion(desiredOrientation);
  }
  const updateField=fov=>{
    if(Math.abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix();}
  };
  function update(dt) {
    const controls=input.frame();
    const ground=mode==='first'||mode==='third';
    player.advance(dt,ground?{...controls,yaw}:{});
    const body=player.state;
    attachment.position.set(...body.position);
    attachment.rotation.y=body.yaw;
    attachment.visible=mode!=='first';
    proxy.visible=mode==='third';
    proxy.position.set(body.position[0],body.position[1]+body.height/2,body.position[2]);
    proxy.scale.y=body.height/settings.body.height;
    shot=effects.update(dt,controls);
    obstruction=1;
    if(mode==='director'){
      if(controls.forward||controls.strafe){
        camera.getWorldDirection(direction);
        direction.y=0;
        direction.normalize();
        right.crossVectors(direction,camera.up).normalize();
        movement.copy(direction).multiplyScalar(controls.forward).addScaledVector(right,controls.strafe);
        movement.normalize().multiplyScalar(dt*(controls.sprint?settings.body.sprintSpeed:settings.body.walkSpeed));
        camera.position.add(movement);
        orbit.target.add(movement);
      }
      orbit.update(dt);
      return;
    }
    aim();
    if(mode==='flight'){
      movement.copy(direction).multiplyScalar(controls.forward).addScaledVector(right,controls.strafe);
      movement.y+=Number(controls.ascend)-Number(controls.crouch);
      if(movement.lengthSq()>0) movement.normalize().multiplyScalar(flightSpeed*(controls.sprint?settings.flight.boost:1));
      const rate=movement.lengthSq()?settings.flight.acceleration:settings.flight.deceleration;
      movement.sub(flightVelocity);
      if(movement.length()>rate*dt) movement.setLength(rate*dt);
      flightVelocity.add(movement);
      flightPosition.addScaledVector(flightVelocity,dt);
      desiredPosition.copy(flightPosition);
    } else if (mode==='first') {
      anchor.set(...body.position);
      anchor.y+=shot.eye;
      desiredPosition.copy(anchor);
      desiredPosition.y+=shot.bob+shot.landing;
      desiredPosition.x+=Math.cos(yaw)*shot.lateral;
      desiredPosition.z-=Math.sin(yaw)*shot.lateral;
      const clearance=collision.obstruct(anchor.toArray(),desiredPosition.toArray(),.06);
      desiredPosition.lerp(anchor,1-clearance);
      desiredOrientation.setFromEuler(angles.set(pitch,yaw,shot.roll));
    } else {
      const third=settings.thirdPerson;
      anchor.set(...body.position);
      anchor.y+=Math.min(third.targetHeight,body.height-.11);
      boom.copy(anchor).addScaledVector(direction,-third.distance).addScaledVector(right,third.shoulder);
      obstruction=collision.obstruct(anchor.toArray(),boom.toArray(),third.obstructionRadius);
      boom.lerp(anchor,1-obstruction);
      smoothedThird.lerp(boom,smooth(third.smoothing,dt));
      const safe=collision.obstruct(anchor.toArray(),smoothedThird.toArray(),third.obstructionRadius);
      desiredPosition.copy(smoothedThird).lerp(anchor,1-safe);
      lookMatrix.lookAt(desiredPosition,anchor,camera.up);
      desiredOrientation.setFromRotationMatrix(lookMatrix);
    }
    const targetFov=mode==='first'?shot.fov:effects.settings.fov;
    if(transition){
      transition.elapsed+=dt;
      const t=T.MathUtils.clamp(transition.elapsed/settings.transitionSeconds,0,1);
      const ease=t*t*(3-2*t);
      camera.position.copy(transition.position).lerp(desiredPosition,ease);
      camera.quaternion.copy(transition.quaternion).slerp(desiredOrientation,ease);
      updateField(lerp(transition.fov,targetFov,ease));
      if(t===1) transition=null;
    } else {
      camera.position.copy(desiredPosition);
      camera.quaternion.copy(desiredOrientation);
      updateField(targetFov);
    }
  }
  return {
    events, player, characterAttachment:attachment, solids:collision,
    capture:input.capture, setMode,preset,reset,saveView,update,
    get mode(){return mode;},
    get lookCapture(){return input.captureState();},
    views:()=>[...saved.keys()],
    target:()=>mode==='director'?orbit.target.toArray():null,
    focus(object,offset) {
      setMode('director');
      const bounds=new T.Box3().setFromObject(object,true);
      const target=bounds.getCenter(new T.Vector3());
      const distance=Math.max(orbit.minDistance*1.05,bounds.getSize(new T.Vector3()).length()*1.6);
      camera.position.copy(target).addScaledVector(new T.Vector3(...offset).normalize(),distance);
      orbit.target.copy(target);
      orbit.update();
    },
    tune(changes) {
      for(const key of ['reducedMotion','enabled','sprintFov']) if(typeof changes[key]==='boolean') effects.settings[key]=changes[key];
      if(Number.isFinite(changes.intensity)) effects.settings.intensity=T.MathUtils.clamp(changes.intensity,0,1);
      if(Number.isFinite(changes.fov)) effects.settings.fov=T.MathUtils.clamp(changes.fov,42,100);
      if(Number.isFinite(changes.flightSpeed)) flightSpeed=T.MathUtils.clamp(changes.flightSpeed,settings.flight.minSpeed,settings.flight.maxSpeed);
      return {...effects.settings,flightSpeed};
    },
    config:()=>structuredClone(settings),
    get radius(){return settings.body.radius;},
    setMuted:audio.setMuted,setVolume:audio.setVolume,
    snapshot(){
      return {mode,player:player.snapshot(),camera:camera.position.toArray(),rotation:camera.quaternion.toArray(),
        yaw,pitch,fov:camera.fov,flightSpeed,flightVelocity:flightVelocity.toArray(),obstruction,transitioning:Boolean(transition),
        cameraEffects:{...shot},settings:{...effects.settings},audio:audio.snapshot(),captured:input.locked(),lookCapture:input.captureState(),
        solids:collision.ids().length,attachmentVisible:attachment.visible,proxyVisible:proxy.visible};
    },
    dispose() {
      abort.abort();
      input.dispose();
      audio.dispose();
      orbit.dispose();
      proxy.removeFromParent();
      proxy.geometry.dispose();
      proxy.material.dispose();
      attachment.removeFromParent();
    }
  };
}
