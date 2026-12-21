// Cat targeting is separate from contact scoring. Only physical proximity in
// Wildlife can award a catch, even if a pounce was launched with a lock.
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function createCatChase(player,solids) {
  let target=null,leap=null,windup=null,sideTime=0;
  const body=player.state;
  function choose(animals,yaw){
    if(!body.grounded||body.crouched) return null;
    const [x,y,z]=body.position;
    let best=null,priority=Infinity;
    for(const a of animals){
      if(a.state==='respawning') continue;
      const [ax,ay,az]=a.position,dx=ax-x,dz=az-z;
      const range=Math.hypot(dx,dz);
      if(range>4.15||Math.abs(ay-y)>1.2) continue;
      const angle=Math.abs(turn(yaw,Math.atan2(-dx,-dz)));
      if(angle>(range<1.4?1.24:.91)) continue;
      const rank=range+angle*1.75-(a.id===target?.id ? 0.36:0);
      if(rank>=priority) continue;
      if(solids.obstruct([x,y+.39,z],[ax,ay+.25,az],.055)<1)continue;
      priority=rank;
      best={...a,range};
    }
    return best;
  }
  function step(dt,input,yaw,follow,animals){
    // Steering changes heading only once. Feeding camera-relative strafe
    // back into yaw every frame would spin the chase camera endlessly.
    if(follow){
      sideTime=input.strafe&&!input.forward?sideTime+dt:0;
      if(input.strafe&&(input.forward||sideTime>.27)){
        yaw-=input.strafe*dt*(input.sprint?2.52:3.18);
        if(!input.forward) input.forward=1;
        input.strafe=0;
      }
    }else sideTime=0;
    target=choose(animals,yaw);
    if(!windup&&!leap&&target&&input.jump&&!input.crouch)
      windup={id:target.id,elapsed:0};
    if(windup){
      const quarry=animals.find(a=>a.id===windup.id&&a.state!=='respawning');
      input.jump=input.ascend=false;
      if(!quarry||!body.grounded||input.crouch) windup=null;
      else {
        windup.elapsed+=dt;
        const [x,,z]=body.position;
        const [ax,,az]=quarry.position;
        const heading=Math.atan2(x-ax,z-az);
        const range=Math.hypot(x-ax,z-az);
        if(follow) yaw=heading;
        if(windup.elapsed>=.145){
          if(range<5.1&&solids.obstruct([x,body.position[1]+.39,z],
            [ax,quarry.position[1]+.25,az],.055)>=1){
            const speed=Math.min(13.3,6+range*1.8);
            if(player.launch(heading,speed,4.55))
              leap={id:quarry.id,species:quarry.species,elapsed:0,speed,heading};
          }
          windup=null;
        } else {
          input.forward=input.strafe=0;
          target=null;
        }
      }
    }
    if(leap){
      leap.elapsed+=dt;
      const a=animals.find(a=>a.id===leap.id&&a.state!=='respawning');
      if(a){
        const [x,,z]=body.position, [ax,,az]=a.position;
        const change=turn(leap.heading,Math.atan2(x-ax,z-az));
        leap.heading+=Math.max(-dt*4.75,Math.min(dt*4.75,change));
      }
      // Brake after contact. Momentum carries the paws into the burst.
      if(follow) yaw=leap.heading;
      input.jump=input.ascend=false;
      input.pursuit={heading:leap.heading,speed:a?leap.speed:1.5};
    }
    player.advance(dt,{...input,yaw});
    if(leap&&(body.grounded||body.gait!=='airborne'||leap.elapsed>.75)) leap=null;
    if(follow){
      if(body.climbYaw!=null) yaw=body.climbYaw;
      body.yaw=yaw;
    }
    body.pouncing=Boolean(leap);
    return yaw;
  }
  return {step,get target(){return target;},get preparing(){return windup?Math.max(.02,windup.elapsed/.145):0;},get leap(){return leap;},
    clear(){sideTime=0;target=leap=windup=null;body.pouncing=false;}};
}
