import * as T from 'three';
import {makeSpritz} from './party-art.js';
import {disposeTree} from './resources.js';

export const balloonColors=['#558dff','#ff4542','#ffda35','#63e637','#b771ff','#ff8622','#ff7bc0','#0be8ec'];
const clamp=T.MathUtils.clamp, PI=Math.PI, up=new T.Vector3(0,1,0);
const vec=(a)=>new T.Vector3().fromArray(a);

function controls(launch,next,stop,signal,canvas,steer){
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
   #party-pop{position:absolute;pointer-events:none;z-index:5;font:1000 21px/1 system-ui;color:#fff38b;text-shadow:0 2px 0 #31234a,0 0 4px #31234a;white-space:nowrap}
   #party-pop b{display:inline-block;transform:rotate(11deg);font-size:28px;color:white;margin-right:2px}
   #world.in-pause #party-pop,#world:not(.in-party) #party-pop{display:none}
   #party-sight{display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:17px;height:17px;pointer-events:none;border:2px solid #ffffffe0;box-shadow:0 0 3px #251c42,inset 0 0 3px #251c42;border-radius:50%;z-index:4}
   #world.in-party:not(.in-pause):not(.at-title) #party-sight{display:grid;place-items:center}
   #party-sight span{width:4px;height:4px;background:white;border-radius:50%}
   #party-sight.locked{border-color:#7bffcf}
   #splash-club [data-lock]{color:#88ffe0}
   #splash-club footer{font:600 11px system-ui;margin-top:6px}
   #splash-club .tap,#splash-club .callout,#splash-club.captured [data-actions]{display:none}
   #splash-club.captured .callout{display:block;color:#ffe472;text-align:center}
   #splash-club.captured{pointer-events:none}
   #splash-club.captured footer{font-size:12px;line-height:1.5}
   @media(pointer:coarse){#splash-club .tap{display:block}#splash-club .keys{display:none}}
  </style>
  <div data-line><b>Water Balloon Party</b><output>0 pts</output></div>
  <div data-line><span data-lock></span><small>Mint ×2</small></div>
  <div data-beat><i></i></div>
  <div class="callout"></div><div data-line data-actions><button title="Splash in the mint zone · F or Space">Splash · F</button><button title="Change partner · Tab">Next</button><button title="Back to flight">Leave</button></div>
  <footer class="keys">Mouse or WASD to aim<br>Click or Space to splash · Esc to leave</footer>
  <footer class="tap">Drag to aim · Tap to splash</footer>`;
  host.appendChild(ui);
  const buttons=ui.querySelectorAll('button'),score=ui.querySelector('output'),meter=ui.querySelector('i');
  for(const [i,fn] of [launch,next,stop].entries()){
    buttons[i].type='button';
    buttons[i].onclick=()=>{fn();buttons[i].blur();};
  }
  const active=()=>!ui.hidden&&!host.classList.contains('in-pause')&&!host.classList.contains('at-title');
  const sight=document.createElement('div');
  sight.id='party-sight';
  sight.innerHTML='<span></span>';
  const pop=document.createElement('div');
  pop.id='party-pop';pop.hidden=true;
  pop.innerHTML='<b>!</b><span></span>';
  host.append(sight,pop);
  const callout=ui.querySelector('.callout'),status=ui.querySelector('[data-lock]'),keys=new Set();
  let finger=null,locked=false;
  const handlers=new AbortController();
  const listen=(node,event,fn)=>node.addEventListener(event,fn,{capture:true,signal:handlers.signal});
  const block=e=>{e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()};
  const directions=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'];
  listen(window,'keydown',e=>{
    if(!active()||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.code==="KeyM")reset();
    const fn={Escape:stop,KeyF:launch,Space:launch,Enter:launch,KeyE:launch,Tab:next}[e.code];
    if(fn||directions.includes(e.code)){
      block(e);
      if(!e.repeat){if(fn)fn();else keys.add(e.code)}
    }
  });
  listen(window,'keyup',e=>keys.delete(e.code));
  function reset(){keys.clear();finger=null}
  listen(window,'blur',reset);
  listen(document,'pointerlockchange',()=>{
    if(ui.hidden)return;
    const captured=document.pointerLockElement===canvas;
    if(locked&&!captured&&active())stop();
    locked=captured;
  });
  if(canvas){
    listen(window,'pointerdown',e=>{
      if(!active()||e.target!==canvas)return;
      block(e);
      if(e.pointerType==='mouse'){
        if(e.button===0)launch();
      }else if(!finger){
        finger={id:e.pointerId,x:e.clientX,y:e.clientY,travel:0};
        canvas.setPointerCapture(e.pointerId);
      }
    });
    listen(window,'pointermove',e=>{
      if(!active())return;
      if(e.pointerType==='mouse'&&(e.target===canvas||locked)){
        block(e);steer(e.movementX*.0039,-e.movementY*.0036);
      }else if(finger?.id===e.pointerId){
        block(e);
        const x=e.clientX-finger.x,y=e.clientY-finger.y;
        finger.travel+=Math.hypot(x,y);finger.x=e.clientX;finger.y=e.clientY;
        if(finger.travel>6)steer(x*.007,-y*.006);
      }
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(window,type,e=>{
      if(!active())return;
      if(finger?.id===e.pointerId){
        block(e);
        if(type==='pointerup'&&finger.travel<=6)launch();
        finger=null;
      }else if(e.target===canvas&&e.pointerType==='mouse')block(e);
    });
  }
  function dispose(){handlers.abort();ui.remove();sight.remove();pop.remove();host.classList.remove('in-party')}
  signal?.addEventListener('abort',dispose,{once:true});
  return {open(show){
    reset();pop.hidden=true;ui.hidden=!show;host.classList.toggle('in-party',show);
    if(!canvas)return;
    locked=document.pointerLockElement===canvas;
    if(!show){if(locked)document.exitPointerLock();return}
    canvas.focus({preventScroll:true});
    if(!locked&&matchMedia('(pointer:fine)').matches&&canvas.requestPointerLock){
      try{canvas.requestPointerLock()?.then(()=>{
        if(ui.hidden&&document.pointerLockElement===canvas)document.exitPointerLock();
      }).catch(()=>{})}catch{}
    }
  },poll(dt){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    steer((held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'))*dt*1.8,
      (held('KeyW','ArrowUp')-held('KeyS','ArrowDown'))*dt*1.15);
  },reaction(s,cam){
    if(!s?.award){pop.hidden=true;return}
    cam.updateMatrixWorld();
    const u=s.age/.66,p=s.position.clone().project(cam);
    pop.hidden=p.z<0||p.z>1||Math.abs(p.x)>.97||Math.abs(p.y)>.97;
    if(pop.hidden)return;
    pop.lastChild.textContent='+'+s.award;
    pop.style.left=(50+50*p.x)+'%';pop.style.top=(50-50*p.y)+'%';
    pop.style.transform='translate(-50%,'+(-55-26*u)+'px) scale('+(1+.3*Math.sin(Math.min(1,u*3)*PI))+')';
    pop.style.opacity=clamp((1-u)*4,0,1);
  },show(beat,points,text,tag){
    ui.classList.toggle('captured',locked);
    const message=text.startsWith('Splash')?'':text;
    if(callout.textContent!==message)callout.textContent=message;
    meter.style.left=(50+beat*47)+'%';
    if(score.textContent!==points+' pts')score.textContent=points+' pts';
    if(buttons[0].textContent!==text)buttons[0].textContent=text;
    const label=tag?'Locked · '+tag:'Free aim';
    if(status.textContent!==label)status.textContent=label;
    sight.classList.toggle('locked',!!tag);
  },dispose};
}
export function createParty({scene,terrain,camera,solids,signal,canvas,onMode=()=>{},sound=()=>{},random=Math.random}){
  let active=false,clock=0,points=0,launches=0,hits=0,paint=-1,swatch=0;
  let current=null,ball=null,splatter=null,art=null,flash='',flashTime=0,refresh=0,targets=[],fringe=null;
  const anchor=new T.Vector3(),look=new T.Vector3(),eye=new T.Vector3(),aim=new T.Vector3(),dir=new T.Vector3();
  const previous=new T.Quaternion(),startCamera=new T.Vector3(),desired=new T.Vector3(),right=new T.Vector3();
  let yaw=0,pitch=0,quiet=0,locked=false,draw=null,lastHit=null;
  const pivot=new T.Vector3(),heading=new T.Vector3();
  const display=controls(launch,next,stop,signal,canvas,steer);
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
    // Roof guards intersect at their centre lines. Keep wild perches independent.
    if(solids&&Math.abs(position[1]-7.0415)<.12&&position[0]>=-7.15&&position[0]<=4.1&&position[2]>=-2.8&&position[2]<=5.5){
      anchor.set(position[0]<-1.4?-6.985:3.895,7.0415,position[2]<1.37?-2.575:5.315);
    }
    pivot.copy(anchor).addScaledVector(up,.34);
    previous.copy(camera.quaternion);startCamera.copy(camera.position);
    look.set(0,0,-1).applyQuaternion(previous);look.y=0;
    if(look.lengthSq()<.0001)look.set(0,0,-1);
    look.normalize();dir.copy(look);
    points=hits=launches=clock=refresh=flashTime=0;
    palette.length=0;
    current=ball=splatter=fringe=null;
    active=true;color();
    if(art)art.root.visible=true;
    locked=false;quiet=0;draw=lastHit=null;
    yaw=Math.atan2(look.x,-look.z);pitch=-.55;
    onMode(true);display?.open(true);
    sound('party',position);
    return true;
  }
  function stop(){
    if(!active)return false;
    participants=[];display?.open(false);onMode(false);locked=false;draw=null;
    if(art)art.root.visible=false;
    active=false;current=ball=splatter=null;targets=[];
    return true;
  }
  const clear=(a,b,r=.08)=>(solids?.obstruct(a.toArray(),b.toArray(),r)??1);
  const loft=d=>Math.max(1.35,.50+d*.069);
  function options(friends){
    const over=anchor.clone().addScaledVector(up,.41);
    const choices=[];
    for(const f of friends){
      if(!f||f.willing===false||!f.position)continue;
      const end=vec(f.position).addScaledVector(up,.24);
      const offset=end.clone().sub(over);
      const d=offset.length();
      if(d<1.5||d>23||end.y>anchor.y+.95)continue;
      // Test the arc above the rail, particularly for animals close to the foot of the house.
      const rise=pivot.clone().lerp(end,.21).addScaledVector(up,.21*.79*4*loft(d));
      if(clear(pivot,rise,.04)<1||clear(rise,end,.04)<.965)continue;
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
    
  }
  let participants=[];
  function point(id){
    if(id===null)return fringe;
    const p=participants.find(f=>f.id===id&&f.willing!==false);
    return p?vec(p.position).addScaledVector(up,.24):null;
  }
  function steer(dx,dy){
    if(!active||(!dx&&!dy))return;
    yaw+=dx;pitch=clamp(pitch+dy,-1.45,.36);quiet=0;
  }
  function orient(){
    dir.set(Math.sin(yaw),0,-Math.cos(yaw));
    heading.copy(dir).multiplyScalar(Math.cos(pitch));heading.y=Math.sin(pitch);
  }
  function track(p,amount){
    const v=desired.copy(p).sub(pivot);
    const da=Math.atan2(v.x,-v.z)-yaw;
    yaw+=Math.atan2(Math.sin(da),Math.cos(da))*amount;
    pitch+=(Math.atan2(v.y,Math.hypot(v.x,v.z))-pitch)*amount;
    orient();
  }
  function select(id){
    const p=point(id);
    if(!p)return false;
    current=id;locked=true;aim.copy(p);track(p,1);
    return true;
  }
  function next(){
    if(!active||!targets.length)return false;
    const i=locked?targets.indexOf(current):-1;
    for(let j=1;j<=targets.length;j++)if(select(targets[(i+j)%targets.length])){
      sound('party',anchor.toArray());return true;
    }
    return false;
  }
  function acquire(dt){
    orient();
    // Stay on a moving friend until the player steers away or a closer one crosses the sight.
    let best=-Infinity,winner;
    for(const id of targets){
      const p=point(id);if(!p)continue;
      const same=locked&&id===current;
      const alignment=heading.dot(desired.copy(p).sub(pivot).normalize());
      if(alignment<Math.cos(same?.226:.142))continue;
      const score=alignment+(same?.001:0);
      if(score>best){best=score;winner=id}
    }
    locked=winner!==undefined;
    current=winner??null;
    if(locked){
      aim.copy(point(current));
      if(quiet>.12)track(aim,1-Math.exp(-dt*12));
    }else{
      const distance=clamp((pivot.y-terrain.heightAt(pivot.x,pivot.z))/Math.max(.01,-heading.y),1.5,23);
      aim.copy(pivot).addScaledVector(heading,distance);
      for(let n=0;n<3&&heading.y<-.05;n++){
        const d=clamp((pivot.y-terrain.heightAt(aim.x,aim.z))/-heading.y,1.5,23);
        aim.copy(pivot).addScaledVector(heading,d);
      }
    }
  }
  function launch(){
    if(!active||draw||ball||!fringe||clock<.12)return false;
    acquire(0);
    draw={time:0,id:current,locked,end:aim.clone(),bonus:Math.abs(beat())<=.40};
    launches++;return true;
  }
  function step(dt,friends=[]){
    if(!active)return;
    participants=friends;
    dt=clamp(dt,0,.1);
    if(!fringe||refresh<=0){options(participants);refresh=.14}
    if(!clock)select(targets.find(id=>{
      if(id===null)return false;
      const p=point(id);return p&&Math.hypot(p.x-pivot.x,p.z-pivot.z)>2.5
    })??targets[0]);
    refresh-=dt;clock+=dt;flashTime-=dt;quiet+=dt;
    display?.poll(dt);
    acquire(dt);
    const partner=locked&&current!==null?participants.find(f=>f.id===current):null;
    right.crossVectors(dir,up).normalize();
    const vertical=desired.crossVectors(right,heading);
    eye.copy(pivot).addScaledVector(heading,-1.72).addScaledVector(vertical,.565);
    eye.lerp(pivot,1-clear(pivot,eye,.09));
    const t=clamp(clock/.34,0,1),a=t*t*(3-2*t);
    camera.position.lerpVectors(startCamera,eye,a);
    camera.position.lerp(pivot,1-clear(pivot,camera.position,.09));
    camera.lookAt(desired.copy(pivot).addScaledVector(heading,locked?pivot.distanceTo(aim):10));
    camera.quaternion.slerp(previous,1-a);
    let present=pivot,pull=0;
    if(splatter){splatter.age+=dt;if(splatter.age>.66)splatter=null;}
    if(draw){
      draw.time+=dt;
      const u=clamp(draw.time/.215,0,1);
      pull=u*u*(3-2*u)*(1-clamp((draw.time-.215)/.075,0,1));
      if(draw.time>=.29){
        const distance=pivot.distanceTo(draw.end);
        ball={...draw,time:0,start:pivot.clone(),duration:.34+distance*.033,peak:loft(distance)};
        draw=null;sound('party',pivot.toArray());
      }
    }
    if(ball){
      const old=ball.last??ball.start;
      ball.time+=dt;
      let q=Math.min(1,ball.time/ball.duration);
      // Resolve the original lock independently of later camera movements.
      const recipient=ball.locked?point(ball.id):null;
      if(recipient)ball.end.copy(recipient);
      present=ball.start.clone().lerp(ball.end,q);
      present.y+=4*q*(1-q)*ball.peak;
      const f=clear(old,present,.04);
      if(f<1){present.lerp(old,1-f);q=1;}
      ball.last=present;
      if(q===1){
        const hit=participants.find(p=>p.willing!==false&&(!ball.locked||p.id===ball.id)&&
          present.distanceTo(vec(p.position).addScaledVector(up,.24))<.77);
        const hoop=(!ball.locked||ball.id===null)&&present.distanceTo(fringe)<.62;
        if(hit||hoop){
          const award=(hit?10:5)*(ball.bonus?2:1);
          points+=award;hits++;flash='+'+award+'  •  '+(ball.bonus?'Perfect!':'Splash!');
          lastHit={id:hit?.id??null,award,position:present.toArray(),clock};
          hit?.react?.(anchor.toArray());
          if(hit&&current===hit.id){locked=false;current=null}
          refresh=0;sound('score',present.toArray());
        }else flash='Try again';
        sound('splash',present.toArray());
        flashTime=.85;splatter={age:0,position:present.clone(),color:swatch,award:hit?lastHit.award:0};
        ball=null;color();present=pivot;
      }
    }
    art?.frame({clock,launchAt:pivot,aim:partner?aim:fringe,dir,present,swatch,splatter,ball,partner,beat:beat(),pull});
    display?.reaction(splatter,camera);
    display?.show(beat(),points,draw?'Pulling…':ball?'In the air…':flashTime>0?flash:'Splash · F',
      locked?(partner?.label||partner?.id||'Hoop'):'');
  }
  return {eligible,start,stop,step,next,launch,steer,get active(){return active;},
    snapshot:()=>({active,clock,points,hits,launches,swatch,palette:palette.slice(),airborne:!!ball,splash:!!splatter,
      drawing:!!draw,locked,lastHit,yaw,pitch,anchor:anchor.toArray(),partner:current,options:targets.slice(),beat:beat(),aim:aim.toArray()}),
    dispose(){stop();display?.dispose();if(art){art.root.removeFromParent();disposeTree(art.root);}}
  };
}
