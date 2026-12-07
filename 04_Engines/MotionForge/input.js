const actionKeys=['cycle','flight','diagnostics','escape','reset'];
const movementKeys=['forward','back','left','right','sprint','jump','crouch'];

export function createMotionInput(canvas,config,{active,onLook,onAction,onCapture}) {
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
  let pointer=null, jumpEdge=false;
  const locked=()=>document.pointerLockElement===canvas;
  const held=action=>config.bindings[action].some(code=>down.has(code));
  const clear=()=>{down.clear();jumpEdge=false;pointer=null;};
  function release(){
    clear();
    if(locked()) document.exitPointerLock();
  }
  window.addEventListener('keydown',event=>{
    const action=lookup.get(event.code);
    if(!action||event.metaKey||event.altKey) return;
    if(action==='escape'&&(locked()||document.activeElement===canvas)){
      event.preventDefault();
      release();
      return;
    }
    if(document.activeElement!==canvas&&!locked()) return;
    if(action==='diagnostics'&&event.shiftKey) return;
    if(movementKeys.includes(action)){
      if(!active()) return;
      event.preventDefault();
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
  canvas.addEventListener('blur',()=>{if(!locked()) clear();},{signal});
  document.addEventListener('pointerlockchange',()=>{
    clear();
    onCapture(locked()?'locked':'released');
  },{signal});
  canvas.addEventListener('pointerdown',event=>{
    if(!active()||locked()||event.button!==0||!event.isPrimary) return;
    canvas.focus({preventScroll:true});
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.setPointerCapture(event.pointerId);
  },{signal});
  document.addEventListener('pointermove',event=>{
    if(!active()) return;
    if(locked()){
      onLook(event.movementX,event.movementY);
    } else if(pointer?.id===event.pointerId){
      onLook(event.clientX-pointer.x,event.clientY-pointer.y);
      pointer={id:event.pointerId,x:event.clientX,y:event.clientY};
    }
  },{signal});
  for(const name of ['pointerup','pointercancel','lostpointercapture']){
    canvas.addEventListener(name,()=>{pointer=null;},{signal});
  }
  return {
    frame(){
      const result={
        forward:Number(held('forward'))-Number(held('back')),strafe:Number(held('right'))-Number(held('left')),
        sprint:held('sprint'),crouch:held('crouch'),ascend:held('jump'),jump:jumpEdge
      };
      jumpEdge=false;
      return result;
    },
    locked,release,clear,
    async capture(){
      if(locked()){release();return false;}
      if(!active()) return false;
      canvas.focus({preventScroll:true});
      try{
        await canvas.requestPointerLock();
        return true;
      } catch{
        onCapture('fallback');
        return false;
      }
    },
    dispose(){release();abort.abort();}
  };
}
