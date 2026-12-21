import {createCatYarn} from './cat-yarn.js';
import * as T from 'three';
import { silverTabby } from './silver-tabby.js';
import {swimPawTarget,swimSpeedFactor} from '../../MotionForge/swim-stroke.js';

// Sampled from frontier-cat-reference.png, then lifted where the source was in shadow.
const colors={
  ginger:'#c86f2d', stripes:'#964623', cream:'#eccba1', pink:'#c46f65',
  iris:'#9fb65a', nose:'#a95b43', tip:'#5b3023', ink:'#282019', white:'#fff4de'
};
const painted=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,flatShading:true});
const material=name=>new T.MeshStandardMaterial({name,color:colors[name],roughness:.83});
const finishes=Object.fromEntries(Object.keys(colors).map(name=>[name,material(name)]));
const rotateForward=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
const color=new T.Color();

function coat(geometry,pattern) {
  const mesh=geometry.toNonIndexed();
  geometry.dispose();
  const points=mesh.attributes.position, rgb=[];
  for(let i=0;i<points.count;i++) {
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i);
    color.set(colors[pattern(x,y,z)]);
    color.multiplyScalar(.95+.05*Math.sin(x*29+y*38+z*45));
    rgb.push(color.r,color.g,color.b);
  }
  mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  return mesh;
}
function group(parent,name,x=0,y=0,z=0) {
  const node=new T.Group();
  node.name=name;
  node.position.set(x,y,z);
  parent.add(node);
  return node;
}
function add(parent,name,geometry,finish,x=0,y=0,z=0) {
  const node=new T.Mesh(geometry,finish);
  node.name=name;
  node.position.set(x,y,z);
  node.receiveShadow=true;
  parent.add(node);
  return node;
}
function ovoid(parent,name,position,size,finish,width=12,height=8) {
  const sphere=new T.SphereGeometry(1,width,height);
  const paintedCoat=typeof finish==='function';
  const node=add(parent,name,paintedCoat?coat(sphere,finish):sphere,
    paintedCoat?painted:finishes[finish],...position);
  node.scale.set(...size);
  return node;
}
const trunk=(x,y,z)=>y<-.49+Math.sin(z*11)*.05?'cream':
  Math.cos(z*14+Math.abs(x)*2.9-y*2.6+Math.sin(x*7)*.25)>.32+Math.max(0,-y)*.28?'stripes':'ginger';
const cheek=(x,y,z)=>{
  if(y<-.48&&z<.65) return 'cream';
  if(z<-.26 && y>.33 && (Math.abs(x)<.13||Math.cos(Math.abs(x)*17+y*2)>.69)) return 'stripes';
  return Math.abs(x)>.50&&Math.cos(y*16+z*3.2)>.61?'stripes':'ginger';
};

function ear(parent,side) {
  const pivot=group(parent,(side<0?'Left':'Right')+' ear',side*.091,.086,-.005);
  const vertices=[
    -.066,-.019,-.052, .055,-.019,-.045, side*.026,.134,-.016,
    .055,-.019,-.045, .033,-.025,.060, side*.026,.134,-.016,
    .033,-.025,.060, -.066,-.019,-.052, side*.026,.134,-.016
  ];
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const ear=add(pivot,'Outer ear',geometry,finishes.ginger);
  ear.material.side=T.DoubleSide;
  const inner=new T.BufferGeometry();
  inner.setAttribute('position',new T.Float32BufferAttribute([
    -.047,-.010,-.054,side*.024,.111,-.026,.038,-.008,-.049
  ],3));
  inner.computeVertexNormals();
  const lining=add(pivot,'Inner ear',inner,finishes.pink);
  lining.material.side=T.DoubleSide;
  return pivot;
}

function eye(parent,side) {
  const socket=group(parent,(side<0?'Left':'Right')+' eye',side*.092,.020,-.112);
  socket.rotation.y=-side*.50;
  socket.rotation.z=-side*.10;
  ovoid(socket,'Dark eye rim',[0,0,0],[.049,.036,.017],'ink');
  ovoid(socket,'Green iris',[0,0,-.013],[.043,.030,.016],'iris');
  ovoid(socket,'Vertical pupil',[0,0,-.026],[.013,.026,.007],'ink');
  ovoid(socket,'Catchlight',[-.010,.013,-.031],[.006,.006,.003],'white',8,6);
}
function tube(parent,name,points,radius,finish) {
  return add(parent,name,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),8,radius,4,false),finishes[finish]);
}
function leg(parent,side,rear) {
  const hip=group(parent,`${side<0?'Left':'Right'} ${rear?'hind':'front'} hip`,side*(rear?.107:.091),rear?.333:.323,rear?.23:-.223);
  const knee=group(hip,'Knee',0,-.144,rear?-.046:.012);
  const paw=group(knee,'Paw joint',0,-.143,rear?.042:-.003);
  const stripes=(x,y,z)=>Math.cos(y*9+z*1.2+x*.8)>.40?'stripes':'ginger';
  ovoid(hip,'Upper leg',[0,-.063,rear?-.016:0],rear?[.078,.125,.104]:[.055,.108,.064],stripes);
  ovoid(knee,'Lower leg',[0,-.064,rear?.014:0],[.043,.094,.044],stripes);
  ovoid(paw,'Cream paw',[0,0,-.019],[.054,.039,.072],'cream');
  for(const toe of [-.027,0,.027]) ovoid(paw,'Toe',[toe,-.003,-.058],[.019,.025,.025],'cream',8,5);
  return {hip,knee,paw,rear,side};
}

function classicTabby() {
  const root=new T.Group();
  root.name='Ginger tabby';
  const spine=group(root,'Spine');
  ovoid(spine,'Rib cage',[0,.341,.014],[.148,.143,.335],trunk,36,18);
  ovoid(spine,'Hindquarters',[0,.339,.225],[.160,.149,.158],trunk,18,10);
  ovoid(spine,'Chest',[0,.357,-.216],[.137,.166,.151],trunk,18,12);
  const neck=ovoid(spine,'Neck',[0,.414,-.261],[.102,.145,.111],
    (x,y,z)=>z<-.52?'cream':Math.cos(y*12+x*3)>.63?'stripes':'ginger',18,12);
  neck.rotation.x=.27;
  const head=group(spine,'Head',0,.489,-.338);
  ovoid(head,'Head mesh',[0,0,0],[.157,.129,.132],cheek,28,16);
  const ears=[ear(head,-1),ear(head,1)];
  for(const side of [-1,1]) {
    eye(head,side);
    ovoid(head,'Cream whisker pad',[side*.040,-.057,-.117],[.057,.045,.061],'cream');
    for(let i=0;i<3;i++) tube(head,'Whisker',[[side*.064,-.044-i*.013,-.163],
      [side*.13,-.043-i*.011,-.162+i*.005],[side*(.204-i*.018),-.060-i*.012,-.128+i*.009]],.0016,'cream');
  }
  ovoid(head,'Chin',[0,-.086,-.103],[.067,.035,.065],'cream');
  ovoid(head,'Nose',[0,-.032,-.171],[.035,.023,.019],'nose',10,6);
  tube(head,'Mouth',[[0,-.051,-.182],[0,-.070,-.180],[-.036,-.078,-.170],[-.054,-.071,-.159]],.002,'tip');
  tube(head,'Mouth',[[0,-.070,-.179],[.035,-.078,-.171],[.054,-.071,-.159]],.002,'tip');
  const legs=[leg(spine,-1,false),leg(spine,1,false),leg(spine,-1,true),leg(spine,1,true)];
  const tail=[];
  let parent=spine;
  for(let i=0;i<8;i++) {
    const joint=group(parent,'Tail joint '+(i+1),0,i===0?.375:0,i===0?.324:.069);
    const radius=.055-i*.0049;
    const segment=new T.CylinderGeometry(radius-.0048,radius,.075,9,1);
    segment.applyQuaternion(rotateForward).translate(0,0,.0365);
    add(joint,'Tail band',segment,finishes[i===7?'tip':i%2?'stripes':'ginger']);
    if(i===7) ovoid(joint,'Tail tip',[0,0,.069],[radius-.005,radius-.005,.027],'tip');
    tail.push(joint);
    parent=joint;
  }

  const yarn=createCatYarn(root);
  const damp=(from,to,dt)=>T.MathUtils.lerp(from,to,1-Math.exp(-dt*16));
  let motionPhase=0, heading=0;
  const tumbleCenter=new T.Vector3(0,.33,0);
  const rotatedCenter=new T.Vector3();
  function pose(state,dt) {
    const climb=state.gait==='climb', swim=state.gait==='swim', air=state.gait==='airborne';
    const sliding=state.gait==='slide';
    const crouched=state.crouched;
    const b=swim?{}:state.behavior??{};
    const swimPhase=state.swimPhase??0, swimEffort=state.swimEffort??0;
    const surge=swimSpeedFactor(swimPhase)-1;
    const dig=b.dig??0,groom=b.groom??0,nap=b.nap??0,inspect=b.inspect??0;
    const play=yarn.update(b.yarn??0,b.action==='yarn'?b.phase:0);
    const moving=['walk','sprint','crouch-walk'].includes(state.gait);
    motionPhase+=dt*(climb?13:state.gait==='sprint'?19:moving?10:2.6);
    const wanted=state.climbYaw??state.yaw;
    heading+=Math.atan2(Math.sin(wanted-heading),Math.cos(wanted-heading))*(1-Math.exp(-dt*17));
    root.rotation.y=heading-(state.yaw??0);
    spine.rotation.x=damp(spine.rotation.x,climb?1.26-.64*(state.climbMantle??0):swim?.045+.07*surge:air?.13:.18*groom-.18*nap,dt);
    spine.position.y=damp(spine.position.y,climb?.26:sliding?-.17:crouched?-.135:swim?-.035+.038*surge:
      moving?Math.abs(Math.sin(motionPhase*2))*.017:Math.sin(motionPhase)*.006-.09*groom-.19*nap-.044*Math.min(1,dig*12),dt);
    spine.rotation.z=damp(spine.rotation.z,.49*nap,dt);
    spine.position.z=damp(spine.position.z,climb?-.066:0,dt);
    head.rotation.x=damp(head.rotation.x,climb?-.34:swim?-.13:crouched?.09:-.025+Math.sin(motionPhase*.37)*.025-.66*groom+.43*(b.wipe??0)-.32*(b.sniff??0)-.28*nap,dt);
    head.rotation.y=damp(head.rotation.y,.86*(b.look??0)*inspect-.30*groom-1.05*nap,dt);
    for(const [i,item] of ears.entries()) item.rotation.y=.10*Math.sin(motionPhase*.38+i);
    for(const item of legs) {
      if(swim){
        const {z,drop,flare,feather}=swimPawTarget(swimPhase,swimEffort,item.rear,item.side);
        const half=-Math.acos(T.MathUtils.clamp(Math.hypot(z,drop,flare)/.287,0,1));
        item.hip.rotation.x=damp(item.hip.rotation.x,Math.atan2(-z,drop)+half,dt);
        item.hip.rotation.z=damp(item.hip.rotation.z,Math.atan2(flare,drop),dt);
        item.knee.rotation.x=damp(item.knee.rotation.x,-2*half,dt);
        item.paw.rotation.x=damp(item.paw.rotation.x,-item.hip.rotation.x-item.knee.rotation.x+feather,dt);
        continue;
      }
      const wave=Math.sin(motionPhase+(item.rear!== (item.side<0)?Math.PI:0));
      const bend=climb?.58:moving?(state.gait==='sprint'?.78:.47):0;
      item.hip.rotation.x=damp(item.hip.rotation.x,(state.pouncing?(item.rear?-.85:1.02):sliding?(item.rear?.73:-.75):crouched?.29:air?-.48:0)+bend*wave,dt);
      item.hip.rotation.z=damp(item.hip.rotation.z,0,dt);
      item.knee.rotation.x=damp(item.knee.rotation.x,state.pouncing?-.18:crouched?-.76:air?.72:Math.max(0,wave)*bend*.78,dt);
      item.paw.rotation.x=damp(item.paw.rotation.x,crouched?.31:0,dt);
      if(!item.rear&&item.side>0&&!climb){
        item.hip.rotation.x+=groom*(.68+.62*(b.wipe??0))+.35*play.bat*(b.yarn??0);
        item.knee.rotation.x-=groom*.83;
        item.paw.rotation.x+=groom*.44;
      }
      if(!item.rear&&item.side>0){
        const arc=Math.sin(Math.PI*(b.swipe??0));
        item.hip.rotation.x+=arc*1.22;
        item.hip.rotation.z=arc*(.27-.61*(b.swipe??0));
        item.knee.rotation.x-=arc*.34;
      }
      if(nap>.01){
        item.hip.rotation.x+=nap*(item.rear?-.66:.80);
        item.knee.rotation.x-=nap*.96;
      }
      if(dig>0&&!item.rear){
        const rake=Math.sin((.89-dig)*27+(item.side>0?0:Math.PI));
        item.hip.rotation.x=.68+.44*rake;
        item.knee.rotation.x=-.32-.44*rake;
        item.paw.rotation.x=-.33;
      }
    }
    for(const [i,joint] of tail.entries()){
      joint.rotation.x=damp(joint.rotation.x,sliding?-.051:swim?(i===0?.18:-.055):
        i===0?-.27:(i<6?-.27:-.34),dt);
      joint.rotation.y=(swim?.035:.12)*Math.sin(motionPhase*.67-i*.55);
    }
  }
  pose({gait:'idle',yaw:0},1);
  return {root,pose,
    tumble(pitch,roll){
      root.rotation.set(pitch,0,roll,'YXZ');
      root.position.copy(tumbleCenter).sub(rotatedCenter.copy(tumbleCenter).applyQuaternion(root.quaternion));
    },
    resetTumble(headingValue){
      heading=headingValue;
      root.rotation.set(0,0,0);
      root.position.set(0,0,0);
    }
  };
}

export function disposeCatRig(root) {
  const geometries=new Set();
  root.traverse(node=>{if(node.geometry) geometries.add(node.geometry);});
  for(const geometry of geometries) geometry.dispose();
}

// A shared attachment keeps camera, physics and stunt ownership independent of skin.
export function createCatRig(variant='lynx') {
  const root=new T.Group(), rigs=new Map();
  root.name='Frontier Cat';
  let current, last={yaw:0,gait:'idle'};
  function setVariant(name){
    if(name!=='classic'&&name!=='lynx') throw new RangeError('Unknown cat variant.');
    if(!rigs.has(name)){
      const model=name==='classic'?classicTabby():silverTabby();
      rigs.set(name,model);
      root.add(model.root);
    }
    if(current===rigs.get(name)) return;
    if(current) current.root.visible=false;
    current=rigs.get(name);
    root.userData.variant=name;
    current.root.visible=true;
    current.resetTumble(last.yaw??0);
    current.pose(last,0);
  }
  setVariant(variant);
  return {root,setVariant,
    pose(state,dt){last=state;current.pose(state,dt);},
    tumble(pitch,roll){current.tumble(pitch,roll);},
    resetTumble(yaw){current.resetTumble(yaw);}
  };
}
