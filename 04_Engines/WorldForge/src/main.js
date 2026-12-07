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
    syncNav();
  }

  function syncNav() {
    const inspect=world.current.navigation.mode==='inspection';
    find('orbit').setAttribute('aria-pressed',inspect);
    find('explore').setAttribute('aria-pressed',!inspect);
    find('control-help').textContent=inspect
      ? 'Drag to orbit · Scroll to zoom · Right-drag to pan'
      : 'WASD or arrows to move · Drag to look';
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
  find('quality').onchange=event=>action(()=>world.setProfile(event.target.value));
  find('light').onchange=event=>action(()=>world.setLight(event.target.value));
  find('view').onchange=event=>{world.current.navigation.preset(event.target.value);syncNav();};
  find('reset').onclick=()=>{world.current.navigation.preset();find('view').value=world.current.config.camera.initial;syncNav();};
  find('orbit').onclick=()=>{world.current.navigation.setMode('inspection');syncNav();};
  find('explore').onclick=()=>{world.current.navigation.setMode('exploration');syncNav();canvas.focus();};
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
  find('toggle-diagnostics').onclick=()=>{
    const panel=find('diagnostics');
    panel.hidden=!panel.hidden;
    find('toggle-diagnostics').setAttribute('aria-pressed',!panel.hidden);
  };
  ticker=setInterval(()=>{
    if(find('diagnostics').hidden) return;
    const stats=world.frameSnapshot();
    find('stats').textContent=[
      `${stats.fps.toFixed(1)} FPS · ${stats.milliseconds.toFixed(1)} ms (RAF mean)`,
      `${stats.calls??0} calls · ${stats.triangles??0} triangles`,
      `${stats.geometries??0} geometries · ${stats.textures??0} textures`,
      `${stats.submittedMeshes??0} submitted mesh nodes`,
      `${stats.buffer.join(' × ')} buffer · ${stats.profile}`,
      `Camera ${stats.camera.map(val=>val.toFixed(1)).join(' / ')} m`,
      world.capability.gpu??world.capability.api,loadStatus.textContent
    ].join('\n');
  },260);

  window.worldShell={
    version:'0.1.0', capability:world.capability,
    config:()=>structuredClone(world.current.config),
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
