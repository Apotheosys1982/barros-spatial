import {Group,MathUtils,Vector3} from 'three';
import {createPlayer} from '../../MotionForge/player.js';
import {catProfile,createCatTraversal} from '../../MotionForge/cat-traversal.js';
import {createCatRig,disposeCatRig} from './cat-rig.js';

export const matchPoints={rabbit:100,squirrel:150,bird:250};
const duration=60;
const directions=[0,.6,-.6,1.2,-1.2,1.9,-1.9];
export function createHunter(scene,settings,solids,spawn,coat,name,speed=6.35){
  const actor=new Group();
  const config=structuredClone(settings);
  for(const [section,values] of Object.entries(catProfile))Object.assign(config[section],values);
  config.spawn.position=spawn.slice();
  config.body.walkSpeed=3.4;config.body.sprintSpeed=speed;
  const rival=createPlayer(config,solids);
  rival.setTraversal(createCatTraversal(solids,config.body));
  const rig=createCatRig(coat);
  actor.name=name;
  actor.add(rig.root);scene.add(actor);
  actor.position.set(...rival.state.position);
  const head=rig.root.getObjectByName('Head'),headPosition=new Vector3();
  let wet=0,rest=0;let think=0,target=null,turn=0,attack=null,cooldown=0;
  function advance(dt,animals,reserved=null){
    const body=rival.state,[x,y,z]=body.position;
    rest=Math.max(0,rest-dt)
    if(body.gait==='swim'){wet+=dt;if(wet>4.2)rest=coat==='classic'?28:20}
    else wet=0
    think-=dt;
    cooldown=Math.max(0,cooldown-dt);
    const live=animals.filter(a=>a.state!=='respawning'&&a.state!=='sheltered'&&!a.protected&&(!rest||a.id==="player"||solids.waterAt(a.position[0],a.position[2])==null));
    if(!attack&&(think<=0||!live.some(a=>a.id===target))){
      const rank=a=>Math.hypot(a.position[0]-x,a.position[2]-z)+Math.abs(a.position[1]-y)*4
        -(a.species==='bird'?1.2:0)+(a.id===reserved?10:0)+(a.id==='player'?1.5:0);
      target=live.reduce((best,a)=>!best||rank(a)<rank(best)?a:best,null)?.id;
      think=.25;
    }
    const prey=live.find(a=>a.id===target);
    if(!attack&&prey&&!cooldown&&body.grounded){
      const [ax,ay,az]=prey.position;
      const distance=Math.hypot(ax-x,az-z);
      if(distance<2.22&&ay-y<2.05&&ay-y>-.90&&
        solids.obstruct([x,y+.28,z],[ax,ay+.18,az],.07)>.94){
        attack={time:0,heading:Math.atan2(x-ax,z-az),lift:MathUtils.clamp((ay-y)*2.5+2.08,1.75,5.6),
          speed:MathUtils.clamp(distance*4.25,1.2,8.5),launched:false};
      }
    }
    if(wet>4.2){
      attack=null; target=null; rival.advance(dt,{yaw:x>0?-Math.PI/2:Math.PI/2,forward:1})
    }else if(attack){
      attack.time+=dt;
      if(prey){
        const next=Math.atan2(x-prey.position[0],z-prey.position[2]);
        const correction=Math.atan2(Math.sin(next-attack.heading),Math.cos(next-attack.heading));
        attack.heading+=MathUtils.clamp(correction,-dt*5,dt*5);
      }
      if(attack.time<.095){
        body.yaw=attack.heading;
        rival.advance(dt,{yaw:attack.heading,crouch:true});
      }else{
        if(!attack.launched){
          body.crouched=false;
          attack.launched=rival.launch(attack.heading,attack.speed,attack.lift);
        }
        rival.advance(dt,{yaw:attack.heading,pursuit:attack.time<.32&&prey?
          {heading:attack.heading,speed:attack.speed*.79}:null});
      }
      if(attack.time>=.46){attack=null;cooldown=.21;}
    }else if(prey){
      const [ax,,az]=prey.position;
      const distance=Math.hypot(ax-x,az-z);
      let yaw=Math.atan2(x-ax,z-az),steer=false;
      const origin=[x,y+.23,z];
      for(const offset of directions){
        const angle=yaw+offset;
        const goal=[x-Math.sin(angle)*.91,y+.23,z-Math.cos(angle)*.91];
        if(solids.obstruct(origin,goal,.12)>.89&&(solids.waterAt(goal[0],goal[2])==null||solids.waterAt(ax,az)!==null)){
          turn=angle;steer=true;break;
        }
      }
      yaw=steer?turn:yaw+.84;
      rival.advance(dt,{yaw,forward:steer?1:.35,sprint:distance>.48});
    }else rival.advance(dt,{});
    actor.position.set(...body.position);
    actor.rotation.y=body.yaw;
    const phase=attack?.time??0;
    const pawPhase=attack?.launched?MathUtils.clamp((phase-.095)/.31,0,1):0;
    rig.pose({...body,pouncing:Boolean(attack?.launched&&!body.grounded),behavior:{
      load:attack&&phase<.095?phase/.095:0,
      reach:attack?.launched?Math.sin(Math.PI*pawPhase)*.56:0,
      swipe:pawPhase,
    }},dt);
  }
  const striking=()=>Boolean(attack?.launched&&attack.time>=.145&&attack.time<=.335);
  function hit(id,at){
    if(!striking()||id!==target)return false;
    const [x,y,z]=rival.state.position,[tx,ty,tz]=at;
    const dx=tx-x,dz=tz-z,range=Math.hypot(dx,dz);
    const forward=-Math.sin(attack.heading)*dx-Math.cos(attack.heading)*dz;
    return forward>-.16&&Math.hypot(range/1.13,(ty-y)/1.18)<1&&
      solids.obstruct([x,y+.27,z],[tx,ty+.19,tz],.026)>.91;
  }
  return {advance,hit,
    waypoint(){head.getWorldPosition(headPosition);headPosition.y+=.28;return headPosition;},
    get striking(){return striking();},get swipe(){return attack?.launched?attack.time:0;},
    get swimming(){return rival.state.gait==='swim';},get target(){return target;},get position(){return rival.state.position;},
    dispose(){actor.removeFromParent();disposeCatRig(rig.root);}};

}

export function createVersus(scene,settings,solids){
  let rival=null,state='idle',left=0,player=0,opponent=0,catches=[0,0];
  function stop(){rival?.dispose();rival=null;state='idle';left=0;}
  function start(position,coat){
    stop();
    rival=createHunter(scene,settings,solids,[position[0]+2.25,position[1],position[2]+.35],
      coat==='classic'?'lynx':'classic','Rival cat');
    state='countdown';left=3;player=opponent=0;catches=[0,0];
  }
  function advance(dt,animals,paused){
    if(paused||!rival||state==='finished')return;
    left=Math.max(0,left-dt);
    if(left===0){if(state==='countdown'){state='running';left=duration;}else state='finished';}
    if(state==='running')rival.advance(dt,animals);
  }
  return {start,stop,advance,
    get hunter(){return state==='running'?rival.position:null;},
    get strikeHunter(){return state==='running'?{id:'rival',position:rival.position,hit:rival.hit,swimming:rival.swimming}:null;},
    get active(){return state!=='idle';},
    award({species,hunter}){
      if(state!=='running')return;
      const points=matchPoints[species]??0;
      if(hunter==='rival'){opponent+=points;catches[1]++;}else{player+=points;catches[0]++;}
      return points;
    },
    snapshot:()=>({state,left,player,opponent,catches:[...catches],rival:rival?.position.slice()??null,target:rival?.target??null})
  };
}
