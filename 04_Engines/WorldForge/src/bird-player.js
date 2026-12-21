import * as T from 'three';
import {createPlayableCritter} from './wildlife.js';

const ease=(rate,dt)=>1-Math.exp(-rate*dt);
export function createBirdPlayer(solids,initial){
  const bird=createPlayableCritter();
  const {root}=bird;
  const position=new T.Vector3(),velocity=new T.Vector3(),desired=new T.Vector3();
  let route=null,launch=null,state='perched',time=0,peck=0;
  const ground=(x,y,z)=>solids.floor(x,z,y+.05,.15);
  function reset(location=initial){
    const [x,y,z]=location;
    launch=route=null;position.set(x,y>solids.heightAt(x,z)+.28?y:ground(x,solids.heightAt(x,z)+.2,z)+.016,z);
    root.position.copy(position);
    velocity.set(0,0,0);state='perched';peck=0;
  }
  reset();
  function step(dt,controls,yaw,pitch){
    time+=dt;
    if(!route&&launch){
      if(controls.ascend){route=[launch];launch=null;}
      else if(controls.forward||controls.strafe)launch=null;
    }
    if(route){
      const delta=desired.fromArray(route[0]).sub(position),d=delta.length();
      const speed=Math.min(5,1.2+3*d);
      if(d<=speed*dt){position.fromArray(route.shift());if(!route.length)route=null;}
      else position.addScaledVector(delta,speed*dt/d);
      state=route?'traversing':'perched';
      root.position.copy(position);
      if(Math.hypot(delta.x,delta.z)>.01)root.rotation.y=Math.atan2(delta.x,delta.z);
      bird.swimming=false;bird.altitude=route?.4:0;bird.speed=route?speed:0;bird.animate(dt,time);
      return;
    }
    const forward=controls.forward,strafe=controls.strafe;
    if(controls.ascend){state='flying';peck=0;}
    const swimming=state==='swimming';
    const airborne=state!=='perched'&&!swimming;
    const speed=airborne?(controls.sprint?12:7.2):swimming?(controls.sprint?3.1:1.95):1.45;
    const moving=Math.hypot(forward,strafe)>0;
    const landing=airborne&&!controls.ascend&&(controls.crouch||!moving);
    const push=forward;
    const horizontal=Math.max(1,Math.hypot(push,strafe));
    desired.set((-Math.sin(yaw)*push+Math.cos(yaw)*strafe)*speed/horizontal,
      airborne?(controls.ascend?4.0:controls.crouch?-4.8:moving?Math.sin(pitch)*2.65-.35:-1.65):0,
      (-Math.cos(yaw)*push-Math.sin(yaw)*strafe)*speed/horizontal);
    if(landing&&controls.crouch){desired.x*=.27;desired.z*=.27;}
    velocity.lerp(desired,ease(landing?14:airborne?5.4:12,dt));
    for(let t=dt;t>0;t-=.016){
      const step=Math.min(t,.016);
      for(const axis of ['x','z','y']){
        if(axis==='y'&&!airborne&&!swimming)continue;
        const next=position.clone();
        next[axis]+=velocity[axis]*step;
        next.x=T.MathUtils.clamp(next.x,-solids.size[0]/2+.5,solids.size[0]/2-.5);
        next.z=T.MathUtils.clamp(next.z,-solids.size[1]/2+.5,solids.size[1]/2-.5);
        next.y=Math.min(43,next.y);
        const shore=ground(next.x,position.y+(swimming?.17:0),next.z)+.016;
        const surface=solids.waterAt(next.x,next.z);
        const afloat=surface!==null&&shore<surface+.04;
        const support=afloat?Math.max(surface-.10,shore):shore;
        if((landing&&next.y-support<.28&&velocity.y<=0)||next.y<=support||(!airborne&&next.y-support<=.18)){
          next.y=support;
          if(!controls.ascend&&velocity.y<=0){state=afloat?'swimming':'perched';velocity.y=0;if(landing)velocity.set(0,0,0);}
        }else if(!airborne)state='gliding';
        if(!solids.contacts(next.x,next.y,next.z,.32,.11).length)position.copy(next);
        else velocity[axis]=0;
      }
    }
    if(state!=='perched'&&state!=='swimming')state=controls.ascend?'flapping':controls.crouch?'diving':'gliding';
    peck=Math.max(0,peck-dt);
    root.position.copy(position);
    root.rotation.y=yaw+Math.PI;
    bird.speed=Math.hypot(velocity.x,velocity.z);
    bird.state=peck>0?'foraging':'alert';
    bird.swimming=state==='swimming';
    bird.altitude=state==='perched'||bird.swimming?0:.4;
    bird.animate(dt,time);
    if(state==='gliding'||state==='diving'){
      bird.appendages.forEach((wing,i)=>{wing.rotation.y=(i?1:-1)*.18;wing.rotation.z=(i?1:-1)*.10;});
      bird.body.rotation.x=(state==='diving'?.45:-pitch*.38);
    }
    if(peck>0)bird.head.rotation.x=.9*Math.sin(Math.PI*(1-peck/.55));
  }
  return {root,position,reset,step,startRoute(path){
    if(route)return false;
    launch=path.launch;route=path.points.slice();velocity.set(0,0,0);peck=0;return true;
  },feed(){
    if(state==='perched'&&peck===0)peck=.55;
  },snapshot:()=>({state,peck,position:position.toArray(),velocity:velocity.toArray()})};
}
