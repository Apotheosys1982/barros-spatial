import * as T from 'three';
import {createCatRig} from './cat-rig.js';

const finish=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,roughness:.68,...extra});

export function buildInterior({model,box,partition,addControl,finishes,base,upperFloor}){
  const {wood,trim,linen,timber,brass,glass,wool}=finishes;
  const quartz=finish('Ivory quartz','#efe9d7'), tile=finish('Sage ceramic','#6d9490');
  const porcelain=finish('Glazed porcelain','#f5f1e7'), steel=finish('Brushed stainless','#949e9e',{metalness:.64});
  const blue=finish('Running water','#82d9e9',{transparent:true,opacity:.65,emissive:'#174a60',emissiveIntensity:.6});
  const hot=finish('Induction indicator','#292731',{emissive:'#ff843b',emissiveIntensity:0});
  const make=(name,size,p,mat,solid=false)=>box(model,name,size,p,mat,{solid});
  const round=(name,geo,p,mat)=>{
    const node=new T.Mesh(geo,mat);
    node.name=name;node.position.set(...p);node.castShadow=true;node.receiveShadow=true;model.add(node);
    return node;
  };
  function waterControl(node,id,label,stream,radius){
    addControl(node,{id,label,radius,off:'Turn on',on:'Turn off',change(active){stream.visible=active;}});
    stream.visible=false;
    return stream;
  }
  function sink(x,y,z,kitchen=false){
    const basin=make(kitchen?'Kitchen sink':'Vanity basin',[.48,.09,.36],[x,y,z],steel);
    make('Recessed basin',[.38,.018,.25],[x,y+.052,z],trim);
    const handle=make('Tap handle',[.093,.13,.071],[x,y+.13,z-.15],steel);
    make('Tap spout',[.06,.05,.19],[x,y+.199,z-.083],steel);
    const stream=round('Tap water',new T.CylinderGeometry(.019,.025,.15,10),[x,y+.124,z-.015],blue);
    waterControl(handle,kitchen?'kitchen-tap':y>3?'bath-tap':'powder-tap',kitchen?'Kitchen tap':'Vanity tap',stream,1.02);
    return basin;
  }
  function toilet(x,y,z,id){
    make('Toilet cistern',[.37,.45,.19],[x,y+.52,z-.25],porcelain,true);
    round('Porcelain bowl',new T.SphereGeometry(.255,16,12).scale(.79,.61,1),[x,y+.31,z],porcelain);
    round('Toilet seat',new T.TorusGeometry(.162,.028,8,20).rotateX(Math.PI/2).scale(1,1,1.29),[x,y+.44,z+.025],porcelain);
    const bowl=round('Bowl water',new T.CircleGeometry(.128,20).rotateX(-Math.PI/2),[x,y+.42,z+.02],blue);
    const button=make('Flush button',[.086,.029,.058],[x,y+.758,z-.25],steel);
    addControl(button,{id,label:'Toilet',off:'Flush',on:'Flush',radius:.85,reset:1.05,
      change(active){bowl.position.y=y+(active?.405:.42);bowl.scale.setScalar(active?.75:1);}});
  }

  // Kitchen occupies the west side. Keep the line from the entry to the rear door open.
  make('Oak kitchen cabinets',[.53,.90,1.73],[-2.95,base+.45,-1.69],timber,true);
  make('Kitchen quartz worktop',[.59,.055,1.75],[-2.95,base+.925,-1.69],quartz);
  sink(-2.94,base+.96,-2.06,true);
  const hob=make('Induction cooktop',[.42,.037,.47],[-2.95,base+.962,-1.29],trim);
  for(const [x,z] of [[-3.045,-1.40],[-2.855,-1.40],[-3.045,-1.18],[-2.855,-1.18]])
    round('Induction ring',new T.TorusGeometry(.071,.011,6,18).rotateX(Math.PI/2),[x,base+.985,z],hot);
  addControl(hob,{id:'hob',label:'Induction cooktop',radius:1.10,off:'Switch on',on:'Switch off',
    change(active){hot.emissiveIntensity=active?1.45:0;}});
  make('Built-in oven',[.055,.57,.55],[-2.658,.62,-1.28],trim);
  const oven=new T.Group();
  oven.position.set(-2.630,.367,-1.28);model.add(oven);
  const ovenDoor=box(oven,'Oven door',[.045,.44,.49],[0,.22,0],glass);
  box(oven,'Oven pull',[.068,.045,.43],[.04,.39,0],steel);
  addControl(ovenDoor,{id:'oven',label:'Oven',radius:.94,off:'Open',on:'Close',
    change(active){oven.userData.target=active?-1.23:0;}});
  make('Refrigerator',[.57,1.74,.62],[-2.87,base+.87,-.50],steel,true);
  const fridge=new T.Group();
  fridge.position.set(-2.565,base+.86,-.78);model.add(fridge);
  const fridgeDoor=box(fridge,'Refrigerator door',[.052,1.68,.57],[0,0,.274],quartz);
  box(fridge,'Refrigerator pull',[.042,.39,.055],[.054,.14,.51],steel);
  addControl(fridgeDoor,{id:'fridge',label:'Refrigerator',radius:1.25,off:'Open',on:'Close',
    change(active){fridge.userData.target=active?1.23:0;}});
  make('Breakfast seating',[.88,.31,.55],[-1.34,.31,-.28],wood,true);
  make('Breakfast seat cushion',[.86,.07,.49],[-1.34,.494,-.28],linen);
  make('Lounge walnut sofa base',[1.37,.38,.54],[1.94,base+.19,2.33],wood,true);
  make('Lounge linen seat',[1.31,.13,.50],[1.94,base+.415,2.31],linen);
  make('Lounge sofa back',[1.35,.51,.15],[1.94,base+.60,2.53],linen);
  make('Lounge throw pillow',[.26,.26,.23],[2.36,base+.62,2.45],wool).rotation.z=.22;

  // The powder room opens into the front hall; the kitchen and steps remain in view.
  partition('Powder room wall',1.90,-2.20,1.12,Math.PI,base,2.88,'powder-room','Powder room door',0,.92);
  partition('Powder room hall wall',1.51,-1.26,1.875,Math.PI/2,base,2.88);
  make('Powder room tile',[1.78,.027,1.37],[-2.24,base+.016,1.875],tile);
  make('Powder vanity',[.50,.73,.38],[-1.63,base+.373,2.38],wood,true);
  sink(-1.63,base+.77,2.36);
  toilet(-2.52,base,2.22,'powder-toilet');

  // The bedroom and bath have separate doors off the upper hall.
  partition('Bedroom and bath divider',2.12,-1.99,.25,0,upperFloor,5.61);
  partition('Bedroom hall wall',2.07,-.90,1.285,Math.PI/2,upperFloor,5.61,'bedroom','Bedroom door',-.08,.97);
  partition('Bath hall wall',2.36,-.90,-.93,Math.PI/2,upperFloor,5.61,'bathroom','Full bathroom door',.59,.97);
  make('Bedroom headboard',[1.44,.87,.10],[-2.32,upperFloor+.46,2.27],timber);
  make('Oak bed frame',[1.36,.31,1.57],[-2.32,upperFloor+.155,1.43],wood,true);
  make('Bedroom mattress',[1.31,.18,1.51],[-2.32,upperFloor+.39,1.43],linen,true);
  make('Quilt',[1.34,.06,.98],[-2.32,upperFloor+.505,1.21],wool);
  make('Pair of pillows',[1.04,.13,.30],[-2.32,upperFloor+.54,1.97],linen);
  make('Bathroom tile',[1.97,.032,2.21],[-1.99,upperFloor+.019,-.93],tile);
  make('Wall-mounted vanity',[.58,.72,.45],[-1.36,upperFloor+.38,-.53],timber,true);
  sink(-1.36,upperFloor+.75,-.53);
  make('Vanity mirror',[.034,.67,.49],[-1.005,upperFloor+1.38,-.53],steel);
  toilet(-2.37,upperFloor,.09,'upstairs-toilet');
  make('Shower tray',[1.01,.075,1.23],[-2.54,upperFloor+.04,-1.439],quartz,true);
  make('Shower screen',[.044,1.94,.66],[-2.019,upperFloor+1.04,-1.725],glass,true);
  make('Shower screen frame',[.062,1.98,.036],[-2.02,upperFloor+1.06,-1.39],trim);
  make('Rain shower arm',[.05,.045,.30],[-2.57,upperFloor+2.16,-1.87],steel);
  round('Rain shower head',new T.CylinderGeometry(.115,.115,.04,18),[-2.57,upperFloor+2.13,-1.75],steel);
  const showerControl=make('Shower mixer',[.15,.113,.07],[-2.55,upperFloor+1.04,-2.007],steel);
  const showerDrops=new T.Group(),droplets=[];
  showerDrops.name='Shower spray';model.add(showerDrops);
  const dropGeometry=new T.CylinderGeometry(.009,.012,.22,6);
  for(let i=0;i<15;i++){
    const t=i*2.399, radius=.18*Math.sqrt(i/15);
    const drop=new T.Mesh(dropGeometry,blue);
    drop.position.set(-2.57+Math.sin(t)*radius,upperFloor+2.08,-1.75+Math.cos(t)*radius);
    showerDrops.add(drop);droplets.push(drop);
  }
  waterControl(showerControl,'shower','Rain shower',showerDrops,1.18);

  // A protected indoor play nook with one queen and two kittens.
  make('Cat nook rug',[1.51,.025,1.03],[-2.39,base+.018,.46],wool);
  make('Cat hideaway',[.55,.37,.38],[-2.90,base+.185,.72],wood,true);
  make('Cat bed cushion',[.52,.09,.34],[-2.90,base+.405,.72],linen);
  round('Sisal scratching post',new T.CylinderGeometry(.075,.086,.65,12),[-2.94,base+.325,.12],timber);
  const scratch=make('Scratch perch',[.33,.068,.30],[-2.94,base+.66,.12],wood,true);
  const toy=round('Jingle ball',new T.SphereGeometry(.078,14,10),[-2.19,base+.105,.53],brass);
  let clock=0, play=0, scratchTime=0;
  addControl(toy,{id:'house-toy',label:'Jingle ball',off:'Bat',on:'Bat',radius:1.11,reset:2.8,change(active){if(active)play=2.8;}});
  addControl(scratch,{id:'scratch',label:'Scratching post',off:'Rattle',on:'Rattle',radius:1.08,reset:1.5,change(active){if(active)scratchTime=1.5;}});
  const family=[
    ['Juniper','lynx',.75,-2.77,.30],
    ['Pip','classic',.44,-2.35,.79],
    ['Clover','classic',.40,-1.93,.49],
  ].map(([name,coat,scale,x,z],i)=>{
    const cat=createCatRig(coat);
    cat.root.traverse(part=>{part.castShadow=false;});
    const actor=new T.Group();
    actor.name=name;actor.add(cat.root);actor.scale.setScalar(scale);model.add(actor);
    return {actor,cat,x,z,i};
  });
  function update(dt){
    clock+=dt;
    play=Math.max(0,play-dt);scratchTime=Math.max(0,scratchTime-dt);
    oven.rotation.z=T.MathUtils.damp(oven.rotation.z,oven.userData.target??0,9,dt);
    fridge.rotation.y=T.MathUtils.damp(fridge.rotation.y,fridge.userData.target??0,9,dt);
    if(showerDrops.visible)droplets.forEach((drop,i)=>{drop.position.y=upperFloor+2.06-(clock*4.2+i*.21)%1.84;});
    const energy=play/2.8;
    toy.position.set(-2.19+.225*Math.sin(clock*9)*energy,base+.105+.18*Math.abs(Math.sin(clock*12))*energy,
      .53+.20*Math.sin(clock*6.5)*energy);
    toy.rotation.z+=energy*dt*10;
    scratch.rotation.z=.11*Math.sin(clock*21)*scratchTime;
    for(const {actor,cat,x,z,i} of family){
      const phase=clock*(.90+i*.24)+i*2.1;
      const patrol=(clock+i*7)%23>13||play>.01;
      const dx=patrol?.12*Math.sin(phase*1.4):0,dz=patrol?.135*Math.cos(phase):0;
      actor.position.set(x+dx,base+.023,z+dz);
      const yaw=patrol?Math.atan2(-Math.cos(phase*1.4),Math.sin(phase)):i-.6;
      actor.rotation.y=yaw;
      cat.pose({yaw,gait:patrol?'walk':'idle',velocity:patrol?[.25,0,.16]:[0,0,0],
        behavior:{nap:!patrol&&i===0?.8:0,inspect:patrol?0:.9,look:Math.sin(phase*.5),groom:!patrol&&i>0?.65:0}},dt);
    }
  }
  update(0);
  return {update};
}
