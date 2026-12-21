import * as T from 'three';
import {dressVilla} from './house-detail.js';
import {upperDeck,upperFloor,slideEntrance,residence} from './house-layout.js';
import {buildSpiralStair,spiral} from './spiral-stair.js';
import {buildInterior} from './house-interior.js';
import {buildRoofGarden} from './roof-garden.js';

const material=(name,color,extra={})=>new T.MeshStandardMaterial({name,color,roughness:.86,...extra});

export function createCabin({backDoor=false,modern=false}={}) {
  const model=new T.Group(), solids=[], hinges=new Map(), roofPanels=[], stairPanels=[];
  const controls=new Map(),systems=[];
  model.name=modern?'Frontier House':'Frontier Cabin';
  const wall=modern?material('Warm limestone plaster','#d8d3c5'):material('Cedar siding','#a46b42');
  const boards=material('Cedar battens','#74452f');
  const trim=modern?material('Graphite window frames','#212629',{metalness:.26}):material('Cream trim','#e4c7a0');
  const concrete=material('Ivory architectural concrete','#fffdf5',modern?{emissive:'#605b55',emissiveIntensity:.36}:{});
  const timber=material('Golden oak','#ac7445');
  const timberShadow=material('Oak slat reveals','#775035');
  const stone=material('Stacked slate','#50514e');
  const roof=material('Forest enamel','#274b40',{metalness:.38});
  const seam=material('Standing seam','#3a6453',{metalness:.38});
  const floor=material('Oiled pine','#b89161');
  const foundation=material('Stone foundation','#716d5f');
  const teal=modern?material('Rift-sawn oak door','#996640'):material('Painted pine','#2e5c55');
  const brass=material('Brass fittings','#c79553',{metalness:.62,roughness:.35});
  const glass=material('Glazing',modern?'#9ac5d7':'#cde5e8',{transparent:true,opacity:modern?.29:.28,depthWrite:false,
    side:T.DoubleSide,roughness:.16,metalness:modern?.19:0});
  if(modern) dressVilla({timber,stone,glass,teal});
  const wool=material('Wool upholstery','#b3684f');
  const linen=material('Ivory linen','#e8d9ae');
  const wood=material('Interior walnut','#644333');
  const h=modern?upperFloor-.20:3.05, base=.14, thickness=.19;
  const {west,east,rear:back,front:entry}=modern?residence:{west:-3.3,east:3.3,rear:-2.7,front:2.7};
  const width=east-west,depth=entry-back,midX=(west+east)/2,midZ=(entry+back)/2;
  const backDoorX=-1.25;
  const bounds=new T.Box3();
  const geometry=new T.BoxGeometry(1,1,1);
  function box(parent,name,size,position,finish,{solid=false,control=null}={}){
    const mesh=new T.Mesh(geometry,finish);
    mesh.name=name;
    mesh.scale.set(...size);
    mesh.position.set(...position);
    mesh.castShadow=finish!==glass;
    mesh.receiveShadow=finish!==glass;
    if(control) mesh.userData.cabinControl=control;
    parent.add(mesh);
    if(solid) solids.push(mesh);
    return mesh;
  }
  function addControl(node,control){
    node.userData.cabinControl=control.id;
    controls.set(control.id,{...control,node,active:false,left:0});
  }

  box(model,'Stone sill',[width+.21,.26,depth+.22],[midX,-.06,midZ],modern?concrete:foundation);
  box(model,'Interior floor',[width,.14,depth],[midX,.07,midZ],floor,{solid:true});
  if(!modern)for(let x=west+.3;x<east-.1;x+=.42) box(model,'Pine floor joint',[.014,.007,depth-.24],[x,.144,midZ],boards);
  box(model,'Porch landing',[2.12,.14,.8],[0,.07,entry+.39],modern?concrete:floor,{solid:true});
  box(model,'Porch step',[2.30,.07,.34],[0,.035,entry+.95],modern?concrete:foundation,{solid:true});
  if(backDoor){
    box(model,'Back landing',[1.90,.14,.70],[backDoorX,.07,-3.04],floor,{solid:true});
    box(model,'Back step',[1.99,.07,.35],[backDoorX,.035,-3.52],foundation,{solid:true});
  }

  function facade(name,span,x,z,rotation,openings=[],floorY=base,topY=h,interior=false){
    const face=new T.Group();
    face.name=name;
    face.position.set(x,0,z);
    face.rotation.y=rotation;
    model.add(face);
    const block=(title,left,right,bottom,top)=>{
      if(right-left<.005||top-bottom<.005) return;
      const wallPiece=box(face,title,[right-left,top-bottom,thickness],
        [(left+right)/2,(bottom+top)/2,0],modern&&right-left<.15?trim:wall,{solid:true});
      wallPiece.userData.exterior=!interior;
      for(let height=.36;!modern&&height<top;height+=.29){
        if(height>bottom+.016) box(face,'Clapboard joint',[right-left,.015,.019],[(left+right)/2,height,.102],boards);
      }
    };
    let left=-span/2;
    for(const opening of openings){
      const {id,label,x:center,w,y,height}=opening;
      const low=center-w/2, high=center+w/2;
      const isDoor=y===floorY;
      block(name,left,low,floorY,topY);
      block(name+' sill',low,high,floorY,y);
      block(name+' lintel',low,high,y+height,topY);
      const frame=modern?.042:.09;
      const frameDepth=modern?.174:.28;
      for(const side of [low,high]) box(face,label+' jamb',[frame,height+.08,frameDepth],[side,y+height/2,.015],trim);
      box(face,label+' lintel trim',[w+.08,modern?.058:.105,frameDepth],[center,y+height,.024],trim);
      if(!isDoor) box(face,label+' window sill',[w+.08,modern?.05:.075,modern?.15:.24],[center,y,.055],trim);
      const pivot=new T.Group();
      pivot.name=label+' hinge';
      const reversed=id==='bathroom'||id==='bedroom';
      const closedYaw=reversed?Math.PI:0;
      pivot.position.set(reversed?high-frame*.6:low+frame*.6,y+height/2,modern?.045:.09);
      pivot.rotation.y=closedYaw;
      face.add(pivot);
      const sashW=w-frame*1.2, sashH=height-frame;
      const glazedDoor=modern&&(id==='terrace-door'||id==='gallery-door');
      const panel=box(pivot,label,[sashW,sashH,.078],[sashW/2,0,0],
        isDoor&&!glazedDoor?teal:glass,{control:id});
      const opts={control:id};
      if(isDoor&&!glazedDoor){
        for(const yy of modern?[]:[-.65,0,.62]){
          box(pivot,'Raised door panel',[sashW-.24,.45,.023],[sashW/2,yy,.047],teal,opts);
          box(pivot,'Interior door panel',[sashW-.24,.45,.023],[sashW/2,yy,-.047],teal,opts);
        }
        if(modern){
          for(const sign of [-1,1]){
            box(pivot,'Bronze pull plate',[.076,.962,.012],[sashW-.15,.05,sign*.044],trim,opts);
            box(pivot,'Oak door reveal',[.012,sashH-.025,.008],[.135,0,sign*.04],trim,opts);
          }
          for(const zz of [-.075,.075]) box(pivot,'Brushed bronze entry pull',[.032,.84,.063],[sashW-.15,.05,zz],brass,opts);
        }
        for(const zz of modern?[]:[-.075,.075]){
          box(pivot,'Handle plate',[.085,.155,.04],[sashW-.135,-.05,zz],brass,opts);
          box(pivot,'Door handle',[.21,.045,.052],[sashW-.196,-.035,zz*1.4],brass,opts);
        }
      }else{
        const metal=modern?trim:teal;
        const bottom=(-sashH+frame)/2, top=(sashH-frame)/2;
        for(const u of [frame/2,sashW-frame/2]) box(pivot,label+' sash',[frame,sashH,.11],[u,0,0],metal,opts);
        for(const v of modern?[bottom,top]:[bottom,0,top])
          box(pivot,label+' sash',[sashW,frame,.11],[sashW/2,v,0],metal,opts);
        if(!glazedDoor&&(!modern||w>1.95)) box(pivot,label+' divider',[modern?.045:.075,sashH,.11],[sashW/2,0,0],metal,opts);
        if(modern&&id==='upper-east-slit') box(pivot,'Graphite spandrel',[sashW,.23,.11],[sashW/2,-.26,0],trim,opts);
        box(pivot,label+' latch',[.075,.11,.14],[sashW-.045,-.15,0],brass,opts);
      }
      if(glazedDoor) box(pivot,'Terrace door handle',[.038,.27,.11],[sashW-.13,-.02,0],brass,opts);
      hinges.set(id,{pivot,panel,label,face,center,w,y,height,floorY,door:isDoor,interior,closedYaw,
        angle:0,target:0,blocked:false,localFromWorld:new T.Matrix4()});
      left=high;
    }
    block(name,left,span/2,floorY,topY);
    for(const x of interior?[]:[-span/2+.035,span/2-.035])
      box(face,'Corner trim',[modern?.098:.13,topY-floorY,.15],[x,(floorY+topY)/2,modern?.035:.12],trim);
  }
  function partition(name,span,x,z,rotation,floor,ceiling,id,label,center,w){
    facade(name,span,x,z,rotation,id?[{id,label,x:center,w,y:floor,height:2.03}]:[],floor,ceiling,true);
  }

  const tall=(id,label,x,w)=>({id,label,x,w,y:base+.034,height:h-base-.083});
  facade('Front wall',width,midX,entry,0,modern?[
    {id:'powder-window',label:'Powder room clerestory',x:-5.27-midX,w:1.55,y:1.82,height:.72},
    tall('front-west','Dining room picture window',-2.81-midX,1.86),
    {id:'door',label:'Front door',x:-midX,w:1.45,y:base,height:h-base-.053},
    tall('front-east','Right front window',2.025-midX,2.39),
  ]:[
    {id:'front-west',label:'Left front window',x:-2.12,w:1.43,y:1.12,height:1.25},
    {id:'door',label:'Front door',x:0,w:1.45,y:base,height:2.30},
    {id:'front-east',label:'Right front window',x:2.12,w:1.43,y:1.12,height:1.25},
  ]);
  facade('East wall',depth,east,midZ,Math.PI/2,modern?[
    tall('east','Side window',-2.84,2.55),
    tall('east-slit','Dining room window',1.915,2.15),
  ]:[
    {id:'east',label:'Side window',x:.28,w:1.46,y:1.13,height:1.24},
  ]);
  const rearOpenings=[];
  if(modern) rearOpenings.push({id:'pool-window',label:'Pool picture window',x:midX-2,w:1.67,y:.28,height:2.38});
  if(backDoor) rearOpenings.push({id:'back-door',label:'Back door',x:midX-backDoorX,w:1.50,y:base,height:2.30});
  facade('Rear wall',width,midX,back,Math.PI,rearOpenings);
  facade('West wall',depth,west,midZ,-Math.PI/2,modern?[
    {id:'west',label:'West glass window',x:-2.55,w:2.15,y:1.22,height:1.34},
  ]:[]);

  function buildModernUpper(){
    const top=5.68, rear=residence.upperRear, front=residence.upperFront;
    const upperWidth=residence.upperEast-west, upperMid=(residence.upperEast+west)/2;
    const roofEast=3.96, roofFront=5.38, roofRear=-2.64;
    const floorSlab=(name,x0,x1,z0,z1,solid=true)=>box(model,name,[x1-x0,.20,z1-z0],
      [(x0+x1)/2,upperFloor-.10,(z0+z1)/2],concrete,{solid});
    const {opening,bridge}=spiral;
    floorSlab('Upper living floor',west,opening.left,rear,front);
    floorSlab('Upper rear hallway',opening.left,residence.upperEast,rear,opening.back);
    floorSlab('Upper front hallway',opening.left,residence.upperEast,opening.front,front);
    // The threshold uses the tread surface sampler so a capsule can reach
    // the final riser before its leading edge touches the landing slab.
    stairPanels.push(floorSlab('Spiral stair threshold',bridge.left,bridge.right,0,.32,false));
    floorSlab('Spiral stair landing',bridge.left,bridge.right,.32,opening.front);
    floorSlab('Front balcony returns',residence.balconyWest,west,rear,front);
    floorSlab('Gallery balcony',residence.balconyWest,4.26,front,residence.balconyFront);
    floorSlab('East balcony',bridge.right,4.26,-.10,opening.front);
    floorSlab('East balcony return floor',residence.upperEast,4.26,opening.front,front);
    box(model,'Cantilever front leading edge',[11.31,.32,.15],[-1.395,upperFloor-.18,5.95],concrete);
    box(model,'Cantilever side return',[.15,.32,6.05],[4.25,upperFloor-.18,2.925],concrete);
    floorSlab('Terrace floor',upperDeck.left,upperDeck.right,upperDeck.far,upperDeck.near);
    box(model,'Floating concrete pool terrace fascia',[7.18,.30,.16],
      [0,upperFloor-.17,upperDeck.far+.063],concrete);
    box(model,'West cantilever fascia',[.14,.29,6.61],[-7.02,upperFloor-.152,1.145],concrete);

    buildSpiralStair({model,box,stairPanels,base,timber,trim});
    const guard=(name,w,d,x,z)=>{
      box(model,name,[w,.89,d],[x,upperFloor+.445,z],glass,{solid:true});
      box(model,name+' cap',[w>d?w-.052:.052,.045,Math.max(d,.052)],
        [x,upperFloor+.909,z],trim);
    };
    const {left,right,back,front:edge}=opening;
    guard('Spiral opening west glass',.042,edge-back,left,(back+edge)/2);
    guard('Spiral opening rear glass',right-left,.042,(left+right)/2,back);
    guard('Spiral opening east glass',.042,-back,right,back/2);
    guard('Spiral opening front glass',bridge.left-left,.042,(left+bridge.left)/2,edge);
    guard('Spiral landing glass',.042,edge,bridge.left,edge/2);

    const wideWindow=(id,label,x,w)=>({id,label,x,w,y:upperFloor+.044,height:top-upperFloor-.094});
    facade('Upper front elevation',upperWidth,upperMid,front,0,[
      wideWindow('upper-front-west','Upper front picture window',-4.72-upperMid,2.6),
      {id:'gallery-door',label:'Balcony door',x:.015-upperMid,w:1.49,y:upperFloor,height:top-upperFloor-.05},
      wideWindow('upper-front-east','Upper corner window',1.91-upperMid,2.04),
    ],upperFloor,top);
    facade('Upper terrace elevation',upperWidth,upperMid,rear,Math.PI,[
      {id:'terrace-door',label:'Terrace door',x:-2.04+upperMid,w:1.55,y:upperFloor,height:2.22},
      wideWindow('upper-rear-west','Terrace center window',-.19+upperMid,1.52),
      wideWindow('upper-rear-east','Terrace picture window',4.55+upperMid,1.48),
    ],upperFloor,top);
    facade('Upper west elevation',front-rear,west,(front+rear)/2,-Math.PI/2,[
      wideWindow('upper-west','Upper west window',1.77,2.48),
    ],upperFloor,top);
    facade('Upper east elevation',front-rear,residence.upperEast,(front+rear)/2,Math.PI/2,[
      wideWindow('upper-east','Upper stair window',-2.05,2.29),
      wideWindow('upper-east-slit','Upper reading window',1.525,1.16),
    ],upperFloor,top);
    roofPanels.push(box(model,'Cantilevered ivory roof slab',[roofEast-residence.roofWest,.312,roofFront-roofRear],
      [(roofEast+residence.roofWest)/2,top+.145,(roofFront+roofRear)/2],concrete,{solid:true}));
    roofPanels.push(box(model,'Roof terrace finish',[roofEast-residence.roofWest-.16,.035,roofFront-roofRear-.16],
      [(roofEast+residence.roofWest)/2,5.996,(roofFront+roofRear)/2],concrete,{solid:true}));
    const roofGuard=(name,w,d,x,z)=>box(model,name,[w,.54,d],[x,6.2735,z],concrete,{solid:true});
    for(const [a,b] of [[residence.roofWest,-4.625],[-2.475,roofEast]])
      roofGuard('North roof parapet '+a,b-a,.13,(a+b)/2,roofRear+.065);
    roofGuard('South roof parapet',roofEast-residence.roofWest,.13,(roofEast+residence.roofWest)/2,roofFront-.065);
    roofGuard('East roof parapet',.13,roofFront-roofRear,roofEast-.065,(roofFront+roofRear)/2);
    roofGuard('West roof parapet north of stair',.13,.96-roofRear,residence.roofWest+.065,(.96+roofRear)/2);
    roofGuard('West roof parapet south of stair',.13,roofFront-1.91,residence.roofWest+.065,(roofFront+1.91)/2);
    box(model,'West white portal column',[.26,5.70,.46],[west-.28,2.85,entry+.42],concrete,{solid:true});
    box(model,'East oak spine',[.62,5.68,.53],[east-.02,2.84,entry+.12],timber,{solid:true});
    box(model,'Continuous graphite transom',[width,.22,.16],[midX,3.01,entry+.11],trim);
    box(model,'Slate entrance pier',[.55,2.76,.14],[-1.15,1.54,entry+.12],stone);
    for(let i=0;i<8;i++) box(model,'Soffit downlight',[.097,.011,.097],[west+.75+i*1.25,top-.015,5.04],brass);
    // Open western terrace extension connects to the external garden stairs.
    floorSlab('Garden terrace connection',-7.04,upperDeck.left,upperDeck.far,rear);


    const edgeY=upperFloor+.47;
    function deckRail(name,x0,x1,z0,z1){
      const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
      box(model,name+' glass',[w,.86,d],[x,edgeY,z],glass,{solid:true});
      box(model,name+' top rail',[w,.042,d],[x,upperFloor+.92,z],trim);
    }
    deckRail('Garden terrace edge',-7.61,upperDeck.left,upperDeck.far,upperDeck.far+.045);
    deckRail('West balcony guard',-7.05,-7.005,upperDeck.near,5.904);
    deckRail('Terrace east guard',upperDeck.right-.045,upperDeck.right,upperDeck.far,upperDeck.near);
    deckRail('Terrace pool-side west rail',upperDeck.left+.045,slideEntrance[0]-.62,upperDeck.far,upperDeck.far+.045);
    deckRail('Terrace pool-side east rail',slideEntrance[0]+.62,upperDeck.right-.045,upperDeck.far,upperDeck.far+.045);
    deckRail('Front balcony cap',-7.05,4.255,5.904,5.949);
    deckRail('East balcony return',4.21,4.255,-.06,5.904);
    deckRail('Balcony end',3.72,4.21,-.10,-.055);
    for(let x=-6.9;x<4.15;x+=1.27)
      box(model,'Balustrade spigot',[.047,.125,.084],[x,upperFloor+.064,5.93],trim);
    box(model,'Terrace daybed base',[1.01,.27,.49],[-1.10,upperFloor+.135,-3.69],trim,{solid:true});
    box(model,'Terrace daybed cushion',[.96,.16,.46],[-1.10,upperFloor+.34,-3.69],linen,{solid:true});
    box(model,'Terrace daybed back cushion',[.96,.31,.11],[-1.10,upperFloor+.47,-3.82],wool,{solid:true});
    box(model,'Terrace stone planter',[.40,.43,.41],[3.12,upperFloor+.215,-3.52],stone,{solid:true});
    const leaves=material('Terrace planter foliage','#536241',{flatShading:true});
    for(const [x,y,z,r] of [[3.12,.58,-3.52,.30],[2.97,.49,-3.50,.21],[3.23,.51,-3.59,.22]]){
      const plant=new T.Mesh(new T.IcosahedronGeometry(r,1),leaves);
      plant.position.set(x,upperFloor+y,z);
      plant.castShadow=true;
      model.add(plant);
    }
    const kitchenLamp=new T.PointLight('#ffebd2',20,6.1,2);
    kitchenLamp.position.set(-4.95,2.66,-.84);
    model.add(kitchenLamp);
    const upstairs=new T.PointLight('#ffe1b9',12,5.7,2);
    upstairs.position.set(-3.40,top-.46,2.28);
    model.add(upstairs);
    const finishes={wood,trim,wool,brass,linen,timber,glass,concrete};
    systems.push(buildInterior({model,box,partition,addControl,finishes,base,upperFloor}),
      buildRoofGarden({model,box,stairPanels,upperFloor,finishes,addControl}));
  }

  if(modern) buildModernUpper();
  else {
  const ridge=4.78, run=3.71, slope=Math.atan((ridge-h)/(width/2));
  for(const side of [-1,1]){
    const plane=new T.Group();
    plane.position.set(side*run/2,ridge-Math.tan(slope)*run/2,0);
    plane.rotation.z=-side*slope;
    model.add(plane);
    const length=run/Math.cos(slope);
    roofPanels.push(box(plane,'Standing-seam roof',[length,.165,6.25],[0,0,0],roof));
    for(let z=-3;z<3.1;z+=.45) box(plane,'Roof seam',[length,.046,.029],[0,.102,z],seam);
    box(plane,'Cream fascia',[length,.18,.10],[0,-.07,3.15],trim);
    box(plane,'Cream fascia',[length,.18,.10],[0,-.07,-3.15],trim);
  }
  const gable=new T.Shape();
  gable.moveTo(-width/2,h);gable.lineTo(width/2,h);gable.lineTo(0,ridge);gable.closePath();
  const gableMaterial=material('Gable cedar','#996241',{side:T.DoubleSide});
  for(const z of [-depth/2,depth/2]){
    const mesh=new T.Mesh(new T.ShapeGeometry(gable),gableMaterial);
    mesh.position.z=z;
    mesh.name='Cedar gable';
    mesh.castShadow=mesh.receiveShadow=true;
    model.add(mesh);
  }
  box(model,'Ceiling',[6.63,.12,5.42],[0,3.1,0],trim,{solid:true});
  box(model,'Chimney',[.55,1.55,.57],[-1.9,4.2,-1.5],foundation);
  box(model,'Chimney cap',[.73,.13,.76],[-1.9,5,-1.5],foundation);
  }

  if(!modern){
  box(model,'Dining table',[1.18,.10,.77],[-2.49,.98,-1.5],wood,{solid:true});
  for(const x of [-2.99,-1.99]) for(const z of [-1.78,-1.22])
    box(model,'Table leg',[.09,.8,.09],[x,.55,z],wood);
  box(model,'Dining bench',[1.19,.37,.47],[-2.48,.34,-.64],teal,{solid:true});
  const bedX=modern?-2.23:2.32, bedY=modern?upperFloor-base:0;
  box(model,'Bed frame',[1.48,.34,1.92],[bedX,bedY+.32,-1.15],wood,{solid:true});
  box(model,'Mattress',[1.42,.19,1.86],[bedX,bedY+.57,-1.15],linen,{solid:true});
  box(model,'Blanket',[1.46,.08,1.38],[bedX,bedY+.68,-.94],wool);
  box(model,'Pillow',[.79,.14,.37],[bedX,bedY+.72,-1.82],linen,{solid:true});
  }
  box(model,'Woven rug',[2.28,.014,1.55],[.25,.157,-.60],wool);
  for(const z of [-1.30,.10]) box(model,'Rug border',[2.28,.011,.075],[.25,.165,z],linen);
  const bulb=material('Warm opal','#ffe5ab',{emissive:'#ffa94e',emissiveIntensity:.55});
  box(model,'Pendant cord',[.037,.35,.037],[0,2.85,-.55],wood);
  box(model,'Pendant shade',[.45,.14,.45],[0,2.63,-.55],bulb);
  const light=new T.PointLight('#ffd4a3',19,7,2);
  light.position.set(0,2.48,-.55);
  model.add(light);
  const switchX=.62, switchZ=-2.575;
  const switchPlate=box(model,'Cabin light switch',[.151,.213,.032],[switchX,1.14,switchZ],trim,{control:'light'});
  const switchLever=box(model,'Light switch rocker',[.064,.117,.039],[switchX,1.14,switchZ+.023],wood,{control:'light'});
  const switchLed=material('Switch locator','#eccd99',{emissive:'#ffc077',emissiveIntensity:0});
  box(model,'Switch locator',[.023,.012,.006],[switchX,1.09,switchZ+.046],switchLed,{control:'light'});
  let lightsOn=true;
  const porchGlass=material('Amber lantern glass','#ebc48c',{emissive:'#ffa454',emissiveIntensity:0});
  const lanterns=[];
  const porchPositions=backDoor?[['Front',.92,1],['Back',backDoorX+.94,-1]]:[['Front',.92,1]];
  for(const [label,x,direction] of porchPositions){
    const z=(direction>0?entry:-back)*direction+direction*.16;
    box(model,label+' lantern mount',[.22,.42,.10],[x,2.22,z],wood);
    box(model,label+' lantern glass',[.185,.27,.16],[x,2.19,z+direction*.09],porchGlass);
    for(const y of [2.034,2.35]) box(model,label+' lantern rim',[.235,.066,.22],[x,y,z+direction*.096],wood);
    const lamp=new T.PointLight('#ffbc79',0,3.9,2);
    lamp.position.set(x,2.13,z+direction*.25);
    model.add(lamp);
    lanterns.push(lamp);
  }

  const normalMatrix=new T.Matrix3();
  const exterior=new T.Vector3();
  const local=new T.Vector3();
  const controlPosition=new T.Vector3();
  const cabinFromWorld=new T.Matrix4();
  const roofRay=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
  let collision,navigation,surfaceId,stairId,registered=[];
  function registerSurface(id,panels){
    const extent=new T.Box3();
    for(const panel of panels) extent.expandByObject(panel,true);
    collision.registerSurface(id,(x,z)=>{
      if(x<extent.min.x||x>extent.max.x||z<extent.min.z||z>extent.max.z) return null;
      roofRay.ray.origin.set(x,extent.max.y+.3,z);
      return roofRay.intersectObjects(panels,false)[0]?.point.y??null;
    });
  }
  const boxFor=(id,mesh)=>{
    bounds.setFromObject(mesh,true);
    return {id,type:'box',min:bounds.min.toArray(),max:bounds.max.toArray()};
  };
  function panelBox(part){
    const solid=boxFor(part.id,part.panel);
    if(modern&&!part.door&&part.angle===0){
      solid.climbable=true;
      solid.surfaceId=surfaceId;
    }
    return solid;
  }
  return {model, behavior:{
    sports:systems.find(s=>s?.sports)?.sports,
    petDoor(){const d=hinges.get('door');if(d&&!d.target)this.toggle(d.panel,[0,.14,5]);return !d||Math.abs(d.angle)>1.25},
    attach(nav,id) {
      this.detach();
      navigation=nav;
      collision=nav.solids;
      cabinFromWorld.copy(model.matrixWorld).invert();
      surfaceId=`cabin/${id}/roof`;
      registerSurface(surfaceId,roofPanels);
      if(stairPanels.length){
        stairId=`cabin/${id}/stairs`;
        registerSurface(stairId,stairPanels);
      }
      registered=solids.map((mesh,i)=>{
        const solid=boxFor(`cabin/${id}/solid-${i}`,mesh);
        mesh.userData.habitatSolid=solid.id;
        solid.climbable=!['Interior floor','Ceiling'].includes(mesh.name)&&!mesh.name.startsWith('Spiral');
        if(mesh.userData.exterior){
          normalMatrix.getNormalMatrix(mesh.parent.matrixWorld);
          exterior.set(0,0,1).applyNormalMatrix(normalMatrix);
          solid.climbNormal=[exterior.x,exterior.z];
          solid.surfaceId=surfaceId;
        }
        return solid;
      });
      for(const [key,hinge] of hinges){
        hinge.id=`cabin/${id}/${key}`;
        hinge.localFromWorld.copy(hinge.face.matrixWorld).invert();
        registered.push(panelBox(hinge));
      }
      for(const solid of registered) collision.register(solid);
    },
    detach() {
      for(const solid of registered) collision.remove(solid.id);
      if(surfaceId) collision.removeSurface(surfaceId);
      if(stairId) collision.removeSurface(stairId);
      surfaceId=null;
      stairId=null;
      registered=[];
    },
    nearby(position,species=null) {
      let nearest=null;
      for(const part of species?[]:hinges.values()){
        local.fromArray(position).applyMatrix4(part.localFromWorld);
        const lateral=Math.abs(local.x-part.center), depth=Math.abs(local.z);
        if(lateral>part.w/2+.38 || depth>(part.interior?1.05:part.door?1.95:1.4) ||
          local.y<part.floorY-.30 || local.y>part.y+part.height+.15) continue;
        const distance=Math.hypot(lateral,depth);
        if(!nearest||distance<nearest.distance) nearest={node:part.panel,distance};
      }
      local.fromArray(position).applyMatrix4(cabinFromWorld);
      if(!species&&local.z>-2.63 && local.z<switchZ+.86 && Math.abs(local.x-switchX)<.59 && local.y>.01 && local.y<1.79){
        const distance=Math.hypot(local.x-switchX,local.z-switchZ);
        if(!nearest||distance<nearest.distance) nearest={node:switchPlate,distance};
      }
      for(const part of controls.values()){
        if(species&&!part.species?.includes(species))continue;
        part.node.getWorldPosition(controlPosition);
        const [x,y,z]=position;
        const height=controlPosition.y-y;
        if(height<-.25||height>1.55)continue;
        const distance=Math.hypot(controlPosition.x-x,controlPosition.z-z,height*.32);
        if(distance<=part.radius&&(!nearest||distance<nearest.distance))nearest={node:part.node,distance};
      }
      return nearest;
    },
    describe(node) {
      if(node.userData.cabinControl==='light') return {label:'Cabin light',
        action:lightsOn?'Turn off':'Turn on',state:lightsOn?'On':'Off',phase:lightsOn?'on':'off'};
      const control=controls.get(node.userData.cabinControl);
      if(control)return {label:control.label,action:control.active?control.on:control.off,
        state:control.active?'Active':'Ready',phase:control.active?'active':'ready',fixture:true};
      const part=hinges.get(node.userData.cabinControl);
      if(!part) return null;
      const phase=part.blocked?'blocked':part.angle===part.target?(part.target?'open':'closed'):(part.target?'opening':'closing');
      return {label:part.label,open:part.target!==0,phase};
    },
    toggle(node,actor) {
      if(node.userData.cabinControl==='light'){
        local.fromArray(actor).applyMatrix4(cabinFromWorld);
        if(local.z<-2.63 || local.y>h) return false;
        lightsOn=!lightsOn;
        light.intensity=lightsOn?19:0;
        bulb.emissiveIntensity=lightsOn?.55:0;
        switchLever.rotation.x=lightsOn?0:-.18;
        switchLed.emissiveIntensity=lightsOn?0:.75;
        return true;
      }
      const control=controls.get(node.userData.cabinControl);
      if(control){
        node.getWorldPosition(controlPosition);
        const [x,y,z]=actor,dy=controlPosition.y-y;
        if(dy<-.25||dy>1.55||Math.hypot(controlPosition.x-x,controlPosition.z-z,dy*.32)>control.radius)return false;
        control.active=control.reset?true:!control.active;
        control.left=control.reset??0;
        control.change(control.active);
        return true;
      }
      const part=hinges.get(node.userData.cabinControl);
      if(!part) return false;
      if(part.target!==0) part.target=0;
      else if(!part.door) part.target=-1.2;
      else {
        local.fromArray(actor).applyMatrix4(part.localFromWorld);
        // Complete a reversed close on its current side. Start a closed leaf away from the actor.
        const away=(local.z>=.09?1:-1)*(part.closedYaw?-1:1);
        part.target=(Math.sign(part.angle)||away)*Math.PI/2;
      }
      part.blocked=false;
      return true;
    },
    setNight(night){
      porchGlass.emissiveIntensity=night*1.25;
      for(const lamp of lanterns){
        lamp.visible=night>0;
        lamp.intensity=night*12;
      }
    },
    update(dt) {
      let changed=false;
      for(const control of controls.values()) if(control.left>0){
        control.left=Math.max(0,control.left-dt);
        if(!control.left){control.active=false;control.change(false);}
      }
      for(const system of systems)system.update(dt);
      for(const part of hinges.values()){
        if(part.angle===part.target) continue;
        const next=T.MathUtils.clamp(part.target,part.angle-4*dt,part.angle+4*dt);
        part.pivot.rotation.y=part.closedYaw+next;
        part.pivot.updateWorldMatrix(true,true);
        const box=panelBox({...part,angle:next});
        const body=navigation.player.state;
        if(collision.overlaps(box,body.position,body.height,navigation.radius)){
          part.pivot.rotation.y=part.closedYaw+part.angle;
          part.blocked=true;
          continue;
        }
        part.blocked=false;
        collision.register(box);
        part.angle=next;
        changed=true;
      }
      return changed;
    },
  }};
}
