import * as T from 'three';
import {residence} from './house-layout.js';
import {createCatRig} from './cat-rig.js';

const finish=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,roughness:.68,...extra});

export function buildInterior({model,box,partition,addControl,finishes,base,upperFloor}){
  const {wood,trim,linen,timber,brass,glass,wool}=finishes;
  const quartz=finish('Ivory quartz','#efe9d7'), tile=finish('Sage ceramic','#6d9490');
  const porcelain=finish('Glazed porcelain','#f5f1e7'), steel=finish('Brushed stainless','#949e9e',{metalness:.64});
  const blue=finish('Running water','#82d9e9',{transparent:true,opacity:.65,emissive:'#174a60',emissiveIntensity:.6});
  const hot=finish('Induction indicator','#292731',{emissive:'#ff843b',emissiveIntensity:0});
  let offsetX=0,offsetZ=0;
  const translated=([x,y,z])=>[x+offsetX,y,z+offsetZ];
  const make=(name,size,p,mat,solid=false)=>box(model,name,size,translated(p),mat,{solid});
  const round=(name,geo,p,mat)=>{
    const node=new T.Mesh(geo,mat);
    node.name=name;node.position.set(...translated(p));node.castShadow=true;node.receiveShadow=true;model.add(node);
    return node;
  };
  function waterControl(node,id,label,stream,radius){
    addControl(node,{id,label,radius,off:'Turn on',on:'Turn off',change(active){stream.visible=active;}});
    stream.visible=false;
    return stream;
  }
  function sink(x,y,z,kitchen=false,front=1){
    const basin=make(kitchen?'Kitchen sink':'Vanity basin',[.48,.09,.36],[x,y,z],steel);
    make('Recessed basin',[.38,.018,.25],[x,y+.052,z],trim);
    const handle=make('Tap handle',[.093,.13,.071],[x-(kitchen?.185:0),y+.13,z-(kitchen?0:front*.15)],steel);
    make('Tap spout',kitchen?[.21,.05,.06]:[.06,.05,.19],[x-(kitchen?.105:0),y+.199,z-(kitchen?0:front*.083)],steel);
    const stream=round('Tap water',new T.CylinderGeometry(.019,.025,.15,10),[x,y+.124,z-front*.015],blue);
    waterControl(handle,kitchen?'kitchen-tap':y>3?'bath-tap':'powder-tap',kitchen?'Kitchen tap':'Vanity tap',stream,kitchen?1.21:1.02);
    return basin;
  }
  function toilet(x,y,z,id,front){
    // Bowl and control share the same signed local forward axis.
    make('WC floor pedestal',[.26,.27,.31],[x,y+.135,z],porcelain,true);
    make('Tissue spindle',[.20,.032,.065],[x+.358,y+.62,z-front*.293],brass);
    round('Tissue roll',new T.CylinderGeometry(.063,.063,.119,16).rotateZ(Math.PI/2),[x+.36,y+.62,z-front*.262],linen);
    
    make('Toilet cistern',[.37,.45,.19],[x,y+.52,z-front*.25],porcelain,true);
    round('Porcelain bowl',new T.SphereGeometry(.255,16,12).scale(.79,.61,1),[x,y+.31,z],porcelain);
    round('Toilet seat',new T.TorusGeometry(.162,.028,8,20).rotateX(Math.PI/2).scale(1,1,1.29),[x,y+.44,z+front*.025],porcelain);
    const bowl=round('Bowl water',new T.CircleGeometry(.128,20).rotateX(-Math.PI/2),[x,y+.42,z+front*.02],blue);
    const button=make('Flush button',[.086,.029,.058],[x,y+.758,z-front*.25],steel);
    addControl(button,{id,label:'Toilet',off:'Flush',on:'Flush',radius:1.23,reset:1.05,
      change(active){bowl.position.y=y+(active?.405:.42);bowl.scale.setScalar(active?.75:1);}});
  }

  // Kitchen occupies the west side. Keep the line from the entry to the rear door open.
  offsetX=-3.30;
  make('Oak kitchen cabinets',[.53,.90,1.73],[-2.95,base+.45,-1.69],timber,true);
  make('Kitchen quartz worktop',[.59,.055,1.75],[-2.95,base+.925,-1.69],quartz);
  sink(-2.94,base+.96,-2.06,true);
  make('Drawer pull',[.05,.038,.31],[-2.664,base+.74,-2.05],brass);
  const hob=make('Induction cooktop',[.42,.037,.47],[-2.95,base+.962,-1.29],trim);
  for(const [x,z] of [[-3.045,-1.40],[-2.855,-1.40],[-3.045,-1.18],[-2.855,-1.18]])
    round('Induction ring',new T.TorusGeometry(.071,.011,6,18).rotateX(Math.PI/2),[x,base+.985,z],hot);
  addControl(hob,{id:'hob',label:'Induction cooktop',radius:1.10,off:'Switch on',on:'Switch off',
    change(active){hot.emissiveIntensity=active?1.45:0;}});
  make('Built-in oven',[.055,.57,.55],[-2.658,.62,-1.28],trim);
  const oven=new T.Group();
  oven.position.set(...translated([-2.630,.367,-1.28]));model.add(oven);
  const ovenDoor=box(oven,'Oven door',[.045,.44,.49],[0,.22,0],glass);
  box(oven,'Oven pull',[.068,.045,.43],[.04,.39,0],steel);
  addControl(ovenDoor,{id:'oven',label:'Oven',radius:.94,off:'Open',on:'Close',
    change(active){oven.userData.target=active?-1.23:0;}});
  make('Refrigerator',[.57,1.74,.62],[-2.87,base+.87,-.50],steel,true);
  const fridge=new T.Group();
  fridge.position.set(...translated([-2.565,base+.86,-.78]));model.add(fridge);
  const fridgeDoor=box(fridge,'Refrigerator door',[.052,1.68,.57],[0,0,.274],quartz);
  box(fridge,'Refrigerator pull',[.042,.39,.055],[.054,.14,.51],steel);
  addControl(fridgeDoor,{id:'fridge',label:'Refrigerator',radius:1.25,off:'Open',on:'Close',
    change(active){fridge.userData.target=active?1.23:0;}});
  offsetX=0;
  make('Pantry tower',[.57,2.27,.59],[-6.14,base+1.135,.30],timber,true);
  make('Prep counter base',[1.65,.87,.62],[-4.05,base+.435,-2.24],timber,true);
  for(const x of [-4.60,-4.05,-3.50]){
    make('Inset oak cabinet face',[.535,.735,.024],[x,base+.463,-1.922],timber);
    make('Brass tab pull',[.154,.022,.039],[x,base+.76,-1.893],brass);
  }
  make('Prep counter quartz',[1.72,.06,.69],[-4.05,base+.90,-2.24],quartz);
  make('Dining table top',[1.55,.075,.88],[-4.34,.88,.46],wood,true);
  make('Dining table pedestal',[.24,.70,.40],[-4.34,.51,.46],trim,true);
  for(const x of [-4.85,-3.83]) for(const z of [-.24,1.15]){
    make('Dining chair seat',[.43,.07,.43],[x,.59,z],timber,true);
    make('Dining chair back',[.42,.43,.055],[x,.82,z+Math.sign(z-.46)*.20],wood);
    for(const dx of [-.16,.16]) for(const dz of [-.16,.16])
      make('Dining chair leg',[.042,.42,.042],[x+dx,.35,z+dz],trim);
  }
  make('Living rug',[3.15,.018,2.3],[1.6,.153,3.28],wool);
  make('Lounge walnut sofa base',[.86,.37,2.24],[2.82,base+.185,3.32],wood,true);
  for(let i=-1;i<=1;i++){
    const z=3.32+.706*i;
    make('Lounge seat',[.76,.14,.695],[2.75,.59,z],linen);
    make('Seat piping',[.008,.012,.64],[2.369,.59,z],wool);
    if(i)make('Throw pillow',[.187,.367,.38],[2.89,.836,z],wool).rotation.set(.13*i,0,-.24);
  }
  make('Lounge sofa back',[.18,.58,2.20],[3.15,.73,3.32],linen);
  make('Lounge coffee table',[.46,.34,.73],[1.55,.31,3.18],wood,true);
  make('Reading console',[1.42,.53,.38],[1.56,.405,4.37],timber,true);
  make('Console books',[.30,.09,.22],[1.92,.72,4.36],tile);

  // A private powder room opens into the foyer, clear of dining and kitchen traffic.
  partition('Powder room entry wall',2.75,-5.275,2.49,Math.PI,base,2.94,'powder-room','Powder room door',-.54,1.06);
  partition('Powder room side wall',2.21,-3.90,3.595,Math.PI/2,base,2.94);
  offsetX=-3.89;offsetZ=1.93;
  make('Powder room tile',[2.52,.022,1.97],[-1.385,base+.012,1.665],tile);
  make('Powder vanity',[.50,.73,.38],[-1.22,base+.388,2.48],wood,true);
  sink(-1.22,base+.782,2.48,false,-1);
  make('Powder mirror',[.55,.79,.032],[-1.22,base+1.256,2.65],steel);
  make('Powder sconce',[.47,.05,.076],[-1.22,base+1.70,2.625],porcelain);
  toilet(-2.14,base+.023,1.009,'powder-toilet',1);

  // The upstairs bedroom and bath get their own wide doors from the gallery.
  offsetX=offsetZ=0;
  const boundary=residence.bedroomBoundary;
  partition('Bedroom and bath divider',boundary-residence.west,(boundary+residence.west)/2,.65,0,upperFloor,5.68);
  partition('Bedroom hall wall',3.8,boundary,2.55,Math.PI/2,upperFloor,5.68,'bedroom','Bedroom door',.58,1.12);
  partition('Bath hall wall',2.81,boundary,-.755,Math.PI/2,upperFloor,5.68,'bathroom','Full bathroom door',-.37,1.12);
  make('Bedroom headboard',[1.72,.94,.12],[-4.65,upperFloor+.47,4.20],timber,true);
  make('Oak bed frame',[1.69,.31,2.07],[-4.65,upperFloor+.155,3.13],wood,true);
  make('Bedroom mattress',[1.63,.20,2.02],[-4.65,upperFloor+.40,3.13],linen,true);
  make('Quilt',[1.66,.06,1.35],[-4.65,upperFloor+.523,2.85],wool);
  make('Pair of pillows',[1.17,.14,.30],[-4.65,upperFloor+.54,3.86],linen);
  for(const x of [-5.91,-3.39])make('Nightstand',[.43,.48,.44],[x,upperFloor+.24,3.95],timber,true);
  make('Bedroom wardrobe',[1.96,2.13,.58],[-4.90,upperFloor+1.065,1.04],timber,true);
  make('Wardrobe reveal',[.012,2.09,.009],[-4.90,upperFloor+1.065,1.333],wood);
  for(const x of [-5.11,-4.69])make('Wardrobe handle',[.033,.26,.044],[x,upperFloor+1.12,1.356],brass);
  offsetX=-2.73;
  make('Bathroom tile',[3.88,.023,2.59],[-1.87,upperFloor+.013,-.755],tile);
  make('Wall-mounted vanity',[.58,.72,.45],[-1.24,upperFloor+.38,-1.82],timber,true);
  sink(-1.24,upperFloor+.75,-1.82);
  make('Vanity mirror',[.49,.67,.034],[-1.24,upperFloor+1.38,-2.04],steel);
  toilet(-2.37,upperFloor+.0245,.207,'upstairs-toilet',-1);
  make('Shower tray',[1.01,.075,1.10],[-2.54,upperFloor+.062,-1.50],quartz,true);
  make('Shower screen',[.044,1.94,.66],[-2.019,upperFloor+1.04,-1.725],glass,true);
  make('Shower screen frame',[.062,1.98,.036],[-2.02,upperFloor+1.06,-1.39],trim);
  make('Rain shower arm',[.05,.045,.30],[-2.57,upperFloor+2.16,-1.87],steel);
  round('Rain shower head',new T.CylinderGeometry(.115,.115,.04,18),[-2.57,upperFloor+2.13,-1.75],steel);
  make('Bath towel rail',[.08,.046,.56],[-3.77,upperFloor+1.31,-1.16],brass);
  make('Folded bath towel',[.046,.56,.42],[-3.727,upperFloor+1.045,-1.16],linen);
  const showerControl=make('Shower mixer',[.15,.113,.07],[-2.55,upperFloor+1.04,-2.007],steel);
  const showerDrops=new T.Group(),droplets=[];
  showerDrops.name='Shower spray';model.add(showerDrops);
  const dropGeometry=new T.CylinderGeometry(.009,.012,.22,6);
  for(let i=0;i<15;i++){
    const t=i*2.399, radius=.18*Math.sqrt(i/15);
    const drop=new T.Mesh(dropGeometry,blue);
    drop.position.set(-5.30+Math.sin(t)*radius,upperFloor+2.08,-1.75+Math.cos(t)*radius);
    showerDrops.add(drop);droplets.push(drop);
  }
  waterControl(showerControl,'shower','Rain shower',showerDrops,1.18);

  offsetX=0;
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
