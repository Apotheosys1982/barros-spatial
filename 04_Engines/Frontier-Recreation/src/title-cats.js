import * as T from 'three';
import {createCatRig} from './cat-rig.js';
import {catSwimDraft} from '../../MotionForge/waterline.js';
import {advanceSwimPhase,swimSpeedFactor} from '../../MotionForge/swim-stroke.js';

// Routes loop around the front lawn and cross the back of the pool.
const courses=[
  [[-1.1,6.2],[2.7,6.1],[6.7,3.5],[6.9,-3.4],[6.7,-10.8],[3.4,-13.2],
   [-1.7,-13.4],[-6.7,-11.75],[-7.2,-5.3],[-11.2,-1.1],[-11.5,4.7],[-6.7,7.7]],
  [[1.5,6.7],[-2.5,6.5],[-6,7.9],[-11.6,5.3],[-11.75,-.9],[-8.8,-4.2],
   [-6.9,-8.1],[-6.8,-12.4],[-1,-14.1],[5.7,-13.5],[7.45,-8.7],[7.25,-1.7],[5.4,4.2]],
];
const skipWater=points=>new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(Math.abs(z-1)<5&&x>4?4.9:x,0,z< -11?Math.min(z,-16):z)),true)
const vector=new T.Vector3(), look=new T.Vector3();

export function createTitleCats(scene,heightAt,waterAt){
  const group=new T.Group();
  group.name='Title cats';
  const cats=['lynx','classic'].map((coat,i)=>{
    const rig=createCatRig(coat);
    const path=new T.CatmullRomCurve3(courses[i].map(([x,z])=>new T.Vector3(Math.abs(z-1)<5&&x>4?4.9:x,0,z)),true);
    path.arcLengthDivisions=400;
    const display=new T.Group();
    display.name=coat;
    display.add(rig.root);
    const shadow=new T.Mesh(new T.CircleGeometry(.31,20).rotateX(-Math.PI/2),
      new T.MeshBasicMaterial({color:'#133a32',opacity:.27,transparent:true,depthWrite:false}));
    shadow.position.y=.012;
    shadow.scale.set(1.15,1,1.7);
    display.add(shadow);
    group.add(display);
    const length=path.getLength();
    return {dry:skipWater(courses[i]),lap:0,wet:path,coat,rig,path,display,shadow,heading:0,scale:1,swimming:false,length,
      distance:i*.048*length,swimPhase:0,speed:0};
  });
  scene.add(group);
  group.visible=false;
  let previous=null;

  function show(time,coat){
    const dt=previous===null?0:Math.min(.10,Math.max(0,time-previous));
    const poseDt=previous===null?1:dt;
    previous=time;
    group.visible=true;
    cats.forEach((cat,i)=>{
      if(cat.swimming)cat.swimPhase=advanceSwimPhase(cat.swimPhase,dt,.8);
      const landSpeed=(i===0?3.7:3.4)+.88*Math.cos(time*.79+i);
      const speed=cat.swimming?2.75*swimSpeedFactor(cat.swimPhase):landSpeed;
      cat.speed=T.MathUtils.damp(cat.speed,speed,8,poseDt);
      cat.distance+=cat.speed*dt;
      if(cat.distance>=cat.length){
        cat.distance-=cat.length; cat.lap++;
        cat.path=cat.lap%3===0?cat.wet:cat.dry;cat.length=cat.path.getLength()
      }
      const progress=cat.distance/cat.length;
      cat.path.getPointAt(progress,vector);
      cat.path.getTangentAt(progress,look);
      const heading=Math.atan2(-look.x,-look.z);
      cat.heading+=Math.atan2(Math.sin(heading-cat.heading),Math.cos(heading-cat.heading))*(1-Math.exp(-poseDt*14));
      const selected=(coat==='classic')===Boolean(i);
      cat.scale=T.MathUtils.damp(cat.scale,selected?1.27:1.14,12,poseDt);
      cat.rig.root.scale.setScalar(cat.scale);
      const water=waterAt(vector.x,vector.z);
      if(!cat.swimming&&water!==null)cat.swimPhase=0;
      cat.swimming=water!==null;
      const y=cat.swimming?water-catSwimDraft*cat.scale:heightAt(vector.x,vector.z)+.014;
      cat.display.position.set(vector.x,y,vector.z);
      cat.display.rotation.y=cat.heading;
      cat.shadow.visible=!cat.swimming;
      cat.rig.pose({gait:cat.swimming?'swim':cat.speed>3.55?'sprint':'walk',yaw:cat.heading,
        velocity:[look.x*cat.speed,0,look.z*cat.speed],swimPhase:cat.swimPhase,swimEffort:.8},poseDt);
    });
    return cats;
  }
  return {
    show,
    get actors(){return group.visible?cats.map(({coat,display,swimming})=>({coat,position:display.position.toArray(),swimming})):[];},
    hide(){group.visible=false;previous=null;},
  };
}
