import {residence,upperFloor} from '../WorldForge/src/house-layout.js';
import bank from './embedded.json';
import defaults from './AudioMixConfiguration.json';
import events from './AudioEventRegistry.json';
import score from './SoundtrackRegistry.json';

export function GameAudioManager(camera){
 const key='barros.frontier.audio.1',mix={...defaults},abort=new AbortController(),signal=abort.signal;
 try{Object.assign(mix,JSON.parse(localStorage.getItem(key)))}catch{}
 let pending,ctx,master,ready=false,lastTime=-1,paused=false,highWater=0,duck=0,theme='',scoreEpoch=0;
 const fixtures=new Map(),buses={},clips={},loops={},voices=new Set(),last={},previous={},counts={},errors=[];
 const panel=document.querySelector('#sound-mix');
 function set(k,v){
  mix[k]=v;
  try{localStorage.setItem(key,JSON.stringify(mix))}catch{}
  const el=panel.querySelector('#mix-'+k);
  if(el){el.value=v;el.nextElementSibling.value=Math.round(100*v)+'%'}
  if(k==='Master'){
   document.querySelector('#audio-volume').value=v;
   document.querySelector('#audio-value').textContent=Math.round(100*v)+'%';
  }
  if(ctx)apply();
 }
 for(const k of Object.keys(defaults)){
  const label=document.createElement('label');
  label.innerHTML=k+'<input id="mix-'+k+'" type="range" min="0" max="1" step=".01"><output></output>';
  panel.append(label);set(k,mix[k]);
  label.querySelector('input').oninput=e=>set(k,e.target.valueAsNumber);
 }
 function apply(){
  for(const k in buses)buses[k].gain.setTargetAtTime(mix[k]*(k==='Master'&&mix.muted?0:k==='Interface'||k==='Master'?1:paused?0:k==='Music'&&ctx.currentTime<duck?.48:1),ctx.currentTime,.045);
 }
 function gain(to,value=0){
  const node=ctx.createGain();node.gain.value=value;node.connect(to);return node;
 }
 async function load(k){
  clips[k]=[];
  for(const s of bank[k]){
   if(signal.aborted)return;
   try{clips[k].push(await ctx.decodeAudioData(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer))}
   catch(e){errors.push(k+' '+e.message)}
  }
 }
 async function unlock(){
  if(ctx){if(ctx.state!=='running'&&ctx.state!=='closed')await ctx.resume();return}
  ctx=new AudioContext({latencyHint:'interactive'});
  const limiter=ctx.createDynamicsCompressor();
  Object.assign(limiter.threshold,{value:-10});limiter.knee.value=7;limiter.ratio.value=14;limiter.attack.value=.002;limiter.release.value=.18;
  limiter.connect(gain(ctx.destination,.82));
  master=buses.Master=gain(limiter,mix.Master);
  for(const k in defaults)if(k!=='Master')buses[k]=gain(master,mix[k]);
  apply();await ctx.resume();
  const queue=[...new Set(['tap','start','grass','wood','tick','mew',...Object.keys(bank)])];
  await Promise.all(Array.from({length:3},async()=>{while(queue.length&&!signal.aborted)await load(queue.shift())}));
  if(signal.aborted)return;
  scoreEpoch=ctx.currentTime+.06;
  for(const k of ['keys','plucks','brush','wind','river','birds','rain','room']){
   if(!clips[k]?.length)continue;
   const s=ctx.createBufferSource();s.buffer=clips[k][0];s.loop=true;
   loops[k]=gain(buses[['keys','plucks','brush'].includes(k)?'Music':'Ambience']);
   s.connect(loops[k]);s.start(scoreEpoch);
  }
  ready=true;
  if(pending&&performance.now()-pending.time<800)play(pending.id);
  pending=null;
 }
 const attempt=()=>unlock().catch(e=>errors.push(e.message));
 for(const k of ['pointerdown','keydown','click'])document.addEventListener(k,attempt,{capture:true,signal});
 document.addEventListener('visibilitychange',()=>{if(ctx)void(document.hidden?ctx.suspend():ctx.resume()).catch(e=>errors.push(e.message))},{signal});
 document.addEventListener('click',e=>{if(e.target.closest('button,summary'))play(e.target.closest('#start-game,#title-versus,#title-escape')?'begin':'ui')},{capture:true,signal});
 document.addEventListener('change',e=>{if(e.target.matches('select,input'))play('ui')},{signal});
 function play(id,pos,level=1,rate=1,delay=0){
  if(!ready&&['ui','begin'].includes(id)&&!clips[events[id][0]]?.length){pending={id,time:performance.now()};return}
  if(!ctx||ctx.state!=='running')return;
  const [group,bus,volume,cool,priority]=events[id],pool=clips[group],t=ctx.currentTime;
  if(!pool?.length||t-last[id]<cool||(paused&&bus!=='Interface'))return;
  let pan=0;
  if(pos){
   const {x,y,z}=camera.position,dx=pos[0]-x,dy=pos[1]-y,dz=pos[2]-z,d=Math.hypot(dx,dy,dz);
   if(!Number.isFinite(d)||d>27)return;
   const m=camera.matrixWorld.elements;
   pan=Math.max(-1,Math.min(1,(m[0]*dx+m[1]*dy+m[2]*dz)/Math.max(3,d)));
   level/=1+(d/6)**2;
  }
  if(voices.size>=20){
   const victim=[...voices].find(v=>v.priority<priority);
   if(!victim)return;
   victim.node.gain.setTargetAtTime(0,t,.006);victim.s.stop(t+.03);voices.delete(victim)
  }
  let i=Math.floor(Math.random()*pool.length);if(i===previous[group])i=(i+1)%pool.length;
  previous[group]=i;last[id]=t;counts[id]=(counts[id]||0)+1;
  const s=ctx.createBufferSource(),node=gain(buses[bus],volume*level*(.91+.09*Math.random()));
  s.buffer=pool[i];s.playbackRate.value=rate*(group==='mew'||bus==='Rewards'||bus==='MiniGames'?1:.97+.06*Math.random());
  const p=pos?ctx.createStereoPanner():null;
  if(p){p.pan.value=pan;s.connect(p).connect(node)}else s.connect(node);
  const v={s,node,priority};voices.add(v);highWater=Math.max(highWater,voices.size);
  s.onended=()=>{voices.delete(v);s.disconnect();p?.disconnect();node.disconnect()};
  if(priority>=5){duck=t+.85;apply()}
  s.start(t+delay);
 }
 function insideResidence(x,y,z){
  if(y<upperFloor-.10)return x>residence.west&&x<residence.east&&z>residence.rear&&z<residence.front;
  return y<5.68&&x>residence.west&&x<residence.upperEast&&z>residence.upperRear&&z<residence.upperFront;
 }
 function surface([x,y,z]){
  if(x<-21&&x>-27&&z>0&&z<6)return 'sand';
  if(insideResidence(x,y,z))return (y>=upperFloor&&x<residence.bedroomBoundary&&z<.65)||(y<upperFloor&&x<-3.9&&z>2.49)?'tile':'wood';
  if(Math.abs(x)<5.6&&z<-4&&z>-16)return 'tile';
  return x<-5&&x>-26&&z>-3&&z<6&&y>.28?'wood':'grass'
 }
 let flume=null,hitTime=-10,flumeNodes=0;
 function stopFlume(){
   if(!flume)return;
   const {source,volume}=flume,t=ctx.currentTime;
   volume.gain.setTargetAtTime(0,t,.008);
   source.stop(t+.08);flume=null;
 }
 function tubeMotion({phase,speed,splash}){
   if(!ready||!clips.river?.length)return;
   if(splash){
     if(flume){hitTime=ctx.currentTime;play('impact',null,1.8);play('drip',null,1,1,.17);stopFlume()}
     return;
   }
   if(!flume){
     const source=ctx.createBufferSource(),delay=ctx.createDelay(),filter=ctx.createBiquadFilter();
     const volume=gain(buses.Player),echo=gain(volume,.42);
     source.buffer=clips.river[0];source.loop=true;delay.delayTime.value=.092;
     source.connect(filter).connect(volume);filter.connect(delay).connect(echo);
     flume={source,volume,filter,echo};flumeNodes++;
     source.onended=()=>{for(const node of [source,delay,filter,volume,echo])node.disconnect();flumeNodes--};
     source.start();play('pour',null,.63);
   }
   const air=phase==='AirbornePoolEntry',t=ctx.currentTime;
   flume.source.playbackRate.setTargetAtTime(.74+.115*speed,t,.06);
   flume.filter.frequency.setTargetAtTime(air?6200:700+speed*350,t,.04);
   flume.echo.gain.setTargetAtTime(air?0:.42,t,.04);
   flume.volume.gain.setTargetAtTime(air?.1:.28+.095*speed,t,.05);
 }
 let wet=new Map(),animals={},prev={},nextCall=0;
 function bind(n,interaction,signal){
  fixtures.clear();wet.clear();animals={};prev={};paused=false;
  const on=(k,f)=>n.events.addEventListener(k,e=>f(e.detail),{signal});
  const paw=(l,r)=>play(surface(n.player.state.position),null,l,r);
  on('step',d=>paw(d.gait==='sprint'?1.35:d.gait==='crouch-walk'?.36:.86,n.avatar==='cat'?1.38:1));
  on('jump',d=>{paw(1.25,1.25);play('rush',null,d.pounce?1:.55)});
  on('land',d=>{if(n.player.state.gait!=='swim'){paw(1.4,1);play('thump',null,Math.min(1.6,d.speed/5))}});
  on('swipe',()=>play('rush',null,1,1.6));
  signal.addEventListener('abort',stopFlume,{once:true});
  on('flume',tubeMotion);
  on('stunt',d=>{if(d.id==='tube-slide'){if(!d.active)stopFlume();return}if(d.active){play(/slide/i.test(d.id)?'slide':'spring');play('launch')}});
  on('avatar',()=>play(n.avatar==='cat'?'meow':'ui'));
  on('mode',()=>play('ui'));
  interaction.events.addEventListener('sound',({detail:{label,pos,node,phase}})=>{
   const event=/shower|faucet|sprinkl|sink|dish|toilet|water|tap/i.test(label)?'pour':/toy|bell|ball/i.test(label)?'toy':/seed|feed|scratch|sand|dig/i.test(label)?'scratch':/door|window|oven|refrigerator/i.test(label)?'door':'switch';
   if(/shower|sprinkler|tap/i.test(label)&&node){
    if(phase==='active')fixtures.set(node,{pos,label});else fixtures.delete(node)
   }
   play(event,pos);
   if(event==='pour')play('drip',pos,.6,1,.36);
   if(event==='door')play('hinge',pos,.55,.84,.04);
  },{signal});
 }
 function tag(e){
  const pos=e.hunter==='player'?null:e.position;
  play('pop',pos);play('paper',pos,1,1.22,.035);
  if(!pos)play(e.set?'win':'points',null,1,2**((Math.min(5,e.combo||1)-1)/12),.065)
 }
 function update(state,swimmers){
  if(!ctx||ctx.currentTime-lastTime<.05)return;
  const t=lastTime=ctx.currentTime,n=state.navigation;
  const freeze=n.isPaused&&document.getElementById('title-screen').hidden&&!document.getElementById('pause-screen').hidden;
  if(paused!==freeze){paused=freeze;
   if(paused)for(const v of voices){v.node.gain.setTargetAtTime(0,t,.012);v.s.stop(t+.06)}
   apply();play('ui')}
  if(duck&&t>=duck){duck=0;apply()}
  if(paused)return;
  if(state.park?.bats>prev.bats)play('toy');
  const b=n.player.state,info=n.soundState(),vs=state.versus.snapshot(),esc=state.escape?.active?state.escape.snapshot():null;
  const [x,y,z]=n.critterPosition()??b.position;
  const indoors=insideResidence(x,y,z)&&!n.isPaused;
  const night=state.night||0,rain=state.preset==='auto'?state.weather?.snapshot().rain||0:0;
  const resting=['nap','rest'].includes(info.action),active=vs.state==='running'||vs.state==='countdown';
  theme=active?'MiniGame':resting?'QuietRest':n.targetAnimal||esc?'AnimalChase':indoors?'IndoorComfort':night>.4?'Nighttime':b.gait==='sprint'?'OutdoorPlay':'FreeRoam';
  const [keys,plucks,brush]=score[theme],open=indoors?.12:1;
  const phase=(t-scoreEpoch)%96,air=phase>90?0:1;
  const levels={keys:keys*air,plucks:plucks*air*(phase>48?.52:1),brush:brush*air,wind:open*.23,room:indoors?.22:0,birds:open*.23*(1-night)*(1-rain*.7),rain:rain*(indoors?.14:.46),river:open*.29/(1+(Math.hypot(x,z+10)/6)**3)};
  for(const [k,g] of Object.entries(loops))g.gain.setTargetAtTime(levels[k]??0,t,.4);
  for(const [node,f] of fixtures){
   let root=node;
   while(root.parent)root=root.parent;
   if(root!==state.scene){fixtures.delete(node);continue}
   if(!loops[f.label]){
    const src=ctx.createBufferSource(),pan=ctx.createStereoPanner();
    src.buffer=clips[/tap/i.test(f.label)?'river':'rain']?.[0]??null;
    if(!src.buffer)continue;
    src.loop=true;
    const g=gain(buses.Environment);loops[f.label]=g;
    src.connect(pan).connect(g);src.start(0,Math.random()*6);
    g.panNode=pan
   }
   const g=loops[f.label],d=f.pos.map((v,i)=>v-camera.position.getComponent(i)),dist=Math.hypot(...d);
   const m=camera.matrixWorld.elements;
   g.panNode.pan.setTargetAtTime(Math.max(-1,Math.min(1,(d[0]*m[0]+d[2]*m[2])/Math.max(1,dist))),t,.09);
   g.gain.setTargetAtTime(.73/(1+(dist/3)**2),t,.15)
  }
  const now=new Map();
  for(const a of swimmers)if(a.active){
   const p=a.position,old=wet.get(a.id),pos=a.id==='player'?null:p;
   const size=pos?(/bird|rabbit|squirrel/.test(a.id)?.34:.62):1;
   if(!old&&(pos||t-hitTime>.8)){
    const power=size*(pos?1:prev.stunt?1.85:1+Math.min(.65,Math.abs(prev.vy||0)/12));
    play(pos?'npcSplash':'impact',pos,power);play('drip',pos,power,1,.18);
   }
   const travel=old?old.travel+Math.hypot(p[0]-old.x,p[2]-old.z):0;
   if(travel>.69)play(pos?'paddle':'swim',pos,size);
   now.set(a.id,{travel:travel>.69?0:travel,x:p[0],z:p[2],p:[...p]})
  }
  for(const [k,a] of wet)if(!now.has(k))play('drip',k==='player'?null:a.p,.6,1.2);
  wet=now;
  if(vs.state!==prev.round)play(({countdown:'begin',running:'go',finished:vs.player>vs.opponent?'win':'finish',idle:'ui'})[vs.state]);
  const left=Math.ceil(vs.left);
  if(left!==prev.left&&(vs.state==='countdown'||vs.state==='running'&&left<=3))play('count',null,1,1+(3-left)*.08);
  if(esc?.caught> (prev.caught||0)){play('pop');play('paper');play('finish')}
  if(esc?.transit&&esc.transit!==prev.transit)play('scratch');
  if(!n.isPaused){
   if(info.action==='groom'&&info.lick>.62&&(prev.lick||0)<=.62)play('grass',null,.25,1.64);
   if(info.action!==prev.action&&n.avatar==='cat'){
    const id={groom:'purr',nap:'purr',inspect:'meow',yarn:'toy',tackle:'thump',rest:'grass'}[info.action];if(id)play(id)
   }
   if(info.dig>0)play('scratch');
   if(b.climbYaw!=null)play('claw');
   if(info.critter&&info.critter!==prev.critter)play(n.avatar==='bird'?'bird':n.avatar==='rabbit'?'hop':'scurry');
  }
  if(t>nextCall){
   nextCall=t+7+Math.random()*15;
   if(indoors)play('meow',[1,1,1],.54);
   else if(n.avatar==='cat'&&!n.isPaused&&!resting&&Math.random()<.3)play('meow',null,.55)
  }
  for(const a of state.wildlife?.stats().animals??[]){
   const old=animals[a.id];animals[a.id]=a.state;
   if(a.state!==old&&old&&['fleeing','sheltered','alert'].includes(a.state))play(a.species==='bird'?'bird':a.species==='rabbit'?'hop':'scurry',a.position)
  }
  prev={bats:state.park?.bats,round:vs.state,left,caught:esc?.caught,transit:esc?.transit,vy:b.velocity[1],...info};
 }
 return {bind,update,tag,set,play,setVolume:v=>set('Master',v),setMuted:async v=>set('muted',v),
  snapshot:()=>({flumeNodes,volume:mix.Master,muted:!!mix.muted,state:ctx?.state??'inactive',ready,theme,counts,errors,gains:Object.fromEntries(Object.entries(buses).map(([k,v])=>[k,v.gain.value])),highWater,voices:voices.size,mix,decoded:Object.values(clips).flat().length,played:Object.values(counts).reduce((a,b)=>a+b,0)}),
  dispose(){abort.abort();if(ctx)void ctx.close()}};
}
