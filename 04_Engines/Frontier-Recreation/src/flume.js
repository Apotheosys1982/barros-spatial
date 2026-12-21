import * as T from 'three';
const up=new T.Vector3(0,1,0),ease=t=>T.MathUtils.smoothstep(t,0,1);
export function flumeRide(curve,water,splash){
 const length=curve.getLength(),mouth=curve.getPointAt(0),outlet=curve.getPointAt(1);
 const ride={id:'tube-slide',label:'Seaglass tube slide',action:'Ride',
  nearby([x,y,z]){return Math.abs(x-mouth.x)<.71&&Math.abs(y-6.04)<.19&&z>mouth.z&&z<-.46},
  create(position,camera,reduced){
   const start=camera.position.clone(),q=camera.quaternion.clone(),initial=camera.fov;
   const p=new T.Vector3(...position),origin=p.clone(),rot=new T.Quaternion(),mat=new T.Matrix4();
   const out=curve.getTangentAt(1),airVelocity=new T.Vector3(),end=new T.Vector3();
   let elapsed=0,s=0,v=1.55,air=0,impact=false,recovery=0,bank=0,phase='EntryAlignment',acc=0;
   const step=1/120;
   function tick(){
    elapsed+=step;
    if(elapsed<.72)return;
    if(s<length){
     const t=curve.getTangentAt(s/length),next=curve.getTangentAt(Math.min(1,(s+.23)/length));
     const bend=t.z*next.x-t.x*next.z;
     v=T.MathUtils.clamp(v+step*(1.25-9.81*t.y-(.063+.18*Math.abs(bend))*v*v),1.5,7.1);
     bank=T.MathUtils.damp(bank,T.MathUtils.clamp(1.8*bend,-.17,.17),8,step);
     s=Math.min(length,s+v*step);
     phase=s<.85?'SlideEntry':s<length-.95?'EnclosedTraversal':'ExitTransition';
     airVelocity.copy(out).multiplyScalar(v);
    }else if(!impact){
     phase='AirbornePoolEntry';air+=step;
     end.copy(outlet).addScaledVector(airVelocity,air);end.y-=4.905*air*air;
     if(end.y<=water){
      impact=true;phase='WaterImpact';end.y=water;splash(end.clone(),1.78);
     }
    }else{recovery+=step;phase='SwimmingRecovery'}
   }
   return {id:ride.id,label:ride.label,get progress(){return s/length},get phase(){return phase},get speed(){return v},
    advance(dt,skip){
     acc+=dt;while(acc+1e-10>=step||(skip&&recovery<.36)){tick();acc-=step}
     const k=ease(elapsed/.72),dir=curve.getTangentAt(Math.min(1,(s+.22)/length));
     if(air){
      p.copy(end);
      dir.copy(airVelocity);dir.y-=9.81*air;dir.normalize();
      if(impact){dir.y*=1-ease(recovery/.35);dir.normalize();p.y+=.1*ease(recovery/.35)}
     }else if(k<1)p.copy(start).lerp(mouth,k);
     else p.copy(curve.getPointAt(s/length));
     const view=p.clone();
     if(!reduced&&s>0&&!air)view.y+=.018*Math.sin(s*3.6);
     if(impact&&!reduced)view.y-=.06*Math.sin(Math.PI*ease(recovery/.32));
     mat.lookAt(p,p.clone().add(dir),up);rot.setFromRotationMatrix(mat);
     if(!reduced)rot.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),bank*(1-ease(air/.35))));
     if(k<1){rot.slerpQuaternions(q,rot.clone(),k);p.copy(origin).lerp(mouth,k)}
     return {p,camera:view,rotation:rot,yaw:Math.atan2(-dir.x,-dir.z),fov:T.MathUtils.lerp(initial,reduced?70:72+v*1.65,k*(1-ease(recovery/.35))),gait:impact?'swim':'airborne',flip:0,roll:0,done:recovery>=.35,splash:impact};
    }};
  }};
 return ride;
}
