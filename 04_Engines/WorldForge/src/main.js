import canonical from '../scenes/frontier-ground.json';
import fixture from '../fixtures/survey-a.glb';
import alternateFixture from '../fixtures/survey-b.glb';
import {createWorld} from './world.js';

const find=id=>document.getElementById(id);
const canvas=find('scene');
const loadStatus=find('status');
const inspector=find('selection-data');
const placement=find('placement');
const loadFailure=error=>{loadStatus.textContent=error.message;};
let world, ticker;

function setContextStatus(message) {
  find('error').hidden=!message;
  find('error-message').textContent=message;
}

async function start() {
  world=createWorld(canvas);
  world.events.addEventListener('context',event=>{
    setContextStatus(event.detail==='lost'?'The browser lost its graphics context. Reload if it does not recover.':'');
  });
  world.events.addEventListener('asset',event=>{
    const {state,detail,id}=event.detail;
    const messages={loading:'Loading asset…',ready:'Asset ready',removed:'Placement zone empty',
      placed:'Asset placement updated',error:detail};
    if(Object.hasOwn(messages,state)) loadStatus.textContent=messages[state];
    if(state==='placed'||state==='ready') syncPlacement(world.current.assets.metadata(id).placement);
  });
  world.events.addEventListener('selection',event=>{
    const item=event.detail;
    inspector.textContent=item
      ? `${item.name} · ${item.materials.join(', ')} · ${item.size.map(n=>n.toFixed(2)).join(' × ')} m`
      : 'Select a component to inspect its material and dimensions.';
    find('selection-actions').hidden=!item;
    find('isolate').setAttribute('aria-pressed',Boolean(item?.isolated));
    find('isolate').textContent=item?.isolated?'Restore':'Isolate';
  });

  const id=()=>world.current.config.integration.asset.id;
  const action=callback=>Promise.resolve().then(callback).catch(loadFailure);

  function syncConfiguration() {
    const {config,profile,preset}=world.current;
    find('scene-title').textContent=config.label;
    for(const [id,options,value] of [
      ['quality',config.quality.profiles,profile],['view',config.camera.presets,config.camera.initial],
      ['light',config.lighting.presets,preset]
    ]){
      const friendly={daylight:'Clear daylight',afternoon:'Late afternoon'};
      find(id).replaceChildren(...Object.entries(options).map(([key,option])=>
        new Option(option.label ?? friendly[key] ?? key.replace(/^./,letter=>letter.toUpperCase()),key)));
      find(id).value=value;
    }
    const [x,,z]=config.integration.position;
    find('location').textContent=`X ${x.toFixed(1)} · Z ${z.toFixed(1)}`;
    for(const name of world.current.navigation.views()){
      if(!Array.from(find('view').options).some(option=>option.value===name)) find('view').add(new Option(name,name));
    }
    syncNav();
    syncMotionSettings();
  }

  const motion=()=>world.current.navigation;
  const modeButtons={director:'orbit',first:'explore',third:'third',flight:'flight'};
  function syncNav() {
    const {mode}=motion();
    for(const [label,id] of Object.entries(modeButtons)) find(id).setAttribute('aria-pressed',label===mode);
    find('view').hidden=find('save-view').hidden=mode!=='director';
    const capture=motion().lookCapture;
    const looking=capture!=='released';
    find('capture').hidden=false;
    find('capture').textContent=looking?'Release mouse':'Capture mouse';
    find('aim').hidden=mode!=='first'&&!looking;
    const keys={
      director:'WASD pan · Drag orbit · Scroll zoom',
      first:'WASD move · Shift sprint · Space jump',
      third:'WASD move · Mouse orbits the player',
      flight:'WASD fly · Space ascend · Ctrl descend',
    };
    const look=looking
      ? 'Mouse locked to center · Click or Esc to release · E inspect'
      : (mode==='director'?'Capture mouse for hands-free orbit':'Click the scene to look');
    find('control-help').textContent=`${keys[mode]} · ${look}`;
  }

  function syncMotionSettings() {
    const data=motion().snapshot();
    for(const [id,value] of Object.entries({bob:data.settings.intensity,fov:data.settings.fov,
      'flight-speed':data.flightSpeed,'audio-volume':data.audio.volume})) find(id).value=value;
    find('bob-value').textContent=`${Math.round(data.settings.intensity*100)}%`;
    find('fov-value').textContent=`${data.settings.fov}°`;
    find('flight-value').textContent=`${data.flightSpeed} m/s`;
    find('audio-value').textContent=`${Math.round(data.audio.volume*100)}%`;
    find('reduced-motion').checked=data.settings.reducedMotion;
    find('disable-effects').checked=!data.settings.enabled;
    find('audio-muted').checked=data.audio.muted;
  }

  function toggleDiagnostics() {
    const panel=find('diagnostics');
    panel.hidden=!panel.hidden;
    find('toggle-diagnostics').setAttribute('aria-pressed',!panel.hidden);
  }

  function syncPlacement(value) {
    const [x,y,z]=value.position;
    for(const [name,n] of Object.entries({x,y,z,yaw:value.rotationDegrees[1],scale:value.scale[0]})) {
      placement.elements[name].value=n;
    }
  }

  async function configure(config) {
    const loaded=world.configure(config,fixture);
    syncConfiguration();
    return loaded;
  }
  await configure(canonical);
  world.events.addEventListener('motion:mode',syncNav);
  world.events.addEventListener('motion:diagnostics',toggleDiagnostics);
  world.events.addEventListener('motion:capture',event=>{
    syncNav();
    if(event.detail==='unavailable') find('control-help').textContent='Mouse lock unavailable · Click to retry';
  });
  find('quality').onchange=event=>action(()=>world.setProfile(event.target.value));
  find('light').onchange=event=>action(()=>world.setLight(event.target.value));
  find('view').onchange=event=>{world.current.navigation.preset(event.target.value);syncNav();};
  find('reset').onclick=()=>{motion().reset();find('view').value=world.current.config.camera.initial;syncNav();};
  for(const [mode,id] of Object.entries(modeButtons)){
    find(id).onclick=()=>{
      motion().setMode(mode);
      canvas.focus({preventScroll:true});
    };
  }
  find('capture').onclick=()=>void motion().capture();
  find('save-view').onclick=()=>{
    const name='Saved viewpoint';
    motion().saveView(name);
    if(!Array.from(find('view').options).some(option=>option.value===name)) find('view').add(new Option(name,name));
    find('view').value=name;
  };
  for(const [id,key] of [['bob','intensity'],['fov','fov'],['flight-speed','flightSpeed']]){
    find(id).oninput=event=>{motion().tune({[key]:event.target.valueAsNumber});syncMotionSettings();};
  }
  find('reduced-motion').onchange=event=>motion().tune({reducedMotion:event.target.checked});
  find('disable-effects').onchange=event=>motion().tune({enabled:!event.target.checked});
  find('audio-volume').oninput=event=>{motion().setVolume(event.target.valueAsNumber);syncMotionSettings();};
  find('audio-muted').onchange=event=>void motion().setMuted(event.target.checked).catch(loadFailure);
  find('focus').onclick=()=>{world.current.interaction.focus();syncNav();};
  find('clear').onclick=()=>world.current.interaction.clear();
  find('isolate').onclick=()=>world.current.interaction.isolate();
  find('remove').onclick=()=>world.current.assets.remove(id());
  find('restore').onclick=()=>action(()=>world.current.assets.register(id(),fixture,world.current.config.integration.asset,'Survey fixture A'));
  find('asset-file').onchange=event=>action(async()=>{
    const file=event.target.files[0];
    if(!file) return;
    const assets=world.current.assets;
    const target=id();
    if(file.size>32*1024*1024) throw new Error('Local import limit is 32 MiB per asset.');
    const data=file.name.toLowerCase().endsWith('.gltf') ? await file.text() : await file.arrayBuffer();
    if(assets!==world.current.assets) return;
    const transform=assets.metadata(target)?.placement??world.current.config.integration.asset;
    await assets.register(target,data,transform,file.name);
    event.target.value='';
  });
  placement.onsubmit=event=>{
    event.preventDefault();
    const value=key=>placement.elements[key].valueAsNumber;
    action(()=>world.current.assets.place(id(),{
      position:['x','y','z'].map(value),rotationDegrees:[0,value('yaw'),0],scale:Array(3).fill(value('scale'))
    }));
  };
  find('toggle-diagnostics').onclick=toggleDiagnostics;
  ticker=setInterval(()=>{
    if(find('diagnostics').hidden) return;
    const stats=world.frameSnapshot();
    const spatial=motion().snapshot();
    const body=spatial.player;
    find('stats').textContent=[
      `${stats.fps.toFixed(1)} FPS · ${stats.milliseconds.toFixed(1)} ms (RAF mean)`,
      `${stats.calls??0} calls · ${stats.triangles??0} triangles`,
      `${stats.geometries??0} geometries · ${stats.textures??0} textures`,
      `${stats.submittedMeshes??0} submitted mesh nodes`,
      `${stats.buffer.join(' × ')} buffer · ${stats.profile}`,
      `Camera ${stats.camera.map(val=>val.toFixed(1)).join(' / ')} m`,
      `${spatial.mode} · ${body.gait} · ${body.grounded?'grounded':'airborne'}`,
      `Speed ${Math.hypot(...body.velocity).toFixed(2)} m/s · ${body.steps} steps`,
      `Capsule ${body.height.toFixed(2)} m · ${spatial.solids} solids · ${motion().config().simulation.hz} Hz simulation`,
      world.capability.gpu??world.capability.api,loadStatus.textContent
    ].join('\n');
  },260);

  window.worldShell={
    version:'0.2.0', capability:world.capability,
    config:()=>structuredClone(world.current.config),
    motion:{
      snapshot:()=>motion().snapshot(),settings:()=>motion().config(),
      setMode:mode=>motion().setMode(mode),reset:()=>motion().reset(),tune:changes=>motion().tune(changes),
      capture:()=>motion().capture(),saveView:name=>motion().saveView(name),view:name=>motion().preset(name),
      registerSolid:solid=>motion().solids.register(solid),removeSolid:id=>motion().solids.remove(id),
      characterAttachment:()=>motion().characterAttachment,
    },
    stats:()=>world.frameSnapshot(),
    population:()=>world.populationSummary(),
    environmentalEntities:id=>world.environmentalEntities(id),
    station:()=>world.stationSnapshot(),
    heightAt:(x,z)=>world.current.terrain.heightAt(x,z),
    selection:()=>world.current.interaction.info(),
    asset:(assetId=id())=>world.current.assets.metadata(assetId),
    place:(transform,assetId=id())=>world.current.assets.place(assetId,transform),
    load:(assetId,data,transform,sourceName)=>world.current.assets.register(assetId,data,transform,sourceName),
    remove:(assetId=id())=>world.current.assets.remove(assetId),
    alternate:(assetId=id())=>world.current.assets.register(assetId,alternateFixture,
      world.current.assets.metadata(assetId)?.placement??world.current.config.integration.asset,'Survey fixture B'),
    lastDisposal:()=>world.current.assets.lastDisposal(),
    configure, restore:()=>configure(canonical),
    project:world.project, framebuffer:world.framebuffer,
    loseContext:world.testContextLoss, contextState:()=>world.contextState,
    dispose(){clearInterval(ticker);world.dispose();}
  };
}
find('reload').onclick=()=>location.reload();
start().catch(error=>{setContextStatus(error.message);console.error(error);});
