import * as T from 'three';
import {makeSpritz} from './party-art.js';
import {disposeTree} from './resources.js';

export const balloonColors=['#558dff','#ff4542','#ffda35','#63e637','#b771ff','#ff8622','#ff7bc0','#0be8ec'];
const clamp=T.MathUtils.clamp, PI=Math.PI, up=new T.Vector3(0,1,0);
const vec=(a)=>new T.Vector3().fromArray(a);

function controls(launch,next,stop,signal){
  if(typeof document==='undefined')return;
  const host=document.getElementById('world')||document.body;
  const ui=document.createElement('div');ui.id='splash-club';ui.hidden=true;
  ui.innerHTML=`<style>
   #splash-club {position:absolute;z-index:6;max-width:calc(100% - 16px);top:max(14px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));padding:8px 10px 9px;border:2px solid #f6f0ff;border-radius:18px;box-shadow:0 4px 0 #21194380;background:linear-gradient(135deg,#423381f7,#373269f7);color:#fffcee;font:700 13px system-ui;pointer-events:auto;}
   #splash-club [data-line] {display:flex;justify-content:space-between;gap:5px;align-items:center;white-space:nowrap}
   #splash-club b {font-size:14px;letter-spacing:-.03em}
   #splash-club output {color:#ffe466;font-weight:900}
   #splash-club button {font:800 13px system-ui;border:none;color:#392966;border-radius:10px;background:#e8deff;padding:7px 13px;min-height:40px;cursor:pointer;touch-action:manipulation}
   #splash-club button:first-child {background:#ffe35e;min-width:122px}
   #splash-club button:active {transform:translateY(1px)}
   #splash-club [data-beat] {height:6px;border-radius:6px;margin:7px 0 9px;background:linear-gradient(90deg,#a493d5 31%,#71e9ce 31% 69%,#a493d5 69%);position:relative}
   #splash-club i {position:absolute;top:50%;width:10px;height:12px;transform:translate(-50%,-50%);background:#fff;border-radius:5px;box-shadow:0 1px 3px #23204e}
   #world.in-pause #splash-club,#world.at-title #splash-club,#world:has(#splash-club:not([hidden])) :is(#nearby-interaction,#hud-camera,#chase,#aim,#hunter-waypoints){visibility:hidden}
   @media(max-width:580px){#splash-club{top:unset;bottom:max(70px,env(safe-area-inset-bottom))}#splash-club button{padding:5px 9px;min-height:44px}}
  </style>
  <div data-line><b>Water Balloon Party</b><output>0 pts</output></div>
  <div data-beat><i></i></div>
  <div data-line><button title="Splash in the mint zone · F or Space">Splash · F</button><button title="Change partner · Tab">Next</button><button title="Back to flight">Leave</button></div>`;
  host.appendChild(ui);
  const buttons=ui.querySelectorAll('button'),score=ui.querySelector('output'),meter=ui.querySelector('i');
  for(const [i,fn] of [launch,next,stop].entries()){
    buttons[i].type='button';
    buttons[i].onclick=()=>{fn();buttons[i].blur();};
  }
  const active=()=>!ui.hidden&&!host.classList.contains('in-pause')&&!host.classList.contains('at-title');
  const onKey=e=>{
    if(!active()||e.altKey||e.metaKey||e.ctrlKey||e.target.matches?.('input,select,textarea'))return;
    const fn={KeyF:launch,Space:launch,Tab:next}[e.code];
    if(!fn)return;
    e.stopImmediatePropagation();e.preventDefault();
    if(!e.repeat)fn();
  };
  window.addEventListener('keydown',onKey,{capture:true,signal});
  signal?.addEventListener('abort',()=>ui.remove(),{once:true});
  return {ui,show(beat,points,text){
    meter.style.left=(50+beat*47)+'%';
    if(score.textContent!==points+' pts')score.textContent=points+' pts';
    if(buttons[0].textContent!==text)buttons[0].textContent=text;
  },dispose(){ui.remove();window.removeEventListener('keydown',onKey,true);}};
}

export function createParty({scene,terrain,camera,solids,signal,sound=()=>{},random=Math.random}){
  let active=false,clock=0,points=0,launches=0,hits=0,paint=-1,swatch=0;
  let current=null,ball=null,splatter=null,art=null,flash='',flashTime=0,refresh=0,targets=[],fringe=null;
  const anchor=new T.Vector3(),look=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),dir=new T.Vector3();
  const previous=new T.Quaternion(),startCamera=new T.Vector3(),desired=new T.Vector3(),right=new T.Vector3();
  const display=controls(launch,next,stop,signal);
  const palette=[];
  const beat=()=>Math.sin(clock*3.75);
  function color(){
    paint=paint<0?Math.floor(random()*8):(paint+1+Math.floor(random()*7))%8;
    swatch=balloonColors[paint];
    palette.push(swatch);if(palette.length>16)palette.shift();
  }
  function eligible(position,birdState){
    const [x,y,z]=position;
    return (birdState?.state??birdState)==='perched'&&y-terrain.heightAt(x,z)>1.4&&
      (!birdState?.velocity||Math.hypot(...birdState.velocity)<.45);
  }
  function start(position,birdState){
    if(active||!eligible(position,birdState))return false;
    if(scene&&!art)art=makeSpritz(scene);
    anchor.fromArray(position);
    previous.copy(camera.quaternion);startCamera.copy(camera.position);
    look.set(0,0,-1).applyQuaternion(previous);look.y=0;
    if(look.lengthSq()<.0001)look.set(0,0,-1);
    look.normalize();dir.copy(look);
    points=hits=launches=clock=refresh=flashTime=0;
    palette.length=0;
    current=ball=splatter=fringe=null;
    active=true;color();
    if(art)art.root.visible=true;
    if(display)display.ui.hidden=false;
    sound('party',position);
    return true;
  }
  function stop(){
    if(!active)return false;
    if(display)display.ui.hidden=true;
    if(art)art.root.visible=false;
    active=false;current=ball=splatter=null;targets=[];
    return true;
  }
  const clear=(a,b,r=.08)=>(solids?.obstruct(a.toArray(),b.toArray(),r)??1);
  function options(friends){
    const over=anchor.clone().addScaledVector(up,.41);
    const choices=[];
    for(const f of friends){
      if(!f||f.willing===false||!f.position)continue;
      const end=vec(f.position).addScaledVector(up,.24);
      const offset=end.clone().sub(over);
      const d=offset.length();
      if(d<1.5||d>23||end.y>anchor.y+.95)continue;
      if(clear(over,end,.04)<.965)continue;
      choices.push({id:f.id,weight:d+4*(1-look.dot(offset.normalize()))});
    }
    choices.sort((a,b)=>a.weight-b.weight);
    targets=choices.map(c=>c.id);
    // A floating hoop game is always available even when friends wander off.
    if(!fringe){
      let best=-Infinity;
      for(let j=0;j<16;j++){
        const candidate=look.clone().applyAxisAngle(up,j*PI/8);
        const end=anchor.clone().addScaledVector(candidate,7.4);
        end.y=Math.max(terrain.heightAt(end.x,end.z)+.7,anchor.y-3.7);
        if(clear(over,end,.12)<.35)end.y=anchor.y+.6;
        const amount=clear(over,end,.12);
        const rank=amount+.15*look.dot(candidate);
        if(rank>best){
          best=rank;fringe=over.clone().lerp(end,amount*.87);
        }
      }
    }
    targets.push(null);
    if(!targets.includes(current)||!clock)current=targets[0];
  }
  function next(){
    if(!active||ball||!targets.length)return false;
    current=targets[(targets.indexOf(current)+1)%targets.length];
    sound('party',anchor.toArray());
    return true;
  }
  function launch(){
    if(!active||ball||!fringe||clock<.12)return false;
    const distance=anchor.distanceTo(aim),offset=beat();
    const start=anchor.clone().addScaledVector(up,.34).addScaledVector(right,.345).addScaledVector(dir,.08);
    const end=aim.clone().addScaledVector(right,Math.abs(offset)<=.40?0:offset*1.8);
    ball={start,end,time:0,id:current,color:swatch,duration:.42+distance*.036,peak:.46+distance*.072,bonus:Math.abs(offset)<.14};
    launches++;sound('party',start.toArray());return true;
  }
  function step(dt,participants=[]){
    if(!active)return;
    dt=clamp(dt,0,.1);
    if(!fringe||refresh<=0){
      options(participants);refresh=.48;
    }
    refresh-=dt;clock+=dt;flashTime-=dt;
    let partner=current!=null?participants.find(p=>p.id===current&&p.willing!==false):null;
    if(!partner)current=null;
    if(partner)aim.fromArray(partner.position).addScaledVector(up,.24);
    else aim.copy(fringe);
    const friendDir=desired.copy(aim).sub(anchor);friendDir.y=0;
    if(friendDir.lengthSq()>.0001){
      friendDir.normalize();
      const angle=Math.atan2(dir.x*friendDir.z-dir.z*friendDir.x,dir.dot(friendDir));
      dir.applyAxisAngle(up,-angle*(1-Math.exp(-dt*8)));
    }
    right.crossVectors(dir,up).normalize();
    const over=anchor.clone().addScaledVector(up,.32);
    const tilt=clamp((anchor.y-aim.y)/Math.max(1,anchor.distanceTo(aim))*1.35,0,1);
    eye.copy(anchor).addScaledVector(dir,-2.28+1.18*tilt).addScaledVector(up,1.16+1.29*tilt).addScaledVector(right,.79+.53*tilt);
    const sweep=clear(over,eye,.12);
    if(sweep<.5){
      const top=anchor.clone().addScaledVector(up,1.52).addScaledVector(dir,-.33);
      eye.lerpVectors(over,top,clear(over,top,.11));
    }else eye.lerp(over,1-sweep);
    const t=clamp(clock/.38,0,1),a=t*t*(3-2*t);
    camera.position.lerpVectors(startCamera,eye,a);
    camera.position.lerp(over,1-clear(over,camera.position,.09));
    const focus=anchor.clone().addScaledVector(dir,1.2);
    focus.y+=.17+clamp((aim.y-anchor.y)/Math.max(1,aim.distanceTo(anchor)),-.9,.6)*1.18;
    camera.lookAt(focus);
    camera.quaternion.slerp(previous,1-a);
    const launchAt=anchor.clone().addScaledVector(up,.34).addScaledVector(right,.345).addScaledVector(dir,.08);
    let present=launchAt;
    if(splatter){splatter.age+=dt;if(splatter.age>.66)splatter=null;}
    if(ball){
      const old=ball.last??ball.start;
      ball.time+=dt;
      let q=Math.min(1,ball.time/ball.duration);
      present=ball.start.clone().lerp(ball.end,q);
      present.y+=4*q*(1-q)*ball.peak;
      const f=clear(old,present,.04);
      if(f<1){present.lerp(old,1-f);q=1;}
      ball.last=present;
      if(q===1){
        const hit=ball.id===current&&present.distanceTo(aim)<.81;
        if(hit){
          const award=(partner?10:5)*(ball.bonus?2:1);
          points+=award;hits++;flash='+'+award+'  •  '+(ball.bonus?'Perfect!':'Splash!');
          partner?.react?.();
          sound('score',present.toArray());
        }else flash='Try again';
        sound('splash',present.toArray());
        flashTime=.77;splatter={age:0,position:present.clone(),color:swatch};
        ball=null;color();present=launchAt;
      }
    }
    art?.frame({clock,launchAt,aim,dir,present,swatch,splatter,ball,partner,beat:beat()});
    display?.show(beat(),points,ball?'In the air…':flashTime>0?flash:'Splash on mint');
  }
  return {eligible,start,stop,step,next,launch,get active(){return active;},
    snapshot:()=>({active,clock,points,hits,launches,swatch,palette:palette.slice(),airborne:!!ball,splash:!!splatter,partner:current,options:targets.slice(),beat:beat(),aim:aim.toArray()}),
    dispose(){stop();display?.dispose();if(art){art.root.removeFromParent();disposeTree(art.root);}}
  };
}
