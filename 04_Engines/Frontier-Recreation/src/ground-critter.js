import {Vector3,MathUtils} from 'three';
import {createPlayableCritter} from './wildlife.js';

export function createGroundCritter(solids,initial,species){
  const rig=createPlayableCritter(species),root=rig.root;
  const position=new Vector3(),velocity=new Vector3(),next=new Vector3();
  const squirrel=species==='squirrel';
  let grounded=true,time=0,climb=null,route=null,swimming=false;
  function reset(location=initial){
    const [x,y,z]=location;
    position.set(x,Math.max(y,solids.heightAt(x,z))+.018,z);
    velocity.set(0,0,0);grounded=true;climb=null;route=null;swimming=false;
    root.position.copy(position);
  }
  reset();
  function animate(dt,yaw,gripping){
    root.position.copy(position);
    root.rotation.y=yaw+Math.PI;
    rig.swimming=swimming;
    rig.speed=gripping?3:Math.hypot(velocity.x,velocity.z);
    rig.animate(dt,time);
    if(gripping)rig.body.rotation.x=-1.25;
  }
  function step(dt,input,yaw){
    time+=dt;
    if(route){
      const point=route.points[0];
      next.fromArray(point).sub(position);
      const distance=next.length(),speed=2.8;
      const vertical=Math.abs(next.y)>Math.hypot(next.x,next.z)*1.35;
      const heading=vertical?route.aim:Math.atan2(-next.x,-next.z);
      if(distance<=speed*dt){position.set(...point);route.points.shift();if(!route.points.length)route=null;}
      else position.addScaledVector(next,speed*dt/distance);
      animate(dt,heading,vertical);
      grounded=!route;
      return;
    }
    const f=input.forward,s=input.strafe,d=Math.max(1,Math.hypot(f,s));
    const speed=swimming?(input.sprint?2.85:1.95):input.sprint?(squirrel?6.40:7):squirrel?4.15:4.6;
    velocity.x=MathUtils.damp(velocity.x,(-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed/d,11,dt);
    velocity.z=MathUtils.damp(velocity.z,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed/d,11,dt);
    if(squirrel&&input.ascend&&!climb){
      const heading=Math.hypot(f,s)>.05?Math.atan2(-velocity.x,-velocity.z):yaw;
      const grip=solids.climbNearby(...position,.28,.12,heading);
      if(grip?.id.startsWith('habitat/tree')||grip?.id.match(/^terrain-object\/(fir|aspen)\//))climb=grip;
    }
    if(climb&&input.ascend){
      const height=Math.min(climb.top+.035,position.y+dt*3.25),delta=height-position.y;
      position.y=height;grounded=false;velocity.y=0;
      const tx=position.x-climb.nx*dt*2.2,tz=position.z-climb.nz*dt*2.2;
      if(height<climb.top-.18&&!solids.contacts(tx,height,tz,.32,.13).length){
        position.x=tx;position.z=tz;
      }
      if(delta<=.0001)climb=null;
      else if(height>=climb.top+.02){
        position.x-=climb.nx*.30;position.z-=climb.nz*.30;climb=null;grounded=true;
      }
    }else{
      climb=null;
      if(input.jump&&(grounded||swimming)){velocity.y=swimming?2.7:squirrel?4.7:5.6;grounded=false;swimming=false;}
      for(let t=dt;t>0;t-=.015){
        const h=Math.min(t,.015);
        for(const axis of ['x','z']){
          next.copy(position);next[axis]+=velocity[axis]*h;
          const half=solids.size[axis==='x'?0:1]/2-.43;
          next[axis]=MathUtils.clamp(next[axis],-half,half);
          const reach=grounded||swimming?.19:.02;
          const floor=solids.floor(next.x,next.z,position.y+reach,.12);
          if(grounded||swimming)next.y=Math.max(next.y,floor+.016);
          if(!solids.contacts(next.x,next.y,next.z,.32,.12).length&&floor-position.y<.22)position.copy(next);
          else velocity[axis]=0;
        }
        const surface=solids.waterAt(position.x,position.z);
        const floor=solids.floor(position.x,position.z,position.y+.045,.112)+.018;
        if(surface!==null&&position.y<=surface+.04&&floor<surface+.045&&velocity.y<=0){
          swimming=true;grounded=false;velocity.y=0;
          position.y=Math.max(surface-.125,floor);
          continue;
        }
        swimming=false;
        velocity.y-=18.5*h;
        const y=position.y+velocity.y*h;
        if(y<=floor){position.y=floor;velocity.y=0;grounded=true;}
        else if(!solids.contacts(position.x,y,position.z,.32,.10).length){position.y=y;grounded=false;}
        else velocity.y=0;
      }
    }
    animate(dt,climb?Math.atan2(climb.nx,climb.nz):yaw,Boolean(climb));
  }
  return {root,position,reset,step,feed(){},startRoute(path){
    if(route||!squirrel)return false;
    route={points:path.points.map(point=>point.slice()),aim:path.aim};
    velocity.set(0,0,0);
    climb=null;
    return true;
  },snapshot:()=>({position:position.toArray(),state:route?'traversing':climb?'climbing':swimming?'swimming':grounded?'grounded':'hopping',velocity:velocity.toArray()})};
}
