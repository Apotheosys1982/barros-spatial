import * as T from 'three';
import {sportsMotion,courtHeight} from './sports-motion.js';
import {buildCourt} from './sports-art.js';

export function makeSports(model,base,family){
  const local=new T.Vector3(),point=new T.Vector3();
  const logic=sportsMotion(family,(kind,x,y,z,message)=>{
    if(api.onEvent){
      point.set(x,base+courtHeight+y,z);
      api.onEvent(kind,model.localToWorld(point).toArray(),message);
    }
  });
  const render=buildCourt(model,base,logic,family);
  const api={
    base,family,onEvent:null,
    context(pos,yaw){
      if(!pos)return logic.context(null);
      model.worldToLocal(local.fromArray(pos));local.y-=base;
      return logic.context(local,yaw-model.parent.rotation.y);
    },
    use:logic.use,
    update(dt){
      const tier=api.budget?.tier||0
      if(api.budget&&dt>0){
        dt=api.budget.advance(dt,tier,tier<2?0:1/15)
        if(!dt)return
      }
      logic.tick(dt,!api.hidden);
      for(const member of family)if(!member.away)member.actor.position.y+=base;
      if(!api.hidden)render(dt);
    },
    stats(){
      const s=logic.stats();
      for(const b of s.balls)b.position[1]+=base;
      return s;
    },
  };
  return api;
}
