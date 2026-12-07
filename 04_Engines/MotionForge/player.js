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
  const emit=(type,detail={})=>events.dispatchEvent(new CustomEvent(type,{detail}));

  function recover(position=spawn.position) {
    const [width,depth]=world.size;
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
        const y=world.floor(x,z,world.heightAt(x,z)+body.stepHeight,body.radius*.94);
        if(world.contacts(x,y,z,body.height,body.radius).length) continue;
        state.position=[x,y,z];
        state.velocity=[0,0,0];
        state.height=body.height;
        state.grounded=true;
        state.crouched=false;
        state.gait='idle';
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

  function horizontal(x,y,z,dx,dz) {
    const [width,depth]=world.size;
    if(state.grounded){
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
    for(let iteration=0;iteration<4;iteration++){
      const hits=world.contacts(nextX,y,nextZ,state.height,body.radius);
      if(!hits.length) break;
      const hit=hits.reduce((a,b)=>a.depth>b.depth?a:b);
      const rise=hit.top-y;
      if(state.grounded&&rise>0&&rise<=body.stepHeight&&!world.contacts(nextX,hit.top,nextZ,state.height,body.radius).length){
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
    if(world.contacts(nextX,y,nextZ,state.height,body.radius).length) return [x,y,z];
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
    if(newHeight<=state.height || !world.contacts(oldX,oldY,oldZ,newHeight,body.radius).length) state.height=newHeight;
    state.crouched=Boolean(input.crouch)||state.height<body.height-.04;
    const sprint=Boolean(input.sprint)&&!state.crouched;
    const desiredSpeed=state.crouched?body.crouchSpeed:sprint?body.sprintSpeed:body.walkSpeed;
    const yaw=input.yaw??state.yaw;
    const forward=clamp(input.forward??0,-1,1), strafe=clamp(input.strafe??0,-1,1);
    const inputLength=Math.max(1,Math.hypot(forward,strafe));
    const dx=(Math.cos(yaw)*strafe-Math.sin(yaw)*forward)/inputLength;
    const dz=(-Math.sin(yaw)*strafe-Math.cos(yaw)*forward)/inputLength;
    const rate=((forward||strafe)?body.acceleration:body.deceleration)*(state.grounded?1:body.airControl);
    const deltaX=dx*desiredSpeed-state.velocity[0], deltaZ=dz*desiredSpeed-state.velocity[2];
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
    const floor=world.floor(x,z,Math.max(y,nextY)+EPS,body.radius*.98);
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
    if(supported!==wasGrounded) emit('grounded',{grounded:supported});
    state.grounded=supported;
    state.position=[x,nextY,z];
    const distance=Math.hypot(x-oldX,z-oldZ);
    const moving=distance/tick>.09;
    const gait=!supported?'airborne':state.crouched?(moving?'crouch-walk':'crouch'):moving?(sprint?'sprint':'walk'):'idle';
    if(gait!==state.gait) emit('gait',{gait,previous:state.gait});
    state.gait=gait;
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
    state,events,reset,recover,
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
