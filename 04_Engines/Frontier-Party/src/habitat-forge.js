import {Leases,Activity} from './simulation-forge.js'
import * as T from 'three'
import {catalog,villa,roomName,defaults,blocking,constrain,routes,validate,readLayout,item,footprint,bounds,overlap} from './habitat-layout.js'
import {furnish,buildRoom,disposeDecor,makeThumb,swatch} from './habitat-studio.js'
import {mountDesigner} from './habitat-editor.js'

const key=i=>'frontier.creator.habitat.2.'+(i<0?'house':i)
const serialize=(i,items)=>JSON.stringify({version:2,room:roomName(i),items})
function load(i){
 let items=defaults(i)
 try{
  const raw=localStorage.getItem(key(i))??localStorage.getItem(key(i).replace('.2.','.1.'))
  if(raw)items=readLayout(i,raw)
 }catch{/* A damaged design never blocks another room or a game launch. */}
 return {items,undo:[],redo:[],blocks:blocking(items),spots:i<0?[]:routes(items)}
}
const clone=p=>structuredClone(p)
const pick=(array,id)=>array.find(p=>p.id===id)
export function createHabitatForge({scene,camera,canvas,navigation,assets,renderer,signal,sound=()=>{},onEdit=()=>{}}){
 const all=new Map()
 const assetsPool=new Leases(24,disposeDecor),releases=new WeakMap()
 const stages=Array.from({length:12},(_,i)=>new Activity('room'+i))
 for(const stage of stages)stage.set('dormant')
 let ready=null
 function furniture(p){
  // Lamps own mutable lights and luminance. Only immutable mesh resources are shared.
  if(catalog[p.kind].category==='Lights')return furnish(p)
  const lease=assetsPool.take([p.kind,p.finish,p.tint].join('/'),()=>furnish(p))
  const root=lease.value.clone()
  root.userData.piece=p.id;releases.set(root,lease.release)
  return root
 }
 function evict(){
  if(!ready)return
  resetDecor(ready.objects);ready.view.dispose()
  stages[ready.i].set('dormant');ready=null
 }
 function prepare(i){
  if(!Number.isInteger(i)||i<0||i>=12||index>=0||ready?.i===i)return
  evict();stages[i].set('preparing')
  const view=buildRoom(i),objects=new Map()
  for(const p of room(i).items){
   const g=furniture(p)
   g.position.set(p.x,0,p.z);g.rotation.y=p.angle*Math.PI/2
   view.scene.add(g);objects.set(p.id,g)
  }
  ready={i,view,objects}
 }
 function room(i){
  if(!Number.isInteger(i)||i< -1||i>=12)i=-1
  if(!all.has(i))all.set(i,load(i))
  return all.get(i)
 }
 let index=-1,inside=null,editing=false,selected=null,trial=null,activeScene=scene,restore,clock=0,night=0
 let home=null,originals=[],visuals=new Map(),houseVisuals=new Map(),attached=[],storage=true
 const primary=()=>room(index)
 const shadow=()=>{if(renderer?.shadowMap)renderer.shadowMap.needsUpdate=true}
 const at=p=>[p.x,.43,p.z]
 function registerHome(){
  const cabin=assets.records.get('frontier-cabin')?.group?.getObjectByName('Frontier House')
  if(home===cabin)return
  clearHome()
  home=cabin
  if(!home)return
  home.updateWorldMatrix(true,true)
  const dining=home.children.filter(m=>/^Dining chair/.test(m.name))
  originals=[]
  for(const m of home.children){
   const id=m.name==='Living rug'?'carpet':/^(Lounge walnut sofa base|Lounge seat|Seat piping|Throw pillow|Lounge sofa back)$/.test(m.name)?'lounge':
    m.name==='Lounge coffee table'?'table':/^(Reading console|Console books)$/.test(m.name)?'console':
    dining.includes(m)?'chair'+Number(m.position.x> -4.34)+Number(m.position.z>.46):null
   if(id)originals.push({id,m,origin:m.position.clone(),q:m.quaternion.clone(),material:m.material})
  }
  renderLayout(-1)
 }
 function resetDecor(map){
  for(const g of map.values()){if(g.userData.native)continue;g.removeFromParent();if(releases.has(g))releases.get(g)();else disposeDecor(g)}
  map.clear()
 }
 function clearHome(){
  for(const id of attached)navigation.solids.remove(id)
  attached=[]
  resetDecor(houseVisuals)
  for(const {m,material} of originals)if(m.material!==material){m.material.dispose();m.material=material}
  originals=[]
 }
 function renderLayout(i,items=room(i).items,apply=true){
  const house=i<0,target=house?home:inside?.scene
  if(!target||(!house&&i!==index))return
  const map=house?houseVisuals:visuals
  resetDecor(map)
  if(house){
   if(apply){for(const id of attached)navigation.solids.remove(id);attached=[]}
   for(const {m,id,origin,q,material} of originals){
    const p=items.find(t=>t.native&&t.id===id)
    m.visible=!!p
    if(m.material!==material){m.material.dispose();m.material=material}
    const solid=m.userData.habitatSolid
    if(apply&&solid)navigation.solids.remove(solid)
    if(!p)continue
    const base=villa[id],a=p.angle*Math.PI/2
    m.position.copy(origin).sub(new T.Vector3(base.x,0,base.z)).applyAxisAngle(new T.Vector3(0,1,0),a).add(new T.Vector3(p.x,0,p.z))
    m.quaternion.copy(q);m.rotateOnWorldAxis(new T.Vector3(0,1,0),a)
    if(p.tint||p.finish){
     m.material=material.clone()
     if(p.tint)m.material.color.lerp(swatch(p.tint),.64)
     m.material.roughness=p.finish?.42:.86
    }
    if(apply&&solid){
     m.updateWorldMatrix(true,false)
     const b=new T.Box3().setFromObject(m)
     navigation.solids.register({id:solid,type:'box',min:b.min.toArray(),max:b.max.toArray(),climbable:true})
    }
   }
  }
  for(const p of items){
   if(p.native)continue
   const g=furniture(p)
   g.position.set(p.x,house?.14:0,p.z);g.rotation.y=p.angle*Math.PI/2
   target.add(g);map.set(p.id,g)
   if(house&&apply&&catalog[p.kind].layer==='floor'){
    const [l,t,r,b]=footprint(p)
    const box=new T.Box3(new T.Vector3(l,.14,t),new T.Vector3(r,.14+catalog[p.kind].h,b)).applyMatrix4(home.matrixWorld)
    const id='habitat/'+p.id
    navigation.solids.register({id,type:'box',min:box.min.toArray(),max:box.max.toArray(),climbable:true})
    attached.push(id)
   }
  }
  shadow()
 }
 const selectedItem=()=>trial||pick(primary().items,selected)
 const withPreview=()=>trial?[...primary().items.filter(p=>p.id!==trial.id),trial]:primary().items
 function problem(){
  if(!trial)return ''
  const invalid=validate(index,withPreview())
  if(invalid)return invalid
  if(index===-1&&catalog[trial.kind].layer==='floor'){
   const [x,y,z]=navigation.critterPosition()
   if(y<2&&overlap(footprint(trial),[x,z,x,z],.29))return 'Move clear of this spot first'
  }
  return ''
 }
 const ui=mountDesigner({canvas,camera,renderer,signal,makeThumb,
  get api(){return api},
  get i(){return index},get active(){return editing},
  get floor(){return index<0?(home?.getWorldPosition(new T.Vector3()).y??0)+.14:0},
  get picked(){return selectedItem()},get trial(){return trial},get state(){return primary()},problem})
 function sync(msg=''){
  if(editing)ui.draw(msg)
 }
 function commit(items,history=true){
  const why=validate(index,items)
  if(why){sound('invalid');sync(why);return false}
  const state=primary()
  if(history){
   state.undo.push(state.items)
   if(state.undo.length>40)state.undo.shift()
   state.redo=[]
  }
  const blocks=blocking(items),spots=index<0?[]:routes(items)
  if(JSON.stringify([state.blocks,state.spots])!==JSON.stringify([blocks,spots]))state.revision=(state.revision||0)+1
  state.items=items;state.blocks=blocks;state.spots=spots
  trial=null;selected=null
  try{localStorage.setItem(key(index),serialize(index,items));storage=true}catch{storage=false}
  renderLayout(index)
  sound('place')
  sync(storage?'Saved on this device':'Session only • export to keep')
  return true
 }
 function history(direction){
  const state=primary(),entry=state[direction].pop()
  if(!entry)return false
  state[direction==='undo'?'redo':'undo'].push(state.items)
  return commit(entry,false)
 }
 function preview(kind,x,z,replace=false){
  if(!editing||!Object.hasOwn(catalog,kind))return false
  const old=replace?selectedItem():null
  trial=item(kind,x??old?.x??(index<0?1.1:1.7),z??old?.z??(index<0?2.24:.6),0,old?.tint??(index+2)%8,old?.id??'p'+T.MathUtils.generateUUID().slice(0,14))
  selected=trial.id
  if(!old&&x===undefined){
   const [l,t,r,b]=bounds(index)
   outer:for(let u=t+.35;u<b;u+=.32)for(let v=l+.35;v<r;v+=.32){
    if(!problem())break outer
    snap(v,u)
   }
  }
  snap(trial.x,trial.z)
  sound('select')
  renderLayout(index,withPreview(),false);sync()
  return !problem()
 }
 function snap(x,z){
  const p=trial,kind=catalog[p.kind]
  p.x=Math.round(x*20)/20;p.z=Math.round(z*20)/20
  if(kind.layer==='wall'){
   if(index<0){p.angle=3;p.x=3.31-kind.d/2}
   else{p.angle=2;p.z=3.57-kind.d/2}
  }
 }
 function edit(changes,rebuild=true){
  if(!editing||!selectedItem())return false
  if(!trial)trial=clone(selectedItem())
  changes(trial)
  if(rebuild||trial.native)renderLayout(index,withPreview(),false)
  else {
   const model=(index<0?houseVisuals:visuals).get(trial.id)
   if(model){model.position.x=trial.x;model.position.z=trial.z}
  }
  sync()
  return !problem()
 }
 function lighting(id,options){
  const p=pick(primary().items,id)
  if(!p||catalog[p.kind].category!=='Lights')return false
  sound('switch',at(p))
  return commit(primary().items.map(q=>q===p?{...q,...options}:q))
 }
 function action(i,x,z){
  if(editing||i!==index)return null
  let nearest=null,dist=1.58
  for(const p of primary().items){
   const d=Math.hypot(x-p.x,z-p.z)
   if(!['Lights','Play'].includes(catalog[p.kind].category)||d>=dist)continue
   dist=d;nearest=p
  }
  const p=nearest
  if(!p)return null
  const c=catalog[p.kind],g=(index<0?houseVisuals:visuals).get(p.id)
  if(c.category==='Lights')return {label:(p.on?'Turn off ':'Turn on ')+c.name,run:()=>api.switchLight(p.id)}
  if(c.category==='Play')return {label:'Play • '+c.name,run:()=>{if(g)g.userData.play=1.6;sound('toy',at(p));return true}}
  return null
 }
 function leave(){
  if(editing)close()
  if(!inside)return
  stages[index].set('suspended')
  resetDecor(visuals)
  inside.dispose()
  stages[index].set('dormant')
  index=-1;inside=null;activeScene=scene;shadow()
 }
 function open(){
  if(editing)return false
  registerHome()
  if(index<0&&!home)return false
  restore={pos:camera.position.clone(),q:camera.quaternion.clone(),near:camera.near,far:camera.far,fov:camera.fov}
  editing=true;onEdit(true);document.exitPointerLock?.()
  ui.open();sync()
  sound('select')
  return true
 }
 function close(){
  if(!editing)return
  api.cancel();editing=false;ui.close()
  camera.clearViewOffset()
  camera.position.copy(restore.pos);camera.quaternion.copy(restore.q)
  Object.assign(camera,{near:restore.near,far:restore.far,fov:restore.fov})
  camera.updateProjectionMatrix()
  onEdit(false);shadow()
 }
 function update(dt,dark=0){
  if(!home||home!==assets.records.get('frontier-cabin')?.group?.children[0])registerHome()
  clock+=dt;night=dark
  if(inside)inside.update(night)
  if(editing)ui.frame()
  let lamps=0
  const map=index<0?houseVisuals:visuals
  for(const m of map.values()){
   const u=m.userData
   if(u.light)u.light.visible=u.power&&lamps++<4
   if(u.play>0){u.play=Math.max(0,u.play-dt);m.rotation.z=Math.sin(16*u.play)*.08*u.play}
  }
 }
 const api={
  enter(i){
   if(!Number.isInteger(i)||i<0||i>11)throw Error('Unknown treehouse')
   leave();prepare(i);index=i;inside=ready.view;visuals=ready.objects;ready=null
   activeScene=inside.scene;stages[i].set('active')
   shadow();inside.update(night);return activeScene
  },
  leave,update,open,close,roomName,action,
  prepare,evict,revision:i=>room(i).revision||0,
  resources:()=>({...assetsPool.stats(),prepared:ready?.i??-1,stages:stages.map(a=>a.phase)}),
  dispose(){leave();evict();clearHome();assetsPool.trim(0);for(const stage of stages)stage.unload();ui.dispose()},
  spots:i=>room(i).spots,constrain:(i,x,z,r)=>constrain(room(i).blocks,x,z,r),
  get editing(){return editing},get index(){return index},get scene(){return activeScene},
  snapshot:()=>({index,editing,name:roomName(index),items:clone(primary().items),selected,trial:clone(trial),problem:problem(),storage}),
  preview,
  select(id){
   if(!editing)return false
   api.cancel()
   if(!pick(primary().items,id))return false
   selected=id;sync();sound('select');return true
  },
  move:(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&edit(()=>snap(x,z),false),
  rotate:()=>edit(p=>{if(catalog[p.kind].layer!=='wall')p.angle=(p.angle+1)%4}),
  tint:t=>Number.isInteger(t)&&t>=0&&t<8&&edit(p=>p.tint=t),
  finish:()=>edit(p=>p.finish=1-p.finish),
  place(){
   if(!trial)return false
   const why=problem()
   if(why){sync(why);sound('invalid');return false}
   return commit(withPreview())
  },
  remove:()=>editing&&!!selected&&!!pick(primary().items,selected)&&commit(primary().items.filter(p=>p.id!==selected)),
  cancel(){const changed=!!trial;trial=null;selected=null;if(changed)renderLayout(index);sync()},
  switchLight:id=>lighting(id,{on:!pick(primary().items,id)?.on}),
  setBrightness:(id,v)=>Number.isFinite(v)&&lighting(id,{level:Math.max(.1,Math.min(1,v)),on:true}),
  previewLight:(value)=>edit(p=>{if(value==null)p.on=!p.on;else{p.level=value;p.on=true}}),
  reset:()=>editing&&commit(defaults(index)),undo:()=>editing&&history('undo'),redo:()=>editing&&history('redo'),
  export:()=>serialize(index,primary().items),
  import(text){try{return editing&&commit(readLayout(index,text))}catch(e){sync('Choose a valid, compatible room file');sound('invalid');return false}}
 }
 return api
}
