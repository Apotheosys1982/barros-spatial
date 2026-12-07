import * as T from 'three';

export function createInteraction(scene,camera,canvas,assets,navigation,config) {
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
  let selected=null, start=null;
  function info() {
    if(!selected) return null;
    const {record,node}=selected;
    const box=new T.Box3().setFromObject(node,true);
    return {
      id:node.userData.pickId, assetId:record.group.name, name:node.name,
      materials:[].concat(node.material).map(m=>m.name),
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
  }
  function pick(clientX,clientY) {
    const bounds=canvas.getBoundingClientRect();
    point.set((clientX-bounds.left)/bounds.width*2-1,-(clientY-bounds.top)/bounds.height*2+1);
    ray.setFromCamera(point,camera);
    const owner=new Map();
    for(const record of assets.records.values()){
      if(record.group.visible) for(const node of record.nodes) if(node.visible) owner.set(node,record);
    }
    const hit=ray.intersectObjects([...owner.keys()],false)[0];
    if(!hit){clear();return null;}
    restore();
    selected={node:hit.object,record:owner.get(hit.object)};
    helper.visible=true;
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
    const r=canvas.getBoundingClientRect();
    pick(r.x+r.width/2,r.y+r.height/2);
  },{signal});
  assets.events.addEventListener('asset',e=>{
    if(e.detail.state==='detaching'&&selected?.record.group.name===e.detail.id) clear();
    if(e.detail.state==='placed'&&selected){update();emit();}
  },{signal});
  return {
    events,info,pick,clear,update,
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
