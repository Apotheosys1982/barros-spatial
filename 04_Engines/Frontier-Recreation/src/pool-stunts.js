import {catSwimDraft} from '../../MotionForge/waterline.js';
import {chuteColliders} from "./chute-collision.js";
import * as T from 'three';
import {slideEntrance} from './house-layout.js';

const v=(x,y,z)=>new T.Vector3(x,y,z);
const up=v(0,1,0);
const smooth=t=>t*t*(3-2*t);
const clamp=T.MathUtils.clamp;
const approachTime=.40;

function triggerSpace([x,y,z],origin,direction){
  const dx=x-origin.x,dz=z-origin.z;
  return [dx*direction.x+dz*direction.z,dx*-direction.z+dz*direction.x,y-origin.y];
}

function inside(point,bounds){
  return bounds.every(([lo,hi],i)=>point[i]>=lo&&point[i]<=hi);
}

function enters(point,next,bounds){
  if(inside(point,bounds)||next[0]<point[0]-.035) return false;
  let enter=0,exit=1;
  for(const [i,[lo,hi]] of bounds.entries()){
    const delta=next[i]-point[i];
    if(Math.abs(delta)<1e-7){
      if(point[i]<lo||point[i]>hi) return false;
      continue;
    }
    const a=(lo-point[i])/delta,b=(hi-point[i])/delta;
    enter=Math.max(enter,Math.min(a,b));
    exit=Math.min(exit,Math.max(a,b));
    if(enter>exit) return false;
  }
  return true;
}

export function createPoolStunts(site,{terrace=false,onSplash=()=>{}}={}) {
  const {opening:{left,right,far,near},deck,water}=site;
  const centerX=(left+right)/2, width=right-left;
  const root=new T.Group(), slide=new T.Group();
  root.name='Pool stunts';
  slide.name=terrace?'Terrace slide':'Roof slide';
  root.add(slide);
  const metal=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.57,...extra});
  const enamel=metal('#d47238',{side:T.DoubleSide});
  const rail=metal('#f1a857',{metalness:.37});
  const frame=metal('#485c56',{metalness:.40});
  const cedar=metal('#926546');
  const grip=metal('#f4ddb1');
  const boardPaint=metal('#557d77');
  const cube=new T.BoxGeometry(1,1,1);
  const solids=[];

  function mesh(parent,name,geometry,material) {
    const item=new T.Mesh(geometry,material);
    item.name=name;
    item.castShadow=item.receiveShadow=true;
    parent.add(item);
    return item;
  }
  function box(parent,name,xyz,size,material,solid=false) {
    const item=mesh(parent,name,cube,material);
    item.position.fromArray(xyz);
    item.scale.fromArray(size);
    if(solid) solids.push({id:'pool-stunt/'+name,type:'box',climbable:true,
      min:xyz.map((u,i)=>u-size[i]/2),max:xyz.map((u,i)=>u+size[i]/2)});
    return item;
  }
  function pipe(parent,name,from,to,radius,material) {
    const axis=to.clone().sub(from);
    const rod=mesh(parent,name,new T.CylinderGeometry(radius,radius,axis.length(),9),material);
    rod.position.copy(from).addScaledVector(axis,.5);
    rod.quaternion.setFromUnitVectors(up,axis.normalize());
    return rod;
  }

  const slideStart=terrace?v(...slideEntrance).add(v(0,.044,0)):v(1.54,4.33,-2.42);
  const slideEnd=v(centerX-.42,water+.78,near-1.04);
  const turns=terrace?
    [v(1.53,3.15,-4.20),v(1.16,2.71,-4.95),v(centerX+.36,1.72,near+.16)]:
    [v(1.48,4.32,-3.15),v(1.16,3.64,-4.12),v(centerX+.36,2.12,near+.75)];
  const chute=new T.CatmullRomCurve3([slideStart,...turns,v(centerX-.18,water+1.04,near-.28),slideEnd],
    false,'centripetal');
  // The timber threshold ends at the chute mouth and sits above the concrete.
  box(slide,'Slide launch pad',[slideStart.x,slideStart.y-.066,slideStart.z+.29],[1.02,.132,.58],cedar,true);
  for(const sign of [-1,1]){
    const marker=box(slide,'Slide approach chevron',[slideStart.x+sign*.087,slideStart.y+.008,slideStart.z+.32],
      [.192,.012,.035],grip);
    marker.rotation.y=sign*Math.PI/4;
  }
  const leftRail=[],rightRail=[],vertices=[],indices=[];
  const samples=70,bands=8;
  for(let i=0;i<=samples;i++){
    const t=i/samples, p=chute.getPoint(t), tangent=chute.getTangent(t);
    const side=v(-tangent.z,0,tangent.x).normalize();
    const half=.395+Math.sin(t*Math.PI)*.054;
    for(let j=0;j<=bands;j++){
      const u=j/bands*2-1;
      const q=p.clone().addScaledVector(side,half*u);
      // Square off the mouth against the threshold before banking into the turn.
      q.z=T.MathUtils.lerp(p.z,q.z,T.MathUtils.smoothstep(t,0,.09));
      q.y+=.135*Math.pow(Math.abs(u),2.8);
      vertices.push(q.x,q.y,q.z);
      if(j===0) leftRail.push(q);
      if(j===bands) rightRail.push(q);
      if(i===samples||j===bands) continue;
      const a=i*(bands+1)+j,b=a+bands+1;
      indices.push(a,b,a+1,b,b+1,a+1);
    }
  }
  const ribbon=new T.BufferGeometry();
  ribbon.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  ribbon.setIndex(indices);
  ribbon.computeVertexNormals();
  mesh(slide,'Curved slide chute',ribbon,enamel);
  for(const points of [leftRail,rightRail]){
    const path=new T.CatmullRomCurve3(points);
    mesh(slide,'Rolled slide edge',new T.TubeGeometry(path,64,.040,8,false),rail);
  }
  // The support legs stand on the terrace in front of the waterline.
  for(const t of terrace?[.27,.47]:[.47,.67]){
    const p=chute.getPoint(t),axis=chute.getTangent(t);
    const lateral=v(-axis.z,0,axis.x).normalize();
    // Crossbar follows the transverse section. Keep both legs below the bar.
    const hub=p.clone().addScaledVector(up,-.19);
    const end=s=>hub.clone().addScaledVector(lateral,s*.33);
    pipe(slide,'Chute bearer',end(-1),end(1),.046,frame);
    for(const side of [-1,1]){
      const base=hub.clone().addScaledVector(lateral,side*.51).setY(deck);
      pipe(slide,'Slide support',base,end(side),.055,frame);
    }
    const normal=lateral.clone().cross(axis).normalize();
    if(normal.y<0)normal.negate();
    // Seat the rubber foot against the actual triangulated chute.
    const hit=new T.Raycaster(p.clone().addScaledVector(normal,-.3),normal)
      .intersectObject(slide.getObjectByName('Curved slide chute'),false)[0];
    const pad=(hit?.point??p).clone().addScaledVector(normal,-.046);
    pipe(slide,'Chute mount',hub,pad,.033,frame);
    mesh(slide,'Rubber seat',new T.SphereGeometry(.045,14,10),frame).position.copy(pad);
  }

  const boardZ=far+.89;
  const boardStart=v(left-.87,deck+.235,boardZ);
  const boardEnd=v(left+.83,deck+.235,boardZ);
  box(root,'Springboard trestle',[left-1.03,deck+.09,boardZ],[.74,.18,.64],frame,true);
  // The platform collision remains stable while the visual board flexes.
  const boardPivot=new T.Group();
  boardPivot.name='Springboard flex';
  boardPivot.position.set(left-1.05,deck+.18,boardZ);
  root.add(boardPivot);
  box(boardPivot,'Springboard',[.84,.031,0],[2.39,.06,.566],boardPaint);
  box(boardPivot,'Springboard edge stripe',[1.88,.068,0],[.065,.012,.54],grip);
  box(root,'Springboard coach step',[left-1.03,deck+.065,boardZ+.46],[.67,.13,.27],cedar,true);
  solids.push({id:'pool-stunt/board deck',type:'box',climbable:true,
    min:[left-1.40,deck+.18,boardZ-.28],max:[left+.98,deck+.235,boardZ+.28]});

  const slideDirection=chute.getTangent(0).setY(0).normalize();
  const rides=[
    {id:'slide',label:slide.name,action:'Ride',guidance:'walk onto the chute',start:slideStart,launch:slideEnd,chute,
      direction:slideDirection,activation:slideStart,manual:[[-1.63,.71],[-1.03,1.03],[-.96,.65]],
      entry:[[.03,.48],[-.54,.54],[-.64,.42]],
      landing:v(centerX-.57,water-.045,near-Math.min(2.52,(near-far)*.58)),
      approach:1.57,air:.86,arc:.68,flip:2*Math.PI,roll:0},
    {id:'springboard',label:'Springboard',action:'Use',guidance:'walk to the tip',start:boardStart,launch:boardEnd,
      direction:v(1,0,0),activation:boardEnd.clone().add(v(-.22,0,0)),
      manual:[[-1.03,1.95],[-.75,.75],[-.34,.43]],entry:[[0,.42],[-.39,.39],[-.21,.41]],
      landing:v(left+width*.46,water-.045,far+1.16),
      approach:1.09,air:1.25,arc:1.61,flip:0,roll:2*Math.PI},
  ];
  if(near-far>=7){
    const white=metal('#f2e9d6'),stone=metal('#aeb5af'),accent=metal('#287674');
    function board({id,label,height,base,axis,run,steps,plank,len,splash}){
      const [x,z]=base,along=axis==='x'?v(1,0,0):v(0,0,1);
      const cross=v(-along.z,0,along.x);
      const top=deck+height;
      const boardStart=v(x,top,z),launch=boardStart.clone().addScaledVector(along,len);
      const walk=(u,y,w=0)=>boardStart.clone().addScaledVector(along,u).addScaledVector(cross,w).setY(y);
      const width=.94;
      const xyz=(u,y,w)=>axis==='x'?[u,y,w]:[w,y,u];
      const joint=.52;
      for(let i=0;i<steps;i++){
        const t=(i+1)/steps;
        const tread=walk(-run+(i+.5)*run/steps,deck+height*t-.085);
        // Lower steps have a nosing. The top tread ends at the platform seam.
        box(root,label+' tread '+(i+1),tread.toArray(),xyz(run/steps+(i===steps-1?0:.031),.17,width),white,true);
      }
      const pad=walk(joint/2,top-.085);
      box(root,label+' platform',pad.toArray(),xyz(joint,.17,1.42),stone,true);
      for(const side of [-1,1]){
        const w=side*.39;
        pipe(root,label+' structural stringer',walk(-run,deck-.01,w),walk(-.05,top-.19,w),.069,frame);
        const pillar=walk(.28,deck+height*.48,w);
        box(root,label+' platform column '+side,pillar.toArray(),[.11,height*.96,.11],frame);
      }
      const tip=len+.17;
      const deckBoard=walk((tip+joint)/2,top-.058);
      box(root,label+' board',deckBoard.toArray(),xyz(tip-joint,.116,.74),accent,true);
      for(const side of [-1,1]){
        const w=side*.55;
        pipe(root,label+' rail',walk(-run,deck+.58,w),walk(-.16,top+.58,w),.032,rail);
        for(const u of [-run,-run/2,-.16]){
          const floor=deck+height*(1+u/run);
          pipe(root,label+' handrail post',walk(u,floor,w),walk(u,floor+.58,w),.026,frame);
        }
      }
      box(root,label+' takeoff stripe',walk(len-.14,top+.006).toArray(),xyz(.062,.012,.67),grip);
      rides.push({id,label,action:'Dive from',guidance:'walk to the end of the board',
        start:boardStart,launch,direction:along,activation:launch.clone().addScaledVector(along,-.19),
        manual:[[-.26,len+.24],[-.52,.52],[-.28,.27]],entry:[[0,.44],[-.45,.45],[-.24,.38]],
        landing:launch.clone().addScaledVector(along,plank).setY(water-.045),approach:.64,
        air:splash>1.3?1.36:1.03,arc:splash>1.3?.55:.89,flip:splash>1.3?2*Math.PI:0,
        roll:splash>1.3?0:2*Math.PI,splashPower:splash});
    }
    board({id:'club-board',label:'Club Board',height:1.08,base:[left-.40,near-2.07],
      axis:'x',run:1.76,steps:7,len:1.50,plank:2.18,splash:1.17});
    // The tower stairs enter from the far terrace; its long axis is offset
    // from the springboard to give each dive an independent landing lane.
    board({id:'high-platform',label:'High Platform',height:2.72,base:[right-2.22,far-.10],
      axis:'z',run:2.08,steps:17,len:1.51,plank:2.36,splash:1.80});
  }
  for(const ride of rides){
    ride.surface=water;
    ride.splash=at=>onSplash(at,ride.splashPower??(ride.chute?1.25:1.0));
    ride.flex=value=>{if(ride.id==='springboard')boardPivot.rotation.z=value;};
  }
  return {
    root,solids,slide,rides,chuteSolids:chuteColliders("pool-stunt/chute",t=>chute.getPoint(t),30,.435,0),
    nearby(position){
      for(const ride of rides){
        if(ride.id==='slide'&&!slide.visible) continue;
        const local=triggerSpace(position,ride.start,ride.direction);
        if(inside(local,ride.manual)) return {ride,distance:Math.hypot(local[0],local[1])};
      }
      return null;
    },
    automatic(previous,position){
      for(const ride of rides){
        if(ride.id==='slide'&&!slide.visible) continue;
        const before=triggerSpace(previous,ride.activation,ride.direction);
        const after=triggerSpace(position,ride.activation,ride.direction);
        if(enters(before,after,ride.entry)) return ride;
      }
      return null;
    }
  };
}

export function createCatStunt(ride,position,camera,reducedMotion,draft=catSwimDraft) {
  const origin=new T.Vector3().fromArray(position);
  const startCamera=camera.position.clone(), startRotation=camera.quaternion.clone();
  const p=new T.Vector3(), facing=new T.Vector3(), shot=new T.Vector3(), target=new T.Vector3();
  const cameraPosition=new T.Vector3(), outputRotation=new T.Quaternion();
  const cameraRotation=new T.Quaternion(), look=new T.Matrix4();
  const baseDirection=ride.landing.clone().sub(ride.start).setY(0).normalize();
  const flightDirection=ride.landing.clone().sub(ride.launch).setY(0).normalize();
  const boardProgress=ride.chute?0:clamp(origin.clone().sub(ride.start).dot(ride.direction)/ride.launch.distanceTo(ride.start),0,1);
  const boardingPoint=ride.start.clone().lerp(ride.chute?ride.start:ride.launch,boardProgress);
  const traverseTime=ride.approach*Math.max(.25,1-boardProgress);
  const impact=approachTime+traverseTime+ride.air;
  const duration=impact+.64;
  let time=0, hit=false;
  const yawFor=heading=>Math.atan2(-heading.x,-heading.z);
  return {
    id:ride.id,label:ride.label,
    get progress(){return Math.min(time/duration,1);},
    advance(dt,skip=false){
      time=skip?duration:Math.min(duration,time+dt);
      let gait='slide',flip=0,roll=0,flex=0;
      facing.copy(baseDirection);
      if(time<approachTime){
        p.copy(origin).lerp(boardingPoint,smooth(time/approachTime));
        gait='walk';
      } else if(time<impact-ride.air){
        const t=(time-approachTime)/traverseTime;
        if(ride.chute){
          const distance=Math.pow(t,1.32);
          ride.chute.getPoint(distance,p);
          p.y+=.15*smooth(clamp(t/.13,0,1));
          ride.chute.getTangent(distance,facing);
          flip=.6*Math.atan2(facing.y,Math.hypot(facing.x,facing.z));
        }else{
          p.copy(boardingPoint).lerp(ride.launch,smooth(t));
          flex=ride.id==='high-platform'?0:-Math.pow(Math.sin(t*Math.PI),2)*(ride.id==='club-board'?.036:.12);
          p.y+=p.distanceTo(ride.start)*Math.sin(flex);
          gait=t>.56?'crouch-walk':'walk';
        }
      } else if(time<impact){
        const t=(time-impact+ride.air)/ride.air;
        p.copy(ride.launch).lerp(ride.landing,t);
        p.y+=4*ride.arc*t*(1-t);
        if(ride.chute) p.y+=.15*(1-t);
        facing.copy(flightDirection);
        const tuck=smooth(clamp((t-.08)/.85,0,1));
        flip=ride.flip*tuck;
        roll=ride.roll*tuck;
        flex=Math.sin(t*15)*Math.exp(-t*7)*.10;
        gait='airborne';
      } else {
        const t=(time-impact)/(duration-impact);
        p.copy(ride.landing).addScaledVector(flightDirection,t*.18);
        p.y=ride.surface-draft*smooth(Math.min(1,t*2.8));
        gait='swim';
        facing.copy(flightDirection);
        if(!hit){ride.splash(ride.landing);hit=true;}
      }
      ride.flex(ride.chute?0:flex);
      const cameraMove=smooth(clamp((time-approachTime)/Math.max(.2,impact-approachTime),0,1));
      if(ride.id==='slide') shot.copy(p).add(v(3.45,1.33,-1.28).lerp(v(3.10,1.45,-1.95),cameraMove));
      else shot.copy(p).add(v(.56,1.43,4.1).lerp(v(1.10,1.63,3.26),cameraMove));
      if(reducedMotion) shot.copy(ride.launch).add(ride.id==='slide'?v(6.0,2.2,-.7):v(1.75,2.35,5.3));
      target.copy(p);
      target.y+=.28;
      look.lookAt(shot,target,up);
      cameraRotation.setFromRotationMatrix(look);
      const intro=smooth(clamp(time/approachTime,0,1));
      return {p,gait,flip,roll,yaw:yawFor(facing),fov:reducedMotion?52:47,
        camera:cameraPosition.lerpVectors(startCamera,shot,intro),
        rotation:outputRotation.slerpQuaternions(startRotation,cameraRotation,intro),
        done:time>=duration,splash:hit};
    }
  };
}
