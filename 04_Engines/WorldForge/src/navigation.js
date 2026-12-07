import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

export function createNavigation(camera,canvas,config,heightAt) {
  const orbit=new OrbitControls(camera,canvas);
  orbit.enableDamping=true;
  orbit.dampingFactor=.09;
  orbit.minDistance=config.camera.zoom[0];
  orbit.maxDistance=config.camera.zoom[1];
  orbit.maxPolarAngle=Math.PI*.49;
  const abort=new AbortController();
  const signal=abort.signal;
  const keys=new Set();
  const movement=new T.Vector3(), forward=new T.Vector3(), side=new T.Vector3();
  const orientation=new T.Euler(0,0,0,'YXZ');
  const [width,depth]=config.size;
  const {eyeHeight,speed,lookSensitivity,edgeInset}=config.navigation;
  const directions=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  let mode='inspection', lastDrag=null;
  const onKey=event=>{
    if(mode!=='exploration'||!directions.has(event.code)||/INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    event.preventDefault();
    if(event.type==='keydown') keys.add(event.code);
    else keys.delete(event.code);
  };
  window.addEventListener('keydown',onKey,{signal});
  window.addEventListener('keyup',onKey,{signal});
  window.addEventListener('blur',()=>{keys.clear();lastDrag=null;},{signal});
  canvas.addEventListener('pointerdown',event=>{
    if(mode!=='exploration'||event.button!==0||!event.isPrimary) return;
    lastDrag=[event.clientX,event.clientY];
    canvas.setPointerCapture(event.pointerId);
  },{signal});
  canvas.addEventListener('pointermove',event=>{
    if(!lastDrag||mode!=='exploration') return;
    orientation.y-=(event.clientX-lastDrag[0])*lookSensitivity;
    orientation.x=T.MathUtils.clamp(orientation.x-(event.clientY-lastDrag[1])*lookSensitivity,-1.32,1.32);
    camera.quaternion.setFromEuler(orientation);
    lastDrag=[event.clientX,event.clientY];
  },{signal});
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(event,()=>{lastDrag=null;},{signal});
  }

  function keepOnGround() {
    camera.position.x=T.MathUtils.clamp(camera.position.x,-width/2+edgeInset,width/2-edgeInset);
    camera.position.z=T.MathUtils.clamp(camera.position.z,-depth/2+edgeInset,depth/2-edgeInset);
    camera.position.y=heightAt(camera.position.x,camera.position.z)+eyeHeight;
  }
  function setMode(next) {
    if(!['inspection','exploration'].includes(next)) throw new Error('Invalid navigation mode.');
    if(mode===next) return;
    keys.clear();
    lastDrag=null;
    mode=next;
    orbit.enabled=next==='inspection';
    if(next==='exploration'){
      orientation.setFromQuaternion(camera.quaternion,'YXZ');
      keepOnGround();
    } else {
      camera.getWorldDirection(forward);
      orbit.target.copy(camera.position).addScaledVector(forward,9);
      orbit.update();
    }
  }
  function preset(name=config.camera.initial) {
    if(!Object.hasOwn(config.camera.presets,name)) throw new Error('Unknown camera preset.');
    const view=config.camera.presets[name];
    setMode('inspection');
    const damping=orbit.enableDamping;
    orbit.enableDamping=false;
    orbit.update();
    camera.position.set(...view.position);
    orbit.target.set(...view.target);
    orbit.update();
    orbit.enableDamping=damping;
  }
  return {
    setMode,preset,
    get mode(){return mode;},
    target:()=> mode==='inspection'?orbit.target.toArray():null,
    focus(object,offset) {
      setMode('inspection');
      const bounds=new T.Box3().setFromObject(object,true);
      const target=bounds.getCenter(new T.Vector3());
      const distance=Math.max(orbit.minDistance*1.05,bounds.getSize(new T.Vector3()).length()*1.6);
      camera.position.copy(target).addScaledVector(new T.Vector3(...offset).normalize(),distance);
      orbit.target.copy(target);
      orbit.update();
    },
    update(dt) {
      if(mode==='inspection'){ orbit.update(dt); return; }
      camera.getWorldDirection(forward);
      forward.y=0;
      forward.normalize();
      side.crossVectors(forward,camera.up).normalize();
      const intent=(positive,alias,negative,negativeAlias)=>Number(keys.has(positive)||keys.has(alias))
        - Number(keys.has(negative)||keys.has(negativeAlias));
      movement.copy(forward).multiplyScalar(intent('KeyW','ArrowUp','KeyS','ArrowDown'));
      movement.addScaledVector(side,intent('KeyD','ArrowRight','KeyA','ArrowLeft'));
      if(movement.lengthSq()) camera.position.addScaledVector(movement.normalize(),speed*dt);
      keepOnGround();
    },
    dispose() { abort.abort(); orbit.dispose(); }
  };
}
