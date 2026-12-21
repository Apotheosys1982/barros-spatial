import {catSwimDraft} from './waterline.js';
import {advanceSwimPhase,swimSpeedFactor} from './swim-stroke.js';

const clamp=(value,lo,hi)=>Math.max(lo,Math.min(value,hi));
const approach=(value,target,step)=>value+clamp(target-value,-step,step);
const snap=.055;

export const catProfile={
  body:{radius:.145,height:.59,eyeHeight:.47,crouchHeight:.34,crouchEyeHeight:.255,
    walkSpeed:3.85,sprintSpeed:7.1,crouchSpeed:1.75,acceleration:17,deceleration:24,
    jumpSpeed:7.15,groundSnap:.23,stepHeight:.34,maxSlopeDegrees:65,airControl:.56},
  effects:{walkingBob:.012,runningBob:.029,sway:.015,walkStride:.64,sprintStride:1.35,
    crouchStride:.5,landingCompression:.062},
  thirdPerson:{distance:2.65,targetHeight:.38,shoulder:.29,obstructionRadius:.11},
};

export function createCatTraversal(world,body,{climbing=true}={}) {
  let grip=null, assist=null, overhang=0;
  const waterDraft=climbing?catSwimDraft:.35;
  function step(state,input,dx,dz,dt,horizontal,setGait) {
    const [x,y,z]=state.position;
    if(input.crouch || (assist&&dx*assist.nx+dz*assist.nz>.36)){
      assist=grip=null;
    }
    if(assist&&!grip){
      const ax=-assist.nx,az=-assist.nz;
      const atWall=world.climbGrip(x,y,z,state.height,body.radius,ax,az,.43);
      if(atWall?.id===assist.id){
        grip=atWall;
        assist.phase='climb';
        state.climbDistance=0;
        overhang=0;
      }else if(assist.elapsed<.52){
        assist.elapsed+=dt;
        state.position=horizontal(x,y,z,ax*dt*2.2,az*dt*2.2);
        state.velocity=[ax*2.2,0,az*2.2];
        state.yaw=Math.atan2(assist.nx,assist.nz);
        setGait('walk',state.grounded);
        return true;
      }else assist=null;
    }
    if(climbing&&!assist){
      const into=grip && dx*grip.nx+dz*grip.nz<-.18;
      if(!input.ascend || (!dx&&!dz)) grip=null;
      else if(!into){
        grip=world.climbGrip(x,y,z,state.height,body.radius,dx,dz,.423);
        if(grip){state.climbDistance=0;overhang=0;}
      }
    }
    if(grip) {
      const crest=grip.top+snap;
      const phase=(state.climbDistance??0)/.47*Math.PI*2;
      const speed=(input.sprint?3.55:2.55)*(.76+.28*Math.cos(phase-.92));
      let nextY=Math.min(crest,y+dt*speed);
      state.climbYaw=Math.atan2(grip.nx,grip.nz);
      const clear=(px,py,pz)=>!world.contacts(px,py,pz,state.height,body.radius).length;
      const reach=dt*2.45;
      let nx=x,nz=z;
      // Rise outside the shell. At an overhang, back away in small steps
      // until there's clearance instead of letting the wall push the body
      // across the slab in one collision-resolution step.
      if(!clear(x,nextY,z)){
        nextY=y;
        const ox=x+grip.nx*reach,oz=z+grip.nz*reach;
        if(overhang+reach>1.20||!clear(ox,y,oz)){
          grip=assist=null;
          state.climbYaw=null;
          state.climbMantle=0;
          return false;
        }
        overhang+=reach;
        nx=ox;nz=oz;
      } else if(nextY<crest-.16){
        const ix=x-grip.nx*reach,iz=z-grip.nz*reach;
        if(clear(ix,nextY,iz)){
          nx=ix;nz=iz;
          overhang=Math.max(0,overhang-reach);
        }
      }
      state.position=[nx,nextY,nz];
      state.climbDistance=(state.climbDistance??0)+nextY-y;
      state.climbMantle=1-clamp((crest-nextY)/.45,0,1);
      state.velocity=[0,0,0];
      if(assist)state.yaw=state.climbYaw;
      state.crouched=false;
      const wasGrounded=state.grounded;
      state.grounded=false;
      setGait('climb',wasGrounded);
      if(nextY>=crest) {
        // Carry the cat inwards over the ledge with its feet clear of the collision top.
        state.velocity[0]=-grip.nx*3.1;
        state.velocity[2]=-grip.nz*3.1;
        grip=assist=null;
      }
      return true;
    }
    state.climbYaw=null;
    state.climbMantle=0;
    const surface=world.waterAt(x,z);
    if(surface===null||(state.gait!=='swim'&&y>surface+.045))return false;
    const floor=world.floor(x,z,y+body.stepHeight,body.radius*.94);
    // Submerged treads never count as walking surfaces. A dry coping or
    // stair landing can take over once the swimmer can stand on it.
    if(floor>=surface+.055&&floor<=y+body.stepHeight)return false;

    let speed=input.crouch?.72:input.sprint?3.05:1.86;
    if(climbing){
      const effort=Math.min(1,Math.hypot(dx,dz))*(input.crouch?.28:input.sprint?1:.73);
      if(state.gait!=='swim')state.swimPhase=0;
      state.swimEffort=approach(state.swimEffort??0,effort,dt*4);
      state.swimPhase=advanceSwimPhase(state.swimPhase??0,dt,state.swimEffort);
      speed*=swimSpeedFactor(state.swimPhase);
    }
    const acceleration=climbing?5.6:8.5;
    state.velocity[0]=approach(state.velocity[0],dx*speed,dt*acceleration);
    state.velocity[2]=approach(state.velocity[2],dz*speed,dt*acceleration);
    const floating=surface-waterDraft;
    const [nx,clearY,nz]=horizontal(x,Math.max(y,floating),z,state.velocity[0]*dt,state.velocity[2]*dt,true);
    const minimum=world.floor(nx,nz,clearY+.008,body.radius*.94);
    const ny=Math.max(minimum,approach(clearY,floating,dt*2.6));
    if(Math.hypot(state.velocity[0],state.velocity[2])>.04)
      state.yaw=Math.atan2(-state.velocity[0],-state.velocity[2]);
    state.position=[nx,ny,nz];
    state.velocity[1]=(ny-y)/dt;
    const wasGrounded=state.grounded;
    state.grounded=false;
    state.crouched=false;
    setGait('swim',wasGrounded);
    return true;
  }
  return {
    step,waterDraft,hasCatBody:climbing, get active(){return Boolean(assist);},
    begin(target){if(!climbing||assist||grip||!target)return false;assist={...target,elapsed:0};return true;},
    reset(){grip=assist=null;overhang=0;}
  };
}
