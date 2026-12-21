import {createGroundCritter} from './ground-critter.js';
import {critterSpecies} from './critter-escape.js';
import {createBirdPlayer} from './bird-player.js';
import {disposeTree} from './resources.js';
import {createCatCameraClearance} from './cat-camera-clearance.js';
import {titleCamera} from './title-camera.js';
import {createTitleCats} from './title-cats.js';
import {createCatBehavior} from './cat-behavior.js';
import {createCatChase} from './cat-chase.js';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createCollisionWorld} from '../../MotionForge/collision.js';
import {createPlayer} from '../../MotionForge/player.js';
import {createMotionInput} from '../../MotionForge/input.js';
import {createCameraEffects} from '../../MotionForge/effects.js';
import {createFootsteps} from '../../MotionForge/footsteps.js';
import {catProfile,createCatTraversal} from '../../MotionForge/cat-traversal.js';
import {createCatRig,disposeCatRig} from './cat-rig.js';
import {createCatStunt} from './pool-stunts.js';

const modes=['first','third','flight','director'];
const groundedMode=mode=>mode==='first'||mode==='third';
const rad=T.MathUtils.degToRad;
const lerp=T.MathUtils.lerp;
const smooth=(rate,dt)=>1-Math.exp(-rate*dt);

export function createNavigation(camera,canvas,scene,config,heightAt,liquid,manager) {
  const settings=structuredClone(config.motion);
  const human=Object.fromEntries(Object.keys(catProfile).map(section=>[section,{...settings[section]}]));
  const collision=createCollisionWorld({heightAt,size:config.size,liquid});
  const player=createPlayer(settings,collision);
  const chase=createCatChase(player,collision);
  const idleSeconds=config.motion.cat?.idleSeconds;
  const behavior=createCatBehavior({idleSeconds:Number.isFinite(idleSeconds)&&idleSeconds>=0?idleSeconds:8});
  let contact=false,controlUsed=false,paused=false,dig=0,wallResponse=0,closeUp=false,climbTarget=null;
  function resetBehavior(){behavior.reset();contact=false;controlUsed=false;dig=0;}
  let freeOrbit=false;
  const following=()=>mode==='third'&&avatar==='cat'&&!freeOrbit&&!stunt;
  const catTraversal=createCatTraversal(collision,settings.body);
  const humanWater=liquid?createCatTraversal(collision,settings.body,{climbing:false}):null;
  if(humanWater)player.setTraversal(humanWater);
  const events=new EventTarget();
  const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
  const effects=createCameraEffects(settings,player,matchMedia('(prefers-reduced-motion: reduce)').matches);
  const audio=manager??createFootsteps(settings,player);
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
  let avatar='human',coat='lynx',cat=null,catShadow=null,critter=null,critterHidden=false;
  let swipeTime=0,swipeContact=false;
  let stunt=null,critterRide=null,lastStunt=null,titleCats=null;
  const stuntLight=new T.PointLight('#ffe3c9',3.8,4.3,2);
  stuntLight.visible=false;
  scene.add(stuntLight);

  const direction=new T.Vector3(), right=new T.Vector3(), movement=new T.Vector3();
  const desiredPosition=new T.Vector3(), desiredOrientation=new T.Quaternion(), anchor=new T.Vector3();
  const boom=new T.Vector3(), smoothedThird=new T.Vector3();
  const thirdTarget=new T.Vector3();
  const flightPosition=new T.Vector3(), flightVelocity=new T.Vector3(), previousCamera=new T.Vector3();
  const clearance=createCatCameraClearance(camera);
  let cameraContact=false;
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
  let groundYaw=rad(settings.spawn.yawDegrees), groundPitch=rad(settings.spawn.pitchDegrees);
  let shot, obstruction=1;
  const abort=new AbortController();
  for(const name of ['grounded','gait','jump','land','reset','step']){
    player.events.addEventListener(name,event=>{
      const detail={...event.detail,player:player.snapshot()};
      emit(name,detail);
      canvas.dispatchEvent(new CustomEvent(`worldshell:player${name}`,{detail,bubbles:true}));
    },{signal:abort.signal});
  }
  const touch={forward:0,strafe:0,jump:false,ascend:false}
  function drive(){
    const c=input.frame()
    c.forward=touch.forward||c.forward;c.strafe=touch.strafe||c.strafe
    c.jump||=touch.jump;c.ascend||=touch.ascend;touch.jump=false
    return c
  }
  const input=createMotionInput(canvas,settings,{
    toggleSprint:true,swipeCode:'KeyX',
    clickCaptures:()=>mode!=='director',
    canToggleCapture:()=>!paused&&!stunt&&!critterRide,
    onLook(dx,dy){
      if(paused||stunt) return;
      if(dx||dy) controlUsed=true;
      if(mode==='director'){
        orbit.rotateLeft(dx*settings.look.sensitivity);
        orbit.rotateUp(dy*settings.look.sensitivity);
        return;
      }
      if(!input.locked()&&following()){freeOrbit=true;emit('capture','released');}
      const limit=rad(following()?59:settings.look.pitchLimitDegrees);
      yaw-=dx*settings.look.sensitivity;
      pitch=T.MathUtils.clamp(pitch-dy*settings.look.sensitivity,-limit,limit);
    },
    onAction(action){
      if(paused)return;
      controlUsed=true;
      if(critterRide){if(action==='escape')updateCritterRide(0,true);return;}
      if(stunt){if(action==='reset'&&stunt.id==='tube-slide')reset();else if(action==='escape') updateStunt(0,true);return;}
      if(action==='sprint')emit('sprint');
      if(critterSpecies.includes(avatar)){
        if(action==='reset')reset();
        if(action==='select'&&!critterHidden)emit('critteruse',null);
        if(action==='diagnostics')emit(action);
        return;
      }
      if(action==='swipe'&&avatar==='cat'&&groundedMode(mode)&&!paused&&!swipeTime&&!catTraversal.active&&
        !chase.leap&&['idle','walk','sprint','crouch','crouch-walk'].includes(player.state.gait)){
        swipeTime=.39;dig=0;resetBehavior();
      }
      if(action==='cycle') setMode(modes[(modes.indexOf(mode)+1)%modes.length]);
      if(action==='flight') toggleFlight();
      if(action==='reset') reset();
      if(action==='diagnostics'||action==='select') emit(action);
    },
    onCapture:state=>{
      controlUsed=true;
      if(stunt&&state==='released'&&document.hasFocus()&&!document.hidden) updateStunt(0,true);
      if(state==='locked'||state==='released'){
        freeOrbit=state==='released';
        if(following()) yaw=player.state.yaw;
      }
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
    if(stunt) return;
    if(critterSpecies.includes(avatar)&&requested!=='third')return;
    const next=requested==='inspection'?'director':requested==='exploration'?'first':requested;
    if(!modes.includes(next)) throw new Error('Unknown camera mode.');
    if(mode===next) return;
    const before=mode;
    if(!groundedMode(next)) {chase.clear();resetBehavior();}
    if(groundedMode(before)){groundYaw=yaw;groundPitch=pitch;}
    if(next==='director') input.release();
    else input.clear();
    orbit.enabled=false;
    if(groundedMode(next)){yaw=groundYaw;pitch=groundPitch;}
    else if(next==='flight') readCameraAim();
    if(next==='flight'){
      beforeFlight=before;
      flightPosition.copy(camera.position);
      flightVelocity.set(0,0,0);
    }
    if(groundedMode(next)) previousGroundMode=next;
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
    if(stunt?.id==='tube-slide'){
      stunt=null;stuntLight.visible=false;transition=null;emit('stunt',{active:false,id:'tube-slide'});
    }
    input.clear();
    chase.clear();
    resetBehavior();
    swipeTime=0;
    player.reset();
    yaw=groundYaw=rad(settings.spawn.yawDegrees);
    pitch=groundPitch=rad(settings.spawn.pitchDegrees);
    if(critterSpecies.includes(avatar)){placeCritter(settings.spawn.position);return;}
    if(mode==='director'){preset();return;}
    if(mode==='flight'){
      flightPosition.set(...player.state.position);
      flightPosition.y+=settings.body.eyeHeight;
      flightVelocity.set(0,0,0);
    }
    if(mode==='third') smoothedThird.copy(camera.position);
    blendFromCurrent();
  }
  function setAvatar(next) {
    if(stunt) return;
    if(!['cat','human',...critterSpecies].includes(next)) throw new RangeError('Unknown avatar.');
    if(next===avatar) return;
    const profile=next==='cat'?catProfile:human;
    for(const [section,values] of Object.entries(profile)) Object.assign(settings[section],values);
    chase.clear();
    resetBehavior();
    avatar=next;
    swipeTime=0;
    if(critter){critter.root.removeFromParent();disposeTree(critter.root);critter=null;}
    critterHidden=false;
    if(critterSpecies.includes(next)){
      critter=next==='bird'?createBirdPlayer(collision,settings.spawn.position):createGroundCritter(collision,settings.spawn.position,next);
      scene.add(critter.root);
      setMode('third');
    }
    if(next==='cat'&&!cat){
      cat=createCatRig(coat);
      attachment.add(cat.root);
      catShadow=new T.Mesh(new T.CircleGeometry(.28,24).rotateX(-Math.PI/2),
        new T.MeshBasicMaterial({color:'#211d17',transparent:true,opacity:.24,depthWrite:false}));
      catShadow.scale.set(.69,1,1.25);
      scene.add(catShadow);
    }
    if(mode==='director'&&next==='cat') setMode('third');
    if(cat){
      cat.root.visible=next==='cat';
      catShadow.visible=false;
    }
    proxy.visible=mode==='third'&&next==='human';
    input.clear();
    player.setTraversal(next==='cat'?catTraversal:next==='human'?humanWater:null);
    yaw=groundYaw=rad(settings.spawn.yawDegrees);
    pitch=groundPitch=rad(settings.spawn.pitchDegrees);
    if(mode==='third'){
      smoothedThird.set(...player.state.position).add(new T.Vector3(0,1,2.6));
    }
    if(mode!=='director') blendFromCurrent();
    emit('avatar',{avatar});
  }
  function setCoat(next) {
    if(stunt) return;
    if(!['lynx','classic'].includes(next)) throw new RangeError('Unknown coat');
    resetBehavior();
    coat=next;
    cat?.setVariant(coat);
    if(avatar!=='cat') setAvatar('cat');
    else emit('avatar',{avatar,coat});
  }
  function visitPark(position){
    if(stunt) return;
    setAvatar('cat');
    setMode('third');
    reset();
    player.recover(position);
    yaw=groundYaw=player.state.yaw=0;
    pitch=groundPitch=-.11;
    smoothedThird.set(...player.state.position).add(new T.Vector3(0,1,2.6));
    canvas.focus({preventScroll:true});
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
  function startStunt(ride){
    if(stunt||paused||(avatar!=='cat'&&ride.id!=='tube-slide')||!groundedMode(mode)) return false;
    chase.clear();
    resetBehavior();
    const reduced=effects.settings.reducedMotion;
    stunt=ride.create?.(player.state.position,camera,reduced)??createCatStunt(ride,player.state.position,camera,reduced);
    input.clear();
    if(catShadow)catShadow.visible=false;
    stuntLight.visible=ride.id!=='tube-slide';
    emit('stunt',{active:true,id:stunt.id,label:stunt.label});
    return true;
  }
  function updateStunt(dt,skip=false){
    const frame=stunt.advance(dt,skip);
    const body=player.state;
    body.position=frame.p.toArray();
    body.velocity=[0,0,0];
    body.gait=frame.gait;
    body.grounded=false;
    body.climbYaw=null;
    body.yaw=frame.yaw;
    body.crouched=frame.gait==='crouch-walk';
    attachment.position.copy(frame.p);
    attachment.rotation.y=frame.yaw;
    attachment.visible=stunt.id!=='tube-slide';
    proxy.visible=false;
    if(attachment.visible){cat.pose(body,dt);cat.tumble(frame.flip,frame.roll);}
    else emit('flume',{speed:stunt.speed,phase:stunt.phase,splash:frame.splash});
    camera.position.copy(frame.camera);
    camera.quaternion.copy(frame.rotation);
    stuntLight.position.copy(frame.p);
    stuntLight.position.addScaledVector(direction.copy(camera.position).sub(frame.p).normalize(),1.3);
    stuntLight.position.y+=.67;
    updateField(frame.fov);
    if(!frame.done) return;
    const {id,label}=stunt;
    const landed=stunt.landing==='land'?player.recover(frame.p.toArray()):player.landInWater(frame.p.x,frame.p.z,frame.yaw);
    if(landed) stunt.onLand?.();
    if(landed&&stunt.landing==='land')body.yaw=frame.yaw;
    if(!landed) player.reset();
    cat?.resetTumble(frame.yaw);
    yaw=groundYaw=frame.yaw;
    pitch=groundPitch=-.06;
    smoothedThird.copy(camera.position);
    input.clear();
    lastStunt={id,landed,splash:frame.splash,skipped:skip};
    stunt=null;
    stuntLight.visible=false;
    blendFromCurrent();
    emit('stunt',{active:false,id,label,landed});
  }
  function startClimb(){
    if(!climbTarget||paused||stunt||!catTraversal.begin(climbTarget))return false;
    chase.clear();
    yaw=Math.atan2(climbTarget.nx,climbTarget.nz);
    climbTarget=null;
    return true;
  }

  function placeCritter(position){
    if(!critter)return;
    input.clear();
    critter.reset(position);
    smoothedThird.copy(critter.position).add(new T.Vector3(Math.sin(yaw)*2.3,1.0,Math.cos(yaw)*2.3));
  }
  function startCritterDive(ride){
    if(!critter||critterHidden||critterRide||paused||ride.id==='slide')return false;
    critterRide=createCatStunt(ride,critter.position.toArray(),camera,effects.settings.reducedMotion,avatar==='bird'?.10:.125);
    input.clear();
    emit('stunt',{id:critterRide.id,label:critterRide.label,active:true});
    return true;
  }
  function updateCritterRide(dt,skip=false){
    const frame=critterRide.advance(dt,skip);
    critter.reset(frame.p.toArray());
    critter.root.position.copy(frame.p);
    critter.position.copy(frame.p);
    critter.root.rotation.set(frame.flip,frame.yaw+Math.PI,frame.roll,'YXZ');
    camera.position.copy(frame.camera);camera.quaternion.copy(frame.rotation);
    updateField(frame.fov);
    if(frame.done){
      lastStunt={id:critterRide.id,landed:true,splash:frame.splash,skipped:skip};
      critterRide=null;
      placeCritter(frame.p.toArray());
      if('bird'===avatar)critter.position.copy(frame.p);
      smoothedThird.copy(camera.position);
      emit('stunt',{active:false});
    }
  }
  function followCritter(dt,controls){
    if(!critterHidden)critter.step(dt,controls,yaw,pitch);
    aim();
    anchor.copy(critter.position);anchor.y+=.29;
    boom.copy(anchor).addScaledVector(direction,-2.35);boom.y+=.72;
    obstruction=collision.obstruct(anchor.toArray(),boom.toArray(),.14);
    boom.lerp(anchor,1-obstruction);
    smoothedThird.lerp(boom,smooth(13,dt));
    const safe=collision.obstruct(anchor.toArray(),smoothedThird.toArray(),.14);
    camera.position.copy(smoothedThird).lerp(anchor,1-safe);
    if(camera.position.distanceToSquared(anchor)<.16){camera.position.copy(anchor);camera.quaternion.copy(desiredOrientation);}
    else camera.lookAt(thirdTarget.copy(anchor).addScaledVector(direction,.45));
    critter.root.visible=!critterHidden&&camera.position.distanceToSquared(anchor)>.16;
    transition=null;
    updateField(effects.settings.fov);
  }

  function update(dt,wildlife) {
    if(paused) return;
    if(critterRide){updateCritterRide(dt);return;}
    if(stunt){input.frame();updateStunt(dt);return;}
    previousCamera.copy(camera.position);
    cameraContact=false;
    const controls=drive();
    if(critterSpecies.includes(avatar)){followCritter(dt,controls);return;}
    const ground=groundedMode(mode);
    const moving=controls.forward||controls.strafe||controls.ascend||controls.crouch||controls.jump;
    const interrupted=controlUsed||moving||swipeTime>0;
    if(moving)dig=0;
    swipeContact=swipeTime>.22&&swipeTime-dt<=.22;
    swipeTime=Math.max(0,swipeTime-dt);
    if(swipeContact&&avatar==='cat')emit('swipe',player.snapshot());
    dig=Math.max(0,dig-dt);
    controlUsed=false;
    if(ground&&avatar==='cat'&&controls.jump&&climbTarget&&!controls.crouch&&!chase.leap){
      if(startClimb())controls.jump=false;
    }
    if(ground&&avatar==='cat'&&catTraversal.active){
      player.advance(dt,{yaw,...controls,jump:false});
      if(player.state.climbYaw!=null)yaw=player.state.climbYaw;
    }else if(ground&&avatar==='cat'){
      yaw=chase.step(dt,controls,yaw,following(),wildlife?.stats().animals??[]);
    } else player.advance(dt,ground?{...controls,yaw}:{});
    const body=player.state;
    climbTarget=ground&&avatar==='cat'&&body.grounded&&!catTraversal.active&&!body.crouched?
      collision.climbNearby(...body.position,body.height,settings.body.radius,yaw):null;
    const pose=ground&&avatar==='cat'?behavior.update(dt,{
      gait:body.gait,grounded:body.grounded,crouched:body.crouched,interrupted:interrupted||dig>0,
      preparing:chase.preparing,pouncing:Boolean(chase.leap),contact,
    }):null;
    contact=false;
    attachment.position.set(...body.position);
    attachment.rotation.y=body.yaw;
    attachment.visible=mode!=='first';
    proxy.visible=mode==='third'&&avatar==='human';
    if(cat){
      cat.root.visible=avatar==='cat';
      catShadow.visible=avatar==='cat'&&body.grounded;
      if(cat.root.visible){
        const probing=avatar==='cat'&&body.grounded&&!body.crouched&&body.gait!=='swim';
        const reach=.51;
        const [x,y,z]=body.position;
        const wall=probing&&collision.upperBodyContacts(x-reach*Math.sin(body.yaw),y+.22,
          z-reach*Math.cos(body.yaw),.33,.12).length>0?1:0;
        wallResponse=T.MathUtils.damp(wallResponse,wall,18,dt);
        cat.pose({...body,behavior:{...pose,dig,swipe:swipeTime>0?1-swipeTime/.39:0,wall:wallResponse}},dt);
        catShadow.position.set(...body.position);
        catShadow.position.y+=.007;
        catShadow.rotation.y=body.yaw;
      }
    }
    clearance.update(avatar==='cat'&&mode!=='first'?cat?.root:null);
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
      cameraContact=clearance.push(camera.position,previousCamera);
      if(cameraContact)camera.lookAt(orbit.target);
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
      const lastFlight=desiredPosition.copy(flightPosition);
      flightPosition.addScaledVector(flightVelocity,dt);
      cameraContact=clearance.sweep(lastFlight,flightPosition,flightVelocity);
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
      const watchingCat=avatar==='cat'&&(closeUp||pose?.action==='groom'||pose?.action==='yarn'||pose?.action==='nap'||dig>0);
      const distance=watchingCat?1.48:third.distance;
      boom.copy(anchor).addScaledVector(direction,-distance).addScaledVector(right,watchingCat?.22:following()?0:third.shoulder);
      if(avatar==='cat') boom.y+=watchingCat?.36:.53;
      obstruction=collision.obstruct(anchor.toArray(),boom.toArray(),third.obstructionRadius);
      boom.lerp(anchor,1-obstruction);
      smoothedThird.lerp(boom,smooth(following()?19:third.smoothing,dt));
      const safe=collision.obstruct(anchor.toArray(),smoothedThird.toArray(),third.obstructionRadius);
      desiredPosition.copy(smoothedThird).lerp(anchor,1-safe);
      if(desiredPosition.distanceToSquared(anchor)<.30){
        attachment.visible=false;
        proxy.visible=false;
        desiredPosition.set(body.position[0],body.position[1]+shot.eye,body.position[2]);
      } else {
        thirdTarget.copy(anchor);
        if(avatar==='cat') thirdTarget.addScaledVector(direction,watchingCat?.22:1.15);
        lookMatrix.lookAt(desiredPosition,thirdTarget,camera.up);
        desiredOrientation.setFromRotationMatrix(lookMatrix);
      }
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
    if(mode!=='first'&&attachment.visible)
      cameraContact=clearance.push(camera.position,previousCamera)||cameraContact;
  }
  return {
    soundState:()=>({...behavior.snapshot(),dig,stunt:!!(stunt||critterRide),critter:critter?.snapshot().state}),
    pawPlay(){if(avatar==='cat'){swipeTime=.38;controlUsed=true}},
    get aimYaw(){return yaw},get aimPitch(){return pitch},drive,touch,
    pan(dx,dy){yaw-=dx*.007;pitch=T.MathUtils.clamp(pitch-dy*.006,-1,1);controlUsed=true},
    relocate(p,heading=0,tilt=-.1){
      input.clear();resetBehavior();chase.clear();catTraversal.reset();humanWater?.reset()
      yaw=groundYaw=heading;pitch=groundPitch=tilt;transition=null
      if(critter)placeCritter(p)
      else {
        player.state.position=p.slice();player.state.velocity=[0,0,0];player.state.yaw=yaw
        smoothedThird.set(p[0]+Math.sin(yaw)*2,p[1]+1,p[2]+Math.cos(yaw)*2)
      }
    },
    events, player, characterAttachment:attachment, solids:collision,
    capture:input.capture,
    maskSandPlayer(hidden){
      if(critter)critter.root.visible=!hidden&&!critterHidden;
      attachment.visible=!hidden;
      if(catShadow&&hidden)catShadow.visible=false;
    },
    get isPaused(){return paused;},
    pause(value){
      paused=value;
      if(paused) input.release();
    }, setMode,setAvatar,setCoat,visitPark,preset,reset,saveView,update,
    titleShot(seconds,coat){
      titleCats??=createTitleCats(scene,heightAt,collision.waterAt);
      const cats=titleCats.show(seconds,coat);
      const view=titleCamera(seconds,cats);
      applyView(view);
      return view.shot;
    },
    hideTitleCats(){titleCats?.hide();},
    get titleAnimals(){return titleCats?.actors??[];},
    get closeUp(){return closeUp;},
    toggleCloseUp(){closeUp=!closeUp;return closeUp;},
    get climbTarget(){return climbTarget;},
    startClimb,
    playDig(){
      if(!groundedMode(mode)||avatar!=='cat'||stunt||!player.state.grounded) return false;
      dig=.89;
      return true;
    },
    get preparing(){return chase.preparing;},
    tagged(event){if(event.pounce)contact=true;},
    get following(){return following();},
    get targetAnimal(){return chase.target;},
    get pounce(){return chase.leap;},
    get coat(){return coat;},
    visitRoof(){
      if(stunt||paused||critter||!collision.ids().includes('tube/Boarding gate'))return false;
      setMode('first');reset();player.state.position=[-3.6,6.055,1.27];player.state.velocity=[0,0,0];
      yaw=groundYaw=player.state.yaw=0;pitch=groundPitch=-.08;transition=null;return true;
    },
    startStunt,startCritterDive,skipStunt(){if(stunt)updateStunt(0,true);if(critterRide)updateCritterRide(0,true);},
    get mode(){return mode;},
    get avatar(){return avatar;},
    get usesPlayer(){return !paused&&!stunt&&!critterSpecies.includes(avatar)&&groundedMode(mode);},
    waterSample(){
      return critter?{position:critter.position.toArray(),active:!critterHidden&&!critterRide&&critter.snapshot().state==='swimming'}:
        {position:player.state.position,active:!stunt&&player.state.gait==='swim'};
    },
    critterPosition:()=>critter?.position.toArray()??player.state.position.slice(),
    placeCritter,
    routeCritter:path=>critter?.startRoute?.(path)??false,
    hideCritter(hidden){
      critterHidden=hidden;
      if(critter)critter.root.visible=!hidden;
      if(hidden&&critterRide){critterRide=null;emit('stunt',{active:false});}
    },
    peckCritter(){critter?.feed();},
    get sprinting(){return input.sprinting;},
    get swiping(){return swipeContact;},
    get interactKey(){return settings.bindings.select[0].replace(/^(Key|Digit)/,'');},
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
      return {mode,avatar,coat,sprinting:input.sprinting,swipe:swipeTime,bird:avatar==='bird'?critter.snapshot():null,critter:critter?.snapshot()??null,critterHidden,titleAnimals:titleCats?.actors??[],following:following(),targetAnimal:chase.target,pounce:chase.leap,behavior:{...behavior.snapshot(),dig},climbTarget,closeUp,player:player.snapshot(),camera:camera.position.toArray(),rotation:camera.quaternion.toArray(),
        yaw,pitch,fov:camera.fov,cameraContact,cameraCatClearance:clearance.distance(camera.position),flightSpeed,flightVelocity:flightVelocity.toArray(),obstruction,transitioning:Boolean(transition),
        cameraEffects:{...shot},settings:{...effects.settings},audio:audio.snapshot(),captured:input.locked(),lookCapture:input.captureState(),
        solids:collision.ids().length,attachmentVisible:attachment.visible,proxyVisible:proxy.visible,
        catVisible:Boolean(cat?.root.visible&&attachment.visible),
        stunt:stunt?{id:stunt.id,progress:stunt.progress,phase:stunt.phase,speed:stunt.speed}:critterRide?{id:critterRide.id,progress:critterRide.progress}:null,lastStunt};
    },
    dispose() {
      abort.abort();
      input.dispose();
      if(!manager)audio.dispose();
      orbit.dispose();
      proxy.removeFromParent();
      proxy.geometry.dispose();
      proxy.material.dispose();
      if(cat){
        disposeCatRig(cat.root);
        catShadow.removeFromParent();
        catShadow.geometry.dispose();
        catShadow.material.dispose();
      }
      if(critter){critter.root.removeFromParent();disposeTree(critter.root);}
      attachment.removeFromParent();
      stuntLight.removeFromParent();
    }
  };
}
