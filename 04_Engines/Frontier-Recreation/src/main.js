import {mountHunterWaypoints} from './hunter-waypoints.js';
import {critterSpecies} from './critter-escape.js';
import {mountPauseMenu} from './pause-menu.js';
import {parkSpawn} from './cat-park.js';
import {mountTitle} from './title-screen.js';
import {mountTagHud} from './tag-hud.js';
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
  const startup=new URLSearchParams(location.search);
  find('world').classList.toggle('player-hud',!startup.has('quickplay')&&!startup.has('tools'));
  const actionLabel=control=>control.action??(control.open?'Close':'Open');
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
      ? (item.control?`${item.control.label} · ${item.control.state??(item.control.open?'Open':'Closed')}`:
        `${item.name} · ${item.materials.join(', ')} · ${item.size.map(n=>n.toFixed(2)).join(' × ')} m`)
      : (world.current.config.integration.kind==='cabin'
        ? 'Walk up to a door, window, or light switch to use it.'
        : 'Select a component to inspect its material and dimensions.');
    find('operate').hidden=!item?.control;
    find('operate').textContent=item?.control?actionLabel(item.control):'Open';
    find('selection-actions').hidden=!item;
    find('isolate').setAttribute('aria-pressed',Boolean(item?.isolated));
    find('isolate').textContent=item?.isolated?'Restore':'Isolate';
  });
  const nearby=find('nearby-interaction');
  world.events.addEventListener('interacthint',event=>{
    const control=event.detail;
    nearby.hidden=!control;
    if(!control) return;
    const label=control.label.toLowerCase();
    const blocked=control.phase==='blocked'?' (step clear)':'';
    const guidance=control.guidance?` · Or ${control.guidance}`:'';
    nearby.textContent=`${world.current.navigation.interactKey} · ${actionLabel(control)} ${label}${blocked}${guidance}${world.current.navigation.avatar==='cat'&&'open' in control?' · X swipe':''}`;
  });
  nearby.onclick=()=>{
    world.current.interaction.operateNearby();
    canvas.focus({preventScroll:true});
  };

  const id=()=>world.current.config.integration.asset.id;
  const action=callback=>Promise.resolve().then(callback).catch(loadFailure);

  function syncConfiguration() {
    const {config,profile,preset}=world.current;
    nearby.hidden=true;
    find('scene-title').textContent=config.label;
    for(const [id,options,value] of [
      ['quality',config.quality.profiles,profile],['view',config.camera.presets,config.camera.initial],
      ['light',config.weather?{auto:{label:'Dynamic sky'},...config.lighting.presets}:config.lighting.presets,preset]
    ]){
      const friendly={daylight:'Clear daylight',afternoon:'Late afternoon'};
      find(id).replaceChildren(...Object.entries(options).map(([key,option])=>
        new Option(option.label ?? friendly[key] ?? key.replace(/^./,letter=>letter.toUpperCase()),key)));
      find(id).value=value;
    }
    const cabin=config.integration.kind==='cabin';
    find('station-name').textContent=config.integration.modern?'Frontier House':cabin?'Frontier Cabin':'Survey Station';
    find('restore').textContent=config.integration.modern?'Restore house':cabin?'Restore cabin':'Restore fixture';
    inspector.textContent=cabin?'Walk up to a door, window, or light switch to use it.':
      'Select a component to inspect its material and dimensions.';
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
    const {mode,avatar}=motion();
    find('hud-camera-name').textContent={first:'First person',third:'Third person',flight:'Flight',director:'Director'}[mode];
    find('avatar').value=avatar==='cat'&&motion().coat==='classic'?'classic':avatar;
    find('world').classList.toggle('playing-critter',critterSpecies.includes(avatar));
    find('bird-guide').textContent={
      bird:'WASD Fly · Space Flap · Ctrl Dive / Land · E Treehouse / Peck · Shift Boost',
      rabbit:'WASD Run · Space Hop · Shift Sprint · E Burrow',
      squirrel:'WASD Run · Space Hop · E Treehouse · Space Climb · Shift Sprint',
    }[avatar]??'';
    find('hud-sprint').hidden=!motion().sprinting;
    find('cat-close').hidden=avatar!=='cat'||mode!=='third';
    find('cat-close').setAttribute('aria-pressed',motion().closeUp);
    find('park').hidden=!world.current.park;
    find('chase').hidden=avatar!=='cat'||!world.current.wildlife||!['first','third'].includes(mode);
    find('world').classList.toggle('playing-cat',!find('chase').hidden);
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
      ? 'Mouse locked to center · Click or Esc to release · E interact'
      : (mode==='director'?'Capture mouse for hands-free orbit':'Click the scene to look');
    const catControls=avatar==='cat'&&['first','third'].includes(mode)
      ? ' · E climb nearby · Ctrl tread water' : '';
    find('control-help').textContent=avatar==='bird'?'WASD fly or hop · Mouse steer · Space flap · Ctrl dive or land · E peck · Shift toggle boost':avatar==='cat'&&mode==='third'
      ? (motion().following?'W/S move · A/D steer · '+(looking?'Mouse steers · Click to unlock':'Click to steer with mouse'):'WASD move · Drag to orbit · Click to follow')+' · Shift toggle sprint · Space pounce / jump · X swipe · E interact'
      : `${keys[mode]} · ${look}${catControls}`;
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
  const initialView=startup.get('view');
  const initialLight=startup.get('light');
  if(Object.hasOwn(canonical.lighting.presets,initialLight)){
    world.setLight(initialLight);
    find('light').value=initialLight;
  }
  if(Object.hasOwn(canonical.camera.presets,initialView)) {
    motion().preset(initialView);
    find('view').value=initialView;
  }
  world.events.addEventListener('motion:mode',syncNav);
  world.events.addEventListener('motion:avatar',syncNav);
  world.events.addEventListener('motion:sprint',syncNav);
  world.events.addEventListener('huntframe',()=>{
    find('hud-sprint').hidden=!motion().sprinting;
    const competing=world.current.versus.active||world.current.escape?.active;
    find('avatar').disabled=competing;
    find('park').disabled=competing;
    find('roof-trip').disabled=competing||!['cat','human'].includes(motion().avatar);
    find('reset').disabled=competing;
  });
  world.events.addEventListener('motion:stunt',({detail})=>{
    find('world').classList.toggle('cinematic',detail.active);
    find('stunt-ui').hidden=!detail.active;
    find('stunt-title').textContent=detail.active?detail.label:'';
    if(!detail.active) syncNav();
  });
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
  find('skip-stunt').onclick=()=>{motion().skipStunt();canvas.focus({preventScroll:true});};
  function selectAvatar(value){
    if(world.current.versus.active||world.current.escape?.active)return;
    if(world.current.rec?.switchTo(value)){}
    else if(value==='human'||critterSpecies.includes(value)) motion().setAvatar(value);
    else motion().setCoat(value==='classic'?'classic':'lynx');
    syncNav();
    canvas.focus({preventScroll:true});
  }
  find('cat-close').onclick=()=>{motion().toggleCloseUp();syncNav();canvas.focus({preventScroll:true});};
  find('roof-trip').onclick=()=>{motion().visitRoof();canvas.focus({preventScroll:true});};
  find('park').onclick=()=>motion().visitPark(parkSpawn);
  find('avatar').onchange=event=>selectAvatar(event.target.value);
  mountTitle(world,find,{
    selectAvatar, startup, parkSpawn,
    restoreView:()=>motion().preset(Object.hasOwn(canonical.camera.presets,initialView)?initialView:world.current.config.camera.initial),
  });
  if(find('world').classList.contains('player-hud'))mountPauseMenu(world,find);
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
  find('operate').onclick=()=>{
    if(!world.current.interaction.operateSelected()) loadStatus.textContent='Move closer to operate this part';
  };
  find('clear').onclick=()=>world.current.interaction.clear();
  find('isolate').onclick=()=>world.current.interaction.isolate();
  find('remove').onclick=()=>world.current.assets.remove(id());
  find('restore').onclick=()=>action(()=>world.restoreAsset(fixture));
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
  const escapeHud=find('escape-hud'),announcement=find('escape-message');
  let escapeKey='';
  world.events.addEventListener('huntframe',()=>{
    const info=world.current.escape?.snapshot();
    escapeHud.hidden=!info?.species;
    announcement.hidden=!info?.message;
    if(!info?.species){escapeKey='';return;}
    const key=[info.species,info.caught,info.hunted,info.message,info.refuge,info.action,info.nearest?.label,info.nearest?.distance].join('/');
    if(escapeKey===key)return;
    escapeKey=key;
    find('escape-avatar').textContent=info.species.charAt(0).toUpperCase()+info.species.slice(1)+' Escape';
    find('escape-count').textContent='Caught '+info.caught;
    find('escape-activity').textContent='Ash & Rusty · '+info.hunted+' wildlife tags';
    if(info.nearest){
      const [x,,z]=motion().critterPosition(),[tx,,tz]=info.nearest.position;
      const direction=['N','NE','E','SE','S','SW','W','NW'][Math.round((Math.atan2(tx-x,z-tz)*180/Math.PI+360)/45)%8];
      find('escape-route').textContent=info.nearest.label+' · '+info.nearest.distance+' m '+direction;
    }
    find('escape-action').textContent=info.action?'E · '+info.action:info.kind==='burrow'?'E · Slip into the burrow':
      info.kind==='nest'||info.kind==='tree'?'E · Rest in the canopy':info.refuge?'Hidden in '+info.refuge.toLowerCase():'';
    announcement.textContent=info.message;
  });
  const activity=()=>({...world.current.wildlife?.stats(),bats:world.current.park?.bats??0,park:world.current.park?.snapshot(),score:world.current.score.snapshot(),versus:world.current.versus.snapshot(),escape:world.current.escape?.snapshot()});
  mountTagHud(world,find);
  mountHunterWaypoints(world,find);
  const weatherLine=find('pause-weather');
  ticker=setInterval(()=>{
    const stats=world.frameSnapshot();
    weatherLine.hidden=stats.light!=='auto';
    if(!weatherLine.hidden){
      const mins=Math.floor(stats.weather.hour*60);
      weatherLine.textContent=stats.weather.forecast+' · '+String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
    }
    if(find('diagnostics').hidden) return;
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
    get recreation(){return world.current.rec},
    version:'0.2.0', capability:world.capability,
    config:()=>structuredClone(world.current.config),
    motion:{
      snapshot:()=>motion().snapshot(),settings:()=>motion().config(),
      setMode:mode=>motion().setMode(mode),setAvatar:avatar=>motion().setAvatar(avatar),
      visitRoof:()=>motion().visitRoof(),reset:()=>motion().reset(),tune:changes=>motion().tune(changes),
      capture:()=>motion().capture(),saveView:name=>motion().saveView(name),view:name=>motion().preset(name),
      registerSolid:solid=>motion().solids.register(solid),removeSolid:id=>motion().solids.remove(id),
      characterAttachment:()=>motion().characterAttachment,
    },
    stats:()=>world.frameSnapshot(),activity,
    population:()=>world.populationSummary(),
    pool:()=>world.current.pool?.stats()??null,
    habitats:()=>structuredClone(world.current.habitat?.sites??[]),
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
