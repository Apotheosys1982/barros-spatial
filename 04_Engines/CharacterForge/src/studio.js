import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {joints,posePresets,normalizedPose,setBonePose} from './pose.js';
import {createTimeline} from './timeline.js';
import {accessories as accessorySpec,garmentPalettes,patterns,mountAccessories,tintGarment} from './customize.js';
import {disposeTree} from '../../WorldForge/src/resources.js';

const byId=id=>document.getElementById(id);
const viewport=byId('viewport');
const status=text=>{byId('status').textContent=text;};
const vector=()=>new T.Vector3();
const loader=new GLTFLoader();
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setClearColor('#272f2c');
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.06;
renderer.domElement.setAttribute('aria-label','Mishellxy 3D model');
viewport.append(renderer.domElement);
const scene=new T.Scene();
scene.fog=new T.Fog('#272f2c',1.8,6);
const camera=new T.PerspectiveCamera(35,1,.01,20);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.target.set(0,.492,0);
orbit.enableDamping=true;
orbit.minDistance=.33;
orbit.maxDistance=4;
const grid=new T.GridHelper(6,30,'#526259','#3d4a44');
grid.position.y=-.013;scene.add(grid);
const disc=new T.Mesh(new T.CircleGeometry(.54,80),new T.MeshBasicMaterial({color:'#343d37'}));
disc.rotation.x=-Math.PI/2;disc.position.y=-.012;scene.add(disc);
scene.add(new T.HemisphereLight('#fff9e8','#88948b',2.15));
for(const [color,p,intensity] of [['#fff2de',[-2,3,3],2.5],['#c4e4ef',[1,1,-3],2.2]]){
  const light=new T.DirectionalLight(color,intensity);light.position.set(...p);scene.add(light);
}
const boxOf=node=>new T.Box3().setFromObject(node,true);
let asset,model,meshes=[],groups=[],materials=[],mixer,action,helper,selected=null,overlay=null,composite=null;
const labelOf=node=>node.userData.characterforgeGroup??node.name;
let selectBox,baseline,playing=false,busy=false,loadRevision=0,overlayRevision=0,ready=false;
let pose=normalizedPose(),userPresets={},attachments={},customizedPixels=0;
const mask=new Image();
mask.src='data:image/png;base64,'+byId('garment-mask').textContent.trim();
const timeline=createTimeline({playhead:byId('time'),readout:byId('timeValue'),
  list:byId('keys'),put:byId('keyPose'),play:byId('playTake'),readPose:()=>pose,
  showPose:values=>{if(values)applyPose(values);else readJointPose();},notify:onError});
byId('playTake').addEventListener('click',()=>{if(playing)playback(false);});
byId('time').addEventListener('input',()=>{if(playing)playback(false);},true);
for(const [id,{label,limit}] of Object.entries(joints)){
  const row=document.createElement('label');row.className='field';row.textContent=label;
  const value=document.createElement('output');value.id=id+'Value';value.value='0°';
  const slider=document.createElement('input');
  Object.assign(slider,{type:'range',min:-limit,max:limit,value:0,id});
  row.append(value,slider);
  byId('joints').append(row);
  slider.oninput=()=>{
    const v=Number(slider.value);
    timeline.stop();
    if(playing)playback(false);
    applyPose({...pose,[id]:v});
  };
}
for(const [id,{label}] of Object.entries(accessorySpec)){
  const item=document.createElement('label'),input=document.createElement('input');
  Object.assign(input,{id,type:'checkbox',checked:false});
  item.append(input,' '+label);byId('accessories').append(item);
  input.onchange=syncAccessories;
}
const skins={ink:null,clay:'#d0b297',slate:'#7eabae'};
const alive=()=>model!=null;
const show=(id,value)=>{byId(id).hidden=!value;};
function preset(angle){
  orbit.enableDamping=false;orbit.update();
  camera.position.set(Math.sin(angle)*1.92,.74,Math.cos(angle)*1.92);
  orbit.target.set(-.022,.49,0);orbit.update();orbit.enableDamping=true;
}
preset(.14);

function setSelection(mesh){
  selected=mesh;
  if(selectBox){selectBox.removeFromParent();selectBox.dispose();selectBox=null;}
  if(mesh){
    selectBox=new T.BoxHelper(mesh,'#e0ca9e');
    selectBox.material.depthTest=false;
    selectBox.renderOrder=10;scene.add(selectBox);
  }
  byId('selection').textContent=mesh
    ?mesh.name+' · '+((mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3).toLocaleString()+' triangles'
    :'Click a mesh to inspect its geometry.';
  byId('isolate').disabled=!mesh||asset==='rig';
}
function listParts(){
  const list=byId('parts');
  list.replaceChildren();
  for(const group of groups){
    const row=document.createElement('div');row.className='component';
    const toggle=document.createElement('input');
    toggle.type='checkbox';toggle.checked=group.node.visible;
    toggle.setAttribute('aria-label','Show '+labelOf(group.node));
    toggle.addEventListener('change',()=>{
      group.node.visible=toggle.checked;
      if(group.node.visible)for(const mesh of group.members)mesh.visible=true;
      if(!group.node.visible&&group.members.includes(selected))setSelection(null);
    });
    const name=document.createElement('button');
    name.textContent=labelOf(group.node);
    const count=document.createElement('span');count.textContent=group.members.length;name.append(count);
    name.addEventListener('click',()=>{group.node.visible=true;toggle.checked=true;group.members[0].visible=true;setSelection(group.members[0]);});
    row.append(toggle,name);list.append(row);
  }
}
function explode(){
  if(asset!=='parts')return;
  const amount=Number(byId('spread').value);
  byId('spreadValue').value=amount+'%';
  for(const group of groups)group.node.position.copy(group.origin).addScaledVector(group.direction,amount*.0037);
}
function allVisible(){
  for(const group of groups){
    group.node.visible=true;
    for(const mesh of group.members)mesh.visible=true;
  }
  listParts();
}

function material(){
  const skin=byId('skin').value, grade=byId('grade').value;
  for(const {mat,ink,normal,metal,rough,metalness,roughness,color} of materials){
    const coating=skins[skin];
    mat.map=coating?null:composite??ink;
    mat.normalMap=coating?null:normal;
    mat.metalnessMap=coating?null:metal;
    mat.roughnessMap=coating?null:rough;
    mat.color.copy(color).multiply(new T.Color(coating??grade));
    mat.roughness=coating ? .87 : roughness;
    mat.metalness=coating?0:metalness;
    mat.wireframe=byId('wire').checked;
    mat.needsUpdate=true;
  }
}
async function applyOverlay(){
  const revision=++overlayRevision;
  const source=materials.find(m=>m.ink)?.ink;
  const palette=asset==='rig'?garmentPalettes[byId('garment').value]:null;
  if((!overlay&&!palette)||!source){
    customizedPixels=0;composite?.dispose();composite=null;material();return;
  }
  const image=overlay?new Image():null;
  if(image){image.src=overlay;await image.decode();}
  if(palette)await mask.decode();
  if(revision!==overlayRevision)return;
  const canvas=document.createElement('canvas');
  canvas.width=source.image.width;canvas.height=source.image.height;
  const ctx=canvas.getContext('2d',{willReadFrequently:!!palette});
  ctx.drawImage(source.image,0,0);
  // The baked glTF image has been vertically flipped during export from OBJ.
  // The alpha mask is authored in OBJ image coordinates.
  if(palette){
    const flipped=document.createElement('canvas');flipped.width=mask.width;flipped.height=mask.height;
    const flip=flipped.getContext('2d');flip.translate(0,flipped.height);flip.scale(1,-1);
    flip.drawImage(mask,0,0);
    customizedPixels=tintGarment(ctx,flipped,palette,byId('pattern').value);
  }else customizedPixels=0;
  if(image){
    ctx.globalAlpha=Number(byId('opacity').value)/100;
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
  }
  composite?.dispose();
  composite=new T.CanvasTexture(canvas);
  composite.flipY=source.flipY;
  composite.colorSpace=source.colorSpace;
  composite.userData.mimeType='image/png';
  composite.needsUpdate=true;
  material();
}
function updatePoseControls(){
  for(const id of Object.keys(pose)){
    byId(id).value=pose[id];
    byId(id+'Value').value=Math.round(pose[id])+'°';
  }
}
function applyPose(values){
  pose=normalizedPose(values);
  if(asset==='rig'&&model)setBonePose(model,pose);
  updatePoseControls();
}
function readJointPose(){
  if(asset!=='rig'||!model)return;
  pose=normalizedPose(Object.fromEntries(Object.entries(joints).map(([id,{axis}])=>
    [id,T.MathUtils.radToDeg(model.getObjectByName(id).rotation[axis])])));
  updatePoseControls();
}
function buildPresets(){
  const select=byId('preset');select.replaceChildren(new Option('Choose a pose',''));
  for(const name of [...Object.keys(posePresets),...Object.keys(userPresets)])select.append(new Option(name,name));
}
function syncAccessories(){
  const color=byId('finish').value==='silver'?'#a9b8ca':'#c7a15b';
  for(const [id,node] of Object.entries(attachments)){
    node.visible=byId(id).checked;
    const metal=node.isMesh?node.material:node.children[0].material;
    metal.color.set(color);
  }
}
function playback(on){
  if(!action)return;
  playing=on;
  if(on){timeline.stop();action.reset().play();}
  else {action.stop();applyPose(pose);}
  byId('play').textContent=on?'Stop playback':'Play seated motion';
}
function tearDown(){
  setSelection(null);
  playback(false);
  timeline.detach();attachments={};
  mixer?.stopAllAction();mixer?.uncacheRoot(model);mixer=null;action=null;
  if(helper){helper.removeFromParent();helper.dispose();helper=null;}
  composite?.dispose();composite=null;overlayRevision++;
  if(model){
    for(const {mat,ink,normal,metal,rough} of materials)
      Object.assign(mat,{map:ink,normalMap:normal,metalnessMap:metal,roughnessMap:rough});
    model.traverse(node=>{if(node.isSkinnedMesh)node.skeleton.dispose();});
    model.removeFromParent();
    disposeTree(model);
  }
  model=null;
}
async function openAsset(name){
  ready=false;
  const revision=++loadRevision;
  status('Loading character…');byId('export').disabled=true;
  const encoded=byId(name+'-model').textContent.trim();
  const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));
  const result=await loader.parseAsync(bytes.buffer,'');
  if(revision!==loadRevision){disposeTree(result.scene);return;}
  tearDown();
  asset=name;model=result.scene;model.animations=result.animations;
  byId('asset').value=name;scene.add(model);model.updateMatrixWorld(true);
  meshes=[];groups=[];materials=[];
  const stored=new Set(),center=boxOf(model).getCenter(vector());
  model.traverse(object=>{
    if(object.isMesh){
      meshes.push(object);
      for(const mat of [object.material].flat()){
        if(stored.has(mat))continue;
        stored.add(mat);
        if(mat.map)mat.map.userData.mimeType='image/jpeg';
        materials.push({mat,ink:mat.map,normal:mat.normalMap,metal:mat.metalnessMap,rough:mat.roughnessMap,
          color:mat.color.clone(),roughness:mat.roughness,metalness:mat.metalness});
      }
    }
    if(object.userData.characterforgeGroup){
      const members=[];object.traverse(n=>{if(n.isMesh)members.push(n);});
      const main=members[0];
      groups.push({node:object,members,origin:object.position.clone(),
        direction:boxOf(main).getCenter(vector()).sub(center).normalize()});
    }
  });
  if(name==='rig'){
    mixer=new T.AnimationMixer(model);
    action=mixer.clipAction(result.animations[0]);
    helper=new T.SkeletonHelper(model);
    helper.material.depthTest=false;helper.renderOrder=20;
    helper.visible=byId('bones').checked;
    scene.add(helper);
    attachments=mountAccessories(model);syncAccessories();
    timeline.connect(model);
    applyPose(pose);
  }
  byId('poseControls').disabled=name!=='rig';
  byId('timelineControls').disabled=name!=='rig';
  byId('wardrobe').disabled=name!=='rig';
  byId('poseInfo').textContent=name==='rig'
    ?'Bounded seated controls for the torso, neck and extended arm.'
    :'Choose the Seated rig to edit the pose and play the seated animation.';
  byId('spread').disabled=name!=='parts';
  byId('resetParts').disabled=name!=='parts';
  listParts();explode();
  await applyOverlay();
  byId('metrics').textContent=meshes.reduce((sum,m)=>sum+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0).toLocaleString()+' triangles · '+meshes.length+' '+(meshes.length===1?'mesh':'meshes');
  byId('export').disabled=false;ready=true;
  status(name==='parts'?'Segmented assembly':'Seated rig');
}
function visible(object){
  let node=object;
  while(node){if(!node.visible)return false;node=node.parent;}
  return true;
}
const ray=new T.Raycaster();
let start;
renderer.domElement.addEventListener('pointerdown',event=>{start=[event.clientX,event.clientY];});
renderer.domElement.addEventListener('pointerup',event=>{
  if(!alive()||event.button!==0||!start||Math.hypot(event.clientX-start[0],event.clientY-start[1])>4)return;
  const rect=renderer.domElement.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2*(event.clientX-rect.left)/rect.width-1,1-2*(event.clientY-rect.top)/rect.height),camera);
  const hit=ray.intersectObjects(meshes.filter(visible),false)[0];
  setSelection(hit?.object??null);
  if(hit)byId('selection').textContent+=' · face '+(hit.faceIndex+1).toLocaleString();
});
byId('isolate').onclick=()=>{
  if(!selected)return;
  for(const group of groups){
    group.node.visible=group.members.includes(selected);
    for(const mesh of group.members)mesh.visible=mesh===selected;
  }
  listParts();
};
byId('showAll').onclick=()=>allVisible();
byId('resetParts').onclick=()=>{allVisible();byId('spread').value=0;explode();setSelection(null);};
byId('front').onclick=()=>preset(0);byId('side').onclick=()=>preset(Math.PI/2);byId('back').onclick=()=>preset(Math.PI);
byId('spread').oninput=explode;
for(const id of ['wire','skin','grade'])byId(id).onchange=material;
for(const id of ['opacity','garment','pattern'])byId(id).onchange=()=>applyOverlay().catch(onError);
byId('finish').onchange=syncAccessories;
buildPresets();
byId('preset').onchange=()=>{
  const name=byId('preset').value;
  if(!name)return;
  timeline.stop();if(playing)playback(false);
  applyPose(userPresets[name]??posePresets[name]);
};
byId('storePreset').onclick=()=>{
  const name=byId('presetName').value.trim();
  if(!name||Object.hasOwn(posePresets,name)||['__proto__','constructor','prototype'].includes(name)){
    status('Choose a new preset name.');return;
  }
  if(Object.keys(userPresets).length>=32&&!Object.hasOwn(userPresets,name)){status('Setup already has 32 custom presets.');return;}
  userPresets[name]={...pose};buildPresets();byId('preset').value=name;byId('presetName').value='';
};
byId('clearOverlay').onclick=()=>{overlay=null;byId('overlay').value='';void applyOverlay();};
function onError(error){status(error?.message??String(error));console.error(error);}
byId('overlay').onchange=async event=>{
  try{
    const file=event.target.files[0]; if(!file)return;
    if(file.size>8_000_000)throw new Error('Choose a UV overlay under 8 MB.');
    const bitmap=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas'), scale=Math.min(1,2048/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      overlay=canvas.toDataURL();await applyOverlay();
    }finally{bitmap.close();}
  }catch(e){onError(e);}
};
byId('bones').onchange=()=>{if(helper)helper.visible=byId('bones').checked;};
byId('resetPose').onclick=()=>{timeline.stop();if(playing)playback(false);applyPose({});};
byId('play').onclick=()=>playback(!playing);
byId('asset').onchange=()=>openAsset(byId('asset').value).catch(onError);
for(const button of document.querySelectorAll('[data-panel]')){
  button.onclick=()=>{
    for(const tab of document.querySelectorAll('[data-panel]')){
      const active=tab===button;
      tab.setAttribute('aria-pressed',String(active));show(tab.dataset.panel,active);
    }
  };
}
function configuration(){
  return {schema:2,id:'SF-CHAR-001',asset,skin:byId('skin').value,grade:byId('grade').value,
    spread:Number(byId('spread').value),wire:byId('wire').checked,bones:byId('bones').checked,
    hidden:meshes.filter(n=>!visible(n)).map(n=>n.name),pose:{...pose},overlay,opacity:Number(byId('opacity').value),
    camera:camera.position.toArray(),target:orbit.target.toArray(),
    wardrobe:{garment:byId('garment').value,pattern:byId('pattern').value,finish:byId('finish').value,
      enabled:Object.keys(accessorySpec).filter(id=>byId(id).checked)},
    keys:structuredClone(timeline.frames),presets:structuredClone(userPresets)};
}
function download(data,filename,type){
  const url=URL.createObjectURL(new Blob([data],{type}));
  const anchor=document.createElement('a');anchor.href=url;anchor.download=filename;anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
byId('save').onclick=()=>{if(ready)download(JSON.stringify(configuration(),null,2),'Mishellxy-setup.json','application/json');};
async function restore(data){
  const vec3=v=>Array.isArray(v)&&v.length===3&&v.every(n=>Number.isFinite(n)&&Math.abs(n)<100);
  if(data?.id!=='SF-CHAR-001'||![1,2].includes(data.schema)||!['parts','rig'].includes(data.asset)||
    !vec3(data.camera)||!vec3(data.target)||!Object.hasOwn(skins,data.skin)||!Array.isArray(data.hidden)||
    !['#ffffff','#ffe1bd','#dbe9ff'].includes(data.grade)||
    (data.overlay&&(!/^data:image\/png;base64,[\w+/=]+$/.test(data.overlay)||data.overlay.length>24_000_000)))
    throw new Error('Invalid Mishellxy setup.');
  for(const id of ['skin','grade','spread','opacity'])byId(id).value=data[id];
  for(const id of ['wire','bones'])byId(id).checked=data[id]===true;
  timeline.setFrames(data.keys??[]);
  userPresets=Object.fromEntries(Object.entries(data.presets??{}).filter(([name])=>
    name.length>0&&name.length<=32&&!Object.hasOwn(posePresets,name)&&!['__proto__','constructor','prototype'].includes(name))
    .slice(0,32).map(([name,value])=>[name,normalizedPose(value)]));
  buildPresets();
  const wardrobe=data.wardrobe??{};
  byId('garment').value=Object.hasOwn(garmentPalettes,wardrobe.garment)?wardrobe.garment:'ink';
  byId('pattern').value=patterns.includes(wardrobe.pattern)?wardrobe.pattern:'solid';
  byId('finish').value=wardrobe.finish==='silver'?'silver':'gold';
  for(const id of Object.keys(accessorySpec))byId(id).checked=Array.isArray(wardrobe.enabled)&&wardrobe.enabled.includes(id);
  pose=normalizedPose(data.pose);
  overlay=data.overlay??null;
  await openAsset(data.asset);
  for(const mesh of meshes)mesh.visible=!data.hidden.includes(mesh.name);
  for(const group of groups)group.node.visible=group.members.some(n=>n.visible);
  listParts();
  camera.position.fromArray(data.camera);orbit.target.fromArray(data.target);orbit.update();
}
byId('restore').onchange=async event=>{
  try{
    const file=event.target.files[0];if(!file)return;
    if(file.size>25_000_000)throw new Error('Setup file exceeds 25 MB.');
    await restore(JSON.parse(await file.text()));
  }catch(e){onError(e);}finally{event.target.value='';}
};
async function exportGLB(){
  if(!ready||busy)return;
  busy=true;byId('export').disabled=true;
  if(playing)playback(false);
  timeline.stop();
  try {
    const animations=asset==='rig'&&timeline.clip?[...model.animations,timeline.clip]:model.animations;
    const bytes=await new GLTFExporter().parseAsync(model,{binary:true,animations,maxTextureSize:2048});
    download(bytes,'Mishellxy-'+asset+'.glb','model/gltf-binary');
  }finally{busy=false;byId('export').disabled=!ready;}
}
byId('export').onclick=()=>exportGLB().catch(onError);
const gl=renderer.getContext(), gpu=gl.getExtension('WEBGL_debug_renderer_info');
window.characterForge={
  snapshot:()=>({ready,asset,meshes:meshes.length,groups:groups.length,bones:helper?.bones.length??0,playing,
    visible:meshes.filter(visible).length,customizedPixels,enabledAccessories:Object.values(attachments).filter(n=>n.visible).length,
    timelinePlaying:timeline.playing,activePose:{...pose},selection:selected?.name??null,triangles:renderer.info.render.triangles,
    renderer:gl.getParameter(gpu?.UNMASKED_RENDERER_WEBGL??gl.RENDERER),
    activeHead:model?.getObjectByName('Head')?.quaternion.toArray(),config:configuration()})
};
new ResizeObserver(()=>{
  renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);
  camera.aspect=viewport.clientWidth/viewport.clientHeight;camera.updateProjectionMatrix();
}).observe(viewport);
renderer.setAnimationLoop(time=>{
  const dt=Math.min(.05,(time-(baseline??time))/1000);
  baseline=time;
  if(playing){mixer?.update(dt);readJointPose();}
  timeline.tick(dt);
  orbit.update(dt);
  if(selectBox){selectBox.visible=visible(selected);if(selectBox.visible)selectBox.update();}
  renderer.render(scene,camera);
});
openAsset('parts').catch(onError);
