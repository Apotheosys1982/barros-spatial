const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const mix=(a,b,alpha)=>a+(b-a)*alpha;
const alpha=(rate,dt)=>1-Math.exp(-rate*dt);

export function createCameraEffects(config,player,preferReducedMotion=false) {
  const settings={intensity:config.effects.intensity,fov:config.look.fov,
    reducedMotion:preferReducedMotion,enabled:true,sprintFov:config.effects.sprintFovEnabled};
  let bob=0, lateral=0, roll=0, landing=0, eye=config.body.eyeHeight, fov=settings.fov;
  player.events.addEventListener('land',event=>{
    landing=-config.effects.landingCompression*clamp(event.detail.speed/6,0,1);
  });
  player.events.addEventListener('reset',()=>{
    bob=lateral=roll=landing=0;
    eye=config.body.eyeHeight;
    fov=settings.fov;
  });
  return {
    settings,
    update(dt,input) {
      const body=player.state,gait=body.gait, configEffects=config.effects;
      const enabled=settings.enabled&&!settings.reducedMotion;
      const weight=enabled?settings.intensity:0;
      const moving=body.grounded&&['walk','sprint','crouch-walk'].includes(gait);
      const speedScale=clamp(Math.hypot(body.velocity[0],body.velocity[2])/config.body.walkSpeed,0,1);
      const amplitude=(gait==='sprint'?configEffects.runningBob:configEffects.walkingBob)*speedScale;
      const nextBob=moving?Math.cos(body.gaitPhase*2)*amplitude*weight:0;
      const sway=moving?(Math.sin(body.gaitPhase)*.014+input.strafe*configEffects.sway*.54)*weight:0;
      const blend=alpha(configEffects.recovery,dt);
      bob=enabled?mix(bob,nextBob,blend):0;
      lateral=enabled?mix(lateral,sway,blend):0;
      roll=enabled?mix(roll,-input.strafe*configEffects.rollDegrees*Math.PI/180*weight*(moving?1:0),blend):0;
      landing=enabled?mix(landing,0,blend):0;
      const stance=clamp((body.height-config.body.crouchHeight)/(config.body.height-config.body.crouchHeight),0,1);
      eye=mix(eye,mix(config.body.crouchEyeHeight,config.body.eyeHeight,stance),alpha(17,dt));
      eye=Math.min(eye,body.height-.035);
      fov=mix(fov,settings.fov+(enabled&&settings.sprintFov&&gait==='sprint'?
        config.look.sprintFov-config.look.fov:0),alpha(9,dt));
      return {eye,bob,lateral,roll,landing:landing*weight,fov};
    }
  };
}
