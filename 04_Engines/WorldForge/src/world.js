import * as T from 'three';
import {loadConfig} from './config.js';
import {createRenderer} from './renderer.js';
import {createTerrain} from './terrain.js';
import {createAtmosphere,addHorizon} from './atmosphere.js';
import {createLighting} from './lighting.js';
import {populateEnvironment} from './vegetation.js';
import {createStation} from './station.js';
import {createAssets} from './assets.js';
import {createNavigation} from './navigation.js';
import {createInteraction} from './interaction.js';
import {disposeTree} from './resources.js';

export function createWorld(canvas) {
  const events=new EventTarget();
  const emit=(type,detail)=>events.dispatchEvent(new CustomEvent(type,{detail}));
  let contextState='ready';
  const device=createRenderer(canvas,status=>{
    contextState=status;
    emit('context',status);
  });
  const {renderer,camera}=device;
  let state, disposed=false, raf=0, previous=0, samples=[], seen=new Set(), latest;
  const measureNode=object=>{
    if(object.isMesh) object.onBeforeRender=(_renderer,_scene,view)=>{if(view===camera)seen.add(object.id);};
  };
  const clock=performance.now();

  function release(current) {
    if(!current) return;
    current.abort.abort();
    current.interaction.dispose();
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
    state.profile=name;
    device.applyProfile(profile);
    state.lighting.set(state.preset,profile);
    samples=[];
  }

  function setLight(name) {
    state.lighting.set(name,state.config.quality.profiles[state.profile]);
    state.preset=name;
  }

  function configure(source,fixture) {
    const config=loadConfig(source);
    release(state);
    const abort=new AbortController(), signal=abort.signal;
    const scene=new T.Scene();
    scene.background=new T.Color(config.atmosphere.horizon);
    const terrain=createTerrain(config), atmosphere=createAtmosphere(scene,config.atmosphere,config.seed);
    if(config.atmosphere.enabled) addHorizon(atmosphere.root,config.atmosphere.ridges,config.seed,Math.max(...config.size));
    const lighting=createLighting(scene,renderer,atmosphere,config.lighting);
    const station=createStation(config,terrain);
    scene.add(terrain.mesh,station);
    scene.traverse(measureNode);
    const assets=createAssets(scene,terrain.heightAt);
    const navigation=createNavigation(camera,canvas,config,terrain.heightAt);
    const interaction=createInteraction(scene,camera,canvas,assets,navigation,config.interaction);
    assets.events.addEventListener('asset',event=>{
      const {id,state:assetState}=event.detail;
      if(assetState==='ready') assets.records.get(id).group.traverse(measureNode);
      renderer.shadowMap.needsUpdate=true;
      emit('asset',event.detail);
    },{signal});
    interaction.events.addEventListener('selectionchange',event=>{
      renderer.shadowMap.needsUpdate=true;
      emit('selection',event.detail);
    },{signal});
    state={config,abort,scene,assets,terrain,station,atmosphere,lighting,interaction,navigation,preset:config.lighting.initial};
    navigation.preset(config.camera.initial);
    setProfile(config.quality.initial);
    if(!fixture) return Promise.resolve(null);
    return assets.register(config.integration.asset.id,fixture,config.integration.asset,'Survey fixture A');
  }

  function draw(now) {
    const elapsed=(now-clock)/1000;
    state.navigation.update(Math.min(.05,(now-previous)/1000||0));
    state.atmosphere.tick(elapsed,camera);
    state.interaction.update();
    seen.clear();
    renderer.render(state.scene,camera);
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
      draw(now);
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
    events,configure,setProfile,setLight,
    get current(){return state;},
    get contextState(){return contextState;},
    capability:device.capability,
    frameSnapshot(){
      const average=samples.reduce((sum,dt)=>sum+dt,0)/samples.length || 0;
      return {
        ...latest, milliseconds:average, fps:average ? 1000/average : 0, buffer:device.bufferSize(),
        camera:camera.position.toArray(), target:state.navigation.target(), profile:state.profile,
        light:state.preset,mode:state.navigation.mode
      };
    },
    stationSnapshot(){
      const group=state.station;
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
      device.dispose();
    }
  };
}
