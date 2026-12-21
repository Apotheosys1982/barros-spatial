import * as T from 'three';

export function createInteraction(scene,camera,canvas,assets,navigation,config,stunts,park) {
  const events=new EventTarget();
  const ray=new T.Raycaster();
  const point=new T.Vector2();
  const abort=new AbortController();
  const signal=abort.signal;
  const hidden=new Map();
  const helper=new T.Box3Helper(new T.Box3(),config.highlight);
  helper.visible=false;
  helper.material.depthTest=false;
  helper.renderOrder=8;
  scene.add(helper);
  let selected=null, start=null, hintKey=null;
  const panelPosition=new T.Vector3();
  const critters=['rabbit','squirrel','bird'];
  const getActor=()=>navigation.usesPlayer?navigation.player.state.position:
    critters.includes(navigation.avatar)?navigation.critterPosition():camera.position.toArray();
  function info() {
    if(!selected) return null;
    const {record,node}=selected;
    const box=new T.Box3().setFromObject(node,true);
    return {
      id:node.userData.pickId, assetId:record.group.name, name:node.name,
      materials:[].concat(node.material).map(m=>m.name),
      control:record.behavior?.describe(node)??null,
      position:node.getWorldPosition(new T.Vector3()).toArray(),
      size:box.getSize(new T.Vector3()).toArray(), isolated:hidden.size>0,highlighted:helper.visible
    };
  }
  function emit() {
    const detail=info();
    events.dispatchEvent(new CustomEvent('selectionchange',{detail}));
    canvas.dispatchEvent(new CustomEvent('worldshell:selectionchange',{detail,bubbles:true}));
  }
  function restore() {
    for(const [object,visible] of hidden) object.visible=visible;
    hidden.clear();
  }
  function clear() {
    restore();
    selected=null;
    helper.visible=false;
    emit();
  }
  function update() {
    if(selected) helper.box.setFromObject(selected.node,true).expandByScalar(.035);
    const target=nearby();
    const ride=target?.ride;
    const control=ride?{label:ride.label,action:ride.action,phase:'ready',guidance:ride.guidance}:
      target?.climb?{label:"surface",action:"Climb",phase:"ready"}:
      target?.park?{label:target.park.label,action:target.park.action,phase:'ready'}:
      target?.record.behavior.describe(target.node)??null;
    const key=ride?ride.id:target?.climb?'climb':target?.park?target.park.id:control?`${target.node.userData.pickId}/${control.phase}`:null;
    if(key!==hintKey){
      hintKey=key;
      events.dispatchEvent(new CustomEvent('interacthint',{detail:control}));
    }
  }
  function nearby(skipRides=false) {
    if(!navigation.usesPlayer){
      if(navigation.isPaused||!critters.includes(navigation.avatar)||navigation.snapshot().stunt)return null;
      const position=navigation.critterPosition();
      const ride=skipRides?null:stunts?.nearby(position);
      if(ride&&ride.ride.id!=='slide')return ride;
      for(const record of assets.records.values()){
        const target=record.group.visible&&record.behavior?.nearby?.(position,navigation.avatar);
        if(target)return {...target,record};
      }
      return null;
    }
    if(!skipRides&&stunts?.slide.visible&&stunts.tube?.nearby(navigation.player.state.position)&&navigation.player.state.grounded)
      return {ride:stunts.tube,distance:0};
    let closest=navigation.avatar==='cat'?stunts?.nearby(navigation.player.state.position)??null:null;
    const activity=navigation.avatar==='cat'?park?.nearby(navigation.player.state.position):null;
    if(activity&&(!closest||activity.distance<closest.distance)) closest={park:activity,distance:activity.distance};
    for(const record of assets.records.values()){
      if(!record.group.visible) continue;
      const target=record.behavior?.nearby?.(navigation.player.state.position);
      if(target&&(!closest||target.distance<closest.distance)) closest={...target,record};
    }
    if(closest)return closest;
    if(navigation.climbTarget)return {climb:true};
    return null;
  }
  function select(target) {
    restore();
    selected=target;
    helper.visible=!target.record.behavior?.describe(target.node);
  }
  function operateNearby(skipRides=false) {
    const target=nearby(skipRides);
    if(!target) return false;
    if(target.record&&navigation.usesPlayer){
      ray.setFromCamera(point.set(0,0),camera);
      const hit=ray.intersectObjects(target.record.nodes.filter(node=>node.visible),false)[0]?.object;
      if(hit&&target.record.behavior.describe(hit)?.fixture){
        select({node:hit,record:target.record});
        if(operateSelected()){update();return true;}
      }
    }
    if(target.climb)return navigation.startClimb();
    if(target.park){
      const success=target.park.use(navigation);
      if(success)events.dispatchEvent(new CustomEvent('sound',{detail:{label:target.park.label,pos:getActor()}}));
      return success;
    }
    if(target.ride){
      clear();
      const started=navigation.usesPlayer?navigation.startStunt(target.ride):navigation.startCritterDive(target.ride);
      update();
      return started;
    }
    select(target);
    const success=operateSelected();
    update();
    return success;
  }
  function pick(clientX,clientY,activate=false) {
    if(canvas.parentElement.classList.contains("rec-busy"))return false;
    const bounds=canvas.getBoundingClientRect();
    point.set((clientX-bounds.left)/bounds.width*2-1,-(clientY-bounds.top)/bounds.height*2+1);
    ray.setFromCamera(point,camera);
    const owner=new Map();
    for(const record of assets.records.values()){
      if(record.group.visible) for(const node of record.nodes) if(node.visible) owner.set(node,record);
    }
    const hit=ray.intersectObjects([...owner.keys()],false)[0];
    if(!hit){clear();return null;}
    select({node:hit.object,record:owner.get(hit.object)});
    if(activate&&(navigation.usesPlayer||hit.distance<=4)) operateSelected();
    update();
    emit();
    return info();
  }
  canvas.addEventListener('pointerdown',e=>{ if(navigation.mode==='director'&&navigation.lookCapture==='released'&&e.isPrimary&&e.button===0) start=[e.clientX,e.clientY]; },{signal});
  canvas.addEventListener('pointercancel',()=>{start=null;},{signal});
  canvas.addEventListener('pointerup',e=>{
    if(start&&e.isPrimary&&e.button===0&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5) pick(e.clientX,e.clientY);
    start=null;
  },{signal});
  navigation.events.addEventListener('select',()=>{
    if(operateNearby()) return;
    const r=canvas.getBoundingClientRect();
    pick(r.x+r.width/2,r.y+r.height/2,true);
  },{signal});
  navigation.events.addEventListener('swipe',({detail:body})=>{
    if(park?.swipe(body))return;
    let closest=null;
    const [x,y,z]=body.position;
    for(const record of assets.records.values()){
      const part=record.group.visible&&record.behavior?.nearby?.(body.position);
      if(!part||part.distance>1.13||part.distance>=(closest?.distance??Infinity))continue;
      part.node.getWorldPosition(panelPosition);
      const dx=panelPosition.x-x,dz=panelPosition.z-z;
      if((-Math.sin(body.yaw)*dx-Math.cos(body.yaw)*dz)<.17*Math.hypot(dx,dz))continue;
      closest={...part,record};
    }
    if(closest){select(closest);operateSelected();update();}
  },{signal});
  assets.events.addEventListener('asset',e=>{
    if(e.detail.state==='detaching'&&selected?.record.group.name===e.detail.id) clear();
    if(e.detail.state==='placed'&&selected){update();emit();}
  },{signal});
  function operateSelected() {
    if(!selected) return false;
    selected.node.getWorldPosition(panelPosition);
    const actor=getActor();
    if(Math.hypot(panelPosition.x-actor[0],panelPosition.y-actor[1],panelPosition.z-actor[2])>4.5) return false;
    if(!selected.record.behavior?.toggle(selected.node,actor)) return false;
    events.dispatchEvent(new CustomEvent('sound',{detail:{...selected.record.behavior.describe(selected.node),node:selected.node,pos:panelPosition.toArray()}}));
    emit();
    return true;
  }
  return {
    events,info,pick,clear,update,operateSelected,operateNearby,
    isolate() {
      if(!selected) return;
      if(hidden.size){restore();emit();return;}
      for(const record of assets.records.values()){
        for(const node of record.nodes){
          if(node===selected.node) continue;
          hidden.set(node,node.visible);
          node.visible=false;
        }
      }
      emit();
    },
    focus() { if(selected) navigation.focus(selected.node,config.focusOffset); },
    dispose(){clear();abort.abort();helper.removeFromParent();helper.geometry.dispose();helper.material.dispose();}
  };
}
