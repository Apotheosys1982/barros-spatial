import {catSwimDraft} from './waterline.js';
const radians=degree=>degree*Math.PI/180;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const approach=(from,to,delta)=>from+clamp(to-from,-delta,delta);
const EPS=1e-7;

export function createPlayer(config,world) {
  const body=config.body, tick=1/config.simulation.hz, spawn=config.spawn;
  if(!(tick>0)||!Number.isFinite(tick)) throw new Error('A finite positive simulation rate is required.');
  const state={
    position:[0,0,0], velocity:[0,0,0], yaw:0, height:body.height,
    grounded:true, crouched:false, gait:'idle', duration:0, ticks:0,
    groundDistance:0, gaitPhase:0, landings:0, jumps:0, impacts:0, steps:0,
  };
  const events=new EventTarget();
  let accumulator=0, pendingJump=false;
  let traversal=null;
  const emit=(type,detail={})=>events.dispatchEvent(new CustomEvent(type,{detail}));
  const setGait=(gait,wasGrounded)=>{
    if(wasGrounded!==state.grounded) emit('grounded',{grounded:state.grounded});
    if(gait===state.gait) return;
    const previous=state.gait;
    state.gait=gait;
    if(gait!=='swim')state.swimPhase=state.swimEffort=0;
    emit('gait',{gait,previous});
  };

  function recover(position=spawn.position) {
    const [width,depth]=world.size;
    state.climbYaw=null;
    const candidate=(x,z)=>[
      clamp(x,-width/2+body.edgeInset,width/2-body.edgeInset),
      0,clamp(z,-depth/2+body.edgeInset,depth/2-body.edgeInset),
    ];
    const origin=candidate(Number.isFinite(position[0])?position[0]:spawn.position[0],
      Number.isFinite(position[2])?position[2]:spawn.position[2]);
    for(let ring=0;ring<=16;ring++){
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        const [x,,z]=candidate(origin[0]+ring*.35*Math.cos(angle),origin[2]+ring*.35*Math.sin(angle));
        const terrain=world.heightAt(x,z);
        const surface=world.waterAt?.(x,z)??null;
        const floating=surface!==null&&traversal?.waterDraft!=null;
        const y=Math.max(world.floor(x,z,terrain+body.stepHeight,body.radius*.94),
          floating?surface-traversal.waterDraft:-Infinity);
        if(bodyContacts(x,y,z,body.height,state.yaw).length) continue;
        state.position=[x,y,z];
        state.velocity=[0,0,0];
        state.height=body.height;
        state.grounded=!floating;
        state.crouched=false;
        state.gait=floating?'swim':'idle';
        state.swimPhase=state.swimEffort=0;
        state.climbYaw=null;
        traversal?.reset();
        accumulator=0;
        pendingJump=false;
        return true;
      }
    }
    return false;
  }

  function reset() {
    if(!recover()) throw new Error('No collision-free location near the configured spawn.');
    state.yaw=radians(spawn.yawDegrees);
    state.gaitPhase=0;
    emit('reset');
  }

  function bodyContacts(x,y,z,height=state.height,heading=state.yaw){
    const hits=world.contacts(x,y,z,height,body.radius);
    if(!traversal||traversal.hasCatBody===false||state.climbYaw!=null)return hits;
    const s=-Math.sin(heading),c=-Math.cos(heading);
    const stance=Math.min(1,height/body.height);
    for(const {offset,level,depth,radius} of [
      {offset:.382,level:.223,depth:.300,radius:.158},
      {offset:-.232,level:.13,depth:.32,radius:.143},
    ]){
      const px=x+s*offset,pz=z+c*offset;
      hits.push(...world.upperBodyContacts(px,y+level*stance,pz,Math.max(depth*stance,radius*2),radius));
    }
    return hits;
  }

  function horizontal(x,y,z,dx,dz,stepUp=state.grounded){
    // Fixed-step movement still subdivides fast sweeps for small collision bodies.
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/(body.radius*.48)));
    for(let i=0;i<count;i++) [x,y,z]=moveStep(x,y,z,dx/count,dz/count,stepUp);
    return [x,y,z];
  }

  function moveStep(x,y,z,dx,dz,stepUp) {
    const [width,depth]=world.size;
    if(state.grounded && y<=world.heightAt(x,z)+EPS){
      const gradientX=(world.heightAt(x+.07,z)-world.heightAt(x-.07,z))/.14;
      const gradientZ=(world.heightAt(x,z+.07)-world.heightAt(x,z-.07))/.14;
      const slope=Math.hypot(gradientX,gradientZ);
      const uphill=(dx*gradientX+dz*gradientZ)/Math.max(EPS,slope);
      if(slope>Math.tan(radians(body.maxSlopeDegrees))&&uphill>0){
        dx-=uphill*gradientX/slope;
        dz-=uphill*gradientZ/slope;
      }
    }
    const limit=()=>{
      nextX=clamp(nextX,-width/2+body.edgeInset,width/2-body.edgeInset);
      nextZ=clamp(nextZ,-depth/2+body.edgeInset,depth/2-body.edgeInset);
    };
    let nextX=x+dx,nextZ=z+dz;
    limit();
    if(stepUp){
      const ramp=world.rampSupport?.(nextX,nextZ,body.radius);
      // Evaluate neighboring strips together on a curve. Choosing a single
      // overlap can trap the capsule between two successive elevations.
      if(ramp>y&&ramp-y<=body.stepHeight&&
        !bodyContacts(nextX,ramp,nextZ).length)y=ramp;
    }
    for(let iteration=0;iteration<4;iteration++){
      const hits=bodyContacts(nextX,y,nextZ);
      if(!hits.length) break;
      const hit=hits.reduce((a,b)=>a.depth>b.depth?a:b);
      const rise=hit.top-y;
      if(stepUp&&rise>0&&rise<=body.stepHeight&&!bodyContacts(nextX,hit.top,nextZ).length){
        y=hit.top;
        break;
      }
      nextX+=hit.nx*(hit.depth+EPS);
      nextZ+=hit.nz*(hit.depth+EPS);
      const inward=state.velocity[0]*hit.nx+state.velocity[2]*hit.nz;
      if(inward<0){
        state.velocity[0]-=inward*hit.nx;
        state.velocity[2]-=inward*hit.nz;
      }
      state.impacts++;
      limit();
    }
    if(bodyContacts(nextX,y,nextZ).length) return [x,y,z];
    return [nextX,y,nextZ];
  }

  function integrate(input) {
    state.duration+=tick;
    state.ticks++;
    const [oldX,oldY,oldZ]=state.position;
    if(!state.position.every(Number.isFinite)){
      reset();
      return;
    }
    const desiredHeight=input.crouch?body.crouchHeight:body.height;
    const newHeight=approach(state.height,desiredHeight,body.stanceRate*tick);
    if(newHeight<=state.height || !bodyContacts(oldX,oldY,oldZ,newHeight).length) state.height=newHeight;
    state.crouched=Boolean(input.crouch)||state.height<body.height-.04;
    const sprint=Boolean(input.sprint)&&!state.crouched;
    const desiredSpeed=state.crouched?body.crouchSpeed:sprint?body.sprintSpeed:body.walkSpeed;
    const yaw=input.yaw??state.yaw;
    const forward=clamp(input.forward??0,-1,1), strafe=clamp(input.strafe??0,-1,1);
    const inputLength=Math.max(1,Math.hypot(forward,strafe));
    const dx=(Math.cos(yaw)*strafe-Math.sin(yaw)*forward)/inputLength;
    const dz=(-Math.sin(yaw)*strafe-Math.cos(yaw)*forward)/inputLength;
    if(traversal?.step(state,input,dx,dz,tick,horizontal,setGait)){
      pendingJump=false;
      return;
    }
    // A brief guided jump still runs through the same fixed-step gravity,
    // capsule sweep, floor and ceiling handling as a normal jump.
    const pursuit=!state.grounded&&traversal?input.pursuit:null;
    const rate=pursuit?43:((forward||strafe)?body.acceleration:body.deceleration)*(state.grounded?1:body.airControl);
    const vx=pursuit?-Math.sin(pursuit.heading)*pursuit.speed:dx*desiredSpeed;
    const vz=pursuit?-Math.cos(pursuit.heading)*pursuit.speed:dz*desiredSpeed;
    const deltaX=vx-state.velocity[0], deltaZ=vz-state.velocity[2];
    const ratio=Math.min(1,rate*tick/Math.max(EPS,Math.hypot(deltaX,deltaZ)));
    state.velocity[0]+=deltaX*ratio;
    state.velocity[2]+=deltaZ*ratio;
    if(Math.hypot(state.velocity[0],state.velocity[2])>.04) state.yaw=Math.atan2(-state.velocity[0],-state.velocity[2]);

    const wasGrounded=state.grounded;
    if(pendingJump&&state.grounded&&!state.crouched){
      state.velocity[1]=body.jumpSpeed;
      state.grounded=false;
      state.jumps++;
      emit('jump');
    }
    pendingJump=false;
    const [x,y,z]=horizontal(oldX,oldY,oldZ,state.velocity[0]*tick,state.velocity[2]*tick);
    const rising=state.velocity[1]>0;
    const canSnap=state.grounded&&!rising;
    if(!state.grounded) state.velocity[1]=Math.max(-body.terminalSpeed,state.velocity[1]-body.gravity*tick);
    else state.velocity[1]=0;
    let nextY=y+state.velocity[1]*tick;
    const surfaceRise=canSnap?body.stepHeight:0;
    const floor=world.floor(x,z,Math.max(y,nextY)+EPS,body.radius*.98,surfaceRise);
    if(rising){
      const roof=world.ceiling(x,z,y+state.height,nextY+state.height,body.radius*.98);
      if(Number.isFinite(roof)){
        nextY=roof-state.height-body.ceilingSkin;
        state.velocity[1]=0;
      }
    }
    const supported=(!rising&&nextY<=floor+(canSnap?body.groundSnap:EPS))||nextY<world.heightAt(x,z);
    if(supported){
      if(!wasGrounded){
        state.landings++;
        emit('land',{speed:Math.max(0,-state.velocity[1])});
      }
      nextY=floor;
      state.velocity[1]=0;
    } else if(canSnap){
      state.velocity[1]=-body.gravity*tick;
      nextY+=state.velocity[1]*tick;
    }
    state.grounded=supported;
    state.position=[x,nextY,z];
    const distance=Math.hypot(x-oldX,z-oldZ);
    const moving=distance/tick>.09;
    const gait=!supported?'airborne':state.crouched?(moving?'crouch-walk':'crouch'):moving?(sprint?'sprint':'walk'):'idle';
    setGait(gait,wasGrounded);
    if(supported&&wasGrounded&&moving){
      const effects=config.effects;
      const stride=state.crouched?effects.crouchStride:sprint?effects.sprintStride:effects.walkStride;
      const previous=state.gaitPhase;
      state.groundDistance+=Math.hypot(distance,nextY-oldY);
      state.gaitPhase+=distance/stride*Math.PI*2;
      if(Math.floor(previous/Math.PI)!==Math.floor(state.gaitPhase/Math.PI)){
        state.steps++;
        emit('step',{gait,distance:state.groundDistance});
      }
    }
  }

  reset();
  return {
    state,events,reset,recover,bodyContacts,
    launch(heading,speed,lift){
      if(!traversal||!state.grounded||state.crouched) return false;
      pendingJump=false;
      state.velocity=[-Math.sin(heading)*speed,lift,-Math.cos(heading)*speed];
      state.yaw=heading;
      state.grounded=false;
      state.jumps++;
      setGait('airborne',true);
      emit('jump',{pounce:true});
      return true;
    },
    setTraversal(next){traversal=next;reset();},
    landInWater(x,z,yaw){
      const surface=world.waterAt?.(x,z)??null;
      if(!traversal||surface===null) return false;
      const wasGrounded=state.grounded;
      state.position=[x,surface-(traversal?.waterDraft??catSwimDraft),z];
      state.velocity=[0,0,0];
      state.yaw=yaw;
      state.climbYaw=null;
      state.grounded=false;
      state.crouched=false;
      state.height=body.height;
      accumulator=0;
      pendingJump=false;
      traversal.reset();
      state.swimPhase=state.swimEffort=0;
      setGait('swim',wasGrounded);
      return true;
    },
    advance(seconds,input={}) {
      if(input.jump) pendingJump=true;
      if(!Number.isFinite(seconds)||seconds<0) return;
      accumulator+=Math.min(config.simulation.maxFrameSeconds,seconds);
      while(accumulator+1e-10>=tick){
        integrate(input);
        accumulator-=tick;
      }
    },
    snapshot(){return structuredClone(state);}
  };
}
