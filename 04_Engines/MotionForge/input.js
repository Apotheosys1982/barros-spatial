const actionKeys=['cycle','flight','diagnostics','escape','reset','select'];
const movementKeys=['forward','back','left','right','sprint','jump','crouch'];

export function createMotionInput(canvas,config,{clickCaptures,canToggleCapture=()=>true,toggleSprint=false,swipeCode,onLook,onAction,onCapture}) {
  const abort=new AbortController(),{signal}=abort;
  const down=new Set();
  const lookup=new Map();
  for(const action of [...movementKeys,...actionKeys]){
    const codes=config.bindings[action];
    if(!Array.isArray(codes)||!codes.length) throw new Error(`No input binding for ${action}.`);
    for(const code of codes){
      if(typeof code!=='string'||lookup.has(code)) throw new Error(`Invalid or duplicate input code: ${code}.`);
      lookup.set(code,action);
    }
  }
  if(swipeCode&&!lookup.has(swipeCode))lookup.set(swipeCode,'swipe');
  let sprintLatched=false;
  let pointer=null, jumpEdge=false, pending=false, generation=0;
  const locked=()=>document.pointerLockElement===canvas;
  const captureState=()=>locked()?'locked':'released';
  const held=action=>config.bindings[action].some(code=>down.has(code));
  const clear=()=>{down.clear();jumpEdge=false;pointer=null;sprintLatched=false;};
  function release(){
    generation++;
    pending=false;
    clear();
    if(locked()) document.exitPointerLock();
  }
  async function capture(){
    if(captureState()!=='released'){release();return false;}
    if(pending) return false;
    canvas.focus({preventScroll:true});
    const request=++generation;
    pending=true;
    try{
      await canvas.requestPointerLock();
      if(request!==generation&&locked()) document.exitPointerLock();
      return request===generation;
    } catch{
      if(request!==generation) return false;
      onCapture('unavailable');
      return false;
    } finally{
      if(request===generation) pending=false;
    }
  }
  window.addEventListener('keydown',event=>{
    const action=lookup.get(event.code);
    if(!action||event.metaKey||event.altKey) return;
    const focused=document.activeElement===canvas||locked();
    const movement=movementKeys.includes(action);
    if(action==='escape'&&focused){
      event.preventDefault();
      release();
      onAction('escape');
      return;
    }
    if(!focused&&!(movement&&document.activeElement===document.body)) return;
    if(action==='diagnostics'&&event.shiftKey) return;
    if(movement){
      event.preventDefault();
      if(action==='sprint'&&toggleSprint&&!held('sprint')&&!event.repeat){
        sprintLatched=!sprintLatched;
        onAction('sprint');
      }
      if(action==='jump'&&!held('jump')&&!event.repeat) jumpEdge=true;
      down.add(event.code);
    } else if(!event.repeat) {
      event.preventDefault();
      onAction(action);
    }
  },{signal});
  window.addEventListener('keyup',event=>down.delete(event.code),{signal});
  window.addEventListener('blur',release,{signal});
  document.addEventListener('visibilitychange',()=>{if(document.hidden) release();},{signal});
  canvas.addEventListener('blur',()=>{if(!locked()) release();},{signal});
  document.addEventListener('pointerlockchange',()=>{
    clear();
    onCapture(captureState());
  },{signal});
  canvas.addEventListener('pointerdown',event=>{
    if(!canToggleCapture()) return;
    if((!clickCaptures()&&captureState()==='released')||event.button!==0||!event.isPrimary) return;
    canvas.focus({preventScroll:true});
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,travel:0};
    if(!locked()) canvas.setPointerCapture(event.pointerId);
  },{signal});
  document.addEventListener('pointermove',event=>{
    if(locked()){
      if(pointer) pointer.travel+=Math.hypot(event.movementX,event.movementY);
      onLook(event.movementX,event.movementY);
      return;
    }
    if(pointer?.id===event.pointerId){
      const dx=event.clientX-pointer.x, dy=event.clientY-pointer.y;
      pointer.x=event.clientX;
      pointer.y=event.clientY;
      pointer.travel+=Math.hypot(dx,dy);
      if(pointer.travel>=5) onLook(dx,dy);
    }
  },{signal});
  canvas.addEventListener('pointerup',event=>{
    const click=pointer?.id===event.pointerId&&pointer.travel<5&&event.pointerType==='mouse';
    pointer=null;
    if(click) void capture();
  },{signal});
  for(const name of ['pointercancel','lostpointercapture']){
    canvas.addEventListener(name,()=>{pointer=null;},{signal});
  }
  return {
    frame(){
      const result={
        forward:Number(held('forward'))-Number(held('back')),strafe:Number(held('right'))-Number(held('left')),
        sprint:toggleSprint?sprintLatched:held('sprint'),crouch:held('crouch'),ascend:held('jump'),jump:jumpEdge
      };
      jumpEdge=false;
      return result;
    },
    get sprinting(){return toggleSprint?sprintLatched:held('sprint');},
    locked,captureState,release,clear,capture,
    dispose(){release();abort.abort();}
  };
}
