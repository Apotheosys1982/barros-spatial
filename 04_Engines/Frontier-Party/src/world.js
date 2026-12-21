import {mountRecreation} from './recreation.js';
import {FrontierGroundMaterialLibrary} from './frontier-materials.js';
import {sandStudio} from './sand-studio.js';
import {createHabitats} from './critters-habitat.js';
import {createCritterEscape} from './critter-escape.js';
import {createVersus} from './versus.js';
import {createCatPark} from './cat-park.js';
import {createWildlife} from './wildlife.js';
import {createTagScore} from './tag-score.js';
import {budget,batchVilla} from './world-budget.js'
import * as T from 'three';
import motionDefaults from '../../MotionForge/controller.json';
import {resolveMotionSettings} from '../../MotionForge/settings.js';
import {loadConfig} from './config.js';
import {createRenderer} from './renderer.js';
import {createTerrain} from './terrain.js';
import {createAtmosphere,addHorizon} from './atmosphere.js';
import {createLighting} from './lighting.js';
import {createWeather,daylightAt} from './weather.js';
import {populateEnvironment} from './vegetation.js';
import {createCabin} from './cabin.js';
import {createBackyardPool} from './pool.js';
import {makeTube} from './tube.js';
import {flumeRide} from './flume.js';
import {createPoolStunts} from './pool-stunts.js';
import {createStation} from './station.js';
import {createAssets} from './assets.js';
import {createNavigation} from './navigation.js';
import {createInteraction} from './interaction.js';
import {disposeTree} from './resources.js';

import {GameAudioManager} from '../../GameAudioForge/GameAudioManager.js';
export function createWorld(canvas) {
  const events=new EventTarget();
  const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
  let contextState='ready';
  const device=createRenderer(canvas,status=>{
    contextState=status;
    emit('context',status);
  });
  const {renderer,camera}=device;
  const audio=GameAudioManager(camera);
  let state, disposed=false, raf=0, previous=0, samples=[], seen=new Set(), latest;
  const measureNode=object=>{
    if(object.isMesh) object.onBeforeRender=(_renderer,_scene,view)=>{if(view===camera)seen.add(object.id);};
  };
  const clock=performance.now();
  const waypointView=new T.Vector3(),waypointNdc=new T.Vector3();

  function release(current) {
    if(!current) return;
    current.abort.abort();
    current.interaction.dispose();
    current.versus.stop();
    current.escape?.stop();
    current.rec?.dispose();current.budget?.dispose();
    current.navigation.dispose();
    current.assets.dispose();
    current.lighting.dispose();
    disposeTree(current.scene);
    current.scene.clear();
  }

  function setProfile(name) {
    if(!Object.hasOwn(state.config.quality.profiles,name)) throw new Error('Unknown quality profile.');
    const profile=state.config.quality.profiles[name];
    const population=populateEnvironment(state.config,state.terrain,profile);
    state.population?.dispose();
    population.group.traverse(measureNode);
    state.scene.add(population.group);
    state.population=population;
    state.wildlife?.setObstacles(population.transforms);
    registerEnvironmentSolids();
    state.profile=name;
    device.applyProfile(profile);
    applyLight();
    samples=[];
  }

  function registerEnvironmentSolids() {
    const {navigation,config,population}=state;
    const solids=navigation.solids;
    for(const id of solids.ids()) if(id.startsWith('terrain-object/')) solids.remove(id);
    const dimensions={fir:[.17,2.45],aspen:[.145,3.55],slate:[.61,.55],granite:[.63,.82]};
    for(const [name,entries] of Object.entries(population.transforms)){
      if(!Object.hasOwn(dimensions,name)) continue;
      entries.forEach(({position:[x,y,z],scale},index)=>{
        const [radius,height]=dimensions[name];
        solids.register({id:`terrain-object/${name}/${index}`,type:'cylinder',x,z,
          radius:radius*scale,bottom:y,top:y+height*scale,climbable:true});
      });
    }
    const zone=config.integration;
    const [x,,z]=zone.position;
    const floor=state.terrain.heightAt(x,z);
    if(zone.kind!=='cabin') solids.register({id:'survey-deck',type:'cylinder',x,z,radius:zone.radius,
      bottom:floor-.1,top:floor+zone.deckHeight,climbable:true});
    keepPhysicalClear(navigation);
  }

  function keepPhysicalClear(navigation) {
    const body=navigation.player.state;
    if(navigation.player.bodyContacts(...body.position).length){
      navigation.player.recover(body.position);
    }
  }

  function setLight(name) {
    if(name!=='auto'&&!Object.hasOwn(state.config.lighting.presets,name))throw new Error('Unknown lighting preset.');
    if(name==='auto'&&!state.weather)throw new Error('Automatic skies are unavailable for this scene.');
    state.preset=name;
    applyLight();
  }
  function applyLight(){
    const {config,weather,preset,lighting,profile}=state;
    const light=preset==='auto'?daylightAt(config.lighting.presets,config.atmosphere,weather.snapshot()):config.lighting.presets[preset];
    const shadow=renderer.shadowMap.needsUpdate
    lighting.set(light,config.quality.profiles[profile]);
    // The hidden sun changes direction, the lodge sun only changes intensity.
    // Leave its cached depth map alone until a layout or scene change.
    if(state.rec?.hf.index>=0)renderer.shadowMap.needsUpdate=shadow
    const night=light.atmosphere?.night??0;
    state.night=night;
    state.pool?.setNight(night);
    for(const record of state.assets.records.values()) record.behavior?.setNight?.(night);
  }

  function configure(source,fixture) {
    const config=loadConfig(source);
    const catSettings=config.motion?.cat;
    config.motion=resolveMotionSettings(motionDefaults,config.motion);
    if(catSettings) config.motion.cat=catSettings;
    release(state);
    const abort=new AbortController(), signal=abort.signal;
    const scene=new T.Scene();
    scene.background=new T.Color(config.atmosphere.horizon);
    const terrain=createTerrain(config), atmosphere=createAtmosphere(scene,config.atmosphere,config.seed);
    if(config.atmosphere.enabled) addHorizon(atmosphere.root,config.atmosphere.ridges,config.seed,Math.max(...config.size));
    const lighting=createLighting(scene,renderer,atmosphere);
    const weather=config.weather?createWeather(scene,config.weather,config.seed,
      config.integration.kind==='cabin'&&config.integration.modern?config.integration.position:null):null;
    const station=config.integration.kind==='cabin'?null:createStation(config,terrain);
    scene.add(terrain.mesh);
    if(station) scene.add(station);
    scene.traverse(measureNode);
    const assets=createAssets(scene,terrain.heightAt);
    const navigation=createNavigation(camera,canvas,scene,config,terrain.heightAt,terrain.pool,audio);
    const park=config.environment.catPark?createCatPark(navigation.solids):null;
    const score=createTagScore();
    const versus=createVersus(scene,navigation.config(),navigation.solids);
    const habitat=config.environment.wildlife?createHabitats(terrain,navigation.solids,config.size,config.seed):null;
    let escape=null;
    const wildlife=config.environment.wildlife?createWildlife(terrain,event=>{
      if(escape?.active){audio.tag(event);escape.tagged();return;}
      if(versus.active){
        const points=versus.award(event);if(points)audio.tag(event);
        if(points&&event.hunter==='player'){
          navigation.tagged(event);
          emit('tag',{...event,points});
        }
        return;
      }
      navigation.tagged(event);
      const award=score.award(event);audio.tag({...event,...award});
      emit('tag',{...event,...award});
    },habitat):null;
    if(habitat)escape=createCritterEscape(scene,navigation,habitat,wildlife,navigation.config());
    for(const system of [park,wildlife,habitat]) if(system){
      system.group.traverse(measureNode);
      scene.add(system.group);
    }
    const pool=terrain.pool ? createBackyardPool(terrain.pool) : null;
    if(pool) {
      pool.root.traverse(measureNode);
      scene.add(pool.root);
      for(const solid of pool.solids) navigation.solids.register(solid);
    }
    const stunts=config.backyardPool?.stunts&&terrain.pool?
      createPoolStunts(terrain.pool,{terrace:config.integration.modern===true,onSplash:pool.splash}):null;
    const tube=stunts&&config.integration.modern?makeTube(scene,terrain):null;
    if(tube){
      tube.group.traverse(measureNode);
      stunts.tube=flumeRide(tube.curve,terrain.pool.water,pool.splash);
    }
    const padId='pool-stunt/Slide launch pad';
    if(stunts){
      stunts.slide.visible=false;
      stunts.root.traverse(measureNode);
      scene.add(stunts.root);
      for(const solid of stunts.solids) if(solid.id!==padId) navigation.solids.register(solid);
    }
    const interaction=createInteraction(scene,camera,canvas,assets,navigation,config.interaction,stunts,park);
    navigation.events.addEventListener('critteruse',()=>{
      const ride=stunts?.nearby(navigation.critterPosition())?.ride;
      if(ride&&navigation.startCritterDive(ride))return;
      if(interaction.operateNearby(true))return;
      if(!escape?.active){
        const trip=habitat?.approach(navigation.avatar,navigation.critterPosition());
        if(trip&&navigation.routeCritter(trip.path))return;
      }
      if(!escape?.use())navigation.peckCritter();
    },{signal});
    assets.events.addEventListener('asset',event=>{
      const {id,state:assetState}=event.detail;
      if(stunts&&id===config.integration.asset.id&&['ready','placed','detaching'].includes(assetState)){
        const record=assets.records.get(id);
        const mounted=assetState!=='detaching'&&record.sourceName==='Frontier Cabin'&&
          record.group.position.lengthSq()<1e-8&&record.group.rotation.toArray().slice(0,3).every(n=>Math.abs(n)<1e-5)&&
          record.group.scale.toArray().every(n=>Math.abs(n-1)<1e-5);
        stunts.slide.visible=mounted;
        if(tube){
          tube.group.visible=mounted;
          for(const s of tube.solids){navigation.solids.remove(s.id);if(mounted)navigation.solids.register(s)}
        }
        navigation.solids.remove(padId);
        for(const slab of stunts.chuteSolids){
          if(mounted)navigation.solids.register(slab);
          else navigation.solids.remove(slab.id);
        }
        if(mounted) navigation.solids.register(stunts.solids.find(solid=>solid.id===padId));
      }
      if(assetState==='ready') assets.records.get(id).group.traverse(measureNode);
      const solidId=`asset-footing/${id}`;
      if(assetState==='detaching') assets.records.get(id)?.behavior?.detach();
      if(assetState==='detaching'||assetState==='removed') navigation.solids.remove(solidId);
      if(assetState==='ready'||assetState==='placed'){
        const record=assets.records.get(id);
        const footing=record.nodes.find(object=>object.name==='Footing');
        if(record.behavior){
          record.behavior.attach(navigation,id);
          if(assetState==='ready'&&record.group.children[0].name==='Frontier House')record.batch=batchVilla(record.group.children[0]);
          record.behavior.setNight?.(state.night??0);
          keepPhysicalClear(navigation);
        }
        if(footing){
          const bounds=new T.Box3().setFromObject(footing,true);
          navigation.solids.register({id:solidId,type:'box',min:bounds.min.toArray(),max:bounds.max.toArray(),climbable:true});
          keepPhysicalClear(navigation);
        }
      }
      renderer.shadowMap.needsUpdate=true;
      emit('asset',event.detail);
    },{signal});
    interaction.events.addEventListener('selectionchange',event=>{
      renderer.shadowMap.needsUpdate=true;
      emit('selection',event.detail);
    },{signal});
    interaction.events.addEventListener('interacthint',event=>emit('interacthint',event.detail),{signal});
    for(const name of ['mode','avatar','capture','diagnostics','stunt','sprint']){
      navigation.events.addEventListener(name,event=>emit(`motion:${name}`,event.detail),{signal});
    }
    audio.bind(navigation,interaction,signal);
    state={config,abort,scene,assets,park,wildlife,score,versus,habitat,escape,terrain,station,pool,stunts,atmosphere,lighting,weather,interaction,navigation,preset:weather?'auto':config.lighting.initial};
    if(park)state.sandHud=sandStudio(state,camera,canvas,signal);
    state.budget=budget(camera);
    if(wildlife)wildlife.budget=state.budget;
    if(habitat)state.rec=mountRecreation(state,camera,canvas,renderer,audio);
    navigation.preset(config.camera.initial);
    setProfile(config.quality.initial);
    return restoreAsset(fixture);
  }

  async function restoreAsset(fixture) {
    const {assets,config}=state;
    const zone=config.integration;
    if(zone.kind==='cabin'){
      const {model,behavior}=createCabin({backDoor:Boolean(config.backyardPool?.cabinPath),modern:zone.modern===true});
      if(zone.modern)await FrontierGroundMaterialLibrary(model);
      return assets.registerModel(zone.asset.id,model,zone.asset,'Frontier Cabin',behavior);
    }
    if(!fixture) return null;
    return assets.register(zone.asset.id,fixture,zone.asset,'Survey fixture A');
  }

  function draw(now,advance=false) {
    const elapsed=(now-clock)/1000;
    if(advance){
      const dt=Math.min(.1,Math.max(0,(now-previous)/1000||0));
      const {navigation,stunts,versus,escape}=state;
      if(state.weather?.update(navigation.isPaused?0:dt,camera,state.preset==='auto'))applyLight();
      const before=stunts&&navigation.usesPlayer&&navigation.avatar==='cat'?navigation.player.state.position.slice():null;
      if(!navigation.isPaused)state.score.update(dt);
      const occupied=state.rec?.before(dt);
      if(!occupied)navigation.update(dt,state.wildlife);
      if(!occupied&&before&&navigation.usesPlayer){
        const ride=stunts.automatic(before,navigation.player.state.position);
        if(ride) navigation.startStunt(ride);
      }
      const body=navigation.player.state;
      const activeCat=!occupied&&navigation.usesPlayer&&navigation.avatar==='cat';
      state.park?.update(dt,body,activeCat);
      if(versus.active||escape?.active){
        const animals=state.wildlife?.stats().animals??[];
        if(versus.active)versus.advance(dt,animals,navigation.isPaused);
        if(escape?.active)escape.advance(dt,animals);
      }
      state.budget.start(state.rec)
      const canTag=activeCat&&!navigation.preparing&&(!versus.active||versus.hunter);
      const titleAnimals=navigation.titleAnimals;
      if((!versus.active&&!escape?.active)||!navigation.isPaused)
        state.wildlife?.update(dt,escape?.active?navigation.critterPosition():body.position,Boolean(canTag),Boolean(navigation.pounce),
          titleAnimals,null,navigation.swiping,escape?.active?escape.hunters:
            versus.strikeHunter?[versus.strikeHunter]:[]);
      if(state.pool){
        const swimmers=[...state.rec?.swimmers()??[],{id:'player',...navigation.waterSample()}];
        for(const cat of titleAnimals) if(cat.swimming)swimmers.push({id:'title/'+cat.coat,position:cat.position,active:true});
        for(const animal of state.wildlife?.swimmers()??[])swimmers.push(animal);
        for(const hunter of escape?.hunters??[]) if(hunter.swimming)swimmers.push({id:hunter.id,position:hunter.position,active:true});
        const rival=versus.strikeHunter;
        if(rival?.swimming)swimmers.push({id:'rival',position:rival.position,active:true});
        state.pool.update(elapsed,dt,swimmers);
        audio.update(state,swimmers);
      }else audio.update(state,[]);
      for(const record of state.assets.records.values()){
        if(record.behavior?.update(dt)) renderer.shadowMap.needsUpdate=true;
      }
      state.rec?.update(dt);
    }
    const room=state.rec?.hf.index>=0;
    if(!room)state.atmosphere.tick(elapsed,camera);
    state.interaction.update();
    state.sandHud?.update();
    state.habitat?.clearView(state.escape?.active?state.navigation.critterPosition():null,camera);
    seen.clear();
    const batch=!room&&state.assets.records.get(state.config.integration.asset.id)?.batch
    if(batch)batch(true)
    try{renderer.render(state.rec?.hf.scene??state.scene,camera);}finally{if(batch)batch(false)}
    if(advance&&state.wildlife) emit('huntframe',state.navigation.targetAnimal);
    const draw=renderer.info.render;
    latest={
      calls:draw.calls,triangles:draw.triangles,geometries:renderer.info.memory.geometries,
      textures:renderer.info.memory.textures,submittedMeshes:seen.size
    };
  }
  function frame(now) {
    if(disposed) return;
    if(state&&contextState!=='lost'){
      if(previous&&now-previous<250) {
        samples.push(now-previous);
        if(samples.length>120) samples.shift();
      }
      draw(now,true);
    }
    previous=now;
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);

  function populationSummary() {
    const counts={}, sample={};
    for(const [id,entities] of Object.entries(state.population.transforms)){
      counts[id]=entities.length;
      sample[id]=entities.slice(0,5).map(entity=>[...entity.position,entity.yaw,entity.scale]);
    }
    return {counts,sample};
  }
  return {
    events,configure,restoreAsset,setProfile,setLight,
    refreshLighting:applyLight,
    get current(){return state;},
    get contextState(){return contextState;},
    capability:device.capability,
    frameSnapshot(){
      const average=samples.reduce((sum,dt)=>sum+dt,0)/samples.length || 0;
      return {
        ...latest, milliseconds:average, fps:average ? 1000/average : 0, buffer:device.bufferSize(),
        camera:camera.position.toArray(), target:state.navigation.target(), profile:state.profile,
        light:state.preset,weather:state.weather?.snapshot()??null,mode:state.navigation.mode
      };
    },
    stationSnapshot(){
      const group=state.station??state.assets.records.get(state.config.integration.asset.id)?.group;
      if(!group) return null;
      return {id:group.userData.semanticId, position:group.position.toArray(),
        localTransform:group.matrix.toArray(), worldTransform:group.matrixWorld.toArray()};
    },
    populationSummary,
    environmentalEntities(id) {
      return state.population.transforms[id]?.map((record,index)=>({id:`${id}/${index}`, ...structuredClone(record)})) ?? [];
    },
    project(position){
      const p=new T.Vector3(...position).project(camera), r=canvas.getBoundingClientRect();
      return [r.left+(p.x+1)*r.width/2,r.top+(1-p.y)*r.height/2];
    },
    waypointProjection(position){
      waypointView.copy(position).applyMatrix4(camera.matrixWorldInverse);
      waypointNdc.copy(waypointView).applyMatrix4(camera.projectionMatrix);
      return {x:waypointNdc.x,y:waypointNdc.y,viewX:waypointView.x,viewY:waypointView.y,depth:-waypointView.z};
    },
    framebuffer() {
      draw(performance.now());
      const gl=renderer.getContext(),[width,height]=device.bufferSize();
      const samples=[];
      for(const a of [.15,.35,.55,.75,.9]) for(const b of [.15,.35,.55,.75,.9]){
        const color=new Uint8Array(4);
        gl.readPixels(Math.floor(width*a),Math.floor(height*b),1,1,gl.RGBA,gl.UNSIGNED_BYTE,color);
        samples.push(Array.from(color));
      }
      return {samples,error:gl.getError(),size:[width,height], png:canvas.toDataURL('image/png')};
    },
    testContextLoss() {
      const ext=renderer.getContext().getExtension('WEBGL_lose_context');
      ext?.loseContext();
      return Boolean(ext);
    },
    dispose() {
      disposed=true;
      cancelAnimationFrame(raf);
      release(state);
      audio.dispose();device.dispose();
    }
  };
}
